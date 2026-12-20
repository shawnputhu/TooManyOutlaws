// One-time migration (engine rebuild, stage 2): turns every
//     {const _x = name; name = function (args) { ... }}
// wrap in src/legacy into a named system on that function's Pipeline:
//     PIPES.name.around('file#n', order, function (_x, args) { ... });   (or .after(...) when it only adds work after)
// and renames the original `function name(` to `function name__core(`. Writes src/engine-bridge.js with the pipelines.
//   node build/tools/wraps-to-pipelines.mjs          dry run: report only
//   node build/tools/wraps-to-pipelines.mjs --write  rewrite the files
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIR = join(ROOT, 'src', 'legacy');
const WRITE = process.argv.includes('--write');
const files = readdirSync(DIR).filter(f => f.endsWith('.js')).sort();
const parse = code => acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true });

// 1. top-level function declarations across all files
const decl = new Map(); // name -> {file, node}
const asts = {};
for (const f of files) {
  const code = readFileSync(join(DIR, f), 'utf8');
  const ast = parse(code); asts[f] = { code, ast };
  for (const s of ast.body) if (s.type === 'FunctionDeclaration') decl.set(s.id.name, { file: f, node: s });
}
// 2. wrap blocks
const wraps = []; // {file, node, name, inner, fn}
for (const f of files) {
  const { ast } = asts[f];
  for (const s of ast.body) {
    if (s.type !== 'BlockStatement' || s.body.length !== 2) continue;
    const [v, a] = s.body;
    if (v.type !== 'VariableDeclaration' || v.kind !== 'const' || v.declarations.length !== 1) continue;
    const d = v.declarations[0]; if (d.id.type !== 'Identifier' || !d.init || d.init.type !== 'Identifier') continue;
    if (a.type !== 'ExpressionStatement' || a.expression.type !== 'AssignmentExpression' || a.expression.operator !== '=') continue;
    const L = a.expression.left, R = a.expression.right;
    if (L.type !== 'Identifier' || L.name !== d.init.name) continue;
    if (R.type !== 'FunctionExpression' && R.type !== 'ArrowFunctionExpression') continue;
    if (!decl.has(L.name)) continue;
    wraps.push({ file: f, node: s, name: L.name, inner: d.id.name, fn: R });
  }
}
const byName = new Map(); for (const w of wraps) byName.set(w.name, (byName.get(w.name) || 0) + 1);
// 3. names reassigned any other way stay as they are
const skip = new Set();
for (const name of byName.keys()) {
  const re = new RegExp(`(^|[^.\\w$])(?<!(?:const|let|var)\\s+)${name.replace('$', '\\$')}\\s*=(?!=)`, 'g');
  let n = 0; for (const f of files) n += (asts[f].code.match(re) || []).length;
  if (n !== byName.get(name)) skip.add(name);
}
const conv = wraps.filter(w => !skip.has(w.name));
console.log(`wraps found ${wraps.length} on ${byName.size} functions; converting ${conv.length} on ${byName.size - skip.size}; left as they are: ${[...skip].join(', ') || 'none'}`);
const counts = {}; for (const w of conv) counts[w.name] = (counts[w.name] || 0) + 1;
console.log(Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · '));
if (!WRITE) process.exit(0);

/** Pipelines already in src/engine-bridge.js from an earlier run. */
function existingNames() { try { return [...readFileSync(join(ROOT, 'src', 'engine-bridge.js'), 'utf8').matchAll(/^PIPES\.(\w+)=ENGINE/gm)].map(m => m[1]); } catch (e) { return []; } }
// 4. rewrite
const VOID = new Set(['update', 'render']); // pipelines whose return value nobody uses: after-only systems can be flattened
const edits = {}; for (const f of files) edits[f] = [];
let seq = 0; const perFile = {};
for (const w of conv) {
  const { code } = asts[w.file]; const fn = w.fn;
  ++seq; perFile[w.file] = (perFile[w.file] || 0) + 1; const order = files.indexOf(w.file) * 100 + perFile[w.file]; // position inside its file
  const params = fn.params.length ? code.slice(fn.params[0].start, fn.params[fn.params.length - 1].end) : '';
  const id = `${w.file.replace(/\.js$/, '')}#${seq}`;
  let out = null;
  if (fn.body.type === 'BlockStatement' && VOID.has(w.name)) {
    const first = fn.body.body[0];
    const plain = fn.params.every(p => p.type === 'Identifier');
    const callsInnerFirst = first && first.type === 'ExpressionStatement' && first.expression.type === 'CallExpression' && first.expression.callee.type === 'Identifier' && first.expression.callee.name === w.inner
      && first.expression.arguments.length === fn.params.length && first.expression.arguments.every((x, i) => x.type === 'Identifier' && x.name === fn.params[i].name);
    const rest = code.slice(first ? first.end : fn.body.start + 1, fn.body.end - 1);
    if (plain && callsInnerFirst && !new RegExp(`\\b${w.inner}\\b`).test(rest)) out = `PIPES.${w.name}.after('${id}',${order},function(${params}){${rest}});`;
  }
  if (!out) {
    const body = code.slice(fn.body.start, fn.body.end);
    out = fn.type === 'ArrowFunctionExpression' && fn.body.type !== 'BlockStatement'
      ? `PIPES.${w.name}.around('${id}',${order},(${w.inner}${params ? ',' + params : ''})=>(${body}));`
      : `PIPES.${w.name}.around('${id}',${order},function(${w.inner}${params ? ',' + params : ''})${body});`;
  }
  edits[w.file].push([w.node.start, w.node.end, out]);
}
const names = [...new Set(conv.map(w => w.name))];
const EXTRA = ['drawRange']; // pipelines with no wraps of their own (used by stages added by hand)
for (const n of EXTRA) if (!names.includes(n) && decl.has(n) && !existingNames().includes(n)) names.push(n);
for (const name of names) { const d = decl.get(name); edits[d.file].push([d.node.id.start, d.node.id.end, name + '__core']); }
for (const f of files) {
  if (!edits[f].length) continue;
  let code = asts[f].code; for (const [a, b, t] of edits[f].sort((x, y) => y[0] - x[0])) code = code.slice(0, a) + t + code.slice(b);
  parse(code); writeFileSync(join(DIR, f), code);
}
const all = [...new Set([...existingNames(), ...names])];
const bridge = `/* ---------- engine bridge (generated by build/tools/wraps-to-pipelines.mjs, then kept by hand) ----------
   The engine core (World, EventBus, Pipeline, Time, InputActions, ScreenStack) is bundled above this file.
   Each game function below runs as a Pipeline: its original body is NAME__core, and every addition is a named
   system with an order (lower = closer to the core). List them in the console with ENGINE.pipes.get('update').list(). */
const ENGINE={world:new World(),pipes:new PipelineRegistry(),time:new Time()};
const PIPES={};
${all.map(n => `PIPES.${n}=ENGINE.pipes.define('${n}',(...a)=>${n}__core(...a));function ${n}(...a){return PIPES.${n}.run(...a)}`).join('\n')}
`;
writeFileSync(join(ROOT, 'src', 'engine-bridge.js'), bridge);
console.log(`rewrote ${conv.length} wraps; ${names.length} pipelines in src/engine-bridge.js`);

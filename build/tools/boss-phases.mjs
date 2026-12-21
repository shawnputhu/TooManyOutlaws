// One-off migration (engine rebuild stage 4d): turns `b.update=dt=>{...}` boss functions whose core is an
// if/else chain on b.state into BOSS_AI.brain(b,{before,phases,after}). Bosses without such a chain are listed and
// left alone. Usage: node build/tools/boss-phases.mjs [--write]
import * as acorn from 'acorn';
import { readFileSync, writeFileSync } from 'fs';

const FILES = ['src/legacy/010_reworked-bosses.js', 'src/legacy/011_lily-pinhead-larry-dirty-dan.js', 'src/legacy/013_bosses.js'];
const WRITE = process.argv.includes('--write');

function walk(n, fn, parentFn) {
  if (!n || typeof n.type !== 'string') return;
  if (fn(n, parentFn) === false) return;
  const isFn = /Function/.test(n.type);
  for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(c => walk(c, fn, isFn ? n : parentFn)); else if (v && typeof v.type === 'string') walk(v, fn, isFn ? n : parentFn); }
}

/** `b.state==='X'` or `b.state==='X' && rest` -> {name, rest}; anything else -> null. */
function stateTest(t, src) {
  const isEq = n => n.type === 'BinaryExpression' && n.operator === '===' && n.left.type === 'MemberExpression' && n.left.object.name === 'b' && n.left.property.name === 'state' && n.right.type === 'Literal';
  if (isEq(t)) return { name: t.right.value, rest: null };
  if (t.type === 'LogicalExpression' && t.operator === '&&') {
    // leftmost conjunct must be the state test
    let l = t, chain = []; while (l.type === 'LogicalExpression' && l.operator === '&&') { chain.unshift(l.right); l = l.left; }
    if (isEq(l)) return { name: l.right.value, rest: chain.map(c => '(' + src.slice(c.start, c.end) + ')').join('&&') };
  }
  return null;
}

/** Source of a statement with returns (outside nested functions) made to return true. */
function withStopReturns(node, src) {
  const edits = [];
  walk(node, (n, pf) => {
    if (n !== node && /Function/.test(n.type)) return false;
    if (n.type === 'ReturnStatement') edits.push(n.argument ? [n.start, n.end, `return (${src.slice(n.argument.start, n.argument.end)},true);`] : [n.start, n.end, 'return true;']);
  });
  let out = src.slice(node.start, node.end), off = node.start;
  for (const [s, e, r] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, s - off) + r + out.slice(e - off);
  return out;
}

for (const file of FILES) {
  let src = readFileSync(file, 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 2022 });
  const jobs = [];
  walk(ast, n => {
    if (!(n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && n.left.object.name === 'b' && n.left.property.name === 'update')) return;
    const fnode = n.right; if (!fnode.body || fnode.body.type !== 'BlockStatement') return;
    const st = fnode.body.body, dt = fnode.params[0].name;
    const idx = st.findIndex(s => s.type === 'IfStatement' && stateTest(s.test, src));
    if (idx < 0) { jobs.push({ skip: 'no state chain', at: n.start }); return; }
    // collect the chain
    const groups = new Map(); let t = st[idx], ok = true;
    while (t && t.type === 'IfStatement') {
      const m = stateTest(t.test, src); if (!m) { ok = false; break; }
      if (!groups.has(m.name)) groups.set(m.name, []);
      groups.get(m.name).push({ rest: m.rest, body: t.consequent });
      t = t.alternate;
    }
    if (!ok || t) { jobs.push({ skip: 'chain has a non-state test or a final else', at: n.start }); return; }
    const before = st.slice(0, idx), after = st.slice(idx + 1);
    const declared = before.filter(s => s.type === 'VariableDeclaration').flatMap(s => s.declarations.map(d => d.id.name));
    const laterText = st.slice(idx).map(s => src.slice(s.start, s.end)).join('\n');
    if (declared.some(v => new RegExp('\\b' + v + '\\b').test(laterText))) { jobs.push({ skip: 'variables shared across the chain: ' + declared.join(','), at: n.start }); return; }
    const phases = [...groups].map(([name, list]) => {
      const body = list.map((g, i) => (i ? 'else ' : '') + (g.rest ? `if(${g.rest})` : (list.length > 1 ? 'if(true)' : '')) + withStopReturns(g.body, src)).join('');
      return `${/^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name)}:${dt}=>{${body}}`;
    });
    const parts = [];
    if (before.length) parts.push(`before:${dt}=>{${before.map(s => withStopReturns(s, src)).join('')}}`);
    parts.push(`phases:{${phases.join(',\n  ')}}`);
    if (after.length) parts.push(`after:${dt}=>{${after.map(s => src.slice(s.start, s.end)).join('')}}`);
    jobs.push({ start: fnode.start, end: fnode.end, code: `BOSS_AI.brain(b,{${parts.join(',\n  ')}})`, phases: [...groups.keys()] });
  });
  for (const j of jobs) console.log(file.split('/').pop().slice(0, 3), j.skip ? 'SKIP ' + j.skip + ' @' + j.at : 'phases ' + j.phases.join(','));
  if (WRITE) { for (const j of jobs.filter(j => !j.skip).sort((a, b) => b.start - a.start)) src = src.slice(0, j.start) + j.code + src.slice(j.end); writeFileSync(file, src); }
}

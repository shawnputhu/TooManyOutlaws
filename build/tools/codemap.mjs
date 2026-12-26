// CODE MAP — reads every game module and writes a list of every named thing in it, for the Code Explorer.
//   node build/tools/codemap.mjs [out.json]      (default: codemap/data.json)
//
// For each name it records: what kind of thing it is, which part and file it lives in, what it belongs to
// (a method's class, a helper's module), the comment written above it, and every place in the code that
// mentions it (how many times, and from which other named things). Run it again whenever the code changes.
import { parse, tokenizer } from 'acorn';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { moduleFiles } from '../build.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..'); // the repository folder
const OUT = process.argv[2] || join(ROOT, 'codemap', 'data.json');      // where the finished list is written

/**
 * PARTS — how the 129 files are grouped for reading, in the order the game loads them.
 * Each entry: [part name, test that says whether a file (its path from the repo root) belongs to it, short summary].
 * Legacy files are split by their number into the same groups used when they were commented.
 */
const legacyNum = p => { const m = p.match(/src\/legacy\/(\d{3})/); return m ? +m[1] : -1; }; // a legacy file's number, or -1
const inRange = (p, lists) => lists.includes(legacyNum(p));                                       // is that number in the list?
const PARTS = [
  ['Engine core', p => p.startsWith('engine/'), 'The reusable engine: world of entities, events, pipelines, time, input, screens, modes. No game rules.'],
  ['Shooter kit', p => p.startsWith('shooter/'), 'Pieces for any shooting game: player and target data, hit tests, cover, dead-eye, power-ups, weapons, HUD widgets.'],
  ['Game content', p => p.startsWith('game/'), 'Too Many Outlaws as clean objects: outlaw types, their components and systems, spawner, boss phases.'],
  ['Bridge', p => p === 'src/engine-bridge.js', 'Turns the older game functions into pipelines so new features can be added in layers.'],
  ['Platform & core', p => inRange(p, [0, 1, 2, 3, 4, 5, 16, 17, 18, 19, 20, 21, 22, 25, 36]), 'Start-up, saving, sound, input, drawing helpers, the game loop and the player\'s core rules.'],
  ['Art & drawing', p => inRange(p, [6, 7, 8, 24]), 'Voices, pixel sprites, train scenery, and the main renderer.'],
  ['Stages & bosses', p => inRange(p, [9, 10, 11, 12, 13, 14, 15]), 'Stage layouts, the nine bosses, music, the Jumper.'],
  ['Screens & menus', p => inRange(p, [23, 26, 27, 33, 34, 39, 65, 67]), 'How to Shoot, map, ending, Jailbreak!, pause, Journal, Settings, trail map, resume, credits.'],
  ['Touch, debug & tuning', p => inRange(p, [28, 29, 37, 38, 40, 42, 43, 44, 60, 63]), 'Touch controls, full screen, the debug screen, tuning sliders, stats, Test Lab, test screen.'],
  ['Game modes', p => inRange(p, [30, 31, 32, 35, 55, 56, 64, 73]), 'Shooting range, Chico, Daily Challenge, Hotel Highscore, Treasure Hunt, Bottled!'],
  ['Weapons, animation & feel', p => p.startsWith('src/legacy/'), 'Game feel, knock-outs, long guns, money, difficulty, the opening, lighting and later additions.'],
  ['Modern modules', p => p.startsWith('src/game/'), 'Newer game code written on the shared systems: screens, modes, HUD, Hotel, bosses registry.'],
];
/** Which part a file belongs to (the first test that matches). @param {string} p path from repo root @returns {number} */
const partOf = p => PARTS.findIndex(([, test]) => test(p));

/** An ES module as plain script, exactly as the build does, so positions and names match the shipped game. */
const unmodule = code => code.replace(/^import [^;]+;\n/gm, '').replace(/^export (default )?/gm, '');

/**
 * Tidies a comment for display: removes the slashes and stars that mark it as a comment, and the "@param"-style
 * type tags (they're for tools, not for reading), keeping the plain words and their line breaks.
 * @param {string} text the comment's text without the opening and closing marks  @returns {string}
 */
function cleanComment(text) {
  return text.split('\n').map(l => l.replace(/^\s*\*+ ?/, '').replace(/\s+$/, '')).join('\n')
    .replace(/@(param|returns?|type)\s*\{[^}]*\}\s*/g, '').replace(/^\s*\n+|\n+\s*$/g, '').replace(/\n{3,}/g, '\n\n');
}

const items = [];   // every named thing found, in load order; an item's index in this list is its id
const files = [];   // every file: {path, part, header comment, line count}
const byName = new Map(); // name -> list of item ids that carry that name (several things can share a name)

/**
 * Records one named thing and returns its id.
 * @param {object} o {n: name, k: kind, f: file index, p: parent item id or -1, l: line, c: comment, extra fields}
 */
function add(o) {
  const id = items.length; items.push(Object.assign({ p: -1, c: '' }, o));
  if (!byName.has(o.n)) byName.set(o.n, []); byName.get(o.n).push(id);
  return id;
}

/**
 * Finds the comment written for a piece of code: every comment that ends just before it (with only spaces or
 * line breaks between, so a stack of comments counts), plus a // comment on the same line after it.
 * @param {Array} comments this file's comments  @param {string} src the file  @param {object} node the code piece
 * @returns {string} the tidied comment, or '' if none
 */
function commentFor(comments, src, node) {
  const above = []; let edge = node.start; // edge: the point we're looking back from
  for (let i = comments.length - 1; i >= 0; i--) {
    const c = comments[i];
    if (c.end > edge) continue;                          // a comment further down; keep looking up
    const gap = src.slice(c.end, edge);
    if (!/^\s*$/.test(gap) || /\n\s*\n/.test(gap)) break; // code or a blank line sits between: the stack has ended
    above.unshift(c); edge = c.start;
  }
  const lineEnd = src.indexOf('\n', node.start);         // a trailing // on the first line of the code piece
  const trail = comments.find(c => !c.block && c.start > node.start && c.start < (lineEnd < 0 ? src.length : lineEnd) && c.start >= node.end - 1);
  return [...above.filter(c => !/^-+ /.test(c.text.trim())), ...(trail ? [trail] : [])].map(c => cleanComment(c.text)).join('\n').trim();
}

/** The kind of thing a variable holds: function, module (a function that runs once and hands out parts), object or value. */
function valueKind(init) {
  if (!init) return 'variable';
  if (init.type === 'ArrowFunctionExpression' || init.type === 'FunctionExpression') return 'function';
  if (init.type === 'CallExpression' && /Function/.test(init.callee.type)) return 'module';
  if (init.type === 'NewExpression') return 'object';
  if (init.type === 'ObjectExpression') return 'object';
  return 'variable';
}

/**
 * Records a class and everything in it: each method (constructor, normal, static, getter/setter) and each
 * property the constructor sets on `this` (the object's own variables).
 */
function addClass(node, fi, parent, comments, src, name) {
  const id = add({ n: name || (node.id && node.id.name) || '(class)', k: 'class', f: fi, p: parent, l: node.loc.start.line, c: commentFor(comments, src, node), x: node.superClass && node.superClass.name || '' });
  for (const m of node.body.body) {
    if (m.type === 'MethodDefinition') {
      const mn = m.key.name || (m.key.value != null ? String(m.key.value) : '?');
      add({ n: mn, k: m.kind === 'constructor' ? 'constructor' : 'method', f: fi, p: id, l: m.loc.start.line, c: commentFor(comments, src, m), s: m.static ? 1 : 0, g: m.kind === 'get' || m.kind === 'set' ? m.kind : '' });
      if (m.kind === 'constructor') {   // the object's own fields: this.name = ... at the top level of the constructor
        const seen = new Set();
        for (const st of m.value.body.body) {
          const walk = e => { if (!e) return; if (e.type === 'SequenceExpression') return e.expressions.forEach(walk);
            if (e.type === 'AssignmentExpression' && e.left.type === 'MemberExpression' && e.left.object.type === 'ThisExpression' && !e.left.computed && !seen.has(e.left.property.name)) {
              seen.add(e.left.property.name); add({ n: e.left.property.name, k: 'property', f: fi, p: id, l: e.loc.start.line, c: commentFor(comments, src, st) === commentFor(comments, src, m) ? '' : commentFor(comments, src, st) }); } };
          if (st.type === 'ExpressionStatement') walk(st.expression);
        }
      }
    } else if (m.type === 'PropertyDefinition') {
      add({ n: m.key.name || '?', k: 'property', f: fi, p: id, l: m.loc.start.line, c: commentFor(comments, src, m), s: m.static ? 1 : 0 });
    }
  }
  return id;
}

/** Records the functions declared inside a module (a function that runs once) as its private helpers. */
function addModuleInner(body, fi, parent, comments, src) {
  for (const st of body) {
    if (st.type === 'FunctionDeclaration') add({ n: st.id.name, k: 'function', f: fi, p: parent, l: st.loc.start.line, c: commentFor(comments, src, st) });
    else if (st.type === 'VariableDeclaration') for (const d of st.declarations) if (d.id.type === 'Identifier') {
      const k = valueKind(d.init); add({ n: d.id.name, k: k === 'variable' ? (st.kind === 'const' ? 'constant' : 'variable') : k, f: fi, p: parent, l: d.loc.start.line, c: commentFor(comments, src, st) });
    }
  }
}

/** Records the functions an object literal holds (e.g. SFX.coin) as its methods. */
function addObjectMethods(obj, fi, parent, comments, src) {
  for (const pr of obj.properties) {
    if (pr.type !== 'Property' || !pr.key) continue;
    const isFn = pr.method || /Function/.test(pr.value.type);
    if (isFn) add({ n: pr.key.name || String(pr.key.value), k: 'method', f: fi, p: parent, l: pr.loc.start.line, c: commentFor(comments, src, pr) });
  }
}

// ---- 1. Read every file and record its named things ----
const fileList = moduleFiles();
const fileSrc = []; // each file's text, as the build sees it
for (const abs of fileList) {
  const path = relative(ROOT, abs), fi = files.length;
  let src = readFileSync(abs, 'utf8'); if (!path.startsWith('src/')) src = unmodule(src);
  fileSrc.push(src);
  const comments = []; // this file's comments: {block, text, start, end}
  const ast = parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true, onComment: (block, text, start, end) => comments.push({ block, text, start, end }) });
  const head = comments.length && comments[0].start < 5 ? cleanComment(comments[0].text) : ''; // the file's opening comment
  files.push({ path, part: partOf(path), h: head.replace(/^-+\s*|\s*-+$/g, '').trim(), lines: src.split('\n').length });

  for (const st of ast.body) {
    const line = st.loc.start.line, c = () => commentFor(comments, src, st);
    if (st.type === 'FunctionDeclaration') {
      if (path === 'src/engine-bridge.js') continue; // the Bridge's one-line callers are the pipelines themselves (recorded below)
      const core = st.id.name.endsWith('__core'); // the original body of a pipeline (see the Bridge)
      add({ n: st.id.name, k: core ? 'core' : 'function', f: fi, l: line, c: c() });
    } else if (st.type === 'ClassDeclaration') addClass(st, fi, -1, comments, src);
    else if (st.type === 'VariableDeclaration') {
      for (const d of st.declarations) {
        if (d.id.type !== 'Identifier') continue;
        let k = valueKind(d.init); if (k === 'variable') k = st.kind === 'const' ? 'constant' : 'variable';
        if (d.init && d.init.type === 'ClassExpression') { addClass(d.init, fi, -1, comments, src, d.id.name); continue; }
        const id = add({ n: d.id.name, k, f: fi, l: d.loc.start.line, c: commentFor(comments, src, st) });
        if (k === 'module') { const fn = d.init.callee; if (fn.body && fn.body.body) addModuleInner(fn.body.body, fi, id, comments, src); }
        if (d.init && d.init.type === 'ObjectExpression') addObjectMethods(d.init, fi, id, comments, src);
      }
    } else if (st.type === 'ExpressionStatement') {
      const e = st.expression, text = src.slice(st.start, st.start + 200);
      // A pipeline: PIPES.name = ENGINE.pipes.define('name', ...)  (only in the Bridge)
      let m = text.match(/^PIPES\.(\w+)=ENGINE\.pipes\.define/);
      if (m) { add({ n: m[1], k: 'pipeline', f: fi, l: line, c: '' }); continue; }
      // A step added to a pipeline: PIPES.name.around('id', order, fn) or .after(...)
      m = text.match(/^PIPES\.(\w+)\.(around|after)\(\s*'([^']*)'\s*,\s*(\d+)/);
      if (m) { add({ n: m[1], k: 'step', f: fi, l: line, c: c(), w: m[2], o: +m[4], sid: m[3] }); continue; }
      // A function replaced with a new version: name = function(...) {...}
      if (e.type === 'AssignmentExpression' && e.left.type === 'Identifier' && /Function/.test(e.right.type)) { add({ n: e.left.name, k: 'override', f: fi, l: line, c: c() }); continue; }
    }
  }
}

// ---- 1b. Link each pipeline's steps and original code to the pipeline, and share group notes ----
const pipeId = new Map(); items.forEach((it, id) => { if (it.k === 'pipeline') pipeId.set(it.n, id); });
items.forEach(it => {
  if (it.k === 'step' && pipeId.has(it.n)) it.to = pipeId.get(it.n);                                  // step -> its pipeline
  if (it.k === 'core') { const n = it.n.replace(/__core$/, ''); if (pipeId.has(n)) it.to = pipeId.get(n); } // original code -> its pipeline
});
// A name with no note of its own, right under a sibling that has one (within 3 lines, same file and owner), usually
// shares that note: one comment often covers a few short functions in a row ("Hit flash, shake and markers...").
// That shared note is kept separately (cg) so the Explorer can show it as shared, not as the name's own.
for (let i = 1; i < items.length; i++) {
  const it = items[i], pr = items[i - 1];
  if (it.c || it.f !== pr.f || it.p !== pr.p || it.l - pr.l > 3 || it.k === 'pipeline') continue;
  const note = pr.c || pr.cg; if (note) it.cg = note;
}

// ---- 2. Find every mention of every name, and which named thing each mention sits inside ----
/** For a file: its top-level items with their line ranges, so a mention's line tells us whose code it's in. */
const ranges = files.map(() => []);
items.forEach((it, id) => { if (it.p === -1) ranges[it.f].push({ id, l: it.l }); });
ranges.forEach(r => r.sort((a, b) => a.l - b.l));
/** The top-level item whose code contains this line of this file (the last one starting at or above it), or -1. */
function ownerAt(fi, line) { const r = ranges[fi]; let lo = 0, hi = r.length - 1, ans = -1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (r[mid].l <= line) { ans = r[mid].id; lo = mid + 1; } else hi = mid - 1; } return ans; }

const mentions = new Map(); // name -> {total, by: Map(owner id -> count), at: [[file, line], ...] (first 400)}
fileSrc.forEach((src, fi) => {
  for (const tok of tokenizer(src, { ecmaVersion: 'latest', locations: true })) {
    if (tok.type.label !== 'name' && !(tok.type.keyword && byName.has(tok.value))) continue;
    if (!byName.has(tok.value)) continue;                 // only names we recorded
    let m = mentions.get(tok.value); if (!m) mentions.set(tok.value, m = { total: 0, by: new Map(), at: [] });
    m.total++; const line = tok.loc.start.line, own = ownerAt(fi, line);
    m.by.set(own, (m.by.get(own) || 0) + 1); if (m.at.length < 400) m.at.push([fi, line]);
  }
});

// ---- 3. Write it out (compact: short keys, shared mention lists stored once per name) ----
const names = {}; // name -> {t: total mentions, by: [[owner id, count]...] most first, at: [[file, line]...]}
for (const [n, m] of mentions) names[n] = { t: m.total, by: [...m.by].sort((a, b) => b[1] - a[1]).slice(0, 300), at: m.at };
mkdirSync(dirname(OUT), { recursive: true });
const json = JSON.stringify({ made: new Date().toISOString(), parts: PARTS.map(([n, , s]) => ({ n, s })), files, items, names });
writeFileSync(OUT, json);
// The Explorer page: the template with the map placed inside it. "</" is written as "<\/" so nothing in the data
// (a name or a note) can close the script tag early; JSON reads "<\/" back as "</".
const tpl = join(ROOT, 'codemap', 'explorer.html');
writeFileSync(join(dirname(OUT), 'index.html'), readFileSync(tpl, 'utf8').replace('/*@@DATA@@*/', () => json.replace(/<\//g, '<\\/')));
const kinds = Object.create(null); items.forEach(i => kinds[i.k] = (kinds[i.k] || 0) + 1);
console.log(`${files.length} files, ${items.length} names -> ${relative(ROOT, OUT)}`, JSON.stringify(kinds));

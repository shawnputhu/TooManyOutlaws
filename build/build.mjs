// Too Many Outlaws build: joins the source modules into the single index.html the web app serves.
//   node build/build.mjs            build with a new version stamp (index.html + sw.js)
//   node build/build.mjs --check    rebuild in memory with the live version and confirm it matches index.html byte for byte
//   node build/build.mjs --keep-comments   build with the comments left in (for reading the built file; don't ship it)
// The normal build strips all comments from the game code (smaller download); the source files keep them.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { parse } from 'acorn'; // JavaScript reader: finds comments safely and lets the build prove stripping changed nothing
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const MARK = '/*@@GAME_CODE@@*/\n';

/** Engine modules, in dependency order. They are ES modules for tests and tools; the build strips import/export. */
export const ENGINE_FILES = ['core/EventBus.js', 'core/Pipeline.js', 'core/World.js', 'core/Time.js', 'core/InputActions.js', 'core/ScreenStack.js', 'core/Modes.js', 'components/Transform.js'];
/** Shooter kit modules (any shooting game), in dependency order. */
/** Too Many Outlaws content modules (data, components, systems), in dependency order. */
export const GAME_FILES = ['data/outlaws.js', 'components/OutlawComponents.js', 'systems/OutlawEntities.js', 'systems/OutlawBehaviours.js', 'systems/Spawner.js', 'systems/BossPhases.js'];
export const SHOOTER_FILES = ['components/PlayerComponents.js', 'components/TargetComponents.js', 'systems/InvulnerabilitySystem.js', 'systems/HitTest.js', 'systems/CoverSystem.js', 'systems/DeadEyeSystem.js', 'systems/PowerUps.js', 'systems/PlayerBinding.js', 'data/weapons.js', 'weapons/Weapon.js', 'weapons/LongGuns.js', 'weapons/SixShooters.js', 'hud/HudWidget.js', 'hud/widgets.js'];

/** Game files in load order: engine, then the bridge, then the game (numeric prefix order). @returns {string[]} */
export function moduleFiles() {
  return [...ENGINE_FILES.map(f => join(ROOT, 'engine', f)), ...SHOOTER_FILES.map(f => join(ROOT, 'shooter', f)), ...GAME_FILES.map(f => join(ROOT, 'game', f)), join(SRC, 'engine-bridge.js'),
    ...readdirSync(join(SRC, 'legacy')).filter(f => f.endsWith('.js')).sort().map(f => join(SRC, 'legacy', f)),
    ...readdirSync(join(SRC, 'game')).filter(f => f.endsWith('.js')).sort().map(f => join(SRC, 'game', f))];
}

/** An ES module as plain script: drops import lines and the export keyword. @param {string} code */
function unmodule(code) { return code.replace(/^import [^;]+;\n/gm, '').replace(/^export (default )?/gm, ''); }

/**
 * Parses the joined game code with acorn (the same JavaScript reader the tests use).
 * @param {string} code  @param {Function} [onComment] called for each comment found
 * @returns {object} the program's syntax tree (its structure, with each piece's position in the text)
 */
function parseCode(code, onComment) { return parse(code, { ecmaVersion: 'latest', sourceType: 'script', onComment }); }

/**
 * The syntax tree as text with every position left out, so two versions of the code can be compared
 * by what they do rather than where each piece sits. Used to prove stripping changed nothing.
 * @param {object} ast  @returns {string}
 */
function shape(ast) { return JSON.stringify(ast, (k, v) => (k === 'start' || k === 'end') ? undefined : typeof v === 'bigint' ? v + 'n' : v); }   // (big whole numbers, like 1n, can't go into JSON as they are)

/**
 * Removes every comment from the game code for the version players download (the commented source stays in
 * the repository). Why it's done this way, in simple terms:
 *  - Comments are found by acorn, not by searching for // or /*, because those characters also appear inside
 *    text and patterns (a web address in a string, for example) where removing them would break the game.
 *  - A comment that spans lines is replaced by a line break, and a one-line block comment by a space. JavaScript
 *    sometimes uses line breaks to tell where a statement ends, and a space stops two words from joining up.
 *  - Afterwards, spaces at line ends and empty lines are dropped (they're not inside any string at that point,
 *    except possibly in multi-line template text, so the result is checked below).
 *  - Finally the stripped code is read again and its structure compared with the original's. If anything
 *    differs at all, the build stops with an error instead of shipping a changed game.
 * @param {string} code the joined, commented game code  @returns {string} the same program without comments
 */
export function stripComments(code) {
  const cuts = []; // each comment's [start, end, does it span lines]
  const before = parseCode(code, (block, text, start, end) => cuts.push([start, end, block && text.includes('\n')]));
  let out = '', at = 0; // out = the code being rebuilt; at = how far through the original we've copied
  for (const [start, end, multi] of cuts) { out += code.slice(at, start) + (multi ? '\n' : (code[start + 1] === '*' ? ' ' : '')); at = end; }
  out += code.slice(at);
  // Tidy layout: trailing spaces and blank lines. Template text (between backticks) is checked by the comparison below.
  const tidy = out.replace(/[ \t]+$/gm, '').replace(/\n{2,}/g, '\n');
  const final = shape(parseCode(tidy)) === shape(before) ? tidy : out; // fall back to untidied if tidying touched template text
  if (shape(parseCode(final)) !== shape(before)) throw new Error('Comment stripping changed the program; build stopped');
  return final;
}

/**
 * @param {string} version e.g. 20261220-1530
 * @param {boolean} [keepComments] true = keep the comments in (for reading the built file while debugging)
 * @returns {string} the whole index.html
 */
export function buildHtml(version, keepComments = false) {
  const shell = readFileSync(join(SRC, 'shell.html'), 'utf8');
  if (!shell.includes(MARK)) throw new Error('shell.html has lost its game-code marker');
  const joined = moduleFiles().map(f => { const c = readFileSync(f, 'utf8'); return [join(ROOT, 'engine'), join(ROOT, 'shooter'), join(ROOT, 'game')].some(d => f.startsWith(d + '/')) ? unmodule(c) : c; }).join('');
  const code = keepComments ? joined : stripComments(joined) + '\n'; // players get the comment-free version
  return shell.replace(MARK, () => code).split('@@APP_VERSION@@').join(version);
}

function stamp() { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; }

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const live = readFileSync(join(ROOT, 'index.html'), 'utf8');
  if (process.argv.includes('--check')) {
    const v = (live.match(/DG_APP_VERSION='([^']+)'/) || [])[1];
    const same = buildHtml(v) === live || buildHtml(v, true) === live; // either build style counts
    console.log(same ? `OK: source rebuilds index.html exactly (version ${v})` : 'DIFFERENT: source does not rebuild index.html');
    process.exit(same ? 0 : 1);
  }
  const v = process.argv.find(a => /^\d{8}-\d{4}$/.test(a)) || stamp();
  const keep = process.argv.includes('--keep-comments'); // true = leave comments in
  writeFileSync(join(ROOT, 'index.html'), buildHtml(v, keep));
  const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8').replace(/const V='dg-[^']*'/, `const V='dg-${v}'`);
  writeFileSync(join(ROOT, 'sw.js'), sw);
  console.log(`built index.html and sw.js, version ${v}, ${moduleFiles().length} modules, ${keep ? 'comments kept' : 'comments stripped'}`);
}

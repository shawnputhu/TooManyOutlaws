// Too Many Outlaws build: joins the source modules into the single index.html the web app serves.
//   node build/build.mjs            build with a new version stamp (index.html + sw.js)
//   node build/build.mjs --check    rebuild in memory with the live version and confirm it matches index.html byte for byte
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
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

/** @param {string} version e.g. 20261220-1530  @returns {string} the whole index.html */
export function buildHtml(version) {
  const shell = readFileSync(join(SRC, 'shell.html'), 'utf8');
  if (!shell.includes(MARK)) throw new Error('shell.html has lost its game-code marker');
  const code = moduleFiles().map(f => { const c = readFileSync(f, 'utf8'); return [join(ROOT, 'engine'), join(ROOT, 'shooter'), join(ROOT, 'game')].some(d => f.startsWith(d + '/')) ? unmodule(c) : c; }).join('');
  return shell.replace(MARK, () => code).split('@@APP_VERSION@@').join(version);
}

function stamp() { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; }

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const live = readFileSync(join(ROOT, 'index.html'), 'utf8');
  if (process.argv.includes('--check')) {
    const v = (live.match(/DG_APP_VERSION='([^']+)'/) || [])[1];
    const same = buildHtml(v) === live;
    console.log(same ? `OK: source rebuilds index.html exactly (version ${v})` : 'DIFFERENT: source does not rebuild index.html');
    process.exit(same ? 0 : 1);
  }
  const v = process.argv.find(a => /^\d{8}-\d{4}$/.test(a)) || stamp();
  writeFileSync(join(ROOT, 'index.html'), buildHtml(v));
  const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8').replace(/const V='dg-[^']*'/, `const V='dg-${v}'`);
  writeFileSync(join(ROOT, 'sw.js'), sw);
  console.log(`built index.html and sw.js, version ${v}, ${moduleFiles().length} modules`);
}

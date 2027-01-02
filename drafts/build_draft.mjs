// Builds a playable DRAFT of the game for the Review Hub: the built game (index.html) with a draft's own files added at the
// end of its code. The live game is never touched.   node drafts/build_draft.mjs ladder out/ladder.html [bots]
import { readFileSync, writeFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), [name, out, ...extra] = process.argv.slice(2);
/** Which files each draft adds, in order ('bots' adds the practice bots as well, for measuring). */
const DRAFTS = { ladder: ['hub_boot.js'] };
const files = extra.includes('bots') ? ['bots.js'] : DRAFTS[name], code = files.map(f => readFileSync(join(ROOT, 'drafts', name, f), 'utf8')).join('\n');
const html = readFileSync(join(ROOT, 'index.html'), 'utf8'), end = html.indexOf('\n})();\n</script>'); if (end < 0) throw new Error('game code not found');
// the draft has no service worker (the Hub isn't the installed app), and isn't the real site
writeFileSync(out, (html.slice(0, end) + '\n' + code + html.slice(end)).replace(/if\('serviceWorker' in navigator\)[\s\S]*?<\/script>/, '</script>')); console.log('draft', name, '→', out);

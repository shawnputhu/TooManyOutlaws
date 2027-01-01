// Builds the Review Hub's playable draft of the Gunsmith scene: the whole game, with drafts/gunsmith2.js added to the end of
// the scene's own file. Nothing here touches the live game.   node drafts/build_gunsmith2.mjs <output folder>
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { buildHtml, stripComments } from '../build/build.mjs';
const out = process.argv[2]; if (!out) throw new Error('say where to put it');
let h = buildHtml('draft-gunsmith2', true);
const mark = "return c}})});\n\n})();"; if (h.split(mark).length !== 2) throw new Error('the end of the scene file has moved');
h = h.replace(mark, () => "return c}})});\n" + readFileSync(new URL('./gunsmith2.js', import.meta.url), 'utf8') + '\n})();');
// comments out, and no service worker (this page isn't an installable app)
const a = h.indexOf('<script>\n(()=>{\n') + 9, b = h.indexOf('\n</script>', a); let code = stripComments(h.slice(a, b));
// the scene's sounds are 70 small files; here they travel as one, so the Hub stays under its file limit
const snd = {}; for (const f of readdirSync(new URL('../audio/gsi/', import.meta.url))) snd[f.replace(/\.mp3$/, '')] = readFileSync(new URL('../audio/gsi/' + f, import.meta.url)).toString('base64');
const from = "fetch('audio/gsi/'+n+'.mp3').then(r=>r.arrayBuffer())"; if (!code.includes(from)) throw new Error('sound loading has moved');
code = code.replace(from, "(window.GSND_PACK=window.GSND_PACK||fetch('gs2-sounds.json').then(r=>r.json())).then(P=>Uint8Array.from(atob(P[n]),c=>c.charCodeAt(0)).buffer)");
h = h.slice(0, a) + code + h.slice(b); h = h.replace(/if\('serviceWorker' in navigator\)[^<]*/, '');
writeFileSync(out + '/gs2.html', h); writeFileSync(out + '/gs2-sounds.json', JSON.stringify(snd)); console.log('draft built', h.length, 'bytes');

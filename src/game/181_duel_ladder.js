/* ==========================================================================================================
   THE DUEL LADDER: the wall of posters, the medals, the pay and the gun finishes (DRAFT, Jan 2, 2027)
     · The wall     one poster per duel. Win one and it's stamped, and the next is nailed up. Duels you haven't reached
                    are just a nail and a pale patch: nothing greyed out.
     · Medals       three per duel, kept once earned, on any try: Last standing (win) · Clean (every shot you fired hit) ·
                    Cunning (at least one of them was dropped by another).
     · Pay          the first win pays the poster's bounty. Every win pays what you scored.
     · Finishes     10, 20 and 30 medals each unlock a new finish for your duelling guns.
     · Best times   your fastest win on each duel, on this device.
   The duels themselves are in 179; the rules are High Noon's own (170).
   ========================================================================================================== */

/** The three medals: id, its name, and how you earn it. got(sim) answers whether this duel earned it (only asked after a win). */
const LADDER_MEDALS = [
  { id: 'stand', name: 'Last standing', how: 'Win the duel', got: () => true },
  { id: 'clean', name: 'Clean', how: 'Hit with every shot you fire', got: q => q.shots.length > 0 && q.res.log.filter(e => e.you).length === q.shots.length },
  { id: 'cunning', name: 'Cunning', how: 'Get them to shoot one of their own', got: q => q.res.log.some(e => !e.you && e.tgt !== AR_YOU) }];

/** Gun finishes: need = medals to unlock it, col = the colours it changes on the gun (see RAPID_COL in 176). */
const GUN_FINISHES = [
  { id: 'steel', name: 'Blued steel', need: 0, col: {} },
  { id: 'nickel', name: 'Nickel', need: 10, col: { s0: '#6d747d', s1: '#87909a', s2: '#a9b2bb', s3: '#c3cbd2', s4: '#e6ebee', s5: '#ffffff', w0: '#c9b88f', w1: '#e4d6b0', w2: '#f5ecd0' } },
  { id: 'brass', name: 'Old brass', need: 20, col: { s0: '#5f4113', s1: '#7f5a1c', s2: '#a87a2a', s3: '#c4963c', s4: '#e6c066', s5: '#fff0bd', w0: '#2e1a10', w1: '#45291a', w2: '#5c3a26' } },
  { id: 'night', name: 'Midnight and gold', need: 30, col: { s0: '#0f1016', s1: '#1b1d27', s2: '#2a2d3c', s3: '#383c50', s4: '#d9a93a', s5: '#ffe9a6', w0: '#5e1420', w1: '#7f1f2c', w2: '#a5303f' } }];
/** The gun's ordinary colours, kept so a finish can be taken off again. */
const RAPID_PLAIN = Object.assign({}, RAPID_COL);

/** DuelLadder: your progress. It's saved as SAVE.ladder = { medals: { duel id: [won, clean, cunning] }, best: { duel id: seconds }, gold: { duel id: beaten on Gunslinger }, gun: finish id }. */
class DuelLadder {
  get save() { const s = SAVE.ladder = SAVE.ladder || {}; for (const k of ['medals', 'best', 'gold']) s[k] = s[k] || {}; return s; }
  /** This duel's three medals, as true / false. */
  medals(id) { return this.save.medals[id] || [false, false, false]; }
  won(i) { return !!LADDER[i] && this.medals(LADDER[i].id)[0]; }
  /** Is duel i on the wall yet? The first is; each of the others goes up when the one before it is won. */
  open(i) { return i === 0 || this.won(i - 1) || this.won(i); }
  get total() { return LADDER.reduce((n, L) => n + this.medals(L.id).filter(Boolean).length, 0); }
  /** The duel to play next: the first one not won, or the last. */
  get next() { const i = LADDER.findIndex((L, k) => !this.won(k)); return i < 0 ? LADDER.length - 1 : i; }
  /** A duel has just ended. Works out the medals, pays you, and returns what was new, for the result card. */
  finish(i, sim, diff) {
    const L = LADDER[i], out = { i, win: sim.res.win, got: [false, false, false], fresh: [false, false, false], bounty: 0, score: 0, t: 0, best: false, finish: null, last: i === LADDER.length - 1 }; if (!out.win) return out;
    const had = this.medals(L.id).slice(), before = this.total, s = this.save; out.got = LADDER_MEDALS.map(m => m.got(sim)); out.fresh = out.got.map((g, k) => g && !had[k]); s.medals[L.id] = had.map((h, k) => h || out.got[k]);
    out.bounty = had[0] ? 0 : L.bounty; out.score = sim.score; bankAdd(out.bounty + out.score); if (diff === 'gunslinger') s.gold[L.id] = true;
    out.t = Math.round((sim.endAt - sim.S.k.endBeat) * 10) / 10; if (s.best[L.id] == null || out.t < s.best[L.id]) { out.best = s.best[L.id] != null; s.best[L.id] = out.t; }
    out.finish = GUN_FINISHES.find(f => f.need > before && f.need <= this.total) || null; if (out.finish) this.wear(out.finish.id); try { persist(); } catch (e) {} return out; }
  /** Puts a finish on your guns (if you've earned it). */
  wear(id) { const f = GUN_FINISHES.find(q => q.id === id) || GUN_FINISHES[0]; if (f.need > this.total) return; this.save.gun = f.id; Object.assign(RAPID_COL, RAPID_PLAIN, f.col); try { persist(); } catch (e) {} }
  /** Starts duel i. The men are always the same; their eyes wander differently every try, so you have to read them, not memorise them. */
  play(i) {
    const diff = noonDiffNow(); startNoon({ S: duelSetup(LADDER[i], diff), diff, lv: ladderLevel(i) }); this.wear(this.save.gun || 'steel'); }
}
const DUEL_LADDER = new DuelLadder();
/** The difficulty High Noon is on: the last one picked there, or the one you play the Campaign Trail on. */
const noonDiffNow = () => SAVE.noonDiff || (isCasual() ? 'pilgrim' : 'gunslinger');
/** Duel i as a High Noon level: its title, the men's names, and what happens when it's over (out = what you won, for the card). */
function ladderLevel(i) { const L = LADDER[i], lv = { id: 'ladder:' + L.id, rung: i, title: `${i + 1} · ${L.title}`, names: L.men.map(m => m.n), line: L.line, idea: L.idea, out: null, card: drawLadderResult, next: ladderNext, home: { t: 'The ladder', go: openLadder } }; lv.done = N => { lv.out = DUEL_LADDER.finish(i, N.sim, N.S.diff); }; return lv; }
/** Opens the wall. */
function openLadder() { NOON = null; MODE = 'ladder'; LADDER_UI.t0 = performance.now(); }

/* ------------------------------------------------ pixel art: the medals ------------------------------------------------ */
/**
 * The tin star, 17 × 17, one letter a pixel: d dark edge, m middle, l light, h highlight. The middle 7 × 7 is left flat (m) for
 * the emblem. Each emblem is 7 × 7: a man, a bullet, an eye.
 */
const MEDAL_STAR = ['........h........', '.......lhm.......', '.......lmm.......', '......lhmmd......', '.hl...lmmmd...lm.', '.lhhlllmmmmlllmd.', '..lhmmmmmmmmmmd..', '...lmmmmmmmmmd...', '...lmmmmmmmmmd...', '...lmmmmmmmmmd...', '...lmmmmmmmmmd...', '..lhmmmmmmmmmmd..', '.lhmmmddddmmmmmd.', '.lmmdd....ddmmmd.', '.mdd........ddmd.', '.................', '.................'];
const MEDAL_MARK = { stand: ['..xxx..', '.xxxxx.', '...x...', '..xxx..', '..xxx..', '..x.x..', '..x.x..'], clean: ['...x...', '..xxx..', '..xxx..', '..xxx..', '.......', '..xxx..', '..xxx..'], cunning: ['.......', '..xxx..', '.x...x.', 'x.xxx.x', '.x...x.', '..xxx..', '.......'] };
/** Each medal as a small picture, made once: key = medal id + (earned or not). */
const MEDAL_PIC = {};
function medalPic(id, on) {
  const key = id + on; if (MEDAL_PIC[key]) return MEDAL_PIC[key]; const c = document.createElement('canvas'); c.width = c.height = 17; const g = c.getContext('2d');
  const col = on ? { d: '#9a6a10', m: '#dfa62c', l: '#f2c94c', h: '#fff1b0' } : { d: '#b79a6c', m: '#cbb084', l: '#d3ba90', h: '#d9c29b' };   // not earned yet: a faint mark pressed into the paper
  MEDAL_STAR.forEach((row, y) => [...row].forEach((ch, x) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(x, y, 1, 1); } }));
  MEDAL_MARK[id].forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'x') { g.fillStyle = on ? '#5a3506' : '#b79a6c'; g.fillRect(x + 5, y + 5, 1, 1); } })); return MEDAL_PIC[key] = c; }
/** Draws a medal centred on (x, y), s screen pixels to a picture pixel. */
function drawMedal(g, id, on, x, y, s) { g.imageSmoothingEnabled = false; g.drawImage(medalPic(id, on), x - 8.5 * s, y - 7.5 * s, 17 * s, 17 * s); }

/* ------------------------------------------------ the wall of posters ------------------------------------------------ */
/** LADDER_UI: t0 = when the wall opened (for the newest poster's drop), guns = is the finishes panel open? */
const LADDER_UI = { t0: 0, guns: false };
/** Weathered planks, in whole 4-pixel blocks, drawn once. */
let LADDER_WALL = null;
function ladderWall() {
  if (LADDER_WALL) return LADDER_WALL; const c = document.createElement('canvas'); c.width = 240; c.height = 135; const g = c.getContext('2d'), R = soRand(77), P = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  for (let y = 0; y < 135; y += 15) { const base = ['#5d3a20', '#573519', '#623f24'][(y / 15) % 3]; P(0, y, 240, 15, base); P(0, y, 240, 1, '#74502f'); P(0, y + 14, 240, 1, '#3a2110'); P(0, y + 13, 240, 1, '#4b2c16');
    for (let k = 0; k < 26; k++) { const x = Math.floor(R() * 236), w = 4 + Math.floor(R() * 18); P(x, y + 2 + Math.floor(R() * 10), w, 1, R() < 0.5 ? '#4b2c16' : '#6c4828'); } const j = Math.floor(R() * 220) + 10; P(j, y, 1, 15, '#3a2110'); P(j - 3, y + 3, 1, 1, '#9aa0a8'); P(j + 3, y + 3, 1, 1, '#9aa0a8'); }
  return LADDER_WALL = c; }
/** One poster at (x, y), w × h. i = which duel. */
function drawPoster(g, i, x, y, w, h, t) {
  const L = LADDER[i], D = DUEL_LADDER, won = D.won(i), med = D.medals(L.id), cx = x + w / 2, next = i === D.next && !won, hov = mx >= x && mx <= x + w && my >= y && my <= y + h && !TOUCH && !LADDER_UI.guns;
  // the newest poster is slapped up when the wall opens: it drops in, squashes, and settles
  const a = next ? Math.min(1, (performance.now() - LADDER_UI.t0 - 250) / 260) : 1; if (a <= 0) { ladderNail(g, cx, y); return; } const sq = next && a < 1 ? 1 + 0.25 * (1 - a) : 1; g.save(); g.translate(cx, y); g.scale(sq, sq * (hov ? 1.03 : 1)); g.rotate([-0.012, 0.01, -0.006, 0.014, -0.01][i % 5]); g.translate(-cx, -y);
  g.fillStyle = 'rgba(20,10,4,0.35)'; g.fillRect(x + 4, y + 5, w, h); g.fillStyle = '#f0dcb0'; g.fillRect(x, y, w, h); g.fillStyle = '#e2c890'; g.fillRect(x, y + h - 8, w, 8); g.fillRect(x + w - 4, y, 4, h); g.fillStyle = '#f8ebca'; g.fillRect(x, y, w, 4);
  if (next) { g.strokeStyle = `rgba(242,201,76,${0.65 + 0.35 * Math.sin(t * 5)})`; g.lineWidth = 5; g.strokeRect(x - 1, y - 1, w + 2, h + 2); }
  txt(g, 'WANTED', cx, y + 19, 19, '#3a2414'); sans(g, `Duel ${i + 1} · ${L.men.length} men`, cx, y + 37, 11, '#7a5a3a', 'center', 800);
  // the men, smaller as the crowd grows; the back row behind the front
  const n = L.men.length, rows = n > 6 ? 2 : 1, per = Math.ceil(n / rows), s = n > 6 ? 1.35 : n > 4 ? 1.6 : n > 3 ? 2 : 2.5, gap = Math.min(30, (w - 26) / per); for (let r = 0; r < rows; r++) for (let k = 0; k < per; k++) { const j = r * per + k, m = L.men[j]; if (!m) continue; hnMan(g, AR_LOOKS[j], cx + (k - (per - 1) / 2) * gap, y + (rows > 1 ? 74 + r * 31 : 103), s, { shadow: false, spr: arSpr(m.sp, j) }); }
  g.font = `14px ${RYE}`; const fit = Math.min(14, Math.floor(14 * (w - 14) / g.measureText(L.title).width)); txt(g, L.title, cx, y + 118, fit, '#3a2414'); txt(g, money(L.bounty), cx, y + 136, 15, won ? '#a58a5c' : '#9a3a20');
  LADDER_MEDALS.forEach((m, k) => drawMedal(g, m.id, med[k], cx + (k - 1) * 40, y + 161, 2)); const best = D.save.best[L.id]; if (best != null) sans(g, `${best.toFixed(1)} s`, x + w - 10, y + 37, 11, '#7a5a3a', 'right', 800);
  if (won) { g.save(); g.translate(cx, y + 80); g.rotate(-0.22); const gold = D.save.gold[L.id]; g.fillStyle = 'rgba(248,235,202,0.88)'; g.fillRect(-46, -14, 92, 28); g.strokeStyle = g.fillStyle = gold ? '#a8740c' : '#a8321c'; g.lineWidth = 3; g.strokeRect(-46, -14, 92, 28); g.font = `18px ${RYE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CAUGHT', 0, 1); g.restore(); }
  ladderNail(g, cx, y + 5); g.restore(); if (!LADDER_UI.guns) BTNS.push({ x, y, w, h, cb: () => { SFX.click(); DUEL_LADDER.play(i); } }); }
function ladderNail(g, x, y) { g.fillStyle = '#2b1a0e'; g.fillRect(x - 4, y - 4, 8, 8); g.fillStyle = '#9aa0a8'; g.fillRect(x - 4, y - 4, 6, 6); g.fillStyle = '#c9ced4'; g.fillRect(x - 4, y - 4, 2, 2); }
/** The whole screen. */
SCREEN_DRAW.ladder = g => {
  const t = performance.now() / 1000, D = DUEL_LADDER, W_ = 168, H_ = 186; g.imageSmoothingEnabled = false; g.drawImage(ladderWall(), 0, 0, 960, 540); outlined(g, 'The Duel Ladder', 480, 40, 38, '#f2c94c');
  drawMedal(g, 'stand', true, 40, 40, 2); outlined(g, `${D.total} / ${LADDER.length * 3}`, 64, 41, 21, '#fff1b0', 'left'); outlined(g, money(bank()), 936, 41, 21, '#fff1b0', 'right');
  for (let i = 0; i < LADDER.length; i++) { const x = 36 + (i % 5) * 180, y = 82 + Math.floor(i / 5) * 200; if (D.open(i)) drawPoster(g, i, x, y, W_, H_, t); else { g.fillStyle = 'rgba(246,226,180,0.07)'; g.fillRect(x, y, W_, H_); ladderNail(g, x + W_ / 2, y + 5); } }
  // along the bottom (off while the finishes panel is open)
  const on = !LADDER_UI.guns, B = (x, w, s, cb, fill) => button(g, x, 489, w, 42, s, on ? cb : () => {}, { size: 16, r: 12, fill: fill || '#fff8ec' });
  B(36, 130, 'Back', () => { SFX.click(); openNoonHome(); }); B(178, 200, 'Gun finishes', () => { SFX.click(); LADDER_UI.guns = true; }); if (LADDER_UI.guns) drawFinishes(g); };
/** The finishes panel: each gun drawn with its colours, and how many medals it needs. */
function drawFinishes(g) {
  const D = DUEL_LADDER; BTNS.length = 0; BTNS.push({ x: 0, y: 0, w: 960, h: 540, quiet: true, cb: () => {} }); g.fillStyle = 'rgba(20,10,4,0.72)'; g.fillRect(0, 0, 960, 540); rr(g, 60, 96, 840, 346, 18); g.fillStyle = '#f6e7c8'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#5a3518'; g.stroke(); txt(g, 'Gun finishes', 480, 130, 28, '#3a2414');
  GUN_FINISHES.forEach((f, k) => { const x = 82 + k * 202, ok = D.total >= f.need, mine = (D.save.gun || 'steel') === f.id; rr(g, x, 156, 190, 216, 12); g.fillStyle = mine ? '#f2c94c' : '#fff8ec'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#7a4b22'; g.stroke(); g.save(); if (!ok) g.globalAlpha = 0.45; drawFinish(g, f, x + 95, 250, 3); g.restore(); txt(g, f.name, x + 95, 322, 16, '#3a2414');
    if (ok) button(g, x + 35, 336, 120, 28, mine ? 'Wearing' : 'Wear', () => { SFX.click(); D.wear(f.id); }, { size: 13, r: 9, fill: mine ? '#f6e7c8' : '#f2c94c' }); else { drawMedal(g, 'stand', true, x + 62, 350, 1.5); sans(g, `${f.need} medals`, x + 78, 351, 14, '#7a5a3a', 'left', 800); } });
  button(g, 405, 386, 150, 42, 'Done', () => { SFX.click(); LADDER_UI.guns = false; }, { size: 18, fill: '#fff8ec' }); }
/** The gun in one finish, seen from behind with three rounds fired, centred on (x, y). Borrows the gun view's own drawing. */
function drawFinish(g, f, x, y, s) { const V = RAPID_VIEW, now = Object.assign({}, RAPID_COL); Object.assign(RAPID_COL, RAPID_PLAIN, f.col); V.g.clearRect(0, 0, 180, 96); V.gun({ P: RAPID_POSES.cock, pose: 9, cocked: true, fired: 3, n: 3 }, 0, 0); Object.assign(RAPID_COL, now); g.imageSmoothingEnabled = false; g.drawImage(V.pic, V.OX - 16, V.OY - 24, 32, 46, x - 16 * s, y - 27 * s, 32 * s, 46 * s); }

/* ------------------------------------------------ the posters before a duel, and the card after it ------------------------------------------------ */
/** Before a duel: who they are. Up to four men get the full posters High Noon already has; a bigger crowd gets a small card each. */
function drawCrowdIntro(g, sim, t, lv) {
  const names = sim.men.map((m, i) => lv.names ? lv.names[i] : sim.nm(i)), n = sim.men.length, cols = n > 8 ? 6 : n > 6 ? 4 : 3, rows = Math.ceil(n / cols), w = n > 8 ? 142 : 262, h = n > 8 ? 144 : 112; arDrawFrame(g, sim, t, {}); g.fillStyle = 'rgba(20,16,12,0.76)'; g.fillRect(0, 0, 960, 540); a2t(g, lv.title, 480, 40, 32, '#f2c94c'); if (lv.line) a2t(g, lv.line, 480, 70, 15, '#f0dcb0');
  sim.men.forEach((m, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), x = 480 + (i % cols - (inRow - 1) / 2) * (w + 10) - w / 2, y = 90 + r * (h + 10), small = n > 8, hate = m.e === 'angry' ? `hates ${m.grudge === AR_YOU ? 'you' : names[m.grudge]}` : SO_EYES[m.e].short;
    g.fillStyle = '#f0dcb0'; g.fillRect(x, y, w, h); g.lineWidth = 3; g.strokeStyle = SO_SPD[m.spd].col; g.strokeRect(x, y, w, h); const px = small ? x + 36 : x + 46, ry = small ? y + 46 : y + 50; hnMan(g, AR_LOOKS[i], px, small ? y + 82 : y + 92, small ? 2.9 : 3.5, { shadow: false, spr: arSpr(m.spd, i), arm: true, armCol: SO_SPD[m.spd].col });
    soRing3(g, small ? x + 98 : x + 112, ry, small ? 19 : 20, { nerve: 0.25 }, { eye: 'you', type: m.e, fill: 0.25, spd: m.spd }, t); if (small) { a2t(g, names[i], x + w / 2, y + 101, 15, '#3a2414'); a2t(g, `${SO_EYES[m.e].name} · ${SO_SPD[m.spd].name}`, x + w / 2, y + 119, 11, '#3a2414', 'system-ui'); a2t(g, hate, x + w / 2, y + 135, 11, '#3a2414', 'system-ui'); }
    else { a2t(g, names[i], x + 146, y + 26, 16, '#3a2414', RYE, 'left'); a2t(g, SO_EYES[m.e].name, x + 146, y + 48, 13, SO_EYES[m.e].col, 'system-ui', 'left'); a2t(g, SO_SPD[m.spd].name, x + 146, y + 66, 13, '#3a2414', 'system-ui', 'left'); a2t(g, hate, x + w / 2, y + 101, 12, '#3a2414', 'system-ui'); } });
  if (lv.idea) a2t(g, lv.idea, 480, 408, 16, '#9fd0e8'); arDrawBars(g, sim, {}); }
PIPES.drawCrosshair.around('181_ladder#cross', 7806, function (next, g) { if (NOON_MENUS.includes(MODE)) return; return next(g); });
/** After the recap: the verdict, the medals stamped on one by one, the money counting up, and where to next. T = seconds since the card came up. */
function drawLadderResult(g, N, R) {
  const o = N.lv.out, T = R.t, L = LADDER[N.lv.rung], last = R.shots.find(q => q.tgt === AR_YOU && !q.miss); g.fillStyle = 'rgba(20,12,6,0.55)'; g.fillRect(0, 0, 960, 540); const k = Math.min(1, T / 0.22), pop = 1 + 0.18 * (1 - k) * (1 - k); g.save(); g.translate(480, 250); g.scale(pop, pop); rr(g, -350, -186, 700, 372, 20); g.fillStyle = '#f6e7c8'; g.fill(); g.lineWidth = 6; g.strokeStyle = o.win ? '#b5871f' : '#9a1f18'; g.stroke();
  txt(g, o.win ? (o.last ? 'Last man standing!' : 'You win!') : 'You’re down', 0, -140, 46, o.win ? '#9a6a10' : '#9a1f18'); sans(g, o.win ? `${N.lv.title} · ${o.t.toFixed(1)} s${o.best ? ' · your best yet' : ''}` : last ? `${R.name(last.by)} shot you. ${R.words(last)[1]}` : 'Some of them are still standing.', 0, -102, 17, '#3a2414', 'center', 700);
  const had = DUEL_LADDER.medals(L.id); LADDER_MEDALS.forEach((m, i) => { const x = (i - 1) * 214, at = 0.45 + i * 0.3, on = o.got[i] ? T >= at : had[i], q = o.got[i] && T >= at ? Math.min(1, (T - at) / 0.16) : 1;   // a medal comes down big, squashes as it's stamped, then settles
    g.save(); g.translate(x, -42); g.scale(1 + (1 - q) * 1.2, 1 + (1 - q) * 0.7); drawMedal(g, m.id, on, 0, 0, 4); g.restore(); if (o.fresh[i] && T >= at) { rr(g, x + 24, -82, 46, 18, 9); g.fillStyle = '#c23b22'; g.fill(); sans(g, 'NEW', x + 47, -73, 11, '#fff8ec', 'center', 900); } txt(g, m.name, x, 8, 18, on ? '#3a2414' : '#a58a5c'); sans(g, m.how, x, 29, 12, '#7a5a3a', 'center', 700); });
  if (o.win) { const c = clamp((T - 1.35) / 0.7, 0, 1), rows = [...(o.bounty ? [['Bounty', o.bounty]] : []), ['Score', o.score]]; rows.forEach(([s, v], i) => { sans(g, s, -20, 62 + i * 22, 15, '#7a5a3a', 'right', 800); txt(g, money(Math.round(v * c)), 20, 62 + i * 22, 17, '#3a2414', 'left'); }); if (o.finish && T > 2.1) { drawFinish(g, o.finish, 262, 72, 1.3); sans(g, 'New finish:', 218, 62, 12, '#7a5a3a', 'right', 800); txt(g, o.finish.name, 218, 80, 14, '#3a2414', 'right'); } } else sans(g, 'They’ll stand in the same places. Watch where they look.', 0, 72, 15, '#7a5a3a', 'center', 700);
  g.restore(); const B = (x, w, s, cb, gold) => button(g, x, 376, w, 46, s, cb, { size: 18, fill: gold ? '#f2c94c' : '#fff8ec' }); ladderNext(N).forEach((b, i, all) => { const w = 190, x = 480 + (i - (all.length - 1) / 2) * 206 - w / 2; B(x, w, b.t, b.go, b.c === 'act'); }); }
/** What you can do after a duel: the same list for the card's buttons and the big upright ones. */
function ladderNext(N) { const o = N.lv.out, again = { t: 'Again', go: noonRetry }, wall = { t: 'The ladder', go: () => { SFX.click(); openLadder(); } }; return o && o.win && !o.last ? [{ t: 'Next duel', c: 'act', go: () => { SFX.click(); DUEL_LADDER.play(N.lv.rung + 1); } }, again, wall] : o && o.win ? [Object.assign(wall, { c: 'act' }), again] : [Object.assign(again, { c: 'act' }), wall]; }
/** Sounds for the card: a stamp for each medal, then coins. Each is heard once; snd = how far we've got. */
PIPES.update.after('181_ladder#sounds', 7811, function () { const N = NOON, R = N && N.recap; if (MODE !== 'noon' || !N || N.lv.rung == null || !R || !R.over || !N.lv.out) return; const o = N.lv.out; o.snd = o.snd || 0;
  const due = [...o.got.map((g, i) => [0.45 + i * 0.3, g && (() => { noise(0.06, 500, 0.3); tone(880 + i * 180, 0.16, 'triangle', 0.12); vib(12); })]), [1.35, o.win && (() => { for (let k = 0; k < 6; k++) setTimeout(() => tone(1500 + k * 90, 0.05, 'square', 0.05), k * 90); })]]; while (o.snd < due.length && R.t >= due[o.snd][0]) { if (due[o.snd][1]) due[o.snd][1](); o.snd++; } });
if (window.__TESTMODE) Object.assign(window.__DGX, { LADDER, DUEL_LADDER, openLadder, LADDER_UI, ladderNext, GUN_FINISHES, medalPic, drawFinish });
PAD_VIEWS.ladder = () => { const D = DUEL_LADDER, i = D.next, b = (t, go) => ({ t, s: '', c: 'small', go: () => { SFX.click(); go(); } });   // the wall: straight to the next duel, or tap any poster
  return [[{ t: 'Duel ' + (i + 1), s: LADDER[i].title, c: 'act', go: () => { SFX.click(); LADDER_UI.guns = false; D.play(i); } }], [b('Gun finishes', () => { LADDER_UI.guns = !LADDER_UI.guns; }), b('Back', () => { LADDER_UI.guns = false; openNoonHome(); })]]; };

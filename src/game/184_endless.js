/* ==========================================================================================================
   ENDLESS: duel after duel until your third strike (approved Dec 30; DRAFT, Jan 2, 2027)
     · Every duel comes from the run's seed, so the same seed is the same run for everyone: that's today's run, and any seed a friend gives you.
     · It grows: more men, then new kinds of eyes, then quicker colours.
     · A lost duel is a strike, and the run moves on. Three strikes and it's over.
     · After a win you go straight on (tap to hurry it). After a loss you see how it happened first.
     · Your score is how many duels you won. The money goes into your bank when the run ends.
   ========================================================================================================== */

/** How many men stand in duel k (1, 2, 3 …). After the list runs out it stays at twelve. */
const ENDLESS_MEN = [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9, 10, 11, 12];
/** Duel k of the run with this seed. */
function endlessDuel(seed, k) { const R = soRand(seed * 131 + k * 7907), eyes = DUEL_EYES.slice(0, k < 3 ? 1 : k < 5 ? 2 : k < 7 ? 3 : 4); return dealDuel(R, ENDLESS_MEN[Math.min(k, ENDLESS_MEN.length) - 1], eyes, Math.min(1, (k - 1) / 15)); }
/** Today's run: number 1 was January 1, 2027, by your own calendar. */
function dailyNumber() { const d = new Date(); return Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2027, 0, 1)) / 86400000) + 1); }   // (never below 1, in case a device's clock is wrong)
const dailySeed = n => Math.floor(soRand(n * 48271 + 9)() * 33554432);
/** A run's seed as five letters, and back. */
const seedText = s => toLetters(BigInt(s), 5), seedRead = t => { const s = String(t || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); if (s.length !== 5) return null; const v = fromLetters(s); return v == null ? null : Number(v); };

/** EndlessRun: one run. k = which duel you're on, won, strikes, money, over; day = today's number if it's the daily run (else 0). */
class EndlessRun {
  constructor(seed, day) { Object.assign(this, { seed, day: day || 0, diff: noonDiffNow(), k: 0, won: 0, strikes: 0, money: 0, over: false, best: false }); }
  get name() { return this.day ? `Today’s run · #${this.day}` : `Run ${seedText(this.seed)}`; }
  /** Steps straight into the next duel: no posters, just its number and how many men. */
  next() { this.k++; const L = endlessDuel(this.seed, this.k), run = this, lv = { id: 'endless', title: `${this.name} · duel ${this.k}`, names: L.men.map(m => m.n), run, home: { t: 'Quit', go: () => run.quit() }, out: null, hud: endlessHud, card: endlessCard, next: endlessNext };
    lv.done = N => run.score(N, lv); startNoon({ S: duelSetup(L, this.diff, this.seed % 99991 + this.k * 101), diff: this.diff, lv }); noonPlay(); lv.t0 = performance.now(); DUEL_LADDER.wear(DUEL_LADDER.save.gun || 'steel'); tone(392, 0.12, 'triangle', 0.12); setTimeout(() => tone(523, 0.18, 'triangle', 0.12), 110); }
  /** A duel is over: a win pays, a loss is a strike, and the third strike ends the run. */
  score(N, lv) { const win = N.sim.res.win, n = N.sim.men.length, pay = win ? N.sim.score + 50 * n : 0; if (win) { this.won++; this.money += pay; } else this.strikes++; if (this.strikes >= 3) this.end(); lv.out = { win, pay, snd: 0 }; N.recap = new DuelRecap(N); if (win) { N.recap.over = true; N.recap.t = 0; } }
  /** The run ends: bank the money and keep the record. */
  end() { if (this.over) return; this.over = true; if (this.k < 2 && !this.strikes && !this.won) return;   // left before the first duel was over: nothing to record
    bankAdd(this.money); const s = SAVE.endless = SAVE.endless || { best: 0, days: {} }; this.best = this.won > s.best; s.best = Math.max(s.best, this.won); if (this.day) { s.days[this.day] = Math.max(s.days[this.day] || 0, this.won); for (const d of Object.keys(s.days)) if (+d < this.day - 30) delete s.days[d]; } try { persist(); } catch (e) {} }
  /** Leaving early keeps what you've earned. */
  quit() { SFX.click(); this.end(); openNoonScreen('endless'); }
  /** What you paste to a friend. */
  get share() { return `Too Many Outlaws · ${this.day ? `Dry Gulch Daily #${this.day}` : `Endless ${seedText(this.seed)}`} · ${this.won} duel${this.won === 1 ? '' : 's'} won · ${money(this.money)} · ${SO_DIFF[this.diff].name}`; }
}
/** Starts a run from a seed (day = today's number for the daily one). */
function startEndless(seed, day) { new EndlessRun(seed, day).next(); }

/* ---- what you see ---- */
/** Pixel pictures, one letter a pixel: a hat (a strike is a hat with a hole shot in it), a skull for how hard a duel is, and a curled arrow for replays. */
const NOON_PIX = { hat: ['....bbbb.....', '...bhbbbb....', '...bhbbbb....', '...bhbbbb....', '...kkkkkk....', 'bb.bbbbbb..bb', '.bbbbbbbbbbb.', '...dddddd....'], holed: ['....gggg.....', '...ghgggg....', '...ghgrrg....', '...ghgrrg....', '...kkkkkk....', 'gg.gggggg..gg', '.ggggggggggg.', '...dddddd....'],
  skull: ['..wwwww..', '.wwwwwww.', 'wwwwwwwww', 'wkkwwwkkw', 'wkkwwwkkw', 'wwwwkwwww', '.wwwwwww.', '..wkwkw..', '..wwwww..'], again: ['.....aaaa..', '...aa....a.', 'a.a.......a', 'aa........a', 'aaa.......a', '..........a', '.a.......a.', '..aa...aa..', '....aaa....'] };
const NOON_PIX_COL = { b: '#8a5a2b', h: '#b07a42', k: '#2b1d14', d: '#5a3518', g: '#8c8276', r: '#c23b22', w: '#f6e7c8', a: '#f2c94c' };
/** Draws one of those, its middle at (x, y), s screen pixels to a picture pixel. faint = not earned or not lit. */
function noonPix(g, k, x, y, s, faint) { const P = NOON_PIX[k], w = P[0].length, h = P.length, X = Math.round(x - w * s / 2), Y = Math.round(y - h * s / 2); g.save(); if (faint) g.globalAlpha = 0.25; P.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.') return; g.fillStyle = NOON_PIX_COL[c]; g.fillRect(X + i * s, Y + j * s, s, s); })); g.restore(); }
/** During a duel: three hats for your strikes, duels won, and "Duel 7" swinging in at the start. */
function endlessHud(g, N) {
  const run = N.lv.run; if (N.sim.ph === 'done') return; rr(g, 150, 8, 222, 31, 10); g.fillStyle = 'rgba(20,16,12,0.72)'; g.fill(); for (let i = 0; i < 3; i++) noonPix(g, i < run.strikes ? 'holed' : 'hat', 174 + i * 34, 23, 2, false); outlined(g, `${run.won} won`, 276, 24, 17, '#fff1b0', 'left');
  const t = (performance.now() - N.lv.t0) / 1000; if (t < 1.5) { const a = Math.min(1, t / 0.14), b = clamp((t - 1.2) / 0.3, 0, 1); g.save(); g.globalAlpha = 1 - b; g.translate(480, 72); g.scale(1 + (1 - a) * 0.8, 1 - (1 - a) * 0.3); outlined(g, `Duel ${run.k} · ${N.sim.men.length} men`, 0, 0, 40, '#f2c94c');   // up in the sky, clear of everyone's rings
    g.restore(); } }
/** What you can do next, for the card and the big upright buttons. */
function endlessNext(N) { const run = N.lv.run, go = (t, f, c) => ({ t, c, go: () => { SFX.click(); f(); } }); if (!run.over) return [go('Next duel', () => run.next(), 'act'), go('Quit', () => run.quit())];
  return [go('New run', () => startEndless(Math.floor(Math.random() * 33554432)), 'act'), go('This run again', () => startEndless(run.seed, run.day)), go('Share', () => CODE_BOX.show('Share this', run.share)), go('Done', () => openNoonScreen('endless'))]; }
/** The card after a duel, or after the run. T = seconds since it came up. */
function endlessCard(g, N, R) {
  const run = N.lv.run, o = N.lv.out, T = R.t, k = Math.min(1, T / 0.2), pop = 1 + 0.18 * (1 - k) * (1 - k), last = R.shots.find(q => q.tgt === AR_YOU && !q.miss), h = run.over ? 330 : 236; if (o.snd < 1) { o.snd = 1; if (o.win) { tone(660, 0.09, 'triangle', 0.14); setTimeout(() => tone(990, 0.16, 'triangle', 0.14), 90); } else { noise(0.1, 320, 0.3); vib(25); } }
  g.fillStyle = `rgba(20,12,6,${run.over ? 0.6 : 0.4})`; g.fillRect(0, 0, 960, 540); g.save(); g.translate(480, 240); g.scale(pop, pop); rr(g, -300, -h / 2, 600, h, 20); g.fillStyle = '#f6e7c8'; g.fill(); g.lineWidth = 6; g.strokeStyle = o.win ? '#b5871f' : '#9a1f18'; g.stroke(); const y0 = -h / 2;
  if (run.over) { txt(g, run.strikes >= 3 ? 'Three strikes' : 'Run over', 0, y0 + 46, 40, '#9a1f18'); sans(g, run.name + ' · ' + SO_DIFF[run.diff].name, 0, y0 + 80, 15, '#7a5a3a', 'center', 700); txt(g, `${run.won}`, 0, y0 + 142, 84, '#3a2414'); txt(g, run.won === 1 ? 'duel won' : 'duels won', 0, y0 + 196, 21, '#3a2414'); txt(g, money(Math.round(run.money * clamp((T - 0.4) / 0.8, 0, 1))), 0, y0 + 228, 22, '#9a6a10'); sans(g, run.best ? 'Your best run yet!' : `Your best: ${(SAVE.endless || {}).best || 0}`, 0, y0 + 256, 15, run.best ? '#2f7a40' : '#7a5a3a', 'center', 800); }
  else { txt(g, o.win ? 'You win!' : `Strike ${run.strikes}`, 0, y0 + 48, 44, o.win ? '#9a6a10' : '#9a1f18'); sans(g, o.win ? `+${money(o.pay)}` : last ? `${R.name(last.by)} shot you. ${R.words(last)[1]}` : 'Some of them are still standing.', 0, y0 + 86, 17, '#3a2414', 'center', 700);
    for (let i = 0; i < 3; i++) { const hit = !o.win && i === run.strikes - 1, q = hit ? Math.min(1, Math.max(0, T - 0.25) / 0.15) : 1, was = i < run.strikes - (hit && q <= 0 ? 1 : 0); g.save(); g.translate((i - 1) * 74, y0 + 134); if (hit && q > 0 && q < 1) { g.translate(0, -10 * Math.sin(q * Math.PI)); g.rotate(0.3 * Math.sin(q * Math.PI)); } noonPix(g, was ? 'holed' : 'hat', 0, 0, 4); g.restore(); } }
  g.restore(); const list = endlessNext(N), w = run.over ? 132 : 180; list.forEach((b, i) => button(g, 480 + (i - (list.length - 1) / 2) * (w + 10) - w / 2, 240 + h / 2 - 58, w, 42, b.t, b.go, { size: run.over ? 14 : 17, fill: b.c ? '#f2c94c' : '#fff8ec' }));
  if (!run.over && o.win) { const f = clamp(T / 2.2, 0, 1); rr(g, 330, 240 + h / 2 - 76, 300, 8, 4); g.fillStyle = '#e2c890'; g.fill(); rr(g, 330, 240 + h / 2 - 76, Math.max(8, 300 * f), 8, 4); g.fillStyle = '#e08a2b'; g.fill(); } }   // the bar fills, then the next duel starts by itself
PIPES.update.after('184_endless#on', 7812, function () { const N = NOON; if (MODE === 'noon' && !PAUSED && N && N.lv.run && N.recap && N.recap.over && !N.lv.run.over && N.lv.out && N.lv.out.win && N.recap.t > 2.2) N.lv.run.next(); });
if (window.__TESTMODE) Object.assign(window.__DGX, { EndlessRun, startEndless, endlessDuel, dailyNumber, dailySeed, seedText, seedRead });

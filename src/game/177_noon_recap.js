/* ---------- High Noon: the recap (approved Jan 2) ----------
   Playtesters found the results hard to follow. So instead of a list of names and times, the fight is told back one shot at
   a time: the shooter and the man he hit stay bright while everyone else dims, a line runs from one to the other, he falls,
   and a caption says who shot whom and why in plain words. Then one big card: did you win, and if not, who got you and why.
   A tap goes to the next shot. Debug › High Noon › Recap switches it off, for the old list of names and times. */
let NOON_RECAP = true;
const noonRecapOn = () => NOON_RECAP;
/** Why each shot went where it did, in plain words. t = the man it hit. The keys are the reasons sim.pick gives (170). */
const NOON_WHY = {
  grudge: t => `He had a grudge against ${t}.`, look: t => `He was looking at ${t}.`, watch: t => `${t === 'you' ? 'You were' : t + ' was'} looking at him.`, nobody: () => 'Nobody was looking at him, so he picked you.',
  first: t => `${t === 'you' ? 'You' : t} touched ${t === 'you' ? 'your' : 'his'} gun first.`, eyes: t => `His eyes were on ${t}.`, third: () => 'From his third shot on, it’s always you.', last: () => 'He had nobody else left to shoot.',
};
const RECAP_T = { aim: 0.55, fly: 0.12, beat: 2.3 };      // seconds: pick out the shooter, the bullet's line, the whole beat
class DuelRecap {
  constructor(N) { this.N = N; this.sim = N.sim; this.shots = N.sim.res.log.filter(e => e.tgt != null); this.i = 0; this.t = 0; this.over = !this.shots.length; this.fired = false; }
  name(id, start) { return id === AR_YOU ? (start ? 'You' : 'you') : this.sim.nm(id); }
  /** What the caption says about shot e: [headline, the reason]. */
  words(e) {
    const t = this.name(e.tgt), head = `${this.name(e.by, true)} ${e.miss ? 'missed' : 'shot'} ${t}`;
    if (e.you) return [head, e.left >= 1 ? `You beat him with ${Math.floor(e.left)} notch${e.left >= 2 ? 'es' : ''} to spare.` : 'You only just beat him.'];
    if (e.meant != null) return [head, `He was aiming at ${this.name(e.meant)}, but ${t} was in the way.`]; return [head, NOON_WHY[e.r] ? NOON_WHY[e.r](t) : ''];
  }
  next() { SFX.click(); if (this.t < RECAP_T.aim) { this.t = RECAP_T.aim; return; } this.i++; this.t = 0; this.fired = false; if (this.i >= this.shots.length) this.over = true; }
  update(dt) { this.t += dt; if (this.over) return; const e = this.shots[this.i]; if (!this.fired && this.t >= RECAP_T.aim) { this.fired = true; soSfx.play(e.you ? 'shot' : 'far', 0.8); if (e.tgt !== AR_YOU) setTimeout(() => soSfx.play('fall'), 400); } if (this.t > RECAP_T.beat) { this.i++; this.t = 0; this.fired = false; if (this.i >= this.shots.length) { this.over = true; soSfx.play(this.sim.res.win ? 'pop' : 'fall', 4); } } }
  /** The duel as it stood just before shot i: a stand-in for the real one, so the duel's own drawing code can draw it. */
  scene() { const e = this.shots[this.i], down = this.shots.slice(0, this.i).map(q => q.miss ? null : q.tgt), now = this.t; return Object.assign(Object.create(this.sim), { ph: 'recap', pt: now, men: this.sim.men.map(m => { const hitNow = e && !e.miss && e.tgt === m.i && now >= RECAP_T.aim + RECAP_T.fly, was = down.includes(m.i); return Object.assign({}, m, { alive: this.over ? m.alive : !(was || hitNow), downT: was ? -9 : RECAP_T.aim + RECAP_T.fly, rs: 1, flick: 0, nerve: 0 }); }) }); }
}
/** Name tag over a man's head: who's who while the caption talks about them. */
function recapTag(g, x, y, s, col) { g.font = `18px ${RYE}`; const w = g.measureText(s).width + 22, cx = clamp(x, w / 2 + 6, 954 - w / 2); rr(g, cx - w / 2, y - 14, w, 28, 9); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = '#3a2414'; g.stroke(); txt(g, s, cx, y + 1, 18, '#2b1d14'); }
function drawRecap(g, t) {
  const N = NOON, R = N.recap && N.recap.sim === N.sim ? N.recap : N.recap = new DuelRecap(N), sim = R.scene(), e = R.shots[R.i], head = m => [m.x, m.foot - 22 * m.s], chest = id => id === AR_YOU ? [110, 440] : [sim.men[id].x, sim.men[id].foot - 13 * sim.men[id].s];
  arDrawFrame(g, sim, t, {}); g.save();
  if (!R.over) {
    // everyone else dims; the two men this shot is about are drawn again on top, bright
    g.fillStyle = `rgba(20,12,6,${0.55 * Math.min(1, R.t / 0.2)})`; g.fillRect(0, 0, 960, 540); const pair = [e.by, e.tgt].filter(id => id !== AR_YOU).map(id => sim.men[id]).sort((a, b) => a.foot - b.foot);
    pair.forEach(m => arMan(g, m, m.x, m.foot, m.s, t, { tr: 0, dy: 0, sq: 0, reach: 1, drawn: true, now: sim.pt, flash: m.i === e.by && R.t >= RECAP_T.aim && R.t < RECAP_T.aim + 0.08 }));
    if (e.by === AR_YOU || e.tgt === AR_YOU) hnHand(g, 58, 474, 3.4, 1, { t, shirt: '#36455a', sleeve: '#36455a' });
    const [x0, y0] = chest(e.by), [x1, y1] = chest(e.tgt), k = clamp((R.t - RECAP_T.aim) / RECAP_T.fly, 0, 1), col = e.you ? '#f2c94c' : e.tgt === AR_YOU ? '#e04a32' : '#fff1b0';
    if (R.t >= RECAP_T.aim) { g.lineCap = 'round'; for (const [c, w] of [['rgba(43,29,20,0.8)', 9], [col, 4.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); g.stroke(); }
      if (k === 1) { const a = Math.atan2(y1 - y0, x1 - x0); g.fillStyle = col; g.strokeStyle = '#2b1d14'; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 20 * Math.cos(a - 0.45), y1 - 20 * Math.sin(a - 0.45)); g.lineTo(x1 - 20 * Math.cos(a + 0.45), y1 - 20 * Math.sin(a + 0.45)); g.closePath(); g.fill(); g.stroke(); } }
    if (e.tgt === AR_YOU && !e.miss && k === 1) { g.fillStyle = 'rgba(194,40,24,0.35)'; g.fillRect(0, 0, 960, 540); }
    for (const id of [e.by, e.tgt]) { const [x, y] = id === AR_YOU ? [60, 395] : head(sim.men[id]); recapTag(g, x, Math.max(128, y - 18), R.name(id, true), id === AR_YOU ? '#9fd0e8' : id === e.by ? '#f2c94c' : '#f6e7c8'); }
    // the caption: what happened, and why
    // (along the top, because the nearest men stand at the very bottom)
    const [a, b] = R.words(e), up = (1 - Math.min(1, R.t / 0.15)) * -20; rr(g, 130, 12 + up, 740, 86, 16); g.fillStyle = '#f6e7c8'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#5a3518'; g.stroke();
    txt(g, a, 510, 42 + up, 28, '#3a2414'); sans(g, b, 510, 74 + up, 17, '#5a3a1c', 'center', 700); rr(g, 142, 24 + up, 62, 62, 31); g.fillStyle = '#5a3518'; g.fill(); txt(g, `${R.i + 1}/${R.shots.length}`, 173, 56 + up, 20, '#f2c94c');
  } else if (N.lv.rung != null && N.lv.out) drawLadderResult(g, N, R);   // a ladder duel has its own card: medals and pay (181)
  else {
    // the verdict
    const res = N.sim.res, k = Math.min(1, R.t / 0.22), pop = 1 + 0.18 * (1 - k) * (1 - k), last = R.shots.find(q => q.tgt === AR_YOU && !q.miss), by = last && R.name(last.by);
    const [big, small] = res.win ? ['You win!', 'You’re the last one standing.'] : last ? ['You’re down', `${by} shot you. ${R.words(last)[1]}`] : ['Time’s up', 'Some of them are still standing.'];
    g.fillStyle = 'rgba(20,12,6,0.45)'; g.fillRect(0, 0, 960, 540); g.translate(480, 200); g.scale(pop, pop); rr(g, -330, -96, 660, 192, 20); g.fillStyle = '#f6e7c8'; g.fill(); g.lineWidth = 6; g.strokeStyle = res.win ? '#b5871f' : '#9a1f18'; g.stroke();
    txt(g, big, 0, -32, 62, res.win ? '#9a6a10' : '#9a1f18'); sans(g, small, 0, 26, 19, '#3a2414', 'center', 700); sans(g, `You dropped ${R.shots.filter(q => q.you).length} · they dropped ${R.shots.filter(q => !q.you && q.tgt !== AR_YOU).length} of their own`, 0, 62, 15, '#7a5a3a', 'center', 700);
  } g.restore();
}
PIPES.update.around('177_recap', 7797, function (next, rdt) { const N = NOON; if (MODE === 'noon' && N && N.recap && N.sim.ph === 'done' && !PAUSED) N.recap.update(Math.min(0.05, rdt || 0)); return next(rdt); });
if (window.__TESTMODE) Object.assign(window.__DGX, { recapSet: v => { NOON_RECAP = v; }, drawRecap, DuelRecap, WIND, FALL_CLIPS, arFallOf });

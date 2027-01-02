/* ==========================================================================================================
   RAPID FIRE — your gun in High Noon's gun view (approved in the Hub, Dec 22; in the game Jan 2, 2027)
     · Rapid  (fan the hammer)  the left palm flies off to the right with the shot, whips back left, and drags the hammer. 4 poses.
     · Span   (palm roll)       the left palm circles over the top and cocks the gun on its way down. 5 poses.
     · Target (thumb cock)      the left hand cups the right, and only its thumb moves. 7 poses.
   All three share one gun: the cylinder faces you, brass when loaded and a dull, dented case once fired; it turns one
   chamber each time the hammer is pulled back, and the hammer snaps down on every shot. After six, the empty gun
   drops away and the second one comes up.

   It's real pixel art: everything is placed on a small 180 × 96 picture in whole pixels, which is then shown 3 times
   bigger (the same pixel size as the Campaign Trail's six-shooters). Nothing is rotated, so no pixel is ever blurred.

   It only draws. The rules (speed, spread, when you can fire) stay in 170_high_noon.js, so replays still match.
   ========================================================================================================== */

/**
 * RAPID_POSES — where the left hand is in each pose, in small-picture pixels from the middle of the cylinder (x right,
 * y down). poses[0] is the shot itself. cockAt = the pose in which the hammer is pulled back and the cylinder turns.
 * kick = how far the gun jumps back with the shot; climb = how far it creeps up with every shot in a row.
 */
const RAPID_POSES = {
  fan: { poses: [[29, -7], [-25, -16], [-14, -6], [4, -11]], rest: [4, -9], cockAt: 2, kick: 5, climb: 1 },
  roll: { poses: [[16, 0], [11, -14], [-5, -16], [-17, -9], [-10, -6]], rest: [-9, -5], cockAt: 4, kick: 3, climb: 0.5 },
  cock: { poses: [[0, 0], [0, 0], [0, 2], [0, 5], [0, 7], [0, 4], [0, 1]], rest: [0, 0], cockAt: 4, kick: 1, climb: 0 }   // here y = how far the thumb has pulled
};
/** The gun's colours: steel from dark to light, the brass rounds, a fired case, the wooden grip and the gloves. */
const RAPID_COL = { s0: '#3a3f46', s1: '#4a4f56', s2: '#6b727c', s3: '#7a818a', s4: '#9aa0a8', s5: '#c9ced4', b0: '#9a7a3a', b1: '#d8b040', b2: '#f2d070',
  c0: '#14100c', c1: '#6a5430', c2: '#8a6e3c', w0: '#4e2e18', w1: '#6e4420', w2: '#8a5a2b', g0: '#1e1f23', g1: '#2a2c31', g2: '#34363c', g3: '#4a4d55' };

/** Draws the gun and both hands for a duel. One is made for the whole game (RAPID_VIEW). */
class RapidFireView {
  /** pic = the small picture, g = its pen, OX / OY = where the middle of the cylinder sits on it, SC = how much bigger it's shown. */
  constructor() {
    this.pic = document.createElement('canvas'); this.pic.width = 180; this.pic.height = 96; this.g = this.pic.getContext('2d');
    this.OX = 92; this.OY = 46; this.SC = 3; this.heard = ''; }
  /** One rectangle of whole pixels, measured from the middle of the cylinder. */
  px(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(Math.round(x) + this.OX, Math.round(y) + this.OY, w, h); }
  /** A filled pixel circle of radius r, built row by row. */
  disk(x, y, r, c) { for (let j = -Math.floor(r); j <= r; j++) { const w = Math.floor(Math.sqrt(Math.max(0, (r + 0.4) * (r + 0.4) - j * j))); this.px(x - w, y + j, w * 2 + 1, 1, c); } }

  /**
   * Works out the moment to draw from the duel: n = shots fired, mag = which gun (0 or 1), fired = rounds gone from the
   * gun in hand, since = seconds since the last shot, pose = which pose, cocked = is the hammer back, drop = how many
   * pixels the gun is lowered (while it's coming up or going away), last = was the last shot this gun's sixth.
   */
  moment(sim) {
    const St = arSty(sim.S, sim.style), P = RAPID_POSES[St.kind], n = sim.shots.length, since = n ? Math.max(0, sim.pt - sim.shots[n - 1].t) : 99;
    const empty = n > 0 && n % 6 === 0; let mag = Math.floor(n / 6), fired = n % 6, drop = 0, pose = P.poses.length, cocked = true, swap = 0;
    if (!n) { const q = Math.min(1, sim.pt / Math.max(0.05, sim.nextShot)); drop = 44 * (1 - q) * (1 - q); }   // the first draw: up fast, easing in
    else {
      pose = Math.min(P.poses.length, Math.floor(since / St.per * P.poses.length)); cocked = pose >= P.cockAt;
      if (empty) {   // the sixth shot: hold the kick for a moment, then the empty gun drops and (after the first gun) the next one rises
        const t0 = St.per * 0.6, all = Math.max(0.1, St.per + sim.S.k.gun2 - t0), q = (since - t0) / all; swap = Math.max(0, Math.min(1, q));
        if (q < 0.45 || n >= 12) { mag--; fired = 6; cocked = false; const d = Math.max(0, Math.min(1, q / 0.45)); drop = 60 * d * d; }
        else { const u = Math.min(1, (q - 0.45) / 0.55) - 1; drop = -44 * (u * u * u * 2.2 + u * u * 1.2); pose = P.poses.length; cocked = true; }   // rises a little too far, then settles (overshoot)
      } }
    return { St, P, n, mag, fired, since, pose, cocked, drop, swap };
  }

  /** The gun from behind: barrel and sights, the frame, the cylinder's face with its six rounds, the hammer, and the grip. */
  gun(m, x, y) {
    const C = RAPID_COL, p = (a, b, w, h, c) => this.px(x + a, y + b, w, h, c);
    // the top of the frame narrows up to the front sight; lit from the left
    for (const [yy, hw] of [[-20, 2], [-19, 2], [-18, 3], [-17, 4], [-16, 5], [-15, 6], [-14, 7], [-13, 8], [-12, 9], [-11, 10]]) { p(-hw, yy, hw * 2 + 1, 1, C.s1); p(-hw, yy, Math.max(1, hw - 2), 1, C.s2); p(-hw, yy, 1, 1, C.s4); p(hw, yy, 1, 1, C.s0); }
    p(0, -23, 1, 3, C.s5); p(-1, -20, 3, 1, C.s4);                                         // front sight
    // the grip, leaning into your palm
    for (let j = 10; j < 28; j++) { const a = Math.floor((j - 10) * 0.25); p(-1 + a, j, 9, 1, C.w1); p(-1 + a, j, 2, 1, C.w2); p(6 + a, j, 2, 1, C.w0); if (j % 3 === 0) p(3 + a, j, 1, 1, C.w0); }
    // the cylinder: a dark rim, the face, light along the top left and shade along the bottom right (a dotted edge between shades)
    this.disk(x, y, 12, C.s0); this.disk(x, y, 11, C.s2); this.disk(x, y, 10, C.s3);
    for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const r = i * i + j * j, d = i + j; if (r > 108) continue;
      if (d < -9 || (d < -7 && (i - j) % 2 === 0)) p(i, j, 1, 1, C.s4); else if (d > 10 || (d > 8 && (i - j) % 2 === 0)) p(i, j, 1, 1, C.s2); }
    // six rounds. turn = how many chambers it has turned; between two poses it's caught half way, as the hammer comes back
    const half = m.P.cockAt - m.pose === 1 && m.n > 0 && m.fired > 0 && m.fired < 6, turn = m.fired - (m.cocked ? 0 : 1) + (half ? 0.5 : 0);
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - turn) * Math.PI / 3, cx = Math.round(Math.cos(a) * 7), cy = Math.round(Math.sin(a) * 7), gone = k < m.fired;
      this.disk(x + cx, y + cy, 3, C.s1); this.disk(x + cx, y + cy, 2, gone ? C.c1 : C.b1);
      if (gone) { p(cx - 1, cy - 2, 3, 1, C.c2); p(cx, cy, 1, 1, C.c0); p(cx, cy + 1, 1, 1, C.c0); }   // fired: dull, with the primer punched in
      else { p(cx - 1, cy - 2, 2, 1, C.b2); p(cx - 2, cy - 1, 1, 2, C.b2); p(cx + 1, cy + 1, 1, 1, C.b0); p(cx, cy, 1, 1, C.b0); } }
    this.disk(x, y, 1, C.s0); p(0, 0, 1, 1, C.s2);
    // the hammer: down and short after a shot, or pulled back towards you (taller, with its ridged spur)
    if (m.cocked) { p(-2, -18, 5, 7, C.s0); p(-2, -18, 1, 7, C.s2); p(-3, -14, 7, 3, C.s1); p(-3, -14, 7, 1, C.s4); p(-2, -12, 5, 1, C.s0); } else { p(-1, -20, 3, 5, C.s0); p(-1, -20, 3, 1, C.s2); }
  }
  /** Your right sleeve, running off the bottom right (drawn behind the gun). */
  rightArm(x, y) {
    const C = RAPID_COL, A = ARMC, p = (a, b, w, h, c) => this.px(x + a, y + b, w, h, c);
    for (let j = 0; j < 70; j++) { const yy = 14 + j; if (y + yy > 52) break; const a = 5 + Math.floor(j * 0.58), w = 15 + Math.min(7, Math.floor(j / 5)), cuff = j < 14;
      p(a, yy, w, 1, cuff ? A.cuff : A.sl); p(a, yy, 3, 1, cuff ? A.cuff : A.slLo); p(a + w - 2, yy, 2, 1, cuff ? A.cuffHi : A.slHi);
      if (!cuff) { if (j % 2) p(a + 3, yy, 1, 1, A.slLo); if (j % 7 === 3) p(a + 4, yy, w - 8, 1, A.fold); if (j % 7 === 4) p(a + 6, yy, 4, 1, A.slLo); } else if (j === 13) p(a, yy, w, 1, A.slLo); }
    p(15, 31, 2, 2, A.btn); p(19, 33, 2, 2, A.btn); }
  /** Your right glove, closed round the grip (drawn in front of it, so the wood only shows at its back edge). */
  fist(x, y) {
    const C = RAPID_COL, p = (a, b, w, h, c) => this.px(x + a, y + b, w, h, c);
    p(-9, 13, 17, 16, C.g2); p(-9, 13, 17, 2, C.g3); p(-9, 15, 1, 13, C.g3); p(6, 15, 2, 14, C.g1); p(-9, 28, 17, 1, C.g0);   // the glove
    for (const k of [-4, 1]) { p(k, 16, 2, 10, C.g0); p(k - 1, 16, 1, 1, C.g3); } p(-3, 11, 7, 2, C.g1);                              // the gaps between the fingers, and the thumb over the top
  }
  /** A sleeve from (x, y) down and off the bottom left. */
  leftSleeve(x, y, w) {
    const A = ARMC; for (let j = 0; y + j < 52; j++) { const a = x - Math.floor(j * 1.05); this.px(a, y + j, w, 1, A.sl); this.px(a, y + j, 2, 1, A.slHi); this.px(a + w - 4, y + j, 4, 1, A.slLo);
      if (j % 2) this.px(a + w - 5, y + j, 1, 1, A.slLo); if (j % 9 === 4) this.px(a + 4, y + j, w - 11, 1, A.fold); if (j % 9 === 5) this.px(a + 6, y + j, 4, 1, A.slLo); } }
  /** The open left palm, flat over the hammer. from = where it was a pose ago, for the smear when it's really moving. */
  palm(x, y, from) {
    const C = RAPID_COL, A = ARMC, dx = from ? x - from[0] : 0;
    if (Math.abs(dx) > 20) for (let k = 0; k < 5; k++) { const w = Math.round(Math.abs(dx) * (0.75 - (k % 2) * 0.25)), yy = y - 5 + k * 2 + 1; this.px(dx > 0 ? x - 6 - w : x + 14, yy, w, 1, k % 2 ? C.g3 : C.g2); }   // smear: streaks of glove left along its path
    this.leftSleeve(x - 20, y - 1, 21); this.px(x - 13, y - 6, 6, 13, A.cuff); this.px(x - 13, y - 6, 6, 1, A.cuffHi);
    this.px(x - 7, y - 6, 17, 12, C.g2); this.px(x - 7, y - 6, 17, 2, C.g3); this.px(x - 7, y + 5, 17, 1, C.g0); this.px(x - 5, y - 1, 9, 1, C.g1); this.px(x - 4, y + 2, 7, 1, C.g1);
    this.px(x - 1, y - 9, 6, 3, C.g2); this.px(x - 1, y - 9, 6, 1, C.g3);                                    // thumb, standing up
    for (let k = 0; k < 4; k++) { const L = [9, 11, 11, 8][k]; this.px(x + 10, y - 5 + k * 3, L, 2, C.g2); this.px(x + 10, y - 5 + k * 3, L, 1, C.g3); this.px(x + 9 + L, y - 5 + k * 3, 1, 2, C.g1); } }
  /** The left hand cupped under the right, its thumb on the hammer; pull = how far back it has drawn it. */
  cup(x, y, pull) {
    const C = RAPID_COL, A = ARMC; this.leftSleeve(x - 41, y + 17, 20);
    this.px(x - 20, y + 7, 15, 17, A.cuff); this.px(x - 20, y + 7, 15, 1, A.cuffHi);
    this.px(x - 31, y + 1, 15, 18, C.g2); this.px(x - 31, y + 1, 15, 2, C.g3); this.px(x - 31, y + 3, 1, 15, C.g3); this.px(x - 31, y + 18, 15, 1, C.g0); for (const k of [-27, -22]) this.px(x + k, y + 5, 2, 10, C.g0);
    // the thumb: a bent line of glove from the cupped hand up to the hammer's spur
    const tx = -3 - Math.floor(pull / 3), ty = -15 + pull, n = 22; for (let i = 0; i <= n; i++) { const f = i / n, a = Math.round(-15 + (tx + 15) * f - Math.sin(f * Math.PI) * 2), b = Math.round(7 + (ty - 7) * f); this.px(x + a - 2, y + b, 5, 2, C.g1); this.px(x + a - 2, y + b, 1, 2, C.g3); }
    this.px(x + tx - 2, y + ty - 1, 5, 1, C.g3); }
  /** The muzzle flash: a star on the first frame, a smaller orange burst on the second. */
  flash(x, y, since) {
    if (since < 0.034) { this.px(x - 11, y - 31, 23, 2, '#f2c94c'); this.px(x - 1, y - 42, 3, 20, '#f2c94c'); this.px(x - 4, y - 35, 9, 10, '#f0a03a'); this.px(x - 4, y - 36, 9, 6, '#ffe08a'); this.px(x - 2, y - 35, 5, 5, '#fffbe6'); }
    else if (since < 0.067) { this.px(x - 7, y - 30, 2, 2, '#e0842a'); this.px(x + 6, y - 31, 2, 2, '#e0842a'); this.px(x - 4, y - 35, 9, 9, '#f0a03a'); this.px(x - 2, y - 33, 5, 5, '#ffd05a'); } }
  /** Smoke: a few round puffs that rise from the muzzle and thin out by losing pixels, never by blurring. */
  smoke(sim, x, y) { const g = this.g; for (const s of sim.shots.slice(-4)) { const a = sim.pt - s.t - 0.05; if (a < 0 || a > 0.6) continue; const r = 2 + Math.floor(a * 5), cx = Math.round(x + Math.sin(a * 9 + s.t * 20) * 2), cy = Math.round(y - 27 - a * 26), keep = a < 0.2 ? 1 : a < 0.4 ? 2 : 3;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && (keep === 1 || (keep === 2 ? (i + j) % 2 === 0 : i % 2 === 0 && j % 2 === 0))) this.px(cx + i, cy + j, 1, 1, i + j < 0 ? '#f3ede4' : '#cfc6ba'); } }

  /** Draws it all on the game: ax = where you aim (the gun leans a little that way). */
  draw(g, sim, ax) {
    const m = this.moment(sim), { P, St } = m, kick = m.n && m.since < 0.1 ? [1, 1, 0.6, 0.6, 0.25, 0.25][Math.min(5, Math.floor(m.since * 60))] * P.kick : 0;
    const y = Math.round(m.drop + kick - Math.min(5, (m.n % 6) * P.climb)), x = Math.round(kick * 0.4);
    this.g.clearRect(0, 0, 180, 96); this.smoke(sim, x, y); if (m.n && !(m.n % 6 === 0 && m.swap > 0.45)) this.flash(x, y, m.since);
    this.rightArm(x, y); this.gun(m, x, y); this.fist(x, y);
    const at = m.pose >= P.poses.length ? P.rest : P.poses[m.pose], before = m.pose > 0 ? P.poses[m.pose - 1] : P.rest, out = Math.round(m.drop * 0.6);   // the left hand falls away to the left while the guns change
    if (St.kind === 'cock') this.cup(x - out, y, at[1]); else this.palm(x + at[0] - out, y + at[1], m.pose < P.poses.length ? [x + before[0], 0] : null);
    const S = this.SC, X = Math.round((512 + (ax - 480) * 0.12) / S) * S; g.save(); g.imageSmoothingEnabled = false; g.drawImage(this.pic, X - this.OX * S, 405 - this.OY * S, 180 * S, 96 * S); g.restore();
  }
  /** The Campaign Trail's two cylinder panels, smaller so they stay clear of the men: the spare gun on the left, the one in your hand on the right. */
  hud(g, sim) {
    const m = this.moment(sim), load = k => ({ mag: Array(Math.max(0, k)).fill('silver'), reloading: false, rt: 0, flash: 0, empty: 0 }), hand = load(6 - m.fired), spare = load(m.mag > 0 ? 0 : 6); if (m.n && m.since < 0.1) hand.flash = 1;
    const cyl = (x, y, q, key, held, side) => SIX.drawCylinder(g, UI_KIT, { touch: false, clamp }, x, y, q, key, held, side);   // the shared drawing itself; its badge shows which gun it is (1 or 2), not a key
    const put = (cx, fn) => { g.save(); g.translate(cx, 530); g.scale(0.7, 0.7); g.translate(-cx, -530); fn(); g.restore(); };   // shrinks towards its own bottom corner
    put(10, () => { panel(g, 10, 434, 252, 96); cyl(58, 482, spare, m.mag > 0 ? '1' : '2', false, -1); });
    put(950, () => { panel(g, 698, 434, 252, 96); cyl(902, 482, hand, m.mag > 0 ? '2' : '1', m.n > 0 && m.since < 0.1, 1); }); }
  /** Every frame of a duel: the ratchet click as the hammer comes back, and a soft swish as the second gun comes up. Each is heard once. */
  listen(sim) {
    if (sim.ph !== 'gun' || !sim.shots.length) { this.heard = ''; return; } const m = this.moment(sim), six = m.n % 6 === 0, now = m.n + (six ? (m.swap > 0.45 && m.n < 12 ? 'up' : '') : m.cocked ? 'cock' : '');
    if (now === this.heard) return; this.heard = now; if (now.endsWith('cock')) { tone(1500, 0.018, 'square', 0.035); tone(2300, 0.014, 'square', 0.025); } else if (now.endsWith('up')) noise(0.09, 2600, 0.08); }
}
/** The one gun view the game uses. */
const RAPID_VIEW = new RapidFireView();
PIPES.update.after('176_rapid_fire#listen', 7803, function () { if (MODE === 'noon' && NOON && NOON.mode !== 'intro' && !PAUSED) RAPID_VIEW.listen(NOON.sim); });
if (window.__TESTMODE) Object.assign(window.__DGX, { RAPID_VIEW, RAPID_POSES });

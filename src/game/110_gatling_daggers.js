/* ---------- Gatling gun + Smoke & Daggers (Dec 22, approved after mockup pass 7) ----------
   Both are bought at the Gunsmith and picked on the weapon screens like the other long guns, and work in every mode
   that carries weapons (Campaign, Daily, Jailbreak, Range, Casual, Hotel Highscore). High Noon stays six-shooters only.
   Gatling: hold to spin up (2 s), then 10 rounds a second at the Gatling cursor, which chases your cursor. Heat: 10 s of
   firing overheats it (locked until fully cool, 10 s); otherwise it cools on its own. 3000 banked rounds, belts of 500.
   No jolt on outlaws' red rings. An outlaw shot past zero is riddled: he shakes and only falls when the Gatling cursor
   leaves him or you stop firing. Every 30 hits in a row on the same target is a combo hit. Bosses take 0.1 a round.
   Smoke & Daggers: 5 yucca-leaf daggers fanned in each hand on elastic ropes. Click throws one (alternating hands:
   crossing swipes, then Zenyatta snaps). Retract (R) pulls every dagger back. A dagger snaps to the closer of head or
   body; pinned outlaws stop moving (they still shoot, can't hide). Daggers in a boss slow him 8% each (max 40%).
   Smoke bomb (D or the button by the pill): lands on a clear patch, 2 s fuse, then 3 s of frozen time behind the smoke
   to drop up to 10 markers; time resumes and every marked dagger flies at once. Dead-eye works the same way. */

// ---- banked Gatling rounds go through the limited-ammo system ----
// (Adds the Gatling to the limited-ammo table in 100_ammo.js: its rounds come in belts and are banked between stages.)
AMMO_K.gatling = { t: 'G', one: 'round', many: 'rounds', box: 'Belt' };

// ---- small pixel helpers (same look as the long guns: canvas pixels at 3x) ----
/** Fills a rectangle in one colour (g = canvas, x, y, w, h, c = colour). */
const gpx = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
/** A filled pixel-art circle, drawn row by row so its edge stays stepped and crisp. */
function gdisk(g, cx, cy, r, c) { g.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.sqrt(Math.max(0, r * r - (y + 0.5) * (y + 0.5))); g.fillRect(cx - w, cy + y, w * 2, 1); } }
/** A filled ellipse (never zero-sized, which the canvas would refuse). */
function gellF(g, cx, cy, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 7); g.fill(); }
/** Blends two colours ('#rrggbb'): f = 0 gives a, 1 gives b. Used for the barrels glowing red as they heat. */
const gmix = (a, b, f) => { f = Math.max(0, Math.min(1, f)); const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const r = Math.round((A >> 16) * (1 - f) + (B >> 16) * f), gg = Math.round((A >> 8 & 255) * (1 - f) + (B >> 8 & 255) * f), bb = Math.round((A & 255) * (1 - f) + (B & 255) * f); return '#' + ((1 << 24) + (r << 16) + (gg << 8) + bb).toString(16).slice(1); };
/** The Gatling's gunmetal colours: base, highlight, shadow. */
const GLC = { b: '#34363c', hi: '#4a4d55', lo: '#1e1f23' };
/** Easing curves (0 → 1 inputs to smoother 0 → 1 outputs) for animations: in-and-out, fast-then-slow, slow-then-fast. */
const gEase = f => f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2, gOut = f => 1 - Math.pow(1 - f, 3), gIn = f => f * f * f, gBack = f => { const c = 1.7; return 1 + (c + 1) * Math.pow(f - 1, 3) + c * Math.pow(f - 1, 2); };
/** A band (like a strap or rope) from one point to another that changes width along its length: w0 at the start, w1 at the end. */
function gband(g, x0, y0, x1, y1, w0, w1) { const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1; g.fillStyle = ARMC.sl; g.beginPath(); g.moveTo(x0 + nx / l * w0, y0 + ny / l * w0); g.lineTo(x1 + nx / l * w1, y1 + ny / l * w1); g.lineTo(x1 - nx / l * w1, y1 - ny / l * w1); g.lineTo(x0 - nx / l * w0, y0 - ny / l * w0); g.fill();
  g.fillStyle = ARMC.slHi; g.beginPath(); g.moveTo(x0 + nx / l * w0, y0 + ny / l * w0); g.lineTo(x1 + nx / l * w1, y1 + ny / l * w1); g.lineTo(x1 + nx / l * (w1 - 1.6), y1 + ny / l * (w1 - 1.6)); g.lineTo(x0 + nx / l * (w0 - 0.7), y0 + ny / l * (w0 - 0.7)); g.fill();
  g.fillStyle = ARMC.slLo; g.beginPath(); g.moveTo(x0 - nx / l * w0, y0 - ny / l * w0); g.lineTo(x1 - nx / l * w1, y1 - ny / l * w1); g.lineTo(x1 - nx / l * (w1 - 1.6), y1 - ny / l * (w1 - 1.6)); g.lineTo(x0 - nx / l * (w0 - 0.7), y0 - ny / l * (w0 - 0.7)); g.fill(); }
/** A gloved hand gripping the Gatling's handle; side -1 mirrors it for the left hand. */
function gGlove(g, side) { g.save(); if (side < 0) g.scale(-1, 1);
  gpx(g, -5, 2.5, 10, 3, ARMC.cuff); gpx(g, -5, 2.5, 10, 0.8, ARMC.cuffHi);
  g.fillStyle = GLC.b; g.beginPath(); g.moveTo(-5, 3); g.lineTo(-5.5, -1.5); g.quadraticCurveTo(-5, -4.5, -1, -4.8); g.lineTo(4, -4.6); g.quadraticCurveTo(5.8, -3.5, 5.5, -0.5); g.lineTo(5, 3); g.fill();
  for (let k = 0; k < 4; k++) { const x = -4 + k * 2.4; g.fillStyle = k % 2 ? GLC.b : '#3c3f46'; g.beginPath(); g.ellipse(x + 1.1, -4.6, 1.25, 1.6, 0, 0, 7); g.fill(); gpx(g, x + 0.4, -5.9, 1.2, 0.6, GLC.hi); }
  gpx(g, -4.6, -2.4, 9.6, 0.7, GLC.lo); gpx(g, -5, -1.5, 1, 4, GLC.hi); gpx(g, 4.2, -1.5, 1, 4, GLC.lo);
  g.fillStyle = '#3c3f46'; g.beginPath(); g.moveTo(-5.2, -0.5); g.quadraticCurveTo(-7, -3.5, -4.2, -6.4); g.lineTo(-2.6, -5.8); g.quadraticCurveTo(-4.6, -3.6, -3.6, 0); g.fill(); gpx(g, -4.6, -6.4, 1.4, 0.6, GLC.hi);
  g.restore(); }
// a Spanish dagger: a shiny grey yucca leaf with the rope hole at its base
function gBlade(g, len, w) { g.fillStyle = '#7f8892'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-w, -len * 0.45, 0, -len); g.quadraticCurveTo(w, -len * 0.45, 0, 0); g.fill(); g.fillStyle = '#c9d3dd'; g.beginPath(); g.moveTo(-0.2, -1); g.quadraticCurveTo(-w * 0.4, -len * 0.45, 0, -len + 1); g.lineTo(-0.2, -1); g.fill(); g.fillStyle = '#e8eef4'; g.fillRect(-0.6, -len * 0.55, 0.5, len * 0.25); gdisk(g, 0, -1.4, 0.7, '#2a2e33'); }

/** A small 320 × 180 canvas the first-person views (Gatling and daggers) are drawn on, then scaled 3× to the screen. */
const GBUF = document.createElement('canvas'); GBUF.width = 320; GBUF.height = 180; const GBG = GBUF.getContext('2d');
/*
 * While a Gatling round or a dagger is being worked out through the game's normal hit code (hitAt), these flags tell
 * the damage wrappers below which weapon it was: GAT_FLAG = the Gatling's state, DAG_FLAG = { e: the outlaw hit }.
 */
let GAT_FLAG = false, DAG_FLAG = null; // set while a Gatling round / a dagger is resolved through hitAt

/* =================================================================== the Gatling gun */
/**
 * THE GATLING GUN (state: W.gt). Fields: held (fire button down), w (spin 0–1; fires at 1), ang (barrel angle),
 * heat (0–1) and hot (overheated, locked until fully cool), acc (rounds owed this frame), gx/gy (the Gatling cursor,
 * which chases your aim), rid (the outlaw being riddled), streak/last (hits in a row on one target), brass (flying
 * casings), pile (casings on the ground), tr (tracer lines), kick (recoil), fireT (seconds since it last fired).
 *   fire     holding the button starts it spinning      reload  it doesn't: it feeds from the belt
 *   update   every frame: spin up/down; move the Gatling cursor (fast when far, settling exactly on your aim);
 *            while firing, rounds go out at the fire rate (acc collects fractions so the rate is exact at any frame
 *            rate) and heat builds; at full heat it overheats and locks until fully cool; otherwise it cools; a
 *            riddled outlaw falls when the cursor leaves him or firing stops; casings fly and land; tracers fade.
 *   drawAmmo the moving belt inside the pill, and its status ("Spinning up…", "OVERHEATED", "Hold to fire").
 */
class GatlingWeapon extends Weapon {
  constructor() { super(WEAPON_DEFS.gatling); this.stateKey = 'gt'; this.pill = { fill: 'rgba(43,47,54,0.88)', stroke: '#2b2f36' }; }
  fire(ctx, st) { if (!st) return; st.held = true; st.holdT = performance.now(); }
  reload(ctx) { ctx.hint('The Gatling never reloads: it feeds from the belt'); }
  update(ctx, st, dt) {
    if (!dt || !st) return; const rate = Math.max(1, tune('gtRate'));
    const canFire = ctx.canShoot(), firingWanted = st.held && canFire;
    st.w = clamp(st.w + (firingWanted ? dt / Math.max(0.05, tune('gtSpin')) : -dt / Math.max(0.05, tune('gtDown'))), 0, 1);
    st.ang += st.w * dt * rate * Math.PI / 3;
    // the Gatling cursor chases your cursor: fast when far, easing in, and settles exactly on it
    const tx = ctx.aimX(), ty = ctx.aimY(), dx = tx - st.gx, dy = ty - st.gy, d = Math.hypot(dx, dy), sp = Math.min(tune('gtCurMax'), Math.max(45, d * tune('gtCur'))) * dt;
    if (d <= sp) { st.gx = tx; st.gy = ty; } else { st.gx += dx / d * sp; st.gy += dy / d * sp; }
    st.since += dt; st.kick = Math.max(0, st.kick - dt * 10);
    const firing = firingWanted && st.w >= 1 && !st.hot;
    if (firing) {
      st.acc += dt * rate; st.heat += dt / Math.max(0.5, tune('gtHeat')); st.fireT = 0;
      while (st.acc >= 1) { st.acc -= 1; gatShoot(ctx, st); }
      if (st.heat >= 1) { st.heat = 1; st.hot = true; st.acc = 0; ctx.pop('Overheated!', 480, 300, '#ff7a5a', 26); tone(220, 0.4, 'sawtooth', 0.08, 90); gatEndStreak(st); }
    } else {
      st.acc = 0; st.fireT = (st.fireT || 0) + dt;
      if (st.hot) { st.heat -= dt / Math.max(0.5, tune('gtLock')); if (st.heat <= 0) { st.heat = 0; st.hot = false; ctx.pop('Cooled down', 480, 300, '#9fd0e8', 20); } }
      else st.heat = Math.max(0, st.heat - dt / Math.max(0.5, tune('gtCool')));
      if (st.fireT > 0.25) gatEndStreak(st);
    }
    // a riddled outlaw falls when the Gatling cursor leaves him
    if (st.rid) { const e = st.rid; if (!G.enemies.includes(e) || e.state === 'dying') st.rid = null;
      else { e.stun = Math.max(e.stun || 0, 0.25); const r = enemyRect(e); if (!firing || !inR(st.gx, st.gy, { x: r.x - 6, y: r.y - 6, w: r.w + 12, h: r.h + 12 })) gatRelease(st); } }
    // casings: physics in the gun's 320x180 pixel space; they land below the screen and pile up (seen from cover)
    for (const b of st.brass) { b.x += b.vx * dt * 30; b.y += b.vy * dt * 30; b.vy += 0.3 * dt * 30; b.r += b.spin * dt * 30; if (b.y > 184) { b.done = true; st.pile++; if (st.pile % 7 === 0) tone(2800 + Math.random() * 900, 0.02, 'triangle', 0.03); } }
    if (st.brass.length) st.brass = st.brass.filter(b => !b.done);
    for (const t of st.tr) t.t += dt; if (st.tr.length) st.tr = st.tr.filter(t => t.t < 0.12);
  }
  drawAmmo(g, ui, ctx, W, px, py, pw, ph) { const st = W.gt, left = ammoOf('gatling');
    // the belt across the pill: one round per link, moving as it feeds
    g.save(); ui.rr(g, px + 3, py + 3, pw - 6, ph - 6, 23); g.clip(); const ph0 = (st.ang / (Math.PI / 3)) % 1;
    for (let i = -1; i < 12; i++) { const x = px + 12 + (i + ph0) * 12; if (i >= Math.min(12, left)) continue; g.fillStyle = '#8a7a5a'; g.fillRect(x - 6, py + 34, 12, 5); g.fillStyle = '#d8b040'; g.fillRect(x - 2, py + 12, 5, 22); g.fillStyle = '#f2d070'; g.fillRect(x - 2, py + 12, 2, 22); g.fillStyle = '#b87a3a'; g.fillRect(x - 1.5, py + 7, 4, 6); }
    g.restore(); ui.sans(g, st.hot ? 'OVERHEATED' : st.held && st.w < 1 ? 'Spinning up…' : st.w > 0 && !st.held ? 'Spinning down' : 'Hold to fire', px + pw / 2, py - 10, 12, st.hot ? '#ff7a5a' : '#fff8ec', 'center', 800); }
  drawCrosshair(g, ctx, W, mx, my) { const st = W.gt; const T0 = TOUCH; TOUCH = false; /* touch normally hides the crosshair; the Gatling needs it, since your finger only aims */ try { drawCrosshair__core.call(null, g); } finally { TOUCH = T0; } gatCursorDraw(g, st.gx, st.gy, mx, my); }
}

/**
 * One Gatling round: uses a banked round, kicks, aims at the Gatling cursor with a little random spread (±4 px), and
 * hits through the mode's own hit code if it has one (the Hotel) or the campaign's. Adds a tracer, sometimes a
 * casing, the sound, a little screen shake (rounds hit harder when the fire rate is tuned slower, so it feels the
 * same), stats, and dust or sparks where a miss lands.
 */
function gatShoot(ctx, st) {
  if (typeof ammoSpend === 'function') ammoSpend('gatling', 1);
  st.since = 0; st.kick = tune('gtKick'); const x = st.gx + rand(-4, 4), y = st.gy + rand(-4, 4);
  const hit = ctx.gatHit ? ctx.gatHit(x, y, st) : gatHitAt(x, y, st);
  if (st.muz) { st.tr.push({ x0: st.muz.x * 3, y0: st.muz.y * 3, x1: x, y1: y, t: 0 }); if (Math.random() < tune('gtCasings') / 100) st.brass.push({ x: st.ej.x, y: Math.min(st.ej.y, 160), vx: 0.7 + Math.random() * 1.5, vy: -4.0 - Math.random() * 1.4, r: Math.random() * 6, spin: 0.4 + Math.random() * 0.6 }); }
  const k = 10 / Math.max(1, tune('gtRate')); // game feel follows the fire rate: slower rounds hit harder
  try { noise(0.04 * Math.min(2, k), 1500, 0.05 * Math.min(1.6, k)); tone(120 + Math.random() * 30, 0.03, 'square', 0.04); } catch (e) {}
  if (G && G.W === undefined) {} // (Hotel host has no G.W setter; nothing else to do)
  try { if (typeof shakeBy === 'function' && MODE === 'play') shakeBy(fV('shShot') * 0.5 * tune('gtShake') * Math.min(1.6, k)); } catch (e) {}
  if (MODE === 'play' && G) { G.shots++; if (hit) G.hits++; if (!hit && typeof surfaceAt === 'function' && Math.random() < 0.3) { try { const s = surfaceAt(x, y); if (s) parts(x, y, s === 'metal' ? 'spark' : s === 'wood' ? 'wood' : s, 2); } catch (e) {} } }
}
// a round in the campaign: hitAt with no jolt, riddling instead of killing, bosses at 0.1
function gatHitAt(x, y, st) {
  const B = G.boss, bh = B && B.hit; GAT_FLAG = st; LASTW = 'gatling';
  // no invincibility frames from the Gatling: each round lands, and the boss keeps whatever cover-off timer he had before
  if (bh) B.hit = function (a, b, d, both) { const inv = B.inv || 0; B.inv = 0; const r = bh.call(B, a, b, d * tune('gtBoss'), both); if (r) { B.inv = inv; gatStreak(st, B); } else if (!B.inv) B.inv = inv; return r; };
  try { return hitAt(x, y, 1, false); } finally { GAT_FLAG = false; if (bh) B.hit = bh; }
}
/** Counts hits in a row on the same target; every `gtPerCombo` (30) of them is one combo hit. A different target restarts the count. */
function gatStreak(st, tgt) { if (st.last !== tgt) { st.last = tgt; st.streak = 0; } st.streak++; const n = Math.max(1, Math.round(tune('gtPerCombo'))); if (st.streak % n === 0 && (MODE === 'play' || MODE === 'hotel')) comboHit(); }
/** Ends the streak (firing stopped, or overheated), and lets go of any riddled outlaw. */
function gatEndStreak(st) { st.streak = 0; st.last = null; if (st.rid) gatRelease(st); }
/** Lets go of the riddled outlaw: he finally falls (his health goes to 0 and the normal knock-out plays). */
function gatRelease(st) { const e = st.rid; st.rid = null; if (!e || e.state === 'dying') return; e.riddled = false; e.hp = 0; LASTW = 'gatling'; damageEnemy(e, 1, e.x, eTop(e) + 8 * e.s); }
/*
 * Damage from a Gatling round (other weapons pass straight through, and a dagger hit records which outlaw it hit):
 *  - Already riddled: no more damage, but a bullet hole, a hit sound now and then, and a little money per round (up
 *    to gtOverMax rounds), and it counts towards the streak.
 *  - A Jumper still in mid-air: normal damage.
 *  - A round that would knock him out: instead he's "riddled" (kept on 0.0001 health, shaking) until the cursor leaves
 *    him or you stop firing; only one outlaw is riddled at a time.
 *  - Gatling rounds don't reset an outlaw's red shot timer (other weapons jolt it back).
 */
PIPES.damageEnemy.around('110_gatling_daggers#gat', 9100, function (_de, e, dmg, x, y) {
  if (DAG_FLAG && !DAG_FLAG.e) DAG_FLAG.e = e;
  if (!GAT_FLAG) return _de(e, dmg, x, y);
  const st = GAT_FLAG;
  if (e.riddled) { // shot past zero: score and combo, no damage; he shakes and stays up
    e.ridN = (e.ridN || 0) + 1; e.holes.push({ u: (x - e.x) / e.s, v: (y - eTop(e)) / e.s }); if (e.holes.length > 40) e.holes.shift(); if (e.ridN % 3 === 0) SFX.hit();
    if (e.ridN <= tune('gtOverMax')) { const p = Math.round(tune('gtOverPts') * cm() * tune('ptsK')); G.score += p; if (e.ridN % 10 === 0) pop('+$' + p * 10, e.x, eTop(e) - 14, '#fff1b0', 16); }
    gatStreak(st, e); return; }
  if (e.jumper && !e.jumped) return _de(e, dmg, x, y);
  const t0 = e.timer, tm = e.tmax;
  if (e.hp - dmg <= 0) { e.hp = 0.0001; e.riddled = true; e.ridN = 0; e.holes.push({ u: (x - e.x) / e.s, v: (y - eTop(e)) / e.s }); SFX.hit(); if (st.rid && st.rid !== e) gatRelease(st); st.rid = e; }
  else _de(e, dmg, x, y);
  if (e.state === 'active') { e.timer = t0; e.tmax = tm; } // Gatling rounds don't jolt the red ring
  gatStreak(st, e);
});
// riddled outlaws shake as the rounds go in
// Riddled outlaws shake as the rounds go in (drawn jiggled a pixel or two each frame).
PIPES.drawEnemy.around('110_gatling_daggers#shake', 9100, function (_d, g, e) { if (!e.riddled) return _d(g, e); g.save(); g.translate(rand(-2.5, 2.5), rand(-1.5, 1.5)); try { return _d(g, e); } finally { g.restore(); } });

// ---- Gatling drawing ----
/**
 * Draws the Gatling in first person on the small canvas: the barrels turning (ang), glowing red with heat, shaking
 * slightly when hot (glow), the muzzle flash while firing (fireK), the belt and the hands. Remembers where the muzzle
 * and the casing ejector are (st.muz, st.ej) so tracers and casings start from the right spot.
 */
function gatDrawGun(g, o) { const { ang, heat, glow, t, fireK } = o; g.save(); if (glow > 0) g.translate(Math.sin(t * 47) * 0.5 * glow, Math.cos(t * 39) * 0.3 * glow); g.rotate(o.rot);
  const h2 = Math.min(1, heat * heat), bc = gmix('#5a5f66', '#c8502a', h2), bh = gmix('#8a9098', '#f08a4a', h2), bd = gmix('#3a3f46', '#8a2a14', Math.min(1, heat));
  const pitch = o.pitch, L = Math.max(6, 15 + pitch * 7), top = Math.max(-1, Math.min(6, 2 + (-pitch) * 1.6));
  const N0 = { x: 0, y: -1, r: 6.6 }, N1 = { x: 0, y: -1 - L, r: 3.4 + (-pitch) * 0.4 }; const P = f => ({ x: N0.x + (N1.x - N0.x) * f, y: N0.y + (N1.y - N0.y) * f, r: N0.r + (N1.r - N0.r) * f });
  if (o.belt) o.belt(g, top + 4);
  if (glow > 0) { g.globalAlpha = 0.5 * glow * (0.6 + 0.4 * Math.sin(t * 12)); g.fillStyle = '#ff5a2a'; g.beginPath(); g.moveTo(N0.x - N0.r - 1.4, N0.y); g.lineTo(N1.x - N1.r - 1.2, N1.y); g.lineTo(N1.x + N1.r + 1.2, N1.y); g.lineTo(N0.x + N0.r + 1.4, N0.y); g.fill(); g.globalAlpha = 1; }
  g.fillStyle = bd; g.beginPath(); g.moveTo(N0.x - N0.r, N0.y); g.lineTo(N1.x - N1.r, N1.y); g.lineTo(N1.x + N1.r, N1.y); g.lineTo(N0.x + N0.r, N0.y); g.fill();
  const bars = []; for (let k = 0; k < 6; k++) { const a = ang + k * Math.PI / 3; bars.push({ a, up: -Math.sin(a) }); } bars.sort((p, q) => p.up - q.up);
  for (const b of bars) { if (b.up < -0.35) continue; g.strokeStyle = b.up > 0.6 ? bh : b.up > 0 ? bc : bd; g.lineWidth = 1.6; g.beginPath(); g.moveTo(N0.x + Math.cos(b.a) * N0.r * 0.82, N0.y - b.up * 1.2); g.lineTo(N1.x + Math.cos(b.a) * N1.r * 0.82, N1.y - b.up * 0.6); g.stroke(); }
  for (const f of [0.35, 0.97]) { const s = P(f); gellF(g, s.x, s.y, s.r + 0.6, (s.r + 0.6) * 0.42, bd); gellF(g, s.x, s.y, s.r + 0.6, (s.r + 0.6) * 0.42 - 0.6, bc); const na = ang + f; gpx(g, s.x + Math.cos(na) * (s.r + 0.3) - 0.4, s.y - Math.abs(Math.sin(na)) * 0.8, 0.8, 0.8, bh); }
  gpx(g, N1.x - 0.5, N1.y - 3.4, 1, 2.6, '#c9ced4');
  g.fillStyle = '#8a6a2a'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(12, top + 4); g.lineTo(-12, top + 4); g.fill(); g.fillStyle = '#c09440'; g.beginPath(); g.moveTo(-8.4, 0.4); g.lineTo(8.4, 0.4); g.lineTo(9, 1.6); g.lineTo(-9, 1.6); g.fill();
  const ry = top + 4; gpx(g, -12, ry, 24, 9, '#a8823a'); gpx(g, -12, ry, 24, 1, '#d8b060'); gpx(g, 8, ry, 4, 9, '#7a5a24'); gpx(g, -12, ry + 8, 24, 1, '#6a4a1c'); for (const x of [-10, -4, 3, 9]) gpx(g, x, ry + 2, 1, 1, '#f2d070');
  gpx(g, -13.5, ry + 1, 2.5, 4, '#5a5f66'); gpx(g, -13.5, ry + 1, 2.5, 1, '#8a9098'); gpx(g, -1.5, -1, 3, 1.6, '#4a4f56'); gpx(g, -0.5, -1, 1, 1, '#14100c');
  const cy = ry + 3, hy = cy + Math.cos(ang) * 4, hx = 14 + Math.sin(ang) * 1.1; g.strokeStyle = '#4a4f56'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(12, cy); g.lineTo(14, cy); g.lineTo(hx, hy); g.stroke(); gdisk(g, 12.6, cy, 1.1, '#8a9098');
  const rH = { x: hx + 1, y: hy }, lH = { x: -15.5, y: ry + 5 }; gpx(g, -18, ry + 4, 6, 1.6, '#4a4f56');
  if (!o.noArms) { gband(g, rH.x + 2, rH.y + 3, 24, 36, 2.6, 3.6); gband(g, 24, 36, 40, 60, 3.6, 5); gband(g, lH.x - 1, lH.y + 3, -26, 36, 2.6, 3.6); gband(g, -26, 36, -42, 60, 3.6, 5);
  g.save(); g.translate(rH.x, rH.y); g.scale(0.62, 0.62); gGlove(g, 1); g.restore(); g.save(); g.translate(lH.x, lH.y); g.scale(0.62, 0.62); gGlove(g, -1); g.restore(); }
  o.muzzle = g.getTransform().transformPoint({ x: N1.x, y: N1.y - 2.4 }); o.eject = g.getTransform().transformPoint({ x: 12, y: ry + 5 });
  if (fireK != null && tune('gtFlash') > 0) { g.save(); g.translate(N1.x, N1.y - 2.4); const s = tune('gtFlash'); g.scale(s, s); if (fireK === 0) { gpx(g, -4, -0.5, 8, 1, '#f2c94c'); gpx(g, -0.5, -5, 1, 7, '#f2c94c'); gpx(g, -1.8, -1.8, 3.6, 3.6, '#f2a03a'); gpx(g, -1.2, -2.6, 2.4, 2.4, '#ffd86a'); gpx(g, -0.8, -1.8, 1.6, 1.6, '#fff6c8'); } else { gpx(g, -1.6, -1.6, 3.2, 3.2, '#f2a03a'); gpx(g, -0.8, -0.8, 1.6, 1.6, '#ffd86a'); } g.restore(); }
  g.restore(); return o; }
// the belt feeds up into the gun from the bottom left; one round per shot; near the end of a belt the last link shows
/** The ammo belt feeding up into the gun from the bottom left, moving one link per round; near the end of a belt the last link shows. */
function gatBelt(phase, left) { return (g, ry) => { const pts = t => { const a = { x: -60, y: 46 }, b = { x: -58, y: ry - 34 }, c = { x: -13, y: ry + 3 }; const u = 1 - t; return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y }; }; const N = 22, sp = 1 / N;
  const vis = left == null ? N + 2 : Math.min(N + 2, left); g.strokeStyle = '#8a7a5a'; g.lineWidth = 3.6; g.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24; if (left != null && t < 1 - vis * sp) continue; const p = pts(t); g.lineTo(p.x, p.y); } g.stroke(); g.strokeStyle = '#a8966e'; g.lineWidth = 1; g.stroke();
  for (let i = 0; i < N + 3; i++) { const t = 1 - ((i - phase % 1) * sp); if (t < 0 || t > 1) continue; if (left != null && i >= left) continue; const p = pts(t), q = pts(Math.min(1, t + 0.01)); const a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2; g.save(); g.translate(p.x, p.y); g.rotate(a); gpx(g, -0.8, -3.2, 1.6, 4.4, '#d8b040'); gpx(g, -0.8, -3.2, 0.6, 4.4, '#f2d070'); gpx(g, -0.55, -4.6, 1.1, 1.4, '#b87a3a'); gpx(g, -0.9, 1, 1.8, 0.6, '#8a6a2a'); g.restore(); }
  if (left != null && left < N + 2) { const p = pts(1 - left * sp); gpx(g, p.x - 1.6, p.y - 1.6, 3.2, 3.2, '#6a5a3a'); } }; }
/** Wisps of steam rising from the barrels when hot. */
function gatSteam(g, t, pts) { for (const [ox, oy, dir] of pts) for (let k = 0; k < 6; k++) { const a = ((t * 2.2 + k / 6) % 1), x = ox + dir * a * 18, y = oy - a * 16 - k % 2 * 2, r = 1.2 + a * 5; g.globalAlpha = (1 - a) * 0.85; gdisk(g, x, y, r, '#f4f4ee'); g.globalAlpha = 1; } }
/** The Gatling cursor (where rounds actually go) with a faint line to your aim when it's catching up. */
function gatCursorDraw(g, x, y, tx, ty) { const d = Math.hypot(tx - x, ty - y); g.save(); g.translate(x, y); g.strokeStyle = '#3a2414'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.stroke(); g.strokeStyle = '#e8c977'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.stroke(); g.fillStyle = '#e8c977'; g.beginPath(); g.arc(0, 0, 2.5, 0, 7); g.fill();
  if (d > 12) { const a = Math.atan2(ty - y, tx - x), al = Math.min(1, (d - 12) / 14); g.globalAlpha = al; g.rotate(a); g.fillStyle = '#3a2414'; g.beginPath(); g.moveTo(21, 0); g.lineTo(13, -6.5); g.lineTo(13, 6.5); g.closePath(); g.fill(); g.fillStyle = '#f2c94c'; g.beginPath(); g.moveTo(19, 0); g.lineTo(14, -4.5); g.lineTo(14, 4.5); g.closePath(); g.fill(); } g.restore(); }
// the heat gauge sits just left of the Gatling (its right edge clear of the gun), on every screen; on touch it starts right of the
// Hide / Pop out button. The round count rides inside the bar so the labels never run together.
/** Where the heat gauge goes: left of the gun, right edge at x 410 (further right on touch, clear of the Hide button). */
function gatHeatRect() { const r = 410, x = TOUCH ? 270 : 194; return { x, y: 468, w: r - x, h: 26 }; }
/**
 * The heat gauge: a bar filling from cool (blue) to hot (red), "OVERHEATED" while locked, and the banked rounds
 * shown inside the bar (not in lessons, where ammo is free), and a "No Cover for Gatling" reminder above it
 * for 1.2 s after holding the trigger pulls you out of cover.
 */
function gatHeatPanel(g, st, inCover, noAmmo) { if (noAmmo == null) noAmmo = !!(G && G.range && G.range.les); const R = gatHeatRect(), x = R.x, y = R.y, w = R.w, h = R.h, state = st.hot ? 'hot' : st.held && st.w < 1 ? 'spin' : st.held ? 'fire' : st.w > 0 ? 'down' : 'idle';
  outlined(g, state === 'hot' ? 'OVERHEATED' : state === 'spin' ? 'Spinning up…' : state === 'down' ? 'Spinning down' : 'Heat', x + 4, 452, 15, state === 'hot' ? '#ff7a5a' : '#fff8ec', 'left');
  rr(g, x, y, w, h, 13); g.fillStyle = '#3a2414'; g.fill(); g.save(); rr(g, x + 3, y + 3, w - 6, h - 6, 10); g.clip(); const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#f2c94c'); gr.addColorStop(0.55, '#e67e22'); gr.addColorStop(1, '#d6332a'); g.fillStyle = gr; g.fillRect(x + 3, y + 3, (w - 6) * st.heat, h - 6); for (const f of [0.5, 0.8]) { g.fillStyle = 'rgba(255,248,236,0.6)'; g.fillRect(x + w * f, y + 3, 2, h - 6); } g.restore();
  let wob = 0; if (st.hot) wob = Math.sin(performance.now() / 40) * 2; g.save(); g.translate(wob, 0); g.lineWidth = 2; g.strokeStyle = st.hot ? '#d6332a' : '#7a4b22'; rr(g, x, y, w, h, 13); g.stroke(); g.restore();
  if (st.hot) { const t = performance.now() / 1000; for (const [ox, dir] of [[x + 4, -1], [x + w - 4, 1]]) for (let k = 0; k < 4; k++) { const a = (t * 1.8 + k / 4) % 1; g.globalAlpha = (1 - a) * 0.7; g.fillStyle = '#f4f4ee'; g.beginPath(); g.arc(ox + dir * a * 26, y - a * 22, 3 + a * 8, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (!noAmmo) { g.save(); g.font = '800 12px system-ui'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(30,18,8,0.85)'; const t = ammoOf('gatling') + ' rounds'; g.strokeText(t, x + w - 10, y + h / 2 + 1); g.fillStyle = '#fff8ec'; g.fillText(t, x + w - 10, y + h / 2 + 1); g.restore(); }
  if (st.noCoverT > 0) outlined(g, 'No Cover for Gatling', x + 4, 428, 14, '#ff7a5a', 'left'); }
/** The Gatling's first-person view: lowered as you duck into cover, the gun, belt and steam, casings, tracers, and the cursor. */
function gatView(g, W) { const st = W.gt, t = performance.now() / 1000, cover = clamp(G.coverT || 0, 0, 1), chase = !!G.chase;
  const piv = chase ? [196, 172] : [160, 170], PX = piv[0] * 3, PY = piv[1] * 3; st.rot = Math.atan2(st.gx - PX, PY - st.gy); const pitch = (Math.hypot(st.gx - PX, PY - st.gy) - 230) / 120;
  GBG.clearRect(0, 0, 320, 180); GBG.imageSmoothingEnabled = false;
  if (cover < 1) { GBG.save(); GBG.translate(piv[0], piv[1] + st.kick * 0.8 + cover * 70); GBG.scale(2.4, 2.4);
    if (!chase) { GBG.strokeStyle = '#4a3a2a'; GBG.lineWidth = 1.6; GBG.beginPath(); GBG.moveTo(0, 6); GBG.lineTo(-14, 30); GBG.moveTo(0, 6); GBG.lineTo(14, 30); GBG.moveTo(0, 6); GBG.lineTo(0, 30); GBG.stroke(); gdisk(GBG, 0, 6, 2.4, '#5a5f66'); }
    const left = ammoOf('gatling'); const o = gatDrawGun(GBG, { ang: st.ang, heat: st.heat, glow: st.hot ? Math.min(1, 0.6 + 0.4 * Math.sin(t * 8)) : 0, t, fireK: st.since < 0.07 ? (st.since < 0.035 ? 0 : 1) : null, rot: st.rot, pitch, belt: gatBelt(st.ang / (Math.PI / 3), left < 24 ? left : null) });
    if (st.hot) gatSteam(GBG, t, [[-12, 5, -1], [12, 5, 1]]); GBG.restore(); st.muz = o.muzzle; st.ej = o.eject; }
  for (const b of st.brass) { GBG.save(); GBG.translate(b.x, b.y); GBG.rotate(b.r); gpx(GBG, -1.6, -0.9, 3.2, 1.8, '#5a3c14'); gpx(GBG, -1.1, -0.5, 2.2, 1, '#d8b040'); gpx(GBG, -1.1, -0.5, 0.7, 1, '#f2d070'); GBG.restore(); }
  g.save(); g.imageSmoothingEnabled = false;
  for (const r of st.tr) { const k = r.t / 0.1; if (k > 1) continue; const x = r.x0 + (r.x1 - r.x0) * k, y = r.y0 + (r.y1 - r.y0) * k, x2 = r.x0 + (r.x1 - r.x0) * Math.max(0, k - 0.35), y2 = r.y0 + (r.y1 - r.y0) * Math.max(0, k - 0.35); g.strokeStyle = '#ffe9a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x, y); g.stroke(); }
  if (cover > 0 && st.pile > 0) { const seeds = [[60, 8], [118, 5], [170, 10], [232, 6], [284, 7]], n = Math.min(st.pile, 220); for (let i = 0; i < n; i++) { const [cx, w] = seeds[i % 5]; const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1), b = Math.abs(Math.sin(i * 78.233) * 12543.23 % 1); const m = Math.floor(i / 5), H = Math.min(10, Math.sqrt(m + 1) * 1.4); gpx(GBG, cx + (a - 0.5) * 2 * w * (1 + m * 0.04), 180 - b * H, 2.2, 1, i % 3 ? '#c9a046' : '#e8c977'); } }
  g.drawImage(GBUF, 0, 0, 960, 540); g.restore(); gatHeatPanel(g, st); }

/* =================================================================== Smoke & Daggers */
/** Where each hand rests (x on the small canvas): left hand (-1) at 70, right (1) at 250. */
const DSIDE = { [-1]: 70, [1]: 250 };
/**
 * The throwing animation, frame by frame (30 frames a second): for a 'cross' swipe (the hand sweeps across the
 * body) or a 'zen' snap (a quick flick), returns the hand's [x, y, rotation, x-scale, y-scale, spin, how open the
 * fan is] at frame f. side = which hand; from = where it started.
 */
function dThrowPath(kind, from, side, f) { // [x, y, rot, sx, sy, spin, open] in the arms' 320x180 space; f in 30 fps frames
  if (kind === 'cross') { const to = from === DSIDE[-1] ? DSIDE[1] : DSIDE[-1], dir = Math.sign(to - from); const T = 10;
    if (f < 2) { const a = f / 2; return [from - dir * 14 * a, 170 + 6 * a, 0.5 * dir * side * a, 0.85, 1.15, 0, false]; }
    const w = gOut(Math.min(1, (f - 2) / (T - 2))), x = from - dir * 14 + (to - from + dir * 14) * w, y = 176 - Math.sin(w * Math.PI) * 34; return [x, y, (-0.9 + 1.8 * w) * dir * side * 0.6, 1 + 0.45 * Math.sin(w * Math.PI), 1 - 0.25 * Math.sin(w * Math.PI), 0, w > 0.45 && w < 0.7]; }
  const T = 9, cx = from + (160 - from) * 0.55; if (f < 3) { const u = gOut(f / 3); return [from + (cx - from) * u, 170 - 58 * u, -0.3 * side * u, 1 - 0.1 * u, 1 + 0.25 * u, 0, f >= 2]; }
  const u = gEase(Math.min(1, (f - 3) / (T - 3))); return [cx + (from - cx) * u, 112 + 58 * u, -0.3 * side * (1 - u), 0.95, 1.1 - 0.1 * u, 0, u < 0.25]; }
/** The hands' pose while retracting: they pull back and catch the daggers (frame f), then return to rest. */
function dRetractPose(side, f, x0) { const cx = side < 0 ? 100 : 220, cy = 110;
  if (f < 4) { const u = gOut(f / 4); return [x0 + side * 10 * u, 170 + 16 * u, 0.4 * side * u, 0.9, 1.15, 0, false]; }
  if (f < 10) { const u = gOut((f - 4) / 6); return [x0 + side * 10 + (cx - x0 - side * 10) * u, 186 + (cy - 186) * u, -0.4 * side * u, 0.9, 1.15, 0, true]; }
  if (f < 13) return [cx, cy + (f - 10) * 3, 0.2 * side, 1.25, 0.8, 0, false];
  if (f < 21) { const u = gIn((f - 13) / 8); return [cx + side * 60 * u, cy + (260 - cy) * u, 1.2 * side * u, 0.85, 1.3, 0, false]; }
  if (f < 31) { const u = gBack((f - 21) / 10); return [DSIDE[side], 260 + (170 - 260) * u, 0, 1, 1, 0, false]; }
  return [DSIDE[side], 170, 0, 1, 1, 0, false]; }
/** A fan of n daggers held in one hand, spread by `open`. */
function dFan(g, x, y, side, n, rot, sx, sy, open) { g.save(); g.translate(x, y); g.rotate(rot * side); g.scale(sx * 2.9, sy * 2.9);
  for (let k = 0; k < n; k++) { g.save(); g.translate(0, -3.5); g.rotate(side * (-0.62 + k * 0.31)); gBlade(g, 15, 2.3); g.restore(); }
  g.save(); gGlove(g, side); if (open) { for (let k = 0; k < 4; k++) gpx(g, -4 + k * 2.4, -8.5, 1.8, 3.5, k % 2 ? GLC.b : '#3c3f46'); } g.restore(); g.restore(); }
// the forearm runs straight back from the wrist at the hand's own angle and leaves the bottom edge; the sleeve and elbow show only when a throw lifts the hand high
/** An arm: the forearm runs straight back from the wrist at the hand's angle and off the bottom edge, with the sleeve and cuff. */
function dArm(g, hx, hy, a, side) { a = Math.max(-1.15, Math.min(1.15, a)); const dx = -Math.sin(a), dy = Math.cos(a), L2 = 135; const r = { hx, hy, ex: hx + dx * L2, ey: hy + dy * L2 }; const sx = side < 0 ? -90 : 410, sy = 360;
  if (r.ey < 200) { gband(g, sx, sy, r.ex, r.ey, 15, 12.5); gdisk(g, r.ex, r.ey, 12, ARMC.sl); gdisk(g, r.ex - 2 * side, r.ey - 2, 5, ARMC.slHi); }
  const fx = r.ex + (r.hx - r.ex) * 0.45, fy = r.ey + (r.hy - r.ey) * 0.45; gband(g, r.ex, r.ey, fx, fy, 12, 10.5);
  const nx = -(r.hy - fy), ny = r.hx - fx, l = Math.hypot(nx, ny) || 1; g.fillStyle = GLC.b; g.beginPath(); g.moveTo(fx + nx / l * 11.5, fy + ny / l * 11.5); g.lineTo(r.hx + nx / l * 7, r.hy + 3 + ny / l * 7); g.lineTo(r.hx - nx / l * 7, r.hy + 3 - ny / l * 7); g.lineTo(fx - nx / l * 11.5, fy - ny / l * 11.5); g.fill();
  g.strokeStyle = GLC.hi; g.lineWidth = 2; g.beginPath(); g.moveTo(fx + nx / l * 11.5, fy + ny / l * 11.5); g.lineTo(fx - nx / l * 11.5, fy - ny / l * 11.5); g.stroke(); g.strokeStyle = '#4a4d55'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx + nx / l * 8, fy + ny / l * 8); g.lineTo(r.hx + nx / l * 5, r.hy + 3 + ny / l * 5); g.stroke(); }

/**
 * SMOKE & DAGGERS (state: W.dg). Fields: hand[-1] / hand[1] (daggers left in each hand, 5 each), list (daggers out:
 * flying, stuck or coming back), cd (time until the next throw), next (which hand throws next), seq (counts throws,
 * to alternate swipe and snap styles), marks (targets marked during frozen time or Dead-eye), ret (the retract in
 * progress), anim/pos/pose (the hands' animation), clock (its own clock, which keeps running during frozen smoke).
 *   fire     during frozen time or Dead-eye: place a marker (up to the daggers in hand, max 10); otherwise throw
 *            from alternating hands (4 swipes, then 4 snaps), with a short gap between throws.
 *   reload   retract every dagger.
 *   update   flying daggers stick when they arrive (dResolve); stuck ones ride along with their target (or go slack
 *            if he's gone); missed ones fall; a retract catches them all back at frame 12; marked daggers fly once
 *            the freeze or Dead-eye ends.
 *   drawAmmo the ten daggers in the pill (dark when thrown), and its status ("Markers 3 / 10", "Retract (R)", "Ready").
 */
class DaggersWeapon extends Weapon {
  constructor() { super(WEAPON_DEFS.daggers); this.stateKey = 'dg'; this.pill = { fill: 'rgba(43,47,54,0.88)', stroke: '#2b2f36' }; }
  fire(ctx, st) { if (!st) return; const x = ctx.aimX(), y = ctx.aimY();
    if (dMarking()) { const free = st.hand[-1] + st.hand[1]; if (st.marks.length >= Math.min(10, free)) { ctx.hint(free ? 'Up to ' + Math.min(10, free) + ' markers' : 'No daggers in hand'); return; } st.marks.push(dAnchor(x, y)); tone(1300 + st.marks.length * 60, 0.04, 'triangle', 0.08); return; }
    if (st.ret) return; if (st.cd > 0) return;
    let side = st.next; if (!st.hand[side]) side = -side; if (!st.hand[side]) { ctx.hint('Out of daggers: Retract (R)'); SFX.empty(); return; }
    dThrow(st, side, x, y, st.seq % 8 < 4 ? 'cross' : 'zen'); st.seq++; st.next = -side; st.cd = 1 / Math.max(0.5, tune('dgRate'));
  }
  reload(ctx, st) { dRetract(ctx, st); }
  update(ctx, st, dt) { if (!dt || !st) return; const now = st.clock = (st.clock || 0) + dt; st.cd = Math.max(0, st.cd - dt); dPullStep(st, dt);
    for (const d of st.list) {
      if (d.st === 'fly') { d.t += dt; if (d.t >= d.T) { d.st = 'stuck'; dResolve(ctx, st, d); } }
      else if (d.st === 'back') { d.t += dt; }
      if (d.st === 'stuck' && d.tgt) { const p = dTgtPos(d); if (p) { d.x = p.x; d.y = p.y; d.slack = false; } else d.slack = true; }
      else if (d.st === 'stuck' && d.fall) { const F = d.fall; F.t = Math.min(F.T, F.t + dt); const k = F.t / F.T; d.x = F.x0 + (F.lx - F.x0) * k; d.y = F.y0 + (F.ly - F.y0) * k - Math.sin(k * Math.PI) * F.arc; if (k >= 1) { d.slack = true; if (!F.landed) { F.landed = true; try { parts(d.x, d.y, 'dust', 4); } catch (e) {} } } }
    }
    if (st.ret) { st.ret.f += dt * 30; if (st.ret.f >= 12 && !st.ret.caught) { st.ret.caught = true; st.hand[-1] = 5; st.hand[1] = 5; st.list = []; tone(1500, 0.05, 'triangle', 0.1); } if (st.ret.f >= 31) { st.ret = null; st.pos = { [-1]: DSIDE[-1], [1]: DSIDE[1] }; } }
    // a marked volley flies once Dead-eye or the frozen smoke ends
    if (st.marks.length && !dMarking()) dVolley(st);
    for (const s of [-1, 1]) { const a = st.anim[s]; if (a && (now - a.t0) * 30 > (a.kind === 'cross' ? 10 : 9) + 2) { if (a.kind === 'cross') st.pos[s] = a.from === DSIDE[-1] ? DSIDE[1] : DSIDE[-1]; st.anim[s] = null; } }
  }
  drawAmmo(g, ui, ctx, W, px, py, pw, ph) { const st = W.dg; for (let i = 0; i < 10; i++) { const side = i < 5 ? -1 : 1, on = (i < 5 ? i : i - 5) < st.hand[side]; g.save(); g.translate(px + 18 + i * 13.5 + (i >= 5 ? 6 : 0), py + 42); g.scale(1.6, 1.6); g.globalAlpha = on ? 1 : 0.28; gBlade(g, 15, 2.3); g.restore(); }
    const out = 10 - st.hand[-1] - st.hand[1]; ui.sans(g, dMarking() ? 'Markers ' + st.marks.length + ' / ' + Math.min(10, st.hand[-1] + st.hand[1]) : st.ret ? 'Retracting!' : out ? (TOUCH ? 'Retract' : 'Retract (R)') : 'Ready', px + pw / 2, py - 10, 12, dMarking() ? '#cfd6de' : out ? '#f2c94c' : '#fff8ec', 'center', 800); }
  drawCrosshair(g, ctx, W, mx, my) { drawCrosshair__core.call(null, g); }
}
/** True while you mark targets instead of throwing: during the smoke bomb's frozen time or Dead-eye. */
function dMarking() { const H = G; return !!(H && ((H.smoke && H.smoke.ph === 'freeze') || H.slow)); }
// where a marker or a dagger is aimed: follows the outlaw under it
function dAnchor(x, y) { if (MODE !== 'play' || !G || !G.enemies) return { x, y }; const e = G.enemies.filter(q => hittable(q) && inR(x, y, enemyRect(q))).sort((a, b) => b.footY - a.footY)[0]; return e ? { x, y, e, u: (x - e.x) / e.s, v: (y - e.footY) / e.s } : { x, y }; }
/** Where a marker is now: on its outlaw if he's still there (it moves with him), otherwise where it was placed. */
function dAnchorPos(m) { if (m.e && G.enemies.includes(m.e)) return { x: m.e.x + m.u * m.e.s, y: m.e.footY + m.v * m.e.s }; return { x: m.x, y: m.y }; }
/** Where a hand is on the screen (the small canvas position × 3). */
function dHandScreen(st, side) { const p = st.pose && st.pose[side]; return p ? { x: p[0] * 3, y: p[1] * 3 } : { x: DSIDE[side] * 3, y: 510 }; }
/** Throws a dagger from one hand at (x, y): one fewer in that hand, a new flying dagger (with the outlaw it was aimed at), the hand's throw animation and a whoosh. */
function dThrow(st, side, x, y, kind) { const h = dHandScreen(st, side); st.hand[side]--; st.list.push({ side, st: 'fly', t: 0, T: Math.max(0.04, tune('dgFly')), x0: h.x, y0: h.y - 40, tx: x, ty: y, x, y, aim: dAnchor(x, y) });
  st.anim[side] = { kind, from: st.pos[side], t0: st.clock || 0 }; try { noise(0.07, 2600, 0.05); tone(900, 0.05, 'triangle', 0.04, 1600); } catch (e) {} }
/** The marked volley: a dagger flies at each marker, taking turns between hands until they run out, with a big whoosh. */
function dVolley(st) { const marks = st.marks.slice(); st.marks = []; let side = 1; for (const m of marks) { if (!st.hand[side]) side = -side; if (!st.hand[side]) break; const p = dAnchorPos(m); const h = dHandScreen(st, side); st.hand[side]--; st.list.push({ side, st: 'fly', t: 0, T: Math.max(0.04, tune('dgFly')) * 1.4, x0: h.x, y0: h.y - 40, tx: p.x, ty: p.y, x: p.x, y: p.y, aim: m }); side = -side; }
  for (const s of [-1, 1]) st.anim[s] = { kind: 'cross', from: st.pos[s], t0: st.clock || 0 }; try { noise(0.18, 2200, 0.08); } catch (e) {} }
/**
 * Where a stuck dagger is now: on the boss (if it hit him and the fight's on) or on its outlaw. null if he's gone,
 * hidden, ducked down or off-screen (then its rope goes slack).
 */
function dTgtPos(d) { const T = d.tgt; if (T === 'boss') { const B = G.boss; if (!B || B.dead || G.phase !== 'boss') return null; return { x: B.x + d.bx, y: B.footY + d.by + (B.dy || 0) }; }
  if (!G.enemies.includes(T)) return null; if (T.state === 'hidden' || (T.state === 'hide' && T.rise < 0.4)) return null; if (T.x < -20 || T.x > 980) return null; return { x: T.x + d.u * T.s, y: T.footY + d.v * T.s }; }
/**
 * A dagger arrives. It goes where it was aimed (following the outlaw if it was aimed at one). Then:
 *  - a mode with its own hit code (the Hotel) decides; the Shooting Range uses its own too (a miss falls to the ground);
 *  - an outlaw under it (with a little leeway): it snaps to the closer of his head or body, damages him, and pins him
 *    (he stops moving but still shoots; a Jumper in mid-air falls), a combo hit and a bullet-hole mark;
 *  - otherwise the normal hit code (the boss, objects): a boss hit sticks to the boss; a miss breaks the combo, puffs
 *    dust or sparks on the surface, and the dagger falls like a missed arrow.
 */
function dResolve(ctx, st, d) { const a = d.aim && d.aim.e && G.enemies && G.enemies.includes(d.aim.e) ? dAnchorPos(d.aim) : { x: d.tx, y: d.ty }; d.x = a.x; d.y = a.y;
  if (ctx.dagHit) { const r = ctx.dagHit(a.x, a.y); d.hit = !!r; try { tone(r ? 700 : 300, 0.04, 'square', 0.06); } catch (e) {} return; }
  if (G.range) { d.hit = !!rangeHit(a.x, a.y, tune('dgDmg'), false); if (!d.hit && !(G.range.les)) dFall(d, a.x, a.y); return; }
  // snap to the closer of head or body of the outlaw under the dagger
  const e = G.enemies.filter(q => hittable(q) && inR(a.x, a.y, (() => { const r = enemyRect(q); return { x: r.x - 6, y: r.y - 6, w: r.w + 12, h: r.h + 12 }; })())).sort((p, q) => q.footY - p.footY)[0];
  if (e && !(e.jumper && !e.jumped)) { const top = eTop(e), head = { x: e.x, y: top + 3.2 * e.s }, body = { x: e.x, y: top + 9 * e.s }; const P = Math.hypot(a.x - head.x, a.y - head.y) < Math.hypot(a.x - body.x, a.y - body.y) ? head : body;
    d.x = P.x + rand(-1.5, 1.5) * e.s; d.y = P.y; d.tgt = e; d.u = (d.x - e.x) / e.s; d.v = (d.y - e.footY) / e.s; LASTW = 'daggers'; damageEnemy(e, tune('dgDmg'), d.x, d.y); d.hit = true; stat('daggerHits');
    if (e.state !== 'dying' && e.hp > 0) { e.pinned = (e.pinned || 0) + 1; if (e.jumper && (e.state === 'jump')) jumperFall(e); }
    comboHit(); if (typeof mark === 'function') mark(d.x, d.y, false); return; }
  const B = G.boss, bh = B && B.hit; let bossHit = false; if (bh) B.hit = function (x, y, dm, both) { const r = bh.call(B, x, y, dm, both); if (r) bossHit = true; return r; };
  DAG_FLAG = { e: null }; let hit = false; try { hit = hitAt(a.x, a.y, tune('dgDmg'), false); } finally { if (bh) B.hit = bh; DAG_FLAG = null; }
  d.hit = hit; if (bossHit) { d.tgt = 'boss'; d.bx = a.x - B.x; d.by = a.y - B.footY - (B.dy || 0); comboHit(); } else if (hit) comboHit(); else { comboBreak(); try { const s = surfaceAt(a.x, a.y); if (s) parts(a.x, a.y, s === 'metal' ? 'spark' : s, 4); } catch (e2) {} dFall(d, a.x, a.y); } }
// a dagger that hits nothing keeps going like a missed arrow: it arcs down to the ground and its rope goes slack
function dFall(d, x, y, land) { const f = land || (typeof arrowFar === 'function' ? arrowFar(x, y) : null); if (!f || f.hidden) return; /* it would land behind a building: it sticks in the building instead */ d.fall = { t: 0, T: Math.min(0.7, f.T || 0.55), x0: x, y0: y, lx: f.lx, ly: f.ly, arc: f.arc || 30 }; }
/**
 * Retract: pulls every dagger back on its rope. With none out, it just tops your hands back up. Works in cover too
 * (the hands are lowered there, so the catch plays lowered).
 * Retracting out of outlaws sometimes shakes a power-up loose (dgPU percent). Pinned outlaws are freed.
 */
function dRetract(ctx, st) { if (st.ret) return; /* (the power-ups are pulled in at the end, so one just shaken loose comes too) */ const out = st.list.length + 0; if (!out) { if (st.hand[-1] + st.hand[1] < 10) { st.hand[-1] = 5; st.hand[1] = 5; } return; }
  st.ret = { f: 0, caught: false, x0: { [-1]: st.pose ? st.pose[-1][0] : DSIDE[-1], [1]: st.pose ? st.pose[1][0] : DSIDE[1] } }; st.marks = [];
  for (const d of st.list) { d.st = 'back'; d.t = 0; d.bx0 = d.x; d.by0 = d.y; }
  // retracting out of outlaws can shake loose a power-up (on top of the normal drops)
  if (MODE === 'play' && G && G.pickups) { const inO = st.list.filter(d => d.tgt && d.tgt !== 'boss' && d.hit); if (inO.length && Math.random() < tune('dgPU') / 100) { const d = inO[0]; G.pickups.push({ type: pickReward(), x: d.x, y: Math.max(150, d.y - 20), t: 0, life: 7 }); } }
  dPullStart(st);
  for (const e of (G.enemies || [])) if (e.pinned) e.pinned = 0;
  try { noise(0.12, 900, 0.06); tone(400, 0.12, 'sawtooth', 0.05, 900); } catch (e) {} }
/**
 * THE POWER-UP PULL (Jan 1, 2027): a retract brings in every power-up on screen, even while you're in cover.
 * st.pull = the ones on their way: { p: the power-up, t: seconds (below 0 = still waiting its turn), x0, y0: where it
 * started, side: the hand it flies to, n: its place in line }. They leave 0.07 s apart, so several feel like a handful
 * being gathered rather than one blink. They only count when they land, each with its own sound and text.
 */
const PULL_T = 0.34, PULL_GAP = 0.07;   // seconds one takes to fly in, and the gap between them
/** The list of power-ups on screen in this mode (the Hotel keeps its own). */
const dPickups = () => MODE === 'hotel' && typeof HT !== 'undefined' && HT ? HT.pickups : G && G.pickups;
/** Starts the pull. A crow carrying a power-up loses it: it caws and flaps off. */
function dPullStart(st) { const L = dPickups(); if (!L || !L.length) return; st.pull = st.pull || [];
  for (const p of L) { if (p.pulled || p.got) continue; const c = p.crow;
    if (c && c.p === p) { c.p = null; c.state = 'scatter'; c.vy = -200; c.vx = (c.vx || 0) * 0.4; try { caw(); } catch (e) {} }
    // held stops it floating off, blinking or timing out; the crow mark stops another crow coming for it
    p.pulled = true; p.held = true; p.crow = p.crow || {}; p.t = 0;
    const n = st.pull.length; st.pull.push({ p, t: -0.12 - n * PULL_GAP, x0: p.x, y0: p.y, side: n % 2 ? 1 : -1, n }); } }
/** Moves them: a small hop away first (anticipation), then faster and faster to your hand, where each one is collected. */
function dPullStep(st, dt) { if (!st.pull || !st.pull.length) return; const L = dPickups() || [];
  st.pull = st.pull.filter(q => { const p = q.p; if (!L.includes(p) || p.got) return false; q.t += dt;
    const k = clamp(q.t / PULL_T, 0, 1), e = k * k, tx = 480 + q.side * 110, ty = 500;
    if (q.t < 0) { p.x = q.x0; p.y = q.y0 - Math.sin(clamp(1 + q.t / 0.12, 0, 1) * Math.PI) * 10; return true; }
    p.x = q.x0 + (tx - q.x0) * e; p.y = q.y0 + (ty - q.y0) * e - Math.sin(k * Math.PI) * 40; if (k < 1) return true;
    const px = 480 + q.side * 130, py = 400 - Math.floor(q.n / 2) * 26 % 130;   // each text has its own spot, so they don't pile up
    if (MODE === 'hotel') { p.got = true; htPowerUp(p.k, px, py); } else { G.pickups = G.pickups.filter(o => o !== p); applyPickup(p.type, px, py); }
    return false; }); }
/**
 * Notes where a power-up really is on the canvas. In cover the whole street is drawn shifted, so a power-up's x and y
 * aren't quite where you see it; the pull needs the true spot, or it would jump when it starts to fly (see dPullDraw).
 */
function pickupSpot(g, p) { const m = g.getTransform(); p.cvx = m.a * p.x + m.c * p.y + m.e; p.cvy = m.b * p.x + m.d * p.y + m.f; }
/** A short gold streak behind each power-up while it flies (a smear, so the speed reads). */
function dPullDraw(g, st) { for (const q of (st && st.pull) || []) { if (q.t <= 0) continue; const k = clamp(q.t / PULL_T, 0, 1);
  // from here on it's drawn by us (air): the shift it had on the street fades out as it nears your hand
  if (!q.p.air) { const m = g.getTransform().inverse(); q.ox = q.p.cvx == null ? 0 : m.a * q.p.cvx + m.c * q.p.cvy + m.e - q.p.x; q.oy = q.p.cvx == null ? 0 : m.b * q.p.cvx + m.d * q.p.cvy + m.f - q.p.y; q.p.air = true; }
  g.save(); g.translate(Math.round(q.ox * (1 - k)), Math.round(q.oy * (1 - k)));
  const dx = (480 + q.side * 110 - q.x0) * 0.1 * k, dy = (500 - q.y0) * 0.1 * k;
  for (let i = 1; i < 5; i++) { g.globalAlpha = 0.5 - i * 0.1; g.fillStyle = '#fff1b0'; const z = 15 - i * 3; g.fillRect(Math.round((q.p.x - dx * i) / 3) * 3 - z / 2, Math.round((q.p.y - dy * i) / 3) * 3 - z / 2, z, z); } g.globalAlpha = 1;
  // the power-up itself again, on top: from cover, the wall would hide it on its way to you
  const type = { heart: 'health', clock: 'time' }[q.p.k] || q.p.k || q.p.type, sp = SP.p[type], z = (sp.width > 10 ? 3 : 5), x = Math.round(q.p.x), y = Math.round(q.p.y);
  g.beginPath(); g.arc(x, y, 26, 0, 7); g.fillStyle = 'rgba(255,248,236,0.9)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#f2c94c'; g.stroke(); g.drawImage(sp, x - sp.width * z / 2, y - sp.height * z / 2, sp.width * z, sp.height * z); g.restore(); } g.globalAlpha = 1; }
// pinned outlaws stop moving and can't hide (they still shoot); riddled ones are held by the Gatling
/*
 * Pinned outlaws (a dagger in them): held in place, so no walking, sliding or ducking away, and they can't run off.
 * They still shoot. When the pin goes, a patroller goes back to patrolling.
 */
PIPES.updEnemy.around('110_gatling_daggers#pin', 9100, function (_u, e, dt) {
  if (!e.pinned) { if (e._pinPat != null) { e.patrol = e._pinPat; e._pinPat = null; } return _u(e, dt); }
  // held in place: no walking (feet or legs), no sliding, no ducking away
  if (e._pinPat == null) e._pinPat = !!e.patrol; e.patrol = false; e.walking = false;
  const x = e.x, fy = e.footY, was = e.state; const r = _u(e, dt); if (e.state !== 'dying' && e.state !== 'kb' && !(e.sp && e.sp.dyn)) { e.x = x; e.footY = fy; } e.walking = false;
  if (was === 'active' && (e.state === 'flee' || e.state === 'run' || e.state === 'scatter')) e.state = 'active';
  if (was === 'active' && e.state === 'hide') { e.state = 'active'; e.rise = 1; e.tmax = e.timer = tune('ring') * rand(2.6, 3.6) * (TM[e.tier] || 1); }
  return r; });
// daggers stuck in the boss slow his movement and throws, 8% each up to 40% (red rings are not touched)
// (Done by changing the 'boss' speed tuning value while daggers are in him.)
PIPES.tune.around('110_gatling_daggers#bossSlow', 9100, function (_t, k) { const v = _t(k); if (k !== 'boss' || !G || !G.W || !G.W.dg || G.phase !== 'boss') return v; const n = G.W.dg.list.filter(d => d.tgt === 'boss' && d.st === 'stuck').length; return n ? v * (1 - Math.min(_t('dgBossMax'), n * _t('dgBossSlow')) / 100) : v; });

// ---- daggers and ropes on screen, then the arms ----
/** Draws the daggers out in the world (flying, stuck, falling, coming back) and their elastic ropes back to the hands. */
function dDrawWorld(g, st) { const W2 = 3;
  for (const d of st.list) { let x = d.x, y = d.y, h = dHandScreen(st, d.side); const hy = h.y - 40;
    if (d.st === 'fly') { const k = Math.min(1, d.t / d.T); x = d.x0 + (d.tx - d.x0) * k; y = d.y0 + (d.ty - d.y0) * k - Math.sin(k * Math.PI) * 24; }
    else if (d.st === 'back') { const f = st.ret ? st.ret.f : 12, k = gIn(clamp((f - 4) / 8, 0, 1)); x = d.bx0 + (h.x - d.bx0) * k; y = d.by0 + (hy - d.by0) * k; }
    // how the blade sits: flying (whole), dropping (along its arc), stuck (tip buried at the hit point) or dug into the ground
    let ang = Math.atan2(y - hy, x - h.x) + Math.PI / 2, sc = 2.2, bury = 0, ground = false;
    if (d.st === 'stuck') { if (d.fall) { const F = d.fall, k = F.t / F.T, ddx = F.lx - F.x0, ddy = (F.ly - F.y0) - F.arc * Math.PI * Math.cos(k * Math.PI); ang = Math.atan2(ddy, ddx) + Math.PI / 2; if (k >= 1) { bury = 0.45; ground = true; sc = 2.2 * clamp((y - 230) / 200, 0.5, 1); } } else bury = 0.4; }
    const fx = Math.sin(ang), fy = -Math.cos(ang), P0x = x, P0y = y; if (bury) { x = P0x - fx * 15 * (1 - bury) * sc; y = P0y - fy * 15 * (1 - bury) * sc; }
    // rope from the glove: taut, or slack when its outlaw has gone off screen or into hiding
    const jerk = st.ret && st.ret.f < 8 ? (8 - st.ret.f) * 1.2 : 0;
    g.strokeStyle = 'rgba(255,241,208,0.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(h.x, hy);
    if (d.slack && d.st === 'stuck' && d.fall) { const L = Math.hypot(x - h.x, y - hy) || 1, nx = -(y - hy) / L, ny = (x - h.x) / L; for (let i = 1; i <= 24; i++) { const u = i / 24, w = Math.sin(u * Math.PI * 3.5) * 9 * Math.sin(u * Math.PI) + Math.sin(u * Math.PI) * 14; g.lineTo(h.x + (x - h.x) * u + nx * w, hy + (y - hy) * u + ny * w); } } // a dropped dagger: its rope lies loose
    else if (d.slack && d.st === 'stuck') g.quadraticCurveTo((h.x + x) / 2, Math.max(hy, y) + 60, x, y);
    else if (jerk) { for (let i = 1; i <= 12; i++) { const u = i / 12, px2 = h.x + (x - h.x) * u, py2 = hy + (y - hy) * u, off = Math.sin(u * Math.PI * 3 - st.ret.f) * jerk * (1 - u); g.lineTo(px2 + off, py2 - off); } }
    else g.lineTo(x, y);
    g.stroke();
    if (bury) { g.fillStyle = ground ? 'rgba(96,64,32,0.55)' : 'rgba(34,22,12,0.6)'; g.beginPath(); g.ellipse(P0x, P0y + (ground ? 1 : 0), (ground ? 5 : 2.6) * sc / 2.2, (ground ? 2 : 2.2) * sc / 2.2, 0, 0, 7); g.fill(); }
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, sc); if (bury) { g.beginPath(); g.rect(-6, -15 * (1 - bury), 12, 30); g.clip(); } gBlade(g, 15, 2.3); g.restore();
  }
  // markers (Dead-eye or frozen smoke)
  st.marks.forEach((m, k) => { const p = dAnchorPos(m); g.save(); g.translate(p.x, p.y); g.strokeStyle = '#f2c94c'; g.lineWidth = 3; g.beginPath(); g.moveTo(-9, -9); g.lineTo(9, 9); g.moveTo(9, -9); g.lineTo(-9, 9); g.stroke(); g.beginPath(); g.arc(0, 0, 13, 0, 7); g.stroke(); outlined(g, String(k + 1), 17, -13, 13, '#fff8ec'); g.restore(); }); }
/** The daggers' first-person view: the hands and arms with their fans of daggers, animated, lowered in cover. */
function dView(g, W) { const st = W.dg, now = st.clock || 0, cover = clamp(G.coverT || 0, 0, 1);
  const P = {}; for (const side of [-1, 1]) { let p = [st.pos[side], 170 + Math.sin(now * 2 + side) * 1.5, 0, 1, 1, 0, false]; const a = st.anim[side];
    if (a) { const f = (now - a.t0) * 30, T = a.kind === 'cross' ? 10 : 9; if (f <= T) p = dThrowPath(a.kind, a.from, side, f); else p = [a.kind === 'cross' ? (a.from === DSIDE[-1] ? DSIDE[1] : DSIDE[-1]) : a.from, 170, 0, 1, 1, 0, false]; }
    else if (st.pos[-1] === st.pos[1]) p[0] += st.pos[side] === DSIDE[side] ? 0 : (st.pos[side] > 160 ? -48 : 48); // both hands on one side: the crossed one sits inboard
    if (st.ret) p = dRetractPose(side, st.ret.f, st.ret.x0[side]);
    p = p.slice(); p[1] += cover * 70; p[2] += -0.785; P[side] = p; }
  st.pose = P;
  dDrawWorld(g, st);
  GBG.clearRect(0, 0, 320, 180); GBG.imageSmoothingEnabled = false;
  const last = s => { const a = st.anim[s]; return a ? a.t0 : -1; }; const order = last(-1) > last(1) ? [1, -1] : [-1, 1];
  for (const side of order) { const p = P[side]; dArm(GBG, p[0], p[1], side < 0 ? -p[2] : p[2], side); dFan(GBG, p[0], p[1], side, st.ret && !st.ret.caught ? 0 : st.hand[side], p[2], p[3], p[4], p[6]); }
  g.save(); g.imageSmoothingEnabled = false; g.drawImage(GBUF, 0, 0, 960, 540); g.restore();
  if (MODE === 'hotel') { if (G.smoke) { smokeDrawCloud(g, G.smoke); smokeDrawBomb(g, G.smoke); smokeDrawFrozen(g, G.smoke); if (G.smoke.ph === 'freeze') dDrawWorld(g, st); } smokeBtnDraw(g); } }

// ---- the smoke bomb ----
/** The smoke bomb button, beside the ammo pill. */
const SMOKE_BTN = { x: 330, y: 446, w: 62, h: 40 };
/** Smoke bombs you have in this stage. */
function smokeCount() { return G && G.smokeN != null ? G.smokeN : 0; }
/**
 * Where the smoke bomb lands: on the train chase, near the camera; in the Hotel, the middle; otherwise the spot
 * between 300 and 660 that's furthest from any outlaw or townsperson (checked every 8 px), so the cloud doesn't hide anyone.
 */
function smokeSpot() { if (G.chase && typeof trainGeo === 'function') { const T = trainGeo(); return { train: true, tx: T.cam + (rand(-60, 60)) / T.ts }; }
  if (MODE === 'hotel') return { x: 480, y: 300 };
  const interior = G.st && G.st.type === 'interior', y = interior ? 330 : 352; let best = 480, bd = -1; const xs = (G.enemies || []).filter(e => !e.dead).map(e => e.x).concat((G.civs || []).map(c => c.x));
  for (let x = 300; x <= 660; x += 8) { const d = xs.length ? Math.min(...xs.map(q => Math.abs(q - x))) : 999; if (d > bd) { bd = d; best = x; } } return { x: best, y }; }
/** The bomb's position on screen (on the train it moves with the train). */
function smokePos(S) { if (S.train) { const T = trainGeo(); return { x: T.sx(S.tx), y: T.base - 35 * T.ts + 2 }; } return { x: S.x, y: S.y }; }
/** Throws a smoke bomb (D or the button): uses one (from the stage and your saved stock), picks where it lands, and plays the right hand's snap. */
function throwSmoke() { const H = G; if (!H || !H.W || !H.W.dg) return; if (H.smoke) return; if (smokeCount() <= 0) { pop('No smoke bombs: buy more at the Gunsmith', 480, 300, '#d6332a', 18); SFX.empty(); return; }
  H.smokeN--; SAVE.smoke = Math.max(0, (SAVE.smoke == null ? tune('smStart') : SAVE.smoke) - 1); persist(); const S = smokeSpot(); H.smoke = Object.assign(S, { ph: 'fly', t: 0 }); stat('smokeBombs');
  const st = H.W.dg; st.anim[1] = { kind: 'zen', from: st.pos[1], t0: st.clock || 0 }; try { noise(0.08, 1800, 0.05); } catch (e) {} }
/**
 * Moves the smoke bomb through its stages: flying (0.4 s) → fuse burning (smFuse, 2 s) → frozen time behind the smoke
 * (smFreeze, 3 s; with a boom and a flash) → fading (0.5 s) → gone. Returns true while time is frozen.
 */
function smokeTick(rdt) { const H = G, S = H && H.smoke; if (!S) return false; S.t += rdt;
  if (S.ph === 'fly' && S.t >= 0.4) { S.ph = 'fuse'; S.t = 0; }
  else if (S.ph === 'fuse' && S.t >= tune('smFuse')) { S.ph = 'freeze'; S.t = 0; try { noise(0.5, 400, 0.12); tone(80, 0.4, 'sawtooth', 0.1, 50); } catch (e) {} H.smokeFlash = 0.15;
    // Dec 30: the burst pops you out of cover so you can start throwing at once (you stay out after the smoke clears)
    if (!H.chase && H.coverTarget != null) H.coverTarget = 0; }
  else if (S.ph === 'freeze' && S.t >= tune('smFreeze')) { S.ph = 'fade'; S.t = 0; }
  else if (S.ph === 'fade' && S.t >= 0.5) { H.smoke = null; return false; }
  return S.ph === 'freeze'; }
/** The bomb: arcing through the air, then on the ground with its fuse sparking. */
function smokeDrawBomb(g, S) { const p = smokePos(S), r = 6; let x = p.x, y = p.y - r, rot = 0;
  // Dec 30: while you're in cover you can't see the street, so you see only the fuse timer, beside the smoke button
  if (G && !G.chase && G.coverT > 0.5 && (S.ph === 'fly' || S.ph === 'fuse')) { smokeDrawFuseChip(g, S); return; }
  if (S.ph === 'fly') { const k = S.t / 0.4, L0x = p.x - 26; x = 700 + (L0x - 700) * k; y = 540 + (p.y - r - 540) * k - Math.sin(k * Math.PI) * 160; }
  else if (S.ph === 'fuse') { const b = S.t * 30, u = Math.min(1, b / 22), e = 1 - Math.pow(1 - u, 2.2); x = p.x - 26 + 26 * e; let h = 0; if (b < 8) h = 18 * Math.sin(Math.PI * b / 8); else if (b < 13) h = 6 * Math.sin(Math.PI * (b - 8) / 5); y = p.y - r - h; rot = (x - p.x + 26) / r;
    if (b < 3 || (b >= 8 && b < 10)) { g.fillStyle = 'rgba(190,170,140,0.6)'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.arc(x + k * 6, p.y - 2 - Math.abs(k) * 1.5, 3.5 - Math.abs(k) * 0.6, 0, 7); g.fill(); } } }
  else return;
  g.save(); g.translate(x, y); g.rotate(rot); gdisk(g, 0, 0, r, '#3a3530'); gdisk(g, -2, -2, 2, '#6a655e'); g.restore();
  const fx = x + Math.sin(rot) * 9, fy = y - Math.cos(rot) * 9, F = Math.floor(performance.now() / 33); g.fillStyle = (F % 4 < 2) ? '#ffd86a' : '#e08a2a'; g.fillRect(fx - 2 + (F % 3), fy - 4, 4, 4);
  if (S.ph === 'fuse') outlined(g, Math.max(0, tune('smFuse') - S.t).toFixed(1) + ' s', x, y - 28, 16, '#fff1b0'); }
/** The fuse timer on its own (in cover): a small dark chip left of the smoke button with the seconds left and a burning bar. */
function smokeDrawFuseChip(g, S) { const b = SMOKE_BTN, fuse = tune('smFuse'), left = S.ph === 'fly' ? fuse : Math.max(0, fuse - S.t), x = b.x - 46, y = b.y + b.h / 2;   // just left of the button (above it is the cover hint)
  rr(g, x - 38, y - 13, 76, 26, 13); g.fillStyle = 'rgba(43,29,20,0.9)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#e08a2a'; g.stroke();
  g.fillStyle = '#3a3530'; g.fillRect(x - 30, y + 6, 60, 3); g.fillStyle = (Math.floor(performance.now() / 66) % 2) ? '#ffd86a' : '#e08a2a'; g.fillRect(x - 30, y + 6, 60 * left / fuse, 3);
  outlined(g, left.toFixed(1) + ' s', x, y - 2, 15, '#fff1b0'); }
/** The smoke cloud while frozen and fading. */
function smokeDrawCloud(g, S) { if (S.ph !== 'freeze' && S.ph !== 'fade') return; const p = smokePos(S), t = performance.now() / 1000, a = S.ph === 'fade' ? Math.max(0, 1 - S.t / 0.5) : Math.min(1, S.t / 0.2);
  for (let k = 0; k < 16; k++) { const an = k * 0.9 + t * 0.15, x = p.x + Math.cos(an) * 380 * (k % 3 / 2 + 0.3), y = p.y - 10 + Math.sin(an) * 100; g.fillStyle = `rgba(205,198,186,${a * 0.93})`; g.beginPath(); g.arc(x, y, 150, 0, 7); g.fill(); }
  g.fillStyle = `rgba(205,198,186,${a * 0.55})`; g.fillRect(0, 0, W, H); smokeShadows(g, S, a); }
/**
 * SMOKE SHADOWS — while time is frozen in the smoke, every body (outlaws, the boss, hostages, townsfolk, cows) shows as a
 * dithered dark-grey shadow (Dec 30; it was a soft blur).
 * On purpose it's only roughly where he is: each shadow is off by a random amount (tuner smShAcc: 80% accurate means
 * off by about a fifth of his body height), chosen once per smoke bomb, and it drifts slowly (tuner smShDrift).
 * So you get a hint, but you still have to remember where everyone was.
 */
function smokeShadows(g, S, a) {
  if (!G) return;
  for (const b of smokeBodies()) smokeShadowOf(g, b, S, a);
}
/** Everything that casts a shadow in smoke right now. */
function smokeBodies() {
  // Dec 30: every body casts one: outlaws, the boss, hostages and townsfolk, and animals (cows).
  // Each entry: the thing (for its random error), its centre x, its feet y, its size, and its shape (w, h, head or not).
  const bodies = [];
  for (const e of G.enemies || []) { if (e.state === 'dying' || !e.s || (e.rise != null && e.rise < 0.3)) continue; bodies.push([e, e.x, e.footY, e.s, e.prone ? 'prone' : 'man']); }
  for (const c of G.civs || []) { if (!c.s || c.state === 'gone' || c.state === 'lost') continue; bodies.push([c, c.x, c.footY, c.s, c.cow ? 'cow' : 'man']); }
  const B = G.boss; if (B && !B.dead && B.state !== 'hiding' && B.s) bodies.push([B, B.x, B.footY + (B.dy || 0), B.s, 'man']);
  return bodies;
}
/** One body's shadow in the smoke S (your bomb, or one of Dirty Dan's clouds), a = how thick the smoke is (0–1). */
function smokeShadowOf(g, [o, x, footY, s, kind], S, a) {
    const t = performance.now() / 1000, err = 1 - tune('smShAcc') / 100, drift = tune('smShDrift');
    // this bomb's random error for this body (made the first time it's needed, so it stays put apart from the drift)
    if (!o.smShd || o.smShd.S !== S) o.smShd = { S, ang: Math.random() * Math.PI * 2, mag: err * (0.5 + Math.random()) * 18 * s, ph: Math.random() * 6.28 };
    const d = o.smShd, ang = d.ang + t * 0.35 * drift, mag = d.mag * (1 + 0.25 * Math.sin(t * 0.8 * drift + d.ph));
    const cx = x + Math.cos(ang) * mag, cy = footY + Math.sin(ang) * mag * 0.7;
    // shape parts in game pixels, relative to his feet: [x, y, half-width, half-height]
    const parts = kind === 'cow' ? [[0, -5, 8, 3.6], [8.5, -7, 2.6, 2.4]] : kind === 'prone' ? [[0, -2.5, 9, 2.6], [-10, -3, 2.6, 2.4]] : [[0, -7.5, 5, 7.5], [0, -16, 3.2, 3.2]];
    for (const [px, py, hw, hh] of parts) smokeDither(g, cx + px * s, cy + py * s, hw * s * 1.25, hh * s * 1.25, a);
}
/**
 * DIRTY DAN'S SMOKE (Jan 1, 2027): with the daggers in your hands you can make out whoever is inside his clouds, as the
 * same rough dithered shadows your own smoke bomb shows. Each is drawn only inside the cloud, and fades with it.
 */
function danSmokeShadows(g) { if (!G || !G.smokes || !G.smokes.length || (G.smoke && G.smoke.ph === 'freeze')) return;   // (your own bomb already shows everyone)
  const B = smokeBodies();
  for (const c of G.smokes) { const a = Math.min(1, c.t / 0.5) * Math.min(1, (c.life - c.t) / 1.5); if (a <= 0) continue;
    const inside = B.filter(b => Math.hypot(b[1] - c.x, b[2] - 9 * b[3] - c.y) < c.r * 0.95); if (!inside.length) continue;
    g.save(); g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.clip(); for (const b of inside) smokeShadowOf(g, b, c, a * 0.9); g.restore(); } }
/**
 * One dithered blob: an oval filled with square dark dots on a 3-pixel grid, dense in the middle and thinning out to
 * nothing at the edge (an ordered "Bayer" pattern decides which dots show at each density, so it looks like old
 * pixel-art shading instead of a soft blur). The grid is fixed to the screen, so the dots don't crawl as it drifts.
 */
const SMOKE_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];      // a 4×4 ordered-dither threshold table (0–15)
function smokeDither(g, cx, cy, rx, ry, a) {
  const P = 3, x0 = Math.floor((cx - rx) / P), x1 = Math.ceil((cx + rx) / P), y0 = Math.floor((cy - ry) / P), y1 = Math.ceil((cy + ry) / P);
  g.fillStyle = `rgba(40,37,34,${Math.min(1, 0.85 * a)})`;
  for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
    const ux = (gx * P + P / 2 - cx) / rx, uy = (gy * P + P / 2 - cy) / ry, d = ux * ux + uy * uy; if (d >= 1) continue;
    const dens = (1 - d) * 1.15;                                                        // how much of this spot is shadow (0–1)
    if (dens * 16 > SMOKE_BAYER[(gy & 3) * 4 + (gx & 3)]) g.fillRect(gx * P, gy * P, P, P);
  }
}
/** The "TIME FROZEN · 2.4 s" label and a bar counting the frozen seconds down. */
function smokeDrawFrozen(g, S) { if (S.ph !== 'freeze') return; const k = S.t / tune('smFreeze'); rr(g, 330, 140, 300, 12, 6); g.fillStyle = 'rgba(20,10,4,0.7)'; g.fill(); g.fillStyle = '#cfd6de'; g.fillRect(332, 142, 296 * (1 - k), 8); outlined(g, 'TIME FROZEN · ' + Math.max(0, tune('smFreeze') * (1 - k)).toFixed(1) + ' s', 480, 130, 22, '#cfd6de'); }
/** The smoke button: the bomb icon and how many you have (faded when you have none or one is already going). */
function smokeBtnDraw(g) { const b = SMOKE_BTN, n = smokeCount(), busy = !!G.smoke; g.globalAlpha = n && !busy ? 1 : 0.5; rr(g, b.x, b.y, b.w, b.h, 20); g.fillStyle = 'rgba(43,29,20,0.88)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#7a4b22'; g.stroke();
  gdisk(g, b.x + 18, b.y + 22, 8, '#3a3530'); gdisk(g, b.x + 15, b.y + 19, 3, '#6a655e'); g.fillStyle = '#e08a2a'; g.fillRect(b.x + 17, b.y + 8, 3, 6); sans(g, '×' + n, b.x + 42, b.y + 21, 14, '#fff8ec', 'center', 900);
  if (!TOUCH) { rr(g, b.x + b.w - 14, b.y - 8, 18, 16, 4); g.fillStyle = '#fff8ec'; g.fill(); sans(g, 'D', b.x + b.w - 5, b.y, 11, '#1a1a1a', 'center', 900); } g.globalAlpha = 1; }
/** True if (x, y) is on the smoke button (with a little extra room above it). */
function inSmokeBtn(x, y) { const b = SMOKE_BTN; return x >= b.x && x <= b.x + b.w && y >= b.y - 8 && y <= b.y + b.h; }

/* =================================================================== registration and wiring */
WEAPONS.register(new GatlingWeapon()); WEAPONS.register(new DaggersWeapon());
/** A fresh Gatling state (see the GatlingWeapon notes for the fields). */
function gatState() { return { held: false, w: 0, ang: 0, heat: 0, hot: false, acc: 0, gx: 480, gy: 300, since: 9, kick: 0, brass: [], pile: 0, tr: [], rid: null, streak: 0, last: null, noCoverT: 0, fireT: 9 }; }
/** A fresh daggers state: 5 in each hand, nothing out. */
function dagState() { return { hand: { [-1]: 5, [1]: 5 }, list: [], cd: 0, next: 1, seq: 0, pos: { [-1]: DSIDE[-1], [1]: DSIDE[1] }, anim: { [-1]: null, [1]: null }, marks: [], ret: null, clock: 0, pose: null }; }
// Every new weapon set gets a Gatling and a daggers state. wEnsure adds them to an older weapon set that lacks them.
{ const mk0 = makeW; makeW = function (slots) { const W = mk0(slots); W.gt = gatState(); W.dg = dagState(); return W; }; if (window.__TESTMODE && window.__DGX) window.__DGX.makeW = makeW; }
function wEnsure(W) { if (W && !W.gt) W.gt = gatState(); if (W && !W.dg) W.dg = dagState(); return W; }
// stage start: smoke bombs come from your bank (at most 10 into a level)
// (Each stage starts with up to smMax of your saved smoke bombs; the rest stay in your stock. Berserk and any smoke are cleared.)
PIPES.startStage.around('110_gatling_daggers#start', 9100, function (_ss, ...a) { const r = _ss.apply(this, a); if (G) { if (SAVE.smoke == null) SAVE.smoke = tune('smStart'); G.smokeN = Math.min(tune('smMax'), SAVE.smoke); G.smoke = null; G.berserk = 0; } return r; });

// the first-person view
// thrown daggers stay in their outlaws after a swap: the ropes run down to the hands below the screen
/** Daggers still stuck in outlaws after you've swapped weapons: their ropes run down to your hands below the screen. */
function dDrawAway(g, st) { if (!st || !st.list.length) return; const p0 = st.pose; st.pose = { [-1]: [DSIDE[-1], 215], [1]: [DSIDE[1], 215] }; try { dDrawWorld(g, st); } finally { st.pose = p0; } }
// The first-person view: the Gatling or the daggers when they're in your hands (and stray dagger ropes otherwise).
PIPES.fpView.around('110_gatling_daggers#fp', 9100, function (_fp, g) { const k = curW(); if (k === 'daggers') danSmokeShadows(g); if (G.W && G.W.dg) dPullDraw(g, G.W.dg); if (k !== 'daggers' && G.W && G.W.dg) dDrawAway(g, G.W.dg); if (k === 'gatling') return gatView(g, G.W); if (k === 'daggers') return dView(g, G.W); return _fp(g); });
// the HUD: heat gauge (Gatling), smoke button (daggers), smoke and frozen-time overlays
// The HUD extras: the smoke cloud (under the HUD), then the bomb, the frozen-time bar, the daggers during frozen time,
// the smoke button, and a Dead-eye tip for marking with the daggers.
PIPES.drawHUD.around('110_gatling_daggers#hud', 9100, function (_h, g) {
  const play = MODE === 'play' && G && G.W; if (play && G.smoke) { smokeDrawCloud(g, G.smoke); }
  _h(g);
  if (!play) return; const k = curW();
  if (G.smoke) { smokeDrawBomb(g, G.smoke); smokeDrawFrozen(g, G.smoke); if (k === 'daggers' && G.smoke.ph === 'freeze') dDrawWorld(g, G.W.dg); }
  if (k === 'daggers' && !G.range) smokeBtnDraw(g);
  if (G.slow && k === 'daggers') outlined(g, 'Dead-eye: click to mark, the daggers fly when it ends', 480, 170, 16, '#cfd6de');
});
// the input: hold for the Gatling; the smoke bomb button and D key
// Letting go of the mouse button (or lifting the finger) stops the Gatling. Dragging a finger steers the aim.
addEventListener('mouseup', e => { if (e.button !== 0) return; const W = MODE === 'play' ? G && G.W : MODE === 'hotel' && typeof HT !== 'undefined' && HT ? HT.W : null; if (W && W.gt) W.gt.held = false; });
addEventListener('touchend', e => { if (e.touches && e.touches.length) return; const W = MODE === 'play' ? G && G.W : MODE === 'hotel' && typeof HT !== 'undefined' && HT ? HT.W : null; if (W && W.gt) W.gt.held = false; });
cv.addEventListener('touchmove', e => { if (gtBtnOn()) return; /* the fire-button scheme moves the aim itself (below) */ const W = MODE === 'play' ? G && G.W : MODE === 'hotel' && typeof HT !== 'undefined' && HT ? HT.W : null; if (W && W.gt && W.gt.held && W.slots[W.cur] === 'gatling') { const [x, y] = tPos(e.changedTouches[0]); mx = x; my = y; } }, { passive: false });
// A click on the smoke button throws a bomb (instead of firing).
PIPES.onLeft.around('110_gatling_daggers#left', 9100, function (_ol) { if (MODE === 'play' && G && G.W && !PAUSED && curW() === 'daggers' && !G.range && inSmokeBtn(mx, my)) { throwSmoke(); return; }
  if (MODE === 'hotel' && typeof HT !== 'undefined' && HT && HT.W && !HT.intro && !HT.over && htWeapon() === 'daggers' && inSmokeBtn(mx, my)) { withHost(throwSmoke); return; } return _ol(); });
// D throws a smoke bomb when the daggers are out.
PIPES.onKey.around('110_gatling_daggers#key', 9100, function (_ok, code) { if (code === 'KeyD' && MODE === 'play' && G && G.W && !PAUSED && curW() === 'daggers') { throwSmoke(); return; }
  if (code === 'KeyD' && MODE === 'hotel' && typeof HT !== 'undefined' && HT && HT.W && !HT.intro && !HT.over && htWeapon() === 'daggers') { withHost(throwSmoke); return; } return _ok(code); });
if (typeof startHotelRun === 'function') { const sh0 = startHotelRun; startHotelRun = function (...a) { const r = sh0.apply(this, a); if (SAVE.smoke == null) SAVE.smoke = tune('smStart'); HOTEL_HOST.smokeN = Math.min(tune('smMax'), SAVE.smoke); HOTEL_HOST.smoke = null; return r; }; if (window.__TESTMODE && window.__DGX) window.__DGX.startHotelRun = startHotelRun; }
// On touch, the smoke button is added to the touch buttons, and pressing it throws a bomb.
PIPES.touchBtns.around('110_gatling_daggers#tb', 9100, function (_tb) { const r = _tb(); if (MODE === 'play' && G && G.W && curW() === 'daggers' && !G.range) r.push({ id: 'smoke', x: SMOKE_BTN.x, y: SMOKE_BTN.y, w: SMOKE_BTN.w, h: SMOKE_BTN.h }); return r; });
PIPES.touchBtn.around('110_gatling_daggers#tbn', 9100, function (_tn, id, ident) { if (id === 'smoke') { throwSmoke(); return; } return _tn(id, ident); });

// every frame: smoke freeze (the whole stage stops), the Gatling can't take cover while firing, motor whine
/** The Gatling's motor whine: a running tone whose pitch follows the spin (null when silent). */
let GAT_OSC = null;
/** Starts, tunes or stops the motor whine to match the spin. */
function gatSound(st, on) { const ac = typeof AC !== 'undefined' ? AC : null; if (!ac || muted) { if (GAT_OSC) { try { GAT_OSC.o.stop(); } catch (e) {} GAT_OSC = null; } return; }
  if (on && st && st.w > 0.02) { if (!GAT_OSC) { try { const o = ac.createOscillator(), gn = ac.createGain(); o.type = 'sawtooth'; gn.gain.value = 0; o.connect(gn); gn.connect(BUS && BUS.sfx || ac.destination); o.start(); GAT_OSC = { o, gn }; } catch (e) { return; } }
    GAT_OSC.o.frequency.value = 55 + st.w * 150 + (st.heat || 0) * 30; GAT_OSC.gn.gain.value = 0.018 * st.w; }
  else if (GAT_OSC) { try { GAT_OSC.o.stop(); } catch (e) {} GAT_OSC = null; } }
/*
 * Every frame: holding the Gatling's trigger pulls you out of cover (and keeps you out for 1.2 s, "No Cover"); the
 * smoke flash fades; the motor whine; Berserk's timer; daggers still out keep updating after a swap; and while the
 * smoke has time frozen, the rest of the stage gets zero time (it stops) except the daggers' own clock. The Hotel
 * gets the same Gatling cover rule.
 */
PIPES.update.around('110_gatling_daggers#tick', 9990, function (next, rdt) {
  if (MODE === 'play' && G && G.W && !PAUSED) { const k = curW(), W = wEnsure(G.W);
    if (k === 'gatling') { const st = W.gt; st.noCoverT = Math.max(0, st.noCoverT - rdt); if (st.held && !G.chase && G.coverTarget > 0.5) { G.coverTarget = 0; st.noCoverT = 1.2; } } else W.gt.held = false;
    if (G.smokeFlash > 0) G.smokeFlash -= rdt;
    gatSound(W.gt, k === 'gatling');
    if (G.berserkT > 0) G.berserkT -= rdt;
    if (k !== 'daggers' && W.dg && (W.dg.list.length || W.dg.ret || (W.dg.pull && W.dg.pull.length))) DaggersWeapon.prototype.update.call(null, {}, W.dg, rdt);
    const frozen = smokeTick(rdt); if (frozen) { W.dg.clock = (W.dg.clock || 0) + rdt;
      // the stage is stopped, but your pop-out still plays (in real time, about 0.2 s) so the burst brings you out
      if (G.coverTarget != null && G.coverT != null && G.coverT !== G.coverTarget) G.coverT = G.coverTarget < G.coverT ? Math.max(G.coverTarget, G.coverT - rdt / 0.2) : Math.min(G.coverTarget, G.coverT + rdt / 0.2);
      return next(0); }
  } else gatSound(null, false);
  if (MODE === 'hotel' && typeof HT !== 'undefined' && HT && HT.W && !HT.paused) { wEnsure(HT.W); const st = HT.W.gt, k = htWeapon(); if (k !== 'gatling') st.held = false; else if (st.held && HT.coverTgt > 0.5) { HT.coverTgt = 0; st.noCoverT = 1.2; } st.noCoverT = Math.max(0, (st.noCoverT || 0) - rdt); gatSound(st, k === 'gatling'); if (HOTEL_HOST.smoke) { const H0 = G; G = HOTEL_HOST; let fz; try { fz = smokeTick(rdt); } finally { G = H0; } if (fz) { HT.W.dg.clock = (HT.W.dg.clock || 0) + rdt; return next(0); } } }
  return next(rdt); });

// ---- power-ups: Berserk (Gatling) and +1 smoke bomb (daggers) replace golden bullets ----
/** Two new power-up pictures (9 × 9 pixel art): Berserk (a red angry face) and a smoke bomb. */
const NEW_PU_SPR = {
  berserk: mkS(9, 9, R => { R(1, 0, 7, 1, '#c0392b'); R(0, 1, 9, 6, '#d6332a'); R(1, 7, 7, 1, '#9a1f18'); R(3, 8, 3, 1, '#9a1f18'); R(2, 2, 2, 2, '#fff1b0'); R(5, 2, 2, 2, '#fff1b0'); R(2, 5, 5, 1, '#3a1410'); R(3, 4, 3, 1, '#f2c94c'); R(0, 0, 1, 1, '#f2c94c'); R(8, 0, 1, 1, '#f2c94c'); }),
  smoke: mkS(9, 9, R => { R(2, 3, 5, 6, '#3a3530'); R(1, 4, 7, 4, '#3a3530'); R(3, 4, 2, 2, '#6a655e'); R(4, 1, 1, 2, '#8a5a2b'); R(5, 0, 2, 1, '#e08a2a'); R(6, 0, 1, 1, '#ffd86a'); }) };
Object.assign(SP.p, NEW_PU_SPR);
// With the Gatling out, golden bullets (and belt boxes) become Berserk; with the daggers out, they become a smoke bomb.
{ const pr0 = pickReward; pickReward = function () { const r = pr0(); const k = MODE === 'play' && G && G.W ? curW() : null; if (k === 'gatling' && (r === 'amG' || r === 'gold')) return 'berserk'; if (k === 'daggers' && r === 'gold') return 'smoke'; return r; }; }
/** The most Berserks you can hold at once (Jan 2: they stack; each one takes one hit). */
const BERSERK_MAX = 3;
// Berserk: each one takes the next hit for you, and they stack. With a full set, another is worth $100 instead. Smoke: one more smoke bomb (also added to your saved stock).
{ const ap0 = applyPickup; applyPickup = function (type, x, y) {
  if (type === 'berserk') { SFX.coin(); stat('pu_berserk'); if (G.berserk >= BERSERK_MAX) { G.score += 100; pop('Berserk is full: +$100', x, y, '#f2c94c', 20); return; }
    G.berserk = (G.berserk || 0) + 1; BERSERK_HUD.pop = 1; pop(G.berserk > 1 ? `Berserk ×${G.berserk}! The next ${G.berserk} hits can't hurt you` : 'Berserk! The next hit can\'t hurt you', x, y, '#ff7a5a', 20); return; }
  if (type === 'smoke') { SFX.coin(); stat('pu_smoke'); G.smokeN = Math.min(tune('smMax'), (G.smokeN || 0) + 1); SAVE.smoke = (SAVE.smoke == null ? tune('smStart') : SAVE.smoke) + 1; persist(); pop('Smoke bomb +1', x, y, '#fff1b0', 22); return; }
  return ap0(type, x, y); }; }
// With Berserk up, the next hit is blocked ("Berserk! No damage") and one Berserk is used up.
PIPES.hurt.around('110_gatling_daggers#berserk', 9100, function (_h, n, src) { if (MODE === 'play' && G && G.berserk > 0 && G.phase !== 'done') { G.berserk--; BERSERK_HUD.pop = -1; G.berserkT = 0.8; G.shake = 6; pop(G.berserk ? `Berserk! No damage · ${G.berserk} left` : 'Berserk! No damage', 480, 290, '#ff7a5a', 26); tone(160, 0.2, 'sawtooth', 0.1, 80); return; } return _h(n, src); });
/** BERSERK_HUD: the badge beside your hearts: the red face and how many you hold. pop: 1 → 0 after you gain one (it swells),
 *  −1 → 0 after one is used (it flashes white). Shown whatever weapon is out, because it protects you either way. */
const BERSERK_HUD = { x: 280, y: 10, w: 88, h: 58, pop: 0 };
PIPES.drawHUD.after('110_gatling_daggers#berserkhud', 9160, function (g) {
  const n = G && MODE === 'play' ? G.berserk | 0 : 0, B = BERSERK_HUD; B.pop -= Math.sign(B.pop) * Math.min(Math.abs(B.pop), 0.06); if (!n && B.pop >= 0) return;
  const k = 1 + 0.22 * Math.max(0, B.pop), cx = B.x + B.w / 2, cy = B.y + B.h / 2; g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy); g.globalAlpha = n ? 1 : -B.pop;
  rr(g, B.x, B.y, B.w, B.h, 26); g.fillStyle = B.pop < 0 ? '#ffffff' : 'rgba(255,248,236,0.95)'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#9a1f18'; g.stroke();
  g.imageSmoothingEnabled = false; g.drawImage(SP.p.berserk, B.x + 13, B.y + 11, 36, 36); txt(g, '×' + n, B.x + 65, B.y + 30, 22, '#9a1f18'); g.restore();
});

// ---- knock-backs: a riddled outlaw goes down like a shotgun kill ----
// (The knock-back style is picked by the last weapon: Gatling kills use the shotgun's knock-back.)
if (typeof kbWeapon === 'function') { const kb0 = kbWeapon; kbWeapon = function () { if (LASTW === 'gatling') return ['shotgun', fV('kbShot')]; return kb0(); }; }

// ---- heat haze: only the sky and the far scenery behind the buildings shimmer ----
PIPES.drawStageBg.around('110_gatling_daggers#haze', 9100, function (_bg, g) {
  const st = MODE === 'play' && G && G.W && curW() === 'gatling' ? G.W.gt : null; if (!st || st.heat < 0.35 || G.chase || !G.st || G.st.type === 'interior' || G.range || !G.st.bld || !G.st.bld.length) return _bg(g);
  if (!G.bgNB) G.bgNB = renderBg(Object.assign({}, G.st, { bld: [] }), true); const bl = stageBlds(), hz = bl.length ? Math.max(...bl.map(b => b.base)) : 300, amp = (st.heat - 0.35) * 5, t = performance.now() / 1000;
  g.drawImage(G.bgNB, 0, hz, 960, 540 - hz, 0, hz, 960, 540 - hz);
  for (let y = 0; y < hz; y += 3) { const d = Math.sin(y * 0.35 + t * 14) * amp * (1 - (hz - y) / hz * 0.3); g.drawImage(G.bgNB, 0, y, 960, 3, d, y, 960, 3); }
  for (const b of bl) { g.save(); g.translate(b.bx + b.w / 2 + Math.sin(t * 70) * (b.jolt || 0) * 5, b.base); if (b.wob) g.rotate(Math.sin(t * 11) * b.wob * 0.035); g.drawImage(SP.bld[b.k], -b.w / 2, -b.h, b.w, b.h); drawSign(g, BLD[b.k], -b.w / 2, -b.h, b.s); g.restore(); } });

// ---- the Hotel: the same weapons through its own context ----
// In the Hotel, Gatling rounds and daggers hit through the Hotel's own hit code (htHitAt); Gatling hits on anything count as one streak.
if (typeof HOTEL_CTX !== 'undefined') {
  HOTEL_CTX.gatHit = (x, y, st) => { const h = htHitAt(x, y, 1); if (h) gatStreak(st, 'hotel'); return h; };
  HOTEL_CTX.dagHit = (x, y) => htHitAt(x, y, tune('dgDmg'));
}

// ---- Gunsmith, weapon screens, journal ----
WSTATS.gatling = ['Damage 1 a round, 10 a second', 'Hold to spin up and fire', 'Overheats in 10 s'];
WSTATS.daggers = ['Damage 1 per dagger', '5 in each hand, on ropes', 'Smoke bombs freeze time'];
/** Small Gatling picture for the shop, weapon cards and Journal (S = size). */
function gatIcon(g, S) { g.save(); g.scale(S * 0.62, S * 0.62); g.translate(-4.5, 0); gatDrawGun(g, { ang: 0.4, heat: 0, glow: 0, t: 0, fireK: null, rot: Math.PI / 2, pitch: 0.6, noArms: true }); g.restore(); }
/** Small daggers picture: five daggers fanned out. */
function dagIcon(g, S) { g.save(); g.scale(S * 0.9, S * 0.9); g.translate(0, 8); for (let k = 0; k < 5; k++) { g.save(); g.translate(0, -3.5); g.rotate(-0.62 + k * 0.31); gBlade(g, 15, 2.3); g.restore(); } gGlove(g, 1); g.restore(); }
// The game's weapon icon function draws these two for the Gatling and the daggers.
{ const wi0 = wIcon; wIcon = function (g, k, cx, cy, S) { if (k !== 'gatling' && k !== 'daggers') return wi0(g, k, cx, cy, S); S = S || 2.6; g.save(); g.translate(cx, cy); g.imageSmoothingEnabled = false; try { if (k === 'gatling') gatIcon(g, S); else dagIcon(g, S); } catch (e) {} g.restore(); }; }
// the Gunsmith's daggers card sells smoke bombs (as many as you like; at most 10 go into a level)
{ const dg0 = drawGunsmith; drawGunsmith = function (g) { dg0(g); gsSmokeBtn(g); }; }
/** The "Buy smoke bombs" button on the Gunsmith's daggers card (when you own the daggers): price, and how many you have. */
function gsSmokeBtn(g) { if (MODE !== 'gunsmith' || !wOwned('daggers') || !(SAVE.weapons && SAVE.weapons.daggers || DBG.unlocked)) return; const list = ['six', 'shotgun', 'rifle', 'bow', 'daggers', 'gatling'], cw = 146, gap = 8, x0 = 480 - (list.length * cw + (list.length - 1) * gap) / 2, i = 4, x = x0 + i * (cw + gap), y = 110, h = 330, pr = Math.round(tune('smPrice')), n = SAVE.smoke == null ? tune('smStart') : SAVE.smoke;
  rr(g, x + 8, y + h - 92, cw - 16, 34, 10); g.fillStyle = '#f6ecd2'; g.fill(); sans(g, 'Owned ✓ · ' + n + ' bombs', x + cw / 2, y + h - 75, 11, '#3f7a3a', 'center', 800);
  button(g, x + 12, y + h - 54, cw - 24, 42, 'Bomb +1 · ' + money(pr), () => { if (bank() < pr) { GS.msg = { s: `You need ${money(pr - bank())} more for a smoke bomb.`, t: 0 }; SFX.empty(); return; } SAVE.bank = bank() - pr; SAVE.smoke = n + 1; persist(); GS.msg = { s: `Smoke bomb bought: ${n + 1} in your bank (10 go into a level).`, t: 0 }; tone(1200, 0.08, 'triangle', 0.15); }, { size: 13, fill: bank() >= pr ? '#f2c94c' : '#e7c9a0' }); }
// The Journal's weapon pages: the Gatling's and the daggers' text (how they work, with the tuned numbers filled in, worded for computer or touch).
{ const jt0 = jWText; jWText = function (k) { const tc = TOUCH, t = v => (+v).toFixed(1).replace(/\.0$/, '');
  if (k === 'gatling') return { name: 'Gatling gun', sub: 'Belts of ' + ammoBox('gatling') + ' · Gunsmith $' + tune('wPrice'), lines: [
    ['Ammo', `Feeds from your banked rounds (${tune('amStartG')} to start). Run dry and the Gunsmith sells you a belt on the spot, plus a shootout fee. Never reloads.`],
    ['Fire', `${tc ? 'Hold the FIRE button (its ring fills as she spins up)' : 'Hold the mouse button'}: ${t(tune('gtSpin'))} s to spin up, then ${t(tune('gtRate'))} rounds a second. Let go and it stops; the barrels spin down over ${t(tune('gtDown'))} s.`],
    ['Aim', `The rounds go to the brass ring, which chases your crosshair${tc ? ' (tap or drag to place it)' : ''}; its triangle points where you're aiming.`],
    ['Heat', `${t(tune('gtHeat'))} s of firing overheats it and it locks for ${t(tune('gtLock'))} s. Short of that it cools by itself.`],
    ['Use', `1 damage a round (bosses ${tune('gtBoss')}); no red-ring jolt. Outlaws shot past zero stay up, paying a little more, until the ring leaves them. ${tune('gtPerCombo')} hits in a row = a combo hit. No cover while firing. Berserk: the next hit can't hurt. Hold up to ${BERSERK_MAX}.`]] };
  if (k === 'daggers') return { name: 'Smoke & Daggers', sub: '5 daggers in each hand · Gunsmith $' + tune('wPrice'), lines: [
    ['Throw', `${tc ? 'Tap' : 'Click'} to throw a Spanish dagger, hands taking turns: it snaps to the head or body for 1 damage. Tougher outlaws are pinned: they can't move or hide, but still shoot.`],
    ['Retract', `${tc ? 'Tap Retract' : 'R or right-click'} pulls every dagger back, and every power-up on screen flies to you (in cover too). Pulled from an outlaw, a dagger can shake loose one more.`],
    ['Smoke', `${tc ? 'The smoke button' : 'D or the smoke button'}: ${t(tune('smFuse'))} s fuse, then ${t(tune('smFreeze'))} s of frozen time behind the smoke. ${tc ? 'Tap' : 'Click'} where the outlaws were (up to 10 markers); the daggers fly when time runs again.${deadEyeOn() ? ' Dead-eye works the same way.' : ''}`],
    ['Bombs', `${tune('smStart')} to start; buy more at the Gunsmith; up to ${tune('smMax')} per level. Smoke power-ups add one.`],
    ['Bosses', `Each dagger in a boss slows him ${tune('dgBossSlow')}%, up to ${tune('dgBossMax')}%.`]] };
  return jt0(k); }; }
// ...and their pages added to the Journal's weapons section.
{ const js0 = jWeaponSpreads; jWeaponSpreads = function (S) { js0(S); S.push({ p: [(g, P) => jWeapon(g, P.x + 24, P.y + 26, P.w - 48, 420, 'gatling'), (g, P) => jWeapon(g, P.x + 24, P.y + 26, P.w - 48, 420, 'daggers')] }); }; }

if (window.__TESTMODE) { Object.assign(window.__DGX, { throwSmoke, gatState, dagState }); Object.defineProperty(window.__DGX, 'SMOKE', { get: () => G && G.smoke, configurable: true }); }

/* ---------- The Gatling's touch scheme: drag to aim, hold FIRE to shoot (Dec 27) ----------
 * With tap-to-fire, your finger sits right on top of what you're shooting. With this scheme (the default; switch it
 * off under Debug › Overlay & lab), a finger on the scene only MOVES the aim: the crosshair jumps to it and follows
 * as you drag (absolute), so lifting the finger shows exactly where you're aiming. Holding the FIRE button fires.
 * Two fingers work together: one aims, the other holds FIRE. Only for the Gatling; every other weapon is unchanged.
 */
/**
 * The FIRE button: a round one in the bottom corner where Reload is for other guns (the Gatling never reloads), so your
 * thumb rests on it and nothing else is under it. It swaps sides in left-handed mode. (Until Jan 1, 2027 it sat bottom
 * middle, on top of the swap button: pressing FIRE swapped your weapon.) cx, cy, r = the circle; x, y, w, h = its touch area.
 */
const GT_FIRE = { r: 54, get cx() { return SAVE.settings && SAVE.settings.lefty ? 78 : 882; }, cy: 458, w: 168, h: 156, get x() { return this.cx < 480 ? 0 : 792; }, y: 384 };
// GTF = the scheme's state: ids = the fingers holding FIRE; ax, ay = where the aim finger last put the crosshair
// pad = the portrait pad's FIRE is held; full = seconds since the barrels reached full speed (for the button's flash)
const GTF = { ids: new Set(), ax: null, ay: null, pad: false, full: 9 };
// the debug switch (kept on this device; on unless it has been switched off)
DBG.gtBtn = (() => { try { return localStorage.getItem('dryGulch_gtBtn') !== '0'; } catch (e) { return true; } })();
/** Is the scheme in use right now? (Touch screen, switched on, and the Gatling is in your hands, in play or the Hotel.) */
function gtBtnOn() {
  if (!TOUCH || !DBG.gtBtn) return false;
  if (MODE === 'play') return !!(G && G.W && typeof curW === 'function' && curW() === 'gatling');
  if (MODE === 'hotel') return typeof HT !== 'undefined' && !!HT && !!HT.W && typeof htWeapon === 'function' && htWeapon() === 'gatling';
  return false;
}
const inGtFire = (x, y) => !gtOnPad() && x >= GT_FIRE.x && x <= GT_FIRE.x + GT_FIRE.w && y >= GT_FIRE.y && y <= GT_FIRE.y + GT_FIRE.h;
/** Is FIRE on the portrait button pad right now, instead of on the game? (The pad shows during stages and Hotel runs, phone held upright.) */
const gtOnPad = () => isPortrait() && MODE !== 'countdown' && padPlay();
/** FIRE goes down or comes up: starts or stops the barrels, with a click on the same frame. */
function gtHold(on) { if (!gtBtnOn()) return; const st = gtSt(); if (on && !st.held) { st.holdT = performance.now(); tone(st.hot ? 160 : 320, 0.05, 'square', 0.09, st.hot ? 120 : 520); } st.held = on; }
/** The Gatling's state, whichever mode you're in. */
const gtSt = () => MODE === 'play' ? G.W.gt : HT.W.gt;
// Fingers down: a finger on FIRE starts firing; any other finger (not on another button) moves the aim.
// This runs before the game's own touch handling (capture), so the aim is already in place when it looks.
cv.addEventListener('touchstart', e => {
  if (!gtBtnOn() || PAUSED || CTRL || SETT) return;
  for (const t of e.changedTouches) {
    const [x, y] = tPos(t);
    if (inGtFire(x, y)) { GTF.ids.add(t.identifier); gtHold(true); }
    else if (!touchBtns().some(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h)) { GTF.ax = x; GTF.ay = y; }
  }
}, { passive: false, capture: true });
// Dragging the aim finger moves the crosshair (the FIRE finger never moves the aim).
cv.addEventListener('touchmove', e => { if (!gtBtnOn()) return; for (const t of e.changedTouches) if (!GTF.ids.has(t.identifier)) { const [x, y] = tPos(t); GTF.ax = x; GTF.ay = y; } }, { passive: false });
// Lifting the FIRE finger stops firing, even while the aim finger stays down.
const gtUp = e => { let lifted = false; for (const t of e.changedTouches) if (GTF.ids.delete(t.identifier)) lifted = true; if (lifted && !GTF.ids.size) gtHold(false); };
cv.addEventListener('touchend', gtUp, { passive: false }); cv.addEventListener('touchcancel', gtUp, { passive: false });
// Every frame, the aim is wherever the aim finger put it (so a tap on FIRE never drags the crosshair onto the button).
PIPES.update.around('110_gatling_daggers#gtaim', 9160, function (_u, ...a) {
  if (gtBtnOn()) { if (GTF.ax == null) { GTF.ax = 480; GTF.ay = 270; const st = gtSt(); st.gx = 480; st.gy = 270; } /* the crosshair starts in the middle, where you'll see it */ mx = GTF.ax; my = GTF.ay;
    const st = gtSt(); GTF.full = st.w >= 1 ? GTF.full + a[0] : 0; if (st.held && GTF.full > 0 && GTF.full <= a[0] * 1.5 && !st.hot) tone(980, 0.06, 'triangle', 0.1, 1400); } else { GTF.ax = null; GTF.full = 0; }
  return _u.apply(this, a);
});
// A tap on the scene only aims: in play it must not fire...
PIPES.fireTouch.around('110_gatling_daggers#gtft', 9150, function (_ft, x, y, both) { if (gtBtnOn()) { if (G && G.range) rangeClick(x, y); /* the range's own buttons still work */ return; } return _ft(x, y, both); });
// ...and in the Hotel, which turns touches into clicks, the scene doesn't fire either (its buttons still work)
PIPES.onLeft.around('110_gatling_daggers#gtol', 9150, function (_l) {
  if (MODE === 'hotel' && gtBtnOn() && !PAUSED && HT && !HT.intro && !HT.over) { const [x, y] = [mx, my]; if (inGtFire(x, y)) return; if (!htTouchAt(x, y)) return; }
  return _l();
});
// The FIRE button counts as a touch button (so a press there is never taken as a shot or an aim)...
PIPES.touchBtns.around('110_gatling_daggers#gtfb', 9150, function (_tb) { const r = _tb(); if (!gtBtnOn()) return r; if (!gtOnPad()) r.unshift({ id: 'gtfire', x: GT_FIRE.x, y: GT_FIRE.y, w: GT_FIRE.w, h: GT_FIRE.h }); return r.filter(b => b.id !== 'rel'); });   // (no Reload: she never reloads, and FIRE has its corner)
PIPES.touchBtn.around('110_gatling_daggers#gtfbn', 9150, function (_tn, id, ident) { if (id === 'gtfire') return; /* already handled when the finger came down */ return _tn(id, ident); });
/**
 * What the FIRE button shows, for the button on the game and the one on the portrait pad.
 * The ring round it: orange, filling clockwise as the barrels spin up; the moment it's full it turns gold, flashes, and
 * bullets start. Let go and it runs back down with the barrels. Overheated, it's red and empties as she cools.
 * @returns {{k: number, col: string, label: string, sub: string}} k = how full the ring is (0–1)
 */
function gtFireLook() { const st = gtSt(), firing = st.held && st.w >= 1 && !st.hot;
  if (st.hot) return { k: st.heat, col: '#e0402e', label: 'HOT', sub: 'cooling', firing };
  return { k: st.w, col: st.w >= 1 ? '#f2c94c' : '#f08a2a', label: 'FIRE', sub: firing ? 'firing!' : st.held ? 'spinning up' : 'hold', firing }; }
/** Draws the round FIRE button with its ring (it sinks a little while held, and shakes with the gun). */
function gtFireDraw(g) { const b = GT_FIRE, L = gtFireLook(), on = gtSt().held, sh = L.firing ? Math.sin(performance.now() / 14) * 1.5 : 0, x = b.cx + sh, y = b.cy, r = b.r - (on ? 3 : 0), R2 = b.r + 9;
  g.save(); g.lineCap = 'butt';
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = on ? L.col : 'rgba(43,29,20,0.86)'; g.fill();
  g.beginPath(); g.arc(x, y, R2, 0, 7); g.lineWidth = 13; g.strokeStyle = '#2b1d14'; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#8a7458'; g.stroke();   // the empty ring
  if (L.k > 0.005) { g.beginPath(); g.arc(x, y, R2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, L.k)); g.lineWidth = 8; g.strokeStyle = L.col; g.stroke(); }
  if (GTF.full > 0 && GTF.full < 0.25 && !gtSt().hot) { const k = GTF.full / 0.25; g.globalAlpha = 1 - k; g.beginPath(); g.arc(x, y, R2 + k * 22, 0, 7); g.lineWidth = 6 * (1 - k) + 1; g.strokeStyle = '#fff1b0'; g.stroke(); g.globalAlpha = 1; }   // the flash as the first bullet goes
  sans(g, L.label, x, y - 6, 25, on ? '#2b1d14' : '#fff8ec', 'center', 800); sans(g, L.sub, x, y + 17, 12, on ? '#2b1d14' : '#e8d8b0', 'center', 800); g.restore(); }
// Drawn on top of everything while the scheme is on. Held upright, the pad's Reload button becomes FIRE instead.
PIPES.render.after('110_gatling_daggers#gtfdraw', 9150, function () {
  if (!gtBtnOn() || PAUSED || CTRL || SETT || (MODE === 'hotel' && (HT.intro || HT.over))) return; if (!gtOnPad()) gtFireDraw(ctx);
  else if (PAD) { const L = gtFireLook(), el = PAD.b('rel'), h = L.label + '<small>' + L.sub + '</small>'; if (el._h !== h) { el.innerHTML = h; el._h = h; }
    const fill = gtSt().held ? '#f2dca0' : '#fff8ec'; el.style.border = '7px solid transparent'; el.style.background = `linear-gradient(${fill},${fill}) padding-box, conic-gradient(${L.col} ${Math.round(L.k * 100)}%, #7a4b22 0) border-box`; el._gt = true; } });
// The debug switch, under Debug › Overlay & lab (saved on this device on its own key, so the other debug switches are untouched).
PIPES.drawDebug.around('110_gatling_daggers#gtdbg', 9150, function (_dd, g) {
  _dd(g); if (DBG.page !== 'ovl') return;
  button(g, 355, 330, 250, 44, 'Gatling touch: ' + (DBG.gtBtn ? 'FIRE button' : 'Tap to fire'), () => { DBG.gtBtn = !DBG.gtBtn; try { localStorage.setItem('dryGulch_gtBtn', DBG.gtBtn ? '1' : '0'); } catch (e) {} }, { fill: DBG.gtBtn ? '#9fd0e8' : '#fff8ec', size: 15 });
});
// test hooks (only when the automated tests run): the Gatling touch scheme and the smoke bomb
if (window.__TESTMODE) Object.assign(window.__DGX, { gtBtnOn, GTF, GT_FIRE, throwSmoke, touchBtns: () => touchBtns(), applyPickup: (...q) => applyPickup(...q), hurt: (...q) => hurt(...q), touchBtn: (...q) => touchBtn(...q), BERSERK_HUD, smokeShadows });

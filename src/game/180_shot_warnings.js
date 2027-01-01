/* ==========================================================================================================
   SHOT WARNINGS (Dec 30) — every outlaw and boss, in every mode, warns you just before he fires:
     · his ring FLASHES red for the last moment (tuner "Warning starts (s before the shot)", 0.5 s);
     · a GLINT runs along his gun barrel;
     · if you're out of cover: the screen EDGE on his side pulses red, the cover button flashes (on touch screens)
       and a hammer-cock CLICK plays once;
     · duck in time and his shot whizzes past you: "Close one!";
     · when a shot hits you, a small red TICK at the screen edge shows which side it came from.
   One shared object (SHOT_WARN) collects this frame's warnings from every ring that's drawn; the WarnEdgeWidget
   reads them when it draws the HUD. Nothing here changes when anyone fires, only how it's shown.
   ========================================================================================================== */

/** The warning tuners (Debug › Tuning › "Shot warnings"). Row: [key, label, min, max, step, default, mult, unit]. */
const SW_TROWS = [
  ['swLead', 'Warning starts (s before the shot)', 0.1, 1.5, 0.05, 0.5, 0, 'v'],
  ['swEdge', 'Edge pulse strength', 0, 1, 0.05, 0.8, 0, 'v'],
  ['swClose', '"Close one!" if you ducked within (s)', 0, 1.5, 0.05, 0.6, 0, 'v'],
  ['swTick', 'Hit-side tick lasts (s)', 0, 2, 0.05, 0.9, 0, 'v'],
  ['swClick', 'Hammer click volume', 0, 1, 0.05, 0.5, 0, 'v'],
  ['swHeat', 'Ring highlight strength (0 = off)', 0, 1, 0.05, 1, 0, 'v'],
  ['swHeatAt', 'Ring highlight starts (share of his countdown gone)', 0, 0.9, 0.05, 0.25, 0, 'v']];
// register them like every other tuner, in their own section at the end of the list
(function () {
  const sec = { id: 'shotwarn', n: 'Shot warnings', keys: [] };
  for (const r of SW_TROWS) { TROWS.push(r); TDEF[r[0]] = r[5]; TUNE[r[0]] = r[5]; TUDEF[r[0]] = r[5]; sec.keys.push(r[0]); }
  TSECT.push(sec);
  // re-read any saved values for these keys (the saved tuners were loaded before this module existed)
  try { const t = JSON.parse(localStorage.getItem('dryGulch_tune') || 'null'); if (t) for (const r of SW_TROWS) if (r[0] in t) TUNE[r[0]] = t[r[0]]; } catch (e) {}
})();

/**
 * SHOT_WARN — the shared warning state.
 *   now    the warnings seen THIS frame: [{x, left}] (x = the shooter's screen x, left = seconds before he fires).
 *          Filled while the rings draw, read by the HUD widget straight after, then cleared.
 *   seen     each shooter's seconds-left from the last frame he was in his warning (a WeakMap). When his countdown
 *          jumps back up, it's a new shot, so he clicks again.
 *   duckAt   game time you last went from exposed to covered (for "Close one!").
 *   wasOut   were you exposed last frame (to spot that moment).
 *   tick     the last hit's side: {x, t} (t counts down to 0).
 */
const SHOT_WARN = {
  now: [], seen: new WeakMap(), duckAt: -9, wasOut: false, tick: null,
  /** Is this frame's countdown inside the warning? left = seconds before the shot. */
  inWarn(left) { return left > 0 && left <= tune('swLead') && !(G && G.smoke && G.smoke.ph === 'freeze'); },   // no warnings while the smoke has time frozen
  /** Note a shooter in his warning, and click once per shot (while you're exposed). */
  note(who, x, left) {
    this.now.push({ x, left });
    const last = this.seen.get(who); this.seen.set(who, left);
    if (last == null || left > last + 0.1) { if (playerExposed()) swClick(); }   // first frame of this shot's warning
  },
  /** The red flash drawn over a ring: a thick red rim that blinks 8 times a second and grows as the shot nears. */
  drawFlash(g, x, y, r, left) {
    const on = Math.floor(performance.now() / 62) % 2 === 0; if (!on) return;
    const k = 1 - left / tune('swLead');                         // 0 at the start of the warning, 1 at the shot
    g.save(); g.lineWidth = 5; g.strokeStyle = '#ff2a1a'; g.globalAlpha = 0.95;
    g.beginPath(); g.arc(x, y, r + 1 + k * 3, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 0.35; g.fillStyle = '#ff2a1a'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.restore();
  },
  /** The glint: a white four-point sparkle that slides along the barrel (from the grip towards the muzzle) and twinkles. */
  drawGlint(g, x, y, dir, s, left) {
    const k = 1 - left / tune('swLead'), gx = x - dir * 3 * s * (1 - k), sz = (4 + 4 * Math.abs(Math.sin(k * Math.PI * 3))) * Math.max(0.8, s / 4);
    g.save(); g.translate(gx, y); g.fillStyle = '#ffffff'; g.shadowColor = '#fff2b0'; g.shadowBlur = 8;
    g.beginPath(); g.moveTo(0, -sz * 2); g.lineTo(sz * 0.35, -sz * 0.35); g.lineTo(sz * 2, 0); g.lineTo(sz * 0.35, sz * 0.35);
    g.lineTo(0, sz * 2); g.lineTo(-sz * 0.35, sz * 0.35); g.lineTo(-sz * 2, 0); g.lineTo(-sz * 0.35, -sz * 0.35); g.closePath(); g.fill(); g.restore();
  }
};

/** The hammer-cock click: two quick metal ticks (the hammer going back, then catching). */
function swClick() { const v = tune('swClick'); if (!(v > 0)) return; noise(0.025, 3200, 0.22 * v); setTimeout(() => noise(0.02, 2400, 0.3 * v), 70); }
/** The whiz of a shot passing close by: a falling whistle. */
function swWhiz() { tone(1900, 0.22, 'sine', 0.06, 500); noise(0.12, 1800, 0.05); }

/* ---- the heat highlight on every outlaw's and boss's ring (Jan 1, 2027): High Noon's, without its notches ---- */
/**
 * Draws a countdown ring with the highlight round it. base = draws the ring itself; left / whole = seconds to his shot and
 * his full countdown. Heat rises as the ring empties, and a quick outlaw's rises sooner, so it also says who's fastest.
 * Chevrons (1, 2, 3) ride the end of the arc the way it's shrinking, and each time one is added the ring pops.
 */
const RING_MEM = new WeakMap();   // each shooter's last chevron count, and his pop (1 -> 0)
function heatRing(g, who, x, y, r, left, whole, base) {
  const str = tune('swHeat'); if (!(str > 0) || !(whole > 0) || !(left > 0)) { base(); return; }
  const gone = 1 - left / whole, from = tune('swHeatAt'), h = clamp((gone - from) / Math.max(0.05, 1 - from), 0, 1) * clamp(1.25 - whole / 12, 0.7, 1.15), heat = clamp(h, 0, 1) * str;
  const n = heat > 0.72 ? 3 : heat > 0.42 ? 2 : heat > 0.14 ? 1 : 0, t = performance.now() / 1000, M = RING_MEM.get(who) || { n: 0, at: -9 };
  if (n > M.n) M.at = t; M.n = n; RING_MEM.set(who, M); const pop = clamp(1 - (t - M.at) * 3, 0, 1), k = RING_HEAT.pulse(heat, t, pop);
  g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y);
  RING_HEAT.glow(g, x, y, r + 5, heat, SHOT_WARN.inWarn(left)); base();
  RING_HEAT.chevrons(g, x, y, r, 9, -Math.PI / 2 + Math.PI * 2 * clamp(left / whole, 0, 1), n, '#8a2414', true);
  RING_HEAT.pop(g, x, y, r + 3, pop); g.restore();
}
// outlaws: the same spot and size as drawEnemyRing uses. Nothing extra while he's held, stunned or still appearing
PIPES.drawEnemyRing.around('180_ring_heat', 8900, function (next, g, e) {
  if (e.state !== 'active' || e.dead || e.stun > 0 || e.held || !(e.tmax > 0)) { RING_MEM.delete(e); return next(g, e); }
  let y = eTop(e) - 14 - (e.hatOn ? 4.5 * e.s : 0); if (e.clip && e.clip.y - 14 >= 24) y = Math.min(y, e.clip.y - 14); y = Math.max(24, y);
  heatRing(g, e, e.x, y, 9 + e.s * 0.8, e.timer, e.tmax, () => next(g, e));
});
// bosses: only on his own shot timer (not on reply counters or revenge meters)
{ const plainRing = bossRing; bossRing = function (g, b, frac, num, x, y, grey) {
    if (grey || !(b.st > 0) || b.revMax || !(frac > 0)) return plainRing(g, b, frac, num, x, y, grey);
    heatRing(g, b, x != null ? x : b.x, y != null ? y : b.footY - 18 * b.s + b.dy - 18, 13, b.st, b.st / frac, () => plainRing(g, b, frac, num, x, y, grey)); }; }

/* ---- outlaws: after his usual ring, flash it and glint his gun when he's about to fire ---- */
PIPES.drawEnemyRing.around('180_shot_warn', 9000, function (next, g, e) {
  next(g, e);
  if (e.state !== 'active' || e.dead || e.stun > 0 || e.bottle || !(e.tmax > 0)) return;
  const left = e.timer; if (!SHOT_WARN.inWarn(left)) return;
  // the ring sits where drawEnemyRing put it (the same sum as there)
  let y = eTop(e) - 14 - (e.hatOn ? 4.5 * e.s : 0); if (e.clip && e.clip.y - 14 >= 24) y = Math.min(y, e.clip.y - 14); y = Math.max(24, y);
  SHOT_WARN.drawFlash(g, e.x, y, 9 + e.s * 0.8, left);
  // the gun is where his muzzle flash appears (enemyFire's flash point)
  if (!e.prone) SHOT_WARN.drawGlint(g, e.x + (e.dir > 0 ? 6 : -6) * e.s, eTop(e) + 10.5 * e.s, e.dir > 0 ? 1 : -1, e.s, left);
  SHOT_WARN.note(e, e.x, left);
});

/* ---- bosses: bossRing draws every boss's countdown; his seconds left are b.st while that ring is his shot timer ----
   (bossRing is a plain function, so it's wrapped by reassigning it; every boss calls it by name.) */
{ const baseRing = bossRing;
  bossRing = function (g, b, frac, num, x, y, grey) {
    baseRing(g, b, frac, num, x, y, grey);
    if (grey || !(b.st > 0) || num > 1 || b.revMax) return;      // only his own shot timer, in its last second
    const left = b.st; if (!SHOT_WARN.inWarn(left)) return;
    const rx = x != null ? x : b.x, ry = y != null ? y : b.footY - 18 * b.s + b.dy - 18;
    SHOT_WARN.drawFlash(g, rx, ry, 13, left);
    SHOT_WARN.drawGlint(g, b.x + (b.flip ? -7 : 7) * b.s, b.footY - 8 * b.s + b.dy, b.flip ? -1 : 1, b.s, left);
    SHOT_WARN.note(b, b.x, left);
  };
}

/* ---- "Close one!" and the hit tick: watch every shot ---- */
/** Called when a shooter at screen-x fires: either you're hit (remember the side) or you ducked in time. */
function swShot(x) {
  if (playerExposed()) { SHOT_WARN.tick = { x, t: tune('swTick') }; return; }
  if (G.t - SHOT_WARN.duckAt <= tune('swClose')) { pop(T('Close one!'), 480, 330, '#f2c94c', 26); swWhiz(); SHOT_WARN.duckAt = -9; }
}
PIPES.enemyFire.around('180_shot_warn', 9000, function (next, e) { if (!e.bottle) swShot(e.x); return next(e); });
{ const baseShoot = bossShoot; bossShoot = function (b, dmg, force) { if (!force) swShot(b.x); else SHOT_WARN.tick = { x: b.x, t: tune('swTick') }; return baseShoot(b, dmg, force); }; }

/* ---- each frame: spot the moment you duck, and run down the hit tick ---- */
PIPES.update.after('180_shot_warn', 9000, function (dt) {
  if (MODE !== 'play' || !G) return;
  const out = playerExposed(); if (SHOT_WARN.wasOut && !out) SHOT_WARN.duckAt = G.t; SHOT_WARN.wasOut = out;
  if (SHOT_WARN.tick) { SHOT_WARN.tick.t -= dt || 1 / 60; if (SHOT_WARN.tick.t <= 0) SHOT_WARN.tick = null; }
});

/**
 * WarnEdgeWidget — the HUD part: drawn with the rest of the HUD, after the rings.
 *   edge pulse   red glow on the left and/or right edge, for shooters in their warning on that side, only while
 *                you're exposed (in cover you're already safe). It gets stronger as the shot nears.
 *   cover button a pulsing red outline round the touch screen's Hide button, same condition.
 *   hit tick     a red chevron at the edge the last hit came from, fading out.
 * Then it clears this frame's list.
 */
class WarnEdgeWidget extends HudWidget {
  constructor() { super('shotWarn'); }
  draw(g) {
    const W_ = 960, H_ = 540, list = SHOT_WARN.now; SHOT_WARN.now = [];
    if (list.length && playerExposed() && G.phase !== 'done') {
      const pulse = 0.6 + 0.4 * Math.sin(performance.now() / 70);
      for (const side of [-1, 1]) {
        const mine = list.filter(w => (w.x < W_ / 2 ? -1 : 1) === side); if (!mine.length) continue;
        const k = Math.max(...mine.map(w => 1 - w.left / tune('swLead'))), a = tune('swEdge') * (0.35 + 0.65 * k) * pulse;
        const x0 = side < 0 ? 0 : W_ - 150, gr = g.createLinearGradient(side < 0 ? 0 : W_, 0, side < 0 ? 150 : W_ - 150, 0);
        gr.addColorStop(0, `rgba(200,0,10,${a})`); gr.addColorStop(1, 'rgba(200,0,10,0)'); g.fillStyle = gr; g.fillRect(x0, 0, 150, H_);
        // a thin solid band right at the edge, so it shows even against the orange sky
        g.fillStyle = `rgba(220,10,10,${Math.min(1, a * 1.4)})`; g.fillRect(side < 0 ? 0 : W_ - 7, 0, 7, H_);
      }
      if (TOUCH) { const b = touchBtns().find(q => q.id === 'act'); if (b && !G.chase) { g.save(); g.lineWidth = 5; g.strokeStyle = `rgba(255,40,26,${0.5 + 0.5 * pulse})`; rr(g, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 26); g.stroke(); g.restore(); } }
    }
    const tk = SHOT_WARN.tick;
    if (tk) { const a = Math.min(1, tk.t / Math.max(0.01, tune('swTick')) * 1.5), left = tk.x < W_ / 2, x = left ? 18 : W_ - 18, y = H_ / 2;
      g.save(); g.globalAlpha = a; g.fillStyle = '#e0342a'; g.strokeStyle = '#3a1410'; g.lineWidth = 2;
      for (const dy of [-30, 0, 30]) { g.beginPath(); g.moveTo(x, y + dy - 14); g.lineTo(x + (left ? 14 : -14), y + dy); g.lineTo(x, y + dy + 14); g.closePath(); g.fill(); g.stroke(); }
      g.restore(); }
  }
}
GAME_HUD.add(new WarnEdgeWidget());
HOTEL_HUD.add(new WarnEdgeWidget());

if (window.__TESTMODE) Object.assign(window.__DGX, { SHOT_WARN, swShot });

if (window.__TESTMODE) Object.assign(window.__DGX, { RING_MEM, heatRing });

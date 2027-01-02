/* ==========================================================================================================
   EARLY PRESS (approved Jan 1, 2027) — the game remembers a shot you press a moment too soon.
     · Pressed just before a reload, the rifle's bolt or the shotgun's kick finishes: it fires the moment the gun is ready.
     · Pressed while swapping weapons: it fires as soon as the new gun is up.
     · The press shows straight away: a soft click, and four gold brackets that snap in round your aim as the
       shot goes (Shawn's pick, option C, Jan 1).
     · Pressed far too early: a dull tick, so you still know the game heard you.
   Ducking, swapping, or pressing again replaces or drops a remembered shot; only ONE is ever kept, so the guns never
   run on by themselves. It works in the Campaign Trail, the range, the lessons and the Hotel,
   and in High Noon while your guns are still coming up (noonEarly in 175).

   A reusable pile: the EarlyPress class knows nothing about guns. The adapters below tell it what "ready" means here.
   Not included: the bow (you hold to draw it), the Gatling (you hold the trigger) and the daggers (their own timing).
   ========================================================================================================== */

/**
 * EarlyPress — remembers one early press and carries it out when it can.
 *   kept   the remembered press, or null: { readyIn, still, go, age, wait }
 *            readyIn()  seconds until it can happen (0 = now, Infinity = never)
 *            still()    does it still make sense? (false = forget it)
 *            go()       do it
 *            age / wait seconds since the press / how long it expected to wait (for the brackets)
 */
class EarlyPress {
  constructor() { this.kept = null; }
  /**
   * Offers a press. Returns true if it's too early and was dealt with (kept, or too far off and ticked), false if the
   * press can go ahead right now. @param {object} p readyIn, still, go @param {number} window seconds early that still count
   */
  offer(p, window, onKeep, onTooEarly) {
    const left = p.readyIn();
    if (!(left > 0)) { this.kept = null; return false; }
    if (left > window) { onTooEarly(); return true; }
    this.kept = Object.assign({ age: 0, wait: left }, p); onKeep(); return true;
  }
  /** Every frame (dt in seconds): forgets a press that no longer makes sense (or is over 1.5 s old), and carries out one whose time has come. */
  update(dt) {
    const k = this.kept; if (!k) return; k.age += dt;
    if (!k.still() || k.age > 1.5) { this.kept = null; return; }
    if (!(k.readyIn() > 0)) { this.kept = null; k.go(); }
  }
  /** 0 to 1: how close the remembered press is to happening (for the brackets). */
  get progress() { const k = this.kept; return k ? Math.max(0, Math.min(1, 1 - k.readyIn() / Math.max(0.01, k.wait))) : 0; }
}

/** The game's one remembered press. */
const EARLY = new EarlyPress();
/** How early still counts, in seconds (Debug › Game feel › Input buffering). Swapping always counts, however early. */
const earlyWindow = () => fV('earlyMs') / 1000;
/** The same-frame answers to a press: kept = a soft bright click; too early = a dull tick. */
const earlyKept = () => tone(1250, 0.03, 'triangle', 0.09), earlyNo = () => tone(190, 0.035, 'square', 0.04);

/** Seconds until long gun wp can fire: its own wait (reload, bolt, kick) or the swap, whichever is longer. W = the weapon set, ctx = the mode's context. */
function longReadyIn(wp, ctx, W) { return Math.max(W.swap, wp.readyIn(ctx, W[wp.stateKey])); }
/** Does weapon set W still have the same weapon in hand as when you pressed (slot), and can you still shoot? */
const earlySame = (getW, W, slot, can) => () => getW() === W && (!W || W.cur === slot) && can();
/** Seconds until one of these six-shooters has a round in, or 0 if one does now. Guns that aren't reloading never will (Infinity). */
function sixReadyIn(ctx, guns) { return Math.min(...guns.map(q => q.jam ? Infinity : q.mag.length ? 0 : q.reloading ? Math.max(0.001, SIX.perRound(ctx, q) - q.rt) : Infinity)); }

// ---- the Campaign Trail, the range and the lessons ----
// Long guns (the shotgun and the rifle have readyIn; the others keep their own timing).
PIPES.wFire.around('190_early_press#long', 19001, function (next) {
  const W = G && G.W, wp = W && WEAPONS.find(curW());
  if (!fOn('buffer') || MODE !== 'play' || !wp || !wp.readyIn || !canShoot() || G.bottled) return next();
  const ask = { readyIn: () => longReadyIn(wp, SHOOTER_CTX, W), still: earlySame(() => G && G.W, W, W.cur, () => MODE === 'play' && G.phase !== 'done' && canShoot()), go: () => wFire() };
  if (ask.readyIn() === Infinity) return next();                       // out of rounds: the gun says so itself
  if (!EARLY.offer(ask, W.swap > 0 ? Math.max(W.swap, earlyWindow()) : earlyWindow(), earlyKept, earlyNo)) return next();
});
// Six-shooters: only when every gun you fired is empty and a round is on its way in. (With a round in, you can already fire mid-reload.)
PIPES.fireGuns.around('190_early_press#six', 19002, function (next, guns) {
  if (!fOn('buffer') || MODE !== 'play' || !canShoot() || G.bottled || guns.some(q => q.jam || q.mag.length) || !guns.some(q => q.reloading)) return next(guns);
  const g0 = G, W = G.W, both = TOUCH ? [G.L, G.R] : guns;             // touch takes the guns in turn, so whichever loads first will do
  const ask = { readyIn: () => sixReadyIn(SIX_CTX, both), still: earlySame(() => G && G.W, W, W && W.cur, () => G === g0 && MODE === 'play' && G.phase !== 'done' && canShoot()),
    go: () => { const q = both.filter(x => x.mag.length && !x.jam); fireGuns(TOUCH ? q.slice(0, 1) : q); } };
  if (!EARLY.offer(ask, earlyWindow(), earlyKept, earlyNo)) return next(guns);
});

// ---- the Hotel ----
/** The same rules for the Hotel's guns. Called at the top of a shot; true = too early, so the shot was kept (or ticked). */
function htEarly(both) {
  const H = HT, W = H.W; if (!fOn('buffer') || !HOTEL_CTX.canShoot()) return false;
  const can = () => MODE === 'hotel' && HT === H && !H.over && HOTEL_CTX.canShoot(), slot = W && W.cur, go = () => htShoot(both);
  if (htLong()) {
    const wp = WEAPONS.get(htWeapon()); if (!wp.readyIn) return false;
    const readyIn = () => withHost(() => longReadyIn(wp, HOTEL_CTX, W)); if (readyIn() === Infinity) return false;
    return EARLY.offer({ readyIn, go, still: earlySame(() => HT && HT.W, W, slot, can) }, W.swap > 0 ? Math.max(W.swap, earlyWindow()) : earlyWindow(), earlyKept, earlyNo);
  }
  const guns = [H.gL, H.gR]; if (guns.some(q => q.jam || q.mag.length) || !guns.some(q => q.reloading)) return false;
  return EARLY.offer({ readyIn: () => sixReadyIn(HT_SIX, guns), go, still: earlySame(() => HT && HT.W, W, slot, can) }, earlyWindow(), earlyKept, earlyNo);
}

// Each frame, after everything else has moved: carry out a remembered press.
PIPES.update.after('190_early_press#tick', 19003, function (rdt) { if (!PAUSED) EARLY.update(rdt || 1 / 60); });
// The brackets: four corners that start wide and snap in on the crosshair, faster and faster, landing as the gun fires.
PIPES.render.after('190_early_press#brackets', 19004, function () {
  if (!EARLY.kept || PAUSED || (MODE !== 'play' && MODE !== 'hotel' && MODE !== 'noon')) return;
  const f = EARLY.progress, d = 20 + 22 * (1 - f * f), leg = 9, g = ctx;   // d = how far out the corners are, leg = the length of each arm
  g.save(); g.lineCap = 'round';
  for (const [c, w] of [['rgba(43,29,20,0.7)', 7], ['#f2c94c', 3.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(mx + sx * d, my + sy * (d - leg)); g.lineTo(mx + sx * d, my + sy * d); g.lineTo(mx + sx * (d - leg), my + sy * d); } g.stroke(); }
  g.restore();
});

/* ------------------------------------------------ swap feedback ------------------------------------------------ */
/**
 * SWAP_POP — the swap button's squash and stretch. t0 = when you last swapped (ms).
 * It squashes flat on the very frame you press, springs tall, then settles; and flashes gold for a moment.
 */
const SWAP_POP = { t0: -1e9 };
/** Call when a swap starts: the button pops and a low thump joins the click. */
function swapPopStart() { SWAP_POP.t0 = performance.now(); tone(150, 0.07, 'sine', 0.22, 70); vib(8); }
/** The button's shape now: sx / sy = how wide and tall (1 = normal), glow = 0 to 1 gold. A spring that dies out in about a third of a second. */
function swapPop() { const t = (performance.now() - SWAP_POP.t0) / 1000; if (!(t >= 0) || t > 0.36) return { sx: 1, sy: 1, glow: 0 };
  const k = Math.exp(-t * 11) * Math.cos(t * 26); return { sx: 1 + 0.16 * k, sy: 1 - 0.24 * k, glow: Math.max(0, 1 - t / 0.22) }; }

if (window.__TESTMODE) window.__PAD = { layout: () => padLayout(), tick: () => padTick() };
if (window.__TESTMODE) Object.assign(window.__DGX, { htSwitch: () => htSwitch(), PAUSED_: () => PAUSED, WOOD_SND, bMadDog, bossDefeated, EARLY, swapPop, htEarly, wReload, reloadBoth: () => reloadBoth() });

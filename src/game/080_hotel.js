/* ---------- Hotel Highscore on the shared systems (engine rebuild, stage 5) ----------
   The Hotel keeps its own rules (rooms, curtains, Hampton's swaps, its six-shooters) and
   now takes these from the shared kit, as its recipe in 060_modes.js lists:
   - the player entity (health, cover, money, Dead-eye, power-up stacks) through its own field map
   - Dead-eye with the campaign's rules: hold Space, S pops out with it, tap the bar on touch; time runs at 0.35
   - power-ups through applyPowerUp, with the Hotel's own amounts where it had them (+1 heart, +10 s); golden rounds as in the campaign
   - the shotgun, rifle and bow, picked before the run, through a Hotel ShooterContext
   The campaign's weapon code reads the stage object G; while it works for the Hotel it is handed HOTEL_HOST, a stand-in
   whose fields point at the Hotel's state (withHost).

   Names used throughout: HT = the Hotel's state for the current run (made in src/legacy/055, null when not playing).
   G = the campaign's stage object. mx, my = where the mouse (or finger) is aiming. */

// ---- the Hotel's player entity ----
// Each entry links a field of the Hotel's state (HT) to a field of a component on the Hotel's player entity:
// [field name on HT, component class, field name on the component]. HT.invT is the invincibility timer (seconds left).
// (How the linking works: shooter/systems/PlayerBinding.js.)
const HOTEL_FIELDS = [['hp', Health, 'current'], ['maxHp', Health, 'max'], ['invT', Invulnerable, 'time'], ['cover', Cover, 'amount'], ['coverTgt', Cover, 'target'], ['score', Wallet, 'score'],
  ['deadeye', DeadEye, 'meter'], ['deRun', DeadEye, 'runTime'], ['stars', PowerUpStacks, 'stars'], ['clocks', PowerUpStacks, 'clocks']];
/** The Hotel's player entity and its link to HT. */
const HOTEL_PLAYER = new PlayerBinding(ENGINE.world, HOTEL_FIELDS);
/** The campaign's invincibility countdown (an InvulnerabilitySystem), used here for the Hotel's player alone. */
const HOTEL_INVULN = new InvulnerabilitySystem();

// ---- the stand-in stage object for the campaign weapon code ----
/**
 * HOTEL_HOST — a stand-in for the campaign's stage object G.
 *
 * Why it exists, in simple terms: lots of shared code (weapons, damage, combo, the HUD widgets) was written for the
 * campaign and reads and writes G directly: G.hp, G.coverT, G.combo... Rather than rewrite all of it, while that code
 * runs for the Hotel we temporarily point G at this object (see withHost below). Every field the shared code uses
 * either holds a harmless default (empty lists for things the Hotel doesn't have: tracers, civilians, crows...) or is
 * a getter/setter that reads and writes the matching field on HT. So the shared code thinks it's working on a
 * campaign stage, and the Hotel's own state is what actually changes.
 */
const HOTEL_HOST = { phase: 'play', fx: [], tracers: [], civs: [], enemies: [], crows: [], proj: [], pickups: [], shots: 0, hits: 0, hint: '', hintT: 0, range: null, boss: null, chase: null, forceOut: false,
  // W = the weapon set; t = seconds into the run; clocks = clock power-ups collected.
  get W() { return HT && HT.W; }, get t() { return HT ? HT.t : 0; }, get clocks() { return HT ? HT.clocks : 0; },
  // Cover. Shared code may try to set coverT directly; the Hotel moves cover itself, so that's ignored (empty setter).
  get coverT() { return HT ? HT.cover : 1; }, set coverT(v) {}, get coverTarget() { return HT ? HT.coverTgt : 1; }, set coverTarget(v) { if (HT) HT.coverTgt = v; },
  get time() { return HT ? HT.time : 0; }, set time(v) { if (HT) HT.time = v; },
  // shared rules that read and write the stage object: damage (hurt), the combo, the RELOAD / DUCK FOR COVER warnings, hints
  // isHost: tells the shared damage code a mode's stand-in is allowed (normally it only runs in the campaign).
  // st.cover: the cover type ('hotel', not 'horse', so DUCK FOR COVER works). stat: no stats tracking here.
  // onDown: what happens when your hearts run out (the run ends: "Evicted!").
  isHost: true, st: { cover: 'hotel' }, stat: null, onDown: () => htEnd(false, 'Evicted!'),
  playerBinding: HOTEL_PLAYER, // the Hotel's player entity, so the shared damage code gives it invincibility after a hit (078)
  // phase: 'done' once the run is over (stops the timer and prompts), otherwise 'play'. Shared code can't change it.
  get phase() { return HT && HT.over ? 'done' : 'play'; }, set phase(v) {},
  // L / R: the two six-shooters (the campaign calls them G.L and G.R). slow: Dead-eye running.
  get L() { return HT && HT.gL; }, get R() { return HT && HT.gR; }, get slow() { return !!(HT && HT.slow); } };
// these fields live on the Hotel's state, so a new run starts them fresh
// (Each listed field becomes a getter/setter on HOTEL_HOST that reads/writes HT's field of the same name. Because the
// real values live on HT, and every run makes a new HT, nothing from the last run carries over.)
for (const k of ['hp', 'maxHp', 'invT', 'score', 'hurtT', 'shake', 'pops', 'combo', 'comboPop', 'comboBreak', 'comboHitPop', 'cbk', 'flashR', 'flashD', 'hurtLog', 'dmg', 'dmgAcc', 'hint', 'hintT'])
  Object.defineProperty(HOTEL_HOST, k, { get() { return HT ? HT[k] : undefined; }, set(v) { if (HT) HT[k] = v; }, enumerable: true });
/**
 * Runs fn with G pointing at HOTEL_HOST, then puts G back, even if fn crashes (that's what `finally` guarantees).
 * Returns whatever fn returns. Use it around any shared campaign code called from the Hotel.
 */
function withHost(fn) { const G0 = G; G = HOTEL_HOST; try { return fn(); } finally { G = G0; } }

// ---- the six-shooters: the campaign's SixShooters system with the Hotel's two guns ----
// Each gun is the campaign's gun object { mag, reloading, rt, clearing, jam, flash, empty }. HT.L and HT.R still read and set
// the round counts, so older code (and the tests) keep working.
/**
 * Gives a new run its two guns (gL = left, gR = right), each loaded with six silver rounds, and adds HT.L / HT.R:
 * reading them gives the round count; setting a number refills the cylinder with that many silver rounds (kept 0–6;
 * "| 0" drops any fraction). They're the older way of talking about the Hotel's ammo.
 */
function htSixGuns(H_) { const gun = () => ({ mag: Array(6).fill('silver'), reloading: false, rt: 0, clearing: false, jam: false, flash: 0, empty: 0 }); H_.gL = gun(); H_.gR = gun();
  for (const [k, q] of [['L', 'gL'], ['R', 'gR']]) Object.defineProperty(H_, k, { get() { return this[q].mag.length; }, set(v) { this[q].mag = Array(Math.max(0, Math.min(6, v | 0))).fill('silver'); }, enumerable: true, configurable: true }); }
/**
 * HT_SIX — the six-shooters' context for the Hotel: the campaign's (SIX_CTX) with the Hotel's differences: no
 * tracers or stats, no modifiers, a simpler jam clear, the Hotel's pop text and hint banner, and clock power-ups.
 */
const HT_SIX = Object.assign(Object.create(SIX_CTX), {
  onRound: () => {}, stat: () => {}, unjam: gun => { if (!gun.jam) return false; gun.jam = false; gun.clearing = false; gun.reloading = false; gun.rt = 0; return true; },
  modifier: () => false, reloadPowerUps: () => (HT && HT.clocks) || 0, isLeft: gun => !!HT && gun === HT.gL,
  pop: (t, x, y, c) => htPopXY(t, x, y, c), empty: () => SFX.empty(), hint: t => htHint(t), flashReload: () => { HT.flashR = 1.4; } });
/** The weapon in your hands: its code name ('six', 'shotgun'...). W.slots = the two weapons carried, W.cur = which is out. */
function htWeapon() { const W = HT && HT.W; return W ? W.slots[W.cur] : 'six'; }
/** True when a long gun (not the six-shooters) is out and the mode uses weapons. */
function htLong() { return GAME_MODES.uses('weapons') && htWeapon() !== 'six'; }

/**
 * HOTEL_CTX — how the shared long guns aim, hit, sound and draw in the Hotel (the campaign's SHOOTER_CTX with the
 * Hotel's answers). You can shoot when less than 30% into cover. The shotgun's blast and the rifle's pierce use the
 * Hotel's hit code (the rifle hits one target here: the hotel has no lines of outlaws to go through). shotFx also feeds
 * the combo. `later` only runs its delayed action if you're still in the Hotel, and with the stand-in in place.
 */
/** How the shared weapons aim, hit, sound and draw in the Hotel. */
const HOTEL_CTX = Object.assign(Object.create(SHOOTER_CTX), {
  canShoot: () => !!HT && HT.cover < 0.3,
  shotgunHit: (x, y) => htSpread(x, y),
  pierce: (x, y, d) => { const hit = htHitAt(x, y, d); return { n: hit ? 1 : 0, list: hit ? [1] : [] }; },
  shotFx: (hit, kick, shake) => { const W = HT.W; W.kick = kick; W.flash = 0.08; HT.shake = Math.max(HT.shake, 3 * shake); HT.fx.push({ k: 'flash', x: mx, y: my, t: 0 }); if (!hit) HT.fx.push({ k: 'dust', x: mx, y: my, t: 0 }); htComboShot(hit); },
  isCurrent: W => !!HT && HT.W === W, reload: () => htReload(), lastWeapon: () => {}, flashReload: () => { HT.flashR = 1.4; }, hitStop: s => hitStop(s),
  hint: t => htHint(t), pop: (t, x, y, c) => htPopXY(t, x, y, c),
  later: (fn, ms) => setTimeout(() => { if (MODE === 'hotel' && HT) withHost(fn); }, ms),
  bowStart: () => withHost(() => bowStart__core()), bowLoose: () => htBowLoose(),
});

/** The shotgun's spread: what is under the crosshair, plus everything else inside the circle: revealed outlaws and guests,
 *  the Landlord when he is out, and power-ups. Closed curtains only open under the crosshair itself.
 *  R = the blast radius; each extra target is "hit" by aiming at its centre (36 px down its window). under(Rc) = that
 *  window is the one under the crosshair (already hit by the first shot, so skipped). Returns how many things were hit. */
function htSpread(x, y) {
  const R = tune('sgR'), dmg = tune('sgDmg'); let n = htHitAt(x, y, dmg) ? 1 : 0;
  const under = Rc => x >= Rc.x - 4 && x <= Rc.x + Rc.w + 4 && y >= Rc.y - 4 && y <= Rc.y + Rc.h + 4;
  for (const p of HT.pickups) if (!p.got && Math.hypot(p.x - x, p.y - y) <= R + 12 && htHitAt(p.x, p.y, dmg)) n++;
  const B = HT.boss; if (B && B.state === 'pop' && !HT.over) { const Rc = htRect(B.room); if (!under(Rc) && Math.hypot(Rc.x + Rc.w / 2 - x, Rc.y + 36 - y) <= R + 20 && htHitAt(Rc.x + Rc.w / 2, Rc.y + 36, dmg)) n++; }
  for (const r of HT.rooms) { if (HT.over || !r.tgt || r.open < 0.5 || r.dead || (r.who !== 'outlaw' && r.who !== 'hostage')) continue;
    const Rc = htRect(r.i); if (under(Rc)) continue;
    const cx = Rc.x + Rc.w / 2, cy = Rc.y + 36; if (Math.hypot(cx - x, cy - y) <= R + 20 && htHitAt(cx, cy, dmg)) n++; }
  return n;
}

/** Fires the long gun in your hands (starting a fresh shot for the combo). The bow may start drawing in cover; other guns need to be out of cover and ready. */
function htFireLong() { const W = HT.W, wp = WEAPONS.get(htWeapon()); htShotStart(); withHost(() => { if (!wp.drawsInCover && (!HOTEL_CTX.canShoot() || !wReady())) return; wp.fire(HOTEL_CTX, W[wp.stateKey], W); }); }
/** Reloads the long gun in your hands (if it's ready to). */
function htReloadLong() { const W = HT.W, wp = WEAPONS.get(htWeapon()); withHost(() => { if (wReady()) wp.reload(HOTEL_CTX, W[wp.stateKey], W); }); }
/** Swaps weapons (i = which slot; left out = the other one). Not during the intro or after the run. */
function htSwitch(i) { if (!HT || !HT.W || HT.over || HT.intro) return; withHost(() => wSwitch(i)); }
/**
 * Lets an arrow go. If you've ducked back into cover, the draw is cancelled with a low "thunk" instead.
 * Damage = the bow's damage × the draw level (×1, ×2 at a third, ×3 at full); ×2/×3 shows a pop on a hit.
 */
function htBowLoose() {
  const W = HT && HT.W; if (!W) return; const b = W.bw; if (b.st !== 'draw') return;
  if (!HOTEL_CTX.canShoot()) { b.held = false; b.st = 'ready'; b.charge = 0; b.lvl = 1; b.pop = 0; b.full = 0; tone(180, 0.12, 'triangle', 0.05, 90); return; }
  b.held = false; const mult = b.charge >= 1 ? 3 : b.charge >= 1 / 3 ? 2 : 1; wSnd('bow', 'fire'); htShotStart();
  const hit = htHitAt(mx, my, tune('bwDmg') * mult); if (hit && mult > 1) htPopXY('×' + mult, mx, my - 40, mult === 3 ? '#f2c94c' : '#e8862a');
  HOTEL_CTX.shotFx(hit, 1, 1); b.st = 'loose'; b.loose = 0; b.charge = 0;
}
// Letting go of the mouse button (button 0 = left) releases the bow.
addEventListener('mouseup', e => { if (e.button === 0 && MODE === 'hotel' && HT && htWeapon() === 'bow') htBowLoose(); });
// On touch, lifting the finger releases it; if you're still in cover but popping out, it's saved (held) and fires as soon as you can.
addEventListener('touchend', () => { if (MODE === 'hotel' && HT && htWeapon() === 'bow' && HT.W.bw.st === 'draw') { if (!HOTEL_CTX.canShoot() && HT.coverTgt < 0.5) HT.W.bw.held = true; else htBowLoose(); } });
// The mouse wheel swaps weapons (preventDefault stops the page from scrolling).
cv.addEventListener('wheel', e => { if (MODE === 'hotel' && HT && HT.W && HT.W.slots.length > 1) { e.preventDefault(); htSwitch(); } }, { passive: false });

/** Every frame: the swap animation, gun kick and muzzle flash fade, and every long gun's own update (reloads, bolt, draw...). */
function htWeaponsUpdate(dt) {
  const W = HT.W; if (!W) return; W.swap = Math.max(0, W.swap - dt); W.kick = Math.max(0, W.kick - dt * 6); W.flash = Math.max(0, W.flash - dt);
  withHost(() => { for (const id of LONG_GUNS) { const wp = WEAPONS.get(id); wp.update(HOTEL_CTX, W[wp.stateKey], dt); } });
}

// ---- Dead-eye, the campaign's rules ----
/**
 * The Dead-eye button (S, or tapping the bar): starts a pop-out Dead-eye run, or stops one that's running.
 * The run lasts as long as the part-filled bar would (or a whole bar if it's exactly full): one bar = 4 seconds at
 * normal drain. With an empty meter: two low "no" beeps.
 */
function htDeadEyeGo() {
  if (!HT || HT.over || HT.intro) return;
  if (HT.deadeye > 0.02) { if (!(HT.deRun > 0)) { const fr = HT.deadeye - Math.floor(HT.deadeye); HT.deRun = (fr > 0.02 ? fr : 1) * 4 / Math.max(0.05, tune('deDrain')); SFX.click(); } else HT.deRun = 0; }
  else { try { tone(140, 0.09, 'square', 0.12); setTimeout(() => tone(110, 0.1, 'square', 0.1), 90); } catch (e) {} }
}
/** Pops out of cover and starts Dead-eye (used by the Dead-eye pop-out button). */
function htDeadEyePop() { if (!HT || HT.over || HT.intro) return; HT.coverTgt = 0; if (GAME_MODES.uses('deadEye')) htDeadEyeGo(); }
/** When Dead-eye stops: rounds the meter to a whole bar if it's within 0.02 of one, so a tiny sliver isn't left over. */
function htDeSnap() { const d = HT.deadeye, f = d - Math.floor(d); if (f < 0.02) HT.deadeye = Math.floor(d); else if (f > 0.98) HT.deadeye = Math.ceil(d); }
// the compact bar in the right-hand column (836..952, 160..224), clear of the windows, buttons and the cover tip
// NOTE: since Dec 26 the HUD draws its own compact bar (HOTEL_HUD in 085_hotel_hud.js); these two aren't used any more
// and can be removed in a clean-up pass.
const HOTEL_DE_BAR = new DeadEyeBar({ x: 836, y: 160, compact: true }), HOTEL_DE_VIEW = {};
function htDeadEyeBar(g) { const v = HOTEL_DE_VIEW; v.slow = HT.slow; v.touch = TOUCH; v.deadEyeBars = deVals(HT.deadeye); HOTEL_DE_BAR.draw(g, v, UI_KIT); }
/** The blue tint while Dead-eye runs: a light blue wash over everything, darker towards the edges. */
function htSlowTint(g) { g.fillStyle = 'rgba(63,114,192,0.14)'; g.fillRect(0, 0, W, H); const gr = g.createRadialGradient(480, 270, 180, 480, 270, 560); gr.addColorStop(0, 'rgba(36,64,110,0)'); gr.addColorStop(1, 'rgba(36,64,110,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

// ---- power-ups through the shared system ----
/**
 * What the shared power-up code needs from the Hotel: hearts cap at your max, a heart gives 1, Dead-eye caps at
 * DE_MAX, golden rounds fill both cylinders, a clock adds 10 s, and comboUp raises the combo.
 */
const HOTEL_PU_CTX = { get healthCap() { return HT.maxHp; }, healthGain: 1, get deadEyeMax() { return DE_MAX; },
  // golden rounds as in the campaign: both cylinders filled with gold (3 damage a round)
  goldRounds: () => [HT.gL, HT.gR].forEach(q => { q.mag = Array(6).fill('gold'); q.reloading = false; q.rt = 0; q.jam = false; q.clearing = false; }),
  addTime: () => { HT.time += 10; }, comboUp: () => withHost(() => comboUp()) };
/** Collects a power-up: the Hotel's names (heart, clock) are turned into the shared ones (health, time), it's applied, and a pop says what you got. */
function htPowerUp(k, x, y) {
  const type = ({ heart: 'health', clock: 'time' })[k] || k; SFX.coin(); HOTEL_PLAYER.sync(HT); applyPowerUp(ENGINE.world, HOTEL_PLAYER.player, type, HOTEL_PU_CTX);
  htPopXY({ health: '+1 heart', time: '+10 seconds', gold: 'Golden bullets!', deadeye: 'Dead-eye +1 bar', star: 'Star! +' + tune('starP') + '% score' }[type] || type, x, y);
}

// ---- HUD for a long gun in hand, and the swap button ----
// in cover the long gun is lowered out of sight (like the six-shooters, which only show their cylinders here), so it never
// covers the Wanted posters; its HUD (ammo pill, heat gauge, swap) still shows
PIPES.fpView.around('080_hotel#coverGun', 9800, function (_f, g, ...a) { if (MODE === 'hotel' && HT && HT.cover > 0.5) { if (htWeapon() === 'gatling' && HT.W && typeof gatHeatPanel === 'function') gatHeatPanel(g, HT.W.gt); return; } return _f(g, ...a); });
/** The weapon slots and swap button (only when you carry two weapons, during play). */
function htSlots(g) { if (HT && HT.W && HT.W.slots.length > 1 && !HT.intro && !HT.over) withHost(() => drawSlots(g)); }
// The crosshair: with a long gun out, its own aiming mark. On touch most guns show no crosshair (your finger is the
// aim), except the bow while drawing and the Gatling while firing.
PIPES.drawCrosshair.around('hotel_weapon_crosshair', 5590, function (_c, g) {
  if (!(MODE === 'hotel' && HT && !HT.intro && !HT.over && !HT.paused && htLong()) || TOUCH && htWeapon() !== 'bow' && !(htWeapon() === 'gatling' && HT.W.gt.held)) return _c(g);
  g.save(); g.lineCap = 'round'; withHost(() => WEAPONS.get(htWeapon()).drawCrosshair(g, HOTEL_CTX, HT.W, mx, my)); g.restore();
});

// ---- each frame: bind the player, Dead-eye slows time, weapons tick ----
// k = the game speed this frame (1 normal; Dead-eye's slow speed, or nearly frozen with the 'deFrz' option). The
// rest of the Hotel's update runs with time multiplied by k. Weapons use normal time when frozen (k under 0.05)
// so you can still reload during a Dead-eye freeze; otherwise they slow down with everything else.
PIPES.update.around('hotel_shared_systems', 5580, function (next, rdt) {
  if (MODE !== 'hotel' || !HT) return next(rdt);
  HOTEL_PLAYER.sync(HT); let k = 1; const dt = Math.min(0.05, rdt || 0.016);
  // Count the invincibility timer down in real time (not slowed by Dead-eye), with the same system the campaign uses,
  // run on the Hotel's player only (the shared world also holds the campaign's outlaws, which mustn't tick here).
  if (!HT.paused) HOTEL_INVULN.update(ENGINE.world, dt, [HOTEL_PLAYER.player]);
  if (GAME_MODES.uses('deadEye') && !HT.paused) {
    const on = stepDeadEye(HOTEL_PLAYER.get(DeadEye), { held: !!keys.Space, inCover: HT.coverTgt > 0.5, allowed: !HT.intro && !HT.over, drain: tune('deDrain'), dt });
    if (on) k = tune('deFrz') ? 0.02 : tune('deSlow'); else if (HT.slow) htDeSnap(); HT.slow = on;
  }
  if (!HT.paused && !HT.intro && !HT.over && GAME_MODES.uses('weapons')) htWeaponsUpdate(dt * (k < 0.05 ? 1 : k));
  return next(rdt * k);
});
if (window.__TESTMODE) Object.assign(window.__DGX, { HOTEL_PLAYER, HOTEL_CTX, htHitAt, htSwitch, htFireLong, htDeadEyeGo, startHotelRun });

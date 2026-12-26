/* ---------- Weapons through the shooter kit (engine rebuild, stage 3b) ----------
   The shotgun, rifle and bow are classes in shooter/weapons/LongGuns.js. This file is the Campaign/Range/Daily/
   Jailbreak side: the registry, and the ShooterContext that tells the weapons how this game aims, hits, sounds and
   draws. Another mode (Hotel Highscore) gives the same weapons its own context. */
/** WEAPONS — the list of long guns by code name ('shotgun', 'rifle', 'bow'). Also registered as the 'weapons' service. */
const WEAPONS = new WeaponRegistry();
for (const w of [new ShotgunWeapon(), new RifleWeapon(), new BowWeapon()]) WEAPONS.register(w);

/**
 * SHOOTER CONTEXT — how the campaign answers the weapons' questions (see shooter/weapons/Weapon.js for the list).
 * Each entry just hands the question to the campaign's existing function: aim = the mouse (mx, my), canShoot =
 * not in cover, the shotgun blast = sgHit, piercing = pierceAt, and so on. `later` waits `ms` milliseconds then
 * runs `fn`; `isCurrent` says whether that weapon set is still the one in use (so a delayed auto-reload doesn't
 * fire after the stage changed).
 */
/** @type {ShooterContext} */
const SHOOTER_CTX = {
  aimX: () => mx, aimY: () => my, canShoot: () => canShoot(), tune: k => tune(k), reloadMul: () => rMul(),
  shotgunHit: (x, y) => sgHit(x, y), pierce: (x, y, d) => pierceAt(x, y, d),
  sound: (w, what) => wSnd(w, what), empty: () => SFX.empty(), tone: (...a) => tone(...a),
  hint: t => hint(t), pop: (...a) => pop(...a), flashReload: () => { G.flashR = 1.4; },
  shotFx: (hit, kick, shake) => wShotFx(hit, kick, shake), later: (fn, ms) => setTimeout(fn, ms),
  isCurrent: W => !!(G && G.W === W), reload: () => wReload(), lastWeapon: k => { LASTW = k; },
  flag: k => fOn(k), value: k => fV(k), hitStop: s => hitStop(s), particle: p => FX.parts.push(p), rand: (a, b) => rand(a, b),
  bowStart: () => bowStart(), bowLoose: () => bowLoose(), bowFullTime: () => bowFull(),
  get chargeColors() { return WCOL; }, sprite: n => WART.fpSprites()[n],
};
ENGINE.world.provide('weapons', WEAPONS);

/**
 * SIX-SHOOTERS — the one shared six-shooter object, and its context.
 * SIX_CTX starts as a copy of SHOOTER_CTX (Object.create makes it inherit every entry) and adds what only the
 * six-shooters need: a tracer line from the firing gun (left gun at x 200, right at x 760) to the aim point,
 * stats, clearing jams, reload sounds, the "rusty" modifier, clock power-ups, and which gun is the left one.
 * Other modes make their own copy and change only what differs (the Hotel's is HT_SIX in 080_hotel.js).
 */
/** The six-shooters and what they need from this game. */
const SIX = new SixShootersWeapon();
const SIX_CTX = Object.assign(Object.create(SHOOTER_CTX), {
  onRound: (gun, gold) => G.tracers.push({ x: gun === G.L ? 200 : 760, t: 0, tx: mx, ty: my, gold }),
  stat: k => stat(k), unjam: gun => unjam(gun), reloadOpen: () => rOpen(), modifier: k => dmod(k), reloadPowerUps: () => (G.clocks || 0),
  roundIn: () => rIns(), reloadDone: () => rDone(), reloadCleared: () => rClear(), isLeft: gun => gun === G.L,
  get touch() { return TOUCH; }, clamp: (v, a, b) => clamp(v, a, b) });
if (window.__TESTMODE) Object.assign(window.__DGX, { WEAPONS, SHOOTER_CTX, SIX, SIX_CTX });

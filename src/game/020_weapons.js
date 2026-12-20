/* ---------- Weapons through the shooter kit (engine rebuild, stage 3b) ----------
   The shotgun, rifle and bow are classes in shooter/weapons/LongGuns.js. This file is the Campaign/Range/Daily/
   Jailbreak side: the registry, and the ShooterContext that tells the weapons how this game aims, hits, sounds and
   draws. Another mode (Hotel Highscore) gives the same weapons its own context. */
const WEAPONS = new WeaponRegistry();
for (const w of [new ShotgunWeapon(), new RifleWeapon(), new BowWeapon()]) WEAPONS.register(w);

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

/** The six-shooters and what they need from this game. */
const SIX = new SixShootersWeapon();
const SIX_CTX = Object.assign(Object.create(SHOOTER_CTX), {
  onRound: (gun, gold) => G.tracers.push({ x: gun === G.L ? 200 : 760, t: 0, tx: mx, ty: my, gold }),
  stat: k => stat(k), unjam: gun => unjam(gun), reloadOpen: () => rOpen(), modifier: k => dmod(k), reloadPowerUps: () => (G.clocks || 0),
  roundIn: () => rIns(), reloadDone: () => rDone(), reloadCleared: () => rClear(), isLeft: gun => gun === G.L,
  get touch() { return TOUCH; }, clamp: (v, a, b) => clamp(v, a, b) });
if (window.__TESTMODE) Object.assign(window.__DGX, { WEAPONS, SHOOTER_CTX, SIX, SIX_CTX });

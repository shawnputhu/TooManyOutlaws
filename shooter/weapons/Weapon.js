/**
 * WEAPON — the template every weapon follows, so any mode can carry any weapon.
 *
 * How weapons and modes talk, in simple terms: a weapon knows how IT works (ammo, reload time, drawing its
 * HUD) but not where the targets are or what a hit does, because that's different in the campaign, the Hotel
 * and the lessons. So each mode hands its weapons a "ShooterContext" (ctx): a bundle of small functions that
 * answer those questions for that mode. "Where is the player aiming?" -> ctx.aimX(). "Hit everything in a
 * line" -> ctx.pierce(...). The same shotgun code then works in every mode.
 *
 * The list below describes every function a mode can put in its ctx.
 * C#: an abstract class Weapon : ScriptableObject (data) + a WeaponBehaviour (logic).
 */
/**
 * The interface every weapon follows, so any mode can carry any weapon.
 * A mode supplies a ShooterContext: where targets are, how a hit is applied, whether the player can shoot.
 * C#: an abstract class Weapon : ScriptableObject (data) + a WeaponBehaviour (logic).
 *
 * @typedef {object} ShooterContext  what a mode gives its weapons
 * @property {() => number} aimX @property {() => number} aimY        where the player is aiming
 * @property {() => boolean} canShoot                                  false in cover, stunned, paused
 * @property {(key:string) => number} tune                            tuner value
 * @property {() => number} reloadMul                                 reload speed multiplier (power-ups, modifiers)
 * @property {(x:number, y:number) => number} shotgunHit               hits everything in the blast; returns how many
 * @property {(x:number, y:number, dmg:number) => {n:number, list:any[]}} pierce   hits everything in a line
 * @property {(weapon:string, what:string) => void} sound   @property {() => void} empty   @property {Function} tone
 * @property {(text:string) => void} hint   @property {Function} pop   @property {() => void} flashReload
 * @property {(hit:boolean, kick:number, shake:number) => void} shotFx  muzzle flash, kick, shake, shot stats
 * @property {(fn:Function, ms:number) => void} later   @property {(W:object) => boolean} isCurrent   @property {() => void} reload
 * @property {(key:string) => boolean} flag   @property {(key:string) => number} value   @property {(s:number) => void} hitStop
 * @property {(p:object) => void} particle   @property {(a:number, b:number) => number} rand   @property {(k:string) => void} lastWeapon
 * @property {() => void} bowStart   @property {() => void} bowLoose   @property {() => number} bowFullTime
 * @property {string[]} chargeColors   @property {(name:string) => any} sprite
 */
export class Weapon {
  // def: this weapon's entry in WEAPON_DEFS (its name, capacity, tuning names).
  /** @param {object} def an entry of WEAPON_DEFS */ constructor(def) { this.def = def; }
  // Its code name ('shotgun'), taken from the definition.
  get id() { return this.def.id; }
  // The methods each weapon fills in (the defaults here do nothing):
  // fire — shoot at the point (x, y).
  /** @param {ShooterContext} ctx @param {number} x @param {number} y */ fire(ctx, x, y) {}
  // reload — start reloading.
  /** @param {ShooterContext} ctx */ reload(ctx) {}
  // update — every frame: reload timers, cooldowns, animations. dt = seconds since the last frame.
  /** @param {ShooterContext} ctx @param {number} dt */ update(ctx, dt) {}
  // drawHud — draw its ammo display. g = the canvas drawing context.
  /** @param {any} g @param {ShooterContext} ctx */ drawHud(g, ctx) {}
  // drawCrosshair — draw its aiming mark at (x, y).
  /** @param {any} g @param {number} x @param {number} y */ drawCrosshair(g, x, y) {}
  // ready — can it fire right now (not reloading, cooled down)?
  /** @returns {boolean} */ get ready() { return true; }
  // readyIn (optional) — a weapon that can take an early press adds readyIn(ctx, state): the seconds until it can fire
  // (0 = now, Infinity = not without doing something first, such as starting a reload). See 190_early_press.js.
}

/** WEAPON REGISTRY — the list of every weapon, looked up by its code name. */
export class WeaponRegistry {
  // code name -> weapon
  constructor() { /** @type {Map<string, Weapon>} */ this.map = new Map(); }
  // Adds a weapon to the list.
  /** @param {Weapon} w */ register(w) { this.map.set(w.id, w); return w; }
  // Finds a weapon; gives undefined if there's no such weapon (for "maybe" lookups).
  /** @param {string} id @returns {Weapon|undefined} */ find(id) { return this.map.get(id); }
  // Finds a weapon; a wrong name is an error (for lookups that must succeed, so typos show up).
  /** @param {string} id @returns {Weapon} */ get(id) { const w = this.map.get(id); if (!w) throw new Error(`No weapon ${id}`); return w; }
  // Every weapon's code name.
  /** @returns {string[]} */ ids() { return [...this.map.keys()]; }
}

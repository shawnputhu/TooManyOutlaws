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
  /** @param {object} def an entry of WEAPON_DEFS */ constructor(def) { this.def = def; }
  get id() { return this.def.id; }
  /** @param {ShooterContext} ctx @param {number} x @param {number} y */ fire(ctx, x, y) {}
  /** @param {ShooterContext} ctx */ reload(ctx) {}
  /** @param {ShooterContext} ctx @param {number} dt */ update(ctx, dt) {}
  /** @param {any} g @param {ShooterContext} ctx */ drawHud(g, ctx) {}
  /** @param {any} g @param {number} x @param {number} y */ drawCrosshair(g, x, y) {}
  /** @returns {boolean} */ get ready() { return true; }
}

/** Every weapon, by id. */
export class WeaponRegistry {
  constructor() { /** @type {Map<string, Weapon>} */ this.map = new Map(); }
  /** @param {Weapon} w */ register(w) { this.map.set(w.id, w); return w; }
  /** @param {string} id @returns {Weapon|undefined} */ find(id) { return this.map.get(id); }
  /** @param {string} id @returns {Weapon} */ get(id) { const w = this.map.get(id); if (!w) throw new Error(`No weapon ${id}`); return w; }
  /** @returns {string[]} */ ids() { return [...this.map.keys()]; }
}

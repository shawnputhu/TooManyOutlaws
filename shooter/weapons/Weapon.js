/**
 * The interface every weapon follows, so any mode can carry any weapon.
 * A mode supplies a ShooterContext: where targets are, how a hit is applied, whether the player can shoot.
 * C#: an abstract class Weapon : ScriptableObject (data) + a WeaponBehaviour (logic).
 *
 * @typedef {object} ShooterContext
 * @property {(x:number, y:number, damage:number) => boolean} hitAt  apply one hit at a screen point
 * @property {() => boolean} canShoot  false while in cover, stunned, reloading the whole loadout, paused
 * @property {(key:string) => number} tune  tuner value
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
  /** @param {string} id @returns {Weapon} */ get(id) { const w = this.map.get(id); if (!w) throw new Error(`No weapon ${id}`); return w; }
  /** @returns {string[]} */ ids() { return [...this.map.keys()]; }
}

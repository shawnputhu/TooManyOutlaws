/**
 * Player components for any shooting game: data only, no behaviour.
 * C#/Unity: [Serializable] classes (GameObject style) or IComponentData structs (DOTS).
 */
/** Marks the entity controlled by the player. */
export class PlayerTag {}
/** Hit points. */
export class Health { constructor() { /** @type {number} */ this.current = 12; /** @type {number} */ this.max = 12; } }
/** Can't be hurt while time > 0. */
export class Invulnerable { constructor() { /** @type {number} seconds left */ this.time = 0; /** @type {number} seconds granted per hit */ this.duration = 1; } }
/** How far into cover the player is (0 = out, 1 = fully in) and where they are heading. */
export class Cover { constructor() { /** @type {number} */ this.amount = 1; /** @type {number} */ this.target = 1; } }
/** Dead-eye (slow-motion aim): meter counted in bars, and how long a pop-out Dead-eye run has left. */
export class DeadEye { constructor() { /** @type {number} */ this.meter = 1; /** @type {number} */ this.runTime = 0; } }
/** Money earned this stage. */
export class Wallet { constructor() { /** @type {number} */ this.score = 0; } }
/** Hit streak. */
export class Combo { constructor() { /** @type {number} */ this.count = 0; } }
/** Weapons carried and which one is out. */
export class Loadout { constructor() { /** @type {string[]} */ this.slots = ['six']; /** @type {number} */ this.current = 0; } }
/** Power-ups that stack for the rest of the stage: stars (score bonus) and clocks (faster reloads). */
export class PowerUpStacks { constructor() { /** @type {number} */ this.stars = 0; /** @type {number} */ this.clocks = 0; } }

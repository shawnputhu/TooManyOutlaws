/**
 * PLAYER COMPONENTS — the data boxes (see World.js) that together make up the player. Data only, no behaviour:
 * the rules that use them live in shooter/systems. Nothing here is specific to Dry Gulch, so any shooting game
 * could reuse them.
 * C#/Unity: [Serializable] classes (GameObject style) or IComponentData structs (DOTS).
 */
/** A label with no data: "this entity is the one the player controls". Lets systems find the player with query(PlayerTag). */
export class PlayerTag {}
/** Hearts: how many are left (`current`) and the most you can have (`max`). 12 by default. */
export class Health { constructor() { /** @type {number} */ this.current = 12; /** @type {number} */ this.max = 12; } }
/** Invincibility after a hit: `time` = seconds left (can't be hurt while above 0); `duration` = seconds each hit gives. */
export class Invulnerable { constructor() { /** @type {number} seconds left */ this.time = 0; /** @type {number} seconds granted per hit */ this.duration = 1; } }
/**
 * Cover: `amount` = how far behind cover you are right now (0 = fully out, 1 = fully hidden); `target` = where
 * you're heading (0 or 1). Keeping the two apart lets cover slide smoothly instead of snapping.
 */
export class Cover { constructor() { /** @type {number} */ this.amount = 1; /** @type {number} */ this.target = 1; } }
/** Dead-eye (slow-motion aiming): `meter` = how much is stored, in bars; `runTime` = seconds left on a pop-out Dead-eye. */
export class DeadEye { constructor() { /** @type {number} */ this.meter = 1; /** @type {number} */ this.runTime = 0; } }
/** Money earned this stage (shown top right). */
export class Wallet { constructor() { /** @type {number} */ this.score = 0; } }
/** The combo: how many hits in a row without a miss. */
export class Combo { constructor() { /** @type {number} */ this.count = 0; } }
/** The weapons carried (`slots`, e.g. ['six', 'shotgun']) and which slot is in your hands (`current`, 0 or 1). */
export class Loadout { constructor() { /** @type {string[]} */ this.slots = ['six']; /** @type {number} */ this.current = 0; } }
/** Power-ups that keep adding up until the stage ends: `stars` (bigger payouts) and `clocks` (faster reloads). */
export class PowerUpStacks { constructor() { /** @type {number} */ this.stars = 0; /** @type {number} */ this.clocks = 0; } }

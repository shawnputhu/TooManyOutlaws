/**
 * OUTLAW COMPONENTS — the data boxes (see engine/core/World.js) that describe Too Many Outlaws' outlaws and bosses.
 * Data only; the rules that use them are in game/systems.
 */
/**
 * OUTLAW TYPE — which kind of outlaw this is (`tier`: 'green', 'blue', 'red', 'orange', 'yellow', 'purple'; see
 * game/data/outlaws.js), and `look`: the colours it wears if different. A Wildcard (purple) can act like one type
 * while looking purple, so how it looks and what it does are kept apart.
 */
export class OutlawType { constructor() { /** @type {string} */ this.tier = 'green'; /** @type {string|undefined} */ this.look = undefined; } }
/**
 * REACTIONS — short timers, in seconds, for little animations: `blink` = eyes squeezed shut after being hit,
 * `throwFollow` = the arm following through after throwing a bottle, `land` = the squash after landing a jump.
 */
export class Reactions { constructor() { this.blink = 0; this.throwFollow = 0; this.land = 0; } }
/** Role labels (no data, just "this outlaw does X"): jumps from rooftops, throws bottles, patrols back and forth. */
export class JumperRole {}
export class BottleThrowerRole {}
export class PatrolRole {}
/** BOSS TAG — marks a boss, with `stage` = which campaign stage he belongs to (0 = stage 1). */
export class BossTag { constructor() { /** @type {number} */ this.stage = 0; } }

/** BOSS PHASE — the boss's current phase name (e.g. 'intro', 'angry'); a copy of the older boss object's `state`. */
export class BossPhase { constructor() { /** @type {string} */ this.current = ''; } }

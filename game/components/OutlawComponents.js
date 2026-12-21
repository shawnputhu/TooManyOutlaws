/** Too Many Outlaws components (data only). C#: [Serializable] classes or IComponentData. */
/** Which outlaw recipe this is, and the colours it wears (a Wildcard can look purple while acting like another type). */
export class OutlawType { constructor() { /** @type {string} */ this.tier = 'green'; /** @type {string|undefined} */ this.look = undefined; } }
/** Short reaction timers, in seconds: eyes shut after a hit, follow-through after a throw, squash after a landing. */
export class Reactions { constructor() { this.blink = 0; this.throwFollow = 0; this.land = 0; } }
/** Role tags: what this outlaw does. */
export class JumperRole {}
export class BottleThrowerRole {}
export class PatrolRole {}
/** A boss, by its stage index. */
export class BossTag { constructor() { /** @type {number} */ this.stage = 0; } }

/** The boss's current phase (mirrors b.state). */
export class BossPhase { constructor() { /** @type {string} */ this.current = ''; } }

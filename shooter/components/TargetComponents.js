/** TARGET COMPONENTS — data boxes for things the player shoots (outlaws, bosses, objects). */
/** "Can be shot": an entity carrying this can be hit. `enabled = false` makes it ignore shots for now (e.g. while it's hiding). */
export class Hittable { constructor() { /** @type {boolean} */ this.enabled = true; } }
/** The money the player earns for knocking this target out (`points`, 100 by default). */
export class Bounty { constructor() { /** @type {number} */ this.points = 100; } }

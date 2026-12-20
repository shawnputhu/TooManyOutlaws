/** Something the player can shoot. C#: a Hittable component. */
export class Hittable { constructor() { /** @type {boolean} */ this.enabled = true; } }
/** Money paid when this target is knocked out. */
export class Bounty { constructor() { /** @type {number} */ this.points = 100; } }

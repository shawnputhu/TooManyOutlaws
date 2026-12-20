/** Where an entity is: screen x, the y of its feet (or anchor), its scale and facing. C#: Unity's Transform. */
export class Transform { constructor() { /** @type {number} */ this.x = 0; /** @type {number} */ this.y = 0; /** @type {number} */ this.scale = 1; /** @type {number} 1 right, -1 left */ this.dir = 1; } }

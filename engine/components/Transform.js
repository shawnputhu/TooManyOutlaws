/**
 * TRANSFORM — a data box (component) for where an entity is on screen and which way it faces.
 * Goal: every system that moves or draws something reads its position from the same place.
 * C#: Unity's Transform.
 */
export class Transform { constructor() {
  // Left-right position on the 960-wide screen, in pixels.
  /** @type {number} */ this.x = 0;
  // Up-down position: for a character, the y of its feet (so characters line up on the ground).
  /** @type {number} */ this.y = 0;
  // Size: 1 = normal, 0.5 = half (far away), 2 = double (close).
  /** @type {number} */ this.scale = 1;
  // Facing: 1 = right, -1 = left (the sprite is mirrored).
  /** @type {number} 1 right, -1 left */ this.dir = 1; } }

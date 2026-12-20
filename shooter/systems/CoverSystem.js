/**
 * Moves the player into or out of cover at a steady speed. A boss can force the player out (forceOut).
 * Called once a frame at the point in the frame where the mode wants cover to settle.
 * @param {import('../components/PlayerComponents.js').Cover} cover @param {number} dt @param {boolean} forceOut @param {number} [speed=6] cover units per second
 */
export function stepCover(cover, dt, forceOut, speed = 6) {
  const target = forceOut ? 0 : cover.target, d = target - cover.amount, max = dt * speed;
  cover.amount += d < -max ? -max : d > max ? max : d;
}

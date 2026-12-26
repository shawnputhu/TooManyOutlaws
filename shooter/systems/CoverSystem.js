/**
 * COVER — slides the player into or out of cover at a steady speed.
 *
 * `cover.target` is where the player wants to be (1 = hidden, 0 = out); `cover.amount` is where they are now.
 * Each frame, `amount` moves towards the target by at most `speed × dt`, so ducking takes a moment (1/6 s at the
 * default speed) instead of snapping, which is what makes it look like a duck.
 * forceOut: a boss attack can push the player out of cover; then the target is treated as 0 whatever they press.
 */
/**
 * Moves the player into or out of cover at a steady speed. A boss can force the player out (forceOut).
 * Called once a frame at the point in the frame where the mode wants cover to settle.
 * @param {import('../components/PlayerComponents.js').Cover} cover @param {number} dt @param {boolean} forceOut @param {number} [speed=6] cover units per second
 */
export function stepCover(cover, dt, forceOut, speed = 6) {
  // d = how far there is still to go; max = the most it may move this frame.
  const target = forceOut ? 0 : cover.target, d = target - cover.amount, max = dt * speed;
  // Move by d, but never more than max in either direction (so it can't overshoot or jump).
  cover.amount += d < -max ? -max : d > max ? max : d;
}

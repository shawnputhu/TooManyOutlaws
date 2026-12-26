/**
 * DEAD-EYE — the slow-motion aiming rule. Runs once a frame and answers "is Dead-eye on right now?".
 *
 * It's on when ALL of these are true:
 *   - the player is holding the Dead-eye key, or a pop-out Dead-eye run (the button that pops you out in slow
 *     motion) still has time left;
 *   - the player is out of cover (it can't be used while hiding);
 *   - there's something left in the meter;
 *   - the mode allows it right now (not during intros or the end screen).
 * While on, the meter drains. The mode itself does the slowing of time and the sounds; this only decides on/off.
 *
 * de: the player's DeadEye box. o.dt: seconds since the last frame. o.drain: drain speed; at 1, one full bar
 * lasts 4 seconds (that's the 0.25 below: a quarter of a bar per second).
 */
/**
 * Dead-eye: while the player holds it (or a pop-out Dead-eye run is going) and is out of cover, time slows and the
 * meter drains. Returns whether Dead-eye is on this frame; the mode applies the slow motion and the sounds.
 * @param {import('../components/PlayerComponents.js').DeadEye} de
 * @param {{held:boolean, inCover:boolean, allowed:boolean, drain:number, dt:number}} o drain = meter bars per 4 s
 * @returns {boolean}
 */
export function stepDeadEye(de, o) {
  // A pop-out run's clock only ticks while you're actually out of cover.
  if (de.runTime > 0 && !o.inCover) de.runTime -= o.dt;
  // 0.001 rather than 0: treats a tiny leftover sliver as empty, so the meter can't flicker on and off at the end.
  if ((o.held || de.runTime > 0) && !o.inCover && de.meter > 0.001 && o.allowed) { de.meter = Math.max(0, de.meter - 0.25 * o.dt * o.drain); return true; }
  return false;
}

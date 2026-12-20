/**
 * Dead-eye: while the player holds it (or a pop-out Dead-eye run is going) and is out of cover, time slows and the
 * meter drains. Returns whether Dead-eye is on this frame; the mode applies the slow motion and the sounds.
 * @param {import('../components/PlayerComponents.js').DeadEye} de
 * @param {{held:boolean, inCover:boolean, allowed:boolean, drain:number, dt:number}} o drain = meter bars per 4 s
 * @returns {boolean}
 */
export function stepDeadEye(de, o) {
  if (de.runTime > 0 && !o.inCover) de.runTime -= o.dt;
  if ((o.held || de.runTime > 0) && !o.inCover && de.meter > 0.001 && o.allowed) { de.meter = Math.max(0, de.meter - 0.25 * o.dt * o.drain); return true; }
  return false;
}

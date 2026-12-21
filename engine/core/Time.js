/**
 * Time: turns real frame time into simulation steps.
 *   - fixed step (default 1/60 s) with an accumulator, like Unity's FixedUpdate, so physics and timers behave the
 *     same on fast and slow screens; capped so a long stall does not run hundreds of catch-up steps
 *   - timeScale for slow motion, and hitStop() for short freezes on big hits
 *
 * C# equivalent: a plain class with the same fields; Unity: Time.fixedDeltaTime and Time.timeScale.
 */
export class Time {
  /** @param {{step?:number, maxSteps?:number, snap?:number}} [o] snap: a frame within this many seconds of one step counts as exactly one step (stops 0-or-2-step stutter on 60 Hz screens) */
  constructor(o = {}) {
    /** @type {number} */ this.snap = o.snap ?? 0;
    /** @type {number} seconds per fixed step */ this.step = o.step ?? 1 / 60;
    /** @type {number} most steps run in one frame */ this.maxSteps = o.maxSteps ?? 5;
    /** @type {number} 1 = normal speed, 0.5 = half speed */ this.timeScale = 1;
    /** @type {number} seconds of hit-stop left (real time) */ this.stopLeft = 0;
    /** @type {number} scale used while hit-stopped (0 = frozen) */ this.stopScale = 0;
    /** @type {number} */ this.accumulator = 0;
    /** @type {number} simulated seconds since start */ this.elapsed = 0;
    /** @type {number} frames counted */ this.frame = 0;
  }

  /** Freezes (or nearly freezes) the game for a moment. @param {number} seconds @param {number} [scale=0] */
  hitStop(seconds, scale = 0) { if (seconds > this.stopLeft) { this.stopLeft = seconds; this.stopScale = scale; } }

  /**
   * Feeds one real frame and returns the fixed steps to simulate this frame.
   * @param {number} realDt seconds since the last frame
   * @returns {number} how many fixed steps to run (each of length `this.step` simulated seconds)
   */
  advance(realDt) {
    this.frame++;
    realDt = Math.max(0, Math.min(realDt, this.step * this.maxSteps));
    if (this.snap && Math.abs(realDt - this.step) < this.snap) realDt = this.step;
    let scale = this.timeScale;
    if (this.stopLeft > 0) { this.stopLeft = Math.max(0, this.stopLeft - realDt); scale *= this.stopScale; }
    this.accumulator += realDt * scale;
    let n = 0;
    while (this.accumulator >= this.step && n < this.maxSteps) { this.accumulator -= this.step; n++; }
    if (n === this.maxSteps) this.accumulator = 0;
    this.elapsed += n * this.step;
    return n;
  }

  /** 0..1: how far between two steps the current frame is, for smooth drawing. @returns {number} */
  alpha() { return this.accumulator / this.step; }
}

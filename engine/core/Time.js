/**
 * TIME — turns "how long since the last frame" into a number of equal-sized game steps.
 *
 * Why, in simple terms: screens refresh at different speeds (60, 120, 144 times a second), and a busy moment can
 * make one frame take longer. If the game moved things by "however long the frame took", fast and slow screens
 * would play slightly differently, and the tests couldn't replay a run exactly. So the game always moves in
 * steps of exactly 1/60 of a second. Real time is poured into a bucket (the "accumulator"); each full 1/60 s in
 * the bucket is one step. A 120 Hz screen runs a step every other frame; a stutter runs two steps to catch up.
 *
 * It also handles slow motion (timeScale) and hit-stop (a split-second freeze on a big hit, for impact).
 *
 * C# equivalent: a plain class with the same fields; Unity: Time.fixedDeltaTime and Time.timeScale.
 */
export class Time {
  /** @param {{step?:number, maxSteps?:number, snap?:number}} [o] snap: a frame within this many seconds of one step counts as exactly one step (stops 0-or-2-step stutter on 60 Hz screens) */
  constructor(o = {}) {
    // "Close enough" tolerance. A 60 Hz screen's frames are almost, but not exactly, 1/60 s apart. Without this,
    // the bucket would sometimes be a hair short (0 steps) and next frame a hair over (2 steps), which looks
    // like a stutter. A frame within `snap` seconds of one step counts as exactly one step.
    /** @type {number} */ this.snap = o.snap ?? 0;
    // Length of one game step, in seconds.
    /** @type {number} seconds per fixed step */ this.step = o.step ?? 1 / 60;
    // The most steps allowed in one frame. After a long pause (switching tabs) we don't try to replay every
    // missed second at once, which would freeze the game; we just drop the backlog.
    /** @type {number} most steps run in one frame */ this.maxSteps = o.maxSteps ?? 5;
    // Game speed: 1 = normal, 0.5 = half speed (slow motion).
    /** @type {number} 1 = normal speed, 0.5 = half speed */ this.timeScale = 1;
    // Seconds of hit-stop left, counted in real time.
    /** @type {number} seconds of hit-stop left (real time) */ this.stopLeft = 0;
    // Game speed during hit-stop: 0 = fully frozen, 0.05 = nearly frozen.
    /** @type {number} scale used while hit-stopped (0 = frozen) */ this.stopScale = 0;
    // The bucket of not-yet-used time (always less than one step after advance()).
    /** @type {number} */ this.accumulator = 0;
    // Total game time run, in seconds.
    /** @type {number} simulated seconds since start */ this.elapsed = 0;
    // How many frames have been fed in.
    /** @type {number} frames counted */ this.frame = 0;
  }

  /** Starts a short freeze. If one is already running, the longer of the two wins (they don't add up). */
  /** Freezes (or nearly freezes) the game for a moment. @param {number} seconds @param {number} [scale=0] */
  hitStop(seconds, scale = 0) { if (seconds > this.stopLeft) { this.stopLeft = seconds; this.stopScale = scale; } }

  /**
   * Called once per screen frame with the real seconds since the last one. Returns how many game steps to run.
   */
  /**
   * Feeds one real frame and returns the fixed steps to simulate this frame.
   * @param {number} realDt seconds since the last frame
   * @returns {number} how many fixed steps to run (each of length `this.step` simulated seconds)
   */
  advance(realDt) {
    this.frame++;
    // Never negative, never more than the most steps we'd allow.
    realDt = Math.max(0, Math.min(realDt, this.step * this.maxSteps));
    // "Close enough" to one step counts as exactly one step (see `snap`).
    if (this.snap && Math.abs(realDt - this.step) < this.snap) realDt = this.step;
    // Slow motion, and hit-stop on top of it.
    let scale = this.timeScale;
    if (this.stopLeft > 0) { this.stopLeft = Math.max(0, this.stopLeft - realDt); scale *= this.stopScale; }
    // Pour the (scaled) time into the bucket, then take out as many whole steps as fit.
    this.accumulator += realDt * scale;
    let n = 0;
    while (this.accumulator >= this.step && n < this.maxSteps) { this.accumulator -= this.step; n++; }
    // Hit the limit: throw away the leftover backlog rather than carrying it into the next frames.
    if (n === this.maxSteps) this.accumulator = 0;
    this.elapsed += n * this.step;
    return n;
  }

  /**
   * How far the leftover time is towards the next step, from 0 to 1. Drawing code can use it to place things
   * part-way between two steps, so motion looks smooth on fast screens.
   */
  /** 0..1: how far between two steps the current frame is, for smooth drawing. @returns {number} */
  alpha() { return this.accumulator / this.step; }
}

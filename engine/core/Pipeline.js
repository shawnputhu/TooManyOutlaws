/**
 * PIPELINE — lets many features add their own step to one game function (update, render, onKey...) in a set order.
 *
 * The problem it solves, in simple terms: the game has one "update" function that runs every frame, but dozens
 * of features (the Hotel, Dead-eye, invincibility, lessons...) each need to do something during it. Without
 * this, each feature would replace update() with its own version that calls the old one, a chain that's hard
 * to see and easy to break. A pipeline keeps a visible, sorted list of steps instead.
 *
 * Two kinds of step:
 *   after(name, order, fn)  — runs once the inner work is done, with the same inputs. "Do this too."
 *   around(name, order, fn) — gets `next` (everything inside it) and decides whether, when and how to call it.
 *                             It can do work before, after, or instead ("in the Hotel, don't run the campaign's").
 * `order` is the step's position: lower numbers sit closer to the core function, higher numbers wrap outside.
 * Picture layers of an onion around the core function, the highest order on the outside.
 *
 * C# equivalent: a class holding a sorted List<PipelineStage>; `around` = Func<Next, args, result>.
 */
export class Pipeline {
  /**
   * @param {string} name   what this pipeline runs, e.g. "update"
   * @param {Function} core the innermost function
   */
  constructor(name, core) {
    // The pipeline's name, for error messages and debugging.
    /** @type {string} */ this.name = name;
    // The original function at the centre of the onion.
    /** @type {Function} */ this.core = core;
    // Every step added: its name, position, kind, the function to run, and whether it's switched on.
    /** @type {{name:string, order:number, kind:'after'|'around', fn:Function, enabled:boolean}[]} */
    this.stages = [];
    // The ready-to-run chain, built from the steps the first time it's needed. Building it once (instead of
    // sorting the steps every frame) keeps it fast. Set back to null whenever the steps change, to rebuild.
    /** @type {Function|null} */ this._compiled = null;
  }

  /** Adds a step that wraps the inner work: fn(next, ...inputs). */
  /** A system that wraps the inner work: fn(next, ...args). @returns {Pipeline} */
  around(name, order, fn) { return this._add(name, order, 'around', fn); }

  /** Adds a step that runs after the inner work, with the same inputs: fn(...inputs). */
  /** A system that runs after the inner work with the same arguments: fn(...args). @returns {Pipeline} */
  after(name, order, fn) { return this._add(name, order, 'after', fn); }

  /** Switches a step off or back on by name (it stays in the list). Handy for testing one feature at a time. */
  /** @param {string} name @param {boolean} on */
  setEnabled(name, on) { const s = this.stages.find(q => q.name === name); if (s) { s.enabled = on; this._compiled = null; } }

  /** Takes a step out completely. */
  /** @param {string} name */
  remove(name) { this.stages = this.stages.filter(q => q.name !== name); this._compiled = null; }

  /** The steps as readable text, innermost first, e.g. "7801:around:078_invulnerable". For debugging. */
  /** Names in run order, innermost first. @returns {string[]} */
  list() { return this._sorted().map(s => `${s.order}:${s.kind}:${s.name}${s.enabled ? '' : ' (off)'}`); }

  /** Runs the whole chain with these inputs (building it first if the steps changed). */
    run(...args) { return (this._compiled || this._compile())(...args); }

  /** Shared by around() and after(): checks the step, stores it and marks the chain for rebuilding. */
  _add(name, order, kind, fn) {
    if (typeof fn !== 'function') throw new Error(`Pipeline ${this.name}: stage ${name} has no function`);
    // Names must be unique, so a feature can't accidentally add itself twice.
    if (this.stages.some(s => s.name === name)) throw new Error(`Pipeline ${this.name}: stage ${name} already exists`);
    this.stages.push({ name, order, kind, fn, enabled: true });
    this._compiled = null;
    return this; // so calls can be chained: p.after(...).around(...)
  }

  /** A copy of the steps sorted by position (lowest first), leaving the original list alone. */
  _sorted() { return this.stages.slice().sort((a, b) => a.order - b.order); }

  /**
   * Builds the onion, from the core outwards.
   * - Start with f = the core function.
   * - Going up the sorted steps: "after" steps are collected in a small group; when an "around" step comes
   *   (or at the end) the group is folded in, so the new f = "run the old f, then each collected step".
   * - An "around" step becomes the new f = "call the step, handing it the old f as `next`".
   * The result is one function that runs everything in the right order.
   */
  _compile() {
    const core = this.core;
    let f = (...a) => core(...a);   // the chain so far (starts as just the core)
    let posts = [];                 // "after" steps waiting to be folded in
    // Fold the waiting "after" steps around the current chain.
    const flush = () => {
      if (!posts.length) return;
      const inner = f, list = posts;
      f = (...a) => { const r = inner(...a); for (let i = 0; i < list.length; i++) list[i](...a); return r; };
      posts = [];
    };
    for (const s of this._sorted()) {
      if (!s.enabled) continue;                               // switched-off steps are skipped
      if (s.kind === 'after') { posts.push(s.fn); continue; }
      flush();                                                // "after" steps below this one go inside it
      const inner = f, fn = s.fn;
      f = (...a) => fn(inner, ...a);                          // wrap: the step gets the inner chain as `next`
    }
    flush();
    this._compiled = f;
    return f;
  }
}

/** PIPELINE REGISTRY — the list of every pipeline in the game, looked up by name ("update", "render"...). */
export class PipelineRegistry {
  // name -> pipeline
  constructor() { /** @type {Map<string, Pipeline>} */ this.map = new Map(); }
  /** Creates a pipeline around a core function and files it under a name. */
  /** @param {string} name @param {Function} core @returns {Pipeline} */
  define(name, core) { const p = new Pipeline(name, core); this.map.set(name, p); return p; }
  /** Finds a pipeline by name; a wrong name is an error, so typos show up straight away. */
  /** @param {string} name @returns {Pipeline} */
  get(name) { const p = this.map.get(name); if (!p) throw new Error(`No pipeline named ${name}`); return p; }
  /** Every pipeline name, for debugging. */
  /** @returns {string[]} */
  names() { return [...this.map.keys()]; }
}

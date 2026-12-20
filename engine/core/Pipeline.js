/**
 * Pipeline: one game function (update, render, onKey ...) run as an ordered list of named systems.
 *
 * Each system either runs AFTER the inner work (`after`) or AROUND it (`around`, receiving `next`), and its
 * `order` decides where it sits: lower order = closer to the core function. This is the explicit, inspectable
 * replacement for wrapping a function by reassigning it.
 *
 * C# equivalent: a class holding a sorted List<PipelineStage>; `around` = Func<Next, args, result>.
 */
export class Pipeline {
  /**
   * @param {string} name   what this pipeline runs, e.g. "update"
   * @param {Function} core the innermost function
   */
  constructor(name, core) {
    /** @type {string} */ this.name = name;
    /** @type {Function} */ this.core = core;
    /** @type {{name:string, order:number, kind:'after'|'around', fn:Function, enabled:boolean}[]} */
    this.stages = [];
    /** @type {Function|null} */ this._compiled = null;
  }

  /** A system that wraps the inner work: fn(next, ...args). @returns {Pipeline} */
  around(name, order, fn) { return this._add(name, order, 'around', fn); }

  /** A system that runs after the inner work with the same arguments: fn(...args). @returns {Pipeline} */
  after(name, order, fn) { return this._add(name, order, 'after', fn); }

  /** @param {string} name @param {boolean} on */
  setEnabled(name, on) { const s = this.stages.find(q => q.name === name); if (s) { s.enabled = on; this._compiled = null; } }

  /** @param {string} name */
  remove(name) { this.stages = this.stages.filter(q => q.name !== name); this._compiled = null; }

  /** Names in run order, innermost first. @returns {string[]} */
  list() { return this._sorted().map(s => `${s.order}:${s.kind}:${s.name}${s.enabled ? '' : ' (off)'}`); }

  /** Runs the pipeline. */
  run(...args) { return (this._compiled || this._compile())(...args); }

  _add(name, order, kind, fn) {
    if (typeof fn !== 'function') throw new Error(`Pipeline ${this.name}: stage ${name} has no function`);
    if (this.stages.some(s => s.name === name)) throw new Error(`Pipeline ${this.name}: stage ${name} already exists`);
    this.stages.push({ name, order, kind, fn, enabled: true });
    this._compiled = null;
    return this;
  }

  _sorted() { return this.stages.slice().sort((a, b) => a.order - b.order); }

  _compile() {
    const core = this.core;
    let f = (...a) => core(...a);
    let posts = [];
    const flush = () => {
      if (!posts.length) return;
      const inner = f, list = posts;
      f = (...a) => { const r = inner(...a); for (let i = 0; i < list.length; i++) list[i](...a); return r; };
      posts = [];
    };
    for (const s of this._sorted()) {
      if (!s.enabled) continue;
      if (s.kind === 'after') { posts.push(s.fn); continue; }
      flush();
      const inner = f, fn = s.fn;
      f = (...a) => fn(inner, ...a);
    }
    flush();
    this._compiled = f;
    return f;
  }
}

/** Every pipeline in the game, by name. */
export class PipelineRegistry {
  constructor() { /** @type {Map<string, Pipeline>} */ this.map = new Map(); }
  /** @param {string} name @param {Function} core @returns {Pipeline} */
  define(name, core) { const p = new Pipeline(name, core); this.map.set(name, p); return p; }
  /** @param {string} name @returns {Pipeline} */
  get(name) { const p = this.map.get(name); if (!p) throw new Error(`No pipeline named ${name}`); return p; }
  /** @returns {string[]} */
  names() { return [...this.map.keys()]; }
}

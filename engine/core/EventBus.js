/**
 * EventBus: systems announce what happened (a typed event object) and others listen, instead of calling or
 * wrapping each other. Listeners run in priority order (higher first), then in the order they subscribed.
 *
 * C# equivalent: Dictionary<Type, List<Listener>>; events are classes or structs.
 */
export class EventBus {
  constructor() {
    /** @type {Map<Function, {fn:Function, priority:number, seq:number}[]>} */
    this.listeners = new Map();
    this._seq = 0;
    /** @type {number} how deep emit() calls are nested, to catch runaway loops */
    this._depth = 0;
  }

  /**
   * @template T
   * @param {new (...a:any[]) => T} type event class
   * @param {(e:T) => void} fn
   * @param {number} [priority=0]
   * @returns {() => void} call to stop listening
   */
  on(type, fn, priority = 0) {
    const list = this.listeners.get(type) || [];
    list.push({ fn, priority, seq: this._seq++ });
    list.sort((a, b) => b.priority - a.priority || a.seq - b.seq);
    this.listeners.set(type, list);
    return () => this.off(type, fn);
  }

  /** Listens for one event only. */
  once(type, fn, priority = 0) { const stop = this.on(type, e => { stop(); fn(e); }, priority); return stop; }

  /** @param {Function} type @param {Function} fn */
  off(type, fn) { const list = this.listeners.get(type); if (list) this.listeners.set(type, list.filter(l => l.fn !== fn)); }

  /**
   * Sends an event to every listener of its class. A listener can set `e.handled = true` to stop the rest.
   * @template T @param {T} e @returns {T}
   */
  emit(e) {
    const list = this.listeners.get(/** @type {any} */ (e).constructor);
    if (!list || !list.length) return e;
    if (++this._depth > 32) { this._depth = 0; throw new Error(`EventBus: events nested too deep (${e.constructor.name})`); }
    try { for (const l of list.slice()) { l.fn(e); if (/** @type {any} */ (e).handled) break; } }
    finally { this._depth--; }
    return e;
  }

  /** @param {Function} type @returns {number} */
  count(type) { return (this.listeners.get(type) || []).length; }

  clear() { this.listeners.clear(); }
}

/**
 * EVENT BUS — a message board. One part of the game announces something that happened ("an outlaw died",
 * "the player was hurt") by posting an event, and any part that cares listens for that kind of event.
 *
 * Why: the part that announces doesn't need to know who's listening. Adding a sound, an achievement or a stat
 * for "outlaw died" means adding a listener, without touching the outlaw code.
 *
 * Event kinds are classes (e.g. class OutlawDied { constructor(id) { this.id = id; } }); listeners sign up per class.
 * Listeners run in priority order (higher first), then in the order they signed up.
 *
 * C# equivalent: Dictionary<Type, List<Listener>>; events are classes or structs.
 */
export class EventBus {
  constructor() {
    // For each kind of event, its listeners: the function to call, its priority, and a sign-up number.
    /** @type {Map<Function, {fn:Function, priority:number, seq:number}[]>} */
    this.listeners = new Map();
    // A counter giving each sign-up a number, so equal priorities keep their sign-up order.
    this._seq = 0;
    // How many announcements are currently running inside each other. A listener can announce another event,
    // which is fine, but if that loops forever the game would freeze; past 32 deep we stop with an error instead.
    /** @type {number} how deep emit() calls are nested, to catch runaway loops */
    this._depth = 0;
  }

  /**
   * Signs up to hear one kind of event. Returns a function you call to stop listening.
   * Example: const stop = bus.on(OutlawDied, e => score += 100);  ...later: stop();
   */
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
    // Highest priority first; for equal priority, whoever signed up first.
    list.sort((a, b) => b.priority - a.priority || a.seq - b.seq);
    this.listeners.set(type, list);
    return () => this.off(type, fn);
  }

  /** Signs up for the next event of this kind only, then stops listening by itself. */
    once(type, fn, priority = 0) { const stop = this.on(type, e => { stop(); fn(e); }, priority); return stop; }

  /** Stops a listener. */
  /** @param {Function} type @param {Function} fn */
  off(type, fn) { const list = this.listeners.get(type); if (list) this.listeners.set(type, list.filter(l => l.fn !== fn)); }

  /**
   * Announces an event to every listener of its kind, in order. A listener can set `e.handled = true` to say
   * "I've dealt with it", and the rest are skipped (useful when, say, a shield should absorb a hit).
   * Returns the event, so the announcer can read anything listeners wrote into it.
   */
  /**
   * Sends an event to every listener of its class. A listener can set `e.handled = true` to stop the rest.
   * @template T @param {T} e @returns {T}
   */
  emit(e) {
    const list = this.listeners.get(/** @type {any} */ (e).constructor); // the event's class picks the listeners
    if (!list || !list.length) return e;
    if (++this._depth > 32) { this._depth = 0; throw new Error(`EventBus: events nested too deep (${e.constructor.name})`); }
    // list.slice() runs over a copy, so a listener that signs up or stops during the announcement can't upset the loop.
    // `finally` makes sure the depth count goes back down even if a listener crashes.
    try { for (const l of list.slice()) { l.fn(e); if (/** @type {any} */ (e).handled) break; } }
    finally { this._depth--; }
    return e;
  }

  /** How many listeners a kind of event has (for tests and debugging). */
  /** @param {Function} type @returns {number} */
  count(type) { return (this.listeners.get(type) || []).length; }

  /** Removes every listener of every kind. */
  clear() { this.listeners.clear(); }
}

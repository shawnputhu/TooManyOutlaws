/**
 * SCREEN STACK — keeps track of which screen is showing: the main menu, playing, the journal, the pause menu...
 *
 * Screens pile up like plates. Playing is at the bottom; pausing puts the pause menu on top; closing it takes the
 * top plate off and you're back to playing exactly where you were. The bottom plate is the "base": what the game
 * is doing right now, whatever overlays sit above it.
 * Each screen is told when it opens (enter), closes (exit), and each frame to update and draw.
 *
 * C# equivalent: a Stack<IScreen>; Unity: additive scenes or a UI state machine.
 */

/** SCREEN — the template for one screen. A real screen overrides the methods it needs. */
export class Screen {
  // Its name, e.g. 'menu', 'play', 'pause'.
  /** @param {string} id */ constructor(id) { /** @type {string} */ this.id = id; }
  // Called when the screen opens; `data` is anything the opener wants to pass in.
  /** @param {any} [data] */ enter(data) {}
  // Called when the screen closes.
  exit() {}
  // Called every frame while it's the top screen. dt = seconds since the last frame.
  /** @param {number} dt */ update(dt) {}
  // Draws the screen. g is the canvas drawing context.
  /** @param {any} g drawing context */ draw(g) {}
  // "See-through": true for overlays like the pause menu, so the screen underneath is still drawn behind them.
  /** @returns {boolean} true when screens under this one should still draw (overlays) */ get transparent() { return false; }
}

/** The event announced whenever the showing screen changes, e.g. from 'play' to 'pause' (music listens for it). */
export class ScreenChanged { /** @param {string|null} from @param {string|null} to */ constructor(from, to) { this.from = from; this.to = to; } }

/** SCREEN STACK — the pile itself, plus the list of known screens. */
export class ScreenStack {
  /**
   * events: the message board to announce screen changes on.
   * opts.fallback: makes a basic screen on the spot for a name nobody registered, so older parts of the game
   * that just set a name still work.
   */
  /**
   * @param {import('./EventBus.js').EventBus} events
   * @param {{fallback?:(id:string)=>Screen}} [opts] fallback makes a screen for an id nobody registered
   */
  constructor(events, opts = {}) {
    this.events = events;
    // The pile: index 0 is the bottom (the base), the last one is the top (what has the player's attention).
    /** @type {Screen[]} */ this.stack = [];
    // Every known screen by name, created once and reused.
    /** @type {Map<string, Screen>} */ this.screens = new Map();
    this.fallback = opts.fallback || null; }

  /** Adds a screen to the known list. */
  /** @param {Screen} s */ register(s) { this.screens.set(s.id, s); return s; }
  /** The top screen (or null if none). */
  /** @returns {Screen|null} */ get top() { return this.stack[this.stack.length - 1] || null; }
  /** The top screen's name. */
  /** @returns {string|null} */ get id() { return this.top ? this.top.id : null; }

  /** Clears the pile (closing every screen) and opens one screen, e.g. going back to the main menu. */
    go(id, data) { const from = this.id; while (this.stack.length) this.stack.pop().exit(); this._push(id, data); this.events.emit(new ScreenChanged(from, id)); }
  /** Puts a screen on top of the pile, e.g. opening the pause menu over play. */
    push(id, data) { const from = this.id; this._push(id, data); this.events.emit(new ScreenChanged(from, id)); }
  /** Takes the top screen off, e.g. closing the pause menu. */
    pop() { const from = this.id; const s = this.stack.pop(); if (s) s.exit(); this.events.emit(new ScreenChanged(from, this.id)); }

  /** The bottom screen's name: what the game is doing (menu, play, hotel...) whatever sits on top. */
    get base() { return this.stack.length ? this.stack[0].id : null; }

  /** Swaps the bottom screen but keeps overlays above it, e.g. switching from the menu to play. Same screen again: no change. */
    setBase(id, data) {
    const from = this.base; if (from === id) return;
    if (this.stack.length) this.stack[0].exit();
    const s = this._screen(id); if (this.stack.length) this.stack[0] = s; else this.stack.push(s); s.enter(data);
    this.events.emit(new ScreenChanged(from, id));
  }

  /** True if a screen is anywhere in the pile. */
  /** Whether a screen is anywhere on the stack. @param {string} id */
  has(id) { return this.stack.some(s => s.id === id); }

  /** Takes one screen out from wherever it is in the pile (not just the top). */
  /** Takes a screen out wherever it is (closing an overlay that is not on top). @param {string} id */
  remove(id) { const i = this.stack.findIndex(s => s.id === id); if (i < 0) return; const from = this.id; const [s] = this.stack.splice(i, 1); s.exit(); this.events.emit(new ScreenChanged(from, this.id)); }

  /** Updates only the top screen: screens underneath are frozen (that's what makes pause pause). */
  /** @param {number} dt */ update(dt) { const t = this.top; if (t) t.update(dt); }
  /**
   * Draws the pile bottom-up, starting from the lowest screen that can be seen: walk down from the top while
   * screens are see-through, then draw from there upwards. A solid screen hides everything under it, so those
   * aren't drawn at all (saves work).
   */
    draw(g) { let i = this.stack.length - 1; while (i > 0 && this.stack[i].transparent) i--; for (; i < this.stack.length; i++) this.stack[i].draw(g); }

  /** Shared by go() and push(): finds the screen, puts it on top and tells it it opened. */
  _push(id, data) { const s = this._screen(id); this.stack.push(s); s.enter(data); }
  /** Finds a screen by name, making a basic one with `fallback` if allowed; otherwise a wrong name is an error. */
  _screen(id) { let s = this.screens.get(id); if (!s && this.fallback) s = this.register(this.fallback(id)); if (!s) throw new Error(`No screen named ${id}`); return s; }
}

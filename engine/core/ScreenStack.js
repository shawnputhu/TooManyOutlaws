/**
 * ScreenStack: which screen is showing (menu, play, journal, pause ...). Screens stack, so a pause menu or a
 * dialog sits on top of play and returns to it. Each screen gets enter/exit/update/draw calls.
 *
 * C# equivalent: a Stack<IScreen>; Unity: additive scenes or a UI state machine.
 */
export class Screen {
  /** @param {string} id */ constructor(id) { /** @type {string} */ this.id = id; }
  /** @param {any} [data] */ enter(data) {}
  exit() {}
  /** The bottom screen (menu, play, journal ...): what the screen "is", with overlays such as pause above it. */
  get base() { return this.stack.length ? this.stack[0].id : null; }

  /** Swaps the bottom screen and keeps any overlays above it. Setting the same screen again does nothing. */
  setBase(id, data) {
    const from = this.base; if (from === id) return;
    if (this.stack.length) this.stack[0].exit();
    const s = this._screen(id); if (this.stack.length) this.stack[0] = s; else this.stack.push(s); s.enter(data);
    this.events.emit(new ScreenChanged(from, id));
  }

  /** Whether a screen is anywhere on the stack. @param {string} id */
  has(id) { return this.stack.some(s => s.id === id); }

  /** Takes a screen out wherever it is (closing an overlay that is not on top). @param {string} id */
  remove(id) { const i = this.stack.findIndex(s => s.id === id); if (i < 0) return; const from = this.id; const [s] = this.stack.splice(i, 1); s.exit(); this.events.emit(new ScreenChanged(from, this.id)); }

  /** @param {number} dt */ update(dt) {}
  /** @param {any} g drawing context */ draw(g) {}
  /** @returns {boolean} true when screens under this one should still draw (overlays) */ get transparent() { return false; }
}

export class ScreenChanged { /** @param {string|null} from @param {string|null} to */ constructor(from, to) { this.from = from; this.to = to; } }

export class ScreenStack {
  /**
   * @param {import('./EventBus.js').EventBus} events
   * @param {{fallback?:(id:string)=>Screen}} [opts] fallback makes a screen for an id nobody registered
   */
  constructor(events, opts = {}) { this.events = events; /** @type {Screen[]} */ this.stack = []; /** @type {Map<string, Screen>} */ this.screens = new Map(); this.fallback = opts.fallback || null; }

  /** @param {Screen} s */ register(s) { this.screens.set(s.id, s); return s; }
  /** @returns {Screen|null} */ get top() { return this.stack[this.stack.length - 1] || null; }
  /** @returns {string|null} */ get id() { return this.top ? this.top.id : null; }

  /** Replaces the whole stack with one screen. */
  go(id, data) { const from = this.id; while (this.stack.length) this.stack.pop().exit(); this._push(id, data); this.events.emit(new ScreenChanged(from, id)); }
  /** Puts a screen on top (pause menu, dialog). */
  push(id, data) { const from = this.id; this._push(id, data); this.events.emit(new ScreenChanged(from, id)); }
  /** Removes the top screen. */
  pop() { const from = this.id; const s = this.stack.pop(); if (s) s.exit(); this.events.emit(new ScreenChanged(from, this.id)); }

  /** The bottom screen (menu, play, journal ...): what the screen "is", with overlays such as pause above it. */
  get base() { return this.stack.length ? this.stack[0].id : null; }

  /** Swaps the bottom screen and keeps any overlays above it. Setting the same screen again does nothing. */
  setBase(id, data) {
    const from = this.base; if (from === id) return;
    if (this.stack.length) this.stack[0].exit();
    const s = this._screen(id); if (this.stack.length) this.stack[0] = s; else this.stack.push(s); s.enter(data);
    this.events.emit(new ScreenChanged(from, id));
  }

  /** Whether a screen is anywhere on the stack. @param {string} id */
  has(id) { return this.stack.some(s => s.id === id); }

  /** Takes a screen out wherever it is (closing an overlay that is not on top). @param {string} id */
  remove(id) { const i = this.stack.findIndex(s => s.id === id); if (i < 0) return; const from = this.id; const [s] = this.stack.splice(i, 1); s.exit(); this.events.emit(new ScreenChanged(from, this.id)); }

  /** @param {number} dt */ update(dt) { const t = this.top; if (t) t.update(dt); }
  /** Draws from the lowest visible screen up. */
  draw(g) { let i = this.stack.length - 1; while (i > 0 && this.stack[i].transparent) i--; for (; i < this.stack.length; i++) this.stack[i].draw(g); }

  _push(id, data) { const s = this._screen(id); this.stack.push(s); s.enter(data); }
  _screen(id) { let s = this.screens.get(id); if (!s && this.fallback) s = this.register(this.fallback(id)); if (!s) throw new Error(`No screen named ${id}`); return s; }
}

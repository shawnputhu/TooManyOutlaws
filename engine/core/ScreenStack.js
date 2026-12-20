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
  /** @param {number} dt */ update(dt) {}
  /** @param {any} g drawing context */ draw(g) {}
  /** @returns {boolean} true when screens under this one should still draw (overlays) */ get transparent() { return false; }
}

export class ScreenChanged { /** @param {string|null} from @param {string|null} to */ constructor(from, to) { this.from = from; this.to = to; } }

export class ScreenStack {
  /** @param {import('./EventBus.js').EventBus} events */
  constructor(events) { this.events = events; /** @type {Screen[]} */ this.stack = []; /** @type {Map<string, Screen>} */ this.screens = new Map(); }

  /** @param {Screen} s */ register(s) { this.screens.set(s.id, s); return s; }
  /** @returns {Screen|null} */ get top() { return this.stack[this.stack.length - 1] || null; }
  /** @returns {string|null} */ get id() { return this.top ? this.top.id : null; }

  /** Replaces the whole stack with one screen. */
  go(id, data) { const from = this.id; while (this.stack.length) this.stack.pop().exit(); this._push(id, data); this.events.emit(new ScreenChanged(from, id)); }
  /** Puts a screen on top (pause menu, dialog). */
  push(id, data) { const from = this.id; this._push(id, data); this.events.emit(new ScreenChanged(from, id)); }
  /** Removes the top screen. */
  pop() { const from = this.id; const s = this.stack.pop(); if (s) s.exit(); this.events.emit(new ScreenChanged(from, this.id)); }

  /** @param {number} dt */ update(dt) { const t = this.top; if (t) t.update(dt); }
  /** Draws from the lowest visible screen up. */
  draw(g) { let i = this.stack.length - 1; while (i > 0 && this.stack[i].transparent) i--; for (; i < this.stack.length; i++) this.stack[i].draw(g); }

  _push(id, data) { const s = this.screens.get(id); if (!s) throw new Error(`No screen named ${id}`); this.stack.push(s); s.enter(data); }
}

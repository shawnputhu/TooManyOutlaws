/**
 * InputActions: game code asks about actions ("fire", "popOut", "reload"), never about keys.
 * Bindings map physical inputs (key codes, mouse buttons, touch buttons) to actions and can be remapped and saved.
 *
 * C# equivalent: Unity's Input System InputActionAsset / InputAction, or a Dictionary<string, List<string>>.
 */
export class ActionPressed { /** @param {string} action @param {string} source */ constructor(action, source) { this.action = action; this.source = source; this.handled = false; } }
export class ActionReleased { /** @param {string} action @param {string} source */ constructor(action, source) { this.action = action; this.source = source; this.handled = false; } }

export class InputActions {
  /**
   * @param {import('./EventBus.js').EventBus} events
   * @param {Record<string, string[]>} defaults action -> bindings, e.g. { popOut: ['KeyW'], fire: ['Mouse0'] }
   */
  constructor(events, defaults = {}) {
    this.events = events;
    /** @type {Record<string, string[]>} */ this.defaults = JSON.parse(JSON.stringify(defaults));
    /** @type {Record<string, string[]>} */ this.bindings = JSON.parse(JSON.stringify(defaults));
    /** @type {Set<string>} actions held right now */ this.down = new Set();
  }

  /** @param {string} input e.g. 'KeyW' @returns {string[]} actions bound to it */
  actionsFor(input) { const out = []; for (const a in this.bindings) if (this.bindings[a].includes(input)) out.push(a); return out; }

  /** @param {string} action @returns {string[]} */
  inputsFor(action) { return (this.bindings[action] || []).slice(); }

  /** Rebinds an action to one input, freeing that input from any other action. */
  rebind(action, input) { for (const a in this.bindings) this.bindings[a] = this.bindings[a].filter(i => i !== input); this.bindings[action] = [input]; }

  reset() { this.bindings = JSON.parse(JSON.stringify(this.defaults)); }

  /** Call from the platform layer when a physical input goes down. @returns {boolean} whether any action used it */
  press(input) {
    let used = false;
    for (const a of this.actionsFor(input)) { if (!this.down.has(a)) { this.down.add(a); const e = this.events.emit(new ActionPressed(a, input)); used = used || e.handled; } }
    return used;
  }

  /** Call when a physical input goes up. */
  release(input) { for (const a of this.actionsFor(input)) if (this.down.delete(a)) this.events.emit(new ActionReleased(a, input)); }

  /** @param {string} action @returns {boolean} */
  isDown(action) { return this.down.has(action); }

  /** @returns {string} saved form */ save() { return JSON.stringify(this.bindings); }
  /** @param {string} json */ load(json) { try { const b = JSON.parse(json); for (const a in this.defaults) if (Array.isArray(b[a])) this.bindings[a] = b[a]; } catch (e) { /* keep current */ } }
}

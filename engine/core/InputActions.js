/**
 * INPUT ACTIONS — the game asks "is the player firing / popping out / reloading?", never "is the W key down?".
 *
 * Why: a list of bindings links physical inputs (keys, mouse buttons, touch buttons) to named actions. The game
 * code only knows the action names, so letting players remap keys, or adding a controller later, means changing
 * the bindings, not the game code. Bindings can be saved with the player's settings.
 *
 * C# equivalent: Unity's Input System InputActionAsset / InputAction, or a Dictionary<string, List<string>>.
 */
/** Announced when an action starts (e.g. 'fire' pressed). `source` is the input that did it, e.g. 'Mouse0'.
 *  A listener can set `handled = true` to say it used the press. */
export class ActionPressed { /** @param {string} action @param {string} source */ constructor(action, source) { this.action = action; this.source = source; this.handled = false; } }
/** Announced when an action stops (the key or button is let go). */
export class ActionReleased { /** @param {string} action @param {string} source */ constructor(action, source) { this.action = action; this.source = source; this.handled = false; } }

export class InputActions {
  /**
   * events: the message board the presses are announced on.
   * defaults: the starting bindings, e.g. { popOut: ['KeyW'], fire: ['Mouse0'] } (one action can have several inputs).
   */
  /**
   * @param {import('./EventBus.js').EventBus} events
   * @param {Record<string, string[]>} defaults action -> bindings, e.g. { popOut: ['KeyW'], fire: ['Mouse0'] }
   */
  constructor(events, defaults = {}) {
    this.events = events;
    // JSON.parse(JSON.stringify(...)) makes a full, separate copy. Without the copy, changing a binding would also
    // change the defaults (they'd be the same object), and "reset to defaults" would stop working.
    // The original bindings, kept for "reset".
    /** @type {Record<string, string[]>} */ this.defaults = JSON.parse(JSON.stringify(defaults));
    // The bindings in use now (the player may have changed them).
    /** @type {Record<string, string[]>} */ this.bindings = JSON.parse(JSON.stringify(defaults));
    // The actions being held right now.
    /** @type {Set<string>} actions held right now */ this.down = new Set();
  }

  /** Which actions an input triggers, e.g. actionsFor('KeyW') -> ['popOut']. */
  /** @param {string} input e.g. 'KeyW' @returns {string[]} actions bound to it */
  actionsFor(input) { const out = []; for (const a in this.bindings) if (this.bindings[a].includes(input)) out.push(a); return out; }

  /** Which inputs trigger an action (a copy, so changing it doesn't change the bindings). Used to show key names. */
  /** @param {string} action @returns {string[]} */
  inputsFor(action) { return (this.bindings[action] || []).slice(); }

  /** Remaps an action to one input. That input is taken off every other action first, so one key never does two things. */
    rebind(action, input) { for (const a in this.bindings) this.bindings[a] = this.bindings[a].filter(i => i !== input); this.bindings[action] = [input]; }

  /** Puts every binding back to the defaults. */
  reset() { this.bindings = JSON.parse(JSON.stringify(this.defaults)); }

  /**
   * Called by the browser layer when a key or button goes down. Each action that input is bound to becomes
   * "held" and is announced, but only if it wasn't already held (a held key repeats in the browser; we want one
   * press). Returns true if any listener used it, so the browser layer can stop the page from also reacting.
   */
  /** Call from the platform layer when a physical input goes down. @returns {boolean} whether any action used it */
  press(input) {
    let used = false;
    for (const a of this.actionsFor(input)) { if (!this.down.has(a)) { this.down.add(a); const e = this.events.emit(new ActionPressed(a, input)); used = used || e.handled; } }
    return used;
  }

  /** Called when a key or button goes up: its actions stop being held and that's announced. */
    release(input) { for (const a of this.actionsFor(input)) if (this.down.delete(a)) this.events.emit(new ActionReleased(a, input)); }

  /** True while an action is held, e.g. isDown('deadEye'). */
  /** @param {string} action @returns {boolean} */
  isDown(action) { return this.down.has(action); }

  /** The bindings as text, to store with the player's settings. */
  /** @returns {string} saved form */ save() { return JSON.stringify(this.bindings); }
  /**
   * Loads saved bindings. Only actions that still exist in the defaults are taken (an action removed in an update
   * is ignored), and damaged save text is ignored, keeping the current bindings rather than crashing.
   */
  /** @param {string} json */ load(json) { try { const b = JSON.parse(json); for (const a in this.defaults) if (Array.isArray(b[a])) this.bindings[a] = b[a]; } catch (e) { /* keep current */ } }
}

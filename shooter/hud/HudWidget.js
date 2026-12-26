/**
 * HUD WIDGETS — the HUD (hearts, timer, money, ammo...) is built from separate pieces called widgets.
 *
 * How it works, in simple terms: each widget draws one piece. It doesn't read the game directly; each frame the
 * mode fills in a plain "view" object (e.g. { hp: 9, time: 83, score: 1200 }) and every widget draws from that.
 * It draws through a "UI kit" (ui): shared helpers for panels, text and rounded boxes, so every widget looks the
 * same. Because widgets only see the view, the same widget works in the campaign, the Hotel, or another game.
 * C#/Unity: a UI prefab with a script that reads a view model.
 */
/** HUD WIDGET — the template each widget is built from. */
export class HudWidget {
  /**
   * id: its name, used to find it ('health', 'timer'...).
   * x, y: where it's drawn (its top-left corner, usually). A mode can move a widget by passing different ones.
   * enabled: a switch the mode can flip to hide it completely (e.g. Dead-eye in modes without it).
   */
  /** @param {string} id @param {{x?:number, y?:number}} [o] */
  constructor(id, o = {}) { /** @type {string} */ this.id = id; /** @type {number} */ this.x = o.x ?? 0; /** @type {number} */ this.y = o.y ?? 0; /** @type {boolean} */ this.enabled = true; }
  /** Should it show this frame? Widgets override this, e.g. the hint banner only shows while a hint is up. */
  /** @param {object} view @returns {boolean} */ visible(view) { return true; }
  /** Draws it. Each widget overrides this. g = canvas, view = this frame's numbers, ui = the drawing helpers. */
  /** @param {any} g @param {object} view @param {object} ui */ draw(g, view, ui) {}
}

/**
 * HUD LAYOUT — one mode's whole HUD: its list of widgets, drawn in order (later ones on top).
 * The campaign's is GAME_HUD, the Hotel's is HOTEL_HUD; they share most widget types.
 */
export class HudLayout {
  // The widgets, in drawing order.
  constructor() { /** @type {HudWidget[]} */ this.widgets = []; }
  // Adds a widget to the end (drawn on top of those before it).
  /** @param {HudWidget} w */ add(w) { this.widgets.push(w); return w; }
  // Finds a widget by its name, e.g. get('deadeye').
  /** @param {string} id */ get(id) { return this.widgets.find(w => w.id === id); }
  // Draws every widget that's switched on and wants to show this frame.
  /** @param {any} g @param {object} view @param {object} ui */
  draw(g, view, ui) { for (const w of this.widgets) if (w.enabled && w.visible(view)) w.draw(g, view, ui); }
}

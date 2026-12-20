/**
 * HUD widgets: each draws one piece of the heads-up display from a plain "view" object, through a UI kit service
 * (panel, text, rounded rectangles), so the same widget works in any mode or game that fills the view.
 * C#/Unity: a UI prefab with a script that reads a view model.
 */
export class HudWidget {
  /** @param {string} id @param {{x?:number, y?:number}} [o] */
  constructor(id, o = {}) { /** @type {string} */ this.id = id; /** @type {number} */ this.x = o.x ?? 0; /** @type {number} */ this.y = o.y ?? 0; /** @type {boolean} */ this.enabled = true; }
  /** @param {object} view @returns {boolean} */ visible(view) { return true; }
  /** @param {any} g @param {object} view @param {object} ui */ draw(g, view, ui) {}
}

/** An ordered set of widgets: draws the visible ones, in order. */
export class HudLayout {
  constructor() { /** @type {HudWidget[]} */ this.widgets = []; }
  /** @param {HudWidget} w */ add(w) { this.widgets.push(w); return w; }
  /** @param {string} id */ get(id) { return this.widgets.find(w => w.id === id); }
  /** @param {any} g @param {object} view @param {object} ui */
  draw(g, view, ui) { for (const w of this.widgets) if (w.enabled && w.visible(view)) w.draw(g, view, ui); }
}

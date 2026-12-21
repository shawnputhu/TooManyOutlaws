/**
 * Game modes as recipes. A recipe names the systems and features the mode uses and its boss, so a new mode (or a new
 * game) is mostly a new recipe:
 *
 *   modes.register({ id: 'hotel', uses: ['cover', 'deadEye', 'powerUps', 'weapons'], boss: 'hampton' });
 *
 * When a mode starts, world systems the recipe does not list are switched off and the ones it lists are switched on
 * (systems are matched by name, e.g. 'InvulnerabilitySystem'), and a ModeStarted event goes out. Code that is not a
 * world system asks `modes.uses('deadEye')`.
 *
 * C# equivalent: a ModeRecipe ScriptableObject (List<string> systems, string boss) and a ModeDirector that enables
 * the matching systems.
 */
export class ModeStarted { constructor(recipe, previous) { this.recipe = recipe; this.previous = previous; } }

export class ModeRegistry {
  /** @param {import('./World.js').World} world */
  constructor(world) { this.world = world; /** @type {Map<string, object>} */ this.recipes = new Map(); /** @type {object|null} */ this.current = null; }

  /** @param {{id:string, name?:string, uses:string[], systems?:string[], boss?:string|null, bossByStage?:boolean}} recipe @returns {ModeRegistry} */
  register(recipe) {
    if (this.recipes.has(recipe.id)) throw new Error(`ModeRegistry: mode ${recipe.id} already exists`);
    this.recipes.set(recipe.id, Object.freeze({ systems: [], boss: null, bossByStage: false, ...recipe, uses: Object.freeze([...recipe.uses]) })); return this;
  }

  /** @param {string} id */ get(id) { return this.recipes.get(id) || null; }
  /** @returns {string|null} */ get id() { return this.current ? this.current.id : null; }

  /** Whether the current mode uses a feature or system. @param {string} name */
  uses(name) { return !!this.current && (this.current.uses.includes(name) || this.current.systems.includes(name)); }

  /** Starts a mode: switches world systems to match the recipe and announces it. Starting the current mode again does nothing. */
  start(id) {
    if (this.current && this.current.id === id) return this.current;
    const r = this.recipes.get(id); if (!r) throw new Error(`No mode named ${id}`);
    const prev = this.current; this.current = r;
    for (const s of this.world.systems) s.enabled = r.systems.includes(s.name);
    this.world.events.emit(new ModeStarted(r, prev ? prev.id : null));
    return r;
  }
}

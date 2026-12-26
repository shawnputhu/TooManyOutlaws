/**
 * MODES — each game mode (the Campaign Trail, Hotel Highscore, the range, lessons...) is described by a recipe:
 * which shared features and systems it uses, and which boss it has.
 *
 *   modes.register({ id: 'hotel', uses: ['cover', 'deadEye', 'powerUps', 'weapons'], boss: 'hampton' });
 *
 * Why: a new mode is mostly a new recipe rather than new code. When a mode starts, the world's systems are
 * switched on or off to match its recipe (matched by name, e.g. 'InvulnerabilitySystem'), and a ModeStarted
 * event is announced. Code that isn't a world system just asks `modes.uses('deadEye')` before doing its thing.
 *
 * C# equivalent: a ModeRecipe ScriptableObject (List<string> systems, string boss) and a ModeDirector that enables
 * the matching systems.
 */
/** Announced when a mode starts: the new mode's recipe, and the id of the mode before it (or null). */
export class ModeStarted { constructor(recipe, previous) { this.recipe = recipe; this.previous = previous; } }

/** MODE REGISTRY — the list of mode recipes and which one is running. */
export class ModeRegistry {
  // world: the game world, whose systems get switched on/off. recipes: id -> recipe. current: the running mode's recipe.
  /** @param {import('./World.js').World} world */
  constructor(world) { this.world = world; /** @type {Map<string, object>} */ this.recipes = new Map(); /** @type {object|null} */ this.current = null; }

  /**
   * Adds a recipe. Missing parts get defaults (no systems, no boss). Object.freeze locks the recipe so nothing can
   * change it by accident while the game runs: recipes are fixed descriptions, not live state.
   *   uses: shared features the mode turns on ('cover', 'deadEye'...)
   *   systems: world systems to run (by class name)
   *   boss / bossByStage: the mode's boss, or "each stage has its own" (the campaign)
   */
  /** @param {{id:string, name?:string, uses:string[], systems?:string[], boss?:string|null, bossByStage?:boolean}} recipe @returns {ModeRegistry} */
  register(recipe) {
    if (this.recipes.has(recipe.id)) throw new Error(`ModeRegistry: mode ${recipe.id} already exists`);
    this.recipes.set(recipe.id, Object.freeze({ systems: [], boss: null, bossByStage: false, ...recipe, uses: Object.freeze([...recipe.uses]) })); return this;
  }

  /** A recipe by id (or null). */
  /** @param {string} id */ get(id) { return this.recipes.get(id) || null; }
  /** The running mode's id (or null). */
  /** @returns {string|null} */ get id() { return this.current ? this.current.id : null; }

  /** True if the running mode uses a feature or system, e.g. uses('deadEye'). */
  /** Whether the current mode uses a feature or system. @param {string} name */
  uses(name) { return !!this.current && (this.current.uses.includes(name) || this.current.systems.includes(name)); }

  /** Starts a mode: each world system is switched on only if the recipe lists it, then the change is announced. */
    start(id) {
    if (this.current && this.current.id === id) return this.current;
    const r = this.recipes.get(id); if (!r) throw new Error(`No mode named ${id}`);
    const prev = this.current; this.current = r;
    for (const s of this.world.systems) s.enabled = r.systems.includes(s.name);
    this.world.events.emit(new ModeStarted(r, prev ? prev.id : null));
    return r;
  }
}

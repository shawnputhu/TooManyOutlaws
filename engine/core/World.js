import { EventBus } from './EventBus.js';

/**
 * WORLD — the container that holds every "thing" in the game and runs the rules that act on them.
 *
 * The idea in simple terms (called an "entity-component-system", or ECS):
 *   Entity    = just an ID number, like a name tag. The player is entity 5, an outlaw is entity 12, and so on.
 *   Component = a small box of data stuck onto an entity: Health {current, max}, Cover {amount, target}, etc.
 *               An entity can carry one box of each kind. What an entity "is" comes from which boxes it carries.
 *   System    = a rule that runs every frame over all entities carrying certain boxes. Example: the
 *               InvulnerabilitySystem counts down the timer on every entity that has an Invulnerable box.
 *
 * Why build it this way: data and rules stay separate, so new behaviour is a new box or a new system, without
 * editing a big "Player" class. It also maps directly onto Unity.
 *
 * C# equivalent: World owns Dictionary<Type, Dictionary<int, IComponent>> stores and a sorted List<GameSystem>.
 * In Unity DOTS: EntityManager + SystemBase; in GameObject style: GameObjects + MonoBehaviours + managers.
 */
export class World {
  constructor() {
    // The ID the next new entity will get. Starts at 1 because 0 is kept to mean "no entity".
    /** @type {number} next entity id; 0 is never used, so 0 can mean "no entity" */
    this._next = 1;
    // Every entity ID that currently exists.
    /** @type {Set<number>} */ this.entities = new Set();
    // The data boxes, filed by kind: for each component class, a list of "entity ID -> its box of that kind".
    // Filing by kind makes "every entity with Health" a quick lookup.
    /** @type {Map<Function, Map<number, object>>} component class -> (entity -> component) */
    this.stores = new Map();
    // The rules (systems), kept sorted so they always run in the same order.
    /** @type {GameSystem[]} */ this.systems = [];
    // A message board: one part of the game posts "outlaw died", others that care can listen. See EventBus.js.
    /** @type {EventBus} */ this.events = new EventBus();
    // Shared helpers found by name (audio, saving, input...), so systems don't need to import them directly.
    /** @type {Map<string, any>} named services (audio, save, input ...) */ this.services = new Map();
    // Entities asked to be removed during this frame. They're removed at the end of the frame, because removing
    // something while a rule is still looping over the list can make the loop skip or crash.
    /** @type {number[]} entities waiting to be destroyed at the end of the frame */ this._doomed = [];
    // How many seconds of game time this world has run.
    /** @type {number} total time simulated, seconds */ this.time = 0;
  }

  // ---- entities: creating and removing things ----

  /** Makes a new, empty entity (a fresh ID with no data boxes yet) and returns its ID. */
  /** @returns {number} a new entity id */
  createEntity() { const id = this._next++; this.entities.add(id); return id; }

  /**
   * Builds an entity from a recipe (a plain description), for example
   *   { name: 'outlaw', components: { Health: { current: 3, max: 3 }, Transform: { x: 200 } } }
   * `classes` turns each name in the recipe ("Health") into the real class to create.
   * Goal: enemies and props can be described as data (even loaded from a file) instead of written as code.
   */
    spawn(recipe, classes) {
    const id = this.createEntity();
    for (const [name, values] of Object.entries(recipe.components || {})) {
      const C = classes[name];
      // A typo in a recipe should fail loudly now, not cause a confusing bug later.
      if (!C) throw new Error(`Recipe ${recipe.name || '?'}: unknown component ${name}`);
      // Make a box with its default values, then overwrite the ones the recipe gives.
      this.add(id, Object.assign(new C(), values));
    }
    return id;
  }

  /** Asks for an entity to be removed at the end of the frame (the safe way while rules are running). */
    destroy(id) { if (this.entities.has(id)) this._doomed.push(id); }

  /** Removes an entity and all its data boxes immediately. Only use when no rule is looping over entities. */
    destroyNow(id) { for (const s of this.stores.values()) s.delete(id); this.entities.delete(id); }

  /** True while the entity still exists (it hasn't been removed). */
  /** @param {number} id @returns {boolean} */
  alive(id) { return this.entities.has(id); }

  // ---- components: attaching, reading and removing data boxes ----

  /**
   * Attaches a data box to an entity and returns it. The box's class decides which list it is filed in
   * (a Health box goes in the Health list). Attaching a second box of the same kind replaces the first.
   */
  /** @template T @param {number} id @param {T} component @returns {T} */
  add(id, component) {
    if (!this.entities.has(id)) throw new Error(`add: entity ${id} does not exist`);
    const C = component.constructor; // the box's class, e.g. Health
    let store = this.stores.get(C);
    // The first box of a new kind creates that kind's list.
    if (!store) { store = new Map(); this.stores.set(C, store); }
    store.set(id, component);
    return component;
  }

  /** Reads an entity's box of one kind, e.g. world.get(player, Health). Gives undefined if it has none. */
  /** @template T @param {number} id @param {new (...a:any[]) => T} C @returns {T|undefined} */
  get(id, C) { const s = this.stores.get(C); return s ? /** @type {T} */ (s.get(id)) : undefined; }

  /** True if the entity carries a box of this kind. */
  /** @param {number} id @param {Function} C @returns {boolean} */
  has(id, C) { const s = this.stores.get(C); return !!s && s.has(id); }

  /** Takes a box of one kind off an entity (the entity itself stays). */
  /** @param {number} id @param {Function} C */
  remove(id, C) { const s = this.stores.get(C); if (s) s.delete(id); }

  /**
   * Finds every entity that carries ALL the listed kinds of box, e.g. query(Health, Cover).
   * Speed trick: it starts from the shortest list (the rarest kind), so it checks as few entities as possible.
   */
  /**
   * Entities that have every listed component, smallest store first.
   * @param {...Function} classes @returns {number[]}
   */
  query(...classes) {
    if (!classes.length) return [...this.entities]; // no kinds asked for: everything
    const stores = classes.map(C => this.stores.get(C) || new Map()).sort((a, b) => a.size - b.size);
    const out = [];
    // Walk the shortest list; keep the entities that also appear in every other list.
    for (const id of stores[0].keys()) if (stores.every(s => s.has(id))) out.push(id);
    return out;
  }

  // ---- systems: the rules ----

  /** Adds a rule. Rules are re-sorted by their `order` number so lower numbers always run first. */
  /** @param {GameSystem} system @returns {GameSystem} */
  addSystem(system) {
    this.systems.push(system);
    this.systems.sort((a, b) => a.order - b.order);
    system.world = this;     // the rule can find its world later
    system.onCreate(this);   // its one-time setup
    return system;
  }

  /** Finds an added rule by its class, e.g. world.getSystem(InvulnerabilitySystem). */
  /** @template T @param {new (...a:any[]) => T} C @returns {T|undefined} */
  getSystem(C) { return /** @type {any} */ (this.systems.find(s => s instanceof C)); }

  /**
   * One frame of the world: advance the clock, run every switched-on rule once (each given only the entities
   * that carry the boxes it asked for), then remove anything that asked to be destroyed this frame.
   * dt = seconds since the last frame (about 1/60).
   */
  /** Runs every enabled system once, then removes entities destroyed during the frame. @param {number} dt */
  update(dt) {
    this.time += dt;
    for (const s of this.systems) if (s.enabled) s.update(this, dt, s.query.length ? this.query(...s.query) : []);
    this.flush();
  }

  /** Carries out the removals that destroy() queued up. */
    flush() { if (!this._doomed.length) return; for (const id of this._doomed) this.destroyNow(id); this._doomed.length = 0; }

  // ---- services: shared helpers looked up by name ----

  /** Registers a helper under a name, e.g. world.provide('audio', mySoundPlayer). */
  /** @param {string} name @param {any} service */
  provide(name, service) { this.services.set(name, service); return service; }
  /** Gets a helper by name. A missing one is an error, so the mistake shows up straight away. */
  /** @param {string} name */
  service(name) { const s = this.services.get(name); if (!s) throw new Error(`No service named ${name}`); return s; }
}

/**
 * GAME SYSTEM — the template every rule is built from. A rule says which kinds of box it needs (`query`) and
 * what to do with them each frame (`update`). Example:
 *   class Poison extends GameSystem { constructor() { super({ query: [Health] }); }
 *     update(world, dt, ids) { for (const id of ids) world.get(id, Health).current -= dt; } }
 */
export class GameSystem {
  /** @param {{name?:string, order?:number, query?:Function[]}} [o] */
  constructor(o = {}) {
    // A readable name for debugging; defaults to the class name.
    /** @type {string} */ this.name = o.name || this.constructor.name;
    // When it runs compared with other rules: lower numbers go first.
    /** @type {number} lower runs first */ this.order = o.order ?? 0;
    // The kinds of box an entity must carry for this rule to act on it.
    /** @type {Function[]} component classes this system needs */ this.query = o.query || [];
    // Switch to pause just this rule.
    /** @type {boolean} */ this.enabled = true;
    // The world it was added to (filled in by addSystem).
    /** @type {World|null} */ this.world = null;
  }
  /** One-time setup when the rule is added to a world. Override if needed. */
  /** Called once when added to a world. @param {World} world */
  onCreate(world) {}
  /** The rule itself, run every frame. Override this. */
  /** @param {World} world @param {number} dt seconds @param {number[]} entities matching this.query */
  update(world, dt, entities) {}
}

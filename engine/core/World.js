import { EventBus } from './EventBus.js';

/**
 * Entity-component-system world.
 *   Entity    = a number.
 *   Component = a plain data object (an instance of a component class); one of each class per entity.
 *   System    = a GameSystem subclass; declares the component classes it needs and runs over those entities.
 *
 * C# equivalent: World owns Dictionary<Type, Dictionary<int, IComponent>> stores and a sorted List<GameSystem>.
 * In Unity DOTS: EntityManager + SystemBase; in GameObject style: GameObjects + MonoBehaviours + managers.
 */
export class World {
  constructor() {
    /** @type {number} next entity id; 0 is never used, so 0 can mean "no entity" */
    this._next = 1;
    /** @type {Set<number>} */ this.entities = new Set();
    /** @type {Map<Function, Map<number, object>>} component class -> (entity -> component) */
    this.stores = new Map();
    /** @type {GameSystem[]} */ this.systems = [];
    /** @type {EventBus} */ this.events = new EventBus();
    /** @type {Map<string, any>} named services (audio, save, input ...) */ this.services = new Map();
    /** @type {number[]} entities waiting to be destroyed at the end of the frame */ this._doomed = [];
    /** @type {number} total time simulated, seconds */ this.time = 0;
  }

  // ---- entities ----
  /** @returns {number} a new entity id */
  createEntity() { const id = this._next++; this.entities.add(id); return id; }

  /** Builds an entity from a recipe: { components: { ClassName: {field: value} } } and a class lookup. */
  spawn(recipe, classes) {
    const id = this.createEntity();
    for (const [name, values] of Object.entries(recipe.components || {})) {
      const C = classes[name];
      if (!C) throw new Error(`Recipe ${recipe.name || '?'}: unknown component ${name}`);
      this.add(id, Object.assign(new C(), values));
    }
    return id;
  }

  /** Marks an entity for removal at the end of the frame (safe while systems are iterating). */
  destroy(id) { if (this.entities.has(id)) this._doomed.push(id); }

  /** Removes an entity and its components now. */
  destroyNow(id) { for (const s of this.stores.values()) s.delete(id); this.entities.delete(id); }

  /** @param {number} id @returns {boolean} */
  alive(id) { return this.entities.has(id); }

  // ---- components ----
  /** @template T @param {number} id @param {T} component @returns {T} */
  add(id, component) {
    if (!this.entities.has(id)) throw new Error(`add: entity ${id} does not exist`);
    const C = component.constructor;
    let store = this.stores.get(C);
    if (!store) { store = new Map(); this.stores.set(C, store); }
    store.set(id, component);
    return component;
  }

  /** @template T @param {number} id @param {new (...a:any[]) => T} C @returns {T|undefined} */
  get(id, C) { const s = this.stores.get(C); return s ? /** @type {T} */ (s.get(id)) : undefined; }

  /** @param {number} id @param {Function} C @returns {boolean} */
  has(id, C) { const s = this.stores.get(C); return !!s && s.has(id); }

  /** @param {number} id @param {Function} C */
  remove(id, C) { const s = this.stores.get(C); if (s) s.delete(id); }

  /**
   * Entities that have every listed component, smallest store first.
   * @param {...Function} classes @returns {number[]}
   */
  query(...classes) {
    if (!classes.length) return [...this.entities];
    const stores = classes.map(C => this.stores.get(C) || new Map()).sort((a, b) => a.size - b.size);
    const out = [];
    for (const id of stores[0].keys()) if (stores.every(s => s.has(id))) out.push(id);
    return out;
  }

  // ---- systems ----
  /** @param {GameSystem} system @returns {GameSystem} */
  addSystem(system) {
    this.systems.push(system);
    this.systems.sort((a, b) => a.order - b.order);
    system.world = this;
    system.onCreate(this);
    return system;
  }

  /** @template T @param {new (...a:any[]) => T} C @returns {T|undefined} */
  getSystem(C) { return /** @type {any} */ (this.systems.find(s => s instanceof C)); }

  /** Runs every enabled system once, then removes entities destroyed during the frame. @param {number} dt */
  update(dt) {
    this.time += dt;
    for (const s of this.systems) if (s.enabled) s.update(this, dt, s.query.length ? this.query(...s.query) : []);
    this.flush();
  }

  /** Removes entities marked with destroy(). */
  flush() { if (!this._doomed.length) return; for (const id of this._doomed) this.destroyNow(id); this._doomed.length = 0; }

  // ---- services ----
  /** @param {string} name @param {any} service */
  provide(name, service) { this.services.set(name, service); return service; }
  /** @param {string} name */
  service(name) { const s = this.services.get(name); if (!s) throw new Error(`No service named ${name}`); return s; }
}

/** Base class for systems. Override update(); set static-like fields in the constructor. */
export class GameSystem {
  /** @param {{name?:string, order?:number, query?:Function[]}} [o] */
  constructor(o = {}) {
    /** @type {string} */ this.name = o.name || this.constructor.name;
    /** @type {number} lower runs first */ this.order = o.order ?? 0;
    /** @type {Function[]} component classes this system needs */ this.query = o.query || [];
    /** @type {boolean} */ this.enabled = true;
    /** @type {World|null} */ this.world = null;
  }
  /** Called once when added to a world. @param {World} world */
  onCreate(world) {}
  /** @param {World} world @param {number} dt seconds @param {number[]} entities matching this.query */
  update(world, dt, entities) {}
}

import { PlayerTag, Health, Invulnerable, Cover, DeadEye, Wallet, Combo, Loadout, PowerUpStacks } from '../components/PlayerComponents.js';

/**
 * PLAYER BINDING — links a mode's state object (the campaign's G, the Hotel's HT) to a player entity.
 *
 * The problem, in simple terms: the older code keeps the player's data as plain fields, like `G.hp`. The newer
 * code keeps it in data boxes on an entity, like Health.current. Rewriting every line that says `G.hp -= 1` at
 * once would be risky. So instead, each listed field is quietly replaced by a "pass-through": reading `G.hp`
 * reads Health.current, and writing `G.hp = 5` writes Health.current. Old and new code then share one copy of
 * the data, and the old code can be moved over bit by bit. (Programmers call this the "strangler" pattern: the
 * new system grows around the old one until the old one can be removed.)
 * C#: a thin adapter class with properties that forward to components.
 */
// The campaign's links. Each entry is [field on G, data box class, field in the box], e.g. G.hp <-> Health.current.
// Other modes pass their own list (the Hotel's is HOTEL_FIELDS in src/game/080_hotel.js).
export const PLAYER_FIELDS = [['hp', Health, 'current'], ['invT', Invulnerable, 'time'], ['coverT', Cover, 'amount'], ['coverTarget', Cover, 'target'],
  ['score', Wallet, 'score'], ['combo', Combo, 'count'], ['deRun', DeadEye, 'runTime'], ['stars', PowerUpStacks, 'stars'], ['clocks', PowerUpStacks, 'clocks']];

export class PlayerBinding {
  /**
   * world: the game world the player entity lives in.
   * fields: which state fields link to which box fields (defaults to the campaign's list).
   */
  /**
   * @param {import('../../engine/core/World.js').World} world
   * @param {[string, Function, string][]} [fields] which state fields map to which component fields (each mode can have its own)
   */
  constructor(world, fields = PLAYER_FIELDS) {
    this.world = world; this.fields = fields;
    // The player entity's ID (0 = not made yet).
    /** @type {number} */ this.player = 0;
    // The state object currently linked (e.g. this stage's G). A new stage makes a new G, which needs linking again.
    /** @type {object|null} */ this.state = null;
    // The run object currently linked (the campaign's RUN, which carries Dead-eye between stages).
    /** @type {object|null} */ this.run = null; }

  /**
   * Makes sure `state` (and `run`) are linked. Called every frame; it only does work when it's handed a different
   * object than last time (a new stage or run), so the every-frame call costs almost nothing.
   */
    sync(state, run) {
    if (state && state !== this.state) this._bindState(state);
    if (run && run !== this.run && this.player) this._bindRun(run);
  }

  /** The player's box of one kind, e.g. binding.get(DeadEye). */
  /** @template T @param {new () => T} C @returns {T} */
  get(C) { return this.world.get(this.player, C); }

  /**
   * Links a new state object: removes the old player entity, makes a fresh one with every player box, then turns
   * each listed field of the state into a pass-through to its box (keeping the value it already had).
   */
  _bindState(state) {
    if (this.player) this.world.destroyNow(this.player);
    const w = this.world, id = this.player = w.createEntity();
    w.add(id, new PlayerTag());
    for (const C of [Health, Invulnerable, Cover, DeadEye, Wallet, Combo, Loadout, PowerUpStacks]) w.add(id, new C());
    for (const [key, C, field] of this.fields) bindField(state, key, w.get(id, C), field);
    this.state = state; this.run = null; // a new state means the run must be linked again too
  }

  /** Links the run's Dead-eye meter (RUN.deadeye) to the DeadEye box, so the meter carries over between stages. */
  _bindRun(run) { bindField(run, 'deadeye', this.world.get(this.player, DeadEye), 'meter'); this.run = run; }
}

/**
 * Turns obj[key] into a pass-through to comp[field].
 * 1. Copy the value it has now into the box, so nothing is lost. (If the field is already a pass-through, its
 *    current value is read through it.)
 * 2. Replace the field with a getter/setter pair: reading it reads the box, writing it writes the box.
 * "configurable: true" allows linking it again later (the next stage).
 */
export function bindField(obj, key, comp, field) {
  const d = Object.getOwnPropertyDescriptor(obj, key);
  if (d && d.get) { const v = d.get.call(obj); if (v !== undefined) comp[field] = v; }
  else if (obj[key] !== undefined) comp[field] = obj[key];
  Object.defineProperty(obj, key, { get() { return comp[field]; }, set(v) { comp[field] = v; }, enumerable: true, configurable: true });
}

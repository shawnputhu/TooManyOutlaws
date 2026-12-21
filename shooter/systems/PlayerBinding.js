import { PlayerTag, Health, Invulnerable, Cover, DeadEye, Wallet, Combo, Loadout, PowerUpStacks } from '../components/PlayerComponents.js';

/**
 * Makes a player entity the single source of truth for an existing state object's fields.
 * Each listed field of `state` becomes a property that reads and writes a component field, so older code that
 * says `state.hp -= 1` updates Health.current. Used while a game moves onto components (the "strangler" pattern).
 * C#: a thin adapter class with properties that forward to components.
 */
export const PLAYER_FIELDS = [['hp', Health, 'current'], ['invT', Invulnerable, 'time'], ['coverT', Cover, 'amount'], ['coverTarget', Cover, 'target'],
  ['score', Wallet, 'score'], ['combo', Combo, 'count'], ['deRun', DeadEye, 'runTime'], ['stars', PowerUpStacks, 'stars'], ['clocks', PowerUpStacks, 'clocks']];

export class PlayerBinding {
  /**
   * @param {import('../../engine/core/World.js').World} world
   * @param {[string, Function, string][]} [fields] which state fields map to which component fields (each mode can have its own)
   */
  constructor(world, fields = PLAYER_FIELDS) { this.world = world; this.fields = fields; /** @type {number} */ this.player = 0; /** @type {object|null} */ this.state = null; /** @type {object|null} */ this.run = null; }

  /** Binds `state` (once per state object) and `run.deadeye` (once per run object). Call every frame; cheap when nothing changed. */
  sync(state, run) {
    if (state && state !== this.state) this._bindState(state);
    if (run && run !== this.run && this.player) this._bindRun(run);
  }

  /** @template T @param {new () => T} C @returns {T} */
  get(C) { return this.world.get(this.player, C); }

  _bindState(state) {
    if (this.player) this.world.destroyNow(this.player);
    const w = this.world, id = this.player = w.createEntity();
    w.add(id, new PlayerTag());
    for (const C of [Health, Invulnerable, Cover, DeadEye, Wallet, Combo, Loadout, PowerUpStacks]) w.add(id, new C());
    for (const [key, C, field] of this.fields) bindField(state, key, w.get(id, C), field);
    this.state = state; this.run = null;
  }

  _bindRun(run) { bindField(run, 'deadeye', this.world.get(this.player, DeadEye), 'meter'); this.run = run; }
}

/** Replaces obj[key] with a property backed by comp[field], keeping the current value. */
export function bindField(obj, key, comp, field) {
  const d = Object.getOwnPropertyDescriptor(obj, key);
  if (d && d.get) { const v = d.get.call(obj); if (v !== undefined) comp[field] = v; }
  else if (obj[key] !== undefined) comp[field] = obj[key];
  Object.defineProperty(obj, key, { get() { return comp[field]; }, set(v) { comp[field] = v; }, enumerable: true, configurable: true });
}

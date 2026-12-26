import { GameSystem } from '../../engine/core/World.js';
import { Transform } from '../../engine/components/Transform.js';
import { Health } from '../../shooter/components/PlayerComponents.js';
import { Hittable, Bounty } from '../../shooter/components/TargetComponents.js';
import { bindField } from '../../shooter/systems/PlayerBinding.js';
import { OutlawType, Reactions, JumperRole, BottleThrowerRole, PatrolRole, BossTag, BossPhase } from '../components/OutlawComponents.js';
import { OUTLAW_TYPES } from '../data/outlaws.js';

/**
 * OUTLAW ENTITIES — keeps one entity per outlaw and per boss on screen.
 *
 * The older code works with plain outlaw objects (e.x, e.hp, e.blinkT...). Each listed field is turned into a
 * pass-through to a data box on that outlaw's entity (the same trick as the player; see
 * shooter/systems/PlayerBinding.js). So the boxes hold the one true copy, and behaviour can move into systems a
 * piece at a time without breaking the older code.
 */
// [field on the outlaw object, data box class, field in the box]. footY = the y of his feet; s = his size.
export const OUTLAW_FIELDS = [['x', Transform, 'x'], ['footY', Transform, 'y'], ['s', Transform, 'scale'], ['dir', Transform, 'dir'], ['hp', Health, 'current'],
  ['tier', OutlawType, 'tier'], ['look', OutlawType, 'look'], ['blinkT', Reactions, 'blink'], ['thrT', Reactions, 'throwFollow'], ['landT', Reactions, 'land']];
/**
 * Fields that may be missing on an outlaw and are safe to start at the component's default (0 or undefined).
 * Other fields are only linked if the outlaw already has them, so a missing required field isn't silently invented.
 */
const OPTIONAL = new Set(['look', 'blinkT', 'thrT', 'landT']);
// The same for bosses: position, size, health, and his phase (state).
export const BOSS_FIELDS = [['x', Transform, 'x'], ['footY', Transform, 'y'], ['s', Transform, 'scale'], ['hp', Health, 'current'], ['state', BossPhase, 'current']];

export class OutlawEntities {
  /**
   * world: where the entities live.
   * ids: outlaw object -> its entity ID. boss / bossId: the boss object being followed and his entity (0 = none).
   */
  /** @param {import('../../engine/core/World.js').World} world */
  constructor(world) { this.world = world; /** @type {Map<object, number>} outlaw object -> entity */ this.ids = new Map(); /** @type {object|null} */ this.boss = null; this.bossId = 0; }

  /**
   * Called once a frame with the outlaws on screen and the boss (or null). Makes entities for new outlaws, removes
   * entities for outlaws that are gone or dead, and if the boss changed, swaps his entity for a new one.
   */
    sync(list, boss) {
    const live = new Set();   // the outlaws still alive this frame
    for (const e of list || []) { if (e.dead) continue; live.add(e); if (!this.ids.has(e)) this.ids.set(e, this._spawn(e)); }
    for (const [e, id] of this.ids) if (!live.has(e)) { this.world.destroyNow(id); this.ids.delete(e); }
    if (boss !== this.boss) {
      if (this.bossId) this.world.destroyNow(this.bossId);
      this.boss = boss; this.bossId = 0;
      if (boss) { const w = this.world, id = this.bossId = w.createEntity();
        for (const C of [Transform, Health, Hittable, BossTag, BossPhase]) w.add(id, new C());
        w.get(id, BossTag).stage = boss.i | 0;   // "| 0" turns it into a whole number (and undefined into 0)
        for (const [k, C, f] of BOSS_FIELDS) if (k in boss) bindField(boss, k, w.get(id, C), f); }
    }
  }

  /** An outlaw object's entity ID (0 if it has none). */
  /** @param {object} e @returns {number} */
  entityOf(e) { return this.ids.get(e) || 0; }

  /** Removes every entity (new stage, new mode). */
  clear() { for (const id of this.ids.values()) this.world.destroyNow(id); this.ids.clear(); if (this.bossId) this.world.destroyNow(this.bossId); this.boss = null; this.bossId = 0; }

  /**
   * Makes the entity for one outlaw: every outlaw data box, the fields linked, his bounty and max health from his
   * type's recipe, and role labels for what he does (jumper, bottle thrower, patrol).
   */
  _spawn(e) {
    const w = this.world, id = w.createEntity();
    for (const C of [Transform, Health, Hittable, Bounty, OutlawType, Reactions]) w.add(id, new C());
    for (const [k, C, f] of OUTLAW_FIELDS) if (k in e || OPTIONAL.has(k)) bindField(e, k, w.get(id, C), f);
    const type = OUTLAW_TYPES[e.tier]; if (type) w.get(id, Bounty).points = type.points;
    if (e.jumper) w.add(id, new JumperRole()); if (e.bottle) w.add(id, new BottleThrowerRole()); if (e.patrol) w.add(id, new PatrolRole());
    w.get(id, Health).max = type ? type.hp : w.get(id, Health).current;
    return id;
  }
}

/** REACTION TIMERS — the rule that counts every outlaw's reaction timers down each frame (order 200: after most rules). */
export class ReactionTimerSystem extends GameSystem {
  constructor() { super({ order: 200, query: [Reactions] }); }
  update(world, dt, entities) { for (const id of entities) { const r = world.get(id, Reactions);
    if (r.blink > 0) r.blink -= dt; if (r.throwFollow > 0) r.throwFollow -= dt; if (r.land > 0) r.land -= dt; } }
}

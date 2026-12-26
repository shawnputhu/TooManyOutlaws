/**
 * BOSS PHASES — every boss fight is built from the same parts, described in a "spec":
 *   before(dt)    runs first every frame (timers, looking after his helpers); return true to stop the frame there
 *   phases        one function per phase name (b.state, e.g. 'intro', 'shooting', 'angry'); only the current phase
 *                 runs. Return true to stop the frame there. A '*' phase runs when no other phase matches.
 *   attacks       a list of [name, fn(dt)] that ALL run every frame (timed attacks such as a lasso or a stampede)
 *   after(dt)     runs last every frame
 *   attacksFirst  run the attacks before the phase (Chico throws his bottles, then changes phase)
 *   phaseKey      which of the boss's fields holds the phase name ('state' unless given; Dirty Dan uses his numbered 'phase')
 * When the phase changes, a BossPhaseChanged event is announced, so music, hints or a mode can react without that
 * being written into the boss. BossRegistry is the list of bosses; modes ask it for a boss by id or stage.
 *
 * C# equivalent: a BossBrain with Dictionary<string, IBossPhase> and List<IBossAttack>; BossRegistry is a
 * ScriptableObject list of BossDefinition assets.
 */
/** The event announced when a boss changes phase: the boss, the old phase and the new one. */
export class BossPhaseChanged { constructor(boss, from, to) { this.boss = boss; this.from = from; this.to = to; } }

/** BOSS BRAIN — turns a spec into the function that runs the boss each frame. */
export class BossBrain {
  /** events: the message board phase changes are announced on (the world's), or null for none. */
  /** @param {{emit:Function}|null} events where BossPhaseChanged goes (the world's event bus) */
  constructor(events) { this.events = events || null; }

  /**
   * Builds the per-frame function for one boss.
   * `step` runs one frame in this order: before → (attacks, if attacksFirst) → the current phase → (attacks) → after.
   * `f` wraps step: after each frame it compares the phase with last frame's, and announces a change.
   */
  /**
   * @param {object} b the boss
   * @param {{before?:Function, phases?:Object<string,Function>, attacks?:[string,Function][], after?:Function, phaseKey?:string}} spec
   * @returns {(dt:number)=>void}
   */
  brain(b, spec) {
    const phases = spec.phases || {}, attacks = spec.attacks || [], before = spec.before, after = spec.after, key = spec.phaseKey || 'state';
    const step = dt => {
      if (before && before(dt)) return;
      if (spec.attacksFirst) for (let i = 0; i < attacks.length; i++) attacks[i][1](dt);
      const p = phases[b[key]] || phases['*']; if (p && p(dt)) return;
      if (!spec.attacksFirst) for (let i = 0; i < attacks.length; i++) attacks[i][1](dt);
      if (after) after(dt);
    };
    // Phase changes are noticed at the end of a frame, so a change made by a hit shows up on the next frame.
    let last = b[key];   // the phase at the end of the previous frame
    const f = dt => { step(dt); const now = b[key]; if (now !== last) { const from = last; last = now; if (this.events) this.events.emit(new BossPhaseChanged(b, from, now)); } };
    f.spec = spec; // lets tools and tests see the boss's phases and attacks
    return f;
  }
}

/**
 * BOSS REGISTRY — the list of every boss: id (code name), stage (campaign stage number, or null for a mode's own
 * boss), mode ('campaign', 'range', 'hotel'), name (shown to players) and make (the function that creates him).
 */
export class BossRegistry {
  // Kept sorted by stage (bosses with no stage go last).
  constructor() { /** @type {{id:string, stage:number|null, mode:string, name:string, make:Function}[]} */ this.defs = []; }

  /**
   * Adds a boss. A stage boss has a stage number; a mode's own boss (Chico in the Range, Hampton in the Hotel) has
   * stage null. `?? 1e9` treats "no stage" as a huge number so those sort after every stage boss.
   */
  /** @param {{id:string, stage?:number|null, mode?:string, name:string, make:Function}} def @returns {BossRegistry} */
  register(def) {
    if (this.defs.some(d => d.id === def.id)) throw new Error(`BossRegistry: boss ${def.id} already exists`);
    this.defs.push({ stage: null, mode: 'campaign', ...def }); this.defs.sort((a, b) => (a.stage ?? 1e9) - (b.stage ?? 1e9)); return this;
  }

  /** The bosses that belong to a mode. */
  /** @param {string} mode */ forMode(mode) { return this.defs.filter(d => d.mode === mode); }

  /** A boss by id (or null). */
  /** @param {string} id */ get(id) { return this.defs.find(d => d.id === id) || null; }
  /** The boss of a campaign stage (or null). */
  /** @param {number} stage */ forStage(stage) { return this.defs.find(d => d.stage !== null && d.stage === stage) || null; }
  /** Creates the boss for a stage (or null if that stage has none). */
  /** @param {number} stage */ make(stage) { const d = this.forStage(stage); return d ? d.make() : null; }
  /** The boss-making functions in stage order (what the older code's BOSSES list held). */
  /** @returns {Function[]} */
  makers() { return this.defs.filter(d => d.stage !== null).map(d => d.make); }
}

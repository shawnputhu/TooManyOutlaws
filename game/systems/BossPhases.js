/**
 * Bosses as phase machines. A boss is described by:
 *   before(dt)  runs first every frame (timers, minion upkeep); return true to end the frame
 *   phases      one behaviour per phase name (b.state); only the current phase runs; return true to end the frame.
 *               A '*' phase runs when no other phase matches.
 *   attacks     ordered list of [name, fn(dt)] that all run every frame (timed attacks such as a lasso or a stampede)
 *   after(dt)   runs last every frame
 *   attacksFirst  run the attacks before the phase (Chico throws bottles, then changes phase)
 *   phaseKey    the boss field that names the phase (default 'state'; Duke uses his numbered 'phase')
 * When the phase changes, a BossPhaseChanged event goes out, so music, hints or a new mode can react without being
 * written into the boss. The BossRegistry replaces the fixed list of bosses: modes ask it for a boss by id or stage.
 *
 * C# equivalent: a BossBrain with Dictionary<string, IBossPhase> and List<IBossAttack>; BossRegistry is a
 * ScriptableObject list of BossDefinition assets.
 */
export class BossPhaseChanged { constructor(boss, from, to) { this.boss = boss; this.from = from; this.to = to; } }

export class BossBrain {
  /** @param {{emit:Function}|null} events where BossPhaseChanged goes (the world's event bus) */
  constructor(events) { this.events = events || null; }

  /**
   * Builds the frame function for one boss.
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
    let last = b[key];
    const f = dt => { step(dt); const now = b[key]; if (now !== last) { const from = last; last = now; if (this.events) this.events.emit(new BossPhaseChanged(b, from, now)); } };
    f.spec = spec; // lets tools and tests see the boss's phases and attacks
    return f;
  }
}

export class BossRegistry {
  constructor() { /** @type {{id:string, stage:number|null, mode:string, name:string, make:Function}[]} */ this.defs = []; }

  /**
   * A stage boss has a stage number; a mode's own boss (Chico in the Range, Hampton in the Hotel) has stage null.
   * @param {{id:string, stage?:number|null, mode?:string, name:string, make:Function}} def @returns {BossRegistry}
   */
  register(def) {
    if (this.defs.some(d => d.id === def.id)) throw new Error(`BossRegistry: boss ${def.id} already exists`);
    this.defs.push({ stage: null, mode: 'campaign', ...def }); this.defs.sort((a, b) => (a.stage ?? 1e9) - (b.stage ?? 1e9)); return this;
  }

  /** Bosses that belong to a mode. @param {string} mode */ forMode(mode) { return this.defs.filter(d => d.mode === mode); }

  /** @param {string} id */ get(id) { return this.defs.find(d => d.id === id) || null; }
  /** @param {number} stage */ forStage(stage) { return this.defs.find(d => d.stage !== null && d.stage === stage) || null; }
  /** Makes the boss for a stage. @param {number} stage */ make(stage) { const d = this.forStage(stage); return d ? d.make() : null; }
  /** The boss makers in stage order (the old BOSSES list). @returns {Function[]} */
  makers() { return this.defs.filter(d => d.stage !== null).map(d => d.make); }
}

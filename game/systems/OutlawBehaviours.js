/**
 * Outlaw behaviours as a state machine. Each state (appear, active, hide, hidden, flee, dying, jump, fall, airdie) is a
 * behaviour function; roles that take over an outlaw for a while (knock-back, the red outlaw's moves, death
 * animations) are overrides checked first, highest order first. A new mode or game registers its own states and
 * overrides instead of editing an update function.
 *
 * Behaviours only touch the game through the context (ctx), so they can be unit-tested with a fake one.
 * C# equivalent: an OutlawBrain holding Dictionary<string, IOutlawState> and a sorted List<IOutlawOverride>.
 */
export class OutlawBrain {
  constructor() { /** @type {Map<string, Function>} */ this.states = new Map(); /** @type {{id:string, order:number, fn:Function}[]} */ this.overrides = []; }

  /** Registers the behaviour for one state: fn(ctx, e, dt). @returns {OutlawBrain} */
  state(name, fn) { this.states.set(name, fn); return this; }

  /** Registers an override: fn(ctx, e, dt) returns true when it handled the outlaw this frame. @returns {OutlawBrain} */
  override(id, order, fn) {
    if (this.overrides.some(o => o.id === id)) throw new Error(`OutlawBrain: override ${id} already exists`);
    this.overrides.push({ id, order, fn }); this.overrides.sort((a, b) => b.order - a.order); return this;
  }

  /** One frame for one outlaw. */
  step(ctx, e, dt) {
    for (const o of this.overrides) if (o.fn(ctx, e, dt)) return;
    if (e.sp.dyn) Object.assign(e, ctx.geom(e.sp));
    e.t += dt;
    const s = this.states.get(e.state); if (s) s(ctx, e, dt);
  }
}

/** Frees the outlaw's spawn point and removes it. */
export function retire(e) { e.dead = true; if (e.sp.busy === e) e.sp.busy = null; }

/** The shooter's standard outlaw states. */
export const OUTLAW_STATES = {
  jump(ctx, e, dt) { ctx.updJump(e, dt); },
  fall(ctx, e, dt) { ctx.updFall(e, dt); },
  airdie(ctx, e, dt) { ctx.updAirDie(e, dt); },

  /** Rises out of cover, then becomes active. In a dust chase only two shoot at once; the rest are held. */
  appear(ctx, e, dt) {
    e.rise = Math.min(1, e.rise + dt / (0.35 * (ctx.RISEK[e.tier] || 1)));
    if (e.rise >= 1) { e.state = 'active';
      if (ctx.chaseDust()) { const n = ctx.G.enemies.filter(q => q !== e && q.state === 'active' && !q.dead && !q.held).length; e.held = n >= 2 || ctx.dustHold(); } }
  },

  /** Stunned outlaws wait; patrollers walk their path; everyone counts down to a shot. */
  active(ctx, e, dt) {
    const G = ctx.G;
    if (e.stun > 0) { e.stun -= dt; return; }
    if (e.patrol) patrol(G, e, dt);
    if (!e.held) e.timer -= dt;
    if (e.timer <= 0) { ctx.enemyFire(e);
      if (e.kind === 'window' || e.kind === 'pop') e.state = 'hide';
      else e.tmax = e.timer = ctx.tune('ring') * (e.jumper ? 3 : ctx.rand(2.6, 3.6) * ctx.TM[e.tier]) * (G.chase ? 1.4 : 1) * (ctx.dmod('quick') ? 0.75 : 1); }
  },

  hide(ctx, e, dt) { e.rise = Math.max(0, e.rise - dt / 0.3); if (e.rise <= 0) { e.state = 'hidden'; e.hidden = ctx.rand(1.2, 2.6); } },
  hidden(ctx, e, dt) { e.hidden -= dt; if (e.hidden <= 0) { e.state = 'appear'; e.tmax = e.timer = ctx.tune('ring') * ctx.rand(1.9, 2.6) * ctx.TM[e.tier]; } },
  flee(ctx, e, dt) { e.x += e.dir * e.s * 45 * dt; walkFrames(e, dt, 0.12); if (e.x < -80 || e.x > ctx.W + 80) retire(e); },
  dying(ctx, e) { if (e.t > 0.7) retire(e); },
};

/** Walks a patroller between the ends of its path (in a boss phase, clear of the boss's side). */
export function patrol(G, e, dt) {
  const p = e.sp.path, lo = G.phase === 'boss' ? Math.max(p[0], 100 + 6 * e.s) : p[0];
  e.x += e.dir * e.s * 11 * dt; if (e.x < lo) { e.x = lo; e.dir = 1; } if (e.x > p[1]) { e.x = p[1]; e.dir = -1; }
  walkFrames(e, dt, 0.18);
}

function walkFrames(e, dt, every) { e.frT += dt; if (e.frT > every) { e.frT = 0; e.fr ^= 1; } }

/** The shooter's standard overrides, in the order they were added to the game. */
export const OUTLAW_OVERRIDES = [
  /** Knock-back: the outlaw is thrown and lands. */
  ['knockback', 5882, (ctx, e, dt) => { if (e.state === 'kb' && e.kb) { e.t += dt; ctx.kbStepE(e, dt); return true; } return false; }],
  /** The red outlaw runs his own moves while active, and rises smoothly. */
  ['toughMoves', 5776, (ctx, e, dt) => { if (e.tough && e.state === 'active' && !e.dead) { e.t += dt; ctx.redUpd(e, dt); return true; } if (e.tough && e.state === 'appear') e.smooth = true; return false; }],
  /** Flinch wears off; window knock-outs play out. */
  ['windowKO', 5158, (ctx, e, dt) => { if (e.flinch > 0) e.flinch -= dt; if (e.state === 'dying' && e.winKO) { e.winT += dt * ctx.fV('winSpd'); if (e.winT > 1.45) retire(e); return true; } return false; }],
  /** Eight-way death animations: fall, then lie a moment. */
  ['deathAnim', 4625, (ctx, e, dt) => { if (e.state === 'dying' && e.d8) { e.d8t += dt * ctx.dSpeed(e.d8); const life = e.d8end + (e.d8kneel ? 0 : ctx.tune('dthLie')) + 0.45; if (e.d8t > life) retire(e); return true; } return false; }],
];

/** A brain with the standard states and overrides. @returns {OutlawBrain} */
export function standardOutlawBrain() {
  const b = new OutlawBrain();
  for (const [k, fn] of Object.entries(OUTLAW_STATES)) b.state(k, fn);
  for (const [id, order, fn] of OUTLAW_OVERRIDES) b.override(id, order, fn);
  return b;
}

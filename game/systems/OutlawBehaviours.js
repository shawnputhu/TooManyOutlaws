/**
 * OUTLAW BEHAVIOURS — how an outlaw behaves, as a "state machine".
 *
 * In simple terms: at any moment an outlaw is in exactly one state ('appear', 'active', 'hide', 'hidden', 'flee',
 * 'dying', 'jump', 'fall', 'airdie'), stored in e.state. Each state has its own small function that runs every frame
 * and may switch him to the next state (e.g. 'appear' finishes rising and switches to 'active').
 * "Overrides" are special situations that take over an outlaw for a while whatever state he's in (being knocked
 * back, a death animation...). They're checked first, highest order first; one that returns true has handled him
 * this frame and the normal state is skipped.
 *
 * Behaviours only touch the game through the context (ctx; see src/game/040_outlaw-ai.js), so they can be tested
 * with a fake one. e is the outlaw object; dt is seconds since the last frame.
 */
export class OutlawBrain {
  // states: state name -> its function. overrides: the special situations, kept sorted highest order first.
  constructor() { /** @type {Map<string, Function>} */ this.states = new Map(); /** @type {{id:string, order:number, fn:Function}[]} */ this.overrides = []; }

  /** Adds (or replaces) the function for one state: fn(ctx, e, dt). Returns the brain so calls can be chained. */
  /** Registers the behaviour for one state: fn(ctx, e, dt). @returns {OutlawBrain} */
  state(name, fn) { this.states.set(name, fn); return this; }

  /** Adds an override: fn(ctx, e, dt) returns true if it handled the outlaw this frame. Names must be unique. */
  /** Registers an override: fn(ctx, e, dt) returns true when it handled the outlaw this frame. @returns {OutlawBrain} */
  override(id, order, fn) {
    if (this.overrides.some(o => o.id === id)) throw new Error(`OutlawBrain: override ${id} already exists`);
    this.overrides.push({ id, order, fn }); this.overrides.sort((a, b) => b.order - a.order); return this;
  }

  /**
   * One frame for one outlaw: try the overrides first; if none took over, refresh his position if his spot moves
   * (e.sp.dyn, e.g. on a moving train car, recalculated by ctx.geom), advance his clock (e.t), and run his state.
   */
    step(ctx, e, dt) {
    for (const o of this.overrides) if (o.fn(ctx, e, dt)) return;
    if (e.sp.dyn) Object.assign(e, ctx.geom(e.sp));
    e.t += dt;
    const s = this.states.get(e.state); if (s) s(ctx, e, dt);
  }
}

/** Takes an outlaw off the stage: marks him dead and frees his spawn point (e.sp) so another outlaw can use it. */
export function retire(e) { e.dead = true; if (e.sp.busy === e) e.sp.busy = null; }

/** The standard states. Fields used: rise (0 hidden … 1 fully up), timer/tmax (countdown to his shot), stun, held, hidden. */
export const OUTLAW_STATES = {
  // Jumping, falling and dying in mid-air use the game's own movement code.
  jump(ctx, e, dt) { ctx.updJump(e, dt); },
  fall(ctx, e, dt) { ctx.updFall(e, dt); },
  airdie(ctx, e, dt) { ctx.updAirDie(e, dt); },

  /**
   * Rising up from behind cover over 0.35 s (adjusted by type: RISEK), then active.
   * On a dust-chase stage, at most two outlaws shoot at once: if two are already active, this one is "held"
   * (stays up but doesn't count down), or if the player is hiding in dust.
   */
    appear(ctx, e, dt) {
    e.rise = Math.min(1, e.rise + dt / (0.35 * (ctx.RISEK[e.tier] || 1)));
    if (e.rise >= 1) { e.state = 'active';
      if (ctx.chaseDust()) { const n = ctx.G.enemies.filter(q => q !== e && q.state === 'active' && !q.dead && !q.held).length; e.held = n >= 2 || ctx.dustHold(); } }
  },

  /**
   * Up and dangerous. Stunned: just wait. Patrollers walk. Unless held, the countdown runs; at 0 he fires.
   * After firing, window and pop-up outlaws duck back down; the rest start a new countdown. Its length: the base
   * 'ring' tuning × a random 2.6–3.6 (a fixed 3 for jumpers) × his type's timing (TM), 40% longer on chases, and
   * 25% shorter with the "quick" modifier.
   */
    active(ctx, e, dt) {
    const G = ctx.G;
    if (e.stun > 0) { e.stun -= dt; return; }
    if (e.patrol) patrol(G, e, dt);
    if (!e.held) e.timer -= dt;
    if (e.timer <= 0) { ctx.enemyFire(e);
      if (e.kind === 'window' || e.kind === 'pop') e.state = 'hide';
      else e.tmax = e.timer = ctx.tune('ring') * (e.jumper ? 3 : ctx.rand(2.6, 3.6) * ctx.TM[e.tier]) * (G.chase ? 1.4 : 1) * (ctx.dmod('quick') ? 0.75 : 1); }
  },

  // Ducking down over 0.3 s, then hidden for a random 1.2–2.6 s.
  hide(ctx, e, dt) { e.rise = Math.max(0, e.rise - dt / 0.3); if (e.rise <= 0) { e.state = 'hidden'; e.hidden = ctx.rand(1.2, 2.6); } },
  // Hidden: when the wait runs out, pop up again with a fresh (shorter, 1.9–2.6 ×) countdown.
  hidden(ctx, e, dt) { e.hidden -= dt; if (e.hidden <= 0) { e.state = 'appear'; e.tmax = e.timer = ctx.tune('ring') * ctx.rand(1.9, 2.6) * ctx.TM[e.tier]; } },
  // Running away: walks off-screen in the direction he faces, then is removed.
  flee(ctx, e, dt) { e.x += e.dir * e.s * 45 * dt; walkFrames(e, dt, 0.12); if (e.x < -80 || e.x > ctx.W + 80) retire(e); },
  // Knocked out: removed after 0.7 s.
  dying(ctx, e) { if (e.t > 0.7) retire(e); },
};

/**
 * Walks a patroller back and forth between the two ends of his path (e.sp.path = [left x, right x]), turning at
 * each end. During a boss fight the left end is pushed right so he stays clear of the boss bar on the left.
 * Speed scales with his size (e.s), so far-away outlaws walk slower on screen, as they would.
 */
export function patrol(G, e, dt) {
  const p = e.sp.path, lo = G.phase === 'boss' ? Math.max(p[0], 100 + 6 * e.s) : p[0];
  e.x += e.dir * e.s * 11 * dt; if (e.x < lo) { e.x = lo; e.dir = 1; } if (e.x > p[1]) { e.x = p[1]; e.dir = -1; }
  walkFrames(e, dt, 0.18);
}

/** The walking animation: switches between his two walking pictures (fr 0 and 1) every `every` seconds. ("^= 1" flips 0↔1.) */
function walkFrames(e, dt, every) { e.frT += dt; if (e.frT > every) { e.frT = 0; e.fr ^= 1; } }

/** The standard overrides: [name, order, function]. Higher orders are checked first. */
export const OUTLAW_OVERRIDES = [
  /** Knock-back: the outlaw is thrown and lands. */
  ['knockback', 5882, (ctx, e, dt) => { if (e.state === 'kb' && e.kb) { e.t += dt; ctx.kbStepE(e, dt); return true; } return false; }],
  /** The red outlaw (tough) runs his own moves while active, and rises smoothly. (The smooth flag doesn't take over, so it returns false.) */
    ['toughMoves', 5776, (ctx, e, dt) => { if (e.tough && e.state === 'active' && !e.dead) { e.t += dt; ctx.redUpd(e, dt); return true; } if (e.tough && e.state === 'appear') e.smooth = true; return false; }],
  /** Flinching wears off; an outlaw knocked out in a window plays that animation (speed tuned by winSpd) and is removed after 1.45. */
    ['windowKO', 5158, (ctx, e, dt) => { if (e.flinch > 0) e.flinch -= dt; if (e.state === 'dying' && e.winKO) { e.winT += dt * ctx.fV('winSpd'); if (e.winT > 1.45) retire(e); return true; } return false; }],
  /**
   * The eight-direction death animations (d8): fall over, lie still for a moment (dthLie; skipped if he only
   * kneels), plus 0.45 s, then removed.
   */
    ['deathAnim', 4625, (ctx, e, dt) => { if (e.state === 'dying' && e.d8) { e.d8t += dt * ctx.dSpeed(e.d8); const life = e.d8end + (e.d8kneel ? 0 : ctx.tune('dthLie')) + 0.45; if (e.d8t > life) retire(e); return true; } return false; }],
];

/** Builds a brain with every standard state and override. */
/** A brain with the standard states and overrides. @returns {OutlawBrain} */
export function standardOutlawBrain() {
  const b = new OutlawBrain();
  for (const [k, fn] of Object.entries(OUTLAW_STATES)) b.state(k, fn);
  for (const [id, order, fn] of OUTLAW_OVERRIDES) b.override(id, order, fn);
  return b;
}

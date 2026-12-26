/**
 * SPAWNER — decides when and where outlaws appear during the "clear the street" part of a stage.
 *
 * Two parts:
 *  - The wave clock (update): keeps the right number of outlaws on screen until the stage's total have appeared,
 *    then ends the wave once they're all down.
 *  - The spawn rules (next): an ordered list of "should I spawn something special now?" checks. Each rule looks at
 *    the free spawn points and either spawns an outlaw (returns true), says "spawn nothing this time" (returns
 *    false), or passes to the next rule (returns nothing). The last rule ('standard') always spawns.
 * Stages and modes add or remove rules (hostage captors, the Canyon Bridge opener, Jumpers) instead of editing one
 * long function.
 * C# equivalent: a Spawner MonoBehaviour holding a List<ISpawnRule>.
 */
export class Spawner {
  /**
   * rules: the spawn rules, sorted lowest order first.
   * opts.roll(ctx): picks this spawn's outlaw type before the rules run (rules may ignore it).
   */
  /** @param {{roll?:Function}} [opts] roll(ctx) picks the type for this spawn before any rule runs (rules may ignore it) */
  constructor(opts = {}) { /** @type {{id:string, order:number, fn:Function}[]} */ this.rules = []; this.roll = opts.roll || null; }

  /** Adds a rule: fn(ctx, pool, tier) returns true when it spawned. Lower orders are tried first. Names must be unique. */
  /** @returns {Spawner} */
  rule(id, order, fn) {
    if (this.rules.some(r => r.id === id)) throw new Error(`Spawner: rule ${id} already exists`);
    this.rules.push({ id, order, fn }); this.rules.sort((a, b) => a.order - b.order); return this;
  }

  /**
   * The spawn points free right now: not already in use (busy), not kept for the boss (bossOnly), and, for spots
   * that move (dyn, e.g. on the train), currently on screen.
   */
  pool(ctx) { const G = ctx.G; return G.spawns.filter(sp => !sp.busy && !sp.bossOnly && (!sp.dyn || ctx.onScreen(sp))); }

  /** Tries to spawn one outlaw: rolls a type, then asks each rule in order. Returns true if one appeared. */
  /** @returns {boolean} whether an outlaw was spawned */
  next(ctx) {
    const pool = this.pool(ctx); if (!pool.length) return false;
    const tier = this.roll ? this.roll(ctx) : null;
    for (const r of this.rules) { const done = r.fn(ctx, pool, tier); if (done) return true; if (done === false) return false; }
    return false;
  }

  /**
   * The wave clock, every frame while clearing the street (phase 'clear'):
   *  - Opener hold (Canyon Bridge): nothing else spawns until the opening Jumper hits the canyon floor; then a short
   *    pause (fallThud) and spawning starts 0.4 s later. If he's gone some other way, the hold just ends.
   *  - While more are due: if fewer than the allowed number are up (maxAlive plus the maxOn tuning, at least 1), count
   *    the spawn cooldown down (faster with the 'spawn' tuning); at 0, spawn and wait 0.6–1.5 s, or try again in 0.3 s.
   *  - When all have appeared and all are down: move on to the 'wait' phase (1.3 s before the boss). On a chase,
   *    first wait until the camera has nearly finished its move (camProg 0.985).
   */
  update(ctx, dt) {
    const G = ctx.G; if (G.phase !== 'clear') return;
    if (G.openHold) { if (G.fallThud > 0) { G.fallThud -= dt; if (G.fallThud <= 0) { G.openHold = false; G.spawnCD = 0.4; } }
      else if (!G.enemies.some(e => e.opener && !e.dead)) G.openHold = false; return; }
    const alive = G.enemies.filter(e => e.state !== 'dying').length;
    if (G.spawned < G.total) { if (alive < Math.max(1, G.maxAlive + ctx.tune('maxOn'))) { G.spawnCD -= dt * ctx.tune('spawn'); if (G.spawnCD <= 0) G.spawnCD = ctx.spawnNext() ? ctx.rand(0.6, 1.5) : 0.3; } }
    else if (alive === 0 && G.kills >= G.total) { if (G.chase && G.chase.camProg < 0.985) return; G.phase = 'wait'; G.waitT = 1.3; }
  }
}

/** Only the ground-level spawn points (some outlaws can only appear on the ground). */
const grounds = pool => pool.filter(sp => sp.kind === 'ground');
/** Puts a new outlaw on the stage and counts it. Returns true so a rule can `return add(...)` to say "spawned". */
function add(G, e) { G.enemies.push(e); G.spawned++; return true; }

/** The standard spawn rules: [name, order, function]. Lower orders are tried first. */
export const SPAWN_RULES = [
  /**
   * Hostage captors: if the stage has captors to place, the first appears once 4 outlaws have spawned (when 2 are
   * due) and the last after 10. He's a Bluecoat standing on a ground spot (kept 70 px from its ends) holding a
   * townsperson (or a cow, on the cattle stage) beside him, on the side towards the middle of the screen.
   * `Math.random() * 3 | 0` picks 0, 1 or 2 (which townsperson). A hint tells the player what to do.
   */
  ['captor', 100, (ctx, pool) => {
    const G = ctx.G;
    if (!(G.captors > 0 && (G.spawned >= 4 && G.captors === 2 || G.spawned >= 10 && G.captors === 1))) return;
    const gp = grounds(pool); if (!gp.length) return;
    const sp = ctx.pick(gp), cx = ctx.rand(sp.path[0] + 70, sp.path[1] - 70), e = ctx.makeEnemy(sp, 'blue', { stand: true, x: cx, force: true }), side = cx < 480 ? 1 : -1;
    const cowH = !!G.st.cows, civ = { k: Math.random() * 3 | 0, cow: cowH, x: cx + side * (cowH ? 15 : 12) * sp.s, footY: sp.y + 2, s: cowH ? sp.s * 0.95 : sp.s, state: 'held', t: 0, dir: side, captor: e };
    e.captive = civ; e.bottle = false; e.dir = side; G.civs.push(civ); G.enemies.push(e); G.captors--; G.spawned++;
    ctx.hint('Shoot the outlaw holding the hostage!'); return true;
  }],
  /** Canyon Bridge opener: the very first outlaw is a Jumper, and nothing else comes until he hits the canyon floor. */
  ['bridgeOpener', 200, (ctx, pool) => {
    const G = ctx.G; if (!(G.st.type === 'bridge' && G.spawned === 0 && G.phase === 'clear')) return;
    const gp = grounds(pool); if (!gp.length) return;
    const j = ctx.makeJumper(ctx.pick(gp), true); j.opener = true; G.openHold = true; return add(G, j);
  }],
  /**
   * Jumpers. On the Canyon Bridge three are guaranteed: at spawn 2, at 45% and at 75% of the total, or sooner if
   * there are only just enough spawns left to fit them in. Elsewhere it's a random roll.
   */
  ['jumper', 300, (ctx, pool) => {
    const G = ctx.G;
    const bridgeForce = G.st.type === 'bridge' && G.phase === 'clear' && (G.jumpN || 0) < 3 && ([2, Math.floor(G.total * 0.45), Math.floor(G.total * 0.75)].includes(G.spawned) || G.total - G.spawned <= 3 - (G.jumpN || 0));
    if (!(bridgeForce || ctx.jumperRoll())) return;
    const gp = grounds(pool); if (!gp.length) return;
    return add(G, ctx.makeJumper(ctx.pick(gp)));
  }],
  /** Everyone else: the rolled type at a random free spot; on the ground, 30% of the time he stands in the open instead of behind cover. */
  ['standard', 900, (ctx, pool, tier) => { const sp = ctx.pick(pool); return add(ctx.G, ctx.makeEnemy(sp, tier, { stand: sp.kind === 'ground' && Math.random() < 0.3 })); }],
];

/**
 * Picks green, blue or red using this stage's weights (TIER_W[stage] = [green share, blue share], red gets the rest).
 * E.g. [0.6, 0.3]: a random number under 0.6 = green, under 0.9 = blue, otherwise red.
 */
export function rollTier(ctx) { const w = ctx.TIER_W[ctx.G.i], r = Math.random(); return r < w[0] ? 'green' : r < w[0] + w[1] ? 'blue' : 'red'; }

/** Builds a spawner with the standard type roll and rules. */
/** @returns {Spawner} */
export function standardSpawner() { const s = new Spawner({ roll: rollTier }); for (const [id, order, fn] of SPAWN_RULES) s.rule(id, order, fn); return s; }

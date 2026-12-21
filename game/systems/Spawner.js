/**
 * The outlaw spawner: a wave clock plus an ordered list of spawn rules. Each rule looks at the free spawn points and
 * either spawns (returns true) or passes (returns undefined) to the next rule. Stages and modes add or remove rules
 * (hostage captors, the Canyon Bridge opener, Jumpers) instead of editing one long function.
 *
 * C# equivalent: a Spawner MonoBehaviour holding a List<ISpawnRule>.
 */
export class Spawner {
  /** @param {{roll?:Function}} [opts] roll(ctx) picks the type for this spawn before any rule runs (rules may ignore it) */
  constructor(opts = {}) { /** @type {{id:string, order:number, fn:Function}[]} */ this.rules = []; this.roll = opts.roll || null; }

  /** Adds a rule: fn(ctx, pool, tier) returns true when it spawned. Lower order is tried first. @returns {Spawner} */
  rule(id, order, fn) {
    if (this.rules.some(r => r.id === id)) throw new Error(`Spawner: rule ${id} already exists`);
    this.rules.push({ id, order, fn }); this.rules.sort((a, b) => a.order - b.order); return this;
  }

  /** Free spawn points that can be used now. */
  pool(ctx) { const G = ctx.G; return G.spawns.filter(sp => !sp.busy && !sp.bossOnly && (!sp.dyn || ctx.onScreen(sp))); }

  /** Tries each rule in turn. @returns {boolean} whether an outlaw was spawned */
  next(ctx) {
    const pool = this.pool(ctx); if (!pool.length) return false;
    const tier = this.roll ? this.roll(ctx) : null;
    for (const r of this.rules) { const done = r.fn(ctx, pool, tier); if (done) return true; if (done === false) return false; }
    return false;
  }

  /** The wave clock: holds for an opener, keeps the right number on screen, ends the wave. */
  update(ctx, dt) {
    const G = ctx.G; if (G.phase !== 'clear') return;
    if (G.openHold) { if (G.fallThud > 0) { G.fallThud -= dt; if (G.fallThud <= 0) { G.openHold = false; G.spawnCD = 0.4; } }
      else if (!G.enemies.some(e => e.opener && !e.dead)) G.openHold = false; return; }
    const alive = G.enemies.filter(e => e.state !== 'dying').length;
    if (G.spawned < G.total) { if (alive < Math.max(1, G.maxAlive + ctx.tune('maxOn'))) { G.spawnCD -= dt * ctx.tune('spawn'); if (G.spawnCD <= 0) G.spawnCD = ctx.spawnNext() ? ctx.rand(0.6, 1.5) : 0.3; } }
    else if (alive === 0 && G.kills >= G.total) { if (G.chase && G.chase.camProg < 0.985) return; G.phase = 'wait'; G.waitT = 1.3; }
  }
}

const grounds = pool => pool.filter(sp => sp.kind === 'ground');
function add(G, e) { G.enemies.push(e); G.spawned++; return true; }

/** The shooter's standard spawn rules, in the order the old spawner tried them. */
export const SPAWN_RULES = [
  /** Hostage captors: one after 4 spawns when two are due, the last after 10. */
  ['captor', 100, (ctx, pool) => {
    const G = ctx.G;
    if (!(G.captors > 0 && (G.spawned >= 4 && G.captors === 2 || G.spawned >= 10 && G.captors === 1))) return;
    const gp = grounds(pool); if (!gp.length) return;
    const sp = ctx.pick(gp), cx = ctx.rand(sp.path[0] + 70, sp.path[1] - 70), e = ctx.makeEnemy(sp, 'blue', { stand: true, x: cx, force: true }), side = cx < 480 ? 1 : -1;
    const cowH = !!G.st.cows, civ = { k: Math.random() * 3 | 0, cow: cowH, x: cx + side * (cowH ? 15 : 12) * sp.s, footY: sp.y + 2, s: cowH ? sp.s * 0.95 : sp.s, state: 'held', t: 0, dir: side, captor: e };
    e.captive = civ; e.bottle = false; e.dir = side; G.civs.push(civ); G.enemies.push(e); G.captors--; G.spawned++;
    ctx.hint('Shoot the outlaw holding the hostage!'); return true;
  }],
  /** Canyon Bridge opener: one Jumper, nothing else until he hits the canyon floor. */
  ['bridgeOpener', 200, (ctx, pool) => {
    const G = ctx.G; if (!(G.st.type === 'bridge' && G.spawned === 0 && G.phase === 'clear')) return;
    const gp = grounds(pool); if (!gp.length) return;
    const j = ctx.makeJumper(ctx.pick(gp), true); j.opener = true; G.openHold = true; return add(G, j);
  }],
  /** Jumpers: three forced on the Canyon Bridge, otherwise a random roll. */
  ['jumper', 300, (ctx, pool) => {
    const G = ctx.G;
    const bridgeForce = G.st.type === 'bridge' && G.phase === 'clear' && (G.jumpN || 0) < 3 && ([2, Math.floor(G.total * 0.45), Math.floor(G.total * 0.75)].includes(G.spawned) || G.total - G.spawned <= 3 - (G.jumpN || 0));
    if (!(bridgeForce || ctx.jumperRoll())) return;
    const gp = grounds(pool); if (!gp.length) return;
    return add(G, ctx.makeJumper(ctx.pick(gp)));
  }],
  /** Everyone else: a tier by the stage's weights; ground outlaws stand in the open 30% of the time. */
  ['standard', 900, (ctx, pool, tier) => { const sp = ctx.pick(pool); return add(ctx.G, ctx.makeEnemy(sp, tier, { stand: sp.kind === 'ground' && Math.random() < 0.3 })); }],
];

/** Green, blue or red by the stage's tier weights. */
export function rollTier(ctx) { const w = ctx.TIER_W[ctx.G.i], r = Math.random(); return r < w[0] ? 'green' : r < w[0] + w[1] ? 'blue' : 'red'; }

/** A spawner with the standard rules. @returns {Spawner} */
export function standardSpawner() { const s = new Spawner({ roll: rollTier }); for (const [id, order, fn] of SPAWN_RULES) s.rule(id, order, fn); return s; }

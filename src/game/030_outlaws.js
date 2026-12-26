/* ---------- Outlaws and bosses as entities (engine rebuild, stage 4) ----------
   Each outlaw and boss on screen also has an entity in the World (see engine/core/World.js). Its position,
   health, type and reaction timers live in that entity's data boxes, and the older outlaw objects read and write
   those boxes (the same pass-through trick as PlayerBinding). The reaction timers (how long before an outlaw
   shoots back) count down in ReactionTimerSystem. */
/** OUTLAWS — keeps one entity per outlaw/boss on screen, in step with the stage's list (game/systems/OutlawEntities.js). */
const OUTLAWS = new OutlawEntities(ENGINE.world);
ENGINE.world.addSystem(new ReactionTimerSystem());
// Every frame, after the outlaws have moved: if a new stage started (G is a new object), throw away the old
// entities; then match the entities to the outlaws on screen. The Hotel has no campaign outlaws, only its boss.
{ let lastG = null;   // the stage object seen last frame
  PIPES.update.after('outlaw_entities', 7790, function () {
    if (G !== lastG) { OUTLAWS.clear(); lastG = G; }
    if (MODE === 'hotel') OUTLAWS.sync([], currentBoss());
    else if (G && MODE === 'play') OUTLAWS.sync(G.enemies, currentBoss());
  }); }
if (window.__TESTMODE) Object.assign(window.__DGX, { OUTLAWS, OUTLAW_TYPES, Transform, Reactions, OutlawType, Bounty, targetsAt, Hittable });

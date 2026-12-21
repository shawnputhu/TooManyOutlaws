/* ---------- Outlaws and bosses as entities (engine rebuild, stage 4) ----------
   Each outlaw and boss has an entity; its position, health, type and reaction timers live in components, and the
   outlaw objects read and write them. Reaction timers count down in ReactionTimerSystem. */
const OUTLAWS = new OutlawEntities(ENGINE.world);
ENGINE.world.addSystem(new ReactionTimerSystem());
{ let lastG = null;
  PIPES.update.after('outlaw_entities', 7790, function () {
    if (G !== lastG) { OUTLAWS.clear(); lastG = G; }
    if (MODE === 'hotel') OUTLAWS.sync([], currentBoss());
    else if (G && MODE === 'play') OUTLAWS.sync(G.enemies, currentBoss());
  }); }
if (window.__TESTMODE) Object.assign(window.__DGX, { OUTLAWS, OUTLAW_TYPES, Transform, Reactions, OutlawType, Bounty, targetsAt, Hittable });

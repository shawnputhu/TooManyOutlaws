/* ---------- Game modes as recipes (engine rebuild, stage 5) ----------
   Each mode lists the shared systems and features it uses and its boss. GAME_MODES.start() switches world systems to match;
   code outside the world asks GAME_MODES.uses('deadEye'). A new mode is mostly a new recipe here. (See engine/core/Modes.js.)

   Recipe fields: id (code name), name (shown to people), uses (shared features it turns on), systems (world rules
   that run), boss (its one boss) or bossByStage (each stage has its own boss). */
/** The world rules most modes run: invincibility countdown and outlaw reaction timers. */
const ALL_SYSTEMS = ['InvulnerabilitySystem', 'ReactionTimerSystem'];
/** Every mode's recipe. */
const GAME_MODES = new ModeRegistry(ENGINE.world);
GAME_MODES.register({ id: 'menu', name: 'Menus', uses: [], systems: ALL_SYSTEMS })
  .register({ id: 'campaign', name: 'Campaign Trail', uses: ['cover', 'deadEye', 'powerUps', 'weapons', 'outlaws', 'spawner', 'bosses', 'hostages'], systems: ALL_SYSTEMS, bossByStage: true })
  .register({ id: 'daily', name: 'Daily Challenge', uses: ['cover', 'deadEye', 'powerUps', 'weapons', 'outlaws', 'spawner', 'bosses', 'hostages', 'modifiers'], systems: ALL_SYSTEMS, bossByStage: true })
  .register({ id: 'jailbreak', name: 'Jailbreak', uses: ['cover', 'deadEye', 'powerUps', 'weapons', 'bosses', 'shop'], systems: ALL_SYSTEMS, bossByStage: true })
  .register({ id: 'range', name: 'Shooting Range', uses: ['cover', 'deadEye', 'weapons', 'lessons', 'bosses'], systems: ALL_SYSTEMS, boss: 'chico' })
  .register({ id: 'lab', name: 'Test lab', uses: ['cover', 'deadEye', 'powerUps', 'weapons', 'outlaws', 'spawner', 'bosses'], systems: ALL_SYSTEMS, bossByStage: true })
  .register({ id: 'treasure', name: 'Treasure Hunt', uses: [], systems: ALL_SYSTEMS })
  // The Hotel leaves InvulnerabilitySystem off: it counts its own player's invincibility timer in 080_hotel.js.
  .register({ id: 'hotel', name: 'Hotel Highscore', uses: ['cover', 'deadEye', 'powerUps', 'weapons', 'bosses', 'rooms'], systems: ['ReactionTimerSystem'], boss: 'hampton' });
/**
 * Works out which mode is running by looking at the game's state. The older code starts modes in many different
 * places, so rather than changing all of them to call GAME_MODES.start(), we read the state each frame:
 * the screen (MODE) first, then flags on the stage object (range, test lab, Jailbreak, daily challenge).
 */
/** Which recipe fits what is on screen now (the old code starts modes in many places, so this reads the state). */
function currentModeId() {
  if (MODE === 'hotel') return 'hotel'; if (MODE === 'treasure') return 'treasure';
  if (!G || MODE === 'menu' || MODE === 'title' || MODE === 'trail' || MODE === 'journal') return 'menu';
  if (G.range) return 'range'; if (G.test) return 'lab'; if (G.rush) return 'jailbreak'; if (G.daily) return 'daily'; return 'campaign';
}
// Every frame, before the update runs, start the mode that fits (does nothing if it's already running).
PIPES.update.around('modes_follow_state', 9990, function (next, rdt) { GAME_MODES.start(currentModeId()); return next(rdt); });
if (window.__TESTMODE) Object.assign(window.__DGX, { GAME_MODES, BOSS_REGISTRY, currentModeId, currentBoss });

// Dead-eye has its own master switch (deadEyeOn), on top of which modes use it: asking about 'deadEye' checks both.
{ const uses0 = GAME_MODES.uses; GAME_MODES.uses = function (name) { return uses0.call(this, name) && (name !== 'deadEye' || deadEyeOn()); }; }

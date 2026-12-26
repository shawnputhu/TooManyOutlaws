// Outlaw behaviours and the spawner (engine rebuild stage 4c). The behaviour code lives in game/systems/OutlawBehaviours.js
// and game/systems/Spawner.js; this file gives them the game through a context and builds the standard brain and spawner.
//
// WHAT THE "CONTEXT" OBJECTS ARE: the behaviour code (how an outlaw walks, ducks, shoots) and the spawner code
// (who appears when) live in shared files that don't know about this game's globals. Each gets a context: an
// object of small functions and values that hand it what it needs. `get G(){return G}` is a "getter": every
// time the behaviour code reads ctx.G it gets the CURRENT stage object (a plain `G: G` would freeze the one that
// existed when this file loaded). The arrow functions like `rand:(a,b)=>rand(a,b)` are the same idea for
// functions: they always call the latest version, even if another file replaces it later.

/** The standard outlaw brain: the behaviour every ordinary outlaw uses. */
const OUTLAW_AI=standardOutlawBrain();
/** What the outlaw brain can use: the stage (G), screen width (W), timing values, random numbers, tuning,
 *  difficulty, and the game's movement helpers (jumping, falling, knock-back, the red warning flash). */
const OUTLAW_CTX={get G(){return G},get W(){return W},get RISEK(){return RISEK},get TM(){return TM},
 geom:sp=>geom(sp),rand:(a,b)=>rand(a,b),tune:k=>tune(k),dmod:k=>dmod(k),fV:k=>fV(k),dSpeed:d=>dSpeed(d),
 chaseDust:()=>chaseDust(),dustHold:()=>dustHold(),enemyFire:e=>enemyFire(e),
 updJump:(e,dt)=>updJump(e,dt),updFall:(e,dt)=>updFall(e,dt),updAirDie:(e,dt)=>updAirDie(e,dt),
 kbStepE:(e,dt)=>kbStepE(e,dt),redUpd:(e,dt)=>redUpd(e,dt)};
/** The standard spawner: decides when and where outlaws appear. */
const SPAWNER=standardSpawner();
/** What the spawner can use: the stage, how common each outlaw tier is (TIER_W), "is this spot on screen?",
 *  random picks, tuning, the functions that create outlaws and jumpers, and the hint banner. */
const SPAWN_CTX={get G(){return G},get TIER_W(){return TIER_W},onScreen:sp=>onScreen(sp),pick:a=>pick(a),rand:(a,b)=>rand(a,b),tune:k=>tune(k),
 makeEnemy:(sp,t,o)=>makeEnemy(sp,t,o),makeJumper:(sp,o)=>makeJumper(sp,o),jumperRoll:()=>jumperRoll(),hint:m=>hint(m),spawnNext:()=>spawnNext()};
if(window.__TESTMODE)Object.assign(window.__DGX||{},{OUTLAW_AI,SPAWNER});

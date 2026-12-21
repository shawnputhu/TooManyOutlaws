// Outlaw behaviours and the spawner (engine rebuild stage 4c). The behaviour code lives in game/systems/OutlawBehaviours.js
// and game/systems/Spawner.js; this file gives them the game through a context and builds the standard brain and spawner.
const OUTLAW_AI=standardOutlawBrain();
const OUTLAW_CTX={get G(){return G},get W(){return W},get RISEK(){return RISEK},get TM(){return TM},
 geom:sp=>geom(sp),rand:(a,b)=>rand(a,b),tune:k=>tune(k),dmod:k=>dmod(k),fV:k=>fV(k),dSpeed:d=>dSpeed(d),
 chaseDust:()=>chaseDust(),dustHold:()=>dustHold(),enemyFire:e=>enemyFire(e),
 updJump:(e,dt)=>updJump(e,dt),updFall:(e,dt)=>updFall(e,dt),updAirDie:(e,dt)=>updAirDie(e,dt),
 kbStepE:(e,dt)=>kbStepE(e,dt),redUpd:(e,dt)=>redUpd(e,dt)};
const SPAWNER=standardSpawner();
const SPAWN_CTX={get G(){return G},get TIER_W(){return TIER_W},onScreen:sp=>onScreen(sp),pick:a=>pick(a),rand:(a,b)=>rand(a,b),tune:k=>tune(k),
 makeEnemy:(sp,t,o)=>makeEnemy(sp,t,o),makeJumper:(sp,o)=>makeJumper(sp,o),jumperRoll:()=>jumperRoll(),hint:m=>hint(m),spawnNext:()=>spawnNext()};
if(window.__TESTMODE)Object.assign(window.__DGX||{},{OUTLAW_AI,SPAWNER});

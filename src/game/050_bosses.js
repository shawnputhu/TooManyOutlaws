// Bosses (engine rebuild stage 4d). Phases and attacks: game/systems/BossPhases.js. Each boss's update in src/legacy is
// built with BOSS_AI.brain(b,{before,phases,attacks,after}); BOSS_REGISTRY replaces the fixed BOSSES list.
const BOSS_AI=new BossBrain(ENGINE.world.events);
const BOSS_REGISTRY=new BossRegistry();
[['madDog',bMadDog],['lou',bLou],['silas',bSilas],['dunn',bDunn],['hoss',bHoss],['conductor',bConductor],['lily',bLily],['dan',bDan],['duke',bDuke]]
 .forEach(([id,make],stage)=>BOSS_REGISTRY.register({id,stage,name:BOSSDEF[stage].name,make}));
if(window.__TESTMODE)Object.assign(window.__DGX||{},{BOSS_AI,BOSS_REGISTRY,BossPhaseChanged});

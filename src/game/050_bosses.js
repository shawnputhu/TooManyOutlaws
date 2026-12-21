// Bosses (engine rebuild stage 4d). Phases and attacks: game/systems/BossPhases.js. Each boss's update in src/legacy is
// built with BOSS_AI.brain(b,{before,phases,attacks,after}); BOSS_REGISTRY replaces the fixed BOSSES list.
const BOSS_AI=new BossBrain(ENGINE.world.events);
const BOSS_REGISTRY=new BossRegistry();
[['madDog',bMadDog],['lou',bLou],['silas',bSilas],['dunn',bDunn],['hoss',bHoss],['conductor',bConductor],['lily',bLily],['dan',bDan],['duke',bDuke]]
 .forEach(([id,make],stage)=>BOSS_REGISTRY.register({id,stage,mode:'campaign',name:BOSSDEF[stage].name,make}));
// the modes' own bosses: same boss parts, their own triggers and rules
BOSS_REGISTRY.register({id:'chico',mode:'range',name:'Chico the Tin Can',make:()=>{chicoStart();return G.range.chico}});
BOSS_REGISTRY.register({id:'hampton',mode:'hotel',name:'Hampton Foster, the Landlord',make:()=>HT&&HT.boss});
/** The boss on screen now, whichever mode owns it. */
function currentBoss(){if(MODE==='hotel')return HT?HT.boss:null;if(!G)return null;if(G.range)return G.range.chico||null;return G.boss||null}
if(window.__TESTMODE)Object.assign(window.__DGX||{},{BOSS_AI,BOSS_REGISTRY,BossPhaseChanged});

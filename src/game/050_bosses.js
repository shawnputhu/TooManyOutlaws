// Bosses (engine rebuild stage 4d). Phases and attacks: game/systems/BossPhases.js. Each boss's update in src/legacy is
// built with BOSS_AI.brain(b,{before,phases,attacks,after}); BOSS_REGISTRY replaces the fixed BOSSES list.
//
// In simple terms: every boss fight is built from the same parts: phases (the fight changes as the boss loses
// health) and attacks (what he does in each phase). BOSS_AI assembles a boss's behaviour from those parts and
// announces phase changes as events. BOSS_REGISTRY is the list of every boss and how to create each one.

/** Builds boss behaviour from phases and attacks; announces BossPhaseChanged on the World's message board. */
const BOSS_AI=new BossBrain(ENGINE.world.events);
/** Every boss: its id, which stage or mode it belongs to, its name, and `make` (the function that creates it). */
const BOSS_REGISTRY=new BossRegistry();
// The nine campaign bosses, one per stage, in order: [id, the function that builds him]. `stage` is the list
// position (0 = stage 1). The display name comes from BOSSDEF, the campaign's boss table.
[['madDog',bMadDog],['lou',bLou],['silas',bSilas],['dunn',bDunn],['hoss',bHoss],['conductor',bConductor],['lily',bLily],['larry',bLarry],['dan',bDan]]
 .forEach(([id,make],stage)=>BOSS_REGISTRY.register({id,stage,mode:'campaign',name:BOSSDEF[stage].name,make}));
// the modes' own bosses: same boss parts, their own triggers and rules
// Chico (the shooting range's tin-can boss) and Hampton Foster (the Hotel's landlord).
BOSS_REGISTRY.register({id:'chico',mode:'range',name:'Chico the Tin Can',make:()=>{chicoStart();return G.range.chico}});
BOSS_REGISTRY.register({id:'hampton',mode:'hotel',name:'Hampton Foster, the Landlord',make:()=>HT&&HT.boss});
/** The boss on screen now, whichever mode owns it: Hampton in the Hotel, Chico at the range, else the stage's boss (or null). */
function currentBoss(){if(MODE==='hotel')return HT?HT.boss:null;if(!G)return null;if(G.range)return G.range.chico||null;return G.boss||null}
if(window.__TESTMODE)Object.assign(window.__DGX||{},{BOSS_AI,BOSS_REGISTRY,BossPhaseChanged});

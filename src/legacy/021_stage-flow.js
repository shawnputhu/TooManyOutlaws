/* ---------- stage flow ---------- */
/** The boss fight begins (after the Wanted poster): records the street as cleared, plays the boss music, and creates this stage's boss. Jailbreak gives 120 s. */
function beginBoss(){statRecord('stage','clear');if(G.rush)G.time=120;musicPlay(MUSIC_BOSS[G.i]);MODE='play';G.phase='boss';G.boss=BOSS_REGISTRY.make(G.i);POSTER=null}
/** The stage is lost (reason = why, shown on the fail screen): records it, the music fades, the fail screen opens. Jailbreak ends its run instead. */
function failStage__core(reason){if(MODE!=='play')return;statRecord(G.phase==='boss'?'boss':'stage','fail',reason);if(G.rush){G.forceOut=false;rushEnd(false,reason);return}histAdd(false);musicStop(2.5);MODE='fail';FAIL={reason,t:0,laughAt:0.8,daily:G.daily?dailyRecord(G.score,false):null};G.forceOut=false}
/**
 * The stage is won: records it, carries clock power-ups to the next stage (Jailbreak moves straight on), and works out
 * the bonuses: time left × $10, accuracy up to $1,000, hearts left × $100, and the stars' percentage. Then the results.
 */
function completeStage__core(){statRecord('boss','clear');RUN.clocks=G.clocks||0;
 if(G.rush){rushNext();return}
 const acc=G.shots?G.hits/G.shots:0,timeBonus=Math.floor(G.time)*10,accBonus=Math.round(acc*1000),hpBonus=Math.max(0,G.hp)*100,starPct=(G.stars||0)*tune('starP'),starBonus=Math.round(Math.max(0,G.score+timeBonus+accBonus+hpBonus)*starPct/100),total=Math.max(0,G.score+timeBonus+accBonus+hpBonus+starBonus);
 const r={stage:G.i,score:Math.max(0,G.score),timeBonus,accBonus,hpBonus,starBonus,starPct,stars:G.stars||0,total,acc,time:Math.floor(G.time),saved:G.saved,cows:G.cowsHit,t:0,newHigh:false};
 if(G.daily){r.daily=dailyRecord(total,true);RESULT=r;MODE='result';return}
 histAdd(true,total);
 if(!tuned()&&curMode()==='gs'&&total>(SAVE.high[G.i]||0)){SAVE.high[G.i]=total;SAVE.best[G.i]={total,acc:Math.round(acc*100),time:r.time,saved:r.saved,cows:r.cows};r.newHigh=true}
 SAVE.unlocked=Math.max(SAVE.unlocked,Math.min(9,G.i+2));
 RUN.total+=total;RUN.stats.push(r);
 if(G.i===8&&RUN.startStage===0&&RUN.stats.length===9){const shots=RUN.stats.reduce((a,s)=>a+s.acc,0)/9;const run={total:RUN.total,acc:Math.round(shots*100),saved:RUN.stats.reduce((a,s)=>a+s.saved,0),cows:RUN.stats.reduce((a,s)=>a+s.cows,0)};r.runBest=!tuned()&&curMode()==='gs'&&(!SAVE.bestRun||run.total>SAVE.bestRun.total);if(r.runBest)SAVE.bestRun=run;r.run=run}
 persist();RESULT=r;MODE='result'}


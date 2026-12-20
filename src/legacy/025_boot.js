/* ---------- boot ---------- */
let last=performance.now();
function loop(now){const rdt=Math.min(0.05,Math.max(0,(now-last)/1000));last=now;try{if(CTRL)musicTick();else if(!window.__TESTMODE)update(rdt);render()}catch(err){console.error(err)}requestAnimationFrame(loop)}
buildSprites();MENUBG=renderBg(STAGES[0]);
if(document.fonts&&document.fonts.load){document.fonts.load(`20px Rye`).then(()=>{MENUBG=renderBg(STAGES[0]);if(G&&G.st.type!=='chase')G.bg=renderBg(G.st,true)}).catch(()=>{})}
window.__DG={get BUS(){return BUS},get AC(){return AC},completeStage,openDaily,startDaily,dailyFor,dmod,rangeEnd,get SETT(){return SETT},tconf:()=>TCONF&&{prev:TCONF.prev,left:TCONF.until-performance.now()/1000},get TOUCH(){return TOUCH},ctrlDbg:()=>CTRLS.dbg(),hurt,failStage,get FAIL(){return FAIL},openJournal,get JN(){return JN},startRange,get SPR(){return SP},startCountdown,MUS,startEnding,startRush,get RUSH(){return RUSH},get ENDING(){return ENDING},MUS,get G(){return G},get MODE(){return MODE},set MODE(v){MODE=v},startStage,beginBoss,keys,hitAt,update,render,RUN:()=>RUN,onLeft,onRight,onKey,setMouse:(x,y)=>{mx=x;my=y},STAGES,bossDamage,bossRect,enemyRect,hittable,eTop,SAVE:()=>SAVE};
requestAnimationFrame(loop);

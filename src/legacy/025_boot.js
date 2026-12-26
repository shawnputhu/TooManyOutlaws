/* ---------- boot ---------- */
/** When the last frame happened (milliseconds). */
let last=performance.now();
// Fixed time step (engine rebuild, stage 5): the game always moves in 1/60 s steps, however fast or slow the screen is.
// Up to 3 catch-up steps a frame (the old 0.05 s cap); frames within 2 ms of 1/60 s count as exactly one step.
/** The game's fixed clock (see engine/core/Time.js): 1/60 s steps, at most 3 catch-up steps a frame, 2 ms "close enough". */
const FIXED=new Time({step:1/60,maxSteps:3,snap:0.002});
/**
 * The main loop, run once per screen refresh: works out the real time since the last frame, runs as many 1/60 s
 * update steps as that time allows, then draws. (On the controls overview it only keeps the music going. The tests
 * stop this loop and step the game themselves.) Errors are logged rather than stopping the game.
 */
function loop(now){const rdt=Math.max(0,(now-last)/1000);last=now;try{if(CTRL)musicTick();else if(!window.__TESTMODE){const n=FIXED.advance(rdt);for(let i=0;i<n;i++)update(FIXED.step)}render()}catch(err){console.error(err)}requestAnimationFrame(loop)}
// Start-up: build every sprite, draw the menu's background, and redraw it once the Western font has loaded (text
// drawn before the font arrives would use the fallback font).
buildSprites();
MENUBG=renderBg(STAGES[0]);
if(document.fonts&&document.fonts.load){document.fonts.load(`20px Rye`).then(()=>{MENUBG=renderBg(STAGES[0]);if(G&&G.st.type!=='chase')G.bg=renderBg(G.st,true)}).catch(()=>{})}
/** Test hooks: lets the automated tests read and drive parts of the game. */
window.__DG={get BUS(){return BUS},get AC(){return AC},completeStage,openDaily,startDaily,dailyFor,dmod,rangeEnd,get SETT(){return SETT},tconf:()=>TCONF&&{prev:TCONF.prev,left:TCONF.until-performance.now()/1000},get TOUCH(){return TOUCH},ctrlDbg:()=>CTRLS.dbg(),hurt,failStage,get FAIL(){return FAIL},openJournal,get JN(){return JN},startRange,get SPR(){return SP},startCountdown,MUS,startEnding,startRush,get RUSH(){return RUSH},get ENDING(){return ENDING},MUS,get G(){return G},get MODE(){return MODE},set MODE(v){MODE=v},startStage,beginBoss,keys,hitAt,update,render,RUN:()=>RUN,onLeft,onRight,onKey,setMouse:(x,y)=>{mx=x;my=y},STAGES,bossDamage,bossRect,enemyRect,hittable,eTop,SAVE:()=>SAVE};
// Go!
requestAnimationFrame(loop);

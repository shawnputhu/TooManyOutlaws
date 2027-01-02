/* ---------- High Noon: the mode (Dec 29) ----------
   Plays the duel engine from 170_high_noon.js as a game mode (MODE = 'noon'):
   - startNoon() opens it on the Three-way at noon's Wanted posters. While it's being tuned it opens only from
     Debug › High Noon; the main menu and the Campaign Trail still say "Coming soon";
   - the fixed 60-step clock (AR_STEP) runs the duel, so every duel is recorded as a replay (inputs + their step);
   - input: mouse / keyboard / touch, handled here while High Noon is on screen;
   - the debug menu gets a High Noon page: play the level, the generator, redo, the duel code (seed copier), replays,
     and High Noon's own tuners submenu (every number in the mode; the main Tuning page doesn't list them).
   Names used here: NOON = the High Noon run on screen (null when not in it). mx, my = the pointer in game units. */

// ================= the tuners: every High Noon number, in the debug menu's own High Noon submenu =================
// Each Hub tuner becomes a game tuner keyed 'hn' + group + '_' + name (G_ the duel, Y_ you, M_ every outlaw, K_ the
// rest). They're added to TROWS / TSECT here; their sections carry hn:1, so only the High Noon tuning page shows them.
// (The game read the saved tuning when it loaded, before these existed, so their saved values are read again here.)
(function(){const add=(list,pre,secOf)=>list.forEach(r=>{const k='hn'+pre+r[0];TROWS.push([k,r[1],r[2],r[3],r[4],r[5],0,'v']);TDEF[k]=r[5];TUNE[k]=r[5];TUDEF[k]=r[5];
  const sn=secOf(r);let s=TSECT.find(x=>x.hn&&x.n===sn);if(!s){s={id:'hn_'+TSECT.length,n:sn,hn:1,keys:[]};TSECT.push(s)}s.keys.push(k)});
 add(AR_G_T,'G_',()=>'The duel');add(AR_YOU_T,'Y_',()=>'You');add(AR_MAN_T,'M_',()=>'Every outlaw');add(AR_K_T,'K_',r=>r[6]);
 try{const t=JSON.parse(localStorage.getItem('dryGulch_tdef')||'null');if(t)for(const k in t)if(k.startsWith('hn')&&k in TDEF)TUDEF[k]=t[k]}catch(e){}
 try{const t=JSON.parse(localStorage.getItem('dryGulch_tune')||'null');if(t)for(const k in t)if(k.startsWith('hn')&&k in TDEF)TUNE[k]=t[k]}catch(e){}})();

// ================= the run =================
/** NOON = the High Noon run on screen: S = the duel's setup (what a duel code holds), lv = the level (or a generated
 *  duel's stand-in), sim = the duel engine running it, mode = 'intro' | 'play' | 'replay', inp = this step's input,
 *  acc = time not yet stepped, rec = the replay being recorded, rp = the replay being watched, held = fire held
 *  (mouse or finger), handBtn = the Hand button held, scrub = dragging the replay's scrub bar, early = an early press
 *  being carried out: how many shots you'd fired when you pressed, or null (see noonEarly), fingers = what each finger
 *  on the picture is doing (its number → 'aim', 'hand' or 'tap'), so a thumb on Hand never drags your aim. */
let NOON=null;
/** The debug view (each man's notches, eyes and targets; the rule behind each shot on the result). */
let NOON_DBGVIEW=false;
/** How many men the debug page's generator places. */
let NOON_GEN=4;
const noonClone=o=>JSON.parse(JSON.stringify(o));
/** A duel engine for setup S, with the men named by the level's names when it has them (otherwise by their spots). */
function noonSim(S,lv){const sim=arSim(noonClone(S));if(lv){sim.bg=lv.bg;sim.lesson=lv.number||0}   // a level's own backdrop; lesson = which of Baxter's lessons this is (0 = none)
 if(lv&&lv.names){const n0=sim.nm;sim.nm=id=>id===AR_YOU?'you':lv.names[id]||n0(id)}return sim}
/** The saved replays on this device, newest first. 30 are kept; the ones you've starred (keep) are never the ones dropped. */
const noonStore={get(){try{return JSON.parse(localStorage.getItem('dryGulch_noonReplays')||'[]')}catch(e){return []}},set(v){let spare=30-v.filter(r=>r.keep).length;try{localStorage.setItem('dryGulch_noonReplays',JSON.stringify(v.filter(r=>r.keep||spare-->0)))}catch(e){}},
 add(r){const a=noonStore.get();a.unshift(r);noonStore.set(a)}};
/** A fresh setup with the current tuners (from the debug menu) for difficulty diff. */
function noonNewSet(diff,seed){const T=HN_TUNE.get();return {seed:seed||((Date.now()%100000)+1),diff,g:{...arDefaults(AR_G_T),...T.g},y:{...arDefaults(AR_YOU_T),...T.y},k:{...arDefaults(AR_K_T),...T.k},allow12:false,men:[]}}
function noonAddMan(S,spot,e,grudge,sp){S.men.push({spot,e,sp:sp||'yellow',grudge:grudge??null,t:arManDefaults(e)})}
/** A level deals its men: a new mix of eyes and colours from the seed (Three-way at noon shuffles every retry). */
function noonDeal(S,lv){const R=soRand(S.seed);S.men=[];lv.men.forEach(d=>noonAddMan(S,d.spot,lv.shuffle?SO_EK[Math.floor(R()*4)]:d.e,d.grudge,lv.shuffle?SO_SK[Math.floor(R()*6)]:d.sp))}
/** The generator: n men on random spots of the 5 × 3 grid, random eyes and colours. */
function noonGenerate(n,diff){const S=noonNewSet(diff);const R=soRand(S.seed);S.allow12=n>6;AR_GRID.map(p=>p.id).sort(()=>R()-0.5).slice(0,n).forEach(p=>noonAddMan(S,p,SO_EK[Math.floor(R()*4)],null,SO_SK[Math.floor(R()*6)]));return S}
/** The stand-in "level" for a generated or loaded duel (just its title; its men are named by their spots). */
const noonFree=S=>({id:'free',title:'High Noon · '+S.men.length+(S.men.length>1?' men':' man')});
/** The level a replay was played on, as far as watching it needs: its title and the men's names. */
const noonLevelOf=(r,S)=>r.lv==='threeway'?SO_LV_THREEWAY:Object.assign(noonFree(S),r.title?{title:String(r.title).slice(0,40)}:{},Array.isArray(r.names)?{names:r.names.map(n=>String(n).slice(0,16))}:{});
/**
 * Opens High Noon. o.S = a setup to play (from the generator or a code); otherwise Three-way at noon, dealt fresh.
 * o.diff = the difficulty (otherwise the last one picked). Opens on the Wanted posters.
 */
function startNoon(o){o=o||{};const diff=o.diff||SAVE.noonDiff||(isCasual()?'pilgrim':'gunslinger');let S=o.S,lv;   // the first time, it follows the difficulty you play the Campaign Trail on
 if(S){S.diff=diff;lv=o.lv||noonFree(S)}else{S=noonNewSet(diff);noonDeal(S,SO_LV_THREEWAY);lv=SO_LV_THREEWAY}
 NOON={S,lv,sim:noonSim(S,lv),mode:'intro',inp:{x:480,y:300,d:false,fire:false,draw:false,de:false,style:(lv.lesson?0:SAVE.noonStyle)||'roll'},acc:0,rec:null,rp:null,held:false,handBtn:false,scrub:false,early:null,fingers:new Map()};
 if(!o.watch)noonTeach(NOON);gunshotLoad();NOON.sim.style=NOON.inp.style;PAUSED=false;G=null;DBG.from=false;MODE='noon';try{musicStop(0.5)}catch(e){}}
/** From the posters to Baxter's lessons: the next one you haven't finished, or the first again. */
function noonLearn(){const n=bxDone();bxLearn(n>=BX_LESSONS.length?0:n)}
/** Back to the main menu. */
function noonExit(){NOON=null;MODE='menu';try{musicPlay('screen-menu')}catch(e){}}
/** Steps out of the posters: the duel starts, and its recording with it. */
function noonPlay(){const N=NOON;if(!N||!N.S.men.length)return;N.rp=null;N.sim=noonSim(N.S,N.lv);N.sim.style=N.inp.style;N.mode='play';N.acc=0;N.early=null;
 N.rec={v:AR_VER,plat:soPlat(),input:TOUCH?'touch':'mouse',duel:arDuelCode(N.S),lv:N.lv.id,title:N.lv.title,names:N.lv.names,ev:[],at:new Date().toISOString(),last:{}};if(!N.lv.lesson)SAVE.noonStyle=N.inp.style}
/** ⟲ redo: this exact duel again from its first step (same seed, same men, the current tuners for the rest). */
function noonRedo(){if(!NOON)return;const T=HN_TUNE.get();Object.assign(NOON.S.g,arDefaults(AR_G_T),T.g);Object.assign(NOON.S.y,arDefaults(AR_YOU_T),T.y);Object.assign(NOON.S.k,arDefaults(AR_K_T),T.k);noonPlay()}
/** Again: a level deals a new mix (a new seed); a generated duel keeps its men with a new seed. Back to the posters. */
function noonRetry(){const N=NOON;if(!N)return;if(!N.lv.fixed)N.S.seed=(N.S.seed*7+13)%1000003+1;   /* fixed: a shared duel is the very same one every time */if(N.lv.id==='threeway')noonDeal(N.S,SO_LV_THREEWAY);N.sim=noonSim(N.S,N.lv);N.sim.style=N.inp.style;N.mode='intro';N.rp=null}
/** Picks a difficulty (remembered), and deals the duel again on it. */
function noonDiff(k){SAVE.noonDiff=k;try{persist()}catch(e){}if(NOON){NOON.S.diff=k;NOON.sim=noonSim(NOON.S,NOON.lv);NOON.sim.style=NOON.inp.style}}
/** Watch a replay: rebuild its duel from its code, then fast-forward from step 0 (it's deterministic). */
function noonWatch(r){if(!r||r.v!==AR_VER){toastT('That replay is from an older version of the rules');return}
 const S=arFromCode(r.duel);if(!NOON||MODE!=='noon')startNoon({S,diff:S.diff,lv:noonLevelOf(r,S),watch:true});const N=NOON;N.S=S;N.lv=noonLevelOf(r,S);
 N.rp={r,speed:1,paused:false,i:0,cur:{},end:r.steps||((r.ev.length?r.ev[r.ev.length-1][0]:0)+240),ev:r.ev};N.mode='replay';PAUSED=false;MODE='noon';noonSeek(0)}
/** A replay's input for a step: every recorded change up to it. */
function noonRpIn(rp,step){while(rp.i<rp.ev.length&&rp.ev[rp.i][0]<=step){Object.assign(rp.cur,rp.ev[rp.i][1]);rp.i++}return {...rp.cur}}
/** Rewind the replay and run it silently to step n (lands on the exact frame). */
function noonSeek(n){const N=NOON,rp=N.rp;N.sim=noonSim(N.S,N.lv);rp.i=0;rp.cur={x:480,y:300,d:false,fire:false,draw:false,de:false,style:'roll'};while(N.sim.step<n&&N.sim.ph!=='done')N.sim.tick(noonRpIn(rp,N.sim.step));N.sim.fx=[];if(N.sim.ph==='done')N.sim.pt=3}
/** Stop watching: back to that duel's posters. */
function noonStopReplay(){const N=NOON;if(!N)return;if(N.back){N.back();return}   /* opened from the replays list: back to it */N.rp=null;N.sim=noonSim(N.S,N.lv);N.sim.style=N.inp.style;N.mode='intro'}
const NOON_SCRUB={x:650,y:41,w:290,h:14};   // the replay's scrub bar (right of the buttons, clear of the result's headline)
function noonScrubTo(x){const N=NOON;if(!N||!N.rp)return;N.rp.paused=true;noonSeek(Math.round(clamp((x-NOON_SCRUB.x)/NOON_SCRUB.w,0,1)*(N.rp.end+60)))}

/** How near a miss still counts on a touch screen, in game pixels (about a fingertip: your finger hides what you're aiming at). */
const NOON_FINGER=26;
/**
 * A tap that just misses a man is moved onto him: the nearest standing man within NOON_FINGER of it. It changes the recorded
 * input, not the rules, so replays still match. A tap that already hits someone is left alone.
 */
function noonAssist(sim,inp){if(sim.hitAt(inp.x,inp.y))return;let best=null,bd=NOON_FINGER;for(const m of sim.men){if(!m.alive)continue;const z=stZoom(m.x,m.foot,m.s,AR_GZ),x=clamp(inp.x,z.x-5*z.s,z.x+5*z.s),y=clamp(inp.y,z.foot-20*z.s,z.foot-2*z.s),d=Math.hypot(x-inp.x,y-inp.y);if(d<bd){bd=d;best=[x,y]}}
 if(best){inp.x=Math.round(best[0]);inp.y=Math.round(best[1])}}
// ================= firing before your gun is up =================
/**
 * Seconds until your gun can fire. During the whip-cut that's the rest of the freeze and the cut, plus your draw; in the
 * gun view it's whatever is left of your draw (or of the second gun coming up).
 */
function noonReadyIn(sim){const G=sim.S.g;return sim.ph==='cut'?G.freeze+G.cut-sim.pt+sim.nextShot:sim.ph==='gun'?sim.nextShot-sim.pt:Infinity}
/**
 * You pressed fire. If a gun is still coming up (the first, or the second after six shots), the press is remembered with
 * the same EarlyPress the other modes use (190), so it clicks and shows the gold brackets, and goes off the moment the
 * gun is ready, wherever you're aiming by then. One press = one shot, even if you've let go.
 * It works by holding "fire" down for you in the recorded input; the rules don't change, so old replays still play.
 */
function noonEarly(){const N=NOON,sim=N.sim,n=sim.shots.length;
 if(!fOn('buffer')||sim.youDead||n>=12||!(sim.ph==='cut'||(sim.ph==='gun'&&n%6===0)))return;
 // forget it if the duel changed, you were shot, a held button already fired it, or Baxter stops the duel to talk
 const still=()=>NOON===N&&N.sim===sim&&N.mode==='play'&&!sim.youDead&&sim.shots.length===n&&!tutTalking();
 // handed over two steps ahead, so the very step the gun is ready already has "fire" down
 EARLY.offer({readyIn:()=>noonReadyIn(sim)-AR_STEP*2,still,go:()=>{N.early=n}},Infinity,earlyKept,earlyNo)}
// ================= the clock: fixed 60 steps a second =================
function noonUpdate(rdt){const N=NOON,sim=N.sim;rdt=Math.min(0.1,rdt);if(N.ready>0){N.ready-=rdt;return}   // a second to get your bearings after a pause (187)
 if(N.mode==='play'){N.acc+=rdt;while(N.acc>=AR_STEP){N.acc-=AR_STEP;const inp=N.inp;
   // the pointer → the world point under it (only the tension view leans in); D or the Hand button = hand held
   if(N.sim.ph==='tension'){const w=soCamIn(N.sim.cam,mx,my);inp.x=Math.round(w[0]);inp.y=Math.round(w[1])}else{inp.x=Math.round(mx);inp.y=Math.round(my)}
   inp.d=!!(keys.KeyD||N.handBtn);if(N.early!=null&&N.sim.shots.length!==N.early)N.early=null;   // the remembered shot has gone off
   inp.fire=!!(N.held||N.early!=null||(N.sim.ph==='gun'&&(keys.Space||keys.KeyA)));
   if(TOUCH&&inp.fire&&N.sim.ph==='gun')noonAssist(N.sim,inp);
   // record only what changed since the last step: [step, {changes}] (that's what keeps replays small)
   const si={...inp},ch={};for(const k of ['x','y','d','fire','draw','de','style'])if(si[k]!==N.rec.last[k]){ch[k]=si[k];N.rec.last[k]=si[k]}if(Object.keys(ch).length)N.rec.ev.push([N.sim.step,ch]);
   N.sim.tick(si);inp.draw=false;inp.de=false;
   if(N.sim.ph==='done'&&!N.rec.done){N.rec.done=true;N.rec.res=N.sim.res.stand;N.rec.win=N.sim.res.win;N.rec.steps=N.sim.step;const {last:_,done:__,...keep}=N.rec;if(!N.lv.lesson)noonStore.add(keep);if(N.lv.done)N.lv.done(N);   /* a level can do something of its own when it ends (the ladder pays you) */
   
    if(N.sim.res.win&&N.lv.id==='threeway'){SAVE.modeDone=SAVE.modeDone||{};if(!SAVE.modeDone.noonWon){SAVE.modeDone.noonWon=true;try{persist()}catch(e){}}}}   /* your first win takes the NEW badge off the menu card */}}
 else if(N.mode==='replay'&&N.rp){if(!N.rp.paused){N.acc+=rdt*N.rp.speed;while(N.acc>=AR_STEP&&N.sim.step<N.rp.end+60){N.acc-=AR_STEP;N.sim.tick(noonRpIn(N.rp,N.sim.step))}}}
 else{N.acc=0;N.sim.pt+=0}
 // the sim's sounds (the eye flick is a short click; "his eyes are on you" a soft thump)
 if(N.sim.fx.length){if(N.mode!=='intro')N.sim.fx.forEach(([k,a])=>k==='flick'?soSfx.play('pop',a+6):k==='look'?soSfx.play('beat',0.35):soSfx.play(k,a));N.sim.fx=[]}}
// The wind: a breeze on the posters and in the standoff, dead still from the first touch (the held breath), then back for
// the result. Anywhere else in the game it's off, unless a story scene is running it.
PIPES.update.around('175_noon_wind',7798,function(next,rdt){const r=next(rdt);if(MODE==='noon'&&NOON&&!PAUSED){const p=NOON.sim.ph;WIND.set(p==='cut'||p==='gun'?0:p==='done'?0.045:0.035);WIND.step(rdt)}else if(MODE!=='story'&&WIND.level)WIND.set(0);else if(MODE==='story')WIND.step(rdt);return r});
PIPES.update.around('175_noon_update',7800,function(next,rdt){if(MODE==='noon'){DBG.from=false;if(NOON&&!PAUSED)noonUpdate(rdt)}return next(rdt)});

// ================= drawing =================
/** One small dark button (the top-right corner tools and the replay controls). */
function noonBtn(g,x,y,w,h,label,cb,on){rr(g,x,y,w,h,7);g.fillStyle=on?'#f2c94c':'rgba(20,16,12,0.82)';g.fill();g.lineWidth=1.5;g.strokeStyle='#e8d8b0';g.stroke();sans(g,label,x+w/2,y+h/2+1,12,on?'#2b1d14':'#fff8ec','center',800);BTNS.push({x,y,w,h,cb,quiet:true})}
function drawNoon(g){const N=NOON;if(!N){MODE='menu';return}const sim=N.sim,t=performance.now()/1000,live=N.mode==='replay'&&N.rp?N.rp.cur:N.inp,ax=live.x??mx,ay=live.y??my;
 const opt={grid:false,debug:NOON_DBGVIEW,gx:ax,dHeld:!!live.d,replay:N.mode==='replay'&&N.rp?N.rp.r.plat:null};g.save();
 if(N.mode==='intro'&&N.lv.lesson&&tutTalking()){g.save();g.translate(0,-TUT.shift);arDrawFrame(g,sim,t,{});g.restore();if(TUT.shift<60){arDrawRings(g,sim,t,m=>[m.x,m.foot,m.s],false);arDrawBars(g,sim,{})}}   // Baxter's talking: the yard and the men, moved up clear of his panel; or in place, with the rings and buttons he's pointing at
 else if(N.mode==='intro'){if(sim.men.length>4)drawCrowdIntro(g,sim,t,N.lv);else{arDrawIntro(g,sim,t,N.lv);if(N.lv.line)a2t(g,N.lv.line,480,85,14,'#f0dcb0')}
  // the difficulty, under the posters
  if(!N.lv.lesson&&!noonPadUp())SO_DK.forEach((k,i)=>button(g,282+i*136,430,128,40,SO_DIFF[k].name,()=>noonDiff(k),{size:15,fill:sim.S.diff===k?'#f2c94c':'#fff8ec'}));
  if(!N.lv.lesson&&!noonPadUp())button(g,92,430,172,40,'How to duel',()=>{SFX.click();openDuelCards('posters')},{size:15,fill:'#dfeecb'});
  if(!N.lv.lesson&&!noonPadUp()&&bxKnown())button(g,716,8,166,30,'Learn with Baxter',noonLearn,{size:13,r:10,fill:'#9fd0e8'})}   // his lessons, once level 5 is beaten
 else if(sim.ph==='tension'){g.save();soCamOn(g,sim.cam);arDrawFrame(g,sim,t,opt);if(sim.D.rings)arDrawRings(g,sim,t,m=>[m.x,m.foot,m.s],false);if(opt.debug)arDrawDebug(g,sim);
  {g.globalAlpha=0.85;   // where you're looking (on touch as well: your eyes stay where your finger last was)
  g.strokeStyle='#fff8ec';g.lineWidth=2;g.beginPath();g.ellipse(ax,ay,22,12,0,0,7);g.stroke()}g.restore();soVignette(g,sim.dz,sim.S.k.vig);arDrawEdges(g,sim);arDrawBars(g,sim,opt)}
 else if(sim.ph==='cut'){g.save();soCamOn(g,sim.cam);arDrawFrame(g,sim,t,{});
  // the contact flash where his hand meets his gun; then every ring shows
  const w=sim.brk.who,hx=w===AR_YOU?96:sim.men[w].x+4.3*sim.men[w].s,hy=w===AR_YOU?452:sim.men[w].foot-10.5*sim.men[w].s,fk=Math.min(1,sim.pt/0.12);
  g.fillStyle='rgba(255,241,176,'+(1-fk*0.6)+')';g.beginPath();for(let j=0;j<12;j++){const q=j*Math.PI/6,r=(j%2?6:16)*(0.6+fk*0.8);g.lineTo(hx+Math.cos(q)*r,hy+Math.sin(q)*r)}g.fill();
  if(sim.D.rings||sim.pt>0.08)arDrawRings(g,sim,t,m=>[m.x,m.foot,m.s],false);g.restore();soVignette(g,sim.dz,sim.S.k.vig);const fz=sim.S.g.freeze;
  if(sim.pt<fz){let x,y,rx,ry;if(w===AR_YOU){x=96;y=470;rx=90;ry=80}else{const m=sim.men[w];x=(m.x-sim.cam.x)*sim.cam.z+sim.cam.x;y=(m.foot-12*m.s-sim.cam.y)*sim.cam.z+sim.cam.y;rx=9*m.s*sim.cam.z;ry=15*m.s*sim.cam.z}
   soSpot(g,x,y,rx,ry,0.45*Math.min(1,sim.pt/0.06));const say=w===AR_YOU?'YOU TOUCHED FIRST!':'HE TOUCHED FIRST!';g.font='32px '+RYE;const half=g.measureText(say).width/2+14;   // half the sign's width, so it never runs off the edge
   a2t(g,say,Math.max(half,Math.min(960-half,x)),Math.max(70,y-ry-22),32,'#c23b22')}
  else{g.fillStyle='rgba(255,248,236,'+Math.min(1,(sim.pt-fz)/sim.S.g.cut)+')';g.fillRect(0,0,960,540)}}
 else if(sim.ph==='gun')arDrawGun(g,sim,ax,ay,t);
 else if(noonRecapOn()&&N.mode==='play'){drawRecap(g,t);if(!N.lv.lesson&&!N.lv.card&&N.recap.over){button(g,250,452,140,42,N.lv.id==='threeway'?'New mix':'Again',noonRetry,{size:16,fill:'#f2c94c'});button(g,410,452,140,42,'See it again',()=>{N.recap=null},{size:15});button(g,570,452,140,42,'Menu',noonExit,{size:16})}}
 else{arDrawResult(g,sim,t,opt);arDrawBars(g,sim,opt);
  if(!N.lv.lesson&&N.mode==='play'&&sim.pt>0.8){button(g,250,410,140,42,N.lv.id==='threeway'?'New mix':'Again',noonRetry,{size:16,fill:'#f2c94c'});button(g,410,410,140,42,'Watch replay',()=>{const r=noonStore.get()[0];if(r)noonWatch(r)},{size:15});button(g,570,410,140,42,'Menu',noonExit,{size:16})}}
 if(N.ready>0)outlined(g,'Ready…',480,230,58,'#f2c94c');g.restore();if(PAUSED){drawNoonPause(g);return}
 // the replay controls along the top: pause, speed, restart, stop, and the scrub bar
 if(N.mode==='replay'&&N.rp){const rp=N.rp;[[rp.paused?'Play':'Pause',()=>rp.paused=!rp.paused,rp.paused],['0.25×',()=>{rp.speed=0.25;rp.paused=false},rp.speed===0.25],['0.5×',()=>{rp.speed=0.5;rp.paused=false},rp.speed===0.5],['1×',()=>{rp.speed=1;rp.paused=false},rp.speed===1],['⟲',()=>noonSeek(0)],['Debug',()=>NOON_DBGVIEW=!NOON_DBGVIEW,NOON_DBGVIEW],['Stop',noonStopReplay]].forEach(([l,cb,on],i)=>noonBtn(g,140+i*72,37,66,24,l,cb,on));
  const S=NOON_SCRUB,f=Math.min(1,sim.step/(rp.end+60));rr(g,S.x,S.y,S.w,S.h,9);g.fillStyle='rgba(20,16,12,0.8)';g.fill();rr(g,S.x,S.y,Math.max(S.h,S.w*f),S.h,9);g.fillStyle='#9fd0e8';g.fill();g.beginPath();g.arc(S.x+S.w*f,S.y+S.h/2,11,0,7);g.fillStyle='#fff8ec';g.fill();
  BTNS.push({x:S.x-10,y:S.y-8,w:S.w+20,h:S.h+16,cb:()=>{NOON.scrub=true;noonScrubTo(mx)},quiet:true});if(rp.paused)a2t(g,'PAUSED',70,56,15,'#9fd0e8','system-ui')}
 // the top-right corner: ⟲ redo and DBG (with debug unlocked), and Menu
 let x=950;const corner=(l,cb,w)=>{x-=w+6;noonBtn(g,x,8,w,26,l,cb)};if(N.lv.lesson)drawLesson(g);if(noonLive())corner('Pause',noonPause,60);else corner(N.lv.lesson?'Leave':N.lv.home?N.lv.home.t:'Menu',N.lv.lesson?tutLeave:N.lv.home?N.lv.home.go:noonExit,56);if(N.lv.hud&&N.mode==='play')N.lv.hud(g,N);if(DBG.unlocked&&!N.lv.lesson){corner('DBG',()=>{MODE='debug';DBG.page='noon'},44);if(N.mode!=='replay')corner('⟲',noonRedo,32)}}
SCREEN_DRAW.noon=g=>drawNoon(g);
PIPES.drawCrosshair.around('175_noon_cross',7802,function(_c,g){if(MODE==='noon'&&NOON&&(NOON.sim.ph==='tension'||NOON.sim.ph==='gun'||NOON.sim.ph==='cut')&&NOON.mode!=='intro')return;return _c(g)});

// ================= input while High Noon is on screen =================
// A click or tap that isn't on a button: steps out of the posters, picks a triangle corner, holds the Hand button,
// presses DRAW, or fires in the gun view (a click during the tension only looks). While a replay plays, it pauses.
// It answers what the press was: 'hand' or 'tap' for a button, 'aim' for anywhere on the street.
function noonPress(){const N=NOON;if(!N||PAUSED)return 'tap';if(N.mode==='replay'){if(N.rp)N.rp.paused=!N.rp.paused;return 'tap'}
 const up=noonPadUp();   // upright, these are big buttons under the picture instead
 // the triangle: anywhere near it picks its nearest corner, so a thumb doesn't have to hit a small dot
 if(!N.lv.lesson&&!up&&Math.hypot(mx-880,my-512)<50&&(N.mode==='intro'||N.sim.ph==='tension')){let bi=0,bd=1e9;for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3,d=Math.hypot(mx-880-Math.cos(a)*22,my-512-Math.sin(a)*22);if(d<bd){bd=d;bi=i}}noonStyle(SO_KEYS[bi]);return 'tap'}
 if(N.mode==='intro'){noonPlay();return 'tap'}
 if(N.sim.ph==='done'&&N.recap&&!N.recap.over){N.recap.next();return 'tap'}
 const sim=N.sim;
 if(!up&&sim.ph==='tension'&&sim.D.gaze&&mx>=400&&mx<=520&&my>=492){N.handBtn=true;return 'hand'}
 if(!up&&sim.ph==='tension'&&sim.D.gaze&&mx>=540&&mx<=660&&my>=492){N.inp.draw=true;return 'tap'}
 if(sim.ph==='tension'||sim.ph==='done')return 'aim';
 N.held=true;noonEarly();return 'aim'}
/** Picks a rapid-fire style (on the posters or in the standoff; once the guns are up it's settled), with a click so you know it took. */
function noonStyle(k){const N=NOON;if(!N||N.lv.lesson||!(N.mode==='intro'||N.sim.ph==='tension'))return;if(N.inp.style!==k)SFX.click();N.inp.style=k;SAVE.noonStyle=k;if(N.mode==='intro')N.sim.style=k}
const noonOn=()=>MODE==='noon'&&NOON&&!SETT&&!CTRL;
// mouse: High Noon takes the click before the game's own handler (buttons first, then noonPress)
cv.addEventListener('mousedown',e=>{if(!noonOn()||e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();grabFocus();toLocal(e);audio();if(clickUI())return;noonPress()},true);
cv.addEventListener('mousemove',e=>{if(MODE==='noon'&&NOON&&NOON.scrub){toLocal(e);noonScrubTo(mx)}});
addEventListener('mouseup',()=>{if(NOON){NOON.held=false;NOON.handBtn=false;NOON.scrub=false}});
// touch: a finger on the street is the pointer (drag to look or aim). Each finger is followed by its own number, so you can
// hold Hand (or a big upright button) with one thumb and look around with the other.
cv.addEventListener('touchstart',e=>{if(!noonOn())return;e.preventDefault();e.stopImmediatePropagation();audio();
 for(const t of e.changedTouches){const was=[mx,my],[x,y]=tPos(t);mx=x;my=y;let job='tap';if(!clickUI())job=noonPress()||'tap';else if(NOON&&NOON.scrub)job='aim';if(!NOON)return;
  NOON.fingers.set(t.identifier,job);if(job!=='aim'){mx=was[0];my=was[1]}}},{capture:true,passive:false});   // a tap on a button leaves your eyes where they were
cv.addEventListener('touchmove',e=>{if(!noonOn())return;e.preventDefault();e.stopImmediatePropagation();
 for(const t of e.changedTouches)if(NOON.fingers.get(t.identifier)==='aim'){const [x,y]=tPos(t);mx=x;my=y;if(NOON.scrub)noonScrubTo(mx)}},{capture:true,passive:false});
/** A finger left the picture: let go of what it was holding. */
function noonLift(e){if(!noonOn())return;e.preventDefault();e.stopImmediatePropagation();const N=NOON;
 for(const t of e.changedTouches){const job=N.fingers.get(t.identifier);N.fingers.delete(t.identifier);if(job==='hand')N.handBtn=false;if(job==='aim'&&![...N.fingers.values()].includes('aim')){N.held=false;N.scrub=false}}}
cv.addEventListener('touchend',noonLift,{capture:true,passive:false});cv.addEventListener('touchcancel',noonLift,{capture:true,passive:false});
// keys: 1 2 3 = the triangle · hold D = Hand · Space / A = DRAW (in the tension) or fire (in the gun view) · E = Dead-eye
//       R = again · W = watch the replay (on the result) · Esc = back to the menu
PIPES.onKey.around('175_noon_keys',7801,function(_k,code){if(MODE!=='noon'||!NOON)return _k(code);const N=NOON,sim=N.sim;
 if(noonLive()&&(code==='Escape'||code==='KeyP')){noonPause();return}if(PAUSED)return;
 if(code==='Escape'){if(N.lv.home)N.lv.home.go();else noonExit();return}
 if(N.mode==='replay'){if(code==='Space'&&N.rp)N.rp.paused=!N.rp.paused;return}
 const d=N.lv.lesson?-1:['Digit1','Digit2','Digit3'].indexOf(code);
 if(N.mode==='intro'){if(d>=0){noonStyle(SO_KEYS[d])}else if(code==='Space'||code==='Enter')noonPlay();return}
 if(d>=0){noonStyle(SO_KEYS[d])}
 else if(code==='Space'||code==='KeyA'){if(sim.ph==='tension'){if(sim.D.gaze)N.inp.draw=true}else if(sim.ph==='done'){if(sim.pt>0.8&&!N.lv.lesson)noonRetry()}else noonEarly()}
 else if(code==='KeyE')N.inp.de=deadEyeOn();else if(N.lv.lesson)return;else if(code==='KeyR'&&sim.ph==='done')noonRetry();else if(code==='KeyW'&&sim.ph==='done'){const r=noonStore.get()[0];if(r)noonWatch(r)}});

// ================= High Noon's page in the debug menu =================
// Debug › High Noon: play the level on any difficulty · the generator · redo · the duel code (copy / paste: the seed
// copier) · the replays (watch, copy, delete, paste) · the debug view · and High Noon's own tuners.
function noonCopy(text,msg){try{navigator.clipboard.writeText(text);toastT(msg)}catch(e){prompt('Copy this:',text)}}
function drawNoonDebug(g){const L=(s,y)=>sans(g,s,60,y,14,'#9fd0e8','left',800);outlined(g,'High Noon',480,74,22,'#f2c94c');
 const diff=SAVE.noonDiff||'gunslinger';
 L('Play Three-way at noon',108);SO_DK.forEach((k,i)=>button(g,250+i*150,90,140,38,SO_DIFF[k].name,()=>startNoon({diff:k}),{size:14,fill:k===diff?'#f2c94c':'#fff8ec'}));
 button(g,720,90,200,38,'Tuners (High Noon)',()=>{TV.hn=true;TV.q='';TV.sec=TSECT.find(s=>s.hn).id;TPAGE=0;DBG.page='tune'},{size:14,fill:'#9fd0e8'});
 L('Generator',156);button(g,250,138,38,38,'−',()=>{NOON_GEN=Math.max(1,NOON_GEN-1)},{size:18});sans(g,NOON_GEN+(NOON_GEN>1?' men':' man'),330,157,15,'#f6e7c8','center',800);button(g,372,138,38,38,'+',()=>{NOON_GEN=Math.min(12,NOON_GEN+1)},{size:18});
 button(g,420,138,220,38,'Generate and play',()=>startNoon({S:noonGenerate(NOON_GEN,diff),diff}),{size:14,fill:'#f2c94c'});sans(g,'random spots, eyes and colours · '+SO_DIFF[diff].name,660,157,12,'#9fd0e8','left',600);
 const last=noonStore.get()[0];
 L('Last duel',204);button(g,250,186,150,38,'⟲ Redo it',()=>{if(!last){toastT('Play a duel first');return}const S=arFromCode(last.duel);startNoon({S,diff:S.diff,lv:last.lv==='threeway'?SO_LV_THREEWAY:null});noonPlay()},{size:14});
 button(g,410,186,190,38,'Copy its duel code',()=>{if(last)noonCopy(soEnc(last.duel),'Duel code copied: seed, men and tuners');else toastT('Play a duel first')},{size:14});
 button(g,610,186,160,38,'Paste a code',()=>{const t=prompt('Paste a duel code (or a replay code)');if(!t)return;try{const c=soDec(t);if(c.ev){noonWatch(c);return}const S=arFromCode(c.duel||c);startNoon({S,diff:S.diff})}catch(e){toastT('That code could not be read')}},{size:14});
 button(g,780,186,140,38,NOON_DBGVIEW?'Debug view: On':'Debug view: Off',()=>{NOON_DBGVIEW=!NOON_DBGVIEW},{size:13,fill:NOON_DBGVIEW?'#9fd0e8':'#fff8ec'});
 // the replays: the newest five on this device
 const all=noonStore.get();L('Replays ('+all.length+' kept on this device)',252);
 if(!all.length)sans(g,'None yet: every duel you finish is kept here.',60,284,13,'#f6e7c8','left',600);
 all.slice(0,5).forEach((r,i)=>{const y=268+i*42;sans(g,(r.lv==='threeway'?'Three-way':'Generated')+' · '+SO_DIFF[r.duel.df||'gunslinger'].name+' · '+r.plat+' ('+(r.input||'')+') · '+(r.res||'')+' · '+((r.steps||0)/60).toFixed(1)+' s',60,y+18,12,'#f6e7c8','left',600);
  button(g,640,y,90,34,'▶ Watch',()=>noonWatch(r),{size:13,fill:'#f2c94c'});button(g,740,y,90,34,'Copy',()=>noonCopy(soEnc(r),'Replay code copied'),{size:13});button(g,840,y,80,34,'Delete',()=>{const a=noonStore.get();a.splice(i,1);noonStore.set(a)},{size:13})});
 button(g,60,494,200,40,'Paste a replay code',()=>{const t=prompt('Paste a replay code');if(!t)return;try{noonWatch(soDec(t))}catch(e){toastT('That replay code could not be read')}},{size:14});
 button(g,380,494,200,40,'Back',()=>{DBG.page='main'},{size:16});
 button(g,600,494,150,40,'Intro scene',()=>playStory(dozenScene(),()=>{MODE='debug';DBG.page='noon'}),{size:14});button(g,770,494,150,40,'Tutorial',()=>startTutorial(0),{size:14});
 button(g,270,494,100,40,noonRecapOn()?'Recap: On':'Recap: Off',()=>{NOON_RECAP=!NOON_RECAP},{size:13,fill:noonRecapOn()?'#9fd0e8':'#fff8ec'})}
PIPES.drawDebug.around('175_noon_debug',6100,function(_dd,g){if(DBG.page==='main'){_dd(g);button(g,800,170,140,56,'High Noon',()=>{DBG.page='noon'},{size:17,fill:'#f2c94c'});return}
 if(DBG.page==='noon'){_dd(g);drawNoonDebug(g);return}return _dd(g)});
if(window.__TESTMODE)Object.assign(window.__DGX,{AR_YOU,noonAssist,startNoon,noonGet:()=>NOON,noonStore,noonPlay,noonRedo,noonRetry,noonWatch,noonGenerate,noonPress,noonUpdate,drawNoon});

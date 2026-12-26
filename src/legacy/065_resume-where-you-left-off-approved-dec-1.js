/* ---------- Resume where you left off (approved Dec 15) ----------
   • The opening only plays on a real launch: if the game was open in the last 30 minutes it goes straight back.
   • Switching away from the game pauses it at once.
   • Full save: while you're in a stage, fight or the range, the whole game state is saved every few seconds and the
     moment the game goes into the background. If the phone throws the page away, the next launch puts you back in
     the same spot, paused. Shots already in the air are the only thing that isn't kept.
   • The screen is kept awake during the opening and while you play (Wake Lock; iPhone Low Power Mode can still dim it). */
const RSM={key:'tmo_resume',last:'tmo_lastActive',iv:3,t:0,busy:false};
/** Should the opening play? Only if the game hasn't been open in the last 30 minutes (otherwise go straight back). */
function introShouldPlay(){try{const l=+localStorage.getItem('tmo_lastActive')||0;return!(Date.now()-l<30*60*1000)}catch(e){return true}}
/** Is there something worth saving right now? Playing or counting down in a real game (not a test, demo or tutorial). */
function rsmActive(){return(MODE==='play'||MODE==='countdown')&&G&&!G.test&&!(typeof DEMO!=='undefined'&&DEMO.cur)&&!(typeof TEST!=='undefined'&&TEST.on)&&!(typeof DBG!=='undefined'&&DBG.level)}
// a graph-safe copy: shared objects stay shared, functions and canvases are marked
/**
 * HOW THE SAVE WORKS, in simple terms: the game's state is a web of objects that point at each other (an outlaw can be
 * in two lists at once). Plain JSON would copy a shared object twice, and loading would give two separate copies.
 * So every object gets a number the first time it's seen and is stored once in a table (tab); everywhere else it
 * appears, only "see object number N" is written ({$r: N}). Things that can't be saved are marked instead:
 * functions {$f}, special objects like canvases {$x: type}, undefined {$u}, and odd numbers like Infinity {$n}.
 * roots = the named starting points (G, RUN...). Returns { r: roots, tab: table }.
 */
function rsmSer(roots){const ids=new Map(),tab=[];function enc(v){if(v===null||v===undefined)return v===undefined?{$u:1}:null;const t=typeof v;
  if(t==='number')return Number.isFinite(v)?v:{$n:String(v)};if(t==='string'||t==='boolean')return v;if(t==='function')return{$f:1};if(t!=='object')return null;
  const c=v.constructor&&v.constructor.name;if(c&&c!=='Object'&&c!=='Array')return{$x:c};
  if(ids.has(v))return{$r:ids.get(v)};const id=tab.length;ids.set(v,id);tab.push(null);
  if(Array.isArray(v))tab[id]={a:v.map(enc)};else{const o={};for(const k in v)o[k]=enc(v[k]);tab[id]={o}}return{$r:id}}
 const r={};for(const k in roots)r[k]=enc(roots[k]);return{r,tab}}
/** The reverse: rebuilds the objects from the table, making each one once so shared objects are shared again. Marked things come back as markers (RSM_FN / RSM_X). */
function rsmDes(S){const out=new Array(S.tab.length);function make(i){if(out[i])return out[i];const e=S.tab[i];out[i]=e.a?[]:{};const o=out[i];
  if(e.a)e.a.forEach((v,j)=>o[j]=dec(v));else for(const k in e.o)o[k]=dec(e.o[k]);return o}
 function dec(v){if(v===null||typeof v!=='object')return v;if('$r'in v)return make(v.$r);if(v.$u)return undefined;if('$n'in v)return Number(v.$n);if(v.$f)return RSM_FN;if(v.$x)return RSM_X;return v}
 const r={};for(const k in S.r)r[k]=dec(S.r[k]);return r}
/** The markers for "a function was here" and "a special object was here" (can't be saved). */
const RSM_FN={__rsmFn:1},RSM_X={__rsmX:1};
/** Does this plain object (looking up to 3 levels in) contain anything that couldn't be saved? */
function rsmHasLost(o,d){if(o===RSM_FN||o===RSM_X)return true;if(!o||typeof o!=='object'||d>3)return false;const c=o.constructor&&o.constructor.name;if(c&&c!=='Object'&&c!=='Array')return false;for(const k in o)if(rsmHasLost(o[k],d+1))return true;return false}
/** Copies saved values onto a freshly made object (e.g. a new boss), keeping the fresh object's functions where the save only has markers. */
function rsmMerge(fresh,saved,d){for(const k in saved){const v=saved[k];if(v===RSM_FN||v===RSM_X)continue;const f=fresh[k];
  if(d<6&&v&&typeof v==='object'&&f&&typeof f==='object'&&Array.isArray(v)===Array.isArray(f)){if(Array.isArray(v))f.length=v.length;rsmMerge(f,v,d+1)}else fresh[k]=v}return fresh}
/** Saves the whole game state (G, the run, the Hotel, the trail, Jailbreak!, arrows, the countdown, the music...) on the device, with the time. */
function rsmSave(){if(!rsmActive())return;try{const S=rsmSer({G,RUN,TRAIL:typeof TRAIL!=='undefined'?TRAIL:null,HT:typeof HT!=='undefined'?HT:null,TR:typeof TR!=='undefined'?TR:null,RUSH:typeof RUSH!=='undefined'?RUSH:null,ARROWS:typeof ARROWS!=='undefined'?ARROWS:null});
  localStorage.setItem(RSM.key,JSON.stringify({v:1,at:Date.now(),MODE,CD,CDN,LASTW:typeof LASTW!=='undefined'?LASTW:null,mus:MUS.cur,S}))}catch(e){}}
/** Forgets the save. */
function rsmClear(){try{localStorage.removeItem(RSM.key)}catch(e){}}
/**
 * Brings a saved game back (if under 7 days old): rebuilds the state, swaps in the real stage data, redraws the
 * background picture (pictures can't be saved), drops shots in the air, rebuilds the boss from its builder and copies
 * his saved values back on (his functions can't be saved), clears any leftover markers, and resumes paused.
 * If anything goes wrong it forgets the save and goes to the menu.
 */
function rsmRestore(){let J=null;try{J=JSON.parse(localStorage.getItem(RSM.key)||'null')}catch(e){}if(!J||J.v!==1)return false;
 if(Date.now()-J.at>7*24*3600*1000){rsmClear();return false}
 try{const R=rsmDes(J.S),g=R.G;if(!g||g.i==null)throw 0;
  if(typeof STAGES!=='undefined'&&STAGES[g.i]&&g.st&&STAGES[g.i].name===g.st.name)g.st=STAGES[g.i];
  G=g;if(G.range&&typeof rangeSprites==='function')rangeSprites();RUN=R.RUN||RUN;if(typeof TRAIL!=='undefined'&&R.TRAIL!==undefined)TRAIL=R.TRAIL;if(typeof HT!=='undefined'&&R.HT!==undefined)HT=R.HT;if(typeof TR!=='undefined'&&R.TR!==undefined)TR=R.TR;if(typeof RUSH!=='undefined'&&R.RUSH!==undefined)RUSH=R.RUSH;
  if(typeof ARROWS!=='undefined'){ARROWS.length=0;(R.ARROWS||[]).forEach(a=>ARROWS.push(a))}
  if(G.bg===RSM_X||G.bg===RSM_FN||!G.bg){G.bg=null;if(G.st&&G.st.type!=='chase'&&!G.range){try{G.bg=renderBg(G.st,true)}catch(e){}if(G.st.type==='interior'){try{tvInit()}catch(e){}}}}
  G.proj=(G.proj||[]).filter(p=>!rsmHasLost(p,0));
  if(G.boss&&rsmHasLost(G.boss,0)){const sv=G.boss,keep={crows:G.crows,hint:G.hint,hintT:G.hintT,forceOut:G.forceOut,enemies:G.enemies,civs:G.civs,cows:G.cows,props:G.props};let fresh=null;
   try{if(BOSS_REGISTRY.forStage(sv.i)&&sv.i===G.i)fresh=BOSS_REGISTRY.make(sv.i)}catch(e){fresh=null}Object.assign(G,keep);
   if(fresh)G.boss=rsmMerge(fresh,sv,0);else G.boss=null}
  (function scrub(o,d){if(!o||typeof o!=='object'||d>8)return;const c=o.constructor&&o.constructor.name;if(c&&c!=='Object'&&c!=='Array')return;for(const k in o){if(o[k]===RSM_FN||o[k]===RSM_X)o[k]=null;else scrub(o[k],d+1)}})(G,0);
  MODE=J.MODE==='countdown'?'countdown':'play';CD=J.CD||0;CDN=J.CDN||CDN;if(J.LASTW&&typeof LASTW!=='undefined')LASTW=J.LASTW;PAUSED=true;PAUSEVIEW='main';POSTER=null;RESULT=null;FAIL=null;
  try{render()}catch(e){throw e}if(J.mus)try{musicPlay(J.mus)}catch(e){}RSM.restored=true;return true}
 catch(e){console.warn('resume failed',e);rsmClear();MODE='menu';G=null;return false}}
// pause the moment the game is hidden, and save
function rsmHide(){if(rsmActive()&&!PAUSED){PAUSED=true;PAUSEVIEW='main'}rsmSave();try{localStorage.setItem(RSM.last,String(Date.now()))}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)rsmHide();else wlSync()});
addEventListener('pagehide',rsmHide);
addEventListener('freeze',rsmHide,{capture:true});
addEventListener('blur',()=>{if(TOUCH)rsmHide()});
// keep saving while playing; forget the save once you leave the stage
PIPES.update.after('065_resume-where-you-left-off-approved-dec-1#128',6528,function(rdt){const now=performance.now();if(now-RSM.t>RSM.iv*1000){RSM.t=now;try{if(!document.hidden)localStorage.setItem(RSM.last,String(Date.now()))}catch(e){}
  if(rsmActive())rsmSave();else if(MODE!=='intro'&&!(MODE==='play'||MODE==='countdown'))rsmClear();wlSync()}});
// screen wake lock
/** The screen wake lock (stops the phone dimming): lock = the lock while held, want = should it be on, busy = asking for it. */
const WL={lock:null,want:false,busy:false};
/** Asks for the wake lock during the opening and play, and lets it go otherwise. */
function wlSync(){const want=!document.hidden&&(MODE==='intro'||MODE==='play'||MODE==='countdown');WL.want=want;
 if(want&&!WL.lock&&!WL.busy&&navigator.wakeLock&&navigator.wakeLock.request){WL.busy=true;navigator.wakeLock.request('screen').then(l=>{WL.lock=l;WL.busy=false;l.addEventListener('release',()=>{if(WL.lock===l)WL.lock=null});if(!WL.want){try{l.release()}catch(e){}}}).catch(()=>{WL.busy=false})}
 else if(!want&&WL.lock){const l=WL.lock;WL.lock=null;try{l.release()}catch(e){}}}
PIPES.introStart.around('065_resume-where-you-left-off-approved-dec-1#129',6529,function(_is){_is();wlSync()});
// the wake lock needs a user gesture on some phones: ask again on every press until it holds
for(const ty of['pointerdown','touchend','keydown'])addEventListener(ty,()=>{if(WL.want&&!WL.lock)wlSync()},{capture:true,passive:true});
// on launch: bring back a saved game (after the opening, if it plays)
PIPES.introEnd.around('065_resume-where-you-left-off-approved-dec-1#130',6530,function(_ie){_ie();if(!window.__TESTMODE)setTimeout(()=>{if(MODE==='menu')rsmRestore()},500)});
// Also try restoring shortly after start-up when there's no opening (it skips if a game has already started).
if(!window.__TESTMODE&&!/[?&]demo=/.test(location.search))setTimeout(()=>{if(MODE==='menu'&&!G)rsmRestore()},300);
// Check the wake lock shortly after start-up; give the automated tests access to these functions.
setTimeout(wlSync,500);
if(window.__TESTMODE)Object.assign(window.__DGX,{rsmSave,rsmRestore,rsmClear,rsmSer,rsmDes,introShouldPlay,WL,RSM,rsmHide});


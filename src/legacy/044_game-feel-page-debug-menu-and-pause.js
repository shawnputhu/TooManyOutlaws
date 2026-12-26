/* ---------- Game feel page (debug menu and pause) ---------- */
let FPAGE=0;
/** FPAGE = the page of the Game feel settings; FDRAG = the slider being dragged. */
const FDRAG={k:null};
/** The page's rows in order: each effect's on/off heading followed by its sliders (a heading never sits alone at the bottom of a column). */
function feelItems(){const out=[];FROWS.forEach(r=>{if(r[3].length&&out.length%13===12)out.push({sp:true});out.push({h:r});r[3].forEach(p=>out.push({p,on:r[0]}))});return out}
/** 26 rows per page, two columns of 13; fPos gives row i's position. */
const FPER=26;
function fPos(i){i=i%FPER;const col=i<13?0:1;return{x:col?492:28,y:84+(i%13)*29}}
/** Sets slider k from the pointer's x (within its range and rounded to its step) and saves. */
function feelSet(k,px){const it=feelItems().find(q=>q.p&&q.p[0]===k),idx=feelItems().indexOf(it),{x}=fPos(idx),p=it.p,X=x+200,TW=150,f=clamp((px-X)/TW,0,1);FEEL.v[k]=+(Math.round((p[2]+f*(p[3]-p[2]))/p[4])*p[4]).toFixed(3);feelSave()}
/** Draws the Game feel page (each effect, e.g. hit-stop or screen shake, can be switched on or off and adjusted), from the debug menu or the pause menu. */
function drawFeel(g,inPause){const items=feelItems(),pages=Math.ceil(items.length/FPER);FPAGE=Math.min(FPAGE,pages-1);
 if(inPause){g.fillStyle='rgba(20,26,34,0.94)';g.fillRect(0,0,W,H)}outlined(g,'Game feel',480,40,34,'#9fd0e8');
 items.forEach((it,i)=>{if(Math.floor(i/FPER)!==FPAGE)return;const{x,y}=fPos(i);if(it.sp)return;
  if(it.h){const k=it.h[0],on=FEEL.on[k];rr(g,x,y-10,20,20,5);g.fillStyle=on?'#9fd0e8':'#3a4a5a';g.fill();g.lineWidth=2;g.strokeStyle='#fff8ec';g.stroke();if(on){g.strokeStyle='#1f2a36';g.lineWidth=3;g.beginPath();g.moveTo(x+4,y);g.lineTo(x+9,y+5);g.lineTo(x+16,y-5);g.stroke()}
   const ch=fOffOn(k);if(ch){rr(g,x-6,y-13,440,26,8);g.fillStyle='rgba(224,138,43,0.16)';g.fill()}sans(g,(ch?'● ':'')+it.h[1]+(ch?(on?'  (default: off → now on)':'  (default: on → now off)'):''),x+30,y,13,ch?'#f2c94c':on?'#f6e7c8':'#7f8c99','left',800);BTNS.push({x:x-4,y:y-14,w:420,h:28,cb:()=>{FEEL.on[k]=!FEEL.on[k];feelSave()},quiet:true});return}
  const p=it.p,v=FEEL.v[p[0]],dis=!FEEL.on[it.on],off=fOffV(p[0]),X=x+200,TW=150,f=(v-p[2])/(p[3]-p[2]),fd=(FUDEF.v[p[0]]-p[2])/(p[3]-p[2]);g.globalAlpha=dis?0.35:1;const fmt=n=>(+n.toFixed(2))+(p[6]?' '+p[6]:'');
  if(off){rr(g,x+24,y-13,410,26,8);g.fillStyle='rgba(224,138,43,0.16)';g.fill()}sans(g,(off?'● ':'')+p[1],x+30,y-(off?5:0),12,off?'#f2c94c':'#c9d6e2','left',700);if(off)sans(g,fmt(FUDEF.v[p[0]])+' → '+fmt(v),x+30,y+8,10,'#f2c94c','left',700);rr(g,X,y-4,TW,8,4);g.fillStyle='#3a4a5a';g.fill();g.fillStyle='rgba(159,208,232,0.5)';g.fillRect(X+TW*fd-1,y-8,2,16);if(f>0.01){rr(g,X,y-4,Math.max(8,TW*f),8,4);g.fillStyle=off?'#e08a2b':'#9fd0e8';g.fill()}
  g.beginPath();g.arc(X+TW*f,y,8,0,7);g.fillStyle=FDRAG.k===p[0]?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();
  sans(g,(+v.toFixed(2))+(p[6]?' '+p[6]:''),X+TW+12,y,12,off?'#f2c94c':'#9fd0e8','left',800);g.globalAlpha=1;
  BTNS.push({x:X-12,y:y-14,w:TW+24,h:28,cb:()=>{FDRAG.k=p[0];feelSet(p[0],mx)},quiet:true})});
 const nOff=Object.keys(FDEF.on).filter(fOffOn).length+Object.keys(FDEF.v).filter(fOffV).length;sans(g,nOff?nOff+' changed from your defaults (orange).':'Everything at your defaults. Untick a box to switch that effect off.',480,476,12,nOff?'#f2c94c':'#9fd0e8','center',700);
 tunerBar(g,()=>{FEEL=JSON.parse(JSON.stringify(FUDEF));feelSave();SFX.click()},()=>{feelSaveDefaults();toastT('Saved as your defaults');SFX.click()},nOff>0,pages,()=>{FPAGE=(FPAGE+pages-1)%pages},()=>{FPAGE=(FPAGE+1)%pages},FPAGE);
 button(g,800,494,140,40,inPause?'Back to game':'Back',()=>{if(inPause){PAUSEVIEW='main';PAUSED=false}else DBG.page='main'},{size:15});drawToastT(g)}
// Dragging a slider with the mouse or a finger; letting go stops.
cv.addEventListener('mousemove',()=>{if(FDRAG.k){if((MODE==='debug'&&DBG.page==='feel')||(PAUSED&&PAUSEVIEW==='feel'))feelSet(FDRAG.k,mx);else FDRAG.k=null}});
addEventListener('mouseup',()=>{FDRAG.k=null});
cv.addEventListener('touchmove',e=>{if(!FDRAG.k||typeof tPos!=='function')return;e.preventDefault();const[x]=tPos(e.changedTouches[0]);feelSet(FDRAG.k,x)},{passive:false});
addEventListener('touchend',()=>{FDRAG.k=null});

// debug menu pages + pause views
// Adds the Game feel page to the debug screen, and the Game feel, Tuning and Stats overlay pages to the pause menu.
PIPES.drawDebug.around('044_game-feel-page-debug-menu-and-pause#20',4420,function(_dd,g){if(DBG.page==='feel'){g.fillStyle='#1f2a36';g.fillRect(0,0,W,H);drawFeel(g,false);return}if(DBG.page==='lab'){_dd(g);return}_dd(g)});
PIPES.drawPauseMenu.around('044_game-feel-page-debug-menu-and-pause#21',4421,function(_pm,g){if(PAUSEVIEW==='feel'){drawFeel(g,true);return}if(PAUSEVIEW==='tune'){g.fillStyle='rgba(20,26,34,0.94)';g.fillRect(0,0,W,H);outlined(g,'Tuning',480,40,34,'#9fd0e8');drawTuning(g);return}if(PAUSEVIEW==='overlay'){drawOvPick(g);return}_pm(g)});
/** Switches for the three stats windows (Performance, Damage, Animation). */
function ovToggles(g,x,y){[['ovPerf','Performance'],['ovDmg','Damage'],['ovAnim','Animation']].forEach(([k,l],i)=>{const on=!!DBG[k];button(g,x+i*210,y,196,42,`${l}: ${on?'On':'Off'}`,()=>{DBG[k]=!DBG[k];dbgSave()},{fill:on?'#9fd0e8':'#fff8ec',size:15})})}
/** The Stats overlay page in the pause menu: the three switches, the Test lab switch, and Back to game. */
function drawOvPick(g){g.fillStyle='rgba(20,26,34,0.94)';g.fillRect(0,0,W,H);outlined(g,'Stats overlay',480,90,34,'#9fd0e8');sans(g,'Shows at the top right while you play.',480,130,14,'#9fd0e8');ovToggles(g,170,170);
 button(g,170,240,300,44,LAB.on?'Test lab: On':'Test lab: Off',()=>{LAB.on=!LAB.on;dbgSave()},{fill:LAB.on?'#9fd0e8':'#fff8ec',size:16});button(g,490,240,300,44,'Back to game',()=>{PAUSEVIEW='main';PAUSED=false},{size:16,fill:'#f2c94c'})}
// remember overlay + lab switches with the other debug settings
{const _ds=dbgSave;dbgSave=function(){_ds();try{localStorage.setItem('tmo_dbg2',JSON.stringify({ovPerf:!!DBG.ovPerf,ovDmg:!!DBG.ovDmg,ovAnim:!!DBG.ovAnim,lab:LAB.on}))}catch(e){}}
 try{const d=JSON.parse(localStorage.getItem('tmo_dbg2')||'null');if(d){DBG.ovPerf=d.ovPerf;DBG.ovDmg=d.ovDmg;DBG.ovAnim=d.ovAnim;LAB.on=!!d.lab}}catch(e){}}
// backtick opens the lab panel / pauses into Game feel
PIPES.onKey.around('044_game-feel-page-debug-menu-and-pause#22',4422,function(_ok,code){if(code==='Backquote'&&DBG.unlocked&&MODE==='play'&&G){LAB.on=!LAB.on;LAB.open=true;dbgSave();return}if(code==='Period'&&LAB.on&&DBG.unlocked&&MODE==='play'){LAB.pause=true;LAB.step=true;return}return _ok(code)});
// Let the automated tests read and set the pause state and page.
if(window.__TESTMODE){Object.defineProperty(window.__DGX,'PAUSED',{get:()=>PAUSED,set:v=>{PAUSED=v}});Object.defineProperty(window.__DGX,'PV',{get:()=>PAUSEVIEW,set:v=>{PAUSEVIEW=v}});Object.defineProperty(window.__DGX,'SETT',{get:()=>SETT});Object.assign(window.__DGX,{openSettings,FEEL,FX,LAB,ST,fOn,fV,feelItems,arCheck,drawFeel,labSpawn,labBoss,cylPos})}

// Show the tuning page's short messages.
PIPES.drawTuning.around('044_game-feel-page-debug-menu-and-pause#23',4423,function(_dt,g){_dt(g);drawToastT(g)});


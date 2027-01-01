/* ---------- touch / mobile controls ---------- */
let TOUCH=false;
// Start in touch mode if the main pointer is a finger (a "coarse" pointer), not a mouse.
try{TOUCH=matchMedia('(pointer:coarse)').matches}catch(e){}
// Remove an old saved touch choice from earlier versions (the game now decides from the device).
try{localStorage.removeItem('dryGulch_touch')}catch(e){}
/* ---- 10-second confirm after switching control style ---- */
let TCONF=null;
/**
 * After switching between touch and keyboard + mouse, a box asks to keep the change; with no answer it goes back
 * after 10 seconds (so a mistaken switch can't leave you stuck with controls you can't use).
 * TCONF = that box while showing ({ prev: the old style, until: when it reverts }); TCK / TCR = its Keep and Revert buttons.
 */
const TCK={x:300,y:318,w:170,h:48},TCR={x:490,y:318,w:170,h:48};
/** Switches control style and opens the keep-or-revert box. */
function switchTouch(v){if(v===TOUCH)return;const prev=TOUCH;setTouch(v);GATE0=null;if(needGate())return;TCONF={prev,until:performance.now()/1000+10}}
/** Keep: closes the box. Revert: switches back (auto = the 10 seconds ran out). tconfTick reverts when time is up. */
function tconfKeep(){uiShot();TCONF=null}
function tconfRevert(auto){if(!TCONF)return;const p=TCONF.prev;TCONF=null;setTouch(p);if(!auto)uiShot();pop(p?'Back to touch controls':'Back to keyboard + mouse',480,150,'#fff8ec',20)}
function tconfTick(){if(TCONF&&performance.now()/1000>=TCONF.until)tconfRevert(true)}
/** A tap or click on the box: Keep or Revert. */
function tconfPress(x,y){const In=r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;if(In(TCK))tconfKeep();else if(In(TCR))tconfRevert(false);return true}
/** Draws the keep-or-revert box with its countdown. */
function drawTConf(g){tconfTick();if(!TCONF)return;const left=Math.max(0,TCONF.until-performance.now()/1000),n=Math.ceil(left);
 g.fillStyle='rgba(20,10,4,0.6)';g.fillRect(0,0,W,H);rr(g,260,150,440,236,20);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,TOUCH?'Touch controls: On':'Touch controls: Off',480,186,26,'#4a2c14');sans(g,TOUCH?'Tap the scene to shoot, tap a cylinder to reload.':'Keyboard + mouse: hold A or D and click to shoot.',480,218,14,'#7a5a3a');
 sans(g,'Keep these controls?',480,248,16,'#4a2c14','center',800);
 const cx=410,cy=284,r=16;g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle='#efdcb8';g.fill();g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*left/10);g.closePath();g.fillStyle='#e08a2b';g.fill();
 txt(g,String(n),cx,cy+1,16,'#2b1d14');sans(g,`Switching back in ${n}s`,cx+28,cy,13,'#7a5a3a','left',700);
 button(g,TCK.x,TCK.y,TCK.w,TCK.h,'Keep',()=>{},{size:20,fill:'#f2c94c'});button(g,TCR.x,TCR.y,TCR.w,TCR.h,'Switch back',()=>{},{size:18});
 if(TOUCH&&performance.now()-MOUSEAT<4000){g.strokeStyle='#2b1d14';g.lineWidth=3;g.beginPath();g.arc(mx,my,10,0,7);g.moveTo(mx-16,my);g.lineTo(mx+16,my);g.moveTo(mx,my-16);g.lineTo(mx,my+16);g.stroke()}}
/** Sets touch mode on or off. __kcap = the most the game may be scaled up (smaller on touch, leaving room for the controls); then it re-fits to the window. */
function setTouch(v){TOUCH=v;window.__kcap=v?1.75:2.5;resize()}
window.__kcap=TOUCH?1.75:2.5;
resize();
/** The touch controls list for help screens: [what you do, what it does]. */
const TOUCHROWS=[['Tap the scene','Fire one gun (they take turns)'],['Two-finger tap','Fire both guns, double damage'],['Tap the guns (bottom right)','Reload both guns together'],['Hide / Pop out (bottom left)','Duck into cover or come out'],['Dead-eye (above Pop out)','In cover: pop out in slow motion'],['Left-handed?','Swap them in Settings'],['Kickup Dust / Dodge','Train: hide in dust, tap Dodge'],['Tap Dead-eye','Slow motion for one full bar'],['Pause button','Pause'],['Pause menu','Settings and controls']];
/**
 * Swaps keyboard wording for touch wording in hints and tips ("Hold A or D and click" becomes "Tap the scene").
 * T(s) applies it (only in touch mode) — so every hint is written once, for the keyboard, and still reads right on a phone.
 */
const TMAP=[[/^Hold W!$/,'Hold Speed up!'],[/Hold A \(left gun\) or D \(right gun\) while you click to fire/,'Tap the scene to fire'],[/Click its cylinder to clear it/,'Tap its cylinder to clear it'],[/Press R, or hold A or D and right-click/,'Tap a cylinder to reload'],[/Hold A or D and right-click to reload/,'Tap a cylinder to reload'],[/Hold A and\/or D, then right-click to reload that gun/,'Tap a cylinder to reload'],[/Fire both guns \(A\+D\) on DRAW!/,'Two-finger tap on DRAW!'],[/Fire both guns!/,'Two-finger tap!'],[/Hold W to keep up\. Press S to dodge! Don't lose the train!/,'Hold Speed up to keep up. Tap Dodge to dodge!'],[/Ride close with W to hit him\. Hold S to drop back from his shotgun!/,'Hold Speed up to get in range. Let go to dodge his shotgun!'],[/Too far! Ride closer \(W\)/,'Too far! Hold Speed up'],[/Whistle! Hold W to keep up!/,'Whistle! Hold Speed up!'],[/Press W to pop out and shoot, W again to duck\. S pops out in Dead-eye\./,'Tap Pop out to shoot. Tap Hide to duck. Tap Dead-eye to pop out in slow motion.'],[/Press W to pop out of cover and shoot/,'Tap Pop out to shoot'],[/press W to pop out/,'tap Pop out'],[/W to catch up!/,'Speed up!'],[/Duck \(S\)/,'Hide'],[/Duck \(W\)/,'Hide'],[/Duck with S/,'Tap Hide'],[/Feint his shot first! Hide/,'Feint his shot first! Tap Hide'],[/Press W to pop out and shoot, W again to duck\./,'Tap Pop out to shoot. Tap Hide to duck.'],[/Hold space/i,'Tap Dead-eye'],[/then duck fast!/,'then tap Hide fast!']];
function T(s){if(!TOUCH||typeof s!=='string')return s;for(const[a,b]of TMAP)s=s.replace(a,b);return s}
/**
 * Touch state: speed = holding the chase's Speed up button (speedId = which finger); pend = a single tap waiting a
 * moment in case a second finger lands (that makes it a two-gun shot); nextL = which gun fires next (they take turns).
 */
const TB={speed:false,speedId:null,pend:null,nextL:true};
/** A finger's position in game coordinates (960 × 540), whatever size the screen is. */
function tPos(t){const r=cv.getBoundingClientRect();return[(t.clientX-r.left)/r.width*W,(t.clientY-r.top)/r.height*H]}
/** The on-screen buttons and where they are: pause, debug-back, reload, hide / pop out, dead-eye, and the chase's buttons. Left-handed mode swaps the sides. */
function touchBtns__core(){const L=touchBtnsAll();return deadEyeOn()?L:L.filter(b=>b.id!=='de')}   // (no Dead-eye button while it's switched off)
function touchBtnsAll(){const pp=pausePos();if(isPortrait())return[{id:'pause',x:pp.x-30,y:pp.y-28,w:60,h:56},{id:'dbg',x:760,y:100,w:120,h:32}];const lefty=!!(SAVE.settings&&SAVE.settings.lefty),RX=lefty?10:698,CX=lefty?698:10;return[{id:'pause',x:pp.x-30,y:pp.y-28,w:60,h:56},{id:'dbg',x:760,y:100,w:120,h:32},{id:'rel',x:RX,y:434,w:252,h:96},{id:'de',x:10,y:74,w:262,h:46},{id:'act',x:CX,y:434,w:252,h:96},{id:'dodge',x:426,y:476,w:108,h:56,chase:true}]}
/** Fires at (x, y) from a tap: both guns, or the next gun in turn (skipping one that's empty or jammed). */
function fireTouch__core(x,y,both){if(MODE!=='play'||PAUSED||!G||G.phase==='done')return;if(G.range&&rangeClick(x,y))return;mx=x;my=y;let guns;if(both)guns=[G.L,G.R];else{const ok=q=>!q.jam&&q.mag.length>0,order=TB.nextL?[G.L,G.R]:[G.R,G.L];const g=ok(order[0])?order[0]:ok(order[1])?order[1]:order[0];TB.nextL=g!==G.L;guns=[g]}fireGuns(guns)}
/**
 * A touch button was pressed: pause, back to debug, reload (or unjam), dead-eye on / off, the chase's dodge, or the
 * action button (hide / pop out, kick up dust or speed up in the chase; "No hiding" when a boss forces you out).
 */
function touchBtn__core(id,ident){if(!G)return;if(id==='pause'){PAUSED=true;PAUSEVIEW='main';return}if(id==='dbg'){if(DBG.from&&!PAUSED)debugBack();return}if(G.phase==='done')return;
 if(id==='rel'||id==='relL'||id==='relR'){if(G.L.jam||G.R.jam){if(G.L.jam)unjam(G.L);if(G.R.jam)unjam(G.R)}else reloadBoth()}
 else if(id==='de'){if(G.deRun>0){if(performance.now()-(G.deT0||0)>250){G.deRun=0;deSnap();SFX.click()}}else if(RUN.deadeye>0.02){const fr=RUN.deadeye-Math.floor(RUN.deadeye);G.deRun=(fr>0.02?fr:1)*4/Math.max(0.05,tune('deDrain'));G.deT0=performance.now();SFX.click()}}
 else if(id==='dodge'){chaseDodge()}else if(id==='act'){if(G.chase&&chaseDust())kickDust();else if(G.chase){TB.speed=true;TB.speedId=ident}else if(G.forceOut)hint('No hiding. Face him!');else G.coverTarget=G.coverTarget>0.5?0:1}}
/**
 * A finger touches the screen. Settings, the gear and menus come first. In play, each finger is either on a button or
 * a shot. Two fingers at once fire both guns. One finger waits 120 ms: if a second finger arrives within 140 ms it
 * becomes a two-gun shot, otherwise it fires one gun. (People never put two fingers down at exactly the same moment.)
 */
cv.addEventListener('touchstart',e=>{if(!TOUCH)return;e.preventDefault();audio();{const[sx,sy]=tPos(e.changedTouches[0]);if(SETT){mx=sx;settingsPress(sx,sy);return}if(inGear(sx,sy)){SFX.click();openSettings();return}}if(needGate())return;const list=[...e.changedTouches];if(CTRL){const[x,y]=tPos(list[0]);mx=x;my=y;CTRLS.press(x,y,0,true);return}
 if(MODE!=='play'||PAUSED){const[x,y]=tPos(list[0]);mx=x;my=y;onLeft();return}
 const shots=[];for(const t of list){const[x,y]=tPos(t);const bt=touchBtns().filter(q=>!q.chase||(G&&G.chase)).find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);if(bt){touchBtn(bt.id,t.identifier);continue}shots.push([x,y])}
 if(shots.length>=2){if(TB.pend){clearTimeout(TB.pend.h);TB.pend=null}fireTouch(shots[0][0],shots[0][1],true)}
 else if(shots.length===1){const now=performance.now();if(TB.pend&&now-TB.pend.t<140){const p=TB.pend;TB.pend=null;clearTimeout(p.h);fireTouch(p.x,p.y,true)}else{const p={x:shots[0][0],y:shots[0][1],t:now};p.h=setTimeout(()=>{if(TB.pend===p){TB.pend=null;fireTouch(p.x,p.y,false)}},120);TB.pend=p}}},{passive:false});
/** A finger lifts: finishes a slider drag, the full-screen gate, or lets go of Speed up. */
const tEnd=e=>{if(!TOUCH)return;e.preventDefault();if(SETT){settingsRelease();return}if(e.type==='touchend'&&needGate()){const[gx,gy]=tPos(e.changedTouches[0]);if(gateSB(gx,gy)){gateRevert();return}GATE0=null;goFullscreen();return}for(const t of e.changedTouches)if(t.identifier===TB.speedId){TB.speed=false;TB.speedId=null}};
cv.addEventListener('touchend',tEnd,{passive:false});
cv.addEventListener('touchcancel',tEnd,{passive:false});
/** Where the pause button sits (top right), and drawing it. */
function pausePos(){return{x:W-31,y:31}} // same top-right spot as the settings gear on every screen
function drawPauseBtn(g){const pp=pausePos(),hov=!TOUCH&&Math.hypot(mx-pp.x,my-pp.y)<23;g.beginPath();g.arc(pp.x,pp.y,21,0,7);g.fillStyle=hov?'#f2c94c':'rgba(255,248,236,0.95)';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();g.fillStyle='#4a2c14';g.fillRect(pp.x-8,pp.y-10,6,20);g.fillRect(pp.x+2,pp.y-10,6,20)}
/** Draws the touch controls during play (pause, reload panel, hide button, dead-eye...); in portrait the controls are drawn below the game instead. */
function drawTouchHUD__core(g){drawPauseBtn(g);if(isPortrait())return;
 if(G.phase==='done')return;const a=touchBtns().find(q=>q.id==='act');let lab,on=false;if(G.chase&&chaseDust()){lab=G.dustT>0?'Hidden':G.dustM<1?'Recharging':'Kickup Dust';on=G.dustT>0}else if(G.chase){lab='Speed up';on=TB.speed}else lab=G.coverTarget>0.5?'Pop out':'Hide';
 if(G.chase){const d=touchBtns().find(q=>q.id==='dodge');g.globalAlpha=0.82;rr(g,d.x,d.y,d.w,d.h,d.h/2);g.fillStyle=G.dodgeCD>0?'#e7dcc8':'#9fd0e8';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();g.globalAlpha=1;txt(g,'Dodge',d.x+d.w/2,d.y+d.h/2+1,19,'#24406e')}
 const cov=!G.chase,sub=G.chase?(chaseDust()?'Freezes their aim':'Hold'):lab==='Hide'?'Duck behind cover':'Shoot from cover';g.globalAlpha=1;rr(g,a.x,a.y,a.w,a.h,22);g.fillStyle=on?'#f2c94c':lab==='Hide'||G.chase?'#fff8ec':'#f2c94c';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();g.globalAlpha=1;txt(g,lab,a.x+a.w/2,a.y+a.h/2-8,26,'#4a2c14');sans(g,sub,a.x+a.w/2,a.y+a.h/2+22,13,'#7a5a3a','center',700);
}
/**
 * FULL SCREEN. FSOK = can this browser go full screen; FSBLOCKED = it refused once (stop asking); IOS = an iPhone or
 * iPad (iPads can pretend to be Macs, hence the touch-points check); IOSTIP = show the iPhone tip about more room.
 */
const FSOK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
let FSBLOCKED=false;
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let IOSTIP=false;
try{IOSTIP=IOS&&!(navigator.standalone===true)&&!localStorage.getItem('dryGulch_iostip')}catch(e){IOSTIP=IOS}
/** Is the game full screen now? INSTALLED = was it opened as an installed app (from the home screen)? */
function isFull(){return!!(document.fullscreenElement||document.webkitFullscreenElement)}
const INSTALLED=(()=>{try{return matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}})();
// the game follows however the player arranges their apps: once they've been full screen, or if the window is
// sharing the screen (split screen, pop-up video), it just keeps playing in its window
/** FSDONE = has it been full screen at least once; windowed = is the window much smaller than the screen (split screen etc.). */
let FSDONE=false;
function windowed(){try{const sw=screen.width,sh=screen.height;return innerWidth*innerHeight<0.62*sw*sh}catch(e){return false}}
function needGate(){return false} // no 'tap to play full screen' screen; the first tap goes full screen quietly (see below)
// On a phone, the first tap anywhere goes full screen (browsers only allow it after a tap).
addEventListener('pointerdown',function fs1(){removeEventListener('pointerdown',fs1);try{if(TOUCH&&FSOK&&!FSBLOCKED&&!windowed()&&!isFull())goFullscreen()}catch(e){}},{once:true});
function needRotate(){return false} // portrait is supported now: the game sits on top with big controls below (17_portrait.js)
/** Asks for full screen (with the browser bars hidden) and locks to landscape where allowed; remembers if it's refused. */
function goFullscreen(){try{const d=document.documentElement;const p=d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen?d.webkitRequestFullscreen():null;if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{FSBLOCKED=true});else if(!p)setTimeout(()=>{if(!isFull())FSBLOCKED=true},600)}catch(e){FSBLOCKED=true}}
// When full screen turns on or off, re-fit the game a moment later (once the window has its new size).
const onFsChange=()=>{if(isFull())FSDONE=true;setTimeout(resize,100)};
document.addEventListener('fullscreenchange',onFsChange);
document.addEventListener('webkitfullscreenchange',onFsChange);
/** The old "tap to play full screen" gate (switched off: needGate returns false). GSB = its "use keyboard + mouse" button. */
let GATE0=null;
const GSB={x:370,y:452,w:220,h:44};
function gateHasMouse(){try{return matchMedia('(any-pointer: fine)').matches||MOUSEAT>0}catch(e){return MOUSEAT>0}}
function gateRevert(){GATE0=null;setTouch(false);pop('Back to keyboard + mouse',480,150,'#fff8ec',20)}
function gateSB(x,y){return GATE0!=null&&x>=GSB.x&&x<=GSB.x+GSB.w&&y>=GSB.y&&y<=GSB.y+GSB.h}
function drawGate(g){drawSplash(g,'Tap to play full screen');BTNS.pop();
 if(!gateHasMouse()){GATE0=null;return}const now=performance.now()/1000;if(GATE0==null)GATE0=now;const left=Math.max(0,10-(now-GATE0)),n=Math.ceil(left);if(left<=0){gateRevert();return}
 sans(g,'On a computer with a mouse?',480,404,15,'#f6e7c8','center',800);
 const cx=360,cy=428,r=12;g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle='#5a4030';g.fill();g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*left/10);g.closePath();g.fillStyle='#e08a2b';g.fill();
 sans(g,`Switching back to keyboard + mouse in ${n}s`,cx+20,cy,14,'#f6e7c8','left',700);
 button(g,GSB.x,GSB.y,GSB.w,GSB.h,'Switch back now',()=>{},{size:17});
 g.strokeStyle='#f6e7c8';g.lineWidth=3;g.beginPath();g.arc(mx,my,10,0,7);g.moveTo(mx-16,my);g.lineTo(mx+16,my);g.moveTo(mx,my-16);g.lineTo(mx,my+16);g.stroke()}
/** The iPhone tip: Safari's aA button can hide the address bar for more room. */
function drawIosTip(g){g.fillStyle='rgba(30,18,10,0.7)';g.fillRect(0,0,W,H);rr(g,200,140,560,250,24);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();txt(g,'Tip for iPhone',480,182,28,'#4a2c14');sans(g,'For more room, tap the  aA  button in Safari\'s address bar',480,232,16,'#4a2c14');sans(g,'and choose  Hide Toolbar.',480,256,16,'#4a2c14');sans(g,'iPhones don\'t let web games go full screen.',480,290,13,'#7a5a3a');button(g,400,318,160,48,'Got it',()=>{IOSTIP=false;try{localStorage.setItem('dryGulch_iostip','1')}catch(e){}},{fill:'#f2c94c'})}
// Dragging a Settings slider with a finger.
cv.addEventListener('touchmove',e=>{if(!TOUCH||!SETT||!SETT.drag)return;e.preventDefault();const[x]=tPos(e.changedTouches[0]);settingsDrag(x)},{passive:false});

// phones, sideways: both cylinders share one Reload panel; the cover button takes the other corner
/** The Reload panel (phones, sideways): both cylinders (tap to reload or unjam), reload bars, and the bullets left in each gun. */
function drawTouchGuns(g){const lefty=!!(SAVE.settings&&SAVE.settings.lefty),RX=lefty?10:698,Y=434;panel(g,RX,Y,252,96);
 const cyl=(cx,cy,gun)=>{g.beginPath();g.arc(cx,cy,36,0,7);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2.5;g.strokeStyle=gun.jam||gun.empty>0?'#d6332a':'#7a4b22';g.stroke();if(gun.flash>0){g.beginPath();g.arc(cx,cy,42,0,7);g.strokeStyle='rgba(242,201,76,0.8)';g.lineWidth=4;g.stroke()}
  g.beginPath();g.arc(cx,cy,26,0,7);g.fillStyle='#6b727c';g.fill();for(let k=0;k<6;k++){const an=-Math.PI/2+k*Math.PI/3,x=cx+Math.cos(an)*14.5,y=cy+Math.sin(an)*14.5;g.beginPath();g.arc(x,y,6.2,0,7);const b=gun.mag[k];if(b){g.fillStyle=b==='gold'?'#f2c94c':'#dfe3e8';g.fill();g.lineWidth=1.5;g.strokeStyle=b==='gold'?'#b5871f':'#9aa0a8';g.stroke()}else{g.fillStyle='#2b2b2b';g.fill()}}g.beginPath();g.arc(cx,cy,3.5,0,7);g.fillStyle='#3a3f46';g.fill()};
 const pop=s=>typeof FX!=='undefined'&&fOn('numJuice')?FX.cylPop[s]:0;
 [[G.L,RX+44,'L'],[G.R,RX+208,'R']].forEach(([q,cx,s])=>{const p=pop(s);g.save();g.translate(cx,Y+48);g.scale(1+p*0.12,1+p*0.12);g.translate(-cx,-(Y+48));cyl(cx,Y+48,q);g.restore()});
 const jam=G.L.jam||G.R.jam,rel=G.L.reloading||G.R.reloading,empty=!G.L.mag.length&&!G.R.mag.length;
 txt(g,jam?'Unjam':rel?'Reloading':'Reload',RX+126,Y+22,17,jam||empty?'#d6332a':'#4a2c14');
 [[G.L,Y+44],[G.R,Y+66]].forEach(([q,by])=>{const bx=RX+90,bw=72;rr(g,bx,by,bw,10,5);g.fillStyle='#efdcb8';g.fill();const f=clamp((q.mag.length+(q.reloading?Math.max(0,q.rt)/(q.clearing?0.4:(typeof rPer==='function'?rPer():1.6/6)):0))/6,0,1);if(f>0){rr(g,bx,by,Math.max(10,bw*f),10,5);g.fillStyle=q.reloading?'#e08a2b':q.mag.includes('gold')?'#f2c94c':'#9aa0a8';g.fill()}if(typeof arDraw==='function')arDraw(g,q,bx,by-1,bw)});
 sans(g,G.L.mag.length+'  ·  '+G.R.mag.length,RX+126,Y+86,12,'#7a5a3a','center',700)}


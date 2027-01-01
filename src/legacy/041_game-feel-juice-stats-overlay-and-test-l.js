/* ---------- game feel ("juice"), stats overlay and test lab ---------- */
// Every feature has an on/off box and sliders on the Game feel page (debug menu, or pause › Debug › Game feel).
// Like the other tuners, changes only apply while debug is unlocked; players get the defaults below.
// row: key, label, group, [param key, label, min, max, step, default, unit]...
const FROWS=[
 ['hitstop','Hit-stop (short freeze on hits)','Shooting',[['hsHit','On a hit',0,120,5,40,'ms'],['hsKO','On a knock-out',0,200,5,80,'ms']]],
 ['flash','Hit flash (outlaw flashes white)','Shooting',[['flashMs','Length',0,200,10,60,'ms']]],
 ['shake','Screen shake','Shooting',[['shShot','Per shot',0,10,0.5,1.5,'px'],['shKO','Knock-out',0,16,0.5,4,'px']]],
 ['recoil','Cursor recoil','Shooting',[['recPx','Kick',0,24,1,7,'px'],['recBack','Settle speed',2,40,1,16,'']]],
 ['marker','Hit markers','Shooting',[['mkSize','Size',4,30,1,11,'px']]],
 ['miss','Miss impacts + bullet holes','Shooting',[['holeT','Hole fade time',0,12,0.5,5,'s']]],
 ['lastSlow','Slow motion on the last outlaw','Shooting',[['lsDur','Length',0.1,1.5,0.05,0.45,'s'],['lsScale','Speed',0.1,0.8,0.05,0.3,'×']]],
 ['sndvar','Sound pitch variety','Sound',[['pitchVar','Variation',0,20,1,5,'%']]],
 ['koDing','Knock-out ding (rises with combo)','Sound',[['dingVol','Volume',0,1,0.05,0.35,'']]],
 ['ammoCue','Heavier last bullet','Sound',[]],
 ['casings','Casings fall out on reload','Reload',[['casN','Most casings',1,6,1,6,'']]],
 ['active','Active reload (tap reload again in the sweet spot)','Reload',[['arPos','Sweet spot position',0.15,0.8,0.05,0.45,''],['arSize','Sweet spot size',0.05,0.4,0.01,0.16,''],['arFumble','Fumble delay',0,1.5,0.05,0.45,'s']]],
 ['numJuice','Score count-up, heart shake, cylinder pop, combo wobble','UI',[['scoreRate','Count-up speed',1,20,1,9,'']]],
 ['buffer','Input buffering (early presses still count)','Input',[['bufMs','Window',0,300,10,150,'ms'],['earlyMs','Before a reload or bolt is done',0,600,10,250,'ms']]],
 ['pad','Generous hit areas','Input',[['padPC','Mouse',0,16,1,3,'px'],['padTouch','Touch',0,24,1,10,'px']]],
 ['grace','Late-duck grace','Input',[['graceMs','Window',0,200,10,80,'ms']]],
 ['preload','Load the boss music while the stage plays','Input',[]],
 ['vibe','Phone vibration (Android)','Input',[['vibShot','Shot',0,60,5,12,'ms'],['vibHit','Hit',0,80,5,25,'ms']]],
 ['danger','Danger tick + red edge glow','Danger',[['dgVol','Tick volume',0,1,0.05,0.35,''],['dgGlow','Glow strength',0,1,0.05,0.45,'']]],
 ['duckFx','Duck dip, whoosh and bullets whizzing over cover','Danger',[['dipPx','Dip',0,20,1,7,'px']]],
 ['hurtFx','Screen shake when you get hit','Danger',[['hurtPx','Shake',0,24,1,11,'px']]],
 ['wStop','Hit-stop for rifle, shotgun and ×3 bow hits','Shooting',[['hsRifle','Rifle',0,200,5,70,'ms'],['hsShot','Shotgun',0,200,5,80,'ms'],['hsBow','Bow ×3',0,200,5,90,'ms']]],
 ['flinch','Outlaws flinch when a hit doesn\'t knock them out','Animation',[['flDur','Length',0,0.6,0.02,0.22,'s'],['flAng','Lean',0,0.4,0.01,0.14,'']]],
 ['winKO','Window knock-outs: slump over the sill or fall back inside','Animation',[['winSpd','Speed',0.4,2.5,0.05,1,'×']]],
 ['wKO','Knock-out matches the weapon','Animation',[['wKOp','How often',0,1,0.05,0.7,'']]],
 ['sway','Weapon sway in your hands','Animation',[['swayPx','Sway',0,6,0.5,1.5,'px']]],
 ['coverView','Weapon comes up to eye level in cover','Animation',[['cvScale','Size',2,5,0.1,3.6,'×']]],
 ['arrows','Arrows fly to the target and stick','Animation',[['arrowT','Stick time',0,10,0.5,4,'s']]],
 ['sixReload','Six-shooter reload animation','Animation',[]],
 ['sixTwirl','Twirl after a six-shooter reload','Animation',[['sixTwSpd','Turn + twirl speed',0.5,2.5,0.05,1,'×']]],
 ['ads','Shotgun/rifle: look down the barrel when aiming (reloads show from the side)','Animation',[['adsBlend','Switch speed',4,30,1,12,'']]],
 ['cvLow','Shotgun/rifle reload sits low in cover','Animation',[['cvLowY','Lower by',0,200,5,80,'px'],['cvLowX','Move right by',0,300,5,190,'px'],['cvLongK','Gun size in cover',1,2,0.05,1.4,'×']]],
 ['smoothDepth','Smooth scaling as outlaws move toward or away from you','Outlaws',[]],
 ['redTough','Red: the tough guy walks to your cover','Outlaws',[['redWalk','Walk time to your cover (at least)',7,20,0.5,7,'s'],['redNear','Where he stops (screen y)',500,620,5,560,'px'],['redLoom','Extra size at your cover',0,1,0.05,0.5,'×'],['redStagT','Stagger time',0.2,1.5,0.05,0.6,'s'],['redPush','Stagger push back',0,60,2,26,'px'],['redWind','Wind-up before he hits again',0.5,3,0.1,1.3,'s']]],
 ['orWin','Orange in windows and up high','Outlaws',[['orWinP','Chance (from stage 3)',0,1,0.05,0.35,'']]],
 ['knock','Knock-backs: shotgun, rifle and full-charge bow blow them away from you','Knock-backs',[['kbShot','Shotgun push',0.3,2,0.05,1,'×'],['kbRifle','Rifle push',0.3,2,0.05,0.9,'×'],['kbBow','Full bow push',0.3,2,0.05,0.85,'×'],['kbBounce','Bounce',0,0.8,0.05,0.3,''],['kbGrav','Gravity',400,2000,50,1100,''],['kbFade','Fade-out line (screen y)',300,360,2,348,'px'],['kbHS','Hit-stop on impact',0,150,5,70,'ms'],['kbShake','Shake on impact',0,20,1,8,'px']]],
 ['kbBld','Buildings jolt when hit, dust off the roof','Knock-backs',[]],
 ['kbProps','Props break: wreck stays, power-up floats up','Knock-backs',[['kbDrop','Power-up chance',0,1,0.05,0.35,'']]],
 ['kbOut','Outlaws knock into each other','Knock-backs',[]],
 ['kbFall','High-up outlaws fall to the ground','Knock-backs',[]],
 ['kbSnd','Impact sounds (thump, crack, straw, splash)','Knock-backs',[]],
 ['rfSteady','Rifle: steady shot (scope, sway, squeeze)','Rifle',[['rfSettle','Sway as you raise it',0,80,2,30,'px'],['rfSway','Sway while steady',0,30,0.5,5,'px'],['rfCalm','Steady time',0.3,4,0.1,1.4,'s'],['rfTire','Sway growth after that',0,80,2,24,'px'],['rfLimit','Time before you lower it',1.5,10,0.1,3.6,'s'],['rfZoom','Zoom',1.5,4,0.1,2.3,'×']]],
 ['rfNoLimit','Rifle: no time limit on the scope (sway stays steady)','Rifle',[]],
 ['rfLine','Rifle: line \'em up (collateral bonus)','Rifle',[['rfLineB','Bonus per extra outlaw',0,1000,50,250,'']]],
 ['sgSpread','Shotgun: 9 pellet lines and puffs','Shotgun',[]]];
/** FDEF = the built-in settings: every effect on, each slider at its default (from FROWS)... */
const FDEF={on:{},v:{}};
FROWS.forEach(r=>{FDEF.on[r[0]]=true;r[3].forEach(p=>FDEF.v[p[0]]=p[5])});
// ...except these two, which start off.
FDEF.on.rfNoLimit=false;
FDEF.on.active=false;/* active reload: off by default (Dec 25); the tuner box turns it on */
let FEEL=JSON.parse(JSON.stringify(FDEF));
/** FEEL = the settings in use; FUDEF = your saved defaults (the reset point); both are loaded from this device. */
let FUDEF=JSON.parse(JSON.stringify(FDEF));
try{const t=JSON.parse(localStorage.getItem('tmo_fdef')||'null');if(t){Object.assign(FUDEF.on,t.on||{});for(const k in t.v||{})if(k in FDEF.v)FUDEF.v[k]=t.v[k]}}catch(e){}
/** Saves the current settings as your defaults; fOffOn / fOffV: is this switch / slider different from your defaults (highlighted)? */
function feelSaveDefaults(){FUDEF=JSON.parse(JSON.stringify(FEEL));try{localStorage.setItem('tmo_fdef',JSON.stringify(FUDEF))}catch(e){}}
function fOffOn(k){return FEEL.on[k]!==FUDEF.on[k]}
function fOffV(k){return Math.abs(FEEL.v[k]-FUDEF.v[k])>1e-6}
try{const t=JSON.parse(localStorage.getItem('tmo_feel')||'null');if(t){Object.assign(FEEL.on,t.on||{});for(const k in t.v||{})if(k in FDEF.v)FEEL.v[k]=t.v[k]}}catch(e){}
/** Saves the current settings. */
function feelSave(){try{localStorage.setItem('tmo_feel',JSON.stringify(FEEL))}catch(e){}}
/** Reads a switch / slider: your settings while debug is unlocked, otherwise always the built-in ones (players never get tuned values). */
function fOn(k){return DBG.unlocked?!!FEEL.on[k]:FDEF.on[k]}
function fV(k){return DBG.unlocked?FEEL.v[k]:FDEF.v[k]}
/** Is any game-feel setting changed from the built-in ones? */
function feeled(){return DBG.unlocked&&(Object.keys(FDEF.on).some(k=>FEEL.on[k]!==FDEF.on[k])||Object.keys(FDEF.v).some(k=>Math.abs(FEEL.v[k]-FDEF.v[k])>1e-6))}

// ---- runtime state ----
/**
 * FX = the effects' running state: stop = hit-stop time left, slowT = slow motion, rec / recX = crosshair recoil,
 * marks = hit markers, holes = bullet holes on wood, parts = flying bits (splinters, glass, dust, casings),
 * buf = a shot saved while you were still popping out, scoreShown = the score as it counts up on screen,
 * heart / cylPop = HUD pulses, dip = the duck camera dip, duckAt = when you last ducked, glow = the danger glow,
 * ar = perfect / fumbled active reloads, hsCount = how many hit-stops.
 */
const FX={stop:0,slowT:0,rec:0,recX:0,marks:[],holes:[],parts:[],buf:null,scoreShown:0,heart:0,cylPop:{L:0,R:0},dip:0,lastCT:0,duckAt:-9,tickT:0,glow:0,ar:{perfect:0,fumble:0},hsCount:0};
/** ST = numbers for the stats overlay: frame, update and draw times, damage dealt, recent hits. now_ = the time in milliseconds. */
const ST={fr:[],upd:[],ren:[],dmgOut:0,hitsLog:[],lastFrame:performance.now()};
const now_=()=>performance.now();
/** Buzzes the phone for ms milliseconds (touch only, when switched on). */
function vib(ms){if(TOUCH&&fOn('vibe')&&ms>0&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
/** Hit-stop: the game almost freezes for ms milliseconds on a hit — a tiny pause that makes hits feel solid. */
function hitStop(ms){if(!fOn('hitstop')||ms<=0)return;FX.stop=Math.max(FX.stop,ms/1000);FX.hsCount++}
/** Shakes the screen by at least px pixels. */
function shakeBy(px){if(!fOn('shake')||!G)return;G.shake=Math.max(G.shake||0,px)}
/** Adds a hit marker (the little X) at (x, y). */
function mark(x,y,big){if(fOn('marker'))FX.marks.push({x,y,t:0,big})}
/** Throws n flying bits of a kind (splinters, glass, dust...) from (x, y), upward and outward. */
function parts(x,y,kind,n){for(let i=0;i<n;i++){const a=rand(-Math.PI,0),sp=rand(80,260);FX.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:rand(0.3,0.6),kind,r:rand(0,6),vr:rand(-18,18)})}}

// ---- sound pitch variety: every synth sound is nudged a little ----
// Replaces tone and noise with versions that shift the pitch slightly at random each time, so repeated sounds don't sound robotic.
{const _tone=tone,_noise=noise;
 tone=function(freq,dur,type,vol,to){if(fOn('sndvar')&&MODE==='play'){const v=fV('pitchVar')/100,k=1+rand(-v,v);freq*=k;if(to)to*=k}return _tone(freq,dur,type,vol,to)};
 noise=function(dur,freq,vol){if(fOn('sndvar')&&MODE==='play'){const v=fV('pitchVar')/100;freq*=1+rand(-v,v)}return _noise(dur,freq,vol)}}

// ---- what counts as the surface behind a miss ----
/** What a missed shot hit: metal (the chase), glass (a window), dust (the ground), or wood (a building). */
function surfaceAt(x,y){if(G.chase)return'metal';const w=(G.spawns||[]).find(sp=>(sp.kind==='window')&&sp.rect&&inR(x,y,sp.rect));if(w)return'glass';if(y>392)return'dust';const b=G.st?(G.st.bld||G.st.buildings||[]):[];if(b.some&&b.some(q=>q&&q.x!=null&&x>=q.x&&x<=q.x+(q.w||0)&&y>=(q.y||0)))return'wood';return y>300?'wood':null}

// ---- shooting ----
/**
 * Firing with game feel: a shot pressed while still popping out is saved and fired the moment you can ("buffer");
 * then recoil, shake, a buzz, a spent round flying from the cylinder, and a marker on a hit or the right bits on a miss.
 */
PIPES.fireGuns.around('041_game-feel-juice-stats-overlay-and-test-l#1',4101,function(_fire,guns){
 if(!G.chase&&!canShoot()&&fOn('buffer')&&G.coverTarget<0.5){FX.buf={guns,x:mx,y:my,t:now_()};return} // still popping out: fire the moment we can
 const s0=G.shots,h0=G.hits;const before=guns.map(q=>q.mag.length);_fire(guns);const n=G.shots-s0;if(n<=0)return;
 if(fOn('recoil')){FX.rec=Math.min(40,FX.rec+fV('recPx')*n);FX.recX+=rand(-2,2)*n}
 shakeBy(fV('shShot')*n);vib(fV('vibShot'));
 guns.forEach((q,i)=>{if(before[i]>q.mag.length){const side=q===G.L?'L':'R';const c=cylPos(side);FX.parts.push({x:c.x,y:c.y,vx:(side==='L'?-1:1)*rand(60,140),vy:-rand(160,260),t:0,life:0.7,kind:'round',r:0,vr:rand(10,20)});if(fOn('ammoCue')&&q.mag.length===0)tone(80,0.16,'sine',0.3,50)}});
 if(G.hits>h0){mark(mx,my,false);vib(fV('vibHit'))}
 else if(fOn('miss')){const s=surfaceAt(mx,my);if(s==='wood'){parts(mx,my,'wood',6);FX.holes.push({x:mx,y:my,t:0})}else if(s==='glass')parts(mx,my,'glass',7);else if(s==='dust')parts(mx,my,'dust',5);else if(s==='metal')parts(mx,my,'spark',5);if(FX.holes.length>40)FX.holes.shift()}});
/** Where each gun's cylinder is on screen (for casings and pops; moves with the touch layout and left-handed mode). */
function cylPos(side){const lefty=!!(SAVE.settings&&SAVE.settings.lefty);if(TOUCH&&!isPortrait()){const px=lefty?10:698;return{x:px+(side==='L'?44:208),y:482}}return{x:side==='L'?58:902,y:482}}

// ---- hits and knock-outs ----
// Hits and knock-outs: record damage for the stats, flash the outlaw white, hit-stop, shake and a marker (bigger on a knock-out). Bosses the same.
PIPES.damageEnemy.around('041_game-feel-juice-stats-overlay-and-test-l#2',4102,function(_dmg,e,dmg,x,y){const hp0=e.hp;_dmg(e,dmg,x,y);if(e.hp<hp0){ST.dmgOut+=hp0-Math.max(0,e.hp);ST.hitsLog.push({t:now_(),d:hp0-Math.max(0,e.hp)});if(fOn('flash'))e.flashT=fV('flashMs')/1000;if(e.hp>0)hitStop(fV('hsHit'))}});
PIPES.killEnemy.around('041_game-feel-juice-stats-overlay-and-test-l#3',4103,function(_kill,e){_kill(e);hitStop(fV('hsKO'));shakeBy(fV('shKO'));mark(mx,my,true);
 if(fOn('koDing')){const m=typeof cm==='function'?cm():1;tone(880*Math.pow(1.12,Math.min(12,(G.combo||0))),0.09,'triangle',0.12*fV('dingVol')*2);if(m>1)tone(1320*Math.pow(1.12,Math.min(12,G.combo||0)),0.07,'sine',0.06*fV('dingVol')*2)}
 if(fOn('lastSlow')&&G.phase==='clear'&&G.kills>=G.total)FX.slowT=fV('lsDur')});
if(typeof bossDamage==='function'){const _bd=bossDamage;bossDamage=function(b,dmg,x,y){const hp0=b.hp;const r=_bd(b,dmg,x,y);if(b.hp<hp0){ST.dmgOut+=hp0-Math.max(0,b.hp);ST.hitsLog.push({t:now_(),d:hp0-Math.max(0,b.hp)});hitStop(b.hp<=0?fV('hsKO')*2:fV('hsHit'));mark(x,y,b.hp<=0);if(b.hp<=0)shakeBy(fV('shKO')*2)}return r}}

// ---- generous hit areas ----
// Generous hit areas: while a shot is checked, outlaws' hit boxes grow by a few pixels (more on touch, where fingers are less precise).
hitAt=function(x,y,dmg,both){HITPAD=fOn('pad')?(TOUCH?fV('padTouch'):fV('padPC')):0;try{return hitAt0(x,y,dmg,both)}finally{HITPAD=0}};

// ---- late-duck grace ----
// Late-duck grace: if you ducked a split second before a shot lands, it counts as a miss — so ducking just in time feels fair.
PIPES.playerExposed.around('041_game-feel-juice-stats-overlay-and-test-l#4',4104,function(_pe){if(!G.chase&&fOn('grace')&&G.coverTarget>0.5&&(now_()-FX.duckAt)<fV('graceMs')+16)return false;return _pe()});
// A bullet pinging off your cover gets a whistle.
PIPES.ricochet.around('041_game-feel-juice-stats-overlay-and-test-l#5',4105,function(_ric){_ric();if(fOn('duckFx')&&!G.chase&&G.coverT>0.5){const f0=rand(2200,3000);tone(f0,0.18,'sine',0.05,f0*0.35)}});

// ---- reloads: casings, active reload, cylinder pop ----
/** Seconds to load one bullet: 1.6 s for six, doubled by the Rusty twist, faster with tuning and each clock power-up. */
function rPer(){return(1.6/6*(typeof dmod==='function'&&dmod('rusty')?2:1))/Math.max(0.05,tune('reload'))/(1+((G&&G.clocks)||0)*tune('clockR')/100)}
/**
 * Active reload (off by default): pressing reload again while the gold zone of the bar is passing loads the rest
 * at once ("Perfect!"); missing it costs time ("Fumble"). One try per reload.
 */
function arCheck(q){if(!fOn('active')||!q.reloading||q.clearing||q.arTried)return false;q.arTried=true;const per=rPer(),p=(q.mag.length+Math.max(0,q.rt)/per)/6,a=fV('arPos'),b=a+fV('arSize');
 if(p>=a&&p<=b){while(q.mag.length<6)q.mag.push('silver');q.reloading=false;q.rt=0;rDone();FX.ar.perfect++;stat&&stat('arPerfect');const c=cylPos(q===G.L?'L':'R');pop('Perfect!',c.x,c.y-70,'#f2c94c',20);tone(1500,0.08,'triangle',0.12);tone(2000,0.1,'triangle',0.1);FX.cylPop[q===G.L?'L':'R']=1}
 else{q.rt-=fV('arFumble');FX.ar.fumble++;const c=cylPos(q===G.L?'L':'R');pop('Fumble',c.x,c.y-70,'#d6332a',18);noise(0.1,500,0.18)}return true}
/** A new reload gets a fresh active-reload try. spill: empty casings drop out of the cylinder. */
function arStart(q){q.arTried=false}
function spill(q){if(!fOn('casings'))return;const n=Math.min(fV('casN'),6-q.mag.length);const c=cylPos(q===G.L?'L':'R');for(let i=0;i<n;i++)FX.parts.push({x:c.x+rand(-8,8),y:c.y-10,vx:rand(-70,70),vy:-rand(60,180),t:-i*0.03,life:0.9,kind:'casing',r:rand(0,6),vr:rand(-16,16)});if(n>0)setTimeout(()=>{for(let i=0;i<Math.min(3,n);i++)setTimeout(()=>tone(3200+rand(0,600),0.03,'triangle',0.05),i*70)},120)}
// Reload hooks: try an active reload if already reloading, spill casings when one starts, and pop the cylinder as each bullet goes in.
PIPES.startReload.around('041_game-feel-juice-stats-overlay-and-test-l#6',4106,function(_sr,guns){let tried=false;for(const q of guns)if(q.reloading)tried=arCheck(q)||tried;const was=guns.map(q=>q.reloading);_sr(guns);guns.forEach((q,i)=>{if(q.reloading&&!was[i]){arStart(q);spill(q)}})});
PIPES.reloadBoth.around('041_game-feel-juice-stats-overlay-and-test-l#7',4107,function(_rb){const gs=[G.L,G.R];for(const q of gs)if(q.reloading)arCheck(q);const was=gs.map(q=>q.reloading);_rb();gs.forEach((q,i)=>{if(q.reloading&&!was[i]){arStart(q);spill(q)}})});
PIPES.rIns.around('041_game-feel-juice-stats-overlay-and-test-l#8',4108,function(_ri){_ri();if(G){for(const s of['L','R']){const q=s==='L'?G.L:G.R;if(q&&q.reloading)FX.cylPop[s]=Math.max(FX.cylPop[s],0.6)}}});

// ---- update: hit-stop, slow motion, buffered shots, danger ticks, duck detection, lab speed ----
PIPES.update.around('041_game-feel-juice-stats-overlay-and-test-l#9',4109,function(_upd,rdt){const t0=now_();
 if(MODE==='play'&&G&&!PAUSED){
  if(LAB.pause){if(LAB.step){LAB.step=false;rdt=1/60}else rdt=0}
  rdt*=LAB.speed;
  if(FX.stop>0){FX.stop-=rdt;rdt*=0.04}
  if(FX.slowT>0){FX.slowT-=rdt;rdt*=fV('lsScale')}
  // duck started this frame?
  if(G.coverTarget>0.5&&FX.lastCT<=0.5){FX.duckAt=now_();if(fOn('duckFx')&&!G.chase){FX.dip=1;noise(0.16,900,0.07)}}FX.lastCT=G.coverTarget;
  if(FX.buf){if(now_()-FX.buf.t>fV('bufMs')+400||G.coverTarget>0.5)FX.buf=null;else if(canShoot()){const b=FX.buf;FX.buf=null;const ox=mx,oy=my;mx=b.x;my=b.y;fireGuns(b.guns);mx=ox;my=oy}}
  // danger: the outlaw closest to firing
  let worst=1;for(const e of G.enemies)if(e.state==='active'&&e.tmax>0&&!e.dead)worst=Math.min(worst,e.timer/e.tmax);
  const exp=playerExposed();FX.glow+=((fOn('danger')&&exp&&worst<0.35?(1-worst/0.35):0)-FX.glow)*Math.min(1,rdt*10+0.0001);
  if(fOn('danger')&&worst<0.5&&exp){FX.tickT-=rdt;if(FX.tickT<=0){FX.tickT=0.06+worst*0.6;tone(1500,0.025,'square',0.05*fV('dgVol')*2)}}else FX.tickT=0;
  if(LAB.freeze)for(const e of G.enemies)if(e.state==='active')e.timer=Math.max(e.timer,0.5);
 }
 const real=rdt;_upd(rdt);
 // effects run in real time so they keep moving through hit-stop
 const d=Math.min(0.05,(t0-ST.lastFrame)/1000);ST.lastFrame=t0;
 FX.rec=Math.max(0,FX.rec-FX.rec*Math.min(1,d*fV('recBack'))-d*4);FX.recX*=Math.max(0,1-d*fV('recBack'));FX.heart=Math.max(0,FX.heart-d*2.5);FX.dip=Math.max(0,FX.dip-d*4);
 for(const s of['L','R'])FX.cylPop[s]=Math.max(0,FX.cylPop[s]-d*4);
 for(const m of FX.marks)m.t+=d;FX.marks=FX.marks.filter(m=>m.t<0.28);
 for(const h of FX.holes)h.t+=d;FX.holes=FX.holes.filter(h=>h.t<fV('holeT'));
 for(const p of FX.parts){p.t+=d;if(p.t<0)continue;p.vy+=700*d;p.x+=p.vx*d;p.y+=p.vy*d;p.r+=p.vr*d}FX.parts=FX.parts.filter(p=>p.t<p.life);
 if(G&&G.enemies)for(const e of G.enemies)if(e.flashT>0)e.flashT-=d;
 if(G){const tgt=Math.max(0,G.score);if(!fOn('numJuice'))FX.scoreShown=tgt;else FX.scoreShown+=(tgt-FX.scoreShown)*Math.min(1,d*fV('scoreRate'));if(Math.abs(tgt-FX.scoreShown)<1)FX.scoreShown=tgt}
 ST.upd.push(now_()-t0);if(ST.upd.length>90)ST.upd.shift()});
// Getting hurt shakes the screen and pulses the heart.
PIPES.hurt.around('041_game-feel-juice-stats-overlay-and-test-l#1',4101,function(_hurt,n,src){const hp0=G&&G.hp;_hurt(n,src);if(G&&G.hp<hp0){G.shake=fOn('hurtFx')?fV('hurtPx'):0;if(fOn('numJuice'))FX.heart=1;vib(60)}});
// A new stage clears all effects.
PIPES.startStage.around('041_game-feel-juice-stats-overlay-and-test-l#10',4110,function(_ss,...a){FX.holes=[];FX.parts=[];FX.marks=[];FX.buf=null;FX.stop=0;FX.slowT=0;FX.ar={perfect:0,fumble:0};ST.dmgOut=0;ST.hitsLog=[];const r=_ss.apply(this,a);if(G)FX.scoreShown=Math.max(0,G.score||0);
 if(fOn('preload')&&G&&typeof MUSIC_BOSS!=='undefined'){try{const n=MUSIC_BOSS[G.i];const a2=new Audio();a2.preload='auto';a2.src=(typeof musicSrc==='function'?musicSrc(n):'audio/'+n+'.mp3')}catch(e){}}return r});

// ---- drawing ----
PIPES.drawEnemy.around('041_game-feel-juice-stats-overlay-and-test-l#11',4111,function(_de,g,e){_de(g,e);if(e.flashT>0&&g.filter!==undefined){g.save();g.globalAlpha=Math.min(1,e.flashT/0.03)*0.85;g.filter='brightness(0) invert(1)';_de(g,e);g.restore()}});
// HUD pulses: the heart shakes when hurt, a cylinder grows a little as a bullet goes in.
PIPES.heartPath.around('041_game-feel-juice-stats-overlay-and-test-l#12',4112,function(_hp,g,cx,cy,s){if(FX.heart>0&&cx===42&&cy===40&&MODE==='play'){const k=FX.heart;cx+=Math.sin(k*40)*4*k;cy+=Math.cos(k*33)*2*k;s*=1+k*0.25}return _hp(g,cx,cy,s)});
PIPES.drawCyl.around('041_game-feel-juice-stats-overlay-and-test-l#13',4113,function(_cyl,g,cx,cy,gun,key,held,side){const s=gun===G.L?'L':'R',p=fOn('numJuice')?FX.cylPop[s]:0;if(p>0){g.save();g.translate(cx,cy);g.scale(1+p*0.12,1+p*0.12);g.translate(-cx,-cy)}_cyl(g,cx,cy,gun,key,held,side);if(p>0)g.restore();arDraw(g,gun,side<0?100:714,486,146)});
/** Draws the active reload's gold zone on a reload bar. */
function arDraw(g,q,bx,by,bw){if(!fOn('active')||!q.reloading||q.clearing||q.arTried)return;const a=fV('arPos'),b=a+fV('arSize');g.save();g.fillStyle='rgba(63,122,58,0.75)';rr(g,bx+bw*a,by-3,bw*(b-a),20,5);g.fill();g.restore()}
// The combo badge wobbles, and the score counts up instead of jumping.
PIPES.drawComboBadge.around('041_game-feel-juice-stats-overlay-and-test-l#14',4114,function(_cb,g,cx,cy){if(fOn('numJuice')&&G&&(G.combo||0)>0){const m=cm();g.save();g.translate(cx,cy);g.rotate(Math.sin(now_()/1000*(6+m*2))*0.025*m);g.translate(-cx,-cy);_cb(g,cx,cy);g.restore()}else _cb(g,cx,cy)});
PIPES.drawHUD.around('041_game-feel-juice-stats-overlay-and-test-l#15',4115,function(_hud,g){const real=G.score;if(fOn('numJuice'))G.score=Math.round(FX.scoreShown);try{_hud(g)}finally{G.score=real}});
// After the world is drawn: the duck dip, bullet holes, flying bits, hit markers, the red danger glow at the edges, and the Lab overlays.
PIPES.renderPlay.around('041_game-feel-juice-stats-overlay-and-test-l#2',4102,function(_rp,g){const dip=fOn('duckFx')?Math.sin(FX.dip*Math.PI)*fV('dipPx'):0;if(dip){g.save();g.translate(0,dip)}
 _rp(g);if(dip)g.restore();if(!G||G.range)return;
 // holes and particles over the world
 for(const h of FX.holes){const a=Math.min(1,(fV('holeT')-h.t)/1);g.globalAlpha=a;g.fillStyle='#1a120c';g.beginPath();g.arc(h.x,h.y,2.6,0,7);g.fill();g.fillStyle='rgba(255,240,210,0.5)';g.fillRect(h.x-3,h.y-3,1.5,1.5);g.globalAlpha=1}
 for(const p of FX.parts){if(p.t<0)continue;const a=1-p.t/p.life;g.save();g.globalAlpha=Math.min(1,a*1.5);g.translate(p.x,p.y);g.rotate(p.r);
  if(p.kind==='wood'){g.fillStyle='#8a5a2b';g.fillRect(-3,-1,6,2)}else if(p.kind==='glass'){g.fillStyle='#cfe7f2';g.fillRect(-2,-2,4,3)}else if(p.kind==='dust'){g.fillStyle='rgba(200,170,120,0.8)';g.beginPath();g.arc(0,0,3+p.t*10,0,7);g.fill()}else if(p.kind==='spark'){g.fillStyle='#ffd27a';g.fillRect(-2,-1,4,2)}
  else if(p.kind==='casing'){g.fillStyle='#c9a046';g.fillRect(-2,-4,4,8);g.fillStyle='#8a6a20';g.fillRect(-2,3,4,1)}else if(p.kind==='hatR'){const s=p.s;g.fillStyle=p.col;g.fillRect(-4*s,-0.5*s,8*s,1*s);g.fillRect(-2*s,-2.5*s,4*s,2*s);g.fillStyle=p.band;g.fillRect(-2*s,-1*s,4*s,0.6*s)}else if(p.kind==='round'){g.fillStyle='#9aa0a8';g.beginPath();g.arc(0,0,5,0,7);g.fill();g.fillStyle='#5a5f66';g.beginPath();g.arc(0,0,2,0,7);g.fill()}g.restore()}
 g.globalAlpha=1;
 for(const m of FX.marks){const k=m.t/0.28,s=fV('mkSize')*(m.big?1.5:1)*(1+k*0.4),i=s*0.45;g.save();g.globalAlpha=1-k;g.lineCap='round';for(const[c,w]of[['#2b1d14',5],[m.big?'#d6332a':'#fff8ec',2.5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(m.x-s,m.y-s);g.lineTo(m.x-i,m.y-i);g.moveTo(m.x+s,m.y-s);g.lineTo(m.x+i,m.y-i);g.moveTo(m.x-s,m.y+s);g.lineTo(m.x-i,m.y+i);g.moveTo(m.x+s,m.y+s);g.lineTo(m.x+i,m.y+i);g.stroke()}g.restore()}
 if(FX.glow>0.01){const a=FX.glow*fV('dgGlow');for(const[x0,y0,x1,y1,w,h]of[[0,0,40,0,40,H],[W,0,W-40,0,40,H]]){const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,`rgba(214,51,42,${a})`);gr.addColorStop(1,'rgba(214,51,42,0)');g.fillStyle=gr;g.fillRect(Math.min(x0,x1),0,40,H)}const gt=g.createLinearGradient(0,0,0,40);gt.addColorStop(0,`rgba(214,51,42,${a*0.8})`);gt.addColorStop(1,'rgba(214,51,42,0)');g.fillStyle=gt;g.fillRect(0,0,W,40)}
 if(LAB.on&&DBG.unlocked)labOverlays(g)});
// recoil: the crosshair kicks up and settles
PIPES.drawCrosshair.around('041_game-feel-juice-stats-overlay-and-test-l#16',4116,function(_ch,g){if(FX.rec>0.3&&MODE==='play'&&!PAUSED){const ox=mx,oy=my;mx+=FX.recX;my-=FX.rec;try{_ch(g)}finally{mx=ox;my=oy}}else _ch(g)});


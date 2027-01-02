/* ---------- weapon system: carry two weapons into a stage (six-shooters count as one) ---------- */
const WDEF=WEAPON_DEFS; // names and numbers: shooter/data/weapons.js
/** The long guns (shotgun, rifle, bow). */
const WLONG=LONG_GUNS;
/** Is the Gunsmith's shop open? Always. wOwned: do you own weapon k (six-shooters always). */
function wUnlocked(){return true}   // (Jan 2: open from the start, Shawn's call. It used to need the whole Campaign Trail)
function wOwned(k){return k==='six'||DBG.unlocked||!!(SAVE.weapons&&SAVE.weapons[k])}
/** The two weapons to take into a stage: your loadout, keeping only weapons you own (six-shooters if locked). */
function wLoadout(){if(!wUnlocked())return['six'];const l=(SAVE.loadout||['six']).filter(wOwned);return l.length?l.slice(0,2):['six']}
/** The weapon in your hands now; wLong: is it a long gun. */
function curW(){return G&&G.W?G.W.slots[G.W.cur]:'six'}
function wLong(){return G&&G.W&&curW()!=='six'}
/** Reload speed multiplier: tuning, halved by the Rusty twist, faster with each clock power-up. */
function rMul(){return Math.max(0.05,tune('reload'))/(dmod('rusty')?2:1)*(1+((G&&G.clocks)||0)*tune('wStack')/100)}
/** Plays a long gun's sound (what = fire, reload...), from its chosen sound set. */
function wSnd(k,what){try{const set=Math.round(tune(k==='shotgun'?'sgSnd':k==='rifle'?'rfSnd':'bwSnd'))-1;const s=WART.WSND[k][Math.max(0,Math.min(2,set))];audio();s[what]()}catch(e){}}
/** A new weapon state for a stage: the two slots, which is in hand, swap timer, kick, flash, and each gun's own state (shotgun shells, rifle rounds, bow draw). */
function makeW(slots){return{slots:slots.slice(0,2),cur:0,swap:0,kick:0,flash:0,
 sg:{shells:2,rel:false,p:0,cd:0},rf:{n:5,bolt:0,rel:false,p:0,need:0},bw:{st:'ready',t:0,charge:0,lvl:1,pop:0,full:0,loose:0}}}
// stage start: who carries what
PIPES.startStage.around('048_weapon-system-carry-two-weapons-into-a-s#27',4827,function(_ss,...a){const r=_ss.apply(this,a);if(G&&!G.range)G.W=makeW(wLoadout());return r});
// The Daily picks its own weapons (the same for everyone that day, from the date's seeded numbers).
PIPES.startDaily.around('048_weapon-system-carry-two-weapons-into-a-s#28',4828,function(_sd){_sd();if(G&&!G.range&&G.daily){const d=dailyFor(dayKey());G.W=makeW(d.weapons||['six'])}});
// daily: a fixed set of 1 or 2 weapons for everyone that day (you don't need to own them)
PIPES.dailyFor.around('048_weapon-system-carry-two-weapons-into-a-s#29',4829,function(_df,key){const d=_df(key);if(d.mode!=='stage'){d.weapons=['six'];return d}const r=seeded(hashStr('tmo-w-'+key));
 const sets=[['six','shotgun'],['six','rifle'],['six','bow'],['shotgun','rifle'],['rifle','bow'],['shotgun','bow'],['shotgun'],['rifle'],['bow'],['six'],['six','gatling'],['six','daggers'],['gatling','daggers'],['rifle','daggers'],['shotgun','gatling']];d.weapons=wUnlocked()?sets[Math.floor(r()*sets.length)]:['six'];return d});

/** Switches to the other weapon (or slot i): a short swap delay with a click; a drawn bow is let down. wReady: is the swap finished. */
function wSwitch(i){const W=G&&G.W;if(!W||W.slots.length<2)return;i=i==null?1-W.cur:i;if(i===W.cur||!W.slots[i])return;if(W.bw.st==='draw')W.bw.st='ready';W.cur=i;W.swap=tune('wSwap');swapPopStart();tone(500,0.04,'square',0.08);setTimeout(()=>tone(900,0.04,'square',0.08),90);hint(WDEF[curW()].short+' ready')}
function wReady(){return G.W.swap<=0}

/* ---- firing ---- */
function wShotFx__core(hit,kick,shake){const W=G.W;W.kick=kick;W.flash=0.08;G.shots++;G.fx.push({k:'puff',x:mx,y:my,t:0});G.tracers.push({x:760,t:0,tx:mx,ty:my,gold:false});
 if(typeof fOn==='function'){if(fOn('recoil')){FX.rec=Math.min(40,FX.rec+fV('recPx')*kick);FX.recX+=rand(-3,3)}shakeBy(fV('shShot')*shake);vib(fV('vibShot'))}
 G.cbk=false;if(hit){G.hits++;if(!G.cbk)comboHit();if(typeof mark==='function')mark(mx,my,false);vib&&vib(fV('vibHit'))}else{comboBreak();if(dmod('tick')){G.time=Math.max(0,G.time-1);pop('-1s',mx,my-30,'#d6332a',18)}if(typeof surfaceAt==='function'&&fOn('miss')){const s=surfaceAt(mx,my);if(s==='wood'){parts(mx,my,'wood',6);FX.holes.push({x:mx,y:my,t:0})}else if(s)parts(mx,my,s==='metal'?'spark':s,5)}}}
/** Fires the weapon in hand (through the shared weapon classes); a shot pressed while popping out is saved and fired as soon as you can. */
function wFire__core(){const W=G.W,k=curW();{const wp=WEAPONS.find(k);if(wp&&wp.drawsInCover){wp.fire(SHOOTER_CTX,W[wp.stateKey],W);return}}if(!canShoot()){if(typeof FX!=='undefined'&&fOn('buffer')&&G.coverTarget<0.5){FX.wbuf=performance.now()}else hint('Press W to pop out of cover and shoot');return}if(!wReady())return;
 {const wp=WEAPONS.get(k);wp.fire(SHOOTER_CTX,W[wp.stateKey],W)}
}
/** Is any point of box r within radius R of (x, y)? Returns the nearest point (where the pellet lands) or null. */
function sgIn(r,x,y,R){const cx=clamp(x,r.x,r.x+r.w),cy=clamp(y,r.y,r.y+r.h);return Math.hypot(cx-x,cy-y)<=R?{x:cx,y:cy}:null}
// shooting range: the spread hits every bottle, can and hand inside the circle (one hit each)
function sgRange(x,y,R,dmg){const Rg=G.range;if(!Rg||Rg.over||Rg.chico)return hitAt(x,y,dmg,false)?1:0;const T=[];const ctr=r=>[r.x+r.w/2,r.y+r.h/2];
 for(const p of G.pickups)if(Math.hypot(x-p.x,y-p.y)<=R+30)T.push([p.x,p.y]);
 for(const c of Rg.cans)if((c.state==='post'||c.state==='air')&&sgIn(canBox(c),x,y,R))T.push(ctr(canBox(c)));
 for(const h of Rg.hands)if(h.up>0.35&&sgIn(handRect(h),x,y,R))T.push(ctr(handRect(h)));
 for(let i=0;i<RSLOTS.length;i++)if(Rg.bottles[i]&&sgIn({x:RSLOTS[i]-13,y:RFT-58,w:26,h:58},x,y,R))T.push([RSLOTS[i],RFT-29]);
 if(!T.length)return rangeHit(x,y,dmg,false)?1:0;let n=0;for(const[tx,ty]of T)if(rangeHit(tx,ty,dmg,false))n++;return n}
/**
 * The shotgun's spread: one blast of radius R. The outlaw under the crosshair is hit normally; every other outlaw
 * the blast touches takes damage too, and their hats fly off. A boss gets a second chance from points around the centre.
 */
function sgHit(x,y){LASTW='shotgun';const R=tune('sgR'),dmg=tune('sgDmg');if(G.range){const n=sgRange(x,y,R,dmg);if(n&&fOn('wStop'))hitStop(fV('hsShot'));return n}const hurtH=G.civs.filter(c=>c.state==='held'&&sgIn(c.cow?{x:c.x-8*c.s,y:c.footY-10*c.s,w:16*c.s,h:10*c.s}:{x:c.x-5*c.s,y:c.footY-18*c.s,w:10*c.s,h:18*c.s},x,y,R));hurtH.forEach(hostageHit);
 const before=new Map();for(const e of G.enemies)before.set(e,e.hp);let n=hitAt(x,y,dmg,false)?1:0;
 for(const e of G.enemies.slice()){if(!hittable(e)||before.get(e)!==e.hp)continue;const r=enemyRect(e),cx=clamp(x,r.x,r.x+r.w),cy=clamp(y,r.y,r.y+r.h);if(Math.hypot(cx-x,cy-y)<=R){damageEnemy(e,dmg,cx,cy);n++}}
 for(const e of G.enemies)if(before.has(e)&&before.get(e)!==e.hp)hatOff(e);

 if(n&&fOn('wStop'))hitStop(fV('hsShot'));
 if(G.boss&&G.phase==='boss'&&n===0){for(const[ax,ay]of[[R*0.6,0],[-R*0.6,0],[0,R*0.6],[0,-R*0.6]])if(G.boss.hit(x+ax,y+ay,Math.max(1,dmg-1),false)){n++;break}}return n}
/** How long the bow takes to draw fully (faster with tuning and clocks). */
function bowFull(){return 1.6/(tune('bwDraw')*(1+((G&&G.clocks)||0)*tune('bwStack')/100))}
/** Starts drawing the bow (only when ready). */
function bowStart__core(){const b=G.W.bw;if(b.st!=='ready'||!wReady())return;b.held=false;b.st='draw';b.charge=0;b.lvl=1;tone(70,0.5,'sawtooth',0.04,120)}
/**
 * Lets the arrow go: out of cover only (in cover the string is let down). The draw sets the power: past the first
 * line ×2, fully drawn ×3 — a ×3 arrow pierces through every outlaw in a line and stuns them.
 */
function bowLoose__core(){const b=G.W.bw;if(b.st!=='draw')return;if(!canShoot()){b.held=false;b.st='ready';b.charge=0;b.lvl=1;b.pop=0;b.full=0;tone(180,0.12,'triangle',0.05,90);hint(TOUCH?'String let down. Keep holding and pop out to fire':'String let down. Keep holding, pop out (W), then let go to fire');return}b.held=false;const mult=b.charge>=1?3:b.charge>=1/3?2:1;
 // fix A: the first line is where ×2 starts; anything below it is a normal ×1 shot
 wSnd('bow','fire');LASTW='bow';let hit;if(mult===3){const hl=pierceAt(mx,my,tune('bwDmg')*mult);hit=hl.n>0;stunAll(hl.list,tune('bwStun3'));if(hl.list.length>1)pop(hl.list.length+' pierced!',mx,my-60,'#f2c94c',18);if(hit&&fOn('wStop'))hitStop(fV('hsBow'))}else{const b4=snapHP();hit=hitAt(mx,my,tune('bwDmg')*mult,false);if(mult===2)stunAll(changed(b4),tune('bwStun2'))}arrowFly(mx,my,hit);if(hit&&mult>1)pop('×'+mult,mx,my-40,mult===3?'#f2c94c':'#e8862a',22);wShotFx(hit,1,1);b.st='loose';b.loose=0;b.charge=0}
/** Reloads the weapon in hand (through the shared weapon classes). */
function wReload__core(){const W=G.W,k=curW();if(!W||!wReady())return;
 {const wp=WEAPONS.get(k);wp.reload(SHOOTER_CTX,W[wp.stateKey],W)}}
// rifle full-reload clip of time: open the bolt, one round at a time, close it
function rfRelLen(m){return RifleWeapon.reloadLength(m)}
/** Maps the time into a rifle reload to the animation's time, skipping the round-loading steps for rounds already in it (m = rounds missing). */
function rfRelT(tau,m){if(tau<0.8)return tau;if(tau<0.8+0.38*m)return 0.8+0.38*(5-m)+(tau-0.8);return 2.7+(tau-0.8-0.38*m)}

// which weapon landed the last hit (knock-outs can match it)
let LASTW='six';
/** Snapshot of every outlaw's health, and which ones changed since (used to see who a shot hit). */
function snapHP(){const m=new Map();for(const e of G.enemies)m.set(e,e.hp);return m}
function changed(m){return G.enemies.filter(e=>m.has(e)&&m.get(e)!==e.hp)}
// every outlaw under the crosshair, front to back (rifle, ×3 bow)
function pierceAt(x,y,dmg){const b4=snapHP();let n=hitAt(x,y,dmg,false)?1:0;HITPAD=fOn('pad')?(TOUCH?fV('padTouch'):fV('padPC')):0;
 for(const e of G.enemies.slice()){if(!hittable(e)||b4.get(e)!==e.hp)continue;if(inR(x,y,enemyRect(e))){damageEnemy(e,dmg,x,y);n++}}HITPAD=0;return{n,list:changed(b4)}}
/** Stuns every outlaw in the list for secs seconds (greyed out). */
function stunAll(list,secs){for(const e of list)if(e.hp>0&&!e.dead&&e.state!=='dying'){e.stun=Math.max(e.stun||0,secs);e.stunGrey=true}}
// the shotgun blows hats off: big hats fly, plain hats fly and he's bareheaded from then on
function hatOff(e){if(e.hatGone)return;e.hatGone=true;const top=eTop(e),s=e.s,T=TIERS[e.tier];if(e.hatOn){e.hatOn=false;G.fx.push({k:'hat',x:e.x,y:top-1.5*s,s,vx:rand(-160,160),vy:-380,col:T.hat,band:T.band,t:0})}else{e.tall=true;FX.parts.push({x:e.x,y:top+1*s,vx:rand(-160,160),vy:-rand(300,420),t:0,life:1.1,kind:'hatR',r:0,vr:rand(-14,14),s,col:T.hat,band:T.band})}}
// arrows: fly from the bow to the target, then stick in whatever was behind it
const ARROWS=[];
// the bow tilts so the arrow points at the cursor (smoothed); the nock's screen position is kept for the arrow's flight
function bowAim(b){const cv=fOn('coverView')?SS01(G.coverT||0):0,sc=3+(fV('cvScale')-3)*cv,ax0=534,ay0=288,ax=ax0+(480-118*sc-ax0)*cv,ay=ay0+(330-62*sc-ay0)*cv,m=FPG.getTransform();
 const nbx=110,nby=82,cx=(mx-ax)/sc-m.e,cy=(my-ay)/sc-m.f;let a=Math.atan2(cy-nby,cx-nbx)-Math.PI;while(a<-Math.PI)a+=Math.PI*2;while(a>Math.PI)a-=Math.PI*2;a=clamp(a,-0.6,1.6);
 const now=performance.now(),dt=Math.min(0.05,(now-(b.aT||now))/1000);b.aT=now;b.brS=b.brS==null?a:b.brS+(a-b.brS)*Math.min(1,dt*14);
 b.nockS={x:ax+(nbx+m.e)*sc,y:ay+(nby+m.f)*sc};return b.brS}
function arrowFly__core(x,y,hit){if(!fOn('arrows'))return;const ns=G.W&&G.W.bw&&G.W.bw.nockS;const a={x0:ns?ns.x:760,y0:ns?ns.y:440,x,y,t:0,hit,stick:hit?0.5:fV('arrowT')};if(!hit){const f=arrowFar(x,y);if(f)a.far=f}ARROWS.push(a)}
// a miss that isn't into a wall, a window or the ground nearby keeps going: it arcs off into the distance and lands on the ground far away
function arrowFar(x,y){if(!G||G.chase||(G.st&&G.st.type==='interior'))return null;let s=null;try{s=surfaceAt(x,y)}catch(e){}
 if(G.range){if(y>=RFT-6&&y<RGROUND&&x>130&&x<830)return null;if(y>=RGROUND)return null}else if(s)return null;
 const bridge=G.st&&G.st.type==='bridge',HZ=G.range?262:bridge?332:358,deep=G.range?298:bridge?342:372;
 const lx=clamp(x+(x-760)*0.22,24,936),ly=y<HZ?HZ+rand(2,9):Math.min(deep,y+rand(6,14));
 let hidden=false;if(bridge)hidden=lx<380-(ly-330)*1.6||lx>580+(ly-330)*1.6;
 if(!G.range&&G.st)for(const[k,bx,by,sc]of(G.st.bld||[])){const b=BLD[k];if(b&&lx>=bx&&lx<=bx+b.w*sc&&ly>=by&&ly<=by+b.h*sc)hidden=true}
 return{lx,ly,T:0.55+Math.min(0.3,Math.abs(ly-y)/600),arc:28+rand(0,18),hidden}}
/* ---- per-frame ---- */
PIPES.update.after('048_weapon-system-carry-two-weapons-into-a-s#30',4830,function(rdt){if(MODE!=='play'||PAUSED||!G||!G.W)return;const W=G.W,dt=rdt*(typeof FX!=='undefined'&&FX.stop>0?0.04:1);
 W.swap=Math.max(0,W.swap-dt);W.kick=Math.max(0,W.kick-dt*6);W.flash=Math.max(0,W.flash-dt);
 for(const id of LONG_GUNS){const wp=WEAPONS.get(id);wp.update(SHOOTER_CTX,W[wp.stateKey],dt)}
 if(FX&&FX.wbuf){if(performance.now()-FX.wbuf>fV('bufMs')+400||G.coverTarget>0.5)FX.wbuf=null;else if(canShoot()){FX.wbuf=null;wFire()}}});

/* ---- input ---- */
// one swap button beside the ammo pill, labelled with the weapon you'd switch to (same spot on phone and laptop)
const SWAPR={x:568,y:454,w:124,h:36};
/** The swap button's box and whether (x, y) is on it. */
function slotRects(){const W=G&&G.W;if(!W||W.slots.length<2)return[];const i=(W.cur+1)%W.slots.length;return[{i,k:W.slots[i],...SWAPR}]}
function slotHit(x,y){return slotRects().find(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)}
// Input: click the swap button, release to loose an arrow, right-click to reload, Q / 1 / 2 / the mouse wheel to switch.
PIPES.onLeft.around('048_weapon-system-carry-two-weapons-into-a-s#31',4831,function(_ol){if(MODE==='play'&&G&&G.W&&!PAUSED&&G.phase!=='done'){const s=slotHit(mx,my);if(s){wSwitch(s.i);return}
  const pauseHit=Math.hypot(mx-pausePos().x,my-pausePos().y)<24;if(wLong()&&!pauseHit&&!(typeof inLab==='function'&&inLab(mx,my))&&!(DBG.from&&inDebugBack(mx,my))){if(G.range&&rangeClick(mx,my))return;wFire();return}}return _ol()});
addEventListener('mouseup',e=>{if(e.button===0&&MODE==='play'&&G&&G.W&&curW()==='bow')bowLoose()});
PIPES.onRight.around('048_weapon-system-carry-two-weapons-into-a-s#32',4832,function(_or){if(MODE==='play'&&G&&G.W&&wLong()&&!PAUSED&&G.phase!=='done'){wReload();return}return _or()});
PIPES.reloadBoth.around('048_weapon-system-carry-two-weapons-into-a-s#33',4833,function(_rb){if(wLong()){wReload();return}return _rb()});
PIPES.onKey.around('048_weapon-system-carry-two-weapons-into-a-s#34',4834,function(_ok,code){if(MODE==='play'&&G&&G.W&&!PAUSED){if(code==='KeyQ'){wSwitch();return}if(code==='Digit1'){wSwitch(0);return}if(code==='Digit2'){wSwitch(1);return}if(code==='KeyR'){if(wLong())wReload();else reloadBoth();return}}return _ok(code)});
cv.addEventListener('wheel',e=>{if(MODE==='play'&&G&&G.W&&!PAUSED&&G.W.slots.length>1){e.preventDefault();wSwitch()}},{passive:false});
// touch: tap fires; for the bow, press draws and lifting your finger lets go
const WT={down:false};
// the finger that draws the bow is tracked on its own, so a second finger can tap Pop out (or any button) without letting the string go (Dec 18)
function wtOnBtn(x,y){try{return touchBtns().some(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)}catch(e){return false}}
// Touch input for long guns: track one finger (not on a button) for drawing the bow and aiming; the swap button is a touch button.
cv.addEventListener('touchstart',e=>{for(const t of e.changedTouches){const[x,y]=tPos(t);if(wtOnBtn(x,y))continue;if(WT.id==null){WT.id=t.identifier;WT.down=true;WT.x=x;WT.y=y}}},{passive:false});
cv.addEventListener('touchmove',e=>{if(G&&G.W&&curW()==='bow'&&G.W.bw.st==='draw'){const[x,y]=tPos(e.changedTouches[0]);mx=x;my=y}},{passive:false});
addEventListener('touchend',e=>{let mine=false;for(const t of e.changedTouches)if(t.identifier===WT.id)mine=true;if(!mine&&(WT.id!=null||(e.touches&&e.touches.length)))return;WT.down=false;WT.id=null;
 if(TOUCH&&MODE==='play'&&G&&G.W&&curW()==='bow'&&G.W.bw.st==='draw'){const b=G.W.bw;if(!canShoot()&&G.coverTarget<0.5){b.held=true}else bowLoose()}});
addEventListener('touchcancel',e=>{for(const t of e.changedTouches)if(t.identifier===WT.id){WT.id=null;WT.down=false}});
PIPES.fireTouch.around('048_weapon-system-carry-two-weapons-into-a-s#35',4835,function(_ft,x,y,both){if(MODE==='play'&&G&&G.W&&!PAUSED&&G.phase!=='done'&&wLong()&&!(typeof inLab==='function'&&inLab(x,y))){if(G.range&&rangeClick(x,y))return;mx=x;my=y;if(curW()==='bow'){bowStart();if(!WT.down)bowLoose()}else wFire();return}return _ft(x,y,both)});
PIPES.touchBtns.around('048_weapon-system-carry-two-weapons-into-a-s#36',4836,function(_tb){const r=_tb();if(MODE==='play'&&G&&G.W)for(const s of slotRects())r.push({id:'slot'+s.i,x:s.x,y:s.y,w:s.w,h:s.h});return r});
PIPES.touchBtn.around('048_weapon-system-carry-two-weapons-into-a-s#37',4837,function(_tn,id,ident){if(id&&id.startsWith('slot')){wSwitch(+id.slice(4));return}return _tn(id,ident)});

/* ---- drawing ---- */
/** A small canvas (200 × 132) that the first-person gun is drawn on, then scaled up onto the screen. */
const FPC=document.createElement('canvas');
FPC.width=200;
FPC.height=132;
const FPG=FPC.getContext('2d');
/** Draws the first-person long gun at the bottom of the screen (kicking when fired, lowered while swapping). */
function fpView__core(g){const W=G.W,k=curW();if(k==='six')return;const S=WART;FPG.clearRect(0,0,200,132);if(typeof ARMREC!=='undefined')ARMREC.length=0;FPG.imageSmoothingEnabled=false;FPG.save();
 const kick=W.kick,sw=W.swap>0?(q=>110*Math.pow(q,2)*(1.9*q-0.9))(Math.min(1,W.swap/tune('wSwap'))):0/* the new gun comes up from below the screen and overshoots a little before it settles */,cv=fOn('coverView')?SS01(G.coverT||0):0,duck=(G.coverT||0)*12*(1-cv),t=performance.now()/1000,sa=fOn('sway')?fV('swayPx'):0;FPG.translate(-40+kick*4+Math.sin(t*1.3)*sa,-30-kick*3+sw+duck+Math.cos(t*0.9)*sa*0.7);
 if(k==='shotgun'){const s=W.sg;FPG.translate(0,0);if(kick>0){FPG.translate(150,96);FPG.rotate(-kick*0.12);FPG.translate(-150,-96)}S.fpShotF2(FPG,s.rel?0.15+s.p*1.8:0);}
 else if(k==='rifle'){const r=W.rf;if(kick>0){FPG.translate(170,100);FPG.rotate(-kick*0.08);FPG.translate(-170,-100)}if(r.rel)S.fpRifleF3(FPG,rfRelT(r.p*rfRelLen(r.need),r.need));else S.fpRifleD3(FPG,r.bolt>0?(1-r.bolt)*1.5:0);}
 else if(k==='bow'){const b=W.bw,br=bowAim(b);if(b.st==='nock')S.bowFP(FPG,b.t*1.15,null,br);else if(b.st==='ready')S.bowFP(FPG,1.15,0,br);else if(b.st==='draw')S.bowFP(FPG,1.4,b.charge,br);else S.bowFP(FPG,2.12+b.loose/0.4*0.53,null,br)}
if(typeof fpArms==='function')fpArms(FPG);FPG.restore();const cv2=fOn('coverView')?SS01(G.coverT||0):0,sc=3+(fV('cvScale')-3)*cv2,ax0=600-22*3,ay0=336-16*3,ax=ax0+(480-118*sc-ax0)*cv2,ay=ay0+(330-62*sc-ay0)*cv2;g.save();g.imageSmoothingEnabled=false;if(cv2>0.05){g.fillStyle=`rgba(20,12,6,${0.25*cv2})`;g.fillRect(0,0,W,H)}const low=fOn('cvLow')&&(k==='shotgun'||k==='rifle')?cv2:0,sc2=sc*(1+low*(fV('cvLongK')-1)),px=ax+low*fV('cvLowX')+0.62*200*sc,py=ay+low*fV('cvLowY')+0.62*132*sc;g.drawImage(FPC,px-0.62*200*sc2,py-0.62*132*sc2,200*sc2,132*sc2);g.restore()}
/** A smooth in-between curve (smoothstep), and the bow's three charge colours (×1 red, ×2 orange, ×3 gold). */
const SS01=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};
const WCOL=['#d6332a','#e8862a','#f2c94c'];
/** The long gun's HUD: the gun, its ammo (shells, rounds) or bow charge, and a reload bar. Returns false for six-shooters (they use the normal HUD). */
function wHUD__core(g){if(!G||!G.W||!wLong())return false;const W=G.W,k=curW();fpView(g);
 // ammo pill, bottom middle
 const px=400,py=440,pw=160,ph=52,wp=WEAPONS.get(k);if(k!=='gatling'){rr(g,px,py,pw,ph,26);g.fillStyle=wp.pill.fill;g.fill();g.lineWidth=3;g.strokeStyle=wp.pill.stroke;g.stroke();
 wp.drawAmmo(g,UI_KIT,SHOOTER_CTX,W,px,py,pw,ph)}
 // touch: the reload corner is a tap zone over the weapon
 if(TOUCH&&!isPortrait()){const L=!!(SAVE.settings&&SAVE.settings.lefty),RX=L?10:698;if(k!=='bow'&&k!=='gatling'){rr(g,RX+60,482,132,40,20);g.fillStyle='rgba(255,248,236,0.85)';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();txt(g,k==='daggers'?'Retract':'Reload',RX+126,502,17,'#4a2c14')}}
 return true}
/** The RELOADING bar, and the swap button (labelled with the weapon you'd switch to). */
function relBar(g,p){const x=410,y=426,w=140;rr(g,x,y,w,10,5);g.fillStyle='rgba(20,10,4,0.6)';g.fill();g.fillStyle='#f2c94c';g.fillRect(x+2,y+2,(w-4)*Math.min(1,p),6);sans(g,'RELOADING',480,y-10,12,'#fff8ec','center',800)}
function drawSlots(g){for(const s of slotRects()){const P=swapPop(),pcx=s.x+s.w/2,pcy=s.y+s.h/2;g.save();g.translate(pcx,pcy);g.scale(P.sx,P.sy);g.translate(-pcx,-pcy);/* squash and stretch on the press */rr(g,s.x,s.y,s.w,s.h,18);g.fillStyle='rgba(255,248,236,0.9)';g.fill();if(P.glow>0){g.fillStyle=`rgba(242,201,76,${0.85*P.glow})`;g.fill()}g.lineWidth=2.5;g.strokeStyle='#7a4b22';g.stroke();
 // two little arrows = swap
 const ax=s.x+18,ay=s.y+s.h/2;g.strokeStyle='#7a4b22';g.lineWidth=2.5;g.lineCap='round';g.beginPath();g.moveTo(ax-8,ay-4);g.lineTo(ax+8,ay-4);g.lineTo(ax+4,ay-8);g.moveTo(ax+8,ay+4);g.lineTo(ax-8,ay+4);g.lineTo(ax-4,ay+8);g.stroke();
 const lab=WDEF[s.k].short,tx=s.x+32+(s.w-38)/2;let fs=14;g.font='800 '+fs+'px system-ui,-apple-system,Segoe UI,sans-serif';while(fs>10&&g.measureText(lab).width>s.w-40){fs--;g.font='800 '+fs+'px system-ui,-apple-system,Segoe UI,sans-serif'}sans(g,lab,tx,s.y+s.h/2-(TOUCH?0:5),fs,'#4a2c14','center',800);if(!TOUCH)sans(g,'Q / wheel',tx,s.y+s.h/2+10,9,'#8a6a4a','center',700);g.restore()}
}
// Draw the swap button on the HUD.
PIPES.drawHUD.around('048_weapon-system-carry-two-weapons-into-a-s#38',4838,function(_h,g){_h(g);if(G&&G.W)drawSlots(g)});
// the crosshair changes with the weapon
PIPES.drawCrosshair.around('048_weapon-system-carry-two-weapons-into-a-s#39',4839,function(_c,g){if(!(MODE==='play'&&G&&G.W&&wLong()&&!PAUSED)||TOUCH&&curW()!=='bow'&&curW()!=='gatling')return _c(g);const k=curW(),W=G.W;g.save();g.lineCap='round';
 WEAPONS.get(k).drawCrosshair(g,SHOOTER_CTX,W,mx,my);
 g.restore()});
// touch has no cursor, so draw the bow ring at the finger while drawing
PIPES.renderPlay.around('048_weapon-system-carry-two-weapons-into-a-s#3',4801,function(_rp,g){_rp(g);if(TOUCH&&G&&G.W&&curW()==='bow'&&G.W.bw.st==='draw'&&MODE==='play'&&!PAUSED){const T=TOUCH;TOUCH=false;try{drawCrosshair(g)}finally{TOUCH=T}}});

/* ---- test lab: give yourself any weapons ---- */
if(typeof drawLab==='function'){const _dl=drawLab;drawLab=function(g){_dl(g);if(!LAB.open||!G)return;const x=G.boss&&G.phase==='boss'?94:8,y=130+262+6,w=196;rr(g,x,y,w,62,10);g.fillStyle='rgba(20,26,34,0.85)';g.fill();sans(g,'WEAPONS',x+10,y+12,11,'#9fd0e8','left',800);
 const opts=['six','shotgun','rifle','bow','gatling','daggers'];opts.forEach((k,i)=>{const bx=x+8+i*30.5,by=y+24,on=G.W&&G.W.slots.includes(k);rr(g,bx,by,28,30,8);g.fillStyle=on?'#9fd0e8':'rgba(255,248,236,0.92)';g.fill();sans(g,WDEF[k].short.slice(0,3),bx+14,by+15,9,'#1f2a36','center',800);
  LAB.btns.push({x:bx,y:by,w:28,h:30,cb:()=>{const W=G.W||makeW(['six']);let s=W.slots.slice();if(s.includes(k)){if(s.length>1)s=s.filter(q=>q!==k)}else{s.push(k);if(s.length>2)s.shift()}G.W=makeW(s)}})})}}

// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{update,onLeft,onRight,onKey,fireTouch,killEnemy,startStage,startDaily,dailyFor,WART,makeW,wFire,wReload,wSwitch,bowStart,bowLoose,curW,wHUD,sgHit,WDEF,sgRange});


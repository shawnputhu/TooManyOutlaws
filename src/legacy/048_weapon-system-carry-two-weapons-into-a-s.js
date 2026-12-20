/* ---------- weapon system: carry two weapons into a stage (six-shooters count as one) ---------- */
const WDEF={
 six:{name:'Six-shooters',short:'Six-shooters',desc:'Two revolvers, 6 shots each. Fire both for double damage.'},
 shotgun:{name:'Double-barrel shotgun',short:'Shotgun',desc:'2 shells. Hits everything inside the circle, hostages too.'},
 rifle:{name:'Bolt-action rifle',short:'Rifle',desc:'5 rounds. Heavy damage, work the bolt after each shot.'},
 bow:{name:'Bow and arrow',short:'Bow',desc:'Hold to draw, let go to fire. Full draw does ×3 damage.'}};
const WLONG=['shotgun','rifle','bow'];
function wUnlocked(){return !!(SAVE.won||DBG.unlocked)}
function wOwned(k){return k==='six'||DBG.unlocked||!!(SAVE.weapons&&SAVE.weapons[k])}
function wLoadout(){if(!wUnlocked())return['six'];const l=(SAVE.loadout||['six']).filter(wOwned);return l.length?l.slice(0,2):['six']}
function curW(){return G&&G.W?G.W.slots[G.W.cur]:'six'}
function wLong(){return G&&G.W&&curW()!=='six'}
function rMul(){return Math.max(0.05,tune('reload'))/(dmod('rusty')?2:1)*(1+((G&&G.clocks)||0)*tune('wStack')/100)}
function wSnd(k,what){try{const set=Math.round(tune(k==='shotgun'?'sgSnd':k==='rifle'?'rfSnd':'bwSnd'))-1;const s=WART.WSND[k][Math.max(0,Math.min(2,set))];audio();s[what]()}catch(e){}}
function makeW(slots){return{slots:slots.slice(0,2),cur:0,swap:0,kick:0,flash:0,
 sg:{shells:2,rel:false,p:0,cd:0},rf:{n:5,bolt:0,rel:false,p:0,need:0},bw:{st:'ready',t:0,charge:0,lvl:1,pop:0,full:0,loose:0}}}
// stage start: who carries what
PIPES.startStage.around('048_weapon-system-carry-two-weapons-into-a-s#27',4827,function(_ss,...a){const r=_ss.apply(this,a);if(G&&!G.range)G.W=makeW(wLoadout());return r});
PIPES.startDaily.around('048_weapon-system-carry-two-weapons-into-a-s#28',4828,function(_sd){_sd();if(G&&!G.range&&G.daily){const d=dailyFor(dayKey());G.W=makeW(d.weapons||['six'])}});
// daily: a fixed set of 1 or 2 weapons for everyone that day (you don't need to own them)
PIPES.dailyFor.around('048_weapon-system-carry-two-weapons-into-a-s#29',4829,function(_df,key){const d=_df(key);if(d.mode!=='stage'){d.weapons=['six'];return d}const r=seeded(hashStr('tmo-w-'+key));
 const sets=[['six','shotgun'],['six','rifle'],['six','bow'],['shotgun','rifle'],['rifle','bow'],['shotgun','bow'],['shotgun'],['rifle'],['bow'],['six']];d.weapons=wUnlocked()?sets[Math.floor(r()*sets.length)]:['six'];return d});

function wSwitch(i){const W=G&&G.W;if(!W||W.slots.length<2)return;i=i==null?1-W.cur:i;if(i===W.cur||!W.slots[i])return;if(W.bw.st==='draw')W.bw.st='ready';W.cur=i;W.swap=tune('wSwap');tone(500,0.04,'square',0.08);setTimeout(()=>tone(900,0.04,'square',0.08),90);hint(WDEF[curW()].short+' ready')}
function wReady(){return G.W.swap<=0}

/* ---- firing ---- */
function wShotFx__core(hit,kick,shake){const W=G.W;W.kick=kick;W.flash=0.08;G.shots++;G.fx.push({k:'puff',x:mx,y:my,t:0});G.tracers.push({x:760,t:0,tx:mx,ty:my,gold:false});
 if(typeof fOn==='function'){if(fOn('recoil')){FX.rec=Math.min(40,FX.rec+fV('recPx')*kick);FX.recX+=rand(-3,3)}shakeBy(fV('shShot')*shake);vib(fV('vibShot'))}
 G.cbk=false;if(hit){G.hits++;if(!G.cbk)comboHit();if(typeof mark==='function')mark(mx,my,false);vib&&vib(fV('vibHit'))}else{comboBreak();if(dmod('tick')){G.time=Math.max(0,G.time-1);pop('-1s',mx,my-30,'#d6332a',18)}if(typeof surfaceAt==='function'&&fOn('miss')){const s=surfaceAt(mx,my);if(s==='wood'){parts(mx,my,'wood',6);FX.holes.push({x:mx,y:my,t:0})}else if(s)parts(mx,my,s==='metal'?'spark':s,5)}}}
function wFire__core(){const W=G.W,k=curW();if(k==='bow'){bowStart();return}if(!canShoot()){if(typeof FX!=='undefined'&&fOn('buffer')&&G.coverTarget<0.5){FX.wbuf=performance.now()}else hint('Press W to pop out of cover and shoot');return}if(!wReady())return;
 if(k==='shotgun'){const s=W.sg;if(s.rel||s.cd>0)return;if(!s.shells){SFX.empty();G.flashR=1.4;hint('Out of shells! Right-click or R to reload');return}s.shells--;s.cd=tune('sgCd');wSnd('shotgun','fire');const n=sgHit(mx,my);if(n>1)pop(n+' at once!',mx,my-40,'#f2c94c',18);wShotFx(n>0,2.2,3);if(!s.shells)setTimeout(()=>{if(G&&G.W===W&&!s.shells&&!s.rel)wReload()},350)}
 else if(k==='rifle'){const r=W.rf;if(r.rel||r.bolt>0)return;if(!r.n){SFX.empty();G.flashR=1.4;hint('Out of rounds! Right-click or R to reload');return}r.n--;wSnd('rifle','fire');LASTW='rifle';const hl=pierceAt(mx,my,tune('rfDmg')),hit=hl.n>0;if(hl.list.length>1)pop(hl.list.length+' in a line!',mx,my-40,'#f2c94c',18);if(hit&&fOn('wStop'))hitStop(fV('hsRifle'));if(fOn('casings'))FX.parts.push({x:700,y:420,vx:rand(80,160),vy:-rand(200,300),t:-0.25,life:0.9,kind:'casing',r:0,vr:rand(10,20)});wShotFx(hit,1.6,2);if(r.n>0){r.bolt=1;setTimeout(()=>wSnd('rifle','reload'),180)}else setTimeout(()=>{if(G&&G.W===W&&!r.n&&!r.rel)wReload()},400)}
}
function sgIn(r,x,y,R){const cx=clamp(x,r.x,r.x+r.w),cy=clamp(y,r.y,r.y+r.h);return Math.hypot(cx-x,cy-y)<=R?{x:cx,y:cy}:null}
// shooting range: the spread hits every bottle, can and hand inside the circle (one hit each)
function sgRange(x,y,R,dmg){const Rg=G.range;if(!Rg||Rg.over||Rg.chico)return hitAt(x,y,dmg,false)?1:0;const T=[];const ctr=r=>[r.x+r.w/2,r.y+r.h/2];
 for(const p of G.pickups)if(Math.hypot(x-p.x,y-p.y)<=R+30)T.push([p.x,p.y]);
 for(const c of Rg.cans)if((c.state==='post'||c.state==='air')&&sgIn(canBox(c),x,y,R))T.push(ctr(canBox(c)));
 for(const h of Rg.hands)if(h.up>0.35&&sgIn(handRect(h),x,y,R))T.push(ctr(handRect(h)));
 for(let i=0;i<RSLOTS.length;i++)if(Rg.bottles[i]&&sgIn({x:RSLOTS[i]-13,y:RFT-58,w:26,h:58},x,y,R))T.push([RSLOTS[i],RFT-29]);
 if(!T.length)return rangeHit(x,y,dmg,false)?1:0;let n=0;for(const[tx,ty]of T)if(rangeHit(tx,ty,dmg,false))n++;return n}
function sgHit(x,y){LASTW='shotgun';const R=tune('sgR'),dmg=tune('sgDmg');if(G.range){const n=sgRange(x,y,R,dmg);if(n&&fOn('wStop'))hitStop(fV('hsShot'));return n}const hurtH=G.civs.filter(c=>c.state==='held'&&sgIn(c.cow?{x:c.x-8*c.s,y:c.footY-10*c.s,w:16*c.s,h:10*c.s}:{x:c.x-5*c.s,y:c.footY-18*c.s,w:10*c.s,h:18*c.s},x,y,R));hurtH.forEach(hostageHit);
 const before=new Map();for(const e of G.enemies)before.set(e,e.hp);let n=hitAt(x,y,dmg,false)?1:0;
 for(const e of G.enemies.slice()){if(!hittable(e)||before.get(e)!==e.hp)continue;const r=enemyRect(e),cx=clamp(x,r.x,r.x+r.w),cy=clamp(y,r.y,r.y+r.h);if(Math.hypot(cx-x,cy-y)<=R){damageEnemy(e,dmg,cx,cy);n++}}
 for(const e of G.enemies)if(before.has(e)&&before.get(e)!==e.hp)hatOff(e);

 if(n&&fOn('wStop'))hitStop(fV('hsShot'));
 if(G.boss&&G.phase==='boss'&&n===0){for(const[ax,ay]of[[R*0.6,0],[-R*0.6,0],[0,R*0.6],[0,-R*0.6]])if(G.boss.hit(x+ax,y+ay,Math.max(1,dmg-1),false)){n++;break}}return n}
function bowFull(){return 1.6/(tune('bwDraw')*(1+((G&&G.clocks)||0)*tune('bwStack')/100))}
function bowStart__core(){const b=G.W.bw;if(b.st!=='ready'||!wReady())return;b.held=false;b.st='draw';b.charge=0;b.lvl=1;tone(70,0.5,'sawtooth',0.04,120)}
function bowLoose__core(){const b=G.W.bw;if(b.st!=='draw')return;if(!canShoot()){b.held=false;b.st='ready';b.charge=0;b.lvl=1;b.pop=0;b.full=0;tone(180,0.12,'triangle',0.05,90);hint(TOUCH?'String let down. Keep holding and pop out to fire':'String let down. Keep holding, pop out (W), then let go to fire');return}b.held=false;const mult=b.charge>=1?3:b.charge>=1/3?2:1;
 // fix A: the first line is where ×2 starts; anything below it is a normal ×1 shot
 wSnd('bow','fire');LASTW='bow';let hit;if(mult===3){const hl=pierceAt(mx,my,tune('bwDmg')*mult);hit=hl.n>0;stunAll(hl.list,tune('bwStun3'));if(hl.list.length>1)pop(hl.list.length+' pierced!',mx,my-60,'#f2c94c',18);if(hit&&fOn('wStop'))hitStop(fV('hsBow'))}else{const b4=snapHP();hit=hitAt(mx,my,tune('bwDmg')*mult,false);if(mult===2)stunAll(changed(b4),tune('bwStun2'))}arrowFly(mx,my,hit);if(hit&&mult>1)pop('×'+mult,mx,my-40,mult===3?'#f2c94c':'#e8862a',22);wShotFx(hit,1,1);b.st='loose';b.loose=0;b.charge=0}
function wReload__core(){const W=G.W,k=curW();if(!W||!wReady())return;
 if(k==='shotgun'){const s=W.sg;if(s.rel||s.shells>=2)return;s.rel=true;s.p=0;s.need=2-s.shells;wSnd('shotgun','reload')}
 else if(k==='rifle'){const r=W.rf;if(r.rel||r.n>=5)return;r.rel=true;r.p=0;r.need=5-r.n;r.bolt=0;wSnd('rifle','reload')}
 else hint('The bow reloads by itself between arrows')}
// rifle full-reload clip of time: open the bolt, one round at a time, close it
function rfRelLen(m){return 0.8+0.38*m+0.35}
function rfRelT(tau,m){if(tau<0.8)return tau;if(tau<0.8+0.38*m)return 0.8+0.38*(5-m)+(tau-0.8);return 2.7+(tau-0.8-0.38*m)}

// which weapon landed the last hit (knock-outs can match it)
let LASTW='six';
function snapHP(){const m=new Map();for(const e of G.enemies)m.set(e,e.hp);return m}
function changed(m){return G.enemies.filter(e=>m.has(e)&&m.get(e)!==e.hp)}
// every outlaw under the crosshair, front to back (rifle, ×3 bow)
function pierceAt(x,y,dmg){const b4=snapHP();let n=hitAt(x,y,dmg,false)?1:0;HITPAD=fOn('pad')?(TOUCH?fV('padTouch'):fV('padPC')):0;
 for(const e of G.enemies.slice()){if(!hittable(e)||b4.get(e)!==e.hp)continue;if(inR(x,y,enemyRect(e))){damageEnemy(e,dmg,x,y);n++}}HITPAD=0;return{n,list:changed(b4)}}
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
 const s=W.sg;s.cd=Math.max(0,s.cd-dt);if(s.rel){s.p+=dt*tune('sgRel')*rMul()/1.8;const want=s.need===2?(s.p>=1?2:s.p>=0.5?1:0):(s.p>=1?1:0);const now=2-s.need+want;if(now>s.shells){s.shells=now;tone(2600,0.03,'triangle',0.08)}if(s.p>=1){s.rel=false;s.shells=2;tone(260,0.06,'square',0.2)}}
 const r=W.rf;if(r.bolt>0){r.bolt-=dt*tune('rfBolt')/1.5;if(r.bolt<0)r.bolt=0}
 if(r.rel){const L=rfRelLen(r.need);const before=r.p*L;r.p+=dt*tune('rfRel')*rMul()/L;const tau=r.p*L,ins=k=>0.8+0.38*(k+1);for(let k=0;k<r.need;k++)if(before<ins(k)&&tau>=ins(k)){r.n=Math.min(5,r.n+1);tone(900,0.03,'square',0.1)}if(r.p>=1){r.rel=false;r.n=5}}
 const b=W.bw;b.pop=Math.max(0,b.pop-dt*3.2);b.full=Math.max(0,b.full-dt*3);
 if(b.st==='draw'){const was=b.charge;b.charge=Math.min(1,b.charge+dt/bowFull());const nl=b.charge>=1?3:b.charge>=1/3?2:1;if(nl!==b.lvl){b.lvl=nl;b.pop=1;tone(nl===3?1500:1100,0.06,'triangle',0.1)}if(was<1&&b.charge>=1)b.full=1;if(b.held&&canShoot())bowLoose()}
 else if(b.st==='loose'){b.loose+=dt;if(b.loose>0.4){b.st='nock';b.t=0;wSnd('bow','reload')}}
 else if(b.st==='nock'){b.t+=dt*tune('bwNock')*rMul()*1.75*1.75*1.75*Math.max(0.05,1+tune('bwNockP')/100)/1.15;if(b.t>=1){b.st='ready';b.t=0}}
 if(FX&&FX.wbuf){if(performance.now()-FX.wbuf>fV('bufMs')+400||G.coverTarget>0.5)FX.wbuf=null;else if(canShoot()){FX.wbuf=null;wFire()}}});

/* ---- input ---- */
// one swap button beside the ammo pill, labelled with the weapon you'd switch to (same spot on phone and laptop)
const SWAPR={x:568,y:454,w:124,h:36};
function slotRects(){const W=G&&G.W;if(!W||W.slots.length<2)return[];const i=(W.cur+1)%W.slots.length;return[{i,k:W.slots[i],...SWAPR}]}
function slotHit(x,y){return slotRects().find(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)}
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
cv.addEventListener('touchstart',e=>{for(const t of e.changedTouches){const[x,y]=tPos(t);if(wtOnBtn(x,y))continue;if(WT.id==null){WT.id=t.identifier;WT.down=true;WT.x=x;WT.y=y}}},{passive:false});
cv.addEventListener('touchmove',e=>{if(G&&G.W&&curW()==='bow'&&G.W.bw.st==='draw'){const[x,y]=tPos(e.changedTouches[0]);mx=x;my=y}},{passive:false});
addEventListener('touchend',e=>{let mine=false;for(const t of e.changedTouches)if(t.identifier===WT.id)mine=true;if(!mine&&(WT.id!=null||(e.touches&&e.touches.length)))return;WT.down=false;WT.id=null;
 if(TOUCH&&MODE==='play'&&G&&G.W&&curW()==='bow'&&G.W.bw.st==='draw'){const b=G.W.bw;if(!canShoot()&&G.coverTarget<0.5){b.held=true}else bowLoose()}});
addEventListener('touchcancel',e=>{for(const t of e.changedTouches)if(t.identifier===WT.id){WT.id=null;WT.down=false}});
PIPES.fireTouch.around('048_weapon-system-carry-two-weapons-into-a-s#35',4835,function(_ft,x,y,both){if(MODE==='play'&&G&&G.W&&!PAUSED&&G.phase!=='done'&&wLong()&&!(typeof inLab==='function'&&inLab(x,y))){if(G.range&&rangeClick(x,y))return;mx=x;my=y;if(curW()==='bow'){bowStart();if(!WT.down)bowLoose()}else wFire();return}return _ft(x,y,both)});
PIPES.touchBtns.around('048_weapon-system-carry-two-weapons-into-a-s#36',4836,function(_tb){const r=_tb();if(MODE==='play'&&G&&G.W)for(const s of slotRects())r.push({id:'slot'+s.i,x:s.x,y:s.y,w:s.w,h:s.h});return r});
PIPES.touchBtn.around('048_weapon-system-carry-two-weapons-into-a-s#37',4837,function(_tn,id,ident){if(id&&id.startsWith('slot')){wSwitch(+id.slice(4));return}return _tn(id,ident)});

/* ---- drawing ---- */
const FPC=document.createElement('canvas');FPC.width=200;FPC.height=132;const FPG=FPC.getContext('2d');
function fpView__core(g){const W=G.W,k=curW();if(k==='six')return;const S=WART;FPG.clearRect(0,0,200,132);if(typeof ARMREC!=='undefined')ARMREC.length=0;FPG.imageSmoothingEnabled=false;FPG.save();
 const kick=W.kick,sw=W.swap>0?Math.sin(Math.min(1,W.swap/tune('wSwap'))*Math.PI)*40:0,cv=fOn('coverView')?SS01(G.coverT||0):0,duck=(G.coverT||0)*12*(1-cv),t=performance.now()/1000,sa=fOn('sway')?fV('swayPx'):0;FPG.translate(-40+kick*4+Math.sin(t*1.3)*sa,-30-kick*3+sw+duck+Math.cos(t*0.9)*sa*0.7);
 if(k==='shotgun'){const s=W.sg;FPG.translate(0,0);if(kick>0){FPG.translate(150,96);FPG.rotate(-kick*0.12);FPG.translate(-150,-96)}S.fpShotF2(FPG,s.rel?0.15+s.p*1.8:0);}
 else if(k==='rifle'){const r=W.rf;if(kick>0){FPG.translate(170,100);FPG.rotate(-kick*0.08);FPG.translate(-170,-100)}if(r.rel)S.fpRifleF3(FPG,rfRelT(r.p*rfRelLen(r.need),r.need));else S.fpRifleD3(FPG,r.bolt>0?(1-r.bolt)*1.5:0);}
 else if(k==='bow'){const b=W.bw,br=bowAim(b);if(b.st==='nock')S.bowFP(FPG,b.t*1.15,null,br);else if(b.st==='ready')S.bowFP(FPG,1.15,0,br);else if(b.st==='draw')S.bowFP(FPG,1.4,b.charge,br);else S.bowFP(FPG,2.12+b.loose/0.4*0.53,null,br)}
if(typeof fpArms==='function')fpArms(FPG);FPG.restore();const cv2=fOn('coverView')?SS01(G.coverT||0):0,sc=3+(fV('cvScale')-3)*cv2,ax0=600-22*3,ay0=336-16*3,ax=ax0+(480-118*sc-ax0)*cv2,ay=ay0+(330-62*sc-ay0)*cv2;g.save();g.imageSmoothingEnabled=false;if(cv2>0.05){g.fillStyle=`rgba(20,12,6,${0.25*cv2})`;g.fillRect(0,0,W,H)}const low=fOn('cvLow')&&(k==='shotgun'||k==='rifle')?cv2:0,sc2=sc*(1+low*(fV('cvLongK')-1)),px=ax+low*fV('cvLowX')+0.62*200*sc,py=ay+low*fV('cvLowY')+0.62*132*sc;g.drawImage(FPC,px-0.62*200*sc2,py-0.62*132*sc2,200*sc2,132*sc2);g.restore()}
const SS01=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};
const WCOL=['#d6332a','#e8862a','#f2c94c'];
function wHUD__core(g){if(!G||!G.W||!wLong())return false;const W=G.W,k=curW();fpView(g);
 // ammo pill, bottom middle
 const px=400,py=440,pw=160,ph=52;rr(g,px,py,pw,ph,26);g.fillStyle=k==='shotgun'?'#4a4f56':'rgba(43,47,54,0.88)';g.fill();g.lineWidth=3;g.strokeStyle=k==='shotgun'?'#3a3f46':'#2b2f36';g.stroke();
 if(k==='shotgun'){const s=W.sg;for(let i=0;i<2;i++){const on=i<s.shells;g.beginPath();g.arc(px+52+i*56,py+26,17,0,7);g.fillStyle=on?'#f2c94c':'#2b2f36';g.fill();if(on){g.fillStyle='#d8a020';g.beginPath();g.arc(px+52+i*56,py+26,7,0,7);g.fill()}}if(s.rel)relBar(g,s.p)}
 else if(k==='rifle'){const r=W.rf;for(let i=0;i<5;i++){const x=px+22+i*24,on=i<r.n,off='rgba(120,110,100,0.5)';g.fillStyle=on?'#b8862a':off;g.fillRect(x,py+18,12,26);g.fillStyle=on?'#8a9098':off;g.fillRect(x,py+40,12,5);g.fillStyle=on?'#f2c94c':off;g.beginPath();g.moveTo(x,py+18);g.lineTo(x+6,py+6);g.lineTo(x+12,py+18);g.fill();if(on){g.fillStyle='#fff1b0';g.fillRect(x+4,py+10,2,6)}}if(r.rel)relBar(g,r.p);else{outlined(g,`${r.n} / 5`,px+pw/2,py-12,18,r.n?'#fff8ec':'#d6332a');if(r.bolt>0)sans(g,'Bolt…',px+pw-6,py-12,12,'#f2c94c','center',800)}}
 else{const b=W.bw;sans(g,b.st==='nock'?'Nocking…':b.st==='draw'?(b.lvl===3?'Full draw ×3 · pierces!':'Drawing ×'+b.lvl):'Ready',px+pw/2,py-10,12,b.st==='draw'?WCOL[b.lvl-1]:'#fff8ec','center',800);
  // charge gauge (Dec 18): it fills the ammo pill itself, left to right, so it never covers an outlaw. Ticks mark where ×2 and ×3 start
  const ch=b.st==='draw'?b.charge:0,col=WCOL[b.lvl-1];g.save();rr(g,px+3,py+3,pw-6,ph-6,23);g.clip();
  if(ch>0){g.globalAlpha=0.85;g.fillStyle=col;g.fillRect(px+3,py+3,(pw-6)*ch,ph-6);g.globalAlpha=1}if(b.full>0){g.fillStyle=`rgba(255,255,255,${b.full*0.6})`;g.fillRect(px,py,pw,ph)}
  [[2,1/3],[3,1]].forEach(([m,f])=>{const x=px+3+(pw-6)*f;if(f<1){g.fillStyle='#2b1d14';g.fillRect(x-1.5,py,3,ph)}const me=b.lvl===m&&b.st==='draw';sans(g,'×'+m,f<1?x+14:x-16,py+ph-11,me?13:11,me?'#2b1d14':'rgba(255,248,236,0.75)','center',900)});
  g.restore();g.save();g.translate(px+pw/2,py+22);g.rotate(-0.15);g.globalAlpha=0.95;g.drawImage(WART.fpSprites().arrow,-50,-4,100,8);g.restore()}
 // touch: the reload corner is a tap zone over the weapon
 if(TOUCH&&!isPortrait()){const L=!!(SAVE.settings&&SAVE.settings.lefty),RX=L?10:698;if(k!=='bow'){rr(g,RX+60,482,132,40,20);g.fillStyle='rgba(255,248,236,0.85)';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();txt(g,'Reload',RX+126,502,17,'#4a2c14')}}
 return true}
function relBar(g,p){const x=410,y=426,w=140;rr(g,x,y,w,10,5);g.fillStyle='rgba(20,10,4,0.6)';g.fill();g.fillStyle='#f2c94c';g.fillRect(x+2,y+2,(w-4)*Math.min(1,p),6);sans(g,'RELOADING',480,y-10,12,'#fff8ec','center',800)}
function drawSlots(g){for(const s of slotRects()){rr(g,s.x,s.y,s.w,s.h,18);g.fillStyle='rgba(255,248,236,0.9)';g.fill();g.lineWidth=2.5;g.strokeStyle='#7a4b22';g.stroke();
 // two little arrows = swap
 const ax=s.x+18,ay=s.y+s.h/2;g.strokeStyle='#7a4b22';g.lineWidth=2.5;g.lineCap='round';g.beginPath();g.moveTo(ax-8,ay-4);g.lineTo(ax+8,ay-4);g.lineTo(ax+4,ay-8);g.moveTo(ax+8,ay+4);g.lineTo(ax-8,ay+4);g.lineTo(ax-4,ay+8);g.stroke();
 const lab=WDEF[s.k].short,tx=s.x+32+(s.w-38)/2;let fs=14;g.font='800 '+fs+'px system-ui,-apple-system,Segoe UI,sans-serif';while(fs>10&&g.measureText(lab).width>s.w-40){fs--;g.font='800 '+fs+'px system-ui,-apple-system,Segoe UI,sans-serif'}sans(g,lab,tx,s.y+s.h/2-(TOUCH?0:5),fs,'#4a2c14','center',800);if(!TOUCH)sans(g,'Q / wheel',tx,s.y+s.h/2+10,9,'#8a6a4a','center',700)}
}
PIPES.drawHUD.around('048_weapon-system-carry-two-weapons-into-a-s#38',4838,function(_h,g){_h(g);if(G&&G.W)drawSlots(g)});
// the crosshair changes with the weapon
PIPES.drawCrosshair.around('048_weapon-system-carry-two-weapons-into-a-s#39',4839,function(_c,g){if(!(MODE==='play'&&G&&G.W&&wLong()&&!PAUSED)||TOUCH&&curW()!=='bow')return _c(g);const k=curW(),W=G.W;g.save();g.lineCap='round';
 if(k==='shotgun'){const R=tune('sgR');g.setLineDash([8,6]);for(const[c,w]of[['#2b1d14',4],['#fff8ec',2]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(mx,my,R,0,7);g.stroke()}g.setLineDash([]);g.fillStyle='#fff8ec';g.fillRect(mx-2,my-2,4,4)}
 else if(k==='rifle'){for(const[c,w]of[['rgba(255,248,236,0.55)',5],['#111',2.5]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.beginPath();g.moveTo(mx-30,my);g.lineTo(mx-12,my);g.moveTo(mx+12,my);g.lineTo(mx+30,my);g.moveTo(mx,my-30);g.lineTo(mx,my-12);g.moveTo(mx,my+12);g.lineTo(mx,my+30);g.stroke()}if(W.rf.bolt>0){g.strokeStyle='#f2c94c';g.lineWidth=4;g.beginPath();g.arc(mx,my,36,-Math.PI/2,-Math.PI/2+(1-W.rf.bolt)*Math.PI*2);g.stroke()}}
 else{const b=W.bw,ch=b.st==='draw'?b.charge:0,col=WCOL[b.lvl-1];g.strokeStyle='rgba(255,248,236,0.55)';g.lineWidth=6;g.beginPath();g.arc(mx,my,30,0,7);g.stroke();if(ch>0){g.strokeStyle=col;g.beginPath();g.arc(mx,my,30,-Math.PI/2,-Math.PI/2+ch*Math.PI*2);g.stroke()}
  [1/3].forEach(k2=>{const a=-Math.PI/2+k2*Math.PI*2;g.fillStyle='#3a2414';g.fillRect(mx+Math.cos(a)*30-3,my+Math.sin(a)*30-3,6,6)});g.fillStyle='#fff8ec';g.fillRect(mx-2,my-2,4,4);
  if(b.st==='draw'){const ps=1+b.pop*0.7;g.translate(mx,my+50);g.scale(ps,ps);g.font='900 26px Inter,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.strokeStyle='#2b1d14';g.strokeText('×'+b.lvl,0,0);g.fillStyle=col;g.fillText('×'+b.lvl,0,0);if(b.lvl===3){g.font='900 14px Inter,system-ui,sans-serif';g.lineWidth=4;g.strokeText('PIERCES',0,22);g.fillStyle='#fff8ec';g.fillText('PIERCES',0,22);g.strokeStyle='#fff8ec';g.lineWidth=2.5;g.beginPath();g.moveTo(-48,22);g.lineTo(-38,22);g.moveTo(38,22);g.lineTo(50,22);g.lineTo(45,18);g.moveTo(50,22);g.lineTo(45,26);g.stroke()}}}
 g.restore()});
// touch has no cursor, so draw the bow ring at the finger while drawing
PIPES.renderPlay.around('048_weapon-system-carry-two-weapons-into-a-s#3',4801,function(_rp,g){_rp(g);if(TOUCH&&G&&G.W&&curW()==='bow'&&G.W.bw.st==='draw'&&MODE==='play'&&!PAUSED){const T=TOUCH;TOUCH=false;try{drawCrosshair(g)}finally{TOUCH=T}}});

/* ---- test lab: give yourself any weapons ---- */
if(typeof drawLab==='function'){const _dl=drawLab;drawLab=function(g){_dl(g);if(!LAB.open||!G)return;const x=G.boss&&G.phase==='boss'?94:8,y=130+262+6,w=196;rr(g,x,y,w,62,10);g.fillStyle='rgba(20,26,34,0.85)';g.fill();sans(g,'WEAPONS',x+10,y+12,11,'#9fd0e8','left',800);
 const opts=['six','shotgun','rifle','bow'];opts.forEach((k,i)=>{const bx=x+8+i*46,by=y+24,on=G.W&&G.W.slots.includes(k);rr(g,bx,by,42,30,8);g.fillStyle=on?'#9fd0e8':'rgba(255,248,236,0.92)';g.fill();sans(g,WDEF[k].short.slice(0,5),bx+21,by+15,10,'#1f2a36','center',800);
  LAB.btns.push({x:bx,y:by,w:42,h:30,cb:()=>{const W=G.W||makeW(['six']);let s=W.slots.slice();if(s.includes(k)){if(s.length>1)s=s.filter(q=>q!==k)}else{s.push(k);if(s.length>2)s.shift()}G.W=makeW(s)}})})}}

if(window.__TESTMODE)Object.assign(window.__DGX,{update,onLeft,onRight,onKey,fireTouch,killEnemy,startStage,startDaily,dailyFor,WART,makeW,wFire,wReload,wSwitch,bowStart,bowLoose,curW,wHUD,sgHit,WDEF,sgRange});


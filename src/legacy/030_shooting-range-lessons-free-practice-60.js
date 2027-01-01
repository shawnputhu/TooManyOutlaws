/* ---------- shooting range: lessons, free practice, 60-second trial ---------- */
const RFT=318,RSLOTS=[210,300,390,480,570,660,750],RPOST={x:872,top:292},RPOST2={x:88,top:292},RSPIT={x:330,y:490},RGROUND=478;
/** The range's lessons, in order: k = id, d = the instruction for keyboard + mouse, t = for touch. */
const RLESSONS=[
 {k:'ls1',d:'Hold A and click to fire your LEFT gun. Shoot a bottle!',t:'Tap the scene to fire. Shoot a bottle!'},
 {k:'ls2',d:'Now hold D and click to fire your RIGHT gun. Break another!',t:'Each tap fires your other gun. Break another bottle!'},
 {k:'ls3',d:'Hold A + D and click to fire both guns at once. Double damage!',t:'Tap with two fingers to fire both guns at once!'},
 {k:'ls4',d:'Hold A or D and right-click to reload that gun. Reload one now.',t:'Tap a cylinder at the bottom to reload both guns.'},
 {k:'ls5',d:'Hold Space for Dead-eye slow motion. It uses up the blue bar.',t:'Tap Dead-eye (top left) for slow motion.'},
 {k:'ls6',d:'Press W again to duck into cover. You can\'t shoot while ducked.',t:'Tap Hide to duck into cover. You can\'t shoot while ducked.'},
 {k:'ls7',get d(){return deadEyeOn()?'Press W to pop back out, or S to pop out straight into Dead-eye.':'Press W to pop back out.'},get t(){return deadEyeOn()?'Tap Pop out to come back out, or Dead-eye to pop out in slow motion.':'Tap Pop out to come back out.'}},
 {k:'ls8',d:'Shoot the tin can on the post, then keep it in the air for a bigger multiplier!',t:'Shoot the tin can on the post, then keep it in the air for a bigger multiplier!'},
 {k:'ls9',d:'Careful! Don\'t shoot the hand that sets up new bottles.',t:'Careful! Don\'t shoot the hand that sets up new bottles.'},
 {k:'ls10',d:'Shoot the spittoon to start a 60-second trial. Hit it with both guns to restart.',t:'Shoot the spittoon to start a 60-second trial. Two-finger tap it to restart.'}];
/** Builds the range's sprites once (bottles, fence, cans, the spittoon, the popping-up hands...), plus the tramp's. */
function rangeSprites(){trampSprites();if(SP.rBottle)return;
 SP.rBottle=mkS(6,14,R=>{R(2,0,2,1,'#8a5a2b');R(2,1,2,3,'#3a8a3a');R(1,4,4,1,'#3a8a3a');R(0,5,6,9,'#3a8a3a');R(1,6,1,6,'#9fd89a');R(0,9,6,3,'#e8dcc0');R(1,10,4,1,'#b83a30');R(0,13,6,1,'#2a6a2a')});
 SP.rCan=mkS(7,9,R=>{R(0,0,7,1,'#d0d4d8');R(0,1,7,8,'#9aa2aa');R(0,3,7,4,'#c0392b');R(2,4,3,2,'#f2c94c');R(1,1,1,8,'#e2e6ea');R(0,8,7,1,'#6b727c')});
 SP.rSpit=mkS(14,11,R=>{R(2,0,10,1,'#8a6a1f');R(1,1,12,2,'#d9a72b');R(3,1,8,1,'#2b1d14');R(4,3,6,1,'#b5871f');R(2,4,10,1,'#d9a72b');R(1,5,12,4,'#d9a72b');R(2,5,2,3,'#f2d77a');R(1,9,12,1,'#b5871f');R(3,10,8,1,'#8a6a1f')});
 SP.rHand=mkS(8,12,R=>{R(1,0,1,3,'#e0a878');R(3,0,1,2,'#e0a878');R(5,0,1,2,'#e0a878');R(6,1,1,3,'#e0a878');R(1,3,6,3,'#e0a878');R(2,3,4,1,'#c98a5a');R(0,4,1,2,'#e0a878');R(1,6,6,1,'#c98a5a');R(1,7,6,5,'#5a7aa8');R(1,7,6,1,'#f6e7c8')});
 SP.rangeBg=(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const sk=g.createLinearGradient(0,0,0,260);sk.addColorStop(0,'#8fc6e8');sk.addColorStop(1,'#f3d9a8');g.fillStyle=sk;g.fillRect(0,0,W,262);
  g.fillStyle='#c98a5a';[[40,180,170,82],[260,205,120,57],[640,170,210,92],[880,200,110,62]].forEach(m=>{g.fillRect(m[0],m[1],m[2],m[3]);g.fillStyle='#b5754a';g.fillRect(m[0],m[1],m[2],8);g.fillStyle='#c98a5a'});
  g.fillStyle='#e3c08a';g.fillRect(0,258,W,H-258);g.fillStyle='#d6ae74';for(let y=270;y<H;y+=18)for(let x=(y*13)%40;x<W;x+=40)g.fillRect(x,y,14,4);
  g.fillStyle='#6a8a3a';[[90,262],[330,266],[700,264],[930,268]].forEach(p=>{g.fillRect(p[0],p[1]-26,8,26);g.fillRect(p[0]-8,p[1]-18,8,4);g.fillRect(p[0]-8,p[1]-26,4,8);g.fillRect(p[0]+8,p[1]-14,8,4);g.fillRect(p[0]+12,p[1]-22,4,8)});
  rr(g,24,214,150,40,8);g.fillStyle='#8a5a2b';g.fill();g.fillStyle='#6e4420';g.fillRect(44,254,8,30);g.fillRect(146,254,8,30);txt(g,'Shooting Range',99,234,15,'#fff1b0');
  return c})()}
/** Power-ups that can appear at the range. */
const RPU=()=>deadEyeOn()?['deadeye','gold','star','time']:['gold','star','time'];
/** A new bottle on the fence. It holds no data: only whether a slot has a bottle matters (null = empty). */
function newRangeBottle(){return{}}
/** Opens the range: the fence with bottles, two cans on posts, practice mode, and the lessons the first time. */
function startRange__core(){rangeSprites();if(!RUN)RUN={deadeye:1,total:0,stats:[]};RUN.deadeye=Math.max(RUN.deadeye||0,1);musicStop(0.8);
 const first=!SAVE.rangeSeen;
 G={i:-1,st:{name:'Shooting Range',type:'range'},range:null,enemies:[],civs:[],cows:[],pickups:[],proj:[],crows:[],fx:[],pops:[],tracers:[],props:[],
  hp:12,score:0,kills:0,shots:0,hits:0,coverT:0,coverTarget:0,L:newGun(),R:newGun(),boss:null,phase:'range',shake:0,hurtT:0,hint:'',hintT:0,t:0,forceOut:false,chase:null,slow:false,smokes:null};
 G.range={mode:'practice',bottles:RSLOTS.map(()=>newRangeBottle(false)),empty:RSLOTS.map(()=>0),hands:[],cans:newCans(),mult:0,
  shards:[],lesson:first?0:-1,lt:0,deT:0,lives:3,time:60,cd:0,cdn:0,over:null,spitT:0,best:SAVE.rangeBest||0};
 MODE='play';PAUSED=false;if(!first)hint('Shoot the spittoon to start a 60-second trial')}
/** Starts the 60-second trial: a 3-2-1 countdown, 3 lives, score and combo reset; hands start popping up. */
function rangeTrial(){const R=G.range;G.goT=0;R.mode='count';R.cd=3;R.cdn=0;R.broke=0;R.puN=0;R.lives=3;R.time=60;G.combo=0;R.over=null;G.score=0;G.shots=0;G.hits=0;R.mult=0;R.hands=[];
 R.bottles=RSLOTS.map(()=>newRangeBottle(true));R.empty=RSLOTS.map(()=>0);R.cans=newCans();G.pickups=[];RUN.deadeye=3;
 [G.L,G.R].forEach(q=>{q.mag=['silver','silver','silver','silver','silver','silver'];q.jam=false;q.clearing=false;q.reloading=false;q.rt=0});
 if(R.lesson>=0)rangeLessonDone(true);musicStop(0.4)}
/** Ends the trial: records the Daily score if it's the Daily, saves a new best for this weapon set (not tuned), and shows the result. */
function rangeEnd(why){const R=G.range;R.mode='over';G.goT=0;G.slow=false;const dr=G.daily?dailyRecord(G.score,R.lives>0):null;const wk=wCombo(),RB=SAVE.rangeBestW=SAVE.rangeBestW||{};if(!RB.six&&SAVE.rangeBest)RB.six=SAVE.rangeBest;const nb=!G.daily&&!tuned()&&G.score>(RB[wk]||0);if(nb){RB[wk]=G.score;if(G.score>(SAVE.rangeBest||0))SAVE.rangeBest=G.score;persist()}R.best=RB[wk]||0;
 R.over={why,score:dr?dr.final:G.score,acc:G.shots?Math.round(G.hits/G.shots*100):0,nb,t:0,daily:dr};G.pickups=[];musicStop(1.5);SFX.whistle&&SFX.whistle();if(nb)setTimeout(yeeHaw,400)}
/** Moves to the next lesson (or finishes them all, remembered so they don't show again). */
function rangeLessonDone(all){const R=G.range;if(all||R.lesson>=RLESSONS.length-1){R.lesson=-1;SAVE.rangeSeen=true;persist();return}R.lesson++;if(R.lesson===4&&!deadEyeOn())R.lesson++;R.lt=0;R.deT=0;R.sawRel=false;   // (lesson 5 is Dead-eye: skipped while it's off)
 tone(990,0.08,'square',0.06);setTimeout(()=>tone(1320,0.12,'square',0.06),90);
 if(R.lesson===4)RUN.deadeye=Math.max(RUN.deadeye,1)}
/** Checks whether something you did (ev) completes the current lesson. */
function rangeLesson(ev){const R=G.range;if(!R||R.lesson<0)return;const L=R.lesson;
 if(L===0&&ev==='bottle'&&(TOUCH||G.lastGuns==='L'))rangeLessonDone();
 else if(L===1&&ev==='bottle'&&(TOUCH||G.lastGuns==='R'))rangeLessonDone();
 else if(L===2&&ev==='fire'&&G.lastGuns==='both')rangeLessonDone();
 else if(L===7&&ev==='combo')rangeLessonDone()}
/** Breaks a bottle: a glass sound and 9 flying shards. */
function shatter(x,y,col){noise(0.22,4200,0.28);tone(2600,0.07,'triangle',0.05,1800);for(let k=0;k<9;k++)G.range.shards.push({x:x+rand(-8,8),y:y+rand(-20,10),vx:rand(-200,200),vy:rand(-340,-80),r:rand(0,6),vr:rand(-12,12),t:0,c:k%3?(col||'#3a8a3a'):'#9fd89a'})}
/** The range's top buttons (Lessons, Weapons, Exit): x positions and size. */
const RBTN={les:284,wpn:386,exit:488,y:20,w:96,h:32};
/** A click on the range's buttons; returns true if one was hit (so it isn't a shot). */
function rangeClick__core(x,y){const R=G.range;if(!R)return false;
 if(R.over&&R.over.t>0.8&&G.daily){openDaily();return true}
 if(R.over&&R.over.t>0.8){R.over=null;R.mode='practice';G.score=0;return true}
 if(R.lesson>=0&&!R.cans.some(c=>c.state==='air')&&x>=676&&x<=772&&y>=134&&y<=156){rangeLessonDone(true);SFX.click();return true}
 if(!R.chico&&x>=RBTN.les&&x<=RBTN.les+RBTN.w&&y>=RBTN.y&&y<=RBTN.y+RBTN.h){R.lesson=0;R.lt=0;R.deT=0;R.sawRel=false;SFX.click();return true}
 if(!R.chico&&x>=RBTN.exit&&x<=RBTN.exit+RBTN.w&&y>=RBTN.y&&y<=RBTN.y+RBTN.h){musicStop(0.5);if(G.daily){dailyAbandon();openDaily();return true}MODE='menu';G=null;return true}
 return false}
/** The hit box of a hand popping up from behind the fence (it grows as the hand rises). */
function handRect(h){const x=RSLOTS[h.slot],top=RFT+44-h.up*62;return{x:x-17,y:top,w:34,h:Math.max(0,RFT-top)}}
/**
 * A shot at the range lands on: a power-up (the clock adds 5 seconds), a can (knocks it up; hitting it again in the
 * air, or switching between the two cans, raises the multiplier — "Juggle!"), a hand (DON'T: it breaks your combo and
 * costs a life in the trial), a bottle (+10), the spittoon (a two-gun "ding"), or the fence (a bullet hole).
 */
function rangeHit(x,y,dmg,both){const R=G.range;if(!R||R.over)return false;if(R.chico)return chicoHit(x,y,dmg);
 for(let k=G.pickups.length-1;k>=0;k--){const p=G.pickups[k];if(Math.hypot(x-p.x,y-p.y)<30+HITPAD){if(p.type==='time'){R.time+=5;comboUp();SFX.coin();pop('+5 seconds',p.x,p.y-20,'#fff1b0',22)}else applyPickup(p.type,p.x,p.y-20);G.pickups.splice(k,1);return true}}
 for(const c of R.cans){if((c.state==='post'||c.state==='air')&&inR(x,y,canBox(c))){const flying=R.cans.some(q=>q!==c&&q.state==='air'),sw=R.lastCan&&R.lastCan!==c&&(flying||c.state==='air');
   if(c.state==='post'){c.state='air';c.vx=c.post===RPOST?rand(-300,-170):rand(170,300);c.vy=-600;R.mult=flying?R.mult+(sw?2:1):1}else{R.mult+=sw?2:1;c.vy=-540;c.vx=clamp((480-c.x)*0.7+rand(-140,140),-320,320)}R.lastCan=c;
   const pts=25*R.mult*cm();G.score+=pts;tone(1400+R.mult*90,0.07,'square',0.06);SFX.ping();pop((sw?'Juggle! ':'')+(R.mult>1?`×${R.mult}  +${pts}`:`+${pts}`),c.x,c.y-50,sw?'#7fe09a':R.mult>1?'#f2c94c':'#fff1b0',18+Math.min(14,R.mult*2));if(R.mult>=2)rangeLesson('combo');return true}}
 for(const h of R.hands){if(h.up>0.35&&inR(x,y,handRect(h))){h.phase='down';h.hit=true;G.cbk=true;comboBreak();grunt(120,1);G.hurtT=0.45;G.shake=6;if(R.mode==='trial'){R.lives--;pop(R.lives>0?'Ouch! −1 life':'Ouch!',RSLOTS[h.slot],RFT-80,'#d6332a',22);if(R.lives<=0)rangeEnd('Out of lives!')}else{R.handHits=(R.handHits||0)+1;if(R.handHits>=3&&!R.fbreak&&R.mode==='practice'){chicoStart();return true}pop(R.handHits===2?'Hey! One more and you\'ll be sorry!':'Ouch! Watch the hand!',RSLOTS[h.slot],RFT-80,'#d6332a',20)}return true}}
 for(let i=0;i<RSLOTS.length;i++){const b=R.bottles[i];if(!b)continue;if(inR(x,y,{x:RSLOTS[i]-13,y:RFT-58,w:26,h:58})){R.bottles[i]=null;R.empty[i]=0;const bp=10*cm();G.score+=bp;shatter(RSLOTS[i],RFT-24);pop('+$'+bp,RSLOTS[i],RFT-70,'#fff1b0',18);if(R.mode==='trial'){R.broke++;if(R.broke%2===0){G.pickups.push({type:RPU()[R.puN%RPU().length],x:RSLOTS[i],y:RFT-70,t:0,life:6});R.puN++}}rangeLesson('bottle');return true}}
 if(inR(x,y,{x:RSPIT.x-30,y:RSPIT.y-46,w:60,h:48})){R.spitT=0.3;tone(520,0.35,'triangle',0.16,330);tone(260,0.3,'square',0.06,200);if((R.mode==='trial'||R.mode==='count')&&!both){pop('Fire both guns to restart',RSPIT.x,RSPIT.y-70,'#fff8ec',18);return true}if(R.mode==='practice'||R.mode==='over'){pop('Trial starting!',RSPIT.x,RSPIT.y-70,'#f2c94c',22)}else pop('Restart!',RSPIT.x,RSPIT.y-70,'#f2c94c',22);rangeTrial();return true}
 if(fenceHit(x,y))return false
 return false}
/**
 * Each frame at the range: effects, shards and power-ups age; the fence's break-up; Chico; the trial's timer, lives
 * and hands; cans falling (a can that lands goes back on its post); bottles refilling; dead-eye recharging in practice.
 */
function updRange(dt,rdt){const R=G.range;updFenceBreak(dt);updChico(dt);
 for(const f of G.fx)f.t+=rdt;G.fx=G.fx.filter(f=>f.t<(f.k==='boom'?0.6:0.35));for(const p of G.pops)p.t+=rdt;G.pops=G.pops.filter(p=>p.t<1.3);for(const t of G.tracers)t.t+=rdt;G.tracers=G.tracers.filter(t=>t.t<0.09);
 G.shake*=Math.pow(0.02,rdt);G.hurtT=Math.max(0,G.hurtT-rdt);G.hintT=Math.max(0,G.hintT-rdt);R.spitT=Math.max(0,R.spitT-rdt);
 for(const s of R.shards){s.t+=dt;s.x+=s.vx*dt;s.vy+=900*dt;s.y+=s.vy*dt;s.r+=s.vr*dt}R.shards=R.shards.filter(s=>s.t<1.2&&s.y<H+20);
 for(const p of G.pickups)p.t+=dt;G.pickups=G.pickups.filter(p=>p.t<p.life*tune('life'));
 if(R.over){R.over.t+=rdt;if(G.daily&&R.over.t>6){openDaily();return}if(R.over.t>6){R.over=null;R.mode='practice';G.score=0}return}
 if(R.mode==='practice'&&!G.slow&&!dbgOn('de'))RUN.deadeye=Math.max(RUN.deadeye,Math.min(1,RUN.deadeye+0.12*rdt*tune('deRech')));
 if(R.mode==='count'){R.cd-=rdt;const n=Math.ceil(R.cd);if(n!==R.cdn&&n>0){R.cdn=n;tone(660,0.12,'square',0.07)}if(R.cd<=0){R.mode='trial';G.goT=0.8;SFX.draw()}}
 else if(R.mode==='trial'){R.time-=dt;if(R.time<=0){R.time=0;rangeEnd("Time's up!");return}}
 // lessons that watch state
 if(R.lesson>=0&&!R.cans.some(c=>c.state==='air')){R.lt+=rdt;const L=R.lesson;
  if(L===3){if(G.L.reloading||G.R.reloading)R.sawRel=true;else if(R.sawRel)rangeLessonDone()}
  else if(L===4){if(G.slow)R.deT+=rdt;if(R.deT>0.6)rangeLessonDone()}
  else if(L===5){if(G.coverT>0.85)rangeLessonDone()}
  else if(L===6){if(G.coverT<0.15)rangeLessonDone()}
  else if(L===8){if(R.lt>4.5)rangeLessonDone()}
  else if(L===9){if(R.lt>9)rangeLessonDone()}}
 // hands restock bottles
 const trial=R.mode==='trial'||R.mode==='count',delay=trial?0.45:1.0,maxH=trial?2:1;
 for(let i=0;i<RSLOTS.length;i++)if(!R.bottles[i]&&!R.hands.some(h=>h.slot===i))R.empty[i]+=dt;
 if(!R.fbreak&&!R.chico&&R.hands.length<maxH){let best=-1;for(let i=0;i<RSLOTS.length;i++)if(!R.bottles[i]&&!R.hands.some(h=>h.slot===i)&&R.empty[i]>=delay&&(best<0||R.empty[i]>R.empty[best]))best=i;if(best>=0)R.hands.push({slot:best,up:0,phase:'up',t:0})}
 for(const h of R.hands){const sp=trial?3.6:2.8;if(h.phase==='up'){h.up=Math.min(1,h.up+dt*sp);if(h.up>=1){h.phase='place';h.t=0}}else if(h.phase==='place'){h.t+=dt;if(h.t>0.18){R.bottles[h.slot]=newRangeBottle(R.mode==='trial'||R.mode==='count');R.empty[h.slot]=0;h.phase='down';tone(700,0.05,'square',0.04)}}else{h.up=Math.max(0,h.up-dt*(h.hit?6:sp))}}
 R.hands=R.hands.filter(h=>!(h.phase==='down'&&h.up<=0));
 // tin can
 for(const c of R.cans){if(c.state==='air'){c.vy+=880*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=dt*(c.vx>0?9:-9);if(c.x<40){c.x=40;c.vx=Math.abs(c.vx)}if(c.x>920){c.x=920;c.vx=-Math.abs(c.vx)}if(c.y<70){c.y=70;c.vy=Math.abs(c.vy)*0.3}
  if(c.y>=RGROUND&&c.vy>0){c.y=RGROUND;c.state='ground';c.t=0;tone(300,0.12,'square',0.08,200);if(!R.cans.some(q=>q.state==='air')){if(R.mult>=2)pop(`Combo ×${R.mult} ended`,c.x,c.y-50,'#fff8ec',18);R.mult=0;R.lastCan=null}}}
 else if(c.state==='ground'){c.t+=dt;if(c.t>1.2){G.fx.push({k:'puff',x:c.post.x,y:c.post.top-14,t:0,big:1});Object.assign(c,{state:'post',x:c.post.x,y:c.post.top,vx:0,vy:0,r:0})}}}}
/** Draws the range: backdrop, fence (with its holes), bottles, posts and cans, hands, the spittoon, effects, and Chico. */
function drawRange__core(g){const R=G.range;g.save();if(G.shake>0.5)g.translate(rand(-G.shake,G.shake),rand(-G.shake,G.shake));
 const cpM=coverPar(G.coverT,'mid',300,'room');g.translate(0,-cpM);g.drawImage(SP.rangeBg,0,0);if(cpM)g.drawImage(SP.rangeBg,0,H-3,W,3,0,H-1,W,cpM+2); // cover parallax
 // can post (behind the can)
 for(const P of[RPOST,RPOST2]){g.fillStyle='#7a4b22';g.fillRect(P.x-7,P.top,14,RGROUND-P.top+8);g.fillStyle='#5a3418';g.fillRect(P.x+3,P.top,4,RGROUND-P.top+8)}
 // hands (behind the fence)
 for(const h of R.hands){const r=handRect(h),x=RSLOTS[h.slot],top=RFT+44-h.up*62;g.save();g.beginPath();g.rect(0,0,W,RFT+12);g.clip();if(h.phase!=='down'||!R.bottles[h.slot])g.drawImage(SP.rBottle,x-12,top-50,24,56);g.drawImage(SP.rHand,x-16,top,32,48);g.restore()}
 // fence
 drawChicoBack(g);drawFence(g,R);
 // bottles
 for(let i=0;i<RSLOTS.length;i++)if(R.bottles[i])g.drawImage(SP.rBottle,RSLOTS[i]-12,RFT-56,24,56);
 // spittoon
 const sb=R.spitT>0?Math.sin(R.spitT*40)*4:0;g.fillStyle='rgba(60,40,20,0.25)';g.beginPath();g.ellipse(RSPIT.x,RSPIT.y,34,7,0,0,7);g.fill();g.drawImage(SP.rSpit,RSPIT.x-28+sb,RSPIT.y-44,56,44);
 if(R.mode==='practice'&&!R.over&&!R.chico&&(G.t*2%2<1.4))outlined(g,'Shoot to start trial',RSPIT.x,RSPIT.y-58,13,'#fff8ec');
 // can
 for(const c of R.cans){g.save();g.translate(c.x,c.y-18);g.rotate(c.state==='ground'?Math.PI/2:c.r);g.drawImage(SP.rCan,-14,-18,28,36);g.restore()}
 if(R.mult>=1){const c=R.lastCan&&R.lastCan.state==='air'?R.lastCan:R.cans.find(q=>q.state==='air');if(c)outlined(g,'×'+R.mult,c.x,c.y-56,20,'#f2c94c')}
 // shards
 for(const s of R.shards){g.save();g.translate(s.x,s.y);g.rotate(s.r);g.globalAlpha=Math.max(0,1-s.t/1.2);g.fillStyle=s.c;g.fillRect(-4,-3,8,6);g.restore()}
 // pickups
 for(const p of G.pickups){const bob=Math.sin(p.t*4)*6,bl=p.life*tune('life')-p.t<2&&(p.t*8%2<1);if(bl)continue;g.beginPath();g.arc(p.x,p.y+bob,26,0,7);g.fillStyle='rgba(255,248,236,0.85)';g.fill();g.lineWidth=3;g.strokeStyle='#f2c94c';g.stroke();const s=p.type==='time'&&SP.p.timeF?SP.p.timeF[Math.floor(p.t*2)%8]:SP.p[p.type],z=s.width>10?3:5;g.drawImage(s,p.x-s.width*z/2,p.y+bob-s.height*z/2,s.width*z,s.height*z)}
 // cover
 drawChicoMid(g);
 g.translate(0,cpM);if(G.coverT>0.01){const top=H-G.coverT*300;for(let r=0;r<3;r++)for(let k=-1;k<10;k++)g.drawImage(SP.p.crate,k*100+(r%2)*50,top+r*100,100,100)}g.translate(0,-cpM);
 for(const f of G.fx){const k=f.t/0.35;if(f.k==='flash'){g.fillStyle=`rgba(255,230,120,${1-k})`;const r=16*(1-k)+4;g.beginPath();for(let a=0;a<8;a++){const rad=a%2?r*0.4:r,an=a*Math.PI/4;g.lineTo(f.x+Math.cos(an)*rad,f.y+Math.sin(an)*rad)}g.fill()}else if(f.k==='puff'){g.fillStyle=`rgba(240,230,210,${0.7*(1-k)})`;g.beginPath();g.arc(f.x,f.y,(f.big?30:8)+k*(f.big?30:14),0,7);g.fill()}}
 for(const t of G.tracers){g.strokeStyle=t.gold?'rgba(242,201,76,0.9)':'rgba(255,255,255,0.8)';g.lineWidth=3;g.beginPath();g.moveTo(t.x,H);g.lineTo(lerp(t.x,t.tx,0.85),lerp(H,t.ty,0.85));g.stroke()}
 for(const p of G.pops)popDraw(g,p)
 g.restore();
 if(G.slow){g.fillStyle='rgba(63,114,192,0.14)';g.fillRect(0,0,W,H);const gr=g.createRadialGradient(480,270,180,480,270,560);gr.addColorStop(0,'rgba(36,64,110,0)');gr.addColorStop(1,'rgba(36,64,110,0.55)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
 if(G.hurtT>0){const gr=g.createRadialGradient(480,270,160,480,270,560);gr.addColorStop(0,'rgba(214,51,42,0)');gr.addColorStop(1,`rgba(214,51,42,${G.hurtT*1.2})`);g.fillStyle=gr;g.fillRect(0,0,W,H)}
 drawChicoFront(g);drawRangeHUD(g)}
/** The range's HUD: score, time and lives in the trial, the multiplier, the lesson box, buttons, and the result. */
function drawRangeHUD__core(g){const R=G.range,trial=R.mode==='trial'||R.mode==='count';
 panel(g,10,10,262,58);if(trial)healthBar(g,R.lives,3);else if(R.chico)healthBar(g,R.chico.php,CH_HEARTS);else{txt(g,'Practice',141,32,20,'#4a2c14');sans(g,'Take your time',141,52,12,'#7a5a3a','center',600)}
 if(deadEyeOn()){panel(g,10,74,262,46,G.slow?'#24406e':'#3f72c0');g.beginPath();g.arc(36,97,11,0,7);g.lineWidth=2.5;g.strokeStyle='#3f72c0';g.stroke();g.beginPath();g.arc(36,97,4.5,0,7);g.fillStyle='#3f72c0';g.fill();
 txt(g,G.slow?'Dead-eye!':TOUCH?'Dead-eye · tap':'Dead-eye',56,88,15,'#2f5a94','left');const[n,fr]=deVals(RUN.deadeye);
 rr(g,56,100,150,11,5.5);g.fillStyle='#c9d6ea';g.fill();if(fr>0){g.save();rr(g,56,100,150,11,5.5);g.clip();g.fillStyle='#3f72c0';g.fillRect(56,100,150*fr,11);g.restore()}rr(g,214,84,48,26,13);g.fillStyle=n>0?'#3f72c0':'#9fb8dc';g.fill();txt(g,'×'+Math.max(0,n),238,98,16,'#ffffff')}
 if(trial){const tl=Math.max(0,Math.ceil(R.mode==='count'?60:R.time)),low=tl<=10&&R.mode==='trial';panel(g,594,10,128,50,low?'#d6332a':'#7a4b22');txt(g,`${Math.floor(tl/60)}:${String(tl%60).padStart(2,'0')}`,658,36,low&&(G.t*2%2<1)?30:28,low?'#d6332a':'#4a2c14')}
 panel(g,732,10,162,50);txt(g,money(Math.max(0,G.score)),813,30,G.score>=10000?15:17,'#4a2c14');sans(g,(G.W&&G.W.slots.length>1?`Best · ${wComboName(wCombo())}: `:'Best trial: ')+money(rangeBestNow()),813,49,G.W&&G.W.slots.length>1?10:11,'#7a5a3a','center',700);
 drawComboBadge(g,813,82);// range buttons sit in the free strip along the top, clear of the bow gauge, the timer and the combo badge
 if(!R.chico)[[RBTN.les,'Lessons'],[RBTN.exit,'Exit']].forEach(([x,l])=>{const y=RBTN.y,hov=!TOUCH&&mx>=x&&mx<=x+RBTN.w&&my>=y&&my<=y+RBTN.h;rr(g,x,y,RBTN.w,RBTN.h,16);g.fillStyle=hov?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();txt(g,l,x+RBTN.w/2,y+RBTN.h/2,15,'#4a2c14')});
 if(R.lesson>=0&&!R.cans.some(c=>c.state==='air')){const ls=RLESSONS[R.lesson];rr(g,180,126,600,66,18);g.fillStyle='rgba(255,248,236,0.96)';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();txt(g,`Lesson ${R.lesson+1-(!deadEyeOn()&&R.lesson>4?1:0)} of ${RLESSONS.length-(deadEyeOn()?0:1)}`,200,144,13,'#9a1f18','left');sans(g,TOUCH?ls.t:ls.d,480,168,15,'#4a2c14','center',700);
  rr(g,676,134,96,22,11);g.fillStyle='#e7dcc8';g.fill();sans(g,'Skip lessons',724,145,11,'#4a2c14','center',700)}
 if(typeof wHUD==='function'&&wHUD(g)){}else if(TOUCH&&!isPortrait())drawTouchGuns(g);else{panel(g,10,434,252,96);panel(g,698,434,252,96);drawCyl(g,58,482,G.L,'A',!!keys.KeyA,-1);drawCyl(g,902,482,G.R,'D',!!keys.KeyD,1)}
 if(G.coverT>0.6)outlined(g,T('In cover · press W to pop out'),480,410,17,'#fff8ec');
 if(G.hintT>0&&R.lesson<0){g.globalAlpha=Math.min(1,G.hintT);const y=150;rr(g,180,y-16,600,32,16);g.fillStyle='rgba(58,36,20,0.82)';g.fill();sans(g,G.hint,480,y,14,'#fff8ec','center',600);g.globalAlpha=1}
 if(R.mode==='count'){const n=Math.ceil(R.cd);outlined(g,String(n),480,250,110,'#f6e7c8');outlined(g,'Get ready!',480,170,30,'#f2c94c')}
 if(R.over){const o=R.over;g.fillStyle='rgba(30,18,10,0.55)';g.fillRect(0,0,W,H);rr(g,270,130,420,270,24);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
  txt(g,o.why,480,172,30,'#9a1f18');txt(g,money(o.score),480,232,52,'#4a2c14');sans(g,`Accuracy ${o.acc}%`,480,276,15,'#7a5a3a','center',700);
  if(o.nb){g.save();g.translate(480,316);g.rotate(-0.06);rr(g,-110,-20,220,40,10);g.fillStyle='#f2c94c';g.fill();txt(g,'New best!',0,1,24,'#4a2c14');g.restore()}else sans(g,`Best trial with ${wComboName(wCombo())}: ${fmt(R.best)}`,480,316,15,'#7a5a3a','center',700);
  if(o.t>0.8)sans(g,TOUCH?'Tap to keep practicing':'Click to keep practicing',480,370,14,'#7a4b22','center',700)}
 if(muted)sans(g,'Muted (M)',942,110,12,'#fff8ec','right');if(TOUCH)drawTouchHUD(g);else drawPauseBtn(g)}

/** A can's hit box (bigger while flying, scaled by the can-size tuning). */
function canBox(c){const r=c.state==='air'?{x:c.x-42,y:c.y-66,w:84,h:96}:{x:c.x-16,y:c.y-38,w:32,h:40},k=tune('can');if(k===1)return r;const cx=r.x+r.w/2,cy=r.y+r.h/2;return{x:cx-r.w*k/2,y:cy-r.h*k/2,w:r.w*k,h:r.h*k}}

/** Two fresh cans, one on each post. */
function newCans(){return[RPOST,RPOST2].map(P=>({state:'post',x:P.x,y:P.top,vx:0,vy:0,r:0,t:0,post:P}))}


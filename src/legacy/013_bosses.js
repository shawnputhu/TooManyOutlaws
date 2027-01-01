/* ---------- bosses ---------- */
/**
 * THE BOSS PARTS shared by every boss. bossBase(i): a new boss for stage i with the usual starting values: name and
 * bounty from the boss table (BOSSDEF), 10 health, position and size, bullet holes, phase (state) and its timer (st),
 * helpers (minions), which depth layer he's drawn on, and inv = seconds of invincibility after a hit.
 */
function bossBase(i){const d=BOSSDEF[i];return{inv:0,i,name:d.name,bounty:d.bounty,hp:10,max:10,x:480,footY:470,s:6,holes:[],flip:false,t:0,state:'',st:0,minions:[],layer:'mid',dy:0}}
/** A pure white copy of a sprite (made once and kept on the sprite), for the white flash when a boss is hit. */
function whiteOf(spr){if(!spr._w){const c=document.createElement('canvas');c.width=spr.width;c.height=spr.height;const g=c.getContext('2d');g.drawImage(spr,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height);spr._w=c}return spr._w}
/** True on the "flash" frames while the boss is invincible after a hit (5 flashes a second). */
function bossFlash(b){return b.inv>0&&Math.floor(b.inv*10)%2===0}
/** The boss's hit box: 12 game pixels wide and 18 tall at his size. */
function bossRect(b){return{x:b.x-6*b.s,y:b.footY-18*b.s+b.dy,w:12*b.s,h:18*b.s}}
/** Draws a boss: his sprite (white while flashing), mirrored if he faces left, cut to a clip area if given, with his bullet holes. */
function drawBoss__core(g,b,spr,o){o=o||{};const s=b.s,sy=o.sy||1,x0=b.x-8*s,y0=b.footY+b.dy-20*s*sy;/* o.sy: stretch (or squash) him taller, standing on the same spot */g.save();if(o.clip){g.beginPath();g.rect(o.clip.x,o.clip.y,o.clip.w,o.clip.h);g.clip()}if(o.alpha!=null)g.globalAlpha=o.alpha;if(b.flip){g.translate(b.x*2,0);g.scale(-1,1)}g.drawImage(bossFlash(b)?whiteOf(spr||SP.boss[b.i]):(spr||SP.boss[b.i]),x0,y0,16*s,20*s*sy);g.restore()}
/** Draws the boss's shot timer ring above his head (and remembers how full it was, for bossJolt). */
function bossRing(g,b,frac,num,x,y,grey){if(!grey){b._rT=G.t;b._rF=frac}ring(g,x!=null?x:b.x,y!=null?y:b.footY-18*b.s+b.dy-18,13,frac,num,grey)}
/** Big outlined text across the screen (e.g. "DRAW!"). */
function bigText(g,s,col,y,size){g.save();g.font=`${size||64}px ${RYE}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#3a2414';g.lineJoin='round';g.strokeText(s,480,y||200);g.fillStyle=col;g.fillText(s,480,y||200);g.restore()}
// a hit jolts the boss: his red ring gets 1 more second (never past a full ring)
/** A hit jolts the boss: his shot timer (or his revenge meter) gets 1 second back, never past full. Only if the ring was shown in the last 0.25 s. */
function bossJolt(b){if(b._rT==null||G.t-b._rT>0.25||!(b._rF>0))return;const add=1;if(b.revMax&&b.revenge>0&&Math.abs(b.revenge/b.revMax-b._rF)<0.05)b.revenge=Math.min(b.revMax,b.revenge+add);else if(b.st>0){const D=b.st/b._rF;b.st=Math.min(D,b.st+add)}}
/**
 * Damages a boss: no effect while invincible ("Invincible!"); otherwise 2 s of invincibility, health down, his timer
 * jolted, a bullet hole, a hit sound and "-1", and either he's beaten (bossDefeated) or he grunts.
 */
function bossDamage(b,dmg,x,y){if(b.hp<=0)return false;if(b.inv>0){SFX.ping();pop('Invincible!',x||b.x,(y||b.footY-100)-20,'#fff8ec',16);return false}b.inv=2;b.hp=Math.max(0,b.hp-dmg);bossJolt(b);if(x!=null&&b.holes.length<16){const u=(x-b.x)/b.s*(b.flip?-1:1),v=(y-(b.footY-18*b.s+b.dy))/b.s;b.holes.push({u,v})}SFX.hit();pop('-'+dmg,x||b.x,(y||b.footY-100)-20,'#ffffff',22);if(b.hp<=0)bossDefeated(b);else bossGrunt(b.i);return true}
/**
 * The boss is beaten: dust and dodging end, you're popped out of cover, his scream (most bosses), the music fades, the
 * stage is done, his bounty is paid ("Bounty collected!"), and his gang runs off or falls.
 */
function bossDefeated(b){G.dustT=0;G.dustDur=0;G.dust0=-9;G.dodge=0;G.coverTarget=0;if(b.i!==7&&b.i!==3)bossScream(b.i);musicStop(3);G.phase='done';G.score+=b.bounty;G.forceOut=false;G.coverTarget=0;pop('Bounty collected!  +$'+fmt(b.bounty),480,215,'#f2c94c',30);SFX.coin();for(const e of G.enemies){if(e.state!=='dying'){if(b.i===8&&e.kind==='ground'&&e.state==='active'){e.state='flee';e.dir=e.x<480?-1:1;e.patrol=true}else{e.state='dying';e.t=0}}}G.proj.length=0;if(G.smokes)G.smokes.forEach(sm=>{sm.life=Math.min(sm.life,sm.t+0.5)});b.dead=true;b.dt=0;b.inv=0;b.dieDur=3.8;DEATHS[b.i](b);G.doneT=b.dieDur;if(b.dieDraw)b.draw=b.dieDraw;b.front=b.dieFront||(()=>{})}
/** The boss fires (dmg hearts): the shot and muzzle flash, then you're hit if exposed (or force = no matter what), otherwise a ricochet. */
function bossShoot(b,dmg,force){SFX.eshot();G.fx.push({k:'flash',x:b.x+(b.flip?-7:7)*b.s,y:b.footY-8*b.s+b.dy,t:0});if(force||playerExposed())hurt(dmg,'boss');else ricochet()}
/** True once all the boss's helpers are down. */
function minionsGone(b){return b.minions.every(m=>m.dead||m.state==='dying')}
/** lerp: the point a fraction f of the way from a to b (f = 0.5 → halfway). */
function lerp(a,b,f){return a+(b-a)*f}
/**
 * Makes a thrown thing (bottle, dynamite, card, crate...): it gets a clock (t), a kind (for per-kind tuning), and an
 * adjustable arc. Returns the object for the caller to add to the stage's flying things (G.proj).
 */
function makeProj(o){o.t=0;o.kind=o.kind||'other';const P=o.pos;
 // tuning: per-projectile arc height (scales how far it bends away from a straight line)
 if(P&&o.dur)o.pos=function(){const k=tune('pa_'+this.kind);if(k===1||k==null)return P.call(this);const t=this.t;this.t=0;const a=P.call(this);this.t=this.dur;const b=P.call(this);this.t=t;const c=P.call(this),f=clamp(t/this.dur,0,1),lx=a.x+(b.x-a.x)*f,ly=a.y+(b.y-a.y)*f;return Object.assign({},c,{x:lx+(c.x-lx)*k,y:ly+(c.y-ly)*k})};
 return o}

/** Mad Dog's voice lines, made with the game's voice synthesizer: "Draw!" and "Too late!". */
function mdDrawVoice(){let at=0;[['u',0.1,[0.9,1]],['o',0.6,[1,1.1,0.7]]].forEach(([v,d,c])=>{setTimeout(()=>voice({f0:64,fm:0.9,dur:d,curve:c,v,vol:0.42,rasp:0.45}),at*1000);at+=d})}
// Mad Dog's "Too late!" taunt in his gibberish voice
function mdTooLate(){let at=0;for(const[v,d,c]of[['o',0.2,[0.9,0.85]],['e',0.5,[0.95,1,0.7]]]){setTimeout(()=>voice({f0:54,fm:0.9,dur:d,curve:c,v,vol:0.42,rasp:0.65}),at*1000);at+=d+0.02}} // hub option 4: low growl
// knee slide pose: the boss's top half lowered two rows, with kneeling legs
/** Draws a boss kneeling (beaten, or on one knee mid-fight). */
function drawKneel(g,b,spr){const s=b.s,x=b.x,fy=b.footY+b.dy;g.save();if(b.flip){g.translate(x*2,0);g.scale(-1,1)}g.imageSmoothingEnabled=false;g.drawImage(bossFlash(b)?whiteOf(spr):spr,0,0,16,14,x-8*s,fy-16*s,16*s,14*s);
 const o=BOSSDEF[b.i].o,P=(a,c,w,h,col)=>{g.fillStyle=col;g.fillRect(x+(a-6)*s,fy+c*s,w*s,h*s)};P(3,-2,3,2,o.pants);P(6,-2,3,1,o.pants);P(6,-1,2,1,o.pants);P(2,0,3,1,o.boots);P(8,-1,3,1,o.boots);g.restore()}
/**
 * BOSS 1 — MAD DOG McCRAE on Main Street (12 health): a COVER BATTLE (rev. 2 from the Review Hub, approved Jan 1;
 * it replaces the old quick-draw duel). As the first boss he teaches the game's most basic rule: wait for the
 * right moment to pop out and shoot.
 *   1. Big crates come flying in from off screen and thud down into a low wall in the street.
 *   2. Mad Dog sprints in and slides into the gap behind them: you SEE him take cover.
 *   3. He peeks: quick feints (up and straight back down, too quick to hit) bait your first shots; then he really
 *      comes up, his red ring runs, and he fires when it closes. That's your window: shoot him while he's up.
 *   4. At 8 health he stays down and calls his gang; clear them and more crates fly in further along the street,
 *      he dashes over to the new pile, and it starts again.
 * Nobody shoots while the crates are landing or he's running, so you can watch.
 */
/** MD_COVER: every number for the fight in one place (seconds unless said). */
const MD_COVER={hp:12,gangAt:8,
 crate:50,              // one crate's size on screen (px); a pile is three in a row
 pile1:420,pile2:690,   // where the middle crate of his first and second piles lands (x): clear of the street's barrels
 foot:400,              // the ground line where the crates (and he) stand: up the street, above your gun hands
 fly:0.6,flyGap:0.35,   // each crate's flight time, and the gap between throws
 runSpeed:420,slide:0.45,// his sprint (px/s), and the slide into cover
 peekGap:[0.9,1.7],     // hidden this long between peeks
 feint:0.32,feintGap:[0.35,0.7],feintOdds:0.75,   // a feint's length, the pause after one, and how often he feints first
 rise:0.22,ring:2.1,duck:0.18};                   // rising for real, his red ring while he's up, ducking back down
function bMadDog(){const b=bossBase(0),M=MD_COVER;Object.assign(b,{hp:M.hp,max:M.hp,x:-80,s:5,state:'build',fr:0,frT:0,peeks:0,wait:0,ring:M.ring,gangDone:false});G.forceOut=false;
 /** pileAt: a new crate pile: three crates, each with where it flies from (off screen right) and where it lands. */
 const pileAt=x=>({x,top:M.foot-M.crate,crates:[-1,0,1].map((k,i)=>({tx:x+k*M.crate-M.crate/2,ty:M.foot-M.crate,x0:1010+i*30,y0:120+i*20,t:-i*M.flyGap,landed:false,squash:0}))});
 b.pile=pileAt(M.pile1);hint('Something\'s coming from the right…');
 /** how far he sinks when he's down behind the pile: all of him below its top edge */
 const hideDy=()=>20*b.s-(M.foot-b.pile.top)+6;
 const R2=a=>rand(a[0],a[1]);
 b.footY=M.foot;
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;b.st+=dt;b.pile.crates.forEach(c=>{if(c.squash>0)c.squash=Math.max(0,c.squash-dt*5)})},
  phases:{
   // 1. the crates arc in from off screen, spinning, one after another; each lands with a thud, a squash and dust
   build:dt=>{if(b.oldPile)b.dy=20*b.s-(M.foot-b.oldPile.top)+6;let all=true;b.pile.crates.forEach(c=>{c.t+=dt;if(c.t<0){all=false;return}if(c.landed)return;const k=Math.min(1,c.t/M.fly);
     c.cx=c.x0+(c.tx-c.x0)*k;c.cy=c.y0+(c.ty-c.y0)*k-Math.sin(k*Math.PI)*140;c.rot=(1-k)*4;
     if(k>=1){c.landed=true;c.cx=c.tx;c.cy=c.ty;c.rot=0;c.squash=1;G.shake=Math.max(G.shake||0,3);noise(0.12,180,0.14);tone(70,0.12,'sine',0.1,40);G.fx.push({k:'dust',x:c.tx+M.crate/2,y:M.foot-4,t:0})}else all=false});
    if(all){b.state='run';b.st=0;b.slideT=0;if(b.x<0||b.x>960)b.x=b.gangDone?1020:-80;b.dy=0;b.oldRun=!!b.oldPile;pop(b.gangDone?'He\'s found new cover!':'That\'s Mad Dog McCrae!',480,260,'#d6332a',26)}},
   // 2. he sprints in, then slides the last stretch into the gap behind the crates (kicking up dust)
   run:dt=>{const d=b.pile.x-b.x,dir=Math.sign(d)||1;b.flip=dir<0;
    if(Math.abs(d)>110){b.x+=dir*M.runSpeed*dt;b.frT+=dt;if(b.frT>0.1){b.frT=0;b.fr^=1}}
    else{b.slideT+=dt;b.x+=dir*Math.max(60,330*(1-b.slideT/M.slide))*dt;if(Math.random()<0.7)G.fx.push({k:'dust',x:b.x-dir*20,y:M.foot-4,t:0});
     if(b.slideT>=M.slide||Math.abs(d)<4){b.x=b.pile.x;b.flip=false;b.dy=hideDy();b.state='hidden';b.wait=0.9;b.peeks=1;hint('Ignore his quick peeks. Shoot when he really comes up!')}}},
   // 3. behind cover: hidden → (feints) → rise → up (his ring runs; you can hit him) → he fires → duck → hidden
   hidden:dt=>{b.dy=hideDy();b.wait-=dt;if(b.wait<=0){if(b.peeks>0){b.state='feint';b.st=0;b.peeks--}else{b.state='rise';b.st=0;b.ring=M.ring*rand(0.85,1.15)}}},
   feint:dt=>{const H=hideDy(),k=Math.min(1,b.st/M.feint);b.dy=H*(1-Math.sin(k*Math.PI)*0.85);if(b.st>=M.feint){b.state='hidden';b.wait=R2(M.feintGap)}},
   rise:dt=>{const H=hideDy();b.dy=H*(1-Math.min(1,b.st/M.rise));if(b.st>=M.rise){b.state='up';b.st=0;b.dy=0}},
   up:dt=>{b.dy=0;if(b.st>=b.ring){bossShoot(b,1);if(playerExposed())mdTooLate();b.state='duck';b.st=0}},
   duck:dt=>{b.dy=hideDy()*Math.min(1,b.st/M.duck);if(b.st>=M.duck){b.state='hidden';b.wait=R2(M.peekGap);b.peeks=Math.random()<M.feintOdds?1+(Math.random()<0.35?1:0):0}},
   // 4. his gang: he stays down; when they're all down, a new pile flies in further along and he runs to it
   gang:dt=>{b.dy=hideDy();if(minionsGone(b)){b.oldPile=b.pile;b.pile=pileAt(M.pile2);b.state='build';b.st=0;hint('More crates incoming!')}}}});   // the first pile stays in the street; he waits behind it while the new one lands
 /** drawCrate: one crate, rotating while it flies, squashed for a moment when it lands. */
 const drawCrate=(g,c)=>{if(c.t<0)return;const S=M.crate,sq=c.squash||0,w=S*(1+0.12*sq),h=S*(1-0.12*sq);g.save();g.translate((c.cx??c.x0)+S/2,(c.cy??c.y0)+S);g.rotate(c.rot||0);g.imageSmoothingEnabled=false;g.drawImage(SP.p.crate,-w/2,-h,w,h);g.restore()};
 b.draw=g=>{const behind=['hidden','feint','rise','up','duck','gang'].includes(b.state),waiting=b.state==='build'&&b.oldPile;
  if(b.oldPile)b.oldPile.crates.forEach(c=>drawCrate(g,c));                      // his first pile, left standing in the street
  if(waiting){drawBoss(g,b,SP.boss[0],{clip:{x:0,y:0,w:960,h:b.oldPile.top+2}})}   // crouched behind it while the new crates land
  else if(b.state!=='build'&&b.x>-60&&b.x<1020){
   if(b.state==='run'&&b.slideT>0){drawKneel(g,b,SP.bossAim[0])}   // leaning back into the slide
   else{const aim=b.state==='up'&&b.ring-b.st<0.8,spr=b.state==='run'?SP.bossWalk[b.fr]:aim?SP.bossAim[0]:SP.boss[0];
    // rising up for real: a little stretch (squash and stretch); clipped at the crates' top so he's really behind them
    const st=b.state==='rise'?0.06*Math.sin(Math.min(1,b.st/M.rise)*Math.PI):0;
    drawBoss(g,b,spr,behind?{clip:{x:0,y:0,w:960,h:b.pile.top+2},sy:1+st}:{})}}
  b.pile.crates.forEach(c=>drawCrate(g,c))};
 b.front=g=>{if(b.state==='up'){const left=b.ring-b.st;bossRing(g,b,left/b.ring,Math.ceil(left),b.x,b.pile.top-20*b.s+M.foot-b.pile.top-20)}};
 b.hit=(x,y,dmg)=>{const P=b.pile,onPile=x>P.x-M.crate*1.5&&x<P.x+M.crate*1.5&&y>P.top&&y<M.foot;
  // his quick peeks can't be hit: that's the lesson (wait for him to come up for real)
  if(b.state==='feint'&&Math.abs(x-b.x)<12*b.s&&y<P.top+20){pop('Missed! He ducked',b.x,P.top-40,'#fff8ec',18);G.fx.push({k:'spark',x,y:P.top+8,t:0});return true}
  if((b.state==='up'||b.state==='rise')&&y<P.top&&inR(x,y,bossRect(b))){bossDamage(b,dmg,x,y);
   if(b.hp>0){if(b.hp<=M.gangAt&&!b.gangDone){b.gangDone=true;b.state='gang';b.minions=spawnMinions(['green','blue'],['ground','pop','window','door']);pop('Get him, boys!',480,260,'#d6332a',26);hint('His gang! Clear them out.')}
    else{b.state='duck';b.st=0}}return true}
  if(onPile&&P.crates.every(c=>c.landed)){G.fx.push({k:'spark',x,y,t:0});tone(900,0.05,'square',0.03,500);return true}   // a bullet thunks into his crates
  return false};
 return b}

/**
 * BOSS 3 — SILAS CROW in the church bell tower (10 health). He rings the bell to call in more outlaws: shoot the bell
 * rope to stop him (or shoot him any time). Sends crows.
 */
function bSilas(){const b=bossBase(2);Object.assign(b,{hp:10,max:10,x:480,footY:122+18*2.6,s:2.6,state:'idle',st:3.2,layer:'back',ropeCut:0,crowT:9,crowRe:0});for(let k=0;k<4;k++)spawnPatrolCrow(true);hint('Shoot him any time. Shoot the rope to stop him ringing in more outlaws!');
 const clip={x:466,y:121,w:28,h:34},rope={x:483,y:158,w:14,h:96};
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;if(b.ropeCut>0)b.ropeCut-=dt;b.crowT-=dt;if(b.crowT<=0){b.crowT=rand(10,13);spawnFlock()}if(G.crows.filter(c=>c.patrol&&c.state==='fly').length<4){b.crowRe=(b.crowRe||0)-dt;if(b.crowRe<=0){b.crowRe=1.6;spawnPatrolCrow()}}},
  phases:{idle:dt=>{{b.st-=dt;if(b.st<=0){bossShoot(b,1);if(b.ropeCut<=0){b.state='wind';b.st=2.0}else b.st=2.4}}},
  wind:dt=>{{b.st-=dt;if(b.st<=0){SFX.bell();G.shake=6;pop('DONG!',480,110,'#f2c94c',30);const n=b.hp>5?2:3;b.minions=b.minions.concat(spawnMinions(['green','blue','red'].slice(0,n),['pop','ground','window'],sp=>!(sp.b==='church'&&sp.footY<200)));b.state='idle';b.st=3.2}}}}});
 b.draw=g=>{drawBoss(g,b,b.state==='wind'?SP.bossAim[2]:SP.boss[2],{clip});if(b.ropeCut<=0){g.strokeStyle='#c9a46a';g.lineWidth=4;g.beginPath();const sw=b.state==='wind'?Math.sin(b.t*14)*5:0;g.moveTo(490,156);g.quadraticCurveTo(490+sw,200,490+sw*1.5,250);g.stroke();g.fillStyle='#8a5a2b';g.fillRect(485+sw*1.5,248,10,8)}};
 b.front=g=>{if(b.state==='idle')bossRing(g,b,b.st/3.2,Math.ceil(b.st),480,104);if(b.state==='wind'){g.save();g.font=`18px ${RYE}`;g.textAlign='center';g.lineWidth=5;g.strokeStyle='#3a2414';g.strokeText('Ringing!',480,100);g.fillStyle='#f2c94c';g.fillText('Ringing!',480,100);g.restore()}};
 b.hit=(x,y,dmg)=>{if(b.ropeCut<=0&&inR(x,y,rope)){b.ropeCut=4.5;stat('ropeCut');pop('Rope cut!',490,240,'#f2c94c',22);SFX.ping();if(b.state==='wind'){b.state='idle';b.st=3}return true}
  const r=bossRect(b),rc={x:Math.max(r.x,clip.x),y:Math.max(r.y,clip.y),w:0,h:0};rc.w=Math.min(r.x+r.w,clip.x+clip.w)-rc.x;rc.h=Math.min(r.y+r.h,clip.y+clip.h)-rc.y;
  if(inR(x,y,rc)){bossDamage(b,dmg,x,y);return true}return false};
 return b}

// a shot crate bursts into planks, splinters and dust
/** A crate smashes at (x, y): flying planks and splinters, a puff of dust, and a crunch. */
function crateBreak(x,y,sz){const bits=[];for(let i=0;i<7;i++){const a=i/7*Math.PI*2+rand(-0.3,0.3),v=rand(160,320)*(sz/80);bits.push({vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,r:rand(0,3),vr:rand(-10,10),w:sz*rand(0.35,0.6),h:sz*0.13,c:pick(['#b8854a','#9a6a35','#c99a5a'])})}
 for(let i=0;i<10;i++)bits.push({vx:rand(-260,260),vy:rand(-360,-60),r:rand(0,3),vr:rand(-16,16),w:sz*0.08,h:sz*0.03,c:'#e0c080'});
 G.fx.push({k:'crate',x,y,sz,t:0,bits});G.fx.push({k:'puff',x,y,t:0,big:1});noise(0.18,2400,0.25);tone(140,0.12,'square',0.08,70)}
/**
 * BOSS 6 — THE CONDUCTOR on the train chase (14 health). Shoots his shotgun from the train (kick up dust to hide from
 * it) and throws crates (press S to dodge). Blows the train whistle.
 */
function bConductor(){const b=bossBase(5);Object.assign(b,{hp:14,max:14,layer:'back',state:'aim',st:5,crateT:2.4,whT:7});hint('Tap W to kick up dust and hide from his shotgun. Press S to dodge crates!');
 b.tx=282;b.goal=282;b.pause=0.5;const roofY=(T,tx)=>tx<250?T.base-38*T.ts+3*T.ts:tx<272?T.base-42*T.ts+8*T.ts:T.base-42*T.ts+16*T.ts;const place=()=>{const T=trainGeo();b.s=T.ts*1.15;b.x=T.sx(b.tx);let hop=0;for(const bd of [250,272]){const d=Math.abs(b.tx-bd);if(d<9)hop=Math.max(hop,Math.cos(d/9*Math.PI/2)*9*T.ts)}b.footY=roofY(T,b.tx)-hop};
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;},attacks:[
  ['walk',dt=>{if(b.pause>0)b.pause-=dt;else{const d=b.goal-b.tx;b.tx+=Math.sign(d)*Math.min(Math.abs(d),35*dt);b.flip=d<0;if(Math.abs(d)<0.5){b.pause=rand(0.4,1.4);b.goal=rand(185,312)}}place();}],
  ['shotgun',dt=>{if(!dustHold())b.st-=dt;if(b.st<=0){SFX.eshot();G.fx.push({k:'flash',x:b.x+8*b.s,y:b.footY-8*b.s,t:0});if(playerExposed()){hurt(1,'shotgun');pop('Shotgun blast!',480,300,'#d6332a',26)}else if(G.dodge>0){pop('Dodged!',480,360,'#f2c94c',24)}else pop('Out of range',480,320,'#fff8ec',18);b.st=5}}],
  ['crates',dt=>{b.crateT-=dt;if(b.crateT<=0){b.crateT=rand(1.4,1.7);for(let q=0;q<1;q++){const x0=b.x,y0=b.footY-10*b.s,tx=pick([300,480,660])+rand(-50,50),dl=0;G.proj.push(makeProj({kind:'crate',dur:1.5,d:dl,update(dt){if(this.d>0){this.d-=dt;return true}this.t+=dt;if(G.dodge>0&&this.t>this.dur-0.7)this.dodged=true;if(this.t>=this.dur){if(this.dodged||G.dodge>0){pop('Dodged!',480,360,'#f2c94c',24)}else if(G.chase.gap<0.6){hurt(1,'crate');pop('Crate hit you!',480,320,'#d6332a',24)}return false}return true},pos(){const f=this.t/this.dur;return{x:lerp(x0,tx,f),y:lerp(y0,430,f)-Math.sin(f*Math.PI)*90,sz:20+f*100}},hit(x,y){if(this.d>0)return false;const p=this.pos();if(Math.abs(x-p.x)<p.sz/2+4&&Math.abs(y-p.y)<p.sz/2+4){crateBreak(p.x,p.y,p.sz);pop('Smashed!',p.x,p.y-p.sz*0.6,'#f2c94c',20);return'kill'}return false},draw(g){if(this.d>0)return;const p=this.pos();g.drawImage(SP.p.crate,p.x-p.sz/2,p.y-p.sz/2,p.sz,p.sz)}}))}}}]]});
 b.draw=g=>{place();drawBoss(g,b,b.st<0.8?SP.bossAim[5]:SP.boss[5]);g.fillStyle='rgba(230,230,230,0.8)';for(let i=0;i<4;i++){const T=trainGeo();const x=T.sx(3*84+58)-i*30-(b.t*80%30),y=T.base-48*T.ts-i*18;g.beginPath();g.arc(x,y,10+i*5,0,7);g.fill()}};
 b.front=g=>bossRing(g,b,b.st/5,Math.ceil(b.st),null,null,dustHold());
 b.hit=(x,y,dmg)=>{place();if(!inR(x,y,bossRect(b)))return false;if(G.chase.gap<0.6)bossDamage(b,dmg,x,y);else pop('Too far! Ride closer (W)',480,240,'#fff8ec',20);return true};
 place();return b}

/** The nine boss builders, in stage order (the older list; BOSS_REGISTRY in src/game/050_bosses.js has replaced it). */
const BOSSES=[bMadDog,bLou,bSilas,bDunn,bHoss,bConductor,bLily,bLarry,bDan];


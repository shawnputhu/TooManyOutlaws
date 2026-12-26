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
function drawBoss__core(g,b,spr,o){o=o||{};const s=b.s,x0=b.x-8*s,y0=b.footY-20*s+b.dy;g.save();if(o.clip){g.beginPath();g.rect(o.clip.x,o.clip.y,o.clip.w,o.clip.h);g.clip()}if(o.alpha!=null)g.globalAlpha=o.alpha;if(b.flip){g.translate(b.x*2,0);g.scale(-1,1)}g.drawImage(bossFlash(b)?whiteOf(spr||SP.boss[b.i]):(spr||SP.boss[b.i]),x0,y0,16*s,20*s);g.restore()}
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
 * BOSS 1 — MAD DOG McCRAE on Main Street (12 health). He walks in and calls a duel: you're forced out of cover, and you fire
 * both guns on "DRAW!". He ducks behind the wagon to send in his gang, then comes back for another duel.
 */
function bMadDog(){const b=bossBase(0);Object.assign(b,{hp:12,max:12,x:-60,s:6,state:'enter',tx:480,fr:0,frT:0});G.forceOut=true;hint('He wants a duel! Fire both guns (A+D) on DRAW!');
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;},
  phases:{enter:dt=>{{const d=b.tx-b.x;b.flip=d<0;b.x+=Math.sign(d)*Math.min(Math.abs(d),240*dt);b.frT+=dt;if(b.frT>.15){b.frT=0;b.fr^=1}if(Math.abs(d)<2){b.state='ready';b.st=rand(1.4,2.8);b.flip=false;G.forceOut=true}}},
  ready:dt=>{{b.st-=dt;if(b.st<=0){b.state='draw';b.st=0.95;SFX.draw();mdDrawVoice();bubble('DRAW!',b.x,b.footY-20*b.s-26,1.2)}}},
  slide:dt=>{{b.st-=dt;const f=1-Math.max(0,b.st)/0.7,e=1-Math.pow(1-f,2);b.x=b.sx+b.sd*e*240;b.flip=b.sd<0;if(Math.random()<0.6)G.fx.push({k:'dust',x:b.x-b.sd*20,y:b.footY-4,t:0});if(b.st<=0){b.state='getup';b.st=0.35}}},
  getup:dt=>{{b.st-=dt;if(b.st<=0){b.state='enter';b.tx=480}}},
  draw:dt=>{{b.st-=dt;if(b.st<=0){bossShoot(b,1,true);pop('Too slow!',480,300,'#d6332a',28);mdTooLate();b.state='ready';b.st=rand(1.5,2.6)}}},
  retreat:dt=>{{const d=164-b.x;b.flip=d<0;b.x+=Math.sign(d)*Math.min(Math.abs(d),300*dt);b.frT+=dt;if(b.frT>.12){b.frT=0;b.fr^=1}if(Math.abs(d)<2){b.state='hiding';G.forceOut=false;b.minions=spawnMinions(['green','blue'],['ground','pop','window','door']);hint('He ducked behind the wagon. Clear out his gang!')}}},
  hiding:dt=>{{if(minionsGone(b)){b.state='enter';b.tx=480;G.forceOut=true;hint('He is back! Wait for DRAW!')}}}}});
 b.draw=g=>{if(b.state==='hiding')return;if(b.state==='slide'){drawKneel(g,b,SP.bossAim[0]);return}const walk=b.state==='enter'||b.state==='retreat';drawBoss(g,b,walk?SP.bossWalk[b.fr]:(b.state==='draw'?SP.bossAim[0]:SP.boss[0]))};
 b.front=g=>{if(b.state==='ready')bigText(g,'Ready...','#fff8ec',180,54);if(b.state==='draw')bigText(g,'DRAW!','#f2c94c',180,84)};
 b.hit=(x,y,dmg,both)=>{if(b.state==='hiding'||!inR(x,y,bossRect(b)))return false;
  if(b.state==='draw'){bossDamage(b,both?Math.max(4,dmg+2):dmg+1,x,y);pop(both?'Quick draw!':'Fire both guns!',b.x,b.footY-140,'#f2c94c',24);if(b.hp>0)b.state='retreat';return true}
  if(b.state==='ready'){pop('Too early!',480,300,'#d6332a',28);b.state='slide';b.st=0.7;b.sx=b.x;b.sd=b.x>480?-1:b.x<480?1:pick([-1,1]);SFX.scrape&&SFX.scrape();return true}
  pop('Wait for the draw!',b.x,b.footY-140,'#fff8ec',18);return true};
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


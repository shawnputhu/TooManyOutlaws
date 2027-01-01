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
 * BOSS 1 — MAD DOG McCRAE on Main Street (12 health): THE CRATE WALL (rev. 3 from the Review Hub, approved Jan 1;
 * it replaced the old quick-draw duel). As the first boss he teaches the game's most basic rule: wait for the right
 * moment to pop out and shoot.
 *   1. Eight big crates fly in from off screen, one after another, and thud down into a wall across the street.
 *   2. He sprints in and slides in behind it: you SEE him take cover (his feet never show under the crates).
 *   3. He pops up behind any of the 6 middle crates (never the two at the ends). Between peeks he often moves: only
 *      his hat crown shows above the crates as he shuffles along. He's never down longer than 2.5 s before he comes
 *      up (your note). Quick feints (too quick to hit) bait your first shots; then he really comes up, his red ring
 *      runs, and he fires when it closes. That's your window.
 *   4. Every fifth of his health gone: 2 of his gang join in the background (1 on Pilgrim). You don't have to clear
 *      them to win. At half health: 2 of his men start popping up from behind the wall too.
 *   The crates are solid: bullets thunk into them.
 */
/** MD_COVER: every number for the fight in one place (seconds unless said). */
const MD_COVER={hp:12,
 crate:50,foot:400,wallN:8,spots:[1,2,3,4,5,6],   // crate size, ground line (up the street, above your gun hands), crates in the wall, his spots
 fly:0.6,flyGap:0.22,runSpeed:420,slide:0.45,      // each crate's flight and the gap between throws; his sprint and slide
 move:240,maxDown:2.5,                              // his shuffle speed behind the wall (px/s); the longest he stays down before coming up
 peekGap:[0.9,1.7],feint:0.32,feintGap:[0.35,0.7],feintOdds:0.75,rise:0.22,ring:2.1,duck:0.18,
 crateMen:2,crateAt:6,crateGap:[1.2,2.6],crateRing:[3.0,3.8],   // his men behind the wall from half health
 bgPer:()=>isCasual()?1:2};                         // background men per fifth of his health lost (Pilgrim 1, Gunslinger 2)
function bMadDog(){const b=bossBase(0),M=MD_COVER;Object.assign(b,{hp:M.hp,max:M.hp,x:-80,s:5,state:'build',fr:0,frT:0,peeks:0,wait:0,down:0,ring:M.ring,spot:3,tx:0,fifths:0,cm:[]});G.forceOut=false;
 const CR=M.crate,FOOT=M.foot,W0=480-M.wallN*CR/2,TOP=FOOT-CR,spotX=i=>W0+CR*(i+0.5);
 b.footY=FOOT;b.wall=[...Array(M.wallN)].map((_,i)=>({tx:W0+i*CR,ty:TOP,x0:1010+(i%3)*30,y0:110+(i%3)*24,t:-i*M.flyGap,landed:false,squash:0}));
 hint('Something\'s coming from the right…');
 const H=()=>20*b.s-CR+6;   // how far a man sinks to be all the way down behind the wall
 const R2=a=>rand(a[0],a[1]);
 /** a spot behind the wall that isn't anyone else's or right next to it */
 const freeSpot=avoid=>{const ok=M.spots.filter(i=>avoid.every(a=>Math.abs(a-i)>=2));const L=ok.length?ok:M.spots;return L[Math.floor(Math.random()*L.length)]};
 const others=q=>[b.spot,...b.cm.filter(o=>!o.dead&&o!==q).map(o=>o.spot)];
 /** someone behind the wall (Mad Dog or one of his men) fires: flash, warning bookkeeping, and the shot (hurts only if you're out) */
 const fireAt=(x,y)=>{SFX.eshot();G.fx.push({k:'flash',x,y,t:0});if(typeof swShot==='function')swShot(x);if(playerExposed())hurt(1,'outlaw');else ricochet()};
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;b.st+=dt;b.wall.forEach(c=>{if(c.squash>0)c.squash=Math.max(0,c.squash-dt*5)});
   // his men behind the wall: hidden → rise → up (red ring) → fire → duck, each moving to a free spot between peeks
   b.cm.forEach(q=>{q.t+=dt;if(q.dead)return;
    if(q.st==='hidden'){q.dy=H();q.wait-=dt;if(q.wait<=0){q.spot=freeSpot(others(q));q.x=spotX(q.spot);q.st='rise';q.t=0;q.ring=R2(M.crateRing)}}
    else if(q.st==='rise'){q.dy=H()*(1-Math.min(1,q.t/M.rise));if(q.t>=M.rise){q.st='up';q.t=0;q.dy=0}}
    else if(q.st==='up'){q.dy=0;if(q.t>=q.ring){fireAt(q.x+6*b.s,FOOT-10*b.s);q.st='duck';q.t=0}}
    else if(q.st==='duck'){q.dy=H()*Math.min(1,q.t/M.duck);if(q.t>=M.duck){q.st='hidden';q.wait=R2(M.crateGap)}}})},
  phases:{
   // 1. the crates arc in from off screen, spinning, one after another; each lands with a thud, a squash and dust
   build:dt=>{let all=true;b.wall.forEach(c=>{c.t+=dt;if(c.t<0){all=false;return}if(c.landed)return;const k=Math.min(1,c.t/M.fly);
     c.cx=c.x0+(c.tx-c.x0)*k;c.cy=c.y0+(c.ty-c.y0)*k-Math.sin(k*Math.PI)*140;c.rot=(1-k)*4;
     if(k>=1){c.landed=true;c.cx=c.tx;c.cy=c.ty;c.rot=0;c.squash=1;G.shake=Math.max(G.shake||0,3);WOOD_SND.land(b.wall.indexOf(c));G.fx.push({k:'dust',x:c.tx+CR/2,y:FOOT-4,t:0})}else all=false});
    if(all){b.state='run';b.st=0;b.slideT=0;b.x=-80;b.dy=0;pop('That\'s Mad Dog McCrae!',480,260,'#d6332a',26)}},
   // 2. he sprints in, then slides the last stretch into the gap behind the wall (kicking up dust)
   run:dt=>{const d=spotX(b.spot)-b.x,dir=Math.sign(d)||1;b.flip=dir<0;
    if(Math.abs(d)>110){b.x+=dir*M.runSpeed*dt;b.frT+=dt;if(b.frT>0.1){b.frT=0;b.fr^=1}}
    else{b.slideT+=dt;b.x+=dir*Math.max(60,330*(1-b.slideT/M.slide))*dt;if(Math.random()<0.7)G.fx.push({k:'dust',x:b.x-dir*20,y:FOOT-4,t:0});
     if(b.slideT>=M.slide||Math.abs(d)<4){b.x=spotX(b.spot);b.flip=false;b.dy=H();b.state='hidden';b.wait=0.9;b.down=0;b.peeks=1;hint('Ignore his quick peeks. Shoot when he really comes up!')}}},
   // 3. behind the wall. b.down = how long he's been down since he last ducked: never more than 2.5 s before he rises
   hidden:dt=>{b.dy=H();b.down+=dt;b.wait-=dt;const left=M.maxDown-b.down;
    if(b.wait<=0||left<=M.rise){
     if(left<=M.rise+0.05){b.state='rise';b.st=0;b.ring=M.ring*rand(0.85,1.15);return}   // out of time: up he comes
     // move to a new spot, but only one he can reach with time to spare
     const reach=Math.max(0,(left-0.35)*M.move),near=M.spots.filter(i=>i!==b.spot&&Math.abs(spotX(i)-b.x)<=reach&&b.cm.every(q=>q.dead||Math.abs(q.spot-i)>=2));
     if(near.length&&Math.random()<0.65){b.spot=near[Math.floor(Math.random()*near.length)];b.tx=spotX(b.spot);b.state='move';b.st=0}
     else if(b.peeks>0&&left>M.feint+0.5){b.state='feint';b.st=0;b.peeks--}
     else{b.state='rise';b.st=0;b.ring=M.ring*rand(0.85,1.15)}}},
   move:dt=>{b.dy=H()-16;b.down+=dt;const d=b.tx-b.x;b.flip=d<0;b.x+=Math.sign(d)*Math.min(Math.abs(d),M.move*dt);if(Math.random()<0.25)G.fx.push({k:'dust',x:b.x,y:TOP-4,t:0});   // only his hat crown shows
    if(Math.abs(d)<1){b.x=b.tx;b.flip=false;b.state='hidden';b.wait=Math.min(0.25,Math.max(0,M.maxDown-b.down-M.rise))}},
   feint:dt=>{b.down+=dt;const k=Math.min(1,b.st/M.feint);b.dy=H()*(1-Math.sin(k*Math.PI)*0.85);if(b.st>=M.feint){b.state='hidden';b.wait=Math.min(R2(M.feintGap),Math.max(0,M.maxDown-b.down-M.rise))}},
   rise:dt=>{b.dy=H()*(1-Math.min(1,b.st/M.rise));if(b.st>=M.rise){b.state='up';b.st=0;b.dy=0}},
   up:dt=>{b.dy=0;if(b.st>=b.ring){fireAt(b.x+7*b.s,FOOT-9*b.s);if(playerExposed())mdTooLate();b.state='duck';b.st=0}},
   duck:dt=>{b.dy=H()*Math.min(1,b.st/M.duck);if(b.st>=M.duck){b.state='hidden';b.down=0;b.wait=Math.min(R2(M.peekGap),M.maxDown-M.rise-0.1);b.peeks=Math.random()<M.feintOdds?1+(Math.random()<0.35?1:0):0}}}});
 /** one crate: spinning while it flies, squashed for a moment when it lands */
 const drawCrate=(g,c)=>{if(c.t<0)return;const sq=c.squash||0,w=CR*(1+0.12*sq),h=CR*(1-0.12*sq);g.save();g.translate((c.cx??c.x0)+CR/2,(c.cy??c.y0)+CR);g.rotate(c.rot||0);g.imageSmoothingEnabled=false;g.drawImage(SP.p.crate,-w/2,-h,w,h);g.restore()};
 b.drawCrate=drawCrate;   // (his defeat animation draws the wall too)
 const behind=()=>['hidden','move','feint','rise','up','duck'].includes(b.state);
 b.draw=g=>{const s=b.s;
  // his men behind the wall (clipped at its top edge)
  b.cm.forEach(q=>{if(q.dead&&q.t>0.5)return;g.save();g.beginPath();g.rect(0,0,960,TOP+2);g.clip();g.globalAlpha=q.dead?Math.max(0,1-q.t*2):1;g.imageSmoothingEnabled=false;
   g.drawImage(SP.enemy[q.tier].aim,q.x-6*s,FOOT-18*s+q.dy+(q.dead?q.t*80:0),12*s,18*s);g.restore()});
  if(b.state!=='build'&&b.x>-60&&b.x<1020){
   // behind the wall he's clipped at its top; running and sliding he's clipped at the ground, so his feet never show under the crates
   const clipH=behind()?TOP+2:FOOT;g.save();g.beginPath();g.rect(0,0,960,clipH);g.clip();
   if(b.state==='run'&&b.slideT>0)drawKneel(g,b,SP.bossAim[0]);
   else{const aim=b.state==='up'&&b.ring-b.st<0.8,spr=b.state==='run'?SP.bossWalk[b.fr]:aim?SP.bossAim[0]:SP.boss[0];
    const st=b.state==='rise'?0.06*Math.sin(Math.min(1,b.st/M.rise)*Math.PI):0;   // a little stretch as he comes up for real
    drawBoss(g,b,spr,{sy:1+st})}
   g.restore()}
  b.wall.forEach(c=>drawCrate(g,c))};
 b.front=g=>{const s=b.s;if(b.state==='up'){const left=b.ring-b.st;bossRing(g,b,left/b.ring,Math.ceil(left),b.x,TOP-20*s+CR-20)}
  b.cm.forEach(q=>{if(!q.dead&&q.st==='up'){const left=q.ring-q.t;ring(g,q.x,TOP-18*s+CR-22,13,left/q.ring,Math.ceil(left))}})};
 b.hit=(x,y,dmg)=>{const s=b.s,over=y<TOP;
  // his men: hittable while they're up
  const q=b.cm.find(q=>!q.dead&&(q.st==='up'||q.st==='rise')&&over&&inR(x,y,{x:q.x-6*s,y:FOOT-18*s+q.dy,w:12*s,h:18*s}));if(q){q.dead=true;q.t=0;pop('Down!',q.x,TOP-30,'#f2c94c',20);stat&&stat('kills');return true}
  // his quick peeks can't be hit: that's the lesson (wait for him to come up for real)
  if(b.state==='feint'&&Math.abs(x-b.x)<12*s&&y<TOP+20){pop('Missed! He ducked',b.x,TOP-40,'#fff8ec',18);G.fx.push({k:'spark',x,y:TOP+8,t:0});return true}
  if((b.state==='up'||b.state==='rise')&&over&&inR(x,y,bossRect(b))){bossDamage(b,dmg,x,y);
   if(b.hp>0){b.state='duck';b.st=0;
    // every fifth of his health gone: his gang joins in the background (away from the wall, so they never look like his crate men)
    const f=Math.floor((b.max-b.hp)/(b.max/5)+1e-9);while(b.fifths<f){b.fifths++;const n=M.bgPer();
     b.minions=b.minions.concat(spawnMinions(Array(n).fill('green').map((t,k)=>k?'blue':'green'),['door','window','pop'],sp=>{const gx=sp.dyn?geom(sp).x:sp.x;return gx<250||gx>710}));if(n)pop(n>1?'Two more of his gang!':'One more of his gang!',480,240,'#d6332a',22)}
    // half health: his men start popping up from behind the wall too
    if(b.hp<=M.crateAt&&!b.cm.length){for(let k=0;k<M.crateMen;k++){const sp=freeSpot(others(null).concat(b.cm.map(o=>o.spot)));b.cm.push({spot:sp,x:spotX(sp),st:'hidden',t:0,wait:0.8+k*0.9,ring:3,dy:H(),dead:false,tier:k?'blue':'green'})}
     hint('His boys are behind the crates too!')}}
   return true}
  // the wall is solid: bullets thunk into the crates
  if(x>W0&&x<W0+M.wallN*CR&&y>TOP&&y<FOOT&&b.wall.every(c=>c.landed)){G.fx.push({k:'spark',x,y,t:0});tone(900,0.05,'square',0.03,500);return true}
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

/**
 * WOOD_SND: the sounds of wooden crates, for any mode. Each is built from a low body (the weight), a mid knock (the wood)
 * and short bursts of noise (splinters and dust). The mid part is what a phone's small speaker can actually play.
 *   land(k)   a heavy crate drops into place. k = which crate (0, 1, 2...): each knocks a little lower than the last
 *   smash()   a crate bursts: a crack, the wood giving way, then bits clattering down
 *   slam()    a big body hits the ground
 */
const WOOD_SND={
 land(k=0){const d=1-(k%4)*0.06;tone(150*d,0.2,'triangle',0.5,48);tone(340*d,0.06,'square',0.13,170);noise(0.1,1300,0.42);noise(0.2,420,0.3)},
 smash(){noise(0.09,5200,0.5);tone(520,0.05,'square',0.14,210);tone(170,0.2,'triangle',0.4,52);noise(0.28,1700,0.45);
  [70,130,205,290].forEach((ms,i)=>setTimeout(()=>{noise(0.05,3200-i*500,0.24-i*0.04);tone(rand(300,620),0.045,'square',0.07,180)},ms))},
 slam(){tone(95,0.3,'sine',0.6,36);tone(190,0.12,'triangle',0.3,70);noise(0.22,600,0.45)}};
// a shot crate bursts into planks, splinters and dust
/** A crate smashes at (x, y): flying planks and splinters, a puff of dust, and a crunch. */
function crateBreak(x,y,sz){const bits=[];for(let i=0;i<7;i++){const a=i/7*Math.PI*2+rand(-0.3,0.3),v=rand(160,320)*(sz/80);bits.push({vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,r:rand(0,3),vr:rand(-10,10),w:sz*rand(0.35,0.6),h:sz*0.13,c:pick(['#b8854a','#9a6a35','#c99a5a'])})}
 for(let i=0;i<10;i++)bits.push({vx:rand(-260,260),vy:rand(-360,-60),r:rand(0,3),vr:rand(-16,16),w:sz*0.08,h:sz*0.03,c:'#e0c080'});
 G.fx.push({k:'crate',x,y,sz,t:0,bits});G.fx.push({k:'puff',x,y,t:0,big:1});WOOD_SND.smash()}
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


/* ---------- Lily, Pinhead Larry, Dirty Dan ---------- */
/** Lily throws n playing cards from (fromX, fromY): each arcs towards you and cuts you ("Card cut!") if you're out of cover when it lands. */
function lilyThrow(b,n,fromX,fromY){let tk=-1; // Lily no longer throws the ticket: one of her Petals holds it (see popUp)
for(let k=0;k<n;k++){if(k===tk){ticketCard(fromX,fromY);continue}const x0=fromX,y0=fromY,tx=rand(300,660),ty=rand(360,460),rot=rand(4,9);G.proj.push(makeProj({kind:'card',dur:1.3,update(dt){this.t+=dt;if(this.t>=this.dur){if(playerExposed()){hurt(1,'card');pop('Card cut!',480,320,'#d6332a',22)}return false}return true},pos(){const f=this.t/this.dur;return{x:lerp(x0,tx,f),y:lerp(y0,ty,f),sz:14+f*44}},hit(x,y){const p=this.pos();if(Math.hypot(x-p.x,y-p.y)<p.sz*0.7){pop('Card shot!',p.x,p.y,'#f2c94c',18);return'kill'}return false},draw(g){const p=this.pos();g.save();g.translate(p.x,p.y);g.rotate(this.t*rot);g.fillStyle='#ffffff';rr(g,-p.sz*0.35,-p.sz/2,p.sz*0.7,p.sz,4);g.fill();g.strokeStyle='#5a2a6a';g.lineWidth=2;g.stroke();heartPath(g,0,0,p.sz/120);g.fillStyle='#c0392b';g.fill();g.restore()}}))}}
// ticket colours: the Petal's ticket changes colour every time she pops up
/** The ticket colours, and tinted copies of the ticket picture made once per colour. */
const TKCOL=['#f2c94c','#7fe09a','#e0342a','#6fb0e8','#c38be0'],TKC={};
function tkTint(col){if(TKC[col])return TKC[col];const s=SP.gTicket,c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=0.55;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return TKC[col]=c}
/**
 * BOSS 7 — LILY THE CARD SHARP, inside the train (10 health). She and her "Petals" (look-alikes) pop up over the four benches; the real
 * Lily wears purple. One Petal holds a ticket: shoot it, then duck to pay the fare. Throws cards.
 */
function bLily(){const b=bossBase(6),BENCH=[108,348,588,828],S=5.6,HI=312+9*S,LO=312+17*S;
 Object.assign(b,{hp:10,max:10,x:-40,s:S,footY:LO,state:'run',tx:pick(BENCH),rise:0,st:0,copies:[],sortY:431});
 b.BENCH=BENCH;b.HI=HI;b.LO=LO;
 hint('Real Lily wears purple. Shoot the ticket one of her Petals is holding, then duck to pay!');G.tk=null;G.tix={t:9*tune('insp'),has:false,away:0,angry:false,ang:0};b.tkN=3+(Math.random()*2|0);
 const occl=x=>BENCH.some(c=>Math.abs(x-c)<86);
 const figR=(x,f)=>{const r={x:x-6*S,y:f-18*S,w:12*S,h:18*S};if(occl(x))r.h=Math.max(0,Math.min(r.h,314-r.y));return r};
 const popUp=()=>{const others=BENCH.filter(c=>Math.abs(c-b.x)>5).sort(()=>Math.random()-.5).slice(0,3),cols=[0,1,2,3].sort(()=>Math.random()-.5);b.copies=[{x:b.x,real:true,alive:true}].concat(others.map((x,k)=>({x,real:false,alive:true,spr:SP.lilyDecoy[cols[k]]})));b.state='up';b.rise=0;
  if(G.tix&&!G.tix.has){const p=pick(b.copies.filter(c=>!c.real));p.tk=pick(TKCOL)}}; // a random Petal holds the red and white ticket
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;b.st-=dt;b.minions=b.minions.filter(m=>!m.dead&&m.state!=='dying');if(b.minions.length<2){b.reT=(b.reT==null?1.5:b.reT)-dt;if(b.reT<=0){b.reT=rand(1.5,3);b.minions=b.minions.concat(spawnMinions([pick(['green','blue','red'])],['window'],sp=>sp.trainWin))}}},
  phases:{run:dt=>{{const d=b.tx-b.x;b.flip=d<0;b.x+=Math.sign(d)*Math.min(Math.abs(d),360*dt);b.footY=LO;if(Math.abs(d)<2){b.x=pick(BENCH.filter(c=>Math.abs(c-b.tx)>5));b.flip=false;popUp()}}},
  up:dt=>{{b.rise=Math.min(1,b.rise+dt/0.25);b.footY=lerp(LO,HI,b.rise);if(b.rise>=1){b.state='aim';b.st=2.6}}},
  aim:dt=>{if((b.st<=0)){lilyThrow(b,3,b.x,HI-12*S);b.state='down'}},
  down:dt=>{{b.rise=Math.max(0,b.rise-dt/0.25);b.footY=lerp(LO,HI,b.rise);if(b.rise<=0){b.copies=[];b.state='run';b.tx=pick(BENCH.filter(c=>Math.abs(c-b.x)>40))}}}}});
 const tkR=c=>({x:c.x+48-22,y:b.footY-11*S-16,w:44,h:32});
 b.draw=g=>{if(!b.copies.length){drawBoss(g,b);return}const ox=b.x;for(const c of b.copies){if(!c.alive)continue;b.x=c.x;drawBoss(g,b,c.real?SP.boss[6]:c.spr);if(c.tk&&b.footY<LO-20){const r=tkR(c);g.save();g.translate(r.x+22,r.y+16);g.rotate(Math.sin(b.t*5+c.x)*0.25);g.shadowColor='#fff1b0';g.shadowBlur=12;g.imageSmoothingEnabled=false;g.drawImage(SP.gTicket,-22,-8,44,16);g.restore()}}b.x=ox};
 b.front=g=>{if(b.state==='aim')for(const c of b.copies)if(c.alive)bossRing(g,b,b.st/2.6,Math.ceil(b.st),c.x,HI-18*S-18)};
 b.hit=(x,y,dmg)=>{if(!b.copies.length){if(inR(x,y,figR(b.x,b.footY))){if(bossDamage(b,dmg,x,y)&&b.hp>0)lilyThrow(b,3,b.x,b.footY-12*S);return true}return false}
  for(const c of b.copies){if(c.alive&&c.tk&&b.footY<LO-20&&inR(x,y,tkR(c))){c.tk=null;if(G.tix&&!G.tix.has){G.tix.has=true;stat('ticketsCaught');SFX.coin();pop('Got a ticket!',c.x,HI-140,'#7fe09a',22)}return true}}
  for(const c of b.copies){if(!c.alive||!inR(x,y,figR(c.x,b.footY)))continue;if(c.real){if(bossDamage(b,dmg,x,y)){pop('Got her!',c.x,HI-130,'#f2c94c',24);if(b.hp>0)lilyThrow(b,3,c.x,HI-12*S)}if(b.state!=='down')b.state='down'}else{c.alive=false;G.fx.push({k:'puff',x:c.x,y:b.footY-60,t:0,big:1});pop(c.tk?'Petal! The ticket blew away':'Petal!',c.x,HI-130,'#d6332a',22);c.tk=null;lilyThrow(b,3,c.x,HI-12*S)}return true}return false};
 return b}

/**
 * BOSS 8 — PINHEAD LARRY on the canyon bridge (15 health; the code calls him "Dan", from an earlier line-up). Throws three sticks of dynamite at a time:
 * shoot them down before they land. His dynamite can blow holes in your sandbags (G.broken).
 */
function bDan(){const b=bossBase(7);Object.assign(b,{hp:15,max:15,x:480,footY:376,s:4,state:'idle',st:1.4,tx:480,pause:0,stagUsed:false});G.broken=[false,false,false,false,false,false];
 hint('He throws three sticks at a time! Shoot them down before they land.');
 const beltR=()=>({x:b.x-6*b.s,y:b.footY-8*b.s,w:12*b.s,h:3.5*b.s});
 const land=tx=>{G.fx.push({k:'boom',x:tx,y:500,t:0});SFX.boom();G.shake=10;if(!b.volCol){b.volCol=true;let idx=clamp(Math.floor((tx-120)/120),0,5);if(G.broken[idx]){const ok=G.broken.map((v,i)=>v?-1:i).filter(i=>i>=0);if(ok.length)idx=pick(ok)}if(!G.broken[idx]){G.broken[idx]=true;pop('Cover destroyed!',120+idx*120+60,430,'#d6332a',20)}}if((playerExposed()||G.broken.every(v=>v))&&b.volDmg<2){b.volDmg++;hurt(1,'dyn')}};
 const volley=()=>{b.volCol=false;b.volDmg=0;const spots=[];for(let n=0;spots.length<3&&n<60;n++){const t=rand(140,820);if(spots.every(q=>Math.abs(q-t)>=120))spots.push(t)}while(spots.length<3)spots.push(rand(140,820));for(let k=0;k<3;k++){const tx=spots[k],x0=b.x+6*b.s,y0=b.footY-10*b.s;G.proj.push(makeProj({kind:'larryDyn',dur:2.0,d:k*0.14,update(dt){if(this.d>0){this.d-=dt;return true}this.t+=dt;if(this.t>=this.dur){land(tx);return false}return true},pos(){const f=this.t/this.dur;return{x:lerp(x0,tx,f),y:lerp(y0,500,f)-Math.sin(f*Math.PI)*170,sz:14+f*56,f}},hit(x,y){if(this.d>0)return false;const p=this.pos();if(Math.abs(x-p.x)<p.sz*0.5+5&&Math.abs(y-p.y)<p.sz*0.6+5){G.fx.push({k:'boom',x:p.x,y:p.y,t:0});SFX.boom();if(p.f<0.4){bossDamage(b,2,b.x,b.footY-60);pop('Blasted back!',b.x,b.footY-110,'#f2c94c',22)}return'kill'}return false},draw(g){if(this.d>0)return;const p=this.pos();g.save();g.translate(p.x,p.y);g.rotate(this.t*8);g.drawImage(SP.p.dyn,-p.sz/2,-p.sz/2,p.sz,p.sz*7/6);g.restore()}}))}};
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;b.st-=dt;if(b.state!=='stagger'){if(b.pause>0)b.pause-=dt;else{const d=b.tx-b.x;b.flip=false;b.x+=Math.sign(d)*Math.min(Math.abs(d),430*dt);if(Math.abs(d)<3){b.pause=rand(0.15,0.7);const[L,R]=deckEdges(b.footY);b.tx=rand(L+6*b.s+10,R-6*b.s-10)}}}},
  phases:{idle:dt=>{if((b.st<=0)){b.state='wind';b.st=1.1;b.stagUsed=false}},
  wind:dt=>{if((b.st<=0)){volley();b.state='idle';b.st=rand(3.5,4.5)}},
  stagger:dt=>{if((b.st<=0)){b.state='idle';b.st=1.2}}}});
 b.draw=g=>{drawBoss(g,b,b.state==='wind'?SP.bossAim[7]:SP.boss[7])};
 b.front=g=>{if(b.state==='wind'){g.save();g.font=`16px ${RYE}`;g.textAlign='center';g.lineWidth=4;g.strokeStyle='#3a2414';const y=b.footY-18*b.s-16;g.strokeText('Lighting up!',b.x,y);g.fillStyle='#f2c94c';g.fillText('Lighting up!',b.x,y);g.restore()}};
 b.hit=(x,y,dmg)=>{if(b.state==='wind'&&!b.stagUsed&&inR(x,y,beltR())){b.stagUsed=true;bossDamage(b,dmg+2,x,y);pop('Belt blast!',b.x,b.footY-110,'#f2c94c',24);G.fx.push({k:'boom',x,y,t:0});SFX.boom();b.state='stagger';b.st=0.9;return true}if(inR(x,y,bossRect(b))){bossDamage(b,dmg,x,y);return true}return false};
 return b}

/** True if (x, y) is inside one of the smoke clouds (shots into smoke are hidden). */
function inSmoke(x,y){return(G.smokes||[]).some(s=>Math.hypot(x-s.x,y-s.y)<s.r*0.85)}
/**
 * BOSS 9 — DIRTY DAN at the outlaw hideout (18 health, the final boss; the code calls him "Duke"), in phases. Four armor plates must be broken
 * before he can be hurt, and his gang never leaves his side.
 */
function bDuke(){const b=bossBase(8);Object.assign(b,{hp:18,max:18,x:480,footY:474,s:6.5,phase:1,state:'aim',st:2.4,shots:0,vx:120,turn:1.5,pause:0,jump:null,offT:0,reX:0,reT:0.4,smokeT:3,
 plates:[[3,6,3,4],[6,6,3,4],[1,5.2,2.4,2.6],[8.6,5.2,2.4,2.6]].map(p=>({u:p[0],v:p[1],w:p[2],h:p[3],hp:3}))});G.smokes=G.smokes||[];G.broken=[false,false,false,false];
 hint('Break his four armor plates! His gang never leaves his side.');
 const pad=()=>TOUCH?16:0,big=r=>{const q=pad();return{x:r.x-q,y:r.y-q,w:r.w+2*q,h:r.h+2*q}};
 const pr=p=>{const r={x:b.x-6*b.s+p.u*b.s,y:b.footY-18*b.s+p.v*b.s+b.dy,w:p.w*b.s,h:p.h*b.s};return TOUCH?{x:r.x-5,y:r.y-5,w:r.w+10,h:r.h+10}:r};
 const dRect=()=>big(bossRect(b));
 const land=tx=>{G.fx.push({k:'boom',x:tx,y:500,t:0});SFX.boom();G.shake=12;const n=G.broken.length,idx0=clamp(Math.floor((tx-130)/175),0,n-1);let idx=idx0;const was=G.broken[idx];if(was){const ok=G.broken.map((v,i)=>v?-1:i).filter(i=>i>=0);if(ok.length)idx=pick(ok)}const had=!G.broken.every(v=>v);if(!G.broken[idx]){G.broken[idx]=true;pop('Cover blown up!',130+idx*175+90,430,'#d6332a',20)}if(playerExposed()||!had||was)hurt(1,'dyn')};
 const throwDyn=()=>{const x0=b.x+6*b.s,y0=b.footY-10*b.s+b.dy,tx=rand(160,800);G.proj.push(makeProj({kind:'danDyn',dur:1.9,update(dt){this.t+=dt;if(this.t>=this.dur){land(tx);return false}return true},pos(){const f=this.t/this.dur;return{x:lerp(x0,tx,f),y:lerp(y0,500,f)-Math.sin(f*Math.PI)*170,sz:16+f*58,f}},hit(x,y){const p=this.pos(),q=TOUCH?14:5;if(Math.abs(x-p.x)<p.sz*0.5+q&&Math.abs(y-p.y)<p.sz*0.6+q){G.fx.push({k:'boom',x:p.x,y:p.y,t:0});SFX.boom();return'kill'}return false},draw(g){const p=this.pos();g.save();g.translate(p.x,p.y);g.rotate(this.t*8);g.drawImage(SP.p.dyn,-p.sz/2,-p.sz/2,p.sz,p.sz*7/6);g.restore()}}))};
 const startJump=()=>{let dir=b.x<200?1:b.x>760?-1:pick([-1,1]);let x1;if(Math.random()<0.18)x1=dir>0?W+100:-100;else x1=clamp(b.x+dir*rand(140,300),150,850);b.jump={x0:b.x,x1,t:0,dur:rand(0.8,1.05),h:rand(150,210)}};
 const dukeJump=dt=>{if(b.offT>0){b.offT-=dt;if(b.offT<=0){b.x=b.reX;b.jump={x0:b.reX,x1:b.reX<0?rand(180,400):rand(560,800),t:0,dur:0.95,h:rand(150,200)}}}else{if(!b.jump)startJump();const j=b.jump;j.t+=dt;const f=Math.min(1,j.t/j.dur);b.x=lerp(j.x0,j.x1,f);b.dy=-Math.sin(f*Math.PI)*j.h;b.flip=j.x1<j.x0;if(f>=1){b.dy=0;b.jump=null;if(b.x<-60||b.x>W+60){b.offT=rand(0.6,1.2);b.reX=b.x<0?W+80:-80}}}}; // phases 2 and 3: off-screen re-entries and jumps
 b.update=BOSS_AI.brain(b,{phaseKey:'phase',
  before:dt=>{b.t+=dt;b.minions=b.minions.filter(m=>!m.dead&&m.state!=='dying'&&m.state!=='flee');if(b.minions.length<2){b.reT-=dt;if(b.reT<=0){b.reT=1.1;b.minions=b.minions.concat(spawnMinions([pick(['green','blue','red'])],['ground','pop','window']))}}b.smokeT-=dt;if(b.smokeT<=0&&b.offT<=0){b.smokeT=rand(5,7);const x0=b.x,y0=b.footY-12*b.s+b.dy,tx=rand(120,840),ty=rand(180,440);G.proj.push(makeProj({kind:'danBundle',dur:1.0,update(dt){this.t+=dt;if(this.t>=this.dur){G.smokes.push({x:tx,y:ty,r:20,R:rand(120,170),t:0,life:7,vx:rand(-18,18)});noise(0.6,380,0.35);return false}return true},pos(){const f=this.t/this.dur;return{x:lerp(x0,tx,f),y:lerp(y0,ty,f)-Math.sin(f*Math.PI)*120}},draw(g){const p=this.pos();g.beginPath();g.arc(p.x,p.y,9,0,7);g.fillStyle='#2b2b2b';g.fill();g.fillStyle='#f29a2b';g.fillRect(p.x+5,p.y-12,3,5)}}))}},
  phases:{1:dt=>{if(b.pause>0)b.pause-=dt;else b.x+=b.vx*dt;b.turn-=dt;if(b.turn<=0||b.x<160||b.x>800){b.vx=(b.x<160?1:b.x>800?-1:pick([-1,1]))*rand(70,170);b.turn=rand(0.8,2.2);if(Math.random()<0.3)b.pause=rand(0.3,0.8)}b.flip=b.vx<0},
   2:dukeJump,3:dukeJump},
  attacks:[['shoot',dt=>{if(b.offT>0)return;b.st-=dt;if(b.phase<3){if(b.st<=0){bossShoot(b,1);b.st=b.phase===1?2.4:2.2}}else{if(b.st<=0){throwDyn();b.st=rand(3,3.5)}}}]]});
 b.draw=g=>{if(b.offT>0)return;drawBoss(g,b,b.st<0.7?SP.bossAim[8]:SP.boss[8]);if(b.phase===3){g.drawImage(SP.p.dyn,b.x+5*b.s,b.footY-12*b.s+b.dy,4*b.s,4.6*b.s)}if(b.phase===1)for(const p of b.plates){if(p.hp<=0)continue;const r=pr(p);g.fillStyle='#9aa3ad';rr(g,r.x,r.y,r.w,r.h,4);g.fill();g.lineWidth=2;g.strokeStyle='#5f6772';g.stroke();g.fillStyle='#e8ecf0';g.beginPath();g.arc(r.x+4,r.y+4,2,0,7);g.arc(r.x+r.w-4,r.y+4,2,0,7);g.fill();g.strokeStyle='#2b2b2b';g.lineWidth=1.5;for(let c=0;c<3-p.hp;c++){g.beginPath();g.moveTo(r.x+r.w*(0.3+c*0.2),r.y+2);g.lineTo(r.x+r.w*(0.45+c*0.15),r.y+r.h*0.5);g.lineTo(r.x+r.w*(0.3+c*0.2),r.y+r.h-2);g.stroke()}}};
 b.front=g=>{if(b.offT>0||inSmoke(b.x,b.footY-10*b.s+b.dy))return;if(b.phase===3){g.save();g.font=`16px ${RYE}`;g.textAlign='center';g.lineWidth=4;g.strokeStyle='#3a2414';const y=b.footY-18*b.s+b.dy-16;g.strokeText('Dynamite!',b.x,y);g.fillStyle='#f2c94c';g.fillText('Dynamite!',b.x,y);g.restore()}else bossRing(g,b,b.st/(b.phase===1?2.4:2.2),Math.max(1,Math.ceil(b.st)))};
 b.hit=(x,y,dmg)=>{if(b.offT>0)return false;
  if(b.phase===1){for(const p of b.plates){if(p.hp>0&&inR(x,y,pr(p))){p.hp-=dmg;SFX.ping();if(p.hp<=0)pop('Plate broken!',x,y-20,'#f2c94c',20);if(b.plates.every(q=>q.hp<=0)){b.phase=2;b.st=2.2;pop('Armor broken! He\'s on the move!',480,200,'#f2c94c',30)}return true}}if(inR(x,y,dRect())){SFX.ping();pop('Clank! Hit the plates',x,y-20,'#fff8ec',16);return true}return false}
  if(!inR(x,y,dRect()))return false;
  bossDamage(b,dmg,x,y);if(b.phase===2&&b.hp>0&&b.hp<=b.max/3){b.phase=3;b.st=1.2;pop('He pulled out the dynamite! Shoot it down!',480,200,'#d6332a',28)}return true};
 return b}

/** The ticket card: it flies to a random spot and waits to be shot (Lily's fare). */
function ticketCard(x0,y0){const tx=rand(330,630),ty=rand(330,420);G.proj.push(makeProj({kind:'ticket',isTicket:true,dur:1.7,update(dt){this.t+=dt;return this.t<this.dur},pos(){const f=this.t/this.dur;return{x:lerp(x0,tx,f),y:lerp(y0,ty,f)-Math.sin(f*Math.PI)*40,sz:22+f*50}},
 hit(x,y){const p=this.pos();if(Math.abs(x-p.x)<p.sz*0.75&&Math.abs(y-p.y)<p.sz*0.5){if(G.tix.has)pop('Already got one',p.x,p.y,'#fff8ec',16);else{G.tix.has=true;stat('ticketsCaught');SFX.coin();pop('Got a ticket!',p.x,p.y-20,'#7fe09a',22)}return'kill'}return false},
 draw(g){const p=this.pos(),w=p.sz*1.9,h=p.sz*0.66;g.save();g.translate(p.x,p.y);g.rotate(Math.sin(this.t*6)*0.35);g.shadowColor='#fff1b0';g.shadowBlur=14;g.imageSmoothingEnabled=false;g.drawImage(SP.gTicket,-w/2,-h/2,w,h);g.restore()}}))}
/** Paying the fare with a long gun out: costs one of its rounds (a shell, a rifle round...), or a low "no" sound if it has none. */
function tkTakeW(){const k=curW(),W=G.W,bad=()=>{tone(1500,0.05,'triangle',0.07);tone(1100,0.07,'triangle',0.05)};
 if(k==='shotgun'){if(W.sg.shells>0){W.sg.shells--;bad();pop('-1 shell',800,420,'#d6332a',26)}else SFX.empty()}
 else if(k==='rifle'){if(W.rf.n>0){W.rf.n--;bad();pop('-1 round',800,420,'#d6332a',26)}else SFX.empty()}
 else if(k==='bow'){const b=W.bw;if(b.st==='draw'){b.st='nock';b.t=0;b.charge=0;b.lvl=1;b.held=false;bad();pop('Arrow dropped!',800,420,'#d6332a',26)}else SFX.empty()}}
/** Paying the fare with a six-shooter: costs a round (a golden one first, if it has one). */
function tkTake(gun){if(!gun.mag.length){SFX.empty();return}let i=gun.mag.lastIndexOf('gold');if(i<0)i=gun.mag.length-1;gun.mag.splice(i,1);tone(1500,0.05,'triangle',0.07);tone(1100,0.07,'triangle',0.05);pop('-1',gun===G.L?58:902,420,'#d6332a',30)}
/** The ticket each frame during Lily's fight: its timer; ducking into cover while holding it pays the fare. */
function updTix(dt){const T=G.tix;if(!T||G.phase!=='boss')return;T.t-=dt;if(T.away>0)T.away-=dt;
 const down=G.coverT>0.6,duckNow=down&&!T.wasDown;T.wasDown=down;
 if(T.steal){const S=T.steal;S.t+=dt;if(!S.r&&S.t>=0.22&&G.W&&typeof wLong==='function'&&wLong()){S.r=1;S.l=1;tkTakeW()}if(!S.r&&S.t>=0.22){S.r=1;tkTake(G.R)}if(!S.l&&S.t>=0.62){S.l=1;tkTake(G.L)}if(S.t>=0.9)T.steal=null}
 else if(duckNow&&T.angry&&T.away<=0&&G.t-(T.lastSteal||-9)>=1.5){T.lastSteal=G.t;T.steal={t:0};stat('ticketSteals');sayAt('Fare!',null,null,{f0:150,fm:1.1,rasp:0.2})}
 const here=T.away<=0;if(here&&T.has&&G.coverT>0.6){T.has=false;T.t=9*tune('insp')+15;T.away=15;T.angry=false;T.ang=0;T.asked=false;G.score+=350;stat('ticketsPunched');SFX.coin();sayAt('Much obliged!',null,null,{f0:135,fm:1.05,rasp:0.12});pop('Ticket punched! +350',636,330,'#7fe09a',22)}
 if(here&&!T.asked&&!T.angry&&G.coverT>0.6){T.asked=true;tkSay(false);T.rep=0}
 // he keeps asking while you're in cover: every 4 s, every 2 s once he's angry
 if(here&&!T.has&&G.coverT>0.6&&!T.steal&&(T.asked||T.angry)){T.rep=(T.rep||0)+dt;if(T.rep>=(T.angry?2:4)){T.rep=0;tkSay(T.angry)}}else if(G.coverT<=0.6)T.rep=0
 if(T.t<=0&&!T.angry){T.angry=true;T.rep=0;tkSay(true);pop('Timer speeding up!',480,170,'#d6332a',26)}
 if(T.angry){T.ang=Math.min(1,T.ang+dt/4);if(!dbgOn('inv'))G.time-=dt}}
/** Draws the ticket you're holding (a card at the bottom of the screen) and its timer. */
function drawTix(g){const T=G.tix;if(!T||G.phase!=='boss')return;
 if(T.has){rr(g,420,438,120,34,10);g.fillStyle='rgba(255,248,236,0.92)';g.fill();g.lineWidth=2;g.strokeStyle='#1f6a3a';g.stroke();g.imageSmoothingEnabled=false;g.drawImage(SP.gTicket,422,447,52,18);sans(g,'Ticket',502,455,13,'#1f6a3a','center',800)}
 if(G.coverT<0.05)return;let off=0;if(T.away>0){const out=3.5-T.away;off=out<0.5?out/0.5:T.away<0.5?T.away/0.5:1}let sx=636,run=false,dir=1;if(T.steal){const u=T.steal.t;run=true;if(u<0.22){sx=636+(840-636)*(u/0.22)}else if(u<0.62){sx=840+(120-840)*((u-0.22)/0.4);dir=-1}else{sx=120+(636-120)*Math.min(1,(u-0.62)/0.28)}}
 const ox=off*420,s=10,x=sx+ox,fy=600+(1-G.coverT)*200;const fr=run?(Math.floor(performance.now()/70)%2):0;
 if(run){g.save();if(dir<0){g.translate(x*2,0);g.scale(-1,1)}g.globalAlpha=0.25;g.drawImage(SP.ticket[fr],x-6*s-dir*30,fy-18*s,12*s,18*s);g.globalAlpha=1;g.drawImage(SP.ticket[fr],x-6*s,fy-18*s,12*s,18*s);g.restore()}else g.drawImage(SP.ticket[0],x-6*s,fy-18*s,12*s,18*s);const top=fy-18*s;
 if(T.ang>0){g.globalAlpha=0.25+0.5*T.ang;g.fillStyle='#e0402a';g.fillRect(x-3*s,top+2*s,6*s,4*s);g.globalAlpha=1;g.fillStyle='#2b1d14';g.save();g.translate(x-1.6*s,top+3.2*s);g.rotate(0.4);g.fillRect(-s*1.2,-s*0.35,s*2.2,s*0.6);g.restore();g.save();g.translate(x+1.6*s,top+3.2*s);g.rotate(-0.4);g.fillRect(-s,-s*0.35,s*2.2,s*0.6);g.restore();
  g.fillStyle='#fff';g.fillRect(x-1.5*s,top+5.1*s,3*s,0.8*s);g.fillStyle='#2b1d14';for(let k=0;k<4;k++)g.fillRect(x-1.5*s+k*0.8*s,top+5.1*s,2,0.8*s);
  if(T.ang>0.4){const ph=(performance.now()/600)%1;g.globalAlpha=(1-ph)*0.8;g.fillStyle='#ffffff';for(const sd of[-1,1]){const r=6+ph*12;g.beginPath();g.arc(x+sd*(3.6*s+ph*14),top+3*s-ph*30,r,0,7);g.fill()}g.globalAlpha=1}}
 if(off>=1||run)return;
 if(T.angry){const cx=x-20,cy=top-62;g.save();g.translate(cx,cy);g.rotate(-0.03);rr(g,-124,-46,248,86,6);g.fillStyle='#f3dfb0';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();g.strokeStyle='#c9a46a';g.lineWidth=1;g.strokeRect(-116,-38,232,70);
  g.beginPath();g.moveTo(14,40);g.lineTo(32,64);g.lineTo(38,40);g.fillStyle='#f3dfb0';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.beginPath();g.moveTo(14,40);g.lineTo(32,64);g.lineTo(38,40);g.stroke();
  g.imageSmoothingEnabled=false;g.drawImage(SP.gTicket,-112,-18,88,31);txt(g,'OR',2,-3,30,'#9a1f18');g.drawImage(SP.bul.gold,40,-34,27,54);g.drawImage(SP.bul.silver,72,-34,27,54);g.restore();return}
 const by=top-40,bx=x-70;rr(g,bx,by-26,150,52,14);g.fillStyle='#fff';g.fill();g.lineWidth=2;g.strokeStyle=T.angry?'#d6332a':'#2f3f5f';g.stroke();g.beginPath();g.moveTo(x-10,by+26);g.lineTo(x,by+40);g.lineTo(x+8,by+26);g.fill();
 g.imageSmoothingEnabled=false;g.drawImage(SP.gTicket,bx+6,by-10,56,19);txt(g,T.angry?'TICKET!':'Please!',bx+102,by-8,13,T.angry?'#d6332a':'#2f3f5f','center');
 const f=clamp(T.t/(9*tune('insp')),0,1);if(!T.angry)ring(g,bx+102,by+12,11,f,Math.max(0,Math.ceil(T.t)));else txt(g,'×2 time',bx+102,by+12,11,'#d6332a','center')}


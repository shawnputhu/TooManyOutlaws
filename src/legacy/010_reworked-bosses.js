/* ---------- reworked bosses ---------- */
/** Long Rifle Lou's helpers: 1–2 outlaws at a time (never more than 3 up), worth no money (so they can't be farmed). */
function louMinions(){const alive=G.enemies.filter(e=>!e.dead&&e.state!=='dying').length,n=Math.min(1+Math.floor(Math.random()*2),3-alive);if(n<=0)return;const T=['green','blue','red'];spawnMinions(Array.from({length:n},()=>pick(T)),['pop','ground','window']).forEach(e=>e.noPts=true)}
/**
 * BOSS 2 — LONG RIFLE LOU, a sniper high in the water tower (8 health). He watches for you: pop out to draw his fire,
 * duck before he shoots, then pop out and hit him while he reloads. Calls in helpers now and then.
 */
function bLou(){const b=bossBase(1);Object.assign(b,{hp:8,max:8,s:3.4,state:'hidden',st:1.0,layer:'back',e:0,pos:'top',vbar:true,watchT:0});
 hint('Pop out to draw his fire, then duck fast! Shoot him while he reloads.');
 const POS={top:{x:480,y:147,clip:{x:0,y:0,w:W,h:147},dx:0,dy:1,s:3.4},left:{x:356,y:234,clip:{x:0,y:0,w:410,h:H},dx:1,dy:0,s:3.4},right:{x:604,y:234,clip:{x:550,y:0,w:W,h:H},dx:-1,dy:0,s:3.4},bottom:{x:480,y:356,clip:{x:0,y:0,w:W,h:357},dx:0,dy:1,s:4.2}};
 const place=()=>{const p=POS[b.pos];b.s=p.s;b.footY=p.y;b.x=p.x+p.dx*80*(1-b.e);b.dy=p.dy*19*b.s*(1-b.e)};
 const visR=()=>{const r=bossRect(b),c=POS[b.pos].clip,x0=Math.max(r.x,c.x),y0=Math.max(r.y,c.y),x1=Math.min(r.x+r.w,c.x+c.w),y1=Math.min(r.y+r.h,c.y+c.h);return{x:x0,y:y0,w:x1-x0,h:y1-y0}};
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;b.st-=dt;},
  phases:{hidden:dt=>{{b.e=0;if(b.st<=0){b.pos=pick(Object.keys(POS).filter(k=>k!==b.pos));b.state='emerge'}}},
  emerge:dt=>{{b.e=Math.min(1,b.e+dt/0.35);if(b.e>=1){b.state='watch';b.watchT=0}}},
  watch:dt=>{{b.watchT+=dt;if(playerExposed()){b.state='aim';b.st=1.0;b.stMax=1.0}else if(b.watchT>7){b.state='retreat'}}},
  aim:dt=>{{if(b.st<=0){SFX.eshot();G.fx.push({k:'flash',x:b.x+7*b.s,y:b.footY-8*b.s+b.dy,t:0});if(playerExposed())hurt(2,'boss');else{ricochet();pop('Missed! He\'s reloading!',480,200,'#f2c94c',26)}b.state='reload';b.st=3.0;b.stMax=3.0}}},
  reload:dt=>{{if(b.st<=0){SFX.eshot();G.fx.push({k:'flash',x:b.x+7*b.s,y:b.footY-8*b.s+b.dy,t:0});if(playerExposed())hurt(2,'boss');else ricochet();b.state='retreat'}}},
  retreat:dt=>{{b.e=Math.max(0,b.e-dt/0.3);if(b.e<=0){b.state='hidden';b.st=rand(0.6,1.2);louMinions()}}}},
  after:dt=>{place()}});
 b.draw=g=>{place();if(b.e<=0)return;drawBoss(g,b,b.state==='aim'||b.state==='watch'?SP.bossAim[1]:SP.boss[1],{clip:POS[b.pos].clip})};
 b.front=g=>{const gx=b.x+7*b.s,gy=b.footY-8*b.s+b.dy,top=b.footY-18*b.s+b.dy;
  if(b.state==='watch'||b.state==='aim'){const f=b.state==='aim'?1-b.st/1.0:0.15;g.save();g.strokeStyle=`rgba(214,51,42,${0.2+f*0.7})`;g.lineWidth=1+f*3;g.beginPath();g.moveTo(gx,gy);g.lineTo(480+Math.sin(b.t*2)*60*(1-f),520);g.stroke();g.restore()}
  if(b.state==='aim'){g.fillStyle='#fff8ec';const r=4+Math.abs(Math.sin(b.t*14))*7;g.beginPath();g.moveTo(gx,gy-r);g.lineTo(gx+2,gy-2);g.lineTo(gx+r,gy);g.lineTo(gx+2,gy+2);g.lineTo(gx,gy+r);g.lineTo(gx-2,gy+2);g.lineTo(gx-r,gy);g.lineTo(gx-2,gy-2);g.closePath();g.fill();bossRing(g,b,b.st/1.0,1,b.x,top-18)}
  if(b.state==='reload'){bossRing(g,b,b.st/3.0,Math.max(1,Math.ceil(b.st)),b.x,top-18);g.save();g.font=`16px ${RYE}`;g.textAlign='center';g.lineWidth=4;g.strokeStyle='#3a2414';g.strokeText('Reloading!',b.x,top-44);g.fillStyle='#f2c94c';g.fillText('Reloading!',b.x,top-44);g.restore()}};
 b.hit=(x,y,dmg)=>{if(b.e<0.6)return false;place();if(!inR(x,y,visR()))return false;bossDamage(b,dmg,x,y);return true};
 place();return b}
/**
 * BOSS 4 — DEPUTY DUNN at the jailhouse (12 health). Hides behind a riot shield and leans out from either side to
 * shoot; there's a hostage to protect.
 */
function bDunn(){const b=bossBase(3);Object.assign(b,{hp:12,max:12,cx:720,x:720,footY:452,s:5.4,state:'closed',st:2.2,cyc:0,peek:0,side:1,hs:-1,cells:false,dir:-1});hint('He hides behind his shield and leans out from either side. Watch the hostage!');
 const same=()=>b.side===b.hs,hOff=()=>same()?(b.near==='civ'?78:146):92,dOff=()=>same()&&b.near==='civ'?142:74,civX=()=>b.cx+b.hs*hOff(),civR=()=>({x:civX()-26,y:456-90,w:52,h:90}),shR=()=>({x:b.cx-50,y:b.footY-112,w:100,h:110});
 b.prisoner=()=>b.cyc%2===1&&b.state!=='closed';
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;b.st-=dt;},
  phases:{closed:dt=>{{b.peek=Math.max(0,b.peek-dt*5);b.turn=(b.turn||1)-dt;if(b.pause>0)b.pause-=dt;else b.cx+=b.dir*(b.spd||110)*dt;if(b.turn<=0){b.turn=rand(0.6,2);b.dir=pick([-1,1]);b.spd=rand(70,170);if(Math.random()<0.3)b.pause=rand(0.2,0.7)}if(b.cx<250){b.cx=250;b.dir=1}if(b.cx>710){b.cx=710;b.dir=-1}if(b.st<=0&&b.peek<=0){b.state='open';b.st=1.5;b.cyc++;b.side=pick([-1,1]);b.hs=pick([-1,1]);b.near=pick(['dunn','civ']);if(b.prisoner()){const hx=b.cx+b.hs*hOff();setTimeout(()=>{if(G&&G.boss===b&&!b.dead){civSay('Help!',hx,456-90-26)}},250)}}}},
  open:dt=>{{b.peek=Math.min(1,b.peek+dt*6);if(b.st<=0){bossShoot(b,1);b.state='closed';b.st=rand(1.6,2.6)}}}},
  after:dt=>{b.x=b.cx+b.side*ease(b.peek)*dOff();b.flip=b.side<0}});
 b.draw=g=>{drawBoss(g,b,b.state==='open'?SP.bossAim[3]:SP.boss[3]);g.drawImage(SP.shield,b.cx-50,b.footY-112,100,110);if(b.prisoner())g.drawImage(SP.civ[1],civX()-30,456-90,60,90)};
 b.front=g=>{if(b.state==='open')bossRing(g,b,b.st/1.5,Math.ceil(b.st))};
 b.hit=(x,y,dmg)=>{if(b.prisoner()&&inR(x,y,civR())){pop('Careful!',x,y-20,'#fff8ec',20);return true}
  if(inR(x,y,shR())){SFX.ping();pop('Clang!',x,y-20,'#fff8ec',18);return true}
  if(b.peek>0.5&&inR(x,y,bossRect(b))){const hit=bossDamage(b,dmg,x,y);if(hit&&b.prisoner()&&b.side===b.hs){G.score+=200;pop('Clean shot! +$200',480,170,'#f2c94c',22)}if(b.hp>0&&b.hp<=6&&!b.cells){b.cells=true;pop('He opened the cells!',480,200,'#d6332a',28);b.minions=spawnMinions(['blue','red','green'],['window','pop','ground'])}return true}return false};
 return b}
/**
 * BOSS 5 — CATTLE BARON HOSS at the ranch (12 health). Rears up, throws a lasso, and starts stampedes (with a warning).
 * Shooting one of his cows fills his revenge meter and he shoots back.
 */
function bHoss(){const b=bossBase(4);Object.assign(b,{revenge:0,revMax:1,hp:12,max:12,x:300,footY:448,s:5,dir:1,rearT:4,rear:0,lassoT:6,stampT:16,warn:0,stamp:null,cowT:0.5});hint('Shoot Hoss, not his cows! Hit a cow and he shoots back.');
 const saddle=()=>b.footY-14*b.s+3*b.s-(b.rear>0?16:0);
 const riderR=()=>({x:b.x-6*b.s,y:saddle()-11*b.s,w:12*b.s,h:11*b.s});
 const horseR=()=>({x:b.x-11*b.s,y:b.footY-12*b.s,w:22*b.s,h:12*b.s});
 b.onCowShot=()=>{if(b.revenge>0)return;b.revenge=b.revMax=rand(0.6,1.0);pop('Leave my cattle alone!',b.x,b.footY-150,'#d6332a',22)};
 b.update=BOSS_AI.brain(b,{before:dt=>{b.t+=dt;if(b.revenge>0){b.revenge-=dt;if(b.revenge<=0){b.revenge=0;bossShoot(b,1)}}},
  attacks:[
  ['ride',dt=>{if(b.rear>0){b.rear-=dt}else{b.turn=(b.turn||1)-dt;if(b.pause>0)b.pause-=dt;else b.x+=b.dir*(b.spd||130)*dt;if(b.turn<=0){b.turn=rand(0.7,2.2);b.dir=pick([-1,1]);b.spd=rand(90,210);if(Math.random()<0.25)b.pause=rand(0.2,0.6)}if(b.x>690)b.dir=-1;if(b.x<270)b.dir=1;b.rearT-=dt;if(b.rearT<=0){b.rear=1.2;b.rearT=rand(5,7)}}b.flip=b.dir<0;}],
  ['cows',dt=>{b.cowT-=dt;if(b.cowT<=0&&G.cows.filter(c=>c.state==='jump').length<3){b.cowT=rand(0.5,1.3);const d=Math.random()<.5?1:-1,y=rand(470,500);G.cows.push({x:d>0?-70:W+70,footY:y,s:5+(y-470)/40,dir:d,vx:d*rand(150,230),state:'jump',t:rand(0,2),fr:0,frT:0,jy:0})}}],
  ['lasso',dt=>{b.lassoT-=dt;if(b.lassoT<=0&&!b.stamp&&b.warn<=0){b.lassoT=rand(6.5,8.5);const x0=b.x,y0=saddle()-30;G.proj.push(makeProj({kind:'lasso',x0,y0,dur:1.7,update(dt){this.t+=dt;if(this.t>=this.dur){if(G.phase==='boss'){G.coverT=0;G.coverTarget=0;hurt(1,'lasso');pop('Lassoed!',480,300,'#d6332a',30)}return false}return true},pos(){const f=this.t/this.dur;return{x:lerp(this.x0,480,f),y:lerp(this.y0,380,f),r:14+f*80}},hit(x,y){const p=this.pos();if(Math.hypot(x-p.x,y-p.y)<p.r+6){pop('Rope cut!',p.x,p.y,'#f2c94c',22);SFX.ping();return'kill'}return false},draw(g){const p=this.pos();g.strokeStyle='#c9a46a';g.lineWidth=3;g.beginPath();g.moveTo(b.x,saddle()-20);g.lineTo(p.x,p.y+p.r);g.stroke();g.lineWidth=4+this.t*4;g.beginPath();g.ellipse(p.x,p.y,p.r,p.r*0.7,0,0,7);g.stroke()}}))}}],
  ['stampede',dt=>{b.stampT-=dt;if(b.stampT<=0&&!b.stamp&&b.warn<=0){b.warn=1.6;b.stampT=rand(16,20)}if(b.warn>0){b.warn-=dt;if(b.warn<=0){b.stamp={hitDone:false,t:0};for(let k=0;k<7;k++){const y=rand(430,525);G.cows.push({x:1020+k*95,footY:y,s:5.5+(y-430)/60,dir:-1,state:'stampede',fr:0,frT:0})}SFX.moo()}}if(b.stamp){b.stamp.t+=dt;const herd=G.cows.filter(c=>c.state==='stampede');if(!b.stamp.hitDone&&herd.some(c=>Math.abs(c.x-480)<40)){if(playerExposed()){hurt(1,'trample');pop('Trampled!',480,330,'#d6332a',30)}b.stamp.hitDone=true}if(!herd.length||b.stamp.t>5)b.stamp=null}}]]});
 b.draw=g=>{g.save();const s=b.s,fl=bossFlash(b);if(b.rear>0){g.translate(b.x,b.footY);g.rotate(b.flip?0.32:-0.32);g.translate(-b.x,-b.footY)}
  g.save();if(b.flip){g.translate(b.x*2,0);g.scale(-1,1)}g.drawImage(fl?whiteOf(SP.p.horseSide):SP.p.horseSide,b.x-11*s,b.footY-14*s,22*s,14*s);g.restore();
  const sy=b.footY-14*s+3*s;g.save();if(b.flip){g.translate(b.x*2,0);g.scale(-1,1)}g.drawImage(fl?whiteOf(SP.boss[4]):SP.boss[4],0,0,16,13,b.x-8*s,sy-13*s,16*s,13*s);g.restore();
  g.restore()};
 b.front=g=>{if(b.warn>0)bigText(g,'STAMPEDE! Duck!','#d6332a',200,52);if(b.revenge>0)bossRing(g,b,b.revenge/b.revMax,1,b.x,saddle()-12*b.s-18)};
 b.hit=(x,y,dmg)=>{const r=riderR();if(inR(x,y,r)){if(bossDamage(b,dmg,null,null)&&b.holes.length<14)b.holes.push({u:(x-b.x)/b.s*(b.flip?-1:1),v:(y-r.y)/b.s});return true}
  if(inR(x,y,horseR())){pop('Not the horse!',x,y-20,'#fff8ec',16);return true}return false};
 return b}


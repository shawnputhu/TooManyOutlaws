/* ---------- boss death animations ---------- */
/** Draws a 16 × 20 sprite with its feet at (x, fy), scale s; options: rot (turn), flip, sx (squash sideways, e.g. spinning), alpha (fade). */
function drawSprAt(g,spr,x,fy,s,o){o=o||{};g.save();g.translate(x,fy);if(o.rot)g.rotate(o.rot);g.scale((o.flip?-1:1)*(o.sx==null?1:o.sx),1);if(o.alpha!=null)g.globalAlpha=o.alpha;g.drawImage(spr,-8*s,-20*s,16*s,20*s);g.restore()}
/** A hat on its own (flying off a beaten boss): crown, band and brim in the boss's colours, turned by rot. */
function drawHat(g,x,y,s,rot,o){g.save();g.translate(x,y);g.rotate(rot||0);g.fillStyle=o.hat;g.fillRect(-2*s,-2*s,4*s,2*s);g.fillStyle=o.band||o.hat;g.fillRect(-2*s,-1*s,4*s,s);g.fillStyle=o.brim||o.hat;const bw=o.wide?6:5;g.fillRect(-bw*s,0,bw*2*s,s);g.restore()}
/** A dark silhouette copy of a sprite (made once), for shadows and falling-away shapes. */
function blackOf(spr){if(!spr._b){const c=document.createElement('canvas');c.width=spr.width;c.height=spr.height;const g=c.getContext('2d');g.drawImage(spr,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#2b2422';g.fillRect(0,0,c.width,c.height);spr._b=c}return spr._b}
/** Three little stars circling a dazed head. */
function stars(g,x,y,t){for(let k=0;k<3;k++){const a=t*4+k*2.1,sx=x+Math.cos(a)*18,sy=y+Math.sin(a)*6;g.fillStyle='#f2c94c';g.beginPath();g.moveTo(sx,sy-6);g.lineTo(sx+2,sy-2);g.lineTo(sx+6,sy);g.lineTo(sx+2,sy+2);g.lineTo(sx,sy+6);g.lineTo(sx-2,sy+2);g.lineTo(sx-6,sy);g.lineTo(sx-2,sy-2);g.closePath();g.fill()}}
/** A smooth 0 → 1 curve that holds at 0 before the start and 1 after the end. */
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
/**
 * Each boss's knock-out animation, in stage order. Each entry sets how long it lasts (dieDur), and the drawing (dieDraw)
 * and update (dieUpd) to run while it plays. b.dt = seconds into the animation.
 */
const DEATHS=[
 // Boss 1, Mad Dog: hit behind his crates, he spins on the spot, teeters, then topples over and smashes the crates in front of
 // him on the way down. Timeline (s): 0–0.9 spin (hat off at 0.3) · 0.9–1.12 teeters the other way (anticipation) ·
 // 1.12–1.47 falls · the crates go one by one as he comes through them · 1.47 slams down and bounces.
 b=>{b.dieDur=3.6;const o=BOSSDEF[0].o,x=b.x,s=b.s,fy=b.footY,CR=MD_COVER.crate,TOP=fy-CR,SPIN=0.9,TIP=1.12,DOWN=1.47,dy0=b.dy||0;
  const d=x>480?-1:1;                                        // he falls towards the middle, so there are always crates under him
  const cx=c=>c.tx+CR/2,reach=c=>(cx(c)-x)*d;                // how far along his fall a crate sits
  // the crates he lands on: from his own feet to his head. His head comes through first, so the far one breaks first
  const under=b.wall.filter(c=>reach(c)>-CR*0.6&&reach(c)<20*s+4).sort((p,q)=>reach(q)-reach(p));
  under.forEach((c,i)=>{c.breakAt=DOWN-0.13+i*0.055});
  let slam=false;
  b.dieUpd=dt=>{b.wall.forEach(c=>{if(c.squash>0)c.squash=Math.max(0,c.squash-dt*5)});
   for(const c of under)if(!c.broken&&b.dt>=c.breakAt){c.broken=true;crateBreak(cx(c),TOP+CR/2,CR*1.25);G.shake=Math.max(G.shake||0,7)}
   if(!slam&&b.dt>=DOWN){slam=true;WOOD_SND.slam();vib(40);G.shake=Math.max(G.shake||0,12);b.wall.forEach(c=>{if(!c.broken)c.squash=1});   // the crates still standing jump
    for(let k=0;k<4;k++)/* a little dust at each end, so the planks can be seen flying */G.fx.push({k:'puff',x:x+d*(k%2?20*s+12:-16)+rand(-8,8),y:fy+rand(4,14),t:rand(-0.1,0),big:0})}};
  b.dieDraw=g=>{const t=b.dt;let rot=0,sx=1,sq=0;
   if(t<SPIN)sx=Math.cos(t*22);
   else if(t<TIP)rot=-0.16*Math.sin((t-SPIN)/(TIP-SPIN)*Math.PI/2);                          // leans back before he goes
   else if(t<DOWN){const f=(t-TIP)/(DOWN-TIP);rot=-0.16+(Math.PI/2+0.16)*f*f}              // falls faster and faster
   else{const q=t-DOWN;rot=Math.PI/2-Math.abs(Math.sin(q*13))*0.13*Math.exp(-q*7);sq=Math.max(0,1-q*6)*0.12}   // slams, bounces, settles
   // his men duck out of sight
   b.cm.forEach(m=>{if(m.dead||t>0.3)return;g.save();g.beginPath();g.rect(0,0,960,TOP+2);g.clip();g.imageSmoothingEnabled=false;g.drawImage(SP.enemy[m.tier].stand||SP.enemy[m.tier].aim,m.x-6*s,fy-18*s+m.dy+t*400,12*s,18*s);g.restore()});
   g.save();if(!under[under.length-1].broken){g.beginPath();g.rect(0,0,960,fy);g.clip()}                 // his boots stay hidden until the crate at his feet goes
   g.translate(x,fy);g.scale(1+sq,1-sq);g.translate(-x,-fy);
   drawSprAt(g,t>0.3?SP.bossNoHat[0]:SP.boss[0],x,fy+dy0*Math.max(0,1-t/0.12),s,{rot:rot*d,sx});g.restore();
   b.wall.forEach(c=>{if(!c.broken)b.drawCrate(g,c)});                                       // in front of him, until he comes through them
   if(t>0.3){const f=Math.min(1,(t-0.3)/1.6),hx=lerp(x,x-d*(CR*1.2+9*s),f),hy=lerp(fy-19*s,fy+6,f)-Math.sin(f*Math.PI)*230;drawHat(g,hx,hy,s,f<1?t*9:0.1,o)}}},
 // Boss 2, Long Rifle Lou: falls from the water tower into the trough.
 b=>{b.dieDur=3.8;const tp=(G.st.props||[]).find(p=>p[0]==='trough'),tr=tp?propRect(tp):{x:445,y:354,w:70,h:30},cx=tr.x+tr.w/2,top=tr.y;b.layer='mid';b.sortY=(tp?tp[2]:384)-1;const x0=b.x,y0=b.footY+b.dy,s0=b.s;let splashed=false;tone(1800,1.3,'sine',0.07,420);
  b.dieUpd=()=>{if(!splashed&&b.dt>=1.3){splashed=true;noise(0.8,900,0.5);for(let k=0;k<14;k++)G.fx.push({k:'puff',x:cx+rand(-40,40),y:top+rand(-30,10),t:rand(-0.2,0),big:0})}};
  b.dieDraw=g=>{const t=b.dt;if(t<1.3){const f=t/1.3;drawSprAt(g,SP.boss[1],lerp(x0,cx,f),lerp(y0,top+12,f)-Math.sin(f*Math.PI)*90,lerp(s0,3.6,f),{rot:t*8})}};
  b.dieFront=g=>{const t=b.dt;if(t<1.3)return;const s=3.6,k=Math.sin(t*12)*2,wl=top+5;g.fillStyle='#2b1d14';g.fillRect(cx-13,wl-28+k,2*s,28-k);g.fillRect(cx+5,wl-26-k,2*s,26+k);g.fillStyle='#4a3b30';g.fillRect(cx-14,wl-31+k,2*s+2,3*s);g.fillRect(cx+4,wl-29-k,2*s+2,3*s);g.fillStyle='#1a1a1a';g.fillRect(cx-14,wl-31+k,2*s+2,3);g.fillRect(cx+4,wl-29-k,2*s+2,3);g.fillStyle='rgba(111,176,216,0.9)';g.fillRect(cx-18,wl,36,3);if(t<2.4){g.fillStyle='rgba(111,176,216,0.8)';for(let q=0;q<10;q++){const a=q/10*Math.PI,r=(t-1.3)*120;g.fillRect(cx+Math.cos(a)*r*1.4,top-Math.sin(a)*r+(t-1.3)*(t-1.3)*200,5,9)}}}},

 // Boss 3, Silas Crow: the bell rings as he falls from the tower, and a flock of crows bursts out.
 b=>{b.dieDur=4.6;const x=b.x,fy=b.footY,s=b.s,gy=432;SFX.bell();G.crows.length=0;const cr=[];for(let k=0;k<9;k++)cr.push({sx:k%2?-40:W+40,sy:rand(60,300),ox:rand(-30,30),oy:rand(-60,10),dx:(k%2?-1:1)*rand(250,400)});let dropped=false,landed=false;
  b.dieUpd=()=>{if(!dropped&&b.dt>2.5){dropped=true;caw();pop('Oops!',x,fy-150,'#fff8ec',22)}if(!landed&&b.dt>3.25){landed=true;SFX.boom();G.shake=10;for(let k=0;k<8;k++)G.fx.push({k:'puff',x:x+rand(-50,50),y:gy-rand(0,20),t:rand(-0.1,0)})}};
  b.dieDraw=g=>{const t=b.dt,up=t>1.6?Math.min(1,(t-1.6)/0.9)*130:0,wob=t<0.8?Math.sin(t*30)*0.12:0;
   if(t<2.5)drawSprAt(g,SP.boss[2],x,fy-up,s,{rot:wob+(t>1.6?Math.sin(t*12)*0.1:0)});else{const f=Math.min(1,(t-2.5)/0.75),y=lerp(fy-130,gy,f*f),sc=lerp(s,4.6,f);drawSprAt(g,SP.boss[2],x,y,sc,{rot:f<1?(t-2.5)*9:Math.PI/2})}
   cr.forEach((c,k)=>{if(t<0.7)return;const f=ease((t-0.7)/0.9);let cx=lerp(c.sx,x+c.ox,f),cy=lerp(c.sy,fy-30+c.oy,f)-up;if(t>2.5){const q=t-2.5;cx+=c.dx*q;cy-=200*q}const sp=(t*8+k)%2<1?SP.p.crowA:SP.p.crowB;g.drawImage(sp,cx-20,cy-12,40,25)})}},
 // Boss 4, Deputy Dunn: his shield clangs down and he groans as he falls.
 b=>{b.dieDur=4.6;const d=b.side||1,cx=b.cx,fy=b.footY,s=b.s,x0=b.x,X=cx+d*44;b.sortY=999;let clang=false,groan=false;
  b.dieUpd=()=>{if(!clang&&b.dt>1.62){clang=true;SFX.ping();tone(300,0.45,'square',0.14,110);tone(620,0.3,'triangle',0.08,300);tone(70,0.55,'sine',0.7,32);noise(0.45,240,0.75);G.shake=14;for(let k=0;k<12;k++)G.fx.push({k:'puff',x:cx+d*(50+rand(0,115)),y:fy-rand(0,16),t:rand(-0.15,0)})}
   if(!groan&&b.dt>2.05){groan=true;const v=BVOICE[3];voice({f0:v.f0*0.95,fm:v.fm,dur:1.4,curve:[1.05,1.0,0.88,0.74,0.62],v:v.v,vol:0.42,rasp:v.rasp+0.15,trem:v.trem,vib:0.03})}};
  b.dieDraw=g=>{const t=b.dt,bx=t<0.25?lerp(x0,X,t/0.25):X;drawSprAt(g,SP.boss[3],bx,fy,s,{rot:d*ease((t-0.25)/0.45)*Math.PI/2,flip:d<0});
   let r=0;if(t>0.55&&t<1.3){const f=(t-0.55)/0.75;r=Math.sin(f*Math.PI*2.5)*0.07*(1-f*0.4)}else if(t>=1.3){const f=Math.min(1,(t-1.3)/0.32);r=f*f*Math.PI/2}
   g.save();g.translate(cx+d*50,fy);g.rotate(r*d);g.drawImage(SP.shield,d>0?-100:0,-110,100,110);g.restore();
   if(t>1.7){const f=t-1.7,bx2=cx-d*f*230,by=Math.min(fy-6,fy-80+f*f*400-f*200);g.save();g.translate(bx2,by);g.rotate(f*8);g.fillStyle='#f2c94c';g.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,rad=k%2?6:15;g.lineTo(Math.cos(a)*rad,Math.sin(a)*rad)}g.closePath();g.fill();g.strokeStyle='#b5871f';g.lineWidth=2;g.stroke();g.restore()}}},
 // Boss 5, Hoss: knocked down, and his cows run.
 b=>{b.dieDur=3.8;const x=b.x,fy=b.footY,s=b.s,dir=x<480?1:-1;let cows=false;
  b.dieUpd=()=>{if(!cows&&b.dt>1.1){cows=true;for(let k=0;k<3;k++){const y=rand(455,495);G.cows.push({x:-60-k*90,footY:y,s:5+(y-455)/40,dir:1,state:'trot',fr:0,frT:0})}}};
  b.dieDraw=g=>{const t=b.dt,hx=t<0.5?x:x-dir*(t-0.5)*260,rear=t<0.5?-0.5*Math.sin(t/0.5*Math.PI):0;g.save();g.translate(hx,fy);g.rotate(rear);g.translate(-hx,-fy);g.save();if(dir>0){g.translate(hx*2,0);g.scale(-1,1)}g.drawImage(SP.p.horseSide,hx-11*s,fy-14*s,22*s,14*s);g.restore();g.restore();
   if(t<0.3)drawSprAt(g,SP.boss[4],x,fy-9*s,s);else{const f=(t-0.3);drawSprAt(g,SP.boss[4],x+dir*f*380,fy-9*s-f*520+f*f*260,s,{rot:f*10})}}},
 // Boss 6, the Conductor: tumbles off the train and drops behind as it pulls away.
 b=>{b.dieDur=4.6;const T0=trainGeo(),tx0=b.tx,ry0=(b.footY-T0.base)/T0.ts;let plop=false,w2=false;
  b.dieUpd=dt=>{if(!plop&&b.dt>1.45){plop=true;SFX.whistle();G.shake=6;noise(0.5,500,0.35);tone(140,0.25,'square',0.12,70);const T=trainGeo(),sx=T.sx(311),sy=T.base-39*T.ts;for(let k=0;k<12;k++)G.fx.push({k:'puff',x:sx+rand(-24,24),y:sy-rand(0,50),t:rand(-0.25,0),big:k%3?0:1})}if(!w2&&b.dt>3.2){w2=true;SFX.whistle()}};
  b.dieDraw=g=>{const T=trainGeo(),s=T.ts*1.15,t=b.dt,stx=T.sx(311),capY=T.base-39*T.ts,x0=T.sx(tx0),y0=T.base+ry0*T.ts;
   if(t<0.5){drawSprAt(g,SP.boss[5],x0+Math.sin(t*30)*3,y0,s,{rot:Math.sin(t*18)*0.18})}
   else if(t<1.45){const f=(t-0.5)/0.95;drawSprAt(g,SP.boss[5],lerp(x0,stx,f),lerp(y0,capY-10*s,f)-Math.sin(f*Math.PI)*150,s,{rot:f*Math.PI*3})}
   else{const k=Math.sin(t*16)*0.14,sink=Math.min(1,(t-1.45)/0.15);g.save();g.beginPath();g.rect(0,0,W,capY);g.clip();g.translate(stx,capY+(1-sink)*-30);g.rotate(Math.PI+k);g.drawImage(SP.boss[5],-8*s,-12*s,16*s,20*s);g.restore()}}},
 // Boss 7, Lily: her Petals vanish in puffs of smoke and she falls.
 b=>{b.dieDur=3.8;const x=b.x,s=b.s;for(const c of b.copies||[])if(!c.real&&c.alive)G.fx.push({k:'puff',x:c.x,y:b.HI-60,t:0,big:1});const cards=[];for(let k=0;k<50;k++)cards.push({vx:rand(-260,260),vy:rand(-620,-280),r:rand(0,6),d:rand(0,0.5)});
  let thump=false;b.dieUpd=()=>{if(!thump&&b.dt>1.15){thump=true;G.shake=6;tone(110,0.25,'sine',0.5,50);noise(0.25,500,0.35);for(let k=0;k<6;k++)G.fx.push({k:'puff',x:x+rand(-60,60),y:306-rand(0,10),t:rand(-0.1,0)})}};
  b.dieDraw=g=>{const t=b.dt;g.save();g.beginPath();g.rect(0,0,W,313);g.clip();if(t<0.5)drawSprAt(g,SP.boss[6],x,b.HI,s,{rot:Math.sin(t*20)*0.05});else{const f=ease((t-0.5)/0.4),d=Math.max(0,t-0.75);drawSprAt(g,SP.boss[6],x-f*4*s,b.HI+d*d*900+f*10,s,{rot:-f*1.3})}
   if(t>1.35&&t<2.3){const k=Math.sin((t-1.35)/0.95*Math.PI),by=313-k*52,c=BOSSDEF[6].o.boots,kk=Math.sin(t*18)*6;g.fillStyle='#6a2a80';g.fillRect(x+8,by+12+kk,14,44);g.fillRect(x+30,by+18-kk,14,40);g.fillStyle=c;g.fillRect(x+5,by+kk,20,16);g.fillRect(x+27,by+6-kk,20,16)}g.restore();
   if(t>1.2){const tt=Math.min(1,(t-1.2)/1.4),cx=x+Math.sin(tt*9)*30,cy=lerp(150,326,tt);g.save();g.translate(cx,cy);g.rotate(tt<1?Math.sin(tt*12)*0.6:0.15);g.fillStyle='#ffffff';g.fillRect(-9,-12,18,24);g.strokeStyle='#5a2a6a';g.lineWidth=1.5;g.strokeRect(-9,-12,18,24);heartPath(g,0,0,0.18);g.fillStyle='#c0392b';g.fill();g.restore()}};
  b.dieFront=g=>{const t=b.dt;for(const c of cards){const tt=t-c.d;if(tt<0)continue;const cx=x+c.vx*tt,cy=b.HI-12*s+c.vy*tt+500*tt*tt;g.save();g.translate(cx,cy);g.rotate(c.r+tt*6);g.fillStyle='#ffffff';g.fillRect(-6,-8,12,16);g.fillStyle='#c0392b';g.fillRect(-2,-2,4,4);g.restore()}}},
 // Boss 8, Pinhead Larry: a last stick of dynamite goes off.
 b=>{b.dieDur=4.4;const x=b.x,fy=b.footY,s=b.s;let boom=false;
  let huh=false,oops=false,groan=false;b.dieUpd=()=>{if(!huh&&b.dt>0.15){huh=true;sayAt('Huh?',null,null,BVOICE[7])}if(!oops&&b.dt>0.75){oops=true;sayAt('Oops.',null,null,BVOICE[7])}if(!boom&&b.dt>1.35){boom=true;SFX.boom();G.shake=14;G.fx.push({k:'boom',x:x+5*s,y:fy-10*s,t:0})}if(!groan&&b.dt>1.8){groan=true;bossScream(7)}};
  b.dieDraw=g=>{const t=b.dt;if(t<1.35){drawSprAt(g,SP.bossAim[7],x,fy,s);if(t*10%2<1){g.fillStyle='#f2c94c';g.beginPath();g.arc(x+6*s,fy-14*s,5,0,7);g.fill()}pop&&0;return}
   const rot=ease((t-2.8)/0.5)*Math.PI/2;drawSprAt(g,blackOf(SP.boss[7]),x,fy,s,{rot});if(rot<0.3){g.fillStyle='#ffffff';g.fillRect(x-3*s,fy-16*s,s,s);g.fillRect(x+1*s,fy-16*s,s,s)}
   for(let k=0;k<3;k++){const ph=(t*0.9+k*0.33)%1;g.fillStyle=`rgba(90,90,90,${0.6*(1-ph)})`;g.beginPath();g.arc(x+Math.sin(ph*6+k)*6,fy-20*s-ph*60,6+ph*12,0,7);g.fill()}};
  b.dieFront=g=>{if(b.dt>0.15&&b.dt<0.75)outlined(g,'Huh?',x+8*s,fy-24*s,24,'#fff8ec');else if(b.dt>=0.75&&b.dt<1.35)outlined(g,'Oops.',x+8*s,fy-24*s,24,'#fff8ec')}},
 // Boss 9, Dirty Dan: the final knock-out.
 b=>{b.dieDur=4.8;const x=b.x,fy=b.footY,s=b.s,o=BOSSDEF[8].o;b.dy=0;
  b.dieDraw=g=>{const t=b.dt,sway=t<1.6?Math.sin(t*4)*0.18:0,fall=-ease((t-1.6)/1.4)*Math.PI/2;drawSprAt(g,t>1.5?SP.bossNoHat[8]:SP.boss[8],x,fy,s,{rot:sway+fall});
   [[-1,0],[1,0.1]].forEach(([side,d])=>{const f=clamp((t-0.3-d)/0.5,0,1);g.fillStyle='#6b727c';g.save();g.translate(x+side*7*s,lerp(fy-9*s,fy-4,f*f));g.rotate(f*side*1.5);g.fillRect(-10,-3,20,6);g.fillStyle='#3a2414';g.fillRect(side>0?-10:4,0,6,10);g.restore()});
   if(t>1.5){const f=Math.min(1,(t-1.5)/2.0);drawHat(g,x-f*70,lerp(fy-19*s-40,fy-6,f)-Math.sin(f*Math.PI)*90,s,f<1?t*3:0.2,o)}};
  b.dieFront=g=>{const t=b.dt;if(t<1.4){g.fillStyle=`rgba(200,30,20,${0.35*(1-t/1.4)*FLASHK()})`;g.fillRect(0,0,W,H)}}}
];


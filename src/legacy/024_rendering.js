/* ---------- rendering ---------- */
let BTNS=[],MENUBG=null,HOVER=false,UIHOLES=[],UIKEY='';
function button(g,x,y,w,h,label,cb,o){o=o||{};const hov=!o.disabled&&mx>=x&&mx<=x+w&&my>=y&&my<=y+h;rr(g,x,y,w,h,o.r!=null?o.r:Math.min(h/2,22));g.fillStyle=o.disabled?'#e7dcc8':hov?'#ffe9c2':(o.fill||'#fff8ec');g.fill();g.lineWidth=2.5;g.strokeStyle=o.disabled?'#b8a88a':'#7a4b22';g.stroke();
 if(o.sub){txt(g,label,x+w/2,y+h/2-9,o.size||17,o.disabled?'#a8987a':'#4a2c14');sans(g,o.sub,x+w/2,y+h/2+13,12,o.disabled?'#a8987a':'#7a5a3a')}else txt(g,label,x+w/2,y+h/2+1,o.size||18,o.disabled?'#a8987a':'#4a2c14');
 if(!o.disabled)BTNS.push({x,y,w,h,cb,quiet:o.quiet})}
function clickUI(){for(const b of BTNS.slice().reverse()){if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h){if(!b.quiet){uiShot();UIHOLES.push({x:mx,y:my,t:performance.now()});if(UIHOLES.length>8)UIHOLES.shift()}const before=MODE;b.cb();if(before==='debug'&&MODE!=='debug'&&MODE!=='menu')DBG.from=true;return true}}return false}
function outlined(g,s,x,y,size,col,align){g.save();g.font=`${size}px ${RYE}`;g.textAlign=align||'center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=Math.max(3,size/6);g.strokeStyle='#3a2414';g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y);g.restore()}

function render__core(){
 ctx.setTransform(K,0,0,K,0,0);ctx.imageSmoothingEnabled=false;BTNS=[];
 if(needRotate()){ctx.fillStyle='#2b1d14';ctx.fillRect(0,0,W,H);outlined(ctx,'Turn your phone sideways',480,250,46,'#f6e7c8');sans(ctx,'Too Many Outlaws plays in landscape.',480,310,20,'#f6e7c8');return}
 if(SPLASH){drawSplash(ctx);drawCrosshair(ctx);return}
 if(needGate()){drawGate(ctx);if(TCONF){drawTConf(ctx);drawCrosshair(ctx)}return}
 if(MODE==='menu'){drawMenu(ctx);drawDebugLink(ctx)}
 else if(MODE==='debug')drawDebug(ctx);
 else if(MODE==='ending')drawEnding(ctx);
 else if(MODE==='shop')drawShop(ctx);
 else if(MODE==='journal')drawJournal(ctx);
 else if(MODE==='daily')drawDaily(ctx);
 else if(MODE==='rushResult')drawRushRes(ctx);
 else if(MODE==='title')drawMap(ctx);
 else if(MODE==='trail')drawTrail(ctx);
 else if(MODE==='gunsmith')drawGunsmith(ctx);
 else if(MODE==='loadout')drawLoadout(ctx);
 else if(MODE==='hotel')drawHotel(ctx);
 else if(MODE==='treasure')drawTreasure(ctx);
 else{renderPlay(ctx);if(MODE==='countdown')drawCountdown(ctx);else if(MODE==='poster'||MODE==='claimed')drawPoster(ctx);else if(MODE==='result')drawResult(ctx);else if(MODE==='fail')drawFail(ctx);else if(PAUSED){drawPauseMenu(ctx);drawDebugPause(ctx)}if(MODE==='play'&&G&&G.goT>0){ctx.globalAlpha=Math.min(1,G.goT*2);outlined(ctx,'Go!',480,250,110,'#f2c94c');ctx.globalAlpha=1}}
 if(IOSTIP&&TOUCH&&(MODE==='menu'||MODE==='title'))drawIosTip(ctx);
 if(MODE==='menu')DBG.from=false;
 if(MODE==='play'||PAUSED)drawTuneTag(ctx);
 if(DBG.from&&MODE!=='debug'&&MODE!=='menu'&&!PAUSED)drawDebugBack(ctx);
 drawBubs(ctx);
 {const now=performance.now(),key=MODE+PAUSED+PAUSEVIEW+(DBG.page||'');if(key!==UIKEY){UIKEY=key;for(const h of UIHOLES)h.t=Math.min(h.t,now-1350)}UIHOLES=UIHOLES.filter(h=>now-h.t<1600);for(const h of UIHOLES){const a=Math.min(1,(1600-(now-h.t))/500);ctx.globalAlpha=a;bulletHole(ctx,h.x,h.y,5);ctx.strokeStyle='rgba(43,29,20,0.6)';ctx.lineWidth=1.5;ctx.beginPath();for(let k=0;k<6;k++){const an=k*1.05+h.x;ctx.moveTo(h.x+Math.cos(an)*7,h.y+Math.sin(an)*7);ctx.lineTo(h.x+Math.cos(an)*13,h.y+Math.sin(an)*13)}ctx.stroke();ctx.globalAlpha=1}}
 if(CTRL)CTRLS.draw(ctx);
 if(TCONF)drawTConf(ctx);
 if(SETT)drawSettings(ctx);else if(gearVisible())drawGear(ctx);
 drawCrosshair(ctx)}

// home screen: see 16_trail.js
function tallHat(g,x,top,s,c,band){g.fillStyle=c;g.fillRect(x-2*s,top-4*s,4*s,6*s);g.fillStyle='rgba(255,255,255,0.12)';g.fillRect(x-2*s,top-4*s,s,6*s);g.fillStyle=band;g.fillRect(x-2*s,top+0.8*s,4*s,s);g.fillStyle=c;g.fillRect(x-6*s,top+2*s,12*s,s)}
// ammo belts across the chest: one per extra hit the outlaw can take
const BAND_A=[[8,6],[7,7],[6,8],[5,9],[4,10]],BAND_B=[[3,6],[4,7],[5,8],[6,9],[7,10]];
function drawBandoliers(g,x0,top,s,n){for(const B of n>=2?[BAND_A,BAND_B]:[BAND_A])for(const[cx,cy]of B){g.fillStyle='#4a2a12';g.fillRect(x0+cx*s,top+cy*s,s,s);g.fillStyle='#e0b33a';g.fillRect(x0+(cx+0.3)*s,top+(cy+0.15)*s,s*0.4,s*0.55);g.fillStyle='#fff1b0';g.fillRect(x0+(cx+0.3)*s,top+(cy+0.15)*s,s*0.4,s*0.15)}}
function drawEnemy__core(g,e){if(e.jumper&&(e.prone||e.state==='jump'||e.state==='fall')){drawJumper(g,e);return}const pose=(e.patrol||e.walking)&&(e.state==='active'||e.state==='flee')?(e.fr?'walk1':'walk2'):(e.state==='active'&&e.timer<0.6?'aim':'stand');const spr=(e.tall?(e.bottle?SP.enemyBNH:SP.enemyNH):(e.bottle?SP.enemyB:SP.enemy))[e.tier][pose],top=eTop(e),w=12*e.s,h=18*e.s,x0=e.x-6*e.s;
 g.save();if(e.clip){g.beginPath();g.rect(e.clip.x,e.clip.y,e.clip.w,e.clip.h);g.clip()}
 let a=1;if(e.hideDist===0&&e.state!=='dying')a=e.rise;if(e.state==='dying')a=Math.max(0,1-e.t/0.7);g.globalAlpha=a;const dy=e.state==='dying'?e.t*40:0;
 if(e.lean){g.translate(e.x,e.footY);g.rotate(e.lean);g.translate(-e.x,-e.footY)}if(e.dir<0){g.translate(e.x*2,0);g.scale(-1,1)}drawSpr(g,spr,x0,top+dy,w,h,e.smooth);if(e.blinkT>0&&e.state!=='dying')drawBlink(g,x0,top+dy,e.s,e.tier);if(e.band>0)drawBandoliers(g,x0,top+dy,e.s,e.band);if(e.hatOn)tallHat(g,e.x,top+dy,e.s,TIERS[e.tier].hat,TIERS[e.tier].band);for(const hl of e.holes)bulletHole(g,e.x+hl.u*e.s,top+dy+hl.v*e.s,Math.max(2.5,e.s*0.85));g.restore()}
function drawEnemyRing__core(g,e){if(e.state!=='active'&&!(e.state==='appear'&&e.rise>0.6))return;let y=eTop(e)-14-(e.hatOn?4.5*e.s:0);if(e.clip)y=Math.min(y,e.clip.y-14);if(e.stun>0){const t=performance.now()/1000;for(let k=0;k<3;k++){const a=t*5+k*2.1,sx=e.x+Math.cos(a)*e.s*4,sy=eTop(e)+Math.sin(a)*e.s*1.2;g.fillStyle='#f2c94c';g.beginPath();for(let q=0;q<10;q++){const an=q*Math.PI/5-Math.PI/2,r=q%2?2.5:6;g.lineTo(sx+Math.cos(an)*r,sy+Math.sin(an)*r)}g.closePath();g.fill()}g.globalAlpha=0.8;ring(g,e.x,y-6,9+e.s*0.8,e.timer/e.tmax,Math.max(1,Math.ceil(e.timer)),true);g.globalAlpha=1;return}ring(g,e.x,y,9+e.s*0.8,e.timer/e.tmax,Math.max(1,Math.ceil(e.timer)),e.held)}
function drawCiv__core(g,c){const sh=c.state==='held'?Math.sin(c.t*30)*1:0;g.save();
 if(c.cow){if(c.dir<0){g.translate(c.x*2,0);g.scale(-1,1)}g.drawImage((c.state==='bolt'||c.state==='free')&&(c.t*10%2<1)?SP.p.cow2:SP.p.cow,c.x-8*c.s+sh,c.footY-10*c.s,16*c.s,10*c.s);g.restore()}
 else if(c.state==='ko'||c.state==='drag'){g.translate(c.x,c.footY);g.rotate(c.dir>0?Math.PI/2:-Math.PI/2);g.drawImage(SP.civ[c.k],-6*c.s,-18*c.s,12*c.s,18*c.s);g.restore();stars(g,c.x,c.footY-8*c.s,c.t)}
 else{if(c.state==='free'&&c.dir<0){g.translate(c.x*2,0);g.scale(-1,1)}g.drawImage(SP.civ[c.k],c.x-6*c.s+sh,c.footY-18*c.s,12*c.s,18*c.s);g.restore()}
 if(c.state==='held'){const bx=c.x,by=civTop(c)-22;rr(g,bx-26,by-12,52,22,11);g.fillStyle='#ffffff';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();txt(g,c.cow?'Moo!':'Help!',bx,by,12,'#9a1f18','center')}}
function drawCow(g,c){const spr=c.fr?SP.p.cow2:SP.p.cow;g.save();if(c.dir<0||c.state==='stampede'){g.translate(c.x*2,0);g.scale(-1,1)}g.drawImage(spr,c.x-8*c.s,c.footY-10*c.s-(c.jy||0),16*c.s,10*c.s);g.restore()}

// horseback chase: sky, slow clouds and looping mountain ranges that scroll at different speeds
function chaseSky__core(g,sc,t){const hor=328,sky=g.createLinearGradient(0,0,0,hor);sky.addColorStop(0,'#6fa8d8');sky.addColorStop(0.7,'#cfe0e6');sky.addColorStop(1,'#f8e4bc');g.fillStyle=sky;g.fillRect(0,0,W,hor+2);
 g.fillStyle='#fff1c4';g.beginPath();g.arc(760,92,30,0,7);g.fill();
 g.fillStyle='rgba(255,255,255,0.9)';for(let k=0;k<6;k++){const cx=((k*260-t*6)%1560+1560)%1560-200,cy=40+(k%3)*34;g.fillRect(cx,cy,120,14);g.fillRect(cx+24,cy-12,70,12);g.fillRect(cx+14,cy+14,96,8)}
 const K=2.1,fo=sc*0.05;g.fillStyle='#8a93b8';g.beginPath();g.moveTo(0,hor);for(let x=0;x<=W;x+=4)g.lineTo(x,hor-K*tvH(TVR.far,x/K*0.9+fo));g.lineTo(W,hor);g.closePath();g.fill();
 g.fillStyle='#eef0f6';for(let x=0;x<=W;x+=4){const h=tvH(TVR.far,x/K*0.9+fo);if(h>60)g.fillRect(x,hor-K*h,4,K*(h-60)*0.9)}
 const mo=sc*0.16;g.fillStyle='#b8693c';g.beginPath();g.moveTo(0,hor);for(let x=0;x<=W;x+=4)g.lineTo(x,hor-K*tvH(TVR.mid,x/K+mo));g.lineTo(W,hor);g.closePath();g.fill();
 g.fillStyle='rgba(122,58,30,0.55)';for(let x=0;x<=W;x+=4){const h=tvH(TVR.mid,x/K+mo);g.fillRect(x,hor-K*h*0.45,4,K*h*0.45)}
 const so=sc*0.32;for(let k=0;k<3;k++){const x=((k*900-so)%2700+2700)%2700-400;if(x>-380&&x<W+20){g.fillStyle='#a2552e';g.fillRect(x,hor-70,260,70);g.fillRect(x-24,hor-40,308,40);g.fillStyle='#c97a45';g.fillRect(x,hor-70,260,7)}}}
function drawChaseBack(g){const c=G.chase;chaseSky(g,c.scroll,G.t);
 g.fillStyle='#d9b77e';g.fillRect(0,326,W,214);g.fillStyle='#c49a5e';for(let i=0;i<12;i++){const y=344+i*16,x=((i*173-c.scroll*(0.7+i*0.1))%1200+1200)%1200-120;g.fillRect(x,y,70+i*5,3)}
 const T=trainGeo();g.fillStyle='#6e4420';g.fillRect(0,T.base-1,W,Math.max(3,T.ts));g.fillStyle='#8a8a8a';g.fillRect(0,T.base-2,W,2);
 for(let i=0;i<3;i++){const x=T.sx(i*84);if(x>W||x+80*T.ts<0)continue;g.drawImage(SP.p.car,x,T.base-38*T.ts,80*T.ts,40*T.ts)}
 const ex=T.sx(252);g.drawImage(SP.p.engine,ex,T.base-42*T.ts,80*T.ts,44*T.ts)}
function drawChaseFront(g){const c=G.chase;for(const s of c.scen){const spr=SP.p[s.k];g.save();if(s.k==='tumble'){g.translate(s.x,s.y-4*s.s);g.rotate(-s.x/30);g.drawImage(spr,-4*s.s,-4*s.s,8*s.s,8*s.s)}else g.drawImage(spr,s.x,s.y-spr.height*s.s,spr.width*s.s,spr.height*s.s);g.restore()}
 const dg=G.dodge>0?Math.sin((0.55-G.dodge)/0.55*Math.PI)*(G.dodgeDir||1):0,sk=G.skid>0?Math.sin(G.skid/0.5*Math.PI):0,hx=410+dg*170,by=400+Math.sin(c.bob)*(sk?2:7)+Math.abs(dg)*14-sk*16;g.save();g.translate(hx+99,by+66);g.rotate(0.13+dg*0.25-sk*0.12);g.transform(0.9,0,-0.12,1,0,0);{const hf=SP.p.horseFg;g.imageSmoothingEnabled=false;g.drawImage(hf,0,hf.height-2,hf.width,2,-99,64,198,140);g.drawImage(hf,-99,-66,198,132)}g.restore();g.strokeStyle='#3a2414';g.lineWidth=5;g.beginPath();g.moveTo(hx+40,by+92);g.lineTo(330,H);g.moveTo(hx+196,by+104);g.lineTo(690,H);g.stroke();
 if(sk>0){for(let i=0;i<10;i++){g.fillStyle=`rgba(201,160,100,${sk*0.8})`;g.beginPath();g.arc(300+i*40+Math.sin(i*3)*20,H-30-sk*60*((i%3)+1)/3,10+i%4*4,0,7);g.fill()}}
 if(G.dustDur>0&&G.t-G.dust0<G.dustDur+1.1){const t1=G.t-G.dust0-0.15,dur=G.dustDur,a=t1<0?0:t1<0.4?t1/0.4:t1>dur?Math.max(0,1-(t1-dur)/0.8):1,size=0.55+0.45*Math.min(1,dur/3);
  if(a>0){for(let i=0;i<46;i++){const an=(i*137.5)%360*Math.PI/180,r=40+((i*53)%170),d=(i%7)/7,age=Math.max(0,t1-d*0.3),gr=Math.min(1,age/0.5)*size,sw=Math.sin(G.t*1.5+d*6)*14;g.fillStyle=`rgba(${d>0.5?'232,210,166':'217,183,126'},${0.78*a})`;g.beginPath();g.arc(480+Math.cos(an)*r*1.7+sw+age*12,350+Math.sin(an)*r*0.75-age*10,(46+((i*31)%60))*gr*(1+age*0.12),0,7);g.fill()}
   if(G.dustT>0&&a>0.5)outlined(g,'Hidden in the dust',480,200,24,'#f6e7c8')}}}

function renderPlay__core(g){
 if(G.range){drawRange(g);return}
 g.save();if(G.shake>0.5)g.translate(rand(-G.shake,G.shake),rand(-G.shake,G.shake));if(G.bottled)bottledSway(g);
 if(G.chase)drawChaseBack(g);else{if(G.tv)drawTrainView(g,G.tv.t,tvDark());drawStageBg(g)}
 const boss=G.boss&&(G.phase==='boss'||G.phase==='done')?G.boss:null;
 for(const e of G.enemies)if(e.kind==='window'||e.kind==='door'||e.kind==='stand')drawEnemy(g,e);
 if(boss&&boss.layer==='back')boss.draw(g);
 const L=[];for(const p of G.props)L.push({y:p[2],d:()=>drawProp(g,p)});
 if(G.st.type==='interior')[24,264,504,744].forEach(x=>L.push({y:432,d:()=>drawInteriorBench(g,x)}));
 for(const e of G.enemies)if(e.kind==='ground'||e.kind==='pop')L.push({y:e.footY,d:()=>drawEnemy(g,e)});
 for(const c of G.civs)L.push({y:c.footY,d:()=>{if(c.state==='lost'){g.globalAlpha=Math.max(0,1-c.t/0.9)}drawCiv(g,c);g.globalAlpha=1}});
 for(const c of G.cows)L.push({y:c.footY+(c.state==='stampede'?100:0),d:()=>drawCow(g,c)});
 if(boss&&boss.layer==='mid')L.push({y:boss.sortY||boss.footY,d:()=>boss.draw(g)});
 const drawTk=()=>{const t=G.tk;if(!t)return;(()=>{g.save();if(t.dir<0){g.translate(t.x*2,0);g.scale(-1,1)}g.drawImage(SP.ticket[t.fr],t.x-6*t.s,t.footY-18*t.s,12*t.s,18*t.s);g.restore();const by=t.footY-18*t.s-22;rr(g,t.x-66,by-13,132,24,12);g.fillStyle='#ffffff';g.fill();g.lineWidth=2;g.strokeStyle='#2f3f5f';g.stroke();sans(g,'Tickets, please!',t.x,by,12,'#2f3f5f','center',700)})()};
 L.sort((a,b)=>a.y-b.y);for(const o of L)o.d();
 if(G.tumble){const t=G.tumble;g.save();g.translate(t.x,t.y);g.rotate(t.r);g.drawImage(SP.p.tumble,-16,-16,32,32);g.restore()}
 if(G.chase)drawChaseFront(g);
 for(const p of G.pickups){const bob=Math.sin(p.t*4)*6,bl=!p.held&&p.life*tune('life')-p.t<2&&(p.t*8%2<1);if(bl)continue;g.beginPath();g.arc(p.x,p.y+bob,26,0,7);g.fillStyle='rgba(255,248,236,0.85)';g.fill();g.lineWidth=3;g.strokeStyle='#f2c94c';g.stroke();const s=p.type==='time'&&SP.p.timeF?SP.p.timeF[Math.floor(p.t*2)%8]:SP.p[p.type],z=s.width>10?3:5;g.drawImage(s,p.x-s.width*z/2,p.y+bob-s.height*z/2,s.width*z,s.height*z)}
 for(const p of G.proj)p.draw(g);
 drawThieves(g);for(const c of G.crows){const s=(c.fr*8%2<1)?SP.p.crowA:SP.p.crowB;g.save();if(c.vx<0){g.translate(c.x*2,0);g.scale(-1,1)}g.drawImage(s,c.x-20,c.y-12,40,25);g.restore()}
 drawTk();
 if(!G.chase)drawCover(g,G);
 for(const e of G.enemies)drawEnemyRing(g,e);
 if(boss&&boss.front)boss.front(g);
 if(G.smokes)for(const sm of G.smokes){const a=Math.min(1,sm.t/0.5)*Math.min(1,(sm.life-sm.t)/(sm.life-sm.t<=0.5?0.5:1.5))*0.62;for(let k=0;k<6;k++){const an=k*1.05+sm.t*0.3,ox=Math.cos(an)*sm.r*0.45,oy=Math.sin(an)*sm.r*0.3;g.fillStyle=`rgba(205,198,186,${a})`;g.beginPath();g.arc(sm.x+ox,sm.y+oy,sm.r*0.62,0,7);g.fill()}}
 for(const f of G.fx){const k=f.t/0.35;if(f.k==='flash'){g.fillStyle=`rgba(255,230,120,${1-k})`;const r=16*(1-k)+4;g.beginPath();for(let a=0;a<8;a++){const rad=a%2?r*0.4:r,an=a*Math.PI/4;g.lineTo(f.x+Math.cos(an)*rad,f.y+Math.sin(an)*rad)}g.fill()}
  else if(f.k==='spark'){g.strokeStyle=`rgba(255,248,200,${1-k})`;g.lineWidth=2;g.beginPath();for(let a=0;a<5;a++){const an=-Math.PI*(0.15+a*0.17);g.moveTo(f.x,f.y);g.lineTo(f.x+Math.cos(an)*18*k+Math.cos(an)*4,f.y+Math.sin(an)*18*k)}g.stroke()}
  else if(f.k==='hat'){const t=f.t,hx=f.x+f.vx*t,hy=f.y+f.vy*t+700*t*t;g.save();g.globalAlpha=Math.max(0,1-Math.max(0,t-1.2)/0.4);g.translate(hx,hy);g.rotate(t*9*(f.vx<0?-1:1));tallHat(g,0,-0.5*f.s,f.s,f.col,f.band);g.restore()}
  else if(f.k==='crate'){const a=Math.max(0,1-f.t/0.9);g.save();g.globalAlpha=a;for(const b of f.bits){g.save();g.translate(f.x+b.vx*f.t,f.y+b.vy*f.t+700*f.t*f.t);g.rotate(b.r+b.vr*f.t);g.fillStyle=b.c;g.fillRect(-b.w/2,-b.h/2,b.w,b.h);g.fillStyle='rgba(60,35,15,0.6)';g.fillRect(-b.w/2,b.h/2-Math.max(1,b.h*0.25),b.w,Math.max(1,b.h*0.25));g.restore()}g.restore()}
  else if(f.k==='strap'){const s=f.s;g.save();g.globalAlpha=Math.max(0,1-f.t/0.8);g.translate(f.x+f.vx*f.t,f.y+f.t*f.t*600);g.rotate(f.t*5*f.flip);for(let q=-2;q<=2;q++){g.fillStyle='#4a2a12';g.fillRect(q*s-s/2,q*s*f.flip-s/2,s,s);g.fillStyle='#e0b33a';g.fillRect(q*s-s*0.2,q*s*f.flip-s*0.35,s*0.4,s*0.55)}g.restore()}
  else if(f.k==='dust'){g.fillStyle=`rgba(201,160,100,${0.75*(1-k)})`;g.beginPath();g.arc(f.x,f.y-k*10,7+k*16,0,7);g.fill()}
  else if(f.k==='puff'){g.fillStyle=`rgba(240,230,210,${0.7*(1-k)})`;g.beginPath();g.arc(f.x,f.y,(f.big?30:8)+k*(f.big?30:14),0,7);g.fill()}
  else if(f.k==='boom'){const q=f.t/0.6;g.fillStyle=`rgba(242,154,43,${1-q})`;g.beginPath();g.arc(f.x,f.y,20+q*120,0,7);g.fill();g.fillStyle=`rgba(255,241,176,${1-q})`;g.beginPath();g.arc(f.x,f.y,10+q*60,0,7);g.fill()}}
 for(const t of G.tracers){g.strokeStyle=t.gold?'rgba(242,201,76,0.9)':'rgba(255,255,255,0.8)';g.lineWidth=t.thin?2:3;const y0=t.y0==null?H:t.y0;g.beginPath();g.moveTo(t.x,y0);g.lineTo(lerp(t.x,t.tx,0.85),lerp(y0,t.ty,0.85));g.stroke()}
 for(const p of G.pops)popDraw(g,p)
 g.restore();
 if(G.slow){g.fillStyle='rgba(63,114,192,0.14)';g.fillRect(0,0,W,H);const gr=g.createRadialGradient(480,270,180,480,270,560);gr.addColorStop(0,'rgba(36,64,110,0)');gr.addColorStop(1,'rgba(36,64,110,0.55)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
 if(G.hurtT>0){const gr=g.createRadialGradient(480,270,160,480,270,560);gr.addColorStop(0,'rgba(214,51,42,0)');gr.addColorStop(1,`rgba(214,51,42,${G.hurtT*1.2})`);g.fillStyle=gr;g.fillRect(0,0,W,H)}
 if(G.tv){const d=tvDark();if(d>0){g.fillStyle=`rgba(10,6,4,${0.36*d})`;g.fillRect(0,0,W,H)}}
 drawTix(g);drawHUD(g)}

function drawCyl__core(g,cx,cy,gun,key,held,side){
 g.beginPath();g.arc(cx,cy,38,0,7);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2.5;g.strokeStyle=gun.empty>0?'#d6332a':'#7a4b22';g.stroke();
 if(gun.flash>0){g.beginPath();g.arc(cx,cy,44,0,7);g.strokeStyle='rgba(242,201,76,0.8)';g.lineWidth=4;g.stroke()}
 g.beginPath();g.arc(cx,cy,27,0,7);g.fillStyle='#6b727c';g.fill();
 for(let k=0;k<6;k++){const an=-Math.PI/2+k*Math.PI/3,x=cx+Math.cos(an)*15,y=cy+Math.sin(an)*15;g.beginPath();g.arc(x,y,6.5,0,7);const b=gun.mag[k];if(b){g.fillStyle=b==='gold'?'#f2c94c':'#dfe3e8';g.fill();g.lineWidth=1.5;g.strokeStyle=b==='gold'?'#b5871f':'#9aa0a8';g.stroke()}else{g.fillStyle='#2b2b2b';g.fill()}}
 g.beginPath();g.arc(cx,cy,3.5,0,7);g.fillStyle='#3a3f46';g.fill();
 const bx=side<0?100:714,bw=146,by=486,kx=side<0?112:848;
 g.beginPath();g.arc(kx,458,12,0,7);g.fillStyle=held?'#e08a2b':'#4a2c14';g.fill();txt(g,TOUCH?(side<0?'L':'R'):key,kx,459,15,'#fff8ec');
 const gold=gun.mag.includes('gold'),lab=gun.jam?(gun.reloading?'Clearing':'Jammed!'):gun.reloading?'Reloading':gun.mag.length?(gold?'Golden':'Ready'):'Empty!';if(gun.jam){g.beginPath();g.arc(cx,cy,38,0,7);g.lineWidth=4;g.strokeStyle='#d6332a';g.stroke()}
 txt(g,lab,side<0?132:828,460,16,gun.jam?'#d6332a':gun.mag.length||gun.reloading?'#4a2c14':'#d6332a',side<0?'left':'right');
 rr(g,bx,by,bw,14,7);g.fillStyle='#efdcb8';g.fill();
 const f=clamp((gun.mag.length+(gun.reloading?gun.rt/(gun.clearing?0.4:1.6/6):0))/6,0,1);if(f>0){rr(g,bx,by,Math.max(14,bw*f),14,7);g.fillStyle=gun.reloading?'#e08a2b':gold?'#f2c94c':'#9aa0a8';g.fill()}
 g.strokeStyle='#fff8ec';g.lineWidth=2;for(let k=1;k<6;k++){const x=bx+bw*k/6;g.beginPath();g.moveTo(x,by);g.lineTo(x,by+14);g.stroke()}
 sans(g,`${gun.mag.length} / 6`,side<0?bx:bx+bw,by+26,12,'#7a5a3a',side<0?'left':'right')}
// big red flashing warnings: RELOAD (clicked an empty gun) and DUCK FOR COVER (hit twice in 4 seconds)
function drawWarnFlash(g,dt){for(const[k,label,y]of[['flashR','RELOAD',200],['flashD','DUCK FOR COVER',260]]){if(!(G[k]>0))continue;G[k]-=dt;const on=(G[k]*6%2)>0.7;if(!on)continue;const a=Math.min(1,G[k]*2);g.save();g.globalAlpha=a;outlined(g,label,480,y,k==='flashR'?64:52,'#e0342a');g.restore()}}
function healthBar(g,hp,max){heartPath(g,42,40,0.9);g.fillStyle='#d6332a';g.fill();g.lineWidth=2;g.strokeStyle='#9a1f18';g.stroke();sans(g,String(Math.max(0,hp)),42,38,20,'#ffffff','center',800);
 const pw=(182-(max-1)*4.2)/max;for(let k=0;k<max;k++){rr(g,78+k*(pw+4.2),30,pw,18,3);g.fillStyle=k<hp?'#d6332a':'#e7d6bc';g.fill()}}
function drawHUD__core(g){{const n=performance.now();drawWarnFlash(g,Math.min(0.1,(n-(G.wfT||n))/1000));G.wfT=n}
 panel(g,10,10,262,58);heartPath(g,42,40,0.9);g.fillStyle='#d6332a';g.fill();g.lineWidth=2;g.strokeStyle='#9a1f18';g.stroke();sans(g,String(G.hp),42,38,20,'#ffffff','center',800);
 for(let k=0;k<12;k++){rr(g,78+k*15.2,30,11,18,3);g.fillStyle=k<G.hp?'#d6332a':'#e7d6bc';g.fill()}
 panel(g,10,74,262,46,G.slow?'#24406e':'#3f72c0');
 g.beginPath();g.arc(36,97,11,0,7);g.lineWidth=2.5;g.strokeStyle='#3f72c0';g.stroke();g.beginPath();g.arc(36,97,4.5,0,7);g.fillStyle='#3f72c0';g.fill();
 txt(g,G.slow?'Dead-eye!':TOUCH?'Dead-eye · tap':'Dead-eye',56,88,15,'#2f5a94','left');
 const[n,fr]=deVals(RUN.deadeye);
 rr(g,56,100,150,11,5.5);g.fillStyle='#c9d6ea';g.fill();if(fr>0){g.save();rr(g,56,100,150,11,5.5);g.clip();g.fillStyle='#3f72c0';g.fillRect(56,100,150*fr,11);g.restore()}
 rr(g,214,84,48,26,13);g.fillStyle=n>0?'#3f72c0':'#9fb8dc';g.fill();txt(g,'×'+Math.max(0,n),238,98,16,'#ffffff');
 if(G.phase!=='done'){const tl=Math.max(0,Math.ceil(G.time)),low=tl<=20;panel(g,594,10,128,50,low?'#d6332a':'#7a4b22');
 txt(g,`${Math.floor(tl/60)}:${String(tl%60).padStart(2,'0')}`,658,36,low&&(G.t*2%2<1)?30:28,low?'#d6332a':'#4a2c14')}
 if(!G.range)drawComboBadge(g,813,82);
 panel(g,732,10,162,50);txt(g,money(Math.max(0,G.score)),813,36,G.score>=100000?14:G.score>=10000?16:18,'#4a2c14');
 if(G.phase==='clear'||G.phase==='wait'){const left=Math.max(0,G.total-G.kills);outlined(g,left?`Outlaws left: ${left}`:'Boss incoming!',886,cm()>1?116:78,15,'#fff8ec','right')}
 const boss=G.boss&&(G.phase==='boss'||G.phase==='done')?G.boss:null;
 if(boss&&boss.i===6){panel(g,240,10,340,50,'#9a1f18');txt(g,boss.name,410,26,15,'#4a2c14');rr(g,258,40,304,11,5.5);g.fillStyle='#ecd5c8';g.fill();const f=boss.hp/boss.max;if(f>0){rr(g,258,40,Math.max(11,304*f),11,5.5);g.fillStyle='#c0392b';g.fill()}}
 else if(boss){rr(g,12,128,72,300,20);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2.5;g.strokeStyle='#9a1f18';g.stroke();const ws=boss.name.split(' ');ws.forEach((w,k)=>txt(g,w,48,146+k*15,w.length>8?11:13,'#4a2c14'));const by0=150+ws.length*15,bh=414-by0;rr(g,38,by0,20,bh,10);g.fillStyle='#ecd5c8';g.fill();const f=boss.hp/boss.max;if(f>0){rr(g,38,by0+bh*(1-f),20,Math.max(20,bh*f),10);g.fillStyle='#c0392b';g.fill()}}
 if(false){panel(g,300,66,360,48,'#9a1f18');txt(g,boss.name,480,81,16,'#4a2c14');rr(g,320,94,320,11,5.5);g.fillStyle='#ecd5c8';g.fill();const f=boss.hp/boss.max;if(f>0){rr(g,320,94,Math.max(11,320*f),11,5.5);g.fillStyle='#c0392b';g.fill()}}
 if(typeof wHUD==='function'&&wHUD(g)){}else if(TOUCH&&!isPortrait())drawTouchGuns(g);else{panel(g,10,434,252,96);panel(g,698,434,252,96);
 drawCyl(g,58,482,G.L,'A',!!keys.KeyA,-1);drawCyl(g,902,482,G.R,'D',!!keys.KeyD,1)}
 if(G.chase&&chaseDust()){const X=890,Y=128,PW=60,PH=300,m=G.dustT>0?0:G.dustM;panel(g,X,Y,PW,PH);sans(g,'Kickup',X+PW/2,Y+16,10,'#4a2c14','center',800);sans(g,'Dust',X+PW/2,Y+29,10,'#4a2c14','center',800);sans(g,'Cooldown',X+PW/2,Y+42,9,'#7a5a3a','center',700);
  const bx=X+18,bt=Y+54,bh=PH-96;rr(g,bx,bt,24,bh,10);g.fillStyle='#efdcb8';g.fill();if(G.dustT>0){const f=G.dustT/Math.max(0.01,G.dustDur);rr(g,bx,bt+bh-bh*f,24,Math.max(10,bh*f),10);g.fillStyle='#b8c4d6';g.fill()}else if(m>0.02){rr(g,bx,bt+bh-bh*m,24,Math.max(10,bh*m),10);g.fillStyle=m>=1?'#c49a5e':'#d9b77e';g.fill()}
  for(let k=0;k<3;k++){g.fillStyle=m>=1?'#c49a5e':'#9a8a78';g.beginPath();g.arc(X+18+k*12,Y+PH-24-(k%2)*4,7,0,7);g.fill()}sans(g,G.dustT>0?'Hidden':m>=1?'Ready':Math.round(m*100)+'%',X+PW/2,Y+PH-8,10,'#4a2c14','center',800)}
 else if(G.chase){const c=G.chase,gap=Math.min(1,c.gap),rate=c.rate||0,X=896,Y=140,PW=54,PH=286,bt=Y+50,bb=Y+PH-42,col=gap<0.5?'#5a9a40':gap<0.75?'#e08a2b':'#d6332a';
  panel(g,X,Y,PW,PH);g.imageSmoothingEnabled=false;g.drawImage(SP.p.engine,X+5,Y+10,44,24);sans(g,'Train',X+PW/2,Y+42,10,'#4a2c14','center',800);
  rr(g,X+PW/2-7,bt,14,bb-bt,7);g.fillStyle='#efdcb8';g.fill();const hy=bt+(bb-bt)*gap;rr(g,X+PW/2-7,hy,14,Math.max(14,bb-hy),7);g.fillStyle=col;g.fill();
  g.drawImage(SP.p.horseSide,X+PW/2-15,hy-12,30,19);sans(g,`${Math.round(gap*400)} ft`,X+PW/2,Y+PH-24,12,'#4a2c14','center',800);
  const st=rate<-0.01?['▲','#5a9a40']:rate>0.01?['▼','#d6332a']:['■','#7a5a3a'];sans(g,st[0],X+PW/2,Y+PH-10,11,st[1],'center',800);
  if(rate>0.01&&G.phase!=='done')outlined(g,T('Hold W!'),X-8,hy+4,16,'#d6332a','right');
  const ttl=rate>0.001?(1-gap)/rate:99;if(G.phase!=='done'&&(ttl<3||gap>0.88)&&(G.t*4%2<1))outlined(g,T('W to catch up!'),480,250,54,'#d6332a');
  if(G.dodge>0)outlined(g,'Dodge!',480,430,17,'#f2c94c')}
 else if(G.coverT>0.6&&G.phase!=='done')outlined(g,T('In cover · press W to pop out'),480,410-G.coverT*0,17,'#fff8ec');
 if(G.hintT>0){g.globalAlpha=Math.min(1,G.hintT);const y=132;rr(g,180,y-16,600,32,16);g.fillStyle='rgba(58,36,20,0.82)';g.fill();sans(g,G.hint,480,y,14,'#fff8ec','center',600);g.globalAlpha=1}
 if(muted)sans(g,'Muted (M)',942,96,12,'#fff8ec','right');if(DBG.unlocked&&(DBG.inv||DBG.ammo||DBG.de))outlined(g,'DEBUG',942,110,13,'#9fd0e8','right');if(TOUCH)drawTouchHUD(g);else drawPauseBtn(g)}

const STF={B:['###.','#..#','###.','#..#','###.'],O:['.##.','#..#','#..#','#..#','.##.'],U:['#..#','#..#','#..#','#..#','.##.'],N:['#..#','##.#','#.##','#..#','#..#'],T:['####','.##.','.##.','.##.','.##.'],Y:['#..#','#..#','.##.','.##.','.##.'],C:['.###','#...','#...','#...','.###'],L:['#...','#...','#...','#...','####'],A:['.##.','#..#','####','#..#','#..#'],I:['####','.##.','.##.','.##.','####'],M:['#...#','##.##','#.#.#','#...#','#...#'],E:['####','#...','###.','#...','####'],D:['###.','#..#','#..#','#..#','###.']};
function mkStampPx(){const Wd=88,Ht=36,c='#c0261c',hole=(x,y)=>((x*37+y*91+x*y*7)%29)===0;return mkS(Wd,Ht,R=>{const P=(x,y)=>{if(!hole(x,y))R(x,y,1,1,c)};
 for(let x=1;x<Wd-1;x++){for(const y of[0,1,Ht-2,Ht-1])if(!((x*13)%17===0&&(y===0||y===Ht-1)))P(x,y)}for(let y=1;y<Ht-1;y++)for(const x of[0,1,Wd-2,Wd-1])if(!((y*11)%13===0&&(x===0||x===Wd-1)))P(x,y);
 for(let x=4;x<Wd-4;x++){P(x,4);P(x,Ht-5)}for(let y=4;y<Ht-4;y++){P(4,y);P(Wd-5,y)}
 const word=(w,y)=>{const sc=2,tw=[...w].reduce((a,ch)=>a+STF[ch][0].length*sc+2,-2);let x=Math.round((Wd-tw)/2);for(const ch of w){const gl=STF[ch];gl.forEach((row,ry)=>[...row].forEach((v,rx)=>{if(v==='#')for(let a=0;a<sc;a++)for(let b=0;b<sc;b++)P(x+rx*sc+a,y+ry*sc+b)}));x+=gl[0].length*sc+2}};
 word('BOUNTY',7);word('CLAIMED',19)})}
function drawPoster(g){const i=POSTER.i,d=BOSSDEF[i],t=POSTER.t,cl=POSTER.claimed,off=-560*Math.pow(Math.max(0,1-t/0.45),2);
 g.fillStyle=`rgba(30,18,10,${Math.min(0.6,t*1.5)})`;g.fillRect(0,0,W,H);
 g.save();if(cl){const sk=POSTER.thud&&t<1.35?(1.35-t)*30:0;g.translate(480+rand(-sk,sk),12+rand(-sk,sk));g.scale(0.88,0.88);g.translate(-480,-12)}g.translate(0,off);g.translate(480,270);g.rotate(-0.015);g.translate(-480,-270);
 rr(g,320,22,320,498,8);g.fillStyle='#f1dfb4';g.fill();g.lineWidth=4;g.strokeStyle='#8a5a2b';g.stroke();rr(g,332,34,296,474,4);g.lineWidth=1.5;g.strokeStyle='#b8925a';g.stroke();
 txt(g,'WANTED',480,80,60,'#5a2a1a');txt(g,'Dead or alive',480,122,18,'#7a4b22');
 g.fillStyle='#e6cf98';g.fillRect(400,142,160,184);g.lineWidth=3;g.strokeStyle='#8a5a2b';g.strokeRect(400,142,160,184);g.imageSmoothingEnabled=false;g.drawImage(SP.boss[i],416,152,128,160);
 txt(g,d.name,480,354,d.name.length>16?22:26,'#3a2414');
 const words=d.crimes.split(' ');let line='',y=384;g.font=`italic 500 14px system-ui,sans-serif`;const lines=[];for(const w of words){const tst=line?line+' '+w:w;if(g.measureText(tst).width>270){lines.push(line);line=w}else line=tst}lines.push(line);lines.forEach((l,k)=>{g.font=`italic 500 14px system-ui,sans-serif`;g.fillStyle='#5a3a1c';g.textAlign='center';g.fillText(l,480,y+k*18)});
 txt(g,'Reward',480,436,18,'#7a4b22');txt(g,`$${fmt(d.bounty)}`,480,470,38,'#9a1f18');
 if(cl&&t>0.75){const f=clamp((t-0.75)/0.3,0,1),sc=2.6-1.6*f;g.save();g.translate(480,300);g.rotate(-0.22);g.scale(sc,sc);g.globalAlpha=f;if(!SP.stampPx)SP.stampPx=mkStampPx();g.imageSmoothingEnabled=false;g.drawImage(SP.stampPx,-176,-72,352,144);g.restore()}
 g.restore();
 if(cl){if(t>1.4)button(g,390,476,180,46,'Proceed',completeStage,{fill:'#f2c94c'});return}
 if(t>0.5){g.globalAlpha=0.6+0.4*Math.sin(t*5);outlined(g,'Click to start the showdown',480,532,16,'#f6e7c8');g.globalAlpha=1;BTNS.push({x:0,y:0,w:W,h:H,cb:beginBoss})}}

function resultPanel(g,h){g.fillStyle='rgba(30,18,10,0.55)';g.fillRect(0,0,W,H);rr(g,230,(H-h)/2,500,h,26);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();return(H-h)/2}
function drawResult__core(g){const r=RESULT,last=r.stage===8&&!r.daily,h=(r.run?470:420)+(last?24:0)+(r.daily?34:0),RB=(r.casual||r.banked!=null)?32:0,y0=resultPanel(g,h+RB)+RB;r._top=y0-RB;
 txt(g,last?'Dry Gulch is safe!':'Stage cleared!',480,y0+42,34,'#4a2c14');txt(g,`${r.stage+1} · ${STAGES[r.stage].name}`,480,y0+80,18,'#7a5a3a');
 const rows=[['Bounties',money(r.score)],['Time bonus',`+${money(r.timeBonus)}`],['Accuracy bonus',`+${money(r.accBonus)}`],['Health bonus',`+${money(r.hpBonus||0)}`]];if(r.starBonus)rows.push([`Stars ×${r.stars} (+${r.starPct}%)`,`+${money(r.starBonus)}`]);const rs=rows.length>4?18:24;
 rows.forEach((row,k)=>{sans(g,row[0],300,y0+112+k*rs,15,'#7a5a3a','left');sans(g,row[1],660,y0+112+k*rs,15,'#4a2c14','right',700)});
 g.fillStyle='#e7d6bc';g.fillRect(300,y0+194,360,2);txt(g,'Earned',300,y0+218,22,'#4a2c14','left');txt(g,money(r.total),660,y0+218,26,'#9a1f18','right');
 const stats=[['Accuracy',Math.round(r.acc*100)+'%'],['Time left',r.time+'s'],['Saved',String(r.saved)]];if(STAGES[r.stage].cows)stats.push(['Cows hit',String(r.cows)]);
 const cw=104,cg=12,sx0=480-(stats.length*cw+(stats.length-1)*cg)/2;stats.forEach((s,k)=>{const x=sx0+k*(cw+cg);rr(g,x,y0+246,cw,52,12);g.fillStyle='#f6e7c8';g.fill();sans(g,s[0],x+cw/2,y0+262,12,'#7a5a3a');txt(g,s[1],x+cw/2,y0+284,18,'#4a2c14')});
 if(r.newHigh)txt(g,'New best for this stage!',480,y0+318,17,'#e08a2b');
 if(r.run){txt(g,`Full run: ${money(r.run.total)} · ${r.run.acc}% accuracy`,480,y0+344,18,'#4a2c14');if(r.runBest)txt(g,'New best run!',480,y0+368,16,'#e08a2b')}
 const by=y0+h-70;
 if(r.daily){const D=r.daily;g.fillStyle='rgba(246,231,200,1)';g.fillRect(260,y0+306,440,44);txt(g,D.practice?`Practice: ${money(D.final)}`:`Daily earnings: ${money(D.final)}`,480,y0+322,19,'#9a1f18');sans(g,D.practice?'Practice runs are not scored':`Saved! Streak: ${D.streak} day${D.streak>1?'s':''}`,480,y0+344,13,'#7a5a3a','center',700);
  button(g,250,by,220,48,'Back to Daily',()=>openDaily(),{fill:'#f2c94c'});button(g,490,by,220,48,'Main menu',()=>{openDaily();MODE='menu'});return}
 if(last){const sum=SAVE.high.reduce((a,b)=>a+(b||0),0);txt(g,`Ending earned: ${['The Penny-Pincher','The Sunset Ride','The Saloon Owner','The Town Owner'][endTier(sum)]}`,480,y0+(r.run?392:344),17,'#7a4b22');button(g,350,by,260,48,'See the ending',()=>{musicStop(1);startEnding()},{fill:'#f2c94c'});return}
 button(g,250,by,220,48,'Next stage',()=>openLoadout(()=>startStage(r.stage+1,false)),{fill:'#f2c94c'});
 button(g,490,by,220,48,'Stage select',()=>{MODE='menu';G=null})}
const FAILTIP={
 outlaw:['Outlaw gunfire',()=>TOUCH?'Shoot outlaws before their red ring runs out. Tap Hide while you reload.':'Shoot outlaws before their red ring runs out. Press W to duck while you reload.'],
 boss:['The boss\'s shots',()=>TOUCH?'Watch the ring over the boss. Hide just before it runs out, then pop out and fire.':'Watch the ring over the boss. Duck (W) just before it runs out, then pop out (W) and fire.'],
 shotgun:['The Conductor\'s shotgun',()=>TOUCH?'Tap Dodge when his 5-second ring runs out, or drop back out of range.':'Press S to dodge when his 5-second ring runs out, or drop back out of range.'],
 crate:['The Conductor\'s crates',()=>TOUCH?'Shoot crates out of the air, or tap Dodge just before one lands.':'Shoot crates out of the air, or press S to dodge just before one lands.'],
 lasso:['Hoss\'s lasso',()=>'Shoot the lasso rope out of the air before it reaches you.'],
 trample:['The stampede',()=>TOUCH?'When the cows charge, tap Hide and wait for them to pass.':'When the cows charge, press W to duck and wait for them to pass.'],
 card:['Lily\'s cards',()=>TOUCH?'Shoot her cards out of the air, or tap Hide when she throws.':'Shoot her cards out of the air, or duck (S) when she throws.'],
 dyn:['Dynamite blasts',()=>'Shoot the lit sticks in the air. Every blast that lands breaks a piece of your cover.'],
 time:['The clock',()=>TOUCH?'Fire both guns together for double damage, and use dead-eye to clear groups fast.':'Fire both guns (A + D + click) for double damage, and hold Space for dead-eye.'],
 train:['Falling behind the train',()=>TOUCH?'In the Conductor fight, hold Speed up the whole way, and never let go when the whistle blows.':'In the Conductor fight, hold W the whole way, and never let go when the whistle blows.']};
function failInfo(reason,dmg,bi){const nm=k=>k==='boss'&&BOSSDEF[bi]?BOSSDEF[bi].name+'\'s shots':FAILTIP[k][0];const d=dmg||{},keys=Object.keys(d).sort((a,b)=>d[b]-d[a]),top=keys[0];
 const hl=keys.slice(0,2).map(k=>nm(k)+' ('+d[k]+')').join(', ');if(/time/i.test(reason))return{head:'Why you lost: the clock ran out',tip:FAILTIP.time[1](),others:hl};
 if(/train/i.test(reason))return{head:'Why you lost: you fell too far behind',tip:FAILTIP.train[1](),others:hl};
 if(!top)return null;const others=keys.slice(1,3).map(k=>nm(k)+' ('+d[k]+')').join(', ');
 return{head:'What hurt you most: '+nm(top)+' ('+d[top]+(d[top]===1?' hit':' hits')+')',tip:FAILTIP[top][1](),others}}
function wrapLines(s,n){const out=[];let cur='';s.split(' ').forEach(w=>{if((cur+' '+w).trim().length>n){out.push(cur.trim());cur=w}else cur+=' '+w});if(cur.trim())out.push(cur.trim());return out}
function drawFail(g){const info=failInfo(FAIL.reason,G&&G.dmg,G&&G.i),ph=info?340:250,y0=resultPanel(g,ph);txt(g,FAIL.reason,480,y0+50,32,'#9a1f18');sans(g,`${STAGES[G.i].name} · Bounties ${money(Math.max(0,G.score))}`+(FAIL.kept?` · kept ${money(FAIL.kept)}`:''),480,y0+88,15,'#7a5a3a');
 let y=y0+120;if(info)y=drawHintBox(g,info,y);
 if(!(G&&G.daily))sans(g,'Having a tough time? Free lessons at the Shooting Range.',480,y+6,13,'#9a1f18','center',700);
 const by=y+30;if(G&&G.daily){const D=FAIL.daily;if(D)sans(g,D.practice?`Practice: ${money(D.final)} (not scored)`:`Daily earnings saved: ${money(D.final)}`,480,y+6,14,'#9a1f18','center',800);button(g,270,by,200,48,'Practice',()=>{musicStop(0.5);startDaily()},{fill:'#f2c94c',size:17});button(g,490,by,200,48,'Back to Daily',()=>openDaily(),{size:16});return}
 {const bossRetry=FAIL&&FAIL.bossRetry;button(g,246,by,150,48,bossRetry?'Retry boss':'Retry stage',()=>{if(bossRetry)dbgStage(G.i,true);else startStage(G.i,false,true)},{fill:'#f2c94c',size:16,sub:curMode()==='ca'?'Casual Pilgrim':undefined})}button(g,405,by,150,48,'Shooting Range',()=>{musicStop(0.5);startRange()},{fill:'#9fd0e8',size:14});button(g,564,by,150,48,'Stage select',()=>{MODE='menu';G=null},{size:16});
 drawLaughBoss(g,G.i,FAIL)}
function drawHintBox(g,info,y){rr(g,262,y,436,info.others?118:100,14);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=2;g.strokeStyle='#c9a46a';g.stroke();
 sans(g,info.head,480,y+20,15,'#4a2c14','center',700);wrapLines('Tip: '+info.tip,66).slice(0,2).forEach((l,k)=>sans(g,l,480,y+46+k*20,13.5,'#5a3a22'));if(info.others)sans(g,'Also hit by: '+info.others,480,y+96,12,'#7a5a3a');return y+(info.others?132:114)}
// the stage boss laughs at you
function drawLaughBoss(g,i,F){const spr=SP.boss[i];if(spr&&F.t>0.5){const a=Math.min(1,(F.t-0.5)/0.4),laughing=F.lt!=null&&F.t<F.lt+(F.ld||0)+0.2,bx=845,fy=428-(1-a)*40,s=6,bob=laughing?Math.abs(Math.sin(F.t*18))*6:0;
  g.save();g.globalAlpha=a;g.imageSmoothingEnabled=false;g.drawImage(spr,bx-8*s,fy-20*s-bob,16*s,20*s);
  if(laughing){const tx='Ha ha ha!';rr(g,bx-62,fy-20*s-62-bob,124,38,14);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#2b1d14';g.stroke();g.beginPath();g.moveTo(bx-8,fy-20*s-25-bob);g.lineTo(bx+4,fy-20*s-10-bob);g.lineTo(bx+10,fy-20*s-25-bob);g.closePath();g.fillStyle='#fff8ec';g.fill();txt(g,tx,bx,fy-20*s-43-bob,18,'#4a2c14')}
  g.restore()}}
function drawPause(g){const y0=resultPanel(g,220);txt(g,'Paused',480,y0+52,40,'#4a2c14');button(g,250,y0+120,220,48,'Resume',()=>{PAUSED=false},{fill:'#f2c94c'});button(g,490,y0+120,220,48,'Quit to menu',()=>{PAUSED=false;MODE='menu';G=null})}
function drawComboBadge__core(g,cx,cy){const m=cm(),c=G.combo||0;G.comboPop=Math.max(0,(G.comboPop||0)-1/60);G.comboBreak=Math.max(0,(G.comboBreak||0)-1/60);if(!(m>1||c>0||G.comboBreak>0))return;
 // combo gauge: three sections light up toward the next tier, in that tier's colour
 const TC=['#fff8ec','#f2c94c','#e08a2b','#9a1f18'],br=G.comboBreak>0,N=CT(1),lit=m>=4?3:Math.min(3,Math.floor((c-CT(m-1))/N*3+1e-6)),next=br?'#d6332a':TC[Math.min(3,m)],base=TC[m-1];
 const sc=1+G.comboPop*0.5,w=108,h=28,x=-54,y=-14;g.save();g.translate(cx,cy);g.scale(sc,sc);rr(g,x,y,w,h,14);g.fillStyle='#3a2414';g.fill();g.save();rr(g,x,y,w,h,14);g.clip();
 for(let k=0;k<3;k++){const on=br||k<lit;g.globalAlpha=on?1:0.35;g.fillStyle=on?next:base;g.fillRect(x+k*w/3+(k?1:0),y,w/3-(k<2?1:0),h)}g.globalAlpha=1;g.restore();
 g.fillStyle='#3a2414';g.fillRect(x+w/3-1,y,2,h);g.fillRect(x+2*w/3-1,y,2,h);rr(g,x,y,w,h,14);g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();
 outlined(g,br?(m>1?'Down to x'+m:'Combo lost'):'Combo x'+m,0,1,15,'#fff8ec');g.restore()}
function drawCrosshair__core(g){if(TOUCH)return;let hot=false;if(MODE==='play'&&G&&!PAUSED){hot=G.enemies.some(e=>hittable(e)&&inR(mx,my,enemyRect(e)))}
 g.save();g.lineCap='round';for(const [col,w] of [['#2b1d14',5],[hot?'#ff8a7a':'#ffffff',2.2]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(mx,my,15,0,7);g.moveTo(mx,my-24);g.lineTo(mx,my-10);g.moveTo(mx,my+10);g.lineTo(mx,my+24);g.moveTo(mx-24,my);g.lineTo(mx-10,my);g.moveTo(mx+10,my);g.lineTo(mx+24,my);g.stroke()}
 g.beginPath();g.arc(mx,my,2.2,0,7);g.fillStyle=hot?'#d6332a':'#ffffff';g.fill();g.restore()}


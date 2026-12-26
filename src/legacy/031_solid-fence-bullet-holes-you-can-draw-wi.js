/* ---------- solid fence: bullet holes you can draw with; too many and it falls apart ---------- */
const FENCE={x:140,w:680,top:RFT,bot:RGROUND-16},FENCE_MAX=400;
/**
 * The fence's picture, holes included. Each new hole is painted onto this picture once, instead of redrawing every
 * hole every frame — so hundreds of holes cost nothing extra.
 */
function fenceLayer(R){if(R.fenceC)return R.fenceC;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 for(let x=FENCE.x,k=0;x<FENCE.x+FENCE.w;x+=20,k++){g.fillStyle=k%3===0?'#94612f':k%3===1?'#8a5a2b':'#9a6834';g.fillRect(x,FENCE.top+4,20,FENCE.bot-FENCE.top-4);g.fillStyle='#6e4420';g.fillRect(x+19,FENCE.top+4,1,FENCE.bot-FENCE.top-4);g.fillStyle='rgba(255,230,180,0.12)';g.fillRect(x+3,FENCE.top+10,2,FENCE.bot-FENCE.top-20)}
 g.fillStyle='#a06a35';g.fillRect(130,RFT,700,14);g.fillRect(130,RFT+70,700,12);g.fillStyle='#7a4b22';g.fillRect(130,RFT+11,700,3);g.fillRect(130,RFT+79,700,3);
 g.fillStyle='#6e4420';for(let x=150;x<=810;x+=110)g.fillRect(x-1,FENCE.top+20,3,3);
 for(const h of R.fholes)fenceHole(g,h[0],h[1]);return R.fenceC=c}
/** Paints one bullet hole (splintered edge, dark middle). */
function fenceHole(g,x,y){g.fillStyle='#d9a46a';g.beginPath();g.arc(x,y,3.6,0,7);g.fill();g.fillStyle='#1e120a';g.beginPath();g.arc(x,y,2.4,0,7);g.fill()}
/** Draws the fence (or its break-up), warning when it's nearly shot to pieces. */
function drawFence(g,R){R.fholes=R.fholes||[];if(R.fbreak){drawFenceBreak(g,R);return}g.drawImage(fenceLayer(R),0,0);if(R.fholes.length>FENCE_MAX*0.8)outlined(g,'The fence is falling apart!',480,RFT+120,14,'#f2c94c')}
/** A shot hits the fence: adds a hole (painted onto the picture); at 400 holes the fence falls apart. */
function fenceHit(x,y){const R=G.range;R.fholes=R.fholes||[];if(R.fbreak||x<FENCE.x||x>FENCE.x+FENCE.w||y<FENCE.top+4||y>FENCE.bot)return false;
 R.fholes.push([x,y]);if(R.fenceC)fenceHole(R.fenceC.getContext('2d'),x,y);tone(220+Math.random()*60,0.04,'square',0.04);
 if(R.fholes.length>=FENCE_MAX)fenceBreak(R);return true}
/** The fence falls apart: planks fly, and a tramp who was hiding behind it with his root beer is revealed. */
function fenceBreak(R){R.fbreak={t:0,bits:[],tr:{x:rand(300,660),state:'hide',t:0,dir:Math.random()<0.5?-1:1}};for(let x=FENCE.x;x<FENCE.x+FENCE.w;x+=20)R.fbreak.bits.push({x:x+10,y:rand(FENCE.top+40,FENCE.bot-30),vx:rand(-160,160),vy:rand(-420,-160),r:0,vr:rand(-8,8)});
 for(let i=0;i<RSLOTS.length;i++)if(R.bottles[i]){shatter(RSLOTS[i],RFT-24);R.bottles[i]=null}R.hands=[];SFX.boom();G.shake=12;noise(0.6,900,0.3);pop('The fence gave out!',480,RFT-90,'#f2c94c',26)}
/** The break-up, each frame: planks fall; the tramp startles ("Hey! My root beer!") and runs off; then the fence is rebuilt with new bottles. */
function updFenceBreak(dt){const R=G.range,F=R&&R.fbreak;if(!F)return;F.t+=dt;for(const b of F.bits){b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.vr*dt}
 const T=F.tr;T.t+=dt;if(T.state==='hide'&&F.t>0.9){T.state='startle';T.t=0;voice({f0:120,fm:1.2,dur:0.25,curve:[1.4,1.6],v:'e',vol:0.45,rasp:0.5});pop('Hey! My root beer!',T.x,RGROUND-150,'#fff8ec',18)}
 else if(T.state==='startle'&&T.t>0.8){T.state='run';T.t=0;voice({f0:110,fm:1.1,dur:0.4,curve:[1.3,0.9],v:'ah',vol:0.4,rasp:0.5})}
 else if(T.state==='run'){T.x+=T.dir*300*dt;if(T.x<-80||T.x>W+80)T.state='gone'}
 if(T.state==='gone'&&F.t>4){G.fx.push({k:'puff',x:480,y:RFT+60,t:0,big:1});R.fbreak=null;R.fholes=[];R.fenceC=null;R.bottles=RSLOTS.map(()=>newRangeBottle(true));pop('Fence rebuilt',480,RFT-40,'#fff1b0',18)}}
/** Draws the tramp (hiding, startled or running) and the flying planks. */
function drawFenceBreak(g,R){const F=R.fbreak,T=F.tr,s=5;
 if(T.state!=='gone'){const run=T.state==='run',spr=run?SP.tramp[(T.t*8|0)%2+1]:SP.tramp[0];g.save();if(T.dir<0&&run){g.translate(T.x*2,0);g.scale(-1,1)}const bob=T.state==='startle'?-Math.min(1,T.t*6)*18:0;
  g.drawImage(spr,T.x-6*s,RGROUND-18*s+bob+(T.state==='hide'?30:0),12*s,18*s);if(!run)g.drawImage(SP.rootBeer,T.x+5*s,RGROUND-9*s+bob+(T.state==='hide'?30:0),5*s,7*s);g.restore()}
 for(const b of F.bits){if(b.y>H+40)continue;g.save();g.translate(b.x,b.y);g.rotate(b.r);g.fillStyle='#8a5a2b';g.fillRect(-10,-30,20,60);g.fillStyle='#6e4420';g.fillRect(9,-30,1,60);g.restore()}}
/** The tramp's sprites (standing and two running frames) and his root beer bottle. */
function trampSprites(){if(SP.tramp)return;const o={hat:'#4a3e34',band:'#6a5a48',shirt:'#9a8a6a',coat:'#5e5040',pants:'#4a4a58',boots:'#2e241c',mask:'#a89a88',skin:'#d9a27a',gun:false,brow:1};
 SP.tramp=['stand','walk1','walk2'].map(p=>mkS(12,18,R=>{ch(R,o,p,0,0);R(3,5,6,1,'#a89a88');R(4,6,4,1,'#a89a88');R(6,14,2,1,'#7a6a40');R(3,7,1,1,'#7a6a40')}));
 SP.rootBeer=mkS(5,7,R=>{R(2,0,1,1,'#c9a06a');R(1,1,3,1,'#6a3a1c');R(0,2,5,5,'#7a4b22');R(1,3,3,2,'#f6e7c8');R(2,3,1,2,'#b83a30');R(0,6,5,1,'#5a3418')})}

/** Your best trial score with the weapons you have now. */
function rangeBestNow(){const RB=SAVE.rangeBestW||{},k=wCombo();return RB[k]||(k==='six'?SAVE.rangeBest||0:0)}


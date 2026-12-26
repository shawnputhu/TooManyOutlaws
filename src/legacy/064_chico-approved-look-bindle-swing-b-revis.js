/* ---------- Chico, approved look (bindle swing B, revised again) ----------
   Green patterned shirt; the poncho flows off both shoulders in the wind; the bindle is a stick with a real sack
   hanging on a short rope that trails, swings and settles (a little pendulum). His other moves (throwing, sipping) keep working. */
const CH2={SH:'#3f7a3a',SH2:'#6aa850',SH3:'#24502a'};
/** Draws Chico's body (legs, shirt, poncho blowing in the wind, face, hat); returns the pixel-drawing helper P for the arms. */
function chico2Body(g,C,wind){const L=CHICO_LOOK,S=CH_S,ox=C.x-10*S,oy=C.footY-26*S,P=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(ox+x*S,oy+y*S,w*S,h*S)};
 P(7,20,'#5a4a3a',2,4);P(11,20,'#5a4a3a',2,4);P(6,24,'#3a2414',3,2);P(11,24,'#3a2414',3,2);
 // poncho: a flap off each shoulder, waving out and down
 for(let r=0;r<9;r++){const wl=Math.sin(wind*7-r*0.6)*(r*0.3),wr=Math.sin(wind*7+1.3-r*0.6)*(r*0.3);const xl=Math.round(6-r*0.7+wl),xr=Math.round(14+r*0.7+wr);
  for(let x=xl;x<7;x++)P(x,10+r,(r%3===1)?L.ponB:L.pon[((x-xl)>>1)%3]);for(let x=13;x<=xr;x++)P(x,10+r,(r%3===1)?L.ponB:L.pon[((x-13)>>1)%3])}
 P(6,10,CH2.SH,8,8);for(let yy=0;yy<8;yy++)for(let xx=0;xx<8;xx++){if((xx+yy*2)%4===0)P(6+xx,10+yy,CH2.SH2);else if((xx*3+yy)%7===0)P(6+xx,10+yy,CH2.SH3)}
 P(6,18,'#3a2414',8,1);P(9,18,'#d8b040',2,1);P(5,9,L.pon[0],10,2);P(5,9,L.ponB,10,1);
 const hurt=C.inv>0.3;P(7,5,hurt?'#e08a6a':L.skin,6,4);P(8,6,'#2a2018');P(11,6,'#2a2018');P(7,8,L.stache,6,1);P(6,8,L.stache);P(13,8,L.stache);
 if(C.state==='aim'||C.state==='swing'){P(7,5,'#2a2018',2,1);P(11,5,'#2a2018',2,1)}
 P(1,4,L.hatD,18,1);P(0,3,L.hatD,2,1);P(18,3,L.hatD,2,1);P(2,3,L.hat,16,1);P(7,0,L.hat,6,3);P(8,-1,L.hat,4,1);P(7,2,L.band,6,1);return P}
// the bindle angle: held back during the red ring, a fast sweep toward you in the swing
function chico2Ang(C){if(C.state==='aim')return{ang:Math.PI+0.5+Math.sin(C.t*2.5)*0.12,sc:1};const f=clamp(C.t/0.6,0,1);if(f<1)return{ang:Math.PI+0.5-SS01(f)*(Math.PI+1.0),sc:1+Math.sin(f*Math.PI)*2.6};return{ang:-0.5,sc:1}}
/** Draws his arm holding the bindle at angle ang; returns where the hand is. */
function chico2Hands(g,C,ang){const S=CH_S,x=C.x,fy=C.footY,hx=x+Math.cos(ang)*3*S,hy=fy-15*S+Math.sin(ang)*3*S;g.strokeStyle=CH2.SH;g.lineWidth=2*S;g.beginPath();g.moveTo(x-3*S,fy-15*S);g.lineTo(hx,hy);g.moveTo(x+3*S,fy-15*S);g.lineTo(hx+Math.cos(ang)*2*S,hy+Math.sin(ang)*2*S);g.stroke();
 g.fillStyle=CHICO_LOOK.skin;g.fillRect(hx-S,hy-S,2*S,2*S);g.fillRect(hx+Math.cos(ang)*2*S-S,hy+Math.sin(ang)*2*S-S,2*S,2*S);return[hx,hy]}
/** Draws the sack hanging on its rope from the stick's tip (tx, ty) to the sack (sx, sy), tilted along the rope. */
function chico2Sack(g,tx,ty,sx,sy,S){const dx=sx-tx,dy=sy-ty,a=Math.atan2(dy,dx)-Math.PI/2;g.strokeStyle='#6e4420';g.lineWidth=Math.max(2,S*0.6);g.beginPath();g.moveTo(tx,ty);g.lineTo(sx,sy);g.stroke();
 g.save();g.translate(sx,sy);g.rotate(a);const P=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x*S,y*S,w*S,h*S)};const r=4;
 for(let yy=-1;yy<=r*2;yy++){const w=Math.round(yy<0?1:Math.sqrt(r*r-(yy-r)*(yy-r))+(yy>r?0.5:0));P(-w,yy,'#c0392b',w*2,1)}P(-1,-1,'#9a2a20',2,2);[[-2,2],[1,4],[-1,6],[2,1],[-3,5]].forEach(([x,y])=>P(x,y,'#fff8ec'));P(1,2,'#b8c0c8',2,2);g.restore()}
// stick and sack, with the rope as a pendulum in his own space, then pushed toward the camera by the swing
function chico2Bindle(g,C,hx,hy,ang,sc){const S=CH_S,SL=13*S*0.8,tx=hx+Math.cos(ang)*SL,ty=hy+Math.sin(ang)*SL,RL=5*S,k=C.sk||(C.sk={});
 const now=performance.now()/1000,dt=k.last==null?1/60:Math.min(1/30,Math.max(0,now-k.last));k.last=now;
 if(k.px==null||k.reset){k.px=tx;k.py=ty+RL;k.ox=k.px;k.oy=k.py;k.reset=false}
 const vx=(k.px-k.ox)*0.985,vy=(k.py-k.oy)*0.985;k.ox=k.px;k.oy=k.py;k.px+=vx;k.py+=vy+1800*dt*dt;
 const ddx=k.px-tx,ddy=k.py-ty,d=Math.hypot(ddx,ddy)||1;k.px=tx+ddx/d*RL;k.py=ty+ddy/d*RL;
 const stx=hx+(tx-hx)*sc,sty=hy+(ty-hy)*sc,ssx=hx+(k.px-hx)*sc,ssy=hy+(k.py-hy)*sc;
 g.strokeStyle='#6e4420';g.lineWidth=S*0.8*sc;g.beginPath();g.moveTo(hx,hy);g.lineTo(stx,sty);g.stroke();g.strokeStyle='#8a5a2b';g.lineWidth=S*0.4*sc;g.beginPath();g.moveTo(hx,hy);g.lineTo(stx,sty);g.stroke();
 chico2Sack(g,stx,sty,ssx,ssy,S*0.8*sc)}
/**
 * Replaces the original Chico drawings (from file 032) with the approved look. Arms change with what he's doing:
 * throwing, sipping, or (during a bindle attack) left off here and drawn in front of the fence instead.
 */
drawChicoFig=function(g,C){const P=chico2Body(g,C,C.wind||0),L=CHICO_LOOK,SH=CH2.SH;
 if(C.state==='aim'&&C.atk==='bindle'||C.state==='swing')return; // arms and bindle are drawn unclipped, in front of the fence (drawChicoBack)
 if(C.throwT>0){const r=1-C.throwT/0.25;P(15,Math.round(10-r*5),SH,2,4);P(16,Math.round(8-r*5),L.skin,2,2);P(16,Math.round(4-r*5),'#3a8a3a',2,4);P(16,Math.round(3-r*5),'#2a6a2a',1,1);P(4,12,SH,2,4);P(4,16,L.skin,2,2)}
 else{const sip=C.sip||0,hx=Math.round(16-sip*3),hy=Math.round(16-sip*8);P(14,12,SH,2,2);if(sip>0.2)P(Math.min(15,hx+1),Math.round((12+hy)/2),SH,2,2);P(hx,hy,L.skin,2,2);if(sip<0.5){P(hx+1,hy-1,'#3a8a3a',2,5);P(hx+1,hy-2,'#2a6a2a')}else{P(hx-1,hy-3,'#3a8a3a',3,2);P(hx-2,hy-3,'#2a6a2a')}P(4,12,SH,2,4);P(4,16,L.skin,2,2)}};
// Behind the fence: his figure, kept from showing below the fence top; blinks right after a hit.
drawChicoBack=function(g){const C=G.range.chico;if(!C)return;if(C.inv>0&&C.state!=='beaten'&&Math.floor(C.inv*14)%2===0)return;
 g.save();g.beginPath();g.rect(0,0,W,RFT+10);g.clip();drawChicoFig(g,C);g.restore();
 if(C.state==='aim'&&C.atk==='bindle'||C.state==='swing'){if(C.state==='aim'&&C.t<0.05&&C.sk)C.sk.reset=true;const{ang,sc}=chico2Ang(C);g.save();g.beginPath();g.rect(0,0,W,RFT+10);g.clip();const[hx,hy]=chico2Hands(g,C,ang);g.restore();chico2Bindle(g,C,hx,hy,ang,sc)}};
// the old zooming polka-dot sack is replaced by the real sack coming at you
PIPES.drawChicoFront.around('064_chico-approved-look-bindle-swing-b-revis#123',6423,function(_f,g){const C=G.range&&G.range.chico;if(!C||C.state!=='swing')return _f(g);const st=C.state;C.state='swing0';try{_f(g)}finally{C.state=st}});
// Debug › New animations: Chico in the range, swinging on a loop
function chicoDemo(){DEMO.inv=DBG.inv;DEMO.ammo=DBG.ammo;startRange();MODE='play';G.test=false;TEST.on=false;DEMO.cur=DEMOS.find(d=>d.chico);DEMO.t=0;DBG.inv=true;chicoStart();const C=G.range.chico;C.footY=CH_UP;C.state='up';C.bindleT=0.8;C.say=null;G.range.lesson=-1}
// The Chico demo each frame: keep him swinging on a loop and you at full hearts; draw its back button; clicks on it leave.
PIPES.update.after('064_chico-approved-look-bindle-swing-b-revis#124',6424,function(rdt){if(!DEMO.cur||!DEMO.cur.chico||!G||!G.range)return;const C=G.range.chico;if(!C){chicoStart();return}C.php=CH_HEARTS;C.hp=CH_HP;if(C.state==='up'&&C.bindleT>1.6)C.bindleT=1.2;C.thr=9;G.range.lesson=-1;G.hint=null;G.hintT=0});
PIPES.render.after('064_chico-approved-look-bindle-swing-b-revis#125',6425,function(){if(DEMO.cur&&DEMO.cur.chico&&MODE==='play'&&G&&G.range){const g=ctx;TEST.btns=[];rr(g,14,128,120,26,8);g.fillStyle='#9fd0e8';g.fill();g.lineWidth=1.5;g.strokeStyle='#24406e';g.stroke();sans(g,'◀ Animations',74,141,12,'#1f2a36','center',800);TEST.btns.push({x:14,y:128,w:120,h:26,cb:demoLeave});
  outlined(g,DEMO.cur.n,144,141,14,'#f2c94c','left')}});
PIPES.onLeft.around('064_chico-approved-look-bindle-swing-b-revis#126',6426,function(_ol){if(DEMO.cur&&DEMO.cur.chico&&MODE==='play'&&mx>=14&&mx<=134&&my>=128&&my<=154){demoLeave();return}return _ol()});
PIPES.fireTouch.around('064_chico-approved-look-bindle-swing-b-revis#127',6427,function(_ft,x,y,both){if(DEMO.cur&&DEMO.cur.chico&&MODE==='play'&&x>=14&&x<=134&&y>=128&&y<=154){demoLeave();return}return _ft(x,y,both)});

// test hooks: the final (wrapped) versions
if(window.__TESTMODE)Object.assign(window.__DGX,{update,onLeft,onRight,onKey,killEnemy,startStage,wFire,wReload,makeEnemy,damageEnemy,hitAt,updEnemy,drawEnemy,RS,rsAim,kbStart,stageBlds,setTier,bowAim,bowStart,bowLoose,arrowFly,makeW,curW,render,WTs:()=>[WT,touchBtns().map(q=>q.id+':'+q.x+','+q.y+','+q.w+','+q.h)],startEnding,getEnding:()=>ENDING,setRes:r=>{RESULT=r;MODE='result';PAUSED=false},startRange,beginBoss,goDbg:p=>{MODE='debug';DBG.page=p},get_G:()=>G,getMX:()=>[mx,my],setMX:(x,y)=>{mx=x;my=y}});


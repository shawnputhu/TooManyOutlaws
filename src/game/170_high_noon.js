/* ---------- High Noon in the game (Dec 29): the duel engine and its drawing, from the Review Hub ----------
   This file is the Hub's High Noon code, brought over as it is so the game plays exactly what was reviewed:
   the street (NST, stDraw, the clock tower), the outlaws' sprites (hnMan), the rings (soRing3), the duel engine
   (arSim: eyes, nerve, the 8-notch rings, the break, the live gun view, Buckaroo / Pilgrim / Gunslinger), the
   drawing of each phase (arDraw…), sounds (soSfx) and codes (soEnc / soDec). 175_high_noon_mode.js plays it:
   the menu entry, input, the fixed-step loop, replays, and High Noon's page in the debug menu.
   NST = the street's camera numbers (called ST in the Hub; the game already has an ST, its stats overlay). */
const NST={vx:480,hy:190,camH:36,f:800,WS:46,WB:60,ZT:420,ZE:445};
function a2t(g,s,x,y,sz,col,font,al){g.font=sz+'px '+(font||RYE);g.fillStyle=col;g.textAlign=al||'center';g.textBaseline='middle';g.fillText(s,x,y)}
const W21_BAND_A=[[8,6],[7,7],[6,8],[5,9],[4,10]],W21_BAND_B=[[3,6],[4,7],[5,8],[6,9],[7,10]];
function w21bandoliers(g,x0,top,s,n){for(const B of n>=2?[W21_BAND_A,W21_BAND_B]:[W21_BAND_A])for(const[cx,cy]of B){g.fillStyle='#4a2a12';g.fillRect(x0+cx*s,top+cy*s,s,s);g.fillStyle='#e0b33a';g.fillRect(x0+(cx+0.3)*s,top+(cy+0.15)*s,s*0.4,s*0.55);g.fillStyle='#fff1b0';g.fillRect(x0+(cx+0.3)*s,top+(cy+0.15)*s,s*0.4,s*0.15)}}
function w21tallHat(g,x,top,s,c,band){g.fillStyle=c;g.fillRect(x-2*s,top-4*s,4*s,6*s);g.fillStyle='rgba(255,255,255,0.12)';g.fillRect(x-2*s,top-4*s,s,6*s);g.fillStyle=band;g.fillRect(x-2*s,top+0.8*s,4*s,s);g.fillStyle=c;g.fillRect(x-6*s,top+2*s,12*s,s)}
const W21={
 hat:[['none','No hat'],['normal','Normal hat'],['tengallon','Ten-gallon hat'],['tall','Tall hat (campaign)']],
 hatCol:[['black','#1e1a18'],['brown','#6e4420'],['tan','#c9a06a'],['grey','#7d7a74'],['white','#efe9dc']],
 band:[['none',null],['black','#1e1a18'],['white','#efe9dc'],['grey','#9a9a96'],['purple','#7a3a9a']], // no bandana shares a colour with a shirt (red, green, blue, orange)
 hair:[['none','No facial hair'],['curly','Curly mustache'],['handlebar','Handlebar mustache'],['thin','Thin mustache'],['chops','Mutton chops'],['goatee','Goatee'],['beard','Full beard'],['stubble','Stubble']],
 hairCol:[['black','#1e1a18'],['brown','#5a3a1c'],['ginger','#b8602a'],['grey','#9a968e']],
 eyes:[['both','Both eyes open'],['left','Left eye shut'],['right','Right eye shut']],
 shirt:[['red','Red shirt'],['green','Green shirt'],['blue','Blue shirt'],['orange','Orange shirt'],['yellow','Yellow shirt']],
 bando:[[0,'No bandoliers'],[1,'One bandolier'],[2,'Two bandoliers (crossed)']]};
const w21col=(list,k)=>(list.find(x=>x[0]===k)||[])[1];
const W21K=4,W21OY=4;
function w21spr(L){const K=W21K,OY=W21OY;return mkS(12*K,(18+OY)*K,(R0,g)=>{const R=(x,y,w,h,c)=>R0(x*K,y*K,w*K,h*K,c);const o=Object.assign({},TIERS[L.shirt]);o.brow=0;o.band='#2b1d14';if(L.gun===false)o.gun=false;if(L.armR===false)o.armR=false;   /* High Noon: guns holstered, his right arm drawn separately so it can move */const bc=L.band==='none'?null:w21col(W21.band,L.band);o.mask=null;
  const hc=L.hat==='none'?null:w21col(W21.hatCol,L.hatCol);
  if(L.hat==='none'||L.hat==='tall'){o.hat=null;o.hairTop=L.hat==='none'?'#5a3a1c':null}else{o.hat=hc;o.wide=L.hat==='tengallon';o.brim=hc}
  ch(R,o,'stand',0,OY);
  if(L.hat==='tengallon'){R(4,OY-1,4,1,hc);R(5,OY-1,2,1,'rgba(0,0,0,0.25)');R(0,OY+2,1,1,hc);R(11,OY+2,1,1,hc)} // taller crown with a dent, brim curled up
  if(L.hat==='tall')w21tallHat(g,6*K,OY*K,K,hc,'#2b1d14');
  const nb=L.bando|0;if(nb)w21bandoliers(g,0,OY*K,K,nb);
  if(bc){R(3,OY+5,6,1,bc);R(5,OY+6,2,0.5,bc)} // bandana over nose and mouth only, clear of the bandoliers
  if(L.eyes==='left')R(3,OY+4,2,1,'#c98a5a');if(L.eyes==='right')R(7,OY+4,2,1,'#c98a5a');
})}
function w21blit(g,sp,r0,r1,dx,dy,dw,dh){g.imageSmoothingEnabled=false;g.drawImage(sp,0,r0*W21K,12*W21K,(r1-r0)*W21K,dx,dy,dw,dh)}
const stS=feet=>(feet-NST.hy)/NST.camH;
function stP(X,Y,z,k){const s=NST.f/z*(k||1);return [NST.vx+X*s,NST.hy+(NST.camH-Y)*s]}
const stZoom=(x,foot,s,k)=>({x:NST.vx+(x-NST.vx)*k,foot:NST.hy+(foot-NST.hy)*k,s:s*k});
const ST_SIDES=[
 // (the last field picks the picture painted on the sign; no words, so they never clash with the campaign's buildings)
 {sx:-1,b:[[34,100,74,'#8a5a34','bottle'],[100,165,62,'#a8743e','coins'],[165,230,80,'#7a4b22','bed'],[230,290,56,'#94663a','star'],[290,345,66,'#a0703c','sack'],[345,400,52,'#86592f','scissors']]},
 {sx:1,b:[[34,105,66,'#94663a','horseshoe'],[105,170,78,'#7a4b22','revolver'],[170,235,58,'#a8743e','pick'],[235,295,70,'#8a5a34','letter'],[295,350,54,'#a0703c','mortar'],[350,400,64,'#86592f','coffin']]}];
function stIcon(g,k,ax){const X=u=>100+u*ax,dk='#3a2414',rd='#a8402e';g.fillStyle=dk;g.strokeStyle=dk;g.lineWidth=3;g.lineJoin='round';const F=(c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill()};
 if(k==='bottle'){F(dk,()=>{g.moveTo(X(-5),36);g.lineTo(X(-5),18);g.lineTo(X(-2),12);g.lineTo(X(-2),4);g.lineTo(X(2),4);g.lineTo(X(2),12);g.lineTo(X(5),18);g.lineTo(X(5),36)});F(rd,()=>g.rect(X(-5),22,10*ax,7));F(dk,()=>{g.moveTo(X(10),20);g.lineTo(X(18),20);g.lineTo(X(16),36);g.lineTo(X(12),36)})}
 else if(k==='coins'){for(let i=0;i<4;i++)F(i%2?'#b88a2a':'#d9a521',()=>g.ellipse(X(-6),33-i*6,9*ax,3.4,0,0,7));for(let i=0;i<2;i++)F(i%2?'#b88a2a':'#d9a521',()=>g.ellipse(X(9),33-i*6,9*ax,3.4,0,0,7))}
 else if(k==='bed'){F(dk,()=>g.rect(X(-16),22,32*ax,8));F(dk,()=>g.rect(X(-16),12,3*ax,24));F(dk,()=>g.rect(X(13),18,3*ax,18));F('#f6efe0',()=>g.rect(X(-12),17,9*ax,5));F(rd,()=>g.rect(X(-3),18,16*ax,4))}
 else if(k==='star'){F('#b88a2a',()=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?6:15;g.lineTo(X(Math.cos(a)*r),21+Math.sin(a)*r)}})}
 else if(k==='sack'){F('#8a6a3a',()=>{g.moveTo(X(-4),8);g.lineTo(X(4),8);g.lineTo(X(3),13);g.quadraticCurveTo(X(15),18,X(12),36);g.lineTo(X(-12),36);g.quadraticCurveTo(X(-15),18,X(-3),13)});F(dk,()=>g.rect(X(-5),12,10*ax,2.5))}
 else if(k==='scissors'){g.lineWidth=3;g.beginPath();g.ellipse(X(-8),30,4.5*ax,4.5,0,0,7);g.ellipse(X(8),30,4.5*ax,4.5,0,0,7);g.stroke();g.beginPath();g.moveTo(X(-5),27);g.lineTo(X(9),5);g.moveTo(X(5),27);g.lineTo(X(-9),5);g.stroke()}
 else if(k==='horseshoe'){g.lineWidth=6;g.strokeStyle='#6a6a70';g.beginPath();g.ellipse(X(0),18,10*ax,12,0,Math.PI*0.95,Math.PI*2.05,true);g.stroke()}
 else if(k==='revolver'){F(dk,()=>g.rect(X(-16),12,26*ax,5));F(dk,()=>g.rect(X(-4),11,9*ax,9));F(dk,()=>{g.moveTo(X(1),19);g.lineTo(X(8),19);g.lineTo(X(12),34);g.lineTo(X(5),34)});g.lineWidth=2;g.beginPath();g.arc(X(0),23,3.5,0,Math.PI);g.stroke()}
 else if(k==='pick'){g.lineWidth=3.5;g.beginPath();g.moveTo(X(-10),35);g.lineTo(X(8),8);g.stroke();F('#6a6a70',()=>{g.moveTo(X(-8),6);g.quadraticCurveTo(X(8),2,X(18),12);g.quadraticCurveTo(X(8),8,X(-8),9)})}
 else if(k==='letter'){F('#f6efe0',()=>g.rect(X(-15),10,30*ax,22));g.lineWidth=2;g.strokeRect(X(-15),10,30*ax,22);g.beginPath();g.moveTo(X(-15),10);g.lineTo(X(0),23);g.lineTo(X(15),10);g.stroke();F(rd,()=>g.ellipse(X(0),23,3*ax,3,0,0,7))}
 else if(k==='mortar'){F(dk,()=>{g.moveTo(X(-13),20);g.lineTo(X(13),20);g.quadraticCurveTo(X(12),36,X(0),36);g.quadraticCurveTo(X(-12),36,X(-13),20)});g.lineWidth=4;g.beginPath();g.moveTo(X(3),22);g.lineTo(X(12),5);g.stroke();F('#2e6a3a',()=>{g.rect(X(-17),9,4*ax,10);g.rect(X(-19.5),12,9*ax,4)})}
 else if(k==='coffin'){F(dk,()=>{g.moveTo(X(-5),4);g.lineTo(X(5),4);g.lineTo(X(9),12);g.lineTo(X(6),37);g.lineTo(X(-6),37);g.lineTo(X(-9),12)});F('#f6efe0',()=>{g.rect(X(-0.8),12,1.6*ax,12);g.rect(X(-4),16,8*ax,1.6)})}}
const ST_CACHE={};
function stDraw(g,k){k=k||1;if(!ST_CACHE[k]){const c=document.createElement('canvas');c.width=960;c.height=540;stBuild(c.getContext('2d'),k);ST_CACHE[k]=c}g.drawImage(ST_CACHE[k],0,0)}
function stBuild(g,k){const P=(X,Y,z)=>stP(X,Y,z,k),S=z=>NST.f/z*k;
 const quad=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
 const line=(a,b,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()};
 hnSky(g);
 // far hills on the horizon, then the dirt of the street
 g.fillStyle='#c4946a';g.beginPath();g.moveTo(0,NST.hy+2);for(let x=0;x<=960;x+=30)g.lineTo(x,NST.hy-10-9*Math.sin(x*0.012)-6*Math.sin(x*0.037));g.lineTo(960,NST.hy+2);g.fill();
 g.fillStyle='#d9a868';g.fillRect(0,NST.hy,960,540-NST.hy);
 // the street darkens a little toward you (it's lit from straight above at noon; the far end catches the haze)
 const gr=g.createLinearGradient(0,NST.hy,0,540);gr.addColorStop(0,'rgba(255,236,200,0.35)');gr.addColorStop(1,'rgba(120,70,30,0.12)');g.fillStyle=gr;g.fillRect(0,NST.hy,960,540-NST.hy);
 // wheel ruts and hoof-churned dirt, all running to the vanishing point
 [-21,-9,9,21].forEach(X=>quad([P(X-1.6,0,14),P(X+1.6,0,14),P(X+0.6,0,NST.ZE),P(X-0.6,0,NST.ZE)],'rgba(150,100,55,0.35)'));
 for(let i=0;i<160;i++){const X=((i*73)%92)-46,z=14+((i*131)%420),s=S(z),[x,y]=P(X,0,z);g.fillStyle=i%3?'rgba(170,120,70,0.5)':'rgba(240,205,150,0.6)';g.fillRect(x,y,Math.max(1,3*s),Math.max(1,0.5*s))}
 // the far end of the street: low buildings across it, the clock tower in the middle
 quad([P(-190,0,NST.ZE),P(-190,46,NST.ZE),P(-18,46,NST.ZE),P(-18,0,NST.ZE)],'#9a6c40');quad([P(18,0,NST.ZE),P(18,54,NST.ZE),P(190,54,NST.ZE),P(190,0,NST.ZE)],'#8a5a34');
 for(let X=-170;X<180;X+=34){if(Math.abs(X)<30)continue;quad([P(X,18,NST.ZE),P(X,32,NST.ZE),P(X+10,32,NST.ZE),P(X+10,18,NST.ZE)],'rgba(40,24,14,0.45)')}
 stTowerBody(g,k);
 // both sides, far to near, so nearer buildings cover farther ones
 for(const side of ST_SIDES){const sx=side.sx,X=sx*NST.WB,XS=sx*NST.WS;
  // the boardwalk (raised a hand's width), with its planks and the awning's shadow along the wall
  quad([P(XS,1.5,16),P(X,1.5,16),P(X,1.5,400),P(XS,1.5,400)],'#b07a44');
  quad([P(XS,0,16),P(XS,1.5,16),P(XS,1.5,400),P(XS,0,400)],'#7a4b22');
  for(let z=18;z<400;z*=1.07)line(P(XS,1.5,z),P(X,1.5,z),Math.max(0.6,0.25*S(z)),'rgba(90,56,28,0.55)');
  quad([P(X-sx*9,1.6,16),P(X,1.6,16),P(X,1.6,400),P(X-sx*9,1.6,400)],'rgba(60,34,16,0.28)');
  for(let i=side.b.length-1;i>=0;i--){const [z0,z1,H,col,name]=side.b[i],zu=u=>z0+(z1-z0)*u;
   // the face toward you (only the part taller than the building in front shows), then the wall along the street
   quad([P(X,0,z0),P(X,H,z0),P(X+sx*120,H,z0),P(X+sx*120,0,z0)],'#5a3a20');
   quad([P(X,0,z0),P(X,H,z0),P(X,H,z1),P(X,0,z1)],col);
   quad([P(X,H-3,z0),P(X,H,z0),P(X,H,z1),P(X,H-3,z1)],'rgba(255,240,210,0.22)');                 // sunlit cap on the false front
   line(P(X,0,z1),P(X,H,z1),Math.max(1,0.5*S(z1)),'rgba(40,24,14,0.5)');                         // the seam to the next building
   // windows and a door on the ground floor; a second row of windows on the tall ones
   [[0.12,0.3],[0.7,0.88]].forEach(([a,b])=>{quad([P(X,9,zu(a)),P(X,26,zu(a)),P(X,26,zu(b)),P(X,9,zu(b))],'#3a2414');quad([P(X,10,zu(a+0.02)),P(X,25,zu(a+0.02)),P(X,25,zu(b-0.02)),P(X,10,zu(b-0.02))],'rgba(120,170,190,0.35)')});
   quad([P(X,0,zu(0.42)),P(X,28,zu(0.42)),P(X,28,zu(0.58)),P(X,0,zu(0.58))],'#2b1d14');
   if(H>60)[[0.2,0.36],[0.64,0.8]].forEach(([a,b])=>quad([P(X,44,zu(a)),P(X,56,zu(a)),P(X,56,zu(b)),P(X,44,zu(b))],'#3a2414'));
   // the sign painted on the false front, drawn flat on the wall (its corners follow the perspective)
   const sY=H-8,sH=8,za=zu(0.08),zb=zu(0.92);quad([P(X,sY-sH,za),P(X,sY,za),P(X,sY,zb),P(X,sY-sH,zb)],'#f0dcb0');
   const zl=sx<0?za:zb,zr=sx<0?zb:za,A=P(X,sY,zl),B=P(X,sY,zr),C=P(X,sY-sH,zl);   /* left to right on screen: near→far on the left wall, far→near on the right */g.save();g.setTransform(B[0]-A[0],B[1]-A[1],C[0]-A[0],C[1]-A[1],A[0],A[1]);g.scale(1/200,1/40);
   g.strokeStyle='#7a4b22';g.lineWidth=3;g.strokeRect(4,3,192,34);stIcon(g,name,(200/40)*(8/((zb-za)*1)));g.restore();
   // the porch awning over the boardwalk and its posts
   quad([P(X,34,z0),P(XS,30,z0),P(XS,30,z1),P(X,34,z1)],'#6a4020');
   quad([P(XS,30,z0),P(XS,28.5,z0),P(XS,28.5,z1),P(XS,30,z1)],'#4a2c14');
   [z0+2,z1-2].forEach(z=>line(P(XS,1.5,z),P(XS,29,z),Math.max(1,1.2*S(z)),'#4a2c14'));
   // a barrel or two out front
   if(i%2===0){const z=zu(0.3),[bx,by]=P(X-sx*5,1.5,z),s=S(z);g.fillStyle='#6a4020';g.fillRect(bx-3.5*s,by-9*s,7*s,9*s);g.fillStyle='#3a2414';g.fillRect(bx-3.5*s,by-7*s,7*s,0.8*s);g.fillRect(bx-3.5*s,by-2.6*s,7*s,0.8*s)}}
  // a hitching rail at the edge of the street
  const hz=sx<0?[70,110]:[200,240];hz.forEach(z=>line(P(XS-sx*3,0,z),P(XS-sx*3,10,z),Math.max(1,1*S(z)),'#4a2c14'));line(P(XS-sx*3,9,hz[0]),P(XS-sx*3,9,hz[1]),Math.max(1,0.9*S(hz[1])),'#5a3a20')}
 // telegraph poles down the right-hand side; their wires sag from pole to pole toward the tower
 const PX=NST.WS+3,poles=[60,140,220,300,380];let prev=null;
 poles.forEach(z=>{const s=S(z);line(P(PX,0,z),P(PX,118,z),Math.max(1,1.6*s),'#4a2c14');line(P(PX-8,112,z),P(PX+8,112,z),Math.max(1,1.1*s),'#4a2c14');
  if(prev)[-7,7].forEach(d=>{const a=P(PX+d,112,prev),b=P(PX+d,112,z),m=P(PX+d,106,(prev+z)/2);g.strokeStyle='rgba(40,24,14,0.7)';g.lineWidth=1;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(m[0]*2-(a[0]+b[0])/2,m[1]*2-(a[1]+b[1])/2,b[0],b[1]);g.stroke()});prev=z})}
const TW={w:18,h:[0,18,34,50,66,86],roof:102,spire:112};
function stTowerBody(g,k){const P=(X,Y)=>stP(X,Y,NST.ZT,k),s=NST.f/NST.ZT*k,W=TW.w;
 const box=(x0,y0,x1,y1,c)=>{const a=P(x0,y1),b=P(x1,y0);g.fillStyle=c;g.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1])};
 box(-W,0,W,TW.h[5]+2,'#241e1e');
 // bricks: dark mortar rows every 2.4 units, joints staggered every other row, a few bricks a shade lighter
 for(let Y=0,r=0;Y<TW.h[5];Y+=2.4,r++){const [,y]=P(0,Y);g.fillStyle='#141011';g.fillRect(P(-W,0)[0],y,2*W*s,Math.max(1,0.35*s));
  for(let X=-W+(r%2?2.5:0),i=0;X<W;X+=5,i++){const [x]=P(X,0);g.fillRect(x,y-2.4*s,Math.max(1,0.35*s),2.4*s);if((i*7+r*3)%5===0){g.fillStyle='#2f2827';g.fillRect(x+0.4*s,y-2.1*s,4.2*s,1.8*s);g.fillStyle='#141011'}}}
 box(-W,0,-W+2.5,TW.h[5]+2,'#2c2524');box(W-2.5,0,W,TW.h[5]+2,'#2c2524');                      // corner pilasters
 TW.h.slice(1).forEach(Y=>box(-W-1.5,Y-1,W+1.5,Y+0.6,'#3a3234'));                              // a stone ledge at each floor
 // 1 Workshop: an arched door and two small warm windows
 box(-4.5,0,4.5,11,'#160f0d');{const [cx,cy]=P(0,11);g.fillStyle='#160f0d';g.beginPath();g.arc(cx,cy,4.5*s,Math.PI,0);g.fill()}
 [-11,11].forEach(X=>{box(X-2.5,6,X+2.5,12,'#100b0a');box(X-2,6.5,X+2,11.5,'rgba(190,120,50,0.55)')});
 // 2 Pendulum hall: one tall narrow window (the swinging shadow is drawn live)
 box(-3.5,20,3.5,32,'#100b0a');box(-3,20.5,3,31.5,'#3a1c12');
 // 3 Gear room: a round window
 {const [cx,cy]=P(0,42);g.fillStyle='#100b0a';g.beginPath();g.arc(cx,cy,5.8*s,0,7);g.fill();g.fillStyle='#4a2a14';g.beginPath();g.arc(cx,cy,5*s,0,7);g.fill()}
 // 4 Bell loft: one wide open arch
 box(-10,52,10,61,'#0c0808');{const [cx,cy]=P(0,61);g.fillStyle='#0c0808';g.beginPath();g.ellipse(cx,cy,10*s,4*s,0,Math.PI,0);g.fill()}
 // the roof: a parapet, a steep slate roof and an iron spire with a weather vane
 box(-W-2,TW.h[5],W+2,TW.h[5]+2.5,'#3a3234');
 {const a=P(-W-1,TW.h[5]+2.5),b=P(W+1,TW.h[5]+2.5),c=P(0,TW.roof);g.fillStyle='#1a1516';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.lineTo(b[0],b[1]);g.fill();
  g.strokeStyle='#2a2324';g.lineWidth=1;for(let i=1;i<6;i++){const u=i/6;g.beginPath();g.moveTo(a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u);g.lineTo(b[0]+(c[0]-b[0])*u,b[1]+(c[1]-b[1])*u);g.stroke()}}
 {const a=P(0,TW.roof),b=P(0,TW.spire),v=P(0,TW.spire-3);g.strokeStyle='#0e0b0b';g.lineWidth=Math.max(1.5,0.8*s);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.moveTo(v[0]-3.5*s,v[1]);g.lineTo(v[0]+3.5*s,v[1]);g.stroke();
  g.fillStyle='#0e0b0b';g.beginPath();g.moveTo(v[0]+3.5*s,v[1]-1.2*s);g.lineTo(v[0]+5.5*s,v[1]);g.lineTo(v[0]+3.5*s,v[1]+1.2*s);g.fill()}}
function stClock(g,f,k){const t=performance.now()/1000,P=(X,Y)=>stP(X,Y,NST.ZT,k||1),s=NST.f/NST.ZT*(k||1);
 // 2 · the pendulum's shadow sweeping across the tall window
 {const [cx,cy]=P(0,31.5),a=Math.sin(t*2.2)*0.45;g.save();const [x0,y0]=P(-3,31.5),[x1,y1]=P(3,20.5);g.beginPath();g.rect(x0,y1,x1-x0,y0-y1);g.clip();
  g.strokeStyle='rgba(0,0,0,0.75)';g.lineWidth=Math.max(1,0.7*s);const L=10*s,ex=cx+Math.sin(a)*L,ey=cy-Math.cos(a)*L;g.beginPath();g.moveTo(cx,y1);g.lineTo(ex,y1+L*0.9*Math.cos(a));g.stroke();
  g.fillStyle='rgba(0,0,0,0.75)';g.beginPath();g.arc(ex,y1+L*0.9*Math.cos(a),1.8*s,0,7);g.fill();g.restore()}
 // 3 · a gear turning behind the round window
 {const [cx,cy]=P(0,42),r=4*s,a=t*0.6;g.fillStyle='#1a120c';g.beginPath();for(let i=0;i<16;i++){const q=a+i*Math.PI/8,rr=i%2?r:r*0.78;g.lineTo(cx+Math.cos(q)*rr,cy+Math.sin(q)*rr)}g.fill();g.fillStyle='#4a2a14';g.beginPath();g.arc(cx,cy,r*0.3,0,7);g.fill()}
 // 4 · the bell, swaying a little in the loft
 {const [cx,cy]=P(0,62.5),a=Math.sin(t*1.3)*0.08;g.save();g.translate(cx,cy);g.rotate(a);g.fillStyle='#8a6a2a';g.beginPath();g.moveTo(-2.5*s,0);g.quadraticCurveTo(-3*s,6*s,-5*s,8*s);g.lineTo(5*s,8*s);g.quadraticCurveTo(3*s,6*s,2.5*s,0);g.closePath();g.fill();
  g.fillStyle='#5a4418';g.fillRect(-0.6*s,8*s,1.2*s,1.5*s);g.restore()}
 // 5 · the clock: a red glow behind it, pulsing slowly; the face itself dull and stained
 const [x,y]=P(0,76),r=8.5*s,gl=0.55+0.15*Math.sin(t*1.7);
 const gr=g.createRadialGradient(x,y,r*0.6,x,y,r*1.9);gr.addColorStop(0,'rgba(200,30,20,'+gl+')');gr.addColorStop(1,'rgba(200,30,20,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r*1.9,0,7);g.fill();
 g.fillStyle='#cdb89a';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='rgba(160,30,20,0.28)';g.beginPath();g.arc(x,y,r,0,7);g.fill();
 g.strokeStyle='#100b0a';g.lineWidth=Math.max(1.5,1.1*s);g.beginPath();g.arc(x,y,r,0,7);g.stroke();
 for(let i=0;i<12;i++){const q=i*Math.PI/6;g.fillStyle='#2a1a14';g.fillRect(x+Math.cos(q)*r*0.8-0.5,y+Math.sin(q)*r*0.8-0.5,Math.max(1,0.7*s),Math.max(1,0.7*s))}
 const ma=-Math.PI/2-(1-f)*0.12-0.02,ha=-Math.PI/2-0.03;g.strokeStyle='#100b0a';g.lineWidth=Math.max(1.5,1.2*s);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(ha)*r*0.5,y+Math.sin(ha)*r*0.5);g.stroke();
 g.lineWidth=Math.max(1,0.7*s);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(ma)*r*0.85,y+Math.sin(ma)*r*0.85);g.stroke();
 // crows on the ledges: they bob, and now and then one flaps
 [[-15,TW.h[3]+0.6,0],[14,TW.h[4]+0.6,1.7],[-9,TW.h[5]+2.5,3.1]].forEach(([X,Y,ph])=>{const [cx,cy]=P(X,Y),b=Math.sin(t*3+ph)*0.4*s,flap=Math.sin(t*0.7+ph)>0.93;
  g.fillStyle='#0a0808';g.beginPath();g.ellipse(cx,cy-1.6*s+b,1.8*s,1.2*s,0,0,7);g.fill();g.beginPath();g.arc(cx+1.4*s,cy-2.8*s+b,0.8*s,0,7);g.fill();
  g.beginPath();g.moveTo(cx+2*s,cy-2.9*s+b);g.lineTo(cx+3*s,cy-2.6*s+b);g.lineTo(cx+2*s,cy-2.4*s+b);g.fill();
  if(flap){g.beginPath();g.moveTo(cx-0.5*s,cy-2*s);g.lineTo(cx-3.5*s,cy-5*s);g.lineTo(cx+0.5*s,cy-2.2*s);g.fill()}})}
function stShimmer(g,t){g.fillStyle='rgba(255,240,210,0.10)';for(let y=NST.hy-8;y<NST.hy+14;y+=3)g.fillRect(Math.sin(t*3+y)*4,y,960,1)}
function soFeel(m,dt,T,fx,id){
 if(m.nerve>=T.tellAt){if(!m.tellT){m.tellT=1e-6;m.twitch=0.35;fx.push(['tell',id])}else m.tellT+=dt;if(m.tellT<T.tellMin)m.nerve=Math.min(m.nerve,0.999)}
 const inst=Math.max(0,(m.nerve-m.prev)/dt);m.rate=(m.rate||0)+(inst-(m.rate||0))*Math.min(1,dt*6);
 if(!m.spArm&&m.rate>0.2){m.spike=1;m.spArm=true;fx.push(['pop',id])}else if(m.rate<0.1)m.spArm=false;
 m.spike=Math.max(0,(m.spike||0)-dt*3)}
function soRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function soDanger(men,yn){let d=Math.max(0,(yn-0.5)/0.5)*0.8;men.forEach(m=>{if(m.alive!==false)d=Math.max(d,Math.max(0,Math.min(1,(m.nerve-0.55)/0.45)))});return d*d*(3-2*d)}
function soCamStep(cam,tx,ty,danger,dt,lean){const z=1+(lean??0.045)*danger;cam.z+=(z-cam.z)*Math.min(1,dt*3);cam.x+=((480+(tx-480)*0.6*danger)-cam.x)*Math.min(1,dt*2.5);cam.y+=((300+(ty-300)*0.6*danger)-cam.y)*Math.min(1,dt*2.5)}
const soCamOn=(g,cam)=>{g.translate(cam.x,cam.y);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y)};
const soCamIn=(cam,sx,sy)=>[(sx-cam.x)/cam.z+cam.x,(sy-cam.y)/cam.z+cam.y];
function soVignette(g,d,mx){mx=mx??0.6;if(d<0.02)return;const gr=g.createRadialGradient(480,290,200,480,290,620);gr.addColorStop(0,'rgba(40,10,0,0)');gr.addColorStop(1,'rgba(40,10,0,'+(mx*d)+')');g.fillStyle=gr;g.fillRect(0,0,960,540)}
function soSpot(g,x,y,rx,ry,a){g.save();g.beginPath();g.rect(0,0,960,540);g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle='rgba(10,4,2,'+a+')';g.fill('evenodd');g.strokeStyle='#c23b22';g.lineWidth=4;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.stroke();g.restore()}
const soSfx={on:true,play(k,a){if(!this.on||muted)return;try{const v=a==null?1:a;
 if(k==='tick'){tone(1900,0.025,'square',0.04*v);tone(1000,0.05,'triangle',0.05*v)}
 else if(k==='beat'){tone(64,0.13,'sine',0.4*v,46);setTimeout(()=>tone(58,0.11,'sine',0.28*v,42),150)}
 else if(k==='pop')tone(560+(a||0)*80,0.07,'sine',0.11,920+(a||0)*80)
 else if(k==='tell'){tone(190,0.24,'sawtooth',0.045,140);noise(0.1,1500,0.06)}
 else if(k==='draw'){noise(0.08,3200,0.2);tone(92,0.22,'triangle',0.28,48)}
 else if(k==='whip')noise(0.12,6500,0.12)
 else if(k==='shot')gunshot(0.9*v)                                  // rev. 5: the big layered revolver shot
 else if(k==='far')gunshot(0.6*v,{far:true})
 else if(k==='fall')noise(0.3,380,0.16)}catch(e){}}};

const soEnc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const soDec=t=>JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/-/g,'+').replace(/_/g,'/')))));
const soPlat=()=>matchMedia('(pointer:coarse)').matches?'Mobile':'PC';
const SO_STY={
 fan:{name:'Rapid',short:'Fan the hammer',kind:'fan',per:0.133,spread:16,grow:7,climb:6,reaim:1.0,solves:'Fastest firing: a man right on top of you, or two close together'},
 roll:{name:'Span',short:'Palm roll',kind:'roll',per:0.167,spread:9,grow:3,climb:2,reaim:0.0,solves:'Spaced-out enemies: swinging across a wide gap costs no accuracy'},
 cock:{name:'Target',short:'Thumb cock',kind:'cock',per:0.233,spread:3,grow:0.5,climb:0,reaim:1.0,solves:'Most accurate: small, far targets'}
};
const SO_KEYS=['fan','roll','cock'];
function soRand(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const AR_VER=9;   // 9 (Jan 2, 2027): no disarming, a third shot always at you, a head start for the man who filled first, your stare never makes a Wide man pick you. Replays from older rules can't play
const AR_STEP=1/60;
const SO_EYES={angry:{name:'Angry',col:'#c23b22',rule:'stares at his grudge and shoots him first',short:'shoots his grudge'},
 sad:{name:'Worried',col:'#4a90c8',rule:'shoots whoever he is looking at when it breaks',short:'shoots who he looks at'},   // renamed Dec 30 (was Sad); the key stays 'sad' so old codes load
 wide:{name:'Wide',col:'#b88a10',rule:'shoots the outlaw who is looking at him when it breaks',short:'shoots who watches him'},
 squint:{name:'Squint',col:'#8a5cc2',rule:'eyes dart; shoots whoever touched his gun first',short:'shoots the first to touch'}};
const SO_EK=['angry','sad','wide','squint'];
const SO_SPD={green:{name:'Green',fill:15,refill:4,col:'#5a9a40'},blue:{name:'Blue',fill:12.5,refill:3,col:'#3f72c0'},yellow:{name:'Yellow',fill:10,refill:2,col:'#f2c94c'},
 orange:{name:'Orange',fill:7.5,refill:1.5,col:'#e8862a'},red:{name:'Red',fill:5,refill:1,col:'#c0392b'},purple:{name:'Purple',fill:2.5,refill:0.5,col:'#8e44ad'}};
const SO_SK=['green','blue','yellow','orange','red','purple'];
const AR_SPR={};
function arSpr(sp,i){const k=sp+'_'+(i%3);return AR_SPR[k]||(AR_SPR[k]=w21spr({hat:['tengallon','tall','normal'][i%3],hatCol:['black','brown','tan'][i%3],band:'none',eyes:'both',shirt:sp,bando:i%3,hair:'none',gun:false,armR:false}))}
const SO_DIFF={buckaroo:{name:'Buckaroo',kid:true,gaze:false,rings:false},pilgrim:{name:'Pilgrim',kid:false,gaze:false,rings:true},gunslinger:{name:'Gunslinger',kid:false,gaze:true,rings:true}};
const SO_DK=['buckaroo','pilgrim','gunslinger'];
const AR_ROWX=[-12,0,3];
let AR_GZ=1.15;
const AR_SPOTS=[];['Back','Middle','Front'].forEach((rn,r)=>{const foot=[340,395,460][r],s=+stS(foot).toFixed(3);for(let c=0;c<5;c++){const X=(c-2)*24+AR_ROWX[r];AR_SPOTS.push({id:r*5+c,r,c,name:rn[0]+(c+1),X,x:Math.round(NST.vx+X*s),foot,s})}});
[[-56,345,0,'Far left'],[-24,420,1,'Near left'],[22,560,2,'Close right']].forEach(([X,foot,r,name],k)=>{const s=+stS(foot).toFixed(3);AR_SPOTS.push({id:15+k,r,c:k,name,X,x:Math.round(NST.vx+X*s),foot,s,level:true})});
const AR_GRID=AR_SPOTS.filter(p=>!p.level);
const AR_YOU=99;
const AR_YX=480,AR_YY=600;
const AR_MAN_T=[['start','Starting nerve',0,0.9,0.01,0.1],['stare','Nerve: while you look at him (/s)',0,1,0.01,0.3],
 ['watched','Nerve: per outlaw watching him (/s)',0,0.3,0.01,0.05],['calm','Nerve: calms when nobody watches (/s)',0,0.3,0.01,0.04],['self','Pilgrim / Buckaroo: how much faster than his colour (×)',0.5,3,0.05,1.4],
 ['eyeEvery','Eyes: look somewhere new every (s)',0.3,5,0.05,1.8],['eyeSq','Squint eyes: dart every (s)',0.1,3,0.05,0.55],['handFx','Hand: fake twitches (/s)',0,2,0.05,0.3]];
const arManDefaults=e=>({...Object.fromEntries(AR_MAN_T.map(r=>[r[0],r[5]])),...(HN_TUNE.get().man||{})});
const AR_YOU_T=[['hold','Hand: creeps to the grip while held (/s)',0.05,1,0.01,0.32],['slow','Hand: the last fifth (/s)',0.02,1,0.01,0.16],['drain','Hand: drifts back when let go (/s)',0,0.5,0.01,0.03],
 ['twitch','Twitch: eyes stay on you (s)',0.1,2,0.05,0.6],['push','Your moving hand pushes their nerve (×)',0,1.5,0.05,0.35],['drawRest','Your draw, hand at rest (s)',0.03,0.4,0.01,0.15],
 ['drawFull','Your draw, hand on the grip (s)',0.02,0.4,0.01,0.06],['deStart','Dead-eye bar at start',0,1,0.05,0]];
const AR_G_T=[['tension','Tension length (s)',3,15,0.5,8],['tellAt','Warning starts at nerve',0.6,0.98,0.01,0.9],['tellMin','Warning lasts at least (s)',0,1,0.05,0.45],
 ['freeze','Freeze when someone touches (s)',0,0.6,0.02,0.2],['cut','Whip-cut (s)',0.05,0.4,0.01,0.14],['notch','One notch (s)',0.1,1,0.05,0.5],['lead','Every ring: extra wait before the notches start (s)',0,1.5,0.05,0]/* was 0.5 s; 0 since Dec 29, so a shot is just 0.5 s × the empty notches */,
 ['leadFirst','The man whose ring filled: extra wait, Gunslinger (s)',0,1.5,0.05,0.5],['leadFirstP','The man whose ring filled: extra wait, Pilgrim and Buckaroo (s)',0,1.5,0.05,0.75]/* Dec 30: only the first to fill gets this. 0.5 s ≈ an average player's time to react, aim and click; Pilgrim gets more */];
const AR_K_T=[
 ...SO_SK.flatMap(k=>[['f_'+k,SO_SPD[k].name+': ring fills on his own in (s)',1,80,0.5,SO_SPD[k].fill,'Speeds (colours)'],['r_'+k,SO_SPD[k].name+': refills after his first shot in (s)',0.1,8,0.1,SO_SPD[k].refill,'Speeds (colours)']]),
 ...SO_KEYS.flatMap(k=>{const S0=SO_STY[k],n=S0.name;return [['per_'+k,n+': time between shots (s)',0.05,0.5,0.005,S0.per,'Rapid fire'],['spr_'+k,n+': spread (px)',0,40,0.5,S0.spread,'Rapid fire'],['grow_'+k,n+': spread grows per shot (px)',0,15,0.5,S0.grow,'Rapid fire'],['climb_'+k,n+': muzzle climbs per shot (px)',0,12,0.5,S0.climb,'Rapid fire'],['reaim_'+k,n+': wide-swing penalty (× 14 px)',0,3,0.1,S0.reaim,'Rapid fire']]}),
 ['gz','Gun view: lens zoom (×)',1,1.6,0.05,1.15,'Gun view and score'],['gun2','Gun 2 comes up after 6 shots (s)',0,1,0.05,0.25,'Gun view and score'],['deSlow','Dead-eye: time runs at (×)',0.1,1,0.05,0.4,'Gun view and score'],['deSpread','Dead-eye: your spread (×)',0,1,0.05,0.25,'Gun view and score'],
 ['endBeat','After the last shot, hold the view (s)',0,2,0.05,0.6,'Gun view and score'],['cueBeat','Speed cue: his ring beats at his pace (0 off · 1 on)',0,1,1,1,'Speed cues'],['cueBody','Speed cue: his body fidgets at his pace (0 · 1)',0,1,1,0,'Speed cues'],['cueTrail','Speed cue: a trail on his ring\'s fill (0 · 1)',0,1,1,1,'Speed cues'],['sKO','Score: an outlaw down',0,1000,10,100,'Gun view and score'],['sNotch','Score: per notch left on his ring',0,200,5,25,'Gun view and score'],
 ['lean','Camera lean at most (×)',0,0.15,0.005,0.045,'Gamefeel'],['vig','Dark edges at most',0,1,0.05,0.6,'Gamefeel'],['hbAt','Heartbeat starts at danger',0,1,0.05,0.15,'Gamefeel'],['hbFast','Heartbeat: fastest gap (s)',0.2,1.2,0.05,0.45,'Gamefeel'],['edge','Edge pulse fades in (s)',0.1,2,0.05,0.4,'Gamefeel'],
 ['wLo','Pilgrim / Buckaroo pace: slowest (×)',0.1,1,0.05,0.5,'Gamefeel'],['wHi','Pilgrim / Buckaroo pace: fastest (×)',1,3,0.05,1.5,'Gamefeel'],['wT','Pilgrim / Buckaroo pace: changes about every (s)',0.2,4,0.1,1,'Gamefeel']];
const arDefaults=list=>Object.fromEntries(list.map(r=>[r[0],r[5]]));
// In the game the High Noon tuners live in the debug menu (Debug › High Noon › Tuners). HN_TUNE.get() reads them
// back as the changes from their defaults: {g: the duel, y: you, k: the rest, man: every outlaw}. (In the Review Hub
// the same object read its own saved sliders, so the engine below is the very same code.)
const HN_TUNE={get(){const pick=(list,pre)=>{const o={};list.forEach(r=>{const v=tune('hn'+pre+r[0]);if(v!=null&&Math.abs(v-r[5])>1e-9)o[r[0]]=v});return o};
 return {g:pick(AR_G_T,'G_'),y:pick(AR_YOU_T,'Y_'),k:pick(AR_K_T,'K_'),man:pick(AR_MAN_T,'M_')}},set(){}};
const arSty=(S,k)=>({...SO_STY[k],per:S.k['per_'+k],spread:S.k['spr_'+k],grow:S.k['grow_'+k],climb:S.k['climb_'+k],reaim:S.k['reaim_'+k]});
function arDiff(o,d){const r={};for(const k in o)if(o[k]!==d[k])r[k]=o[k];return r}
function arDuelCode(S){return {v:AR_VER,df:S.diff,seed:S.seed,g:arDiff(S.g,arDefaults(AR_G_T)),y:arDiff(S.y,arDefaults(AR_YOU_T)),k:arDiff(S.k,arDefaults(AR_K_T)),
 m:S.men.map(m=>({p:m.spot,e:m.e,sp:m.sp,gr:m.grudge,t:arDiff(m.t,arManDefaults(m.e))}))}}
function arFromCode(c){return {diff:c.df||'gunslinger',seed:c.seed,g:{...arDefaults(AR_G_T),...c.g},y:{...arDefaults(AR_YOU_T),...c.y},k:{...arDefaults(AR_K_T),...(c.k||{})},allow12:c.m.length>6,
 men:c.m.map(x=>({spot:x.p,e:x.e,sp:x.sp||'yellow',grudge:x.gr??null,t:{...arManDefaults(x.e),...x.t}}))}}
function arSim(S){const R=soRand(S.seed),D=SO_DIFF[S.diff]||SO_DIFF.gunslinger;S.k={...arDefaults(AR_K_T),...(S.k||{})};const K=S.k;AR_GZ=K.gz;
 // m = one outlaw. eye = who he's looking at (an index, or AR_YOU); eyeT = time until his eyes move on;
 // flick = 1 → 0 just after his eyes jump (the cue); grudge = Angry's target;
 // downT = when he went down (for the fall); mf = when he last fired (muzzle flash)
 const men=S.men.map((d,i)=>{const sp=AR_SPOTS[d.spot],sc=SO_SPD[d.sp]?d.sp:'yellow';return {i,d,sp,x:sp.x,foot:sp.foot,s:sp.s,e:d.e,t:d.t,spd:sc,climb:1/K['f_'+sc],refill:K['r_'+sc],nerve:d.t.start,prev:d.t.start,alive:true,ko:false,
  eye:AR_YOU,eyeT:0.4+R()*0.8,twitch:0,flick:0,grudge:null,downT:null,mf:null}});
 men.forEach(m=>{const others=men.filter(x=>x!==m).map(x=>x.i);
  if(m.e==='angry'){const gd=m.d.grudge;m.grudge=(gd===AR_YOU||(gd!=null&&men[gd]&&gd!==m.i))?gd:[AR_YOU,...others][Math.floor(R()*(others.length+1))];m.eye=m.grudge}
  else m.eye=[AR_YOU,...others][Math.floor(R()*(others.length+1))];
  // Pilgrim / Buckaroo: each man's own fill speed varies a little, so somebody always cracks first, around the clock
  m.self=m.climb*m.t.self*(0.8+0.4*R());m.selfK=K.wLo+(K.wHi-K.wLo)*R();m.selfT=K.wT*(0.5+R())});
 const sim={S,R,D,men,step:0,ph:'tension',pt:0,cam:{x:480,y:300,z:1},fx:[],dz:0,hbT:0,edge:{L:0,R:0},onYou:0,youF:{nerve:0,prev:0,rate:0},
  you:{yn:0,prev:0,twitch:0,dDown:-1,look:null,de:S.y.deStart},brk:null,shots:[],nextShot:0,deOn:0,deUsed:false,youDead:false,youHitT:null,missed:0,missT:null,log:[],score:0,res:null,style:'roll',endT:null};
 const xOf=id=>id===AR_YOU?AR_YX:men[id].x,nm=id=>id===AR_YOU?'you':AR_SPOTS[men[id].d.spot].name;
 sim.nm=nm;
 // can this man still be shot / does he still shoot? (a downed man is out of it)
 const armed=id=>id===AR_YOU?!sim.youDead:men[id].alive;sim.armed=armed;
 // ---- who he shoots: k = 0 his first shot (by his eye type), k = 1 his second (the first toucher) ----
 // Your stare never picks you as a target (Jan 1 and 2, Shawn's call): only the OUTLAWS watching a Wide man count.
 // If his first target is already out, his first shot goes straight to his second target.
 // k = 2 his third shot: always you, if neither of his first two went at you (so the last one standing has to be you)
 sim.pick=(m,k)=>{const first=sim.brk?sim.brk.who:null,ok=id=>id!=null&&id!==m.i&&armed(id);
  if(k===2)return m.atYou||!armed(AR_YOU)?[null,'he already shot at you']:[AR_YOU,'third: always you'];
  const eb=sim.brk?m.eb:m.eye,lookers=sim.brk?m.lookers:men.filter(o=>o!==m&&o.alive&&o.eye===m.i).map(o=>o.i);
  let t0,w0;if(m.e==='angry'){t0=m.grudge;w0='Angry: his grudge'}else if(m.e==='sad'){t0=eb;w0='Sad: the one he was looking at'}
  else if(m.e==='wide'){t0=lookers.filter(ok).sort((a,b)=>Math.abs(xOf(a)-m.x)-Math.abs(xOf(b)-m.x))[0]??null;w0='Wide: the outlaw looking at him'}else{t0=first;w0='Squint: the first to touch his gun'}
  // his second target: the first toucher (a Squint already went for him, so his second goes where his eyes were);
  // if he IS the first toucher, his second also goes where his eyes were
  const sq=m.e==='squint'||first===m.i,t1=sq?eb:first,w1=sq?'where his eyes were':'the first to touch his gun';
  if(k===0){if(ok(t0))return [t0,w0];if(ok(t1))return [t1,w0.split(':')[0]+': his first target was out, so '+w1];return [null,'nobody left he\'d shoot']}
  return ok(t1)?[t1,'second: '+w1]:[null,'nobody left he\'d shoot']};
 // ---- someone touches his gun: the break. Freeze his nerve, eyes and lookers; schedule every man's two shots ----
 sim.doBreak=who=>{const y=sim.you,G=S.g;sim.brk={who,step:sim.step};
  men.forEach(m=>{m.eb=m.eye;m.lookers=men.filter(o=>o!==m&&o.alive&&o.eye===m.i).map(o=>o.i);
   const n=Math.max(0,Math.min(1,m.nerve))*8;m.nb=n;m.t1=G.lead+(m.i===who?((S.diff||'gunslinger')==='gunslinger'?(G.leadFirst??0.5):(G.leadFirstP??0.75)):0)+G.notch*(8-n);   /* his head start depends on the difficulty */m.t2=m.t1+m.refill;/* C: the ring empties at his first shot, then refills at his colour's speed */
   m.t3=m.t2+m.refill;/* Dec 30: and once more for his third shot, which is always at you (unless one of the first two already was) */m.f1=m.f2=m.f3=false;m.atYou=false});
  sim.ph='cut';sim.pt=0;sim.nextShot=S.y.drawRest+(S.y.drawFull-S.y.drawRest)*y.yn;sim.fx.push(['draw'])};
 // ---- your shot: spread from the style, the shot count and the swing. It lands on whoever is IN FRONT at that point ----
 sim.fire=(ax,ay)=>{const St=arSty(S,sim.style),n=sim.shots.length;if(n>=12||sim.pt<sim.nextShot)return;const prev=sim.shots[n-1],swing=prev?Math.hypot(ax-prev.ax,ay-prev.ay):0;
  const sp=St.spread+(n%6)*St.grow+(swing>220?St.reaim*14:0),a=R()*Math.PI*2,r=R()*sp*(sim.deOn>0?K.deSpread:1);const x=ax+Math.cos(a)*r,y=ay+Math.sin(a)*r-(n%6)*St.climb;
  const h=sim.hitAt(x,y);sim.shots.push({t:sim.pt,ax,ay,x,y,hit:h?h.i:null});sim.fx.push(['shot']);sim.nextShot=sim.pt+St.per+(n===5?K.gun2:0);   // gun 2 comes up after 6 shots
  if(h&&armed(h.i)){const m=men[h.i],left=Math.max(0,((m.f2?m.t3:m.f1?m.t2:m.t1)-sim.pt)/S.g.notch);   // notches left on his ring = your speed bonus
   m.alive=false;m.ko=D.kid;m.downT=sim.pt;sim.log.push({by:AR_YOU,tgt:m.i,t:sim.pt,you:true,why:'your shot'});sim.score+=K.sKO+Math.round(left*K.sNotch)}};
 // (in the gun view the men are seen through a tighter lens, so hits are tested where they're drawn there)
 // returns {i}: the man nearest the front whose body, or his raised gun arm, is under that point. A hit anywhere on him
 // puts him down (Jan 2: shooting the gun out of his hand is gone; it was never taught and left men standing, which
 // confused the result).
 sim.hitAt=(x,y)=>{let best=null;for(const m of men){if(!m.alive)continue;const z=stZoom(m.x,m.foot,m.s,AR_GZ);
   const body=x>z.x-6*z.s&&x<z.x+6*z.s&&y>z.foot-22*z.s&&y<z.foot,arm=x>=z.x+6*z.s&&x<z.x+9*z.s&&y>z.foot-13*z.s&&y<z.foot-9*z.s;
   if((body||arm)&&(!best||m.foot>best.foot))best=m}return best?{i:best.i}:null};
 // an outlaw's bullet is stopped by any standing man across its path (the one nearest the shooter takes it)
 const chest=id=>id===AR_YOU?[AR_YX,AR_YY]:[men[id].x,men[id].foot-13*men[id].s];
 sim.blocker=(by,tgt)=>{const [x0,y0]=chest(by),[x1,y1]=chest(tgt);let best=null,bd=1e9;
  for(const m of men){if(m.i===by||m.i===tgt||!m.alive)continue;const bx0=m.x-5*m.s,bx1=m.x+5*m.s,by0=m.foot-22*m.s,by1=m.foot;
   for(let k=1;k<20;k++){const u=k/20,px=x0+(x1-x0)*u,py=y0+(y1-y0)*u;if(px>bx0&&px<bx1&&py>by0&&py<by1){if(u<bd){bd=u;best=m.i}break}}}return best};
 // ---- an outlaw fires (k = 0 or 1): pick, check for a man in the way, then it lands ----
 const outlawShot=(m,k)=>{let [tgt,why]=sim.pick(m,k);if(tgt==null&&k===2)return;/* no third shot needed: he isn't firing */m.mf=sim.pt;sim.fx.push(['far']);if(tgt==null){sim.log.push({by:m.i,tgt:null,t:sim.pt,why});return}
  if(tgt===AR_YOU)m.atYou=true;
  const bl=sim.blocker(m.i,tgt);if(bl!=null){tgt=bl;why+=' (blocked: hit the man in the way)'}
  if(tgt===AR_YOU){if(D.kid){sim.missed++;sim.missT=sim.pt;sim.fx.push(['pop',3]);sim.log.push({by:m.i,tgt,t:sim.pt,why,miss:true});return}
   sim.youDead=true;sim.youHitT=sim.pt;sim.fx.push(['fall']);sim.log.push({by:m.i,tgt,t:sim.pt,why});return}
  const v=men[tgt];v.alive=false;v.ko=D.kid;v.downT=sim.pt;sim.fx.push(['fall']);sim.log.push({by:m.i,tgt,t:sim.pt,why})};
 // ---- the summary once the gun view is over ----
 sim.resolve=()=>{const first=sim.brk.who,log=sim.log,left=men.filter(m=>m.alive).length,win=!sim.youDead&&left===0,yh=log.filter(e=>e.you).length,ys=sim.shots.length;
  const md=[];if(win)md.push(D.kid?'All rounded up':'Win');if(win&&yh===1)md.push('Let them do the work');if(win&&ys===yh&&ys>0)md.push('Clean six');if(win&&!sim.deUsed)md.push('Cold blood');if(win&&first===AR_YOU)md.push('First on the draw');
  if(D.kid&&!sim.missed)md.push('Not a scratch');
  const killer=log.find(e=>e.tgt===AR_YOU&&!e.miss);
  const stand=D.kid?(left===0?'Yee-haw! All rounded up':'Time\'s up, buckaroo'):left===0&&sim.youDead?'Nobody walks away':win?'Last one standing':sim.youDead?'Shot by '+(killer.by===AR_YOU?'yourself':'the man at '+nm(killer.by)):'Still standing, but so are they';
  sim.res={win,youDead:sim.youDead,left,log,md,score:sim.score,react:ys?sim.shots[0].t:null,stand}};
 // ---- ONE STEP of the duel. inp = this step's input: x, y = the world point you look/aim at; d = Hand held;
 //      draw = DRAW pressed; fire = fire held; de = Dead-eye pressed; style = the triangle corner ----
 sim.tick=inp=>{const dt=AR_STEP,y=sim.you;sim.step++;if(sim.ph!=='gun'&&sim.ph!=='cut')sim.style=inp.style||sim.style;
  sim.edge.L=Math.max(0,sim.edge.L-dt/K.edge);sim.edge.R=Math.max(0,sim.edge.R-dt/K.edge);men.forEach(m=>m.flick=Math.max(0,m.flick-dt*4));
  if(sim.ph==='tension'){sim.pt+=dt;
   y.look=null;for(const m of men){if(Math.abs(inp.x-m.x)<6*m.s+6&&inp.y>m.foot-24*m.s&&inp.y<m.foot+10){if(y.look==null||m.foot>men[y.look].foot)y.look=m.i}}
   let yRate=0;
   if(D.gaze){// your hand: hold to creep to the grip; a press shorter than 12 steps (0.2 s) is a twitch that pulls their eyes
    if(inp.d&&y.dDown<0)y.dDown=sim.step;if(!inp.d&&y.dDown>=0){if(sim.step-y.dDown<12){y.twitch=S.y.twitch;y.yn=Math.min(0.95,y.yn+0.05)}y.dDown=-1}
    y.prev=y.yn;if(inp.d)y.yn=Math.min(1,y.yn+(y.yn>0.8?S.y.slow:S.y.hold)*dt);else y.yn=Math.max(0,y.yn-S.y.drain*dt);y.twitch=Math.max(0,y.twitch-dt);
    sim.youF.prev=sim.youF.nerve;sim.youF.nerve=y.yn;yRate=Math.max(0,(y.yn-y.prev)/dt);
    // your hand reaching the grip IS touching your gun; so is DRAW. Either one breaks it, with you as the first toucher
    if(inp.draw||y.yn>=1){sim.doBreak(AR_YOU);return}}
   men.forEach(m=>m.prev=m.nerve);
   men.forEach(m=>{const others=[AR_YOU,...men.filter(x=>x!==m).map(x=>x.i)];
    // eyes: an Angry man never takes his eyes off his grudge; a Wide looks at whichever outlaw is watching him; the rest
    // wander (a Squint's dart about much faster). Watching a man never makes him turn on you (Jan 1, 2027: Shawn's call;
    // it still raises his nerve). Only a twitch or reaching for your gun pulls their eyes to you.
    m.eyeT-=dt;let want=m.eye;
    const lk=m.e==='wide'?men.filter(o=>o!==m&&o.alive&&o.eye===m.i).map(o=>o.i).sort((a,b)=>Math.abs(xOf(a)-m.x)-Math.abs(xOf(b)-m.x))[0]:null;
    if(m.e==='angry')want=m.grudge;
    else if(lk!=null)want=lk;
    else if(D.gaze&&(y.twitch>0||(inp.d&&y.yn>0.3)))want=AR_YOU;
    else if(m.eyeT<0){want=others[Math.floor(R()*others.length)];m.eyeT=(m.e==='squint'?m.t.eyeSq:m.t.eyeEvery)*(0.7+0.6*R())}
    if(want!==m.eye){m.flick=1;sim.fx.push(['flick',m.i]);if(want===AR_YOU){sim.edge[m.x<480?'L':'R']=1;sim.fx.push(['look'])}}m.eye=want;
    // nerve. Gunslinger: watched = cracks faster (you looking = the big push, each outlaw watching = a small one),
    // nobody watching = calms down, and your moving hand unsettles everyone. Pilgrim / Buckaroo: it fills by itself.
    let r;if(D.gaze){const seen=y.look===m.i,wt=men.filter(o=>o!==m&&o.eye===m.i).length;r=m.climb+(seen?m.t.stare:0)+wt*m.t.watched-(!seen&&!wt?m.t.calm:0)+yRate*S.y.push}
    // Pilgrim / Buckaroo: it rises on its own, and the speed wanders: every ½–1½ s he picks a new pace (half to
    // one-and-a-half times his usual), so you can't just count; you have to keep reading the rings
    else{m.selfT-=dt;if(m.selfT<=0){m.selfK=K.wLo+(K.wHi-K.wLo)*R();m.selfT=K.wT*(0.5+R())}r=m.self*m.selfK}
    m.nerve=Math.max(0,m.nerve+r*dt);m.twitch=Math.max(0,m.twitch-dt);if(R()<dt*m.t.handFx)m.twitch=0.35;soFeel(m,dt,S.g,sim.fx,m.i)});
   sim.onYou=men.filter(m=>m.alive&&m.eye===AR_YOU).length;
   // the clock: from the warning time before 12 the most nervous man goes into his warning; at 12 he touches
   const top=men.slice().sort((a,b)=>b.nerve-a.nerve)[0];if(sim.pt>=S.g.tension-S.g.tellMin)top.nerve=Math.max(top.nerve,S.g.tellAt);if(sim.pt>=S.g.tension)top.nerve=1;
   const br=men.find(m=>m.nerve>=1);if(br){br.nerve=1;sim.doBreak(br.i);return}
   // gamefeel: danger → the camera leans toward the top man, the heartbeat quickens, the clock ticks each second
   sim.dz=soDanger(men,y.yn);soCamStep(sim.cam,top.x,top.foot-14*top.s,sim.dz,dt,K.lean);sim.hbT-=dt;if(sim.dz>K.hbAt&&sim.hbT<=0){sim.fx.push(['beat',0.4+0.6*sim.dz]);sim.hbT=1.05-(1.05-K.hbFast)*sim.dz}
   if(Math.floor(sim.pt)!==Math.floor(sim.pt-dt))sim.fx.push(['tick',0.4+0.9*sim.pt/S.g.tension]);return}
  if(sim.ph==='cut'){sim.pt+=dt;if(!sim.wh&&sim.pt>=S.g.freeze){sim.wh=1;sim.fx.push(['whip'])}if(sim.pt>=S.g.freeze+S.g.cut){sim.ph='gun';sim.pt=0}return}
  if(sim.ph==='gun'){sim.pt+=dt*(sim.deOn>0?K.deSlow:1);if(inp.de&&y.de>=1&&!sim.deUsed){sim.deUsed=true;sim.deOn=1;y.de=0}
   if(inp.fire&&!sim.youDead)sim.fire(inp.x,inp.y);
   // the volley: every armed man fires when his ring fills (first shot), again when it refills (second shot), and a
   // third time at you if neither of those was at you
   men.forEach(m=>{if(!armed(m.i))return;if(!m.f1&&sim.pt>=m.t1){m.f1=true;outlawShot(m,0)}else if(m.f1&&!m.f2&&sim.pt>=m.t2){m.f2=true;outlawShot(m,1)}else if(m.f2&&!m.f3&&sim.pt>=m.t3){m.f3=true;if(m.atYou||sim.youDead)return;outlawShot(m,2)}});
   // it's over when you're down, nobody armed is left, or every shot has been fired (a short beat after, to see it land)
   const busy=men.some(m=>armed(m.i)&&!(m.f3||(m.f2&&m.atYou)));if(sim.endT==null&&(sim.youDead||!men.some(m=>armed(m.i))||!busy))sim.endT=sim.pt;
   if(sim.endT!=null&&sim.pt-sim.endT>K.endBeat){sim.resolve();sim.ph='done';sim.pt=0;sim.fx.push(['whip'])}return}
  sim.pt+=dt};
 return sim}

const AR_LOOKS=[1,3,0,2,4,1,3,0,2,4,1,3];
function arDizzy(g,k,x,foot,s,t,spr){g.save();g.translate(x,foot);g.rotate(0.32+Math.sin(t*3)*0.05);g.scale(1,0.72);g.translate(-x,-foot);hnMan(g,k,x,foot,s,{spr,reach:0});g.restore();
 for(let i=0;i<3;i++){const a=t*4+i*Math.PI*2/3,sx=x+Math.cos(a)*6*s+4*s,sy=foot-18.5*s+Math.sin(a)*1.6*s;g.fillStyle='#f2c94c';g.beginPath();for(let j=0;j<10;j++){const q=-Math.PI/2+j*Math.PI/5,rr=j%2?0.6*s:1.5*s;g.lineTo(sx+Math.cos(q)*rr,sy+Math.sin(q)*rr)}g.fill()}}
/**
 * arBigMan: a duel man drawn with the big 32×40 rig sprites (René Rondo) instead of the small duel sprite. Same height
 * as the other men (22 sprite rows × s), feet on the same spot. His frame follows the duel: standing → hand on the grip
 * (once his hand has crept over halfway) → gun out (drawn) → the shot (flash).
 * Shot (Jan 2): he falls from where he stands. His boots stay on his spot and he topples over them through the fall
 * frames (sprites/outlaw/outlaw.py, RENE_FALL), his hat flying off on its own. AR_FALL = [frame, when it starts, in
 * seconds since he was hit]: the lean is held a moment (anticipation), the topple speeds up, then a bounce and he's still.
 * He falls away from the middle, where your own gun is, so it doesn't cover him (towards it only when he's near the edge).
 */
const AR_FALL=[['fall1',0],['fall2',0.09],['fall3',0.17],['fall4',0.23],['fall5',0.28],['fall6',0.34],['fall5',0.41],['fallen',0.47]];
function arBigMan(g,m,x,foot,s,t,o,look){
 const px=22*s/37,sq=o.sq||0,dy=o.dy||0;              // px = one sprite pixel on screen (his figure fills rows 1–37 of 40)
 g.save();g.imageSmoothingEnabled=false;
 if(!m.alive){const k=Math.max(0,o.now-(m.downT??0));let fr='fall1';AR_FALL.forEach(([n,at])=>{if(k>=at)fr=n});const im=OL_IMG(look,fr,true);
  if(im.complete&&im.width){const w=im.width/2*px,h=im.height/2*px,land=fr==='fall5'&&k<0.34?0.12:0;      // large frames are drawn at 2×, so half their size = sprite pixels; land = the squash as he hits the dirt
   g.translate(x,foot+1);g.scale((x>200&&(x<480||x>760)?-1:1)*(1+land*0.5),1-land);g.drawImage(im,-20*px,-h,w,h)}          // 20 = the column his boots stand on
  g.restore();return}
 const won=o.won,fr=won?'front_angrysmile':o.drawn?(o.flash?'front_fire22':'front_fire21'):(o.reach||0)>0.5?'front_grip':'front_stand';   // he beat you: the angry smile
 const im=OL_IMG(look,fr,true);
 if(im.complete){const h=40*px,ww=h*0.8*(1+sq*0.12),hh=h*(1-sq*0.12);g.drawImage(im,x+(o.tr||0)-ww/2,foot+dy-hh*38/40,ww,hh)}g.restore()}
// one man in a view: standing (drawn or not), falling, or dizzy
function arMan(g,m,x,foot,s,t,o){const k=AR_LOOKS[m.i%AR_LOOKS.length],lk=m.d&&m.d.look;
 if(lk&&SCENE_ATLAS.outlaw[lk+'_big_front_stand']){arBigMan(g,m,x,foot,s,t,o,lk);return}   // a named character (René): his big scene sprites
 const spr=arSpr(m.spd||'yellow',m.i);
 if(!m.alive&&m.ko){arDizzy(g,k,x,foot,s,t,spr);return}
 g.save();if(!m.alive){const a=Math.min(1,Math.max(0,(o.now-(m.downT??0))*4));g.translate(x,foot);g.rotate(a*(x<480?1.4:-1.4));g.translate(-x,-foot)}
 hnMan(g,k,x+(o.tr||0),foot,s,{spr,reach:o.reach,drawn:o.drawn&&m.alive,flash:o.flash,arm:true,armCol:SO_SPD[m.spd||'yellow'].col,sq:o.sq||0,dy:o.dy||0});g.restore()}
/**
 * arManFx — how a man moves in the standoff (Dec 30). Returns {tr, dy, sq, reach}:
 *   tr / dy   his sideways / up-down offset. An ANGRY man shakes harder and harder as his nerve rises, as if he can't
 *             hold his anger in; everyone else only trembles near the end. With the "body pace" speed cue, he also
 *             fidgets at his colour's pace (purple fast and twitchy, green barely moving).
 *   sq        squash and stretch for a moment when his eyes switch targets (m.flick runs 1 → 0 over 0.25 s).
 *   reach     where his hand is, 0 = hanging loose … 1 = on the grip. It follows his nerve, smoothed (m.rs) so it
 *             slides down rather than jumping; a twitch adds a quick jerk.
 */
function arManFx(sim,m,t,live){const K=sim.S.k,nv=m.nerve,s=m.s;let tr=0,dy=0;
 if(live){if(m.e==='angry'){const a=Math.pow(nv,1.5);tr=Math.sin(t*61+m.i*7)*a*0.75*s;dy=Math.sin(t*47+m.i*3)*a*0.35}
  else if(nv>0.6)tr=Math.sin(t*38+m.i)*0.6*(nv-0.6)*3;
  if(K.cueBody){const i=SO_SK.indexOf(m.spd),hz=0.5+i*0.55;tr+=Math.sin(t*Math.PI*2*hz+m.i)*(0.15+i*0.07)*s;dy+=-Math.abs(Math.sin(t*Math.PI*2*hz*2+m.i))*(0.1+i*0.06)}}
 const fl=m.flick||0,sq=live?Math.sin((1-fl)*Math.PI*2)*fl*0.16:0;
 const want=sim.brk?1:Math.min(0.85,nv*0.85)+(m.twitch>0?0.25:0);m.rs=m.rs==null?want:m.rs+(want-m.rs)*0.16;
 return {tr,dy,sq,reach:Math.min(1,m.rs)}}
function arSweat(g,m,t){if(m.e!=='sad')return;const nv=m.nerve,n=Math.round(1+nv*5),s=m.s;
 for(let j=0;j<n;j++){const sp=0.7+nv*1.6,ph=(t*sp+j/n+m.i*0.37)%1,sd=j%2?1:-1,x=m.x+sd*(3.2+ph*6.5)*s,y=m.foot-20*s-Math.sin(ph*Math.PI)*3.2*s+ph*2.5*s,r=Math.max(1.4,0.75*s);
  g.globalAlpha=Math.min(1,(1-ph)*1.6);g.fillStyle='#9fd8ff';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.beginPath();g.moveTo(x-r*0.85,y-r*0.4);g.lineTo(x+sd*r*0.6,y-r*2.3);g.lineTo(x+r*0.85,y-r*0.4);g.fill();
  g.fillStyle='#fff';g.fillRect(x-r*0.35,y-r*0.35,Math.max(1,r*0.35),Math.max(1,r*0.35));g.globalAlpha=1}}
function arDrawFrame(g,sim,t,opt){const S=sim.S,res=sim.ph==='done'&&sim.res;
 const f=res?1:Math.min(1,sim.ph==='tension'?sim.pt/S.g.tension:1);if(sim.bg)sim.bg(g,t,f,1);else{stDraw(g,1);stClock(g,f,1);stShimmer(g,t)}   /* sim.bg: a level's own backdrop (Dec 31: Baxter's shack), else Main Street */
 if(opt.grid){AR_GRID.forEach(p=>{g.strokeStyle='rgba(255,248,236,0.35)';g.setLineDash([4,4]);g.beginPath();g.ellipse(p.x,p.foot,6*p.s,1.6*p.s,0,0,7);g.stroke();g.setLineDash([]);a2t(g,p.name,p.x,p.foot+10,10,'rgba(255,248,236,0.6)','system-ui')})}
 // back rows first, so men in front cover the edges of those behind
 sim.men.slice().sort((a,b)=>a.foot-b.foot).forEach(m=>{const live=!res&&m.alive,fx=arManFx(sim,m,t,live);
  arMan(g,m,m.x,m.foot,m.s,t,{tr:fx.tr,dy:fx.dy,sq:fx.sq,reach:fx.reach,drawn:!!sim.brk,now:res?9:sim.pt,won:!!(res&&!res.win)});if(live)arSweat(g,m,t)});
 hnHand(g,58,474,3.4,sim.brk&&sim.brk.who===AR_YOU?1:Math.min(1,sim.you.yn),{t,twitch:sim.you.twitch>0,sweat:sim.you.yn>0.6,shirt:'#36455a',sleeve:'#36455a'})}

function soRing3(g,x,y,r,m,o,t){const fill=Math.max(0,Math.min(1,o.fill??m.nerve)),rate=o.tense?(m.rate||0):0,heat=Math.min(1,rate/0.45),tell=o.tense&&m.tellT>0,sp=o.tense?(m.spike||0):0,fl=m.flick||0;
 RING_HEAT.glow(g,x,y,r,heat,tell);   // (the highlight is shared with the Campaign Trail's rings: 005_drawing-helpers.js)
 // speed cue "beat" (Dec 30): the ring thumps like a heart at his colour's pace: green 50 beats a minute … purple 160,
 // each beat a double thump (lub-dub), so you can see at a glance who's quick
 const si=Math.max(0,SO_SK.indexOf(o.spd)),bt=o.cue&&o.cue.beat?(()=>{const ph=(t*(50+si*22)/60+(m.i||0)*0.13)%1;return Math.exp(-ph*14)+0.55*Math.exp(-Math.abs(ph-0.2)*16)})():0;
 const pr=r*(RING_HEAT.pulse(heat,t,sp)+fl*0.22+bt*0.1);   // fl: a pulse when his eyes switch targets; bt: his heartbeat
 g.fillStyle='#2b1d14';g.beginPath();g.arc(x,y,pr,0,7);g.fill();
 const tw=Math.max(3.5,pr*0.26),rm=pr-tw/2;g.lineWidth=tw;g.strokeStyle='rgba(232,216,176,0.3)';g.beginPath();g.arc(x,y,rm,0,7);g.stroke();
 if(o.spd){g.strokeStyle=SO_SPD[o.spd].col;g.lineWidth=2.5;g.beginPath();g.arc(x,y,pr+1.2,0,7);g.stroke()}   // his colour = his speed
 g.strokeStyle=fill>0.8?'#c23b22':'#f2a93a';g.lineWidth=tw*0.7;g.beginPath();g.arc(x,y,rm,-Math.PI/2,-Math.PI/2+fill*Math.PI*2);g.stroke();
 // speed cue "trail" (Dec 30): a fading streak behind the tip of the fill, longer for faster colours (like motion lines)
 if(o.cue&&o.cue.trail&&fill>0.02){const tip=-Math.PI/2+fill*Math.PI*2,L=Math.min(fill*Math.PI*2,0.25+si*0.22);for(let q=0;q<6;q++){const a0=tip-L*(q+1)/6,a1=tip-L*q/6;g.strokeStyle='rgba(255,248,236,'+(0.55*(1-q/6))+')';g.lineWidth=tw*0.35;g.beginPath();g.arc(x,y,rm+tw*0.62,a0,a1);g.stroke()}}
 // the 8 notches: one every half second of shot timing
 g.strokeStyle='#2b1d14';g.lineWidth=Math.max(1.5,pr*0.09);for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4;g.beginPath();g.moveTo(x+Math.cos(a)*(pr-tw),y+Math.sin(a)*(pr-tw));g.lineTo(x+Math.cos(a)*pr,y+Math.sin(a)*pr);g.stroke()}
 // chevrons riding the tip of the fill: more of them the faster he's climbing
 const n=rate>0.45?3:rate>0.22?2:rate>0.08?1:0,tip=-Math.PI/2+fill*Math.PI*2;RING_HEAT.chevrons(g,x,y,rm,tw,tip,n,'#fff8ec');
 // the eyes: two round whites, pupils toward who he's looking at (dead centre with a glint = you); a flick squashes them
 const er=pr-tw-0.5,ew=er*0.36,eh=ew*(1-fl*0.5),you=o.eye==='you',dv=you?{x:0,y:0}:typeof o.eye==='object'?o.eye:{x:o.eye||0,y:0},ty=o.type;
 [-1,1].forEach(sd=>{const cx=x+sd*er*0.47,cy=y+er*0.12;const big=ty==='wide'?1.18:1;
  g.fillStyle='#f4ead8';g.beginPath();g.ellipse(cx,cy,ew*big,eh*big,0,0,7);g.fill();
  const nv=Math.max(0,Math.min(1,o.nv??fill));
  // Wide: big pupils that narrow as his nerve rises (0.85 of the eye when calm, 0.3 at full nerve)
  const pw=ty==='wide'?ew*big*(0.85-0.55*nv):ew*(you?0.6:0.5);
  if(ty==='squint'){// a squint: the round eye, a flat top lid and a flat bottom lid leaving a slit, the pupil in the slit
   const sl=eh*0.34;g.fillStyle='#14100c';g.beginPath();g.arc(cx+dv.x*ew*0.55,cy,Math.min(sl*1.05,pw*0.8),0,7);g.fill();
   g.fillStyle='#2b1d14';g.fillRect(cx-ew*1.15,cy-eh*1.25,ew*2.3,eh*1.25-sl);g.fillRect(cx-ew*1.15,cy+sl,ew*2.3,eh*1.25-sl);
   g.strokeStyle='#f4ead8';g.lineWidth=Math.max(1.4,er*0.11);g.beginPath();g.moveTo(cx-ew*1.15,cy-sl);g.lineTo(cx+ew*1.15,cy-sl);g.moveTo(cx-ew*1.15,cy+sl);g.lineTo(cx+ew*1.15,cy+sl);g.stroke()}
  else{g.fillStyle='#14100c';g.beginPath();g.arc(cx+dv.x*ew*0.45,cy+dv.y*eh*0.4,pw,0,7);g.fill()}
  if(you&&ty!=='squint'){g.fillStyle='#fff';g.fillRect(cx-pw*0.4,cy-pw*0.55,Math.max(1,pw*0.32),Math.max(1,pw*0.32))}
  // the brow line that says his type (a Squint's lids say it already)
  g.strokeStyle='#f4ead8';g.lineWidth=Math.max(1.6,er*0.13);g.lineCap='round';g.beginPath();
  if(ty==='angry'){g.moveTo(cx+sd*ew*1.0,cy-eh*1.6);g.lineTo(cx-sd*ew*0.9,cy-eh*0.95)}           // high on the outside, low by the nose
  else if(ty==='sad'){g.moveTo(cx+sd*ew*1.0,cy-eh*0.95);g.lineTo(cx-sd*ew*0.9,cy-eh*1.6)}          // low on the outside, high in the middle
  g.stroke();g.lineCap='butt'});
 // his place in the firing order, on a tab on top
 if(o.num){const bw=Math.max(14,r*1.05),bh=Math.max(11,r*0.8),bx=x-bw/2,by=y-pr-bh-1;g.fillStyle=o.num===1?'#c23b22':'#e8d8b0';soRR(g,bx,by,bw,bh,3);g.fill();g.strokeStyle='#2b1d14';g.lineWidth=1.2;g.stroke();a2t(g,String(o.num),x,by+bh/2+0.5,bh*0.8,o.num===1?'#fff8ec':'#2b1d14','system-ui')}
 if(fl>0){g.strokeStyle='rgba(255,255,255,'+fl+')';g.lineWidth=2;g.beginPath();g.arc(x,y,pr+2,0,7);g.stroke()}
 RING_HEAT.pop(g,x,y,pr,sp);
 if(tell&&Math.sin(t*28)>-0.3){g.strokeStyle='#c23b22';g.lineWidth=3;g.beginPath();g.arc(x,y,pr+2.5,0,7);g.stroke()}}
const arRingR=m=>Math.max(17,9+Math.min(m.s,9)*0.9),arRingLift=m=>[78,38,0][m.sp.r];
function arDrawRings(g,sim,t,pos,gun){const live=sim.men.filter(m=>sim.armed(m.i));
 const nextT=m=>m.f2?m.t3:m.f1?m.t2:m.t1,due=m=>gun?nextT(m)-sim.pt:-(m.nerve),order=live.slice().sort((a,b)=>due(a)-due(b));
 const place=m=>{const [x,foot,s]=pos(m),r=arRingR(m)*(gun?1.05:1);return [x,Math.max(r+14,foot-24*s-10-r-arRingLift(m)*(gun?AR_GZ:1)),r,foot-23*s]};
 // where his pupils point: a unit vector from his ring to the ring of the man he means (or 'you')
 const aim=m=>{const id=gun?(m.e==='squint'&&!m.f2?(sim.pick(m,1)[0]??m.eb):sim.pick(m,m.f2?2:m.f1?1:0)[0]??m.eb):m.eye;   /* a Squint's pupil always shows his SECOND target */if(id===AR_YOU||id==null)return 'you';const [x0,y0]=place(m),[x1,y1]=place(sim.men[id]),d=Math.hypot(x1-x0,y1-y0)||1;return {x:(x1-x0)/d,y:(y1-y0)/d}};
 live.forEach(m=>{const [x,y,r,top]=place(m);if(top-(y+r+4)>6){g.strokeStyle='rgba(255,248,236,0.45)';g.lineWidth=1.5;g.setLineDash([3,3]);g.beginPath();g.moveTo(x,y+r+4);g.lineTo(x,top);g.stroke();g.setLineDash([])}});
 live.forEach(m=>{const [x,y,r]=place(m),fill=gun?(m.f2?Math.min(1,(sim.pt-m.t2)/m.refill):m.f1?Math.min(1,(sim.pt-m.t1)/m.refill):1-Math.max(0,m.t1-sim.pt)/(sim.S.g.notch*8)):m.nerve;
  soRing3(g,x,y,r,m,{eye:aim(m),type:m.e,fill,num:order.indexOf(m)+1,tense:!gun,spd:m.spd,nv:m.nerve,cue:{beat:!!sim.S.k.cueBeat,trail:!!sim.S.k.cueTrail}},t)})}
function arDrawDebug(g,sim){const nm=sim.nm;
 sim.men.forEach(m=>{if(!m.alive)return;const a=sim.pick(m,0),b=sim.pick(m,1);const lines=[(Math.round(m.nerve*80)/10)+' notches · eyes '+nm(m.eye),'1st → '+(a[0]==null?'nobody':nm(a[0]))+' · 2nd → '+(b[0]==null?'nobody':nm(b[0]))];
  const y=Math.min(440,m.foot+8);g.fillStyle='rgba(20,16,12,0.75)';g.fillRect(m.x-70,y,140,30);lines.forEach((l,k)=>a2t(g,l,m.x,y+9+k*13,10,k?'#f2c94c':'#fff8ec','system-ui'))})}
function arDrawEyesOnYou(g,n){a2t(g,'Eyes on you',200,500,11,'#e8d8b0','system-ui','left');if(!n){a2t(g,'none',200,520,13,'#9fd0e8','system-ui','left');return}
 for(let i=0;i<Math.min(n,8);i++){const x=206+i*22,y=522;g.fillStyle='#f4ead8';g.beginPath();g.ellipse(x,y,8,5,0,0,7);g.fill();g.fillStyle='#14100c';g.beginPath();g.arc(x,y,3,0,7);g.fill()}if(n>8)a2t(g,'+'+(n-8),384,522,12,'#f4ead8','system-ui','left')}
function arDrawEdges(g,sim){[['L',0],['R',960]].forEach(([k,x0])=>{const a=sim.edge[k];if(a<0.02)return;const gr=g.createLinearGradient(x0,0,x0?x0-120:120,0);gr.addColorStop(0,'rgba(194,59,34,'+(0.45*a)+')');gr.addColorStop(1,'rgba(194,59,34,0)');g.fillStyle=gr;g.fillRect(x0?x0-120:0,0,120,540)})}
function arDrawGun(g,sim,ax,ay,t){const St=arSty(sim.S,sim.style);if(sim.bg)sim.bg(g,t,1,AR_GZ);else{stDraw(g,AR_GZ);stClock(g,1,AR_GZ)}const P=m=>{const z=stZoom(m.x,m.foot,m.s,AR_GZ);return [z.x,z.foot,z.s]};
 sim.men.slice().sort((a,b)=>a.foot-b.foot).forEach(m=>{const [x,foot,s]=P(m);arMan(g,m,x,foot,s,t,{reach:1,drawn:true,now:sim.pt});
  if(m.mf!=null&&sim.pt-m.mf<0.07&&m.alive){g.fillStyle='#fff1b0';g.beginPath();g.arc(x+9.5*s,foot-12*s,2.2*s,0,7);g.fill()}});
 arDrawRings(g,sim,t,P,true);
 sim.shots.forEach(s=>{const a=sim.pt-s.t;if(a>=0&&a<0.5){g.fillStyle='rgba(233,228,218,'+(0.8-a*1.5)+')';g.beginPath();g.arc(s.x,s.y-a*30,6+a*30,0,7);g.fill()}});
 const n=sim.shots.length,since=n?sim.pt-sim.shots[n-1].t:9,ph2=Math.min(1,Math.max(0,since)/St.per),kick=since>=0&&since<0.08?(1-since/0.08)*(St.kind==='cock'?0.35:1):0,climb=(n%6)*(St.kind==='fan'?0.05:St.kind==='roll'?0.025:0.006),hammer=St.kind==='cock'?Math.min(1,ph2/0.7):(ph2<0.45?0:1);
 g.save();g.imageSmoothingEnabled=false;g.translate(470+(ax-480)*0.12,470+kick*18);g.scale(9,9);g.rotate(-kick*0.1-climb);hnSleeve(g);g.save();g.rotate(0.18);hnRevRear(g,6-(n%6||(n?6:0)),0,hammer);g.restore();hnFist(g);
 if(since>=0&&since<0.05){g.fillStyle='#fff1b0';g.beginPath();g.arc(-0.8,-11,2.4+since*120,0,7);g.fill()}
 const a=ph2*Math.PI*2;if(St.kind==='fan')hnOther(g,-1+5.5*Math.sin(a+Math.PI/2*0.6),-8.6-(Math.cos(a)>0?0:1.2),'palm');else if(St.kind==='roll')hnOther(g,-1+4*Math.sin(a),-8.8+1.6*Math.cos(a),'palm');else hnOther(g,-4.6,1.4,'thumb',Math.min(1,ph2/0.7)*5.5);g.restore();
 g.strokeStyle='#fff8ec';g.lineWidth=2.5;g.beginPath();g.arc(ax,ay,13,0,7);g.moveTo(ax-22,ay);g.lineTo(ax-8,ay);g.moveTo(ax+8,ay);g.lineTo(ax+22,ay);g.moveTo(ax,ay-22);g.lineTo(ax,ay-8);g.moveTo(ax,ay+8);g.lineTo(ax,ay+22);g.stroke();
 if(sim.deOn>0){g.fillStyle='rgba(120,80,30,0.22)';g.fillRect(0,0,960,540);a2t(g,'DEAD-EYE',480,40,22,'#f2c94c')}
 if(sim.youDead){g.fillStyle='rgba(194,59,34,'+Math.min(0.55,(sim.pt-sim.youHitT)*2)+')';g.fillRect(0,0,960,540)}
 if(sim.missT!=null&&sim.pt-sim.missT<0.7){const k=sim.pt-sim.missT;a2t(g,'Missed me!',480,410-k*40,30,'rgba(242,201,76,'+(1-k/0.7)+')')}
 g.fillStyle='rgba(20,16,12,0.7)';g.fillRect(10,10,130,26);a2t(g,sim.lesson?'LESSON '+sim.lesson:St.name+(n>=6?' · gun 2':''),75,23,13,'#f2c94c','system-ui')}
function arDrawResult(g,sim,t,opt){arDrawFrame(g,sim,t,opt);const res=sim.res,men=sim.men,nm=id=>id===AR_YOU?'You':sim.nm(id),pos=id=>id===AR_YOU?[90,450]:[men[id].x,Math.min(470,men[id].foot-12*men[id].s)];
 const rows=res.log.filter(e=>e.tgt!=null).slice(0,12);
 rows.forEach((e,i)=>{if(sim.pt<0.4+i*0.3)return;const [x0,y0]=pos(e.by),[x1,y1]=pos(e.tgt);g.strokeStyle=e.you?'#f2c94c':e.miss?'#9fd0e8':'#c23b22';g.lineWidth=3;g.setLineDash([10,6]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([]);
  g.fillStyle=e.you?'#f2c94c':e.miss?'#9fd0e8':'#c23b22';g.beginPath();g.arc((x0+x1)/2,(y0+y1)/2,11,0,7);g.fill();a2t(g,String(i+1),(x0+x1)/2,(y0+y1)/2+1,13,'#2b1d14','system-ui')});
 if(res.youDead){g.fillStyle='rgba(194,59,34,'+Math.min(0.35,sim.pt*0.4)+')';g.fillRect(0,0,960,540)}
 hnBig(g,res.stand,110,res.win?'#f2c94c':'#fff8ec');
 g.fillStyle='rgba(20,16,12,0.8)';g.fillRect(150,146,660,40+rows.length*19);a2t(g,(sim.brk.who===AR_YOU?'You touched your gun first':nm(sim.brk.who)+' touched his gun first')+(res.react!=null?'  ·  your first shot '+res.react.toFixed(2)+' s in':'')+'  ·  score '+res.score,480,162,14,'#fff8ec','system-ui');
 rows.forEach((e,i)=>a2t(g,(i+1)+'.  '+e.t.toFixed(2)+' s   '+nm(e.by)+' → '+nm(e.tgt)+(e.miss?' (missed you!)':'')+(opt.debug?'   ('+e.why+')':''),480,183+i*19,12.5,e.you?'#f2c94c':e.miss?'#9fd0e8':'#f0c8b8','system-ui'));
 if(res.md.length)a2t(g,res.md.join('  ·  '),480,470,14,'#f2c94c','system-ui')}
function arDrawBars(g,sim,opt){g.fillStyle='rgba(20,16,12,0.9)';g.fillRect(0,484,960,56);
 if(!sim.lesson){   // (Baxter's lessons don't show the shooting styles: he hasn't taught them)
 const GX=880,GY=512,GR=22,corner=i=>{const a=-Math.PI/2+i*Math.PI*2/3;return [GX+Math.cos(a)*GR,GY+Math.sin(a)*GR]};
 g.strokeStyle='#e8d8b0';g.lineWidth=2;g.beginPath();for(let i=0;i<3;i++){const [x,y]=corner(i);i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.stroke();
 SO_KEYS.forEach((k,i)=>{const [x,y]=corner(i),on=sim.style===k;g.fillStyle=on?'#f2c94c':'#5a4a3a';g.beginPath();g.arc(x,y,on?9:7,0,7);g.fill();g.fillStyle=on?'#2b1d14':'#e8d8b0';g.font='bold 10px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),x,y+0.5)});
 a2t(g,SO_STY[sim.style].name,846,512,13,'#f2c94c','system-ui','right');}
 if(sim.ph==='tension'){if(sim.D.rings)arDrawEyesOnYou(g,sim.onYou);
  if(sim.D.gaze){g.fillStyle=opt.dHeld?'#f2c94c':'#5a4a3a';soRR(g,400,492,120,40,10);g.fill();a2t(g,TOUCH?'Hand':'Hand (hold D)',460,512,TOUCH?16:12,opt.dHeld?'#2b1d14':'#e8d8b0','system-ui');
   g.fillStyle='#a8402e';soRR(g,540,492,120,40,10);g.fill();a2t(g,TOUCH?'DRAW':'DRAW (Space)',600,512,TOUCH?17:13,'#fff8ec','system-ui')}
  else a2t(g,sim.D.kid?'Wait for the flash…':'Read their eyes and rings: wait for the break',560,512,13,'#e8d8b0','system-ui')}
 if(deadEyeOn()){g.fillStyle='#5a4a3a';g.fillRect(24,504,160,14);g.fillStyle='#f2c94c';g.fillRect(24,504,160*sim.you.de,14);g.strokeStyle='#e8d8b0';g.lineWidth=1.5;g.strokeRect(24,504,160,14);a2t(g,sim.you.de>=1?TOUCH?'Dead-eye ready':'Dead-eye ready (E)':'Dead-eye',104,528,11,'#e8d8b0','system-ui')}
 // the top-left pills: difficulty, and REPLAY while one plays
 g.fillStyle='rgba(20,16,12,0.8)';soRR(g,10,10,118,24,8);g.fill();a2t(g,sim.lesson?'LESSON '+sim.lesson:sim.D.name.toUpperCase(),69,22,12,sim.D.kid?'#9fd0e8':sim.D.gaze?'#f2c94c':'#e8d8b0','system-ui');
 if(opt.replay){g.fillStyle='rgba(20,16,12,0.8)';soRR(g,136,10,170,24,8);g.fill();a2t(g,'REPLAY · '+opt.replay,146,22,12,'#9fd0e8','system-ui','left')}}
function arDrawIntro(g,sim,t,lv){arDrawFrame(g,sim,t,{});g.fillStyle='rgba(20,16,12,0.72)';g.fillRect(0,0,960,540);const n=sim.men.length,W=Math.min(200,820/n-20),nmL=id=>id===AR_YOU?'you':(lv.names&&lv.names[id])||sim.nm(id);
 sim.men.forEach((m,i)=>{const x=480-(n*(W+20)-20)/2+i*(W+20);g.fillStyle='#f0dcb0';g.fillRect(x,96,W,270);g.strokeStyle='#7a4b22';g.lineWidth=3;g.strokeRect(x,96,W,270);
  a2t(g,'WANTED',x+W/2,122,24,'#3a2414');if(m.d.look){const im=OL_IMG(m.d.look,'front_stand',true),h=22*4.4*40/37;if(im.complete){g.imageSmoothingEnabled=false;g.drawImage(im,x+W/2-h*0.4,232-h*38/40,h*0.8,h)}}   // a named character's poster shows his big sprite
  else hnMan(g,AR_LOOKS[m.i],x+W/2,232,4.4,{shadow:false,spr:arSpr(m.spd,m.i),arm:true,armCol:SO_SPD[m.spd].col});a2t(g,nmL(m.i),x+W/2,252,16,'#3a2414');
  soRing3(g,x+W/2,288,20,{nerve:0.25},{eye:'you',type:m.e,fill:0.25,spd:m.spd},t);a2t(g,SO_EYES[m.e].name+' eyes · '+SO_SPD[m.spd].name,x+W/2,322,14,SO_EYES[m.e].col);
  a2t(g,(m.e==='angry'?'grudge on '+nmL(m.grudge):SO_EYES[m.e].short)+' · refills '+SO_SPD[m.spd].refill+' s',x+W/2,346,11,'#3a2414','system-ui')});
 a2t(g,lv.title||'High Noon',480,60,32,'#f2c94c');
 a2t(g,sim.D.kid?'Buckaroo: wait for the flash, then shoot them in ring order. Nothing can hurt you.':sim.D.gaze?'Your gaze raises anyone\'s nerve. Each notch on a ring = 0.5 s. Full ring = he fires.':'Pilgrim: watch their eyes and rings, then shoot in ring order when it breaks.',480,394,15,'#fff8ec','system-ui');
 a2t(g,lv.lesson?(TOUCH?'Tap':'Click')+' to step out.':TOUCH?'Pick your rapid fire on the triangle, then tap to step out.':'Pick your rapid fire on the triangle (1 / 2 / 3), then click to step out.',480,418,13,'#e8d8b0','system-ui');arDrawBars(g,sim,{})}
const SO_LV_THREEWAY={id:'threeway',title:'Three-way at noon',names:['Lefty','Doc','Big Abe'],shuffle:true,men:[{spot:15},{spot:16},{spot:17}]};
// a big headline; shrinks to fit 880 px when the line is long (the game's Rye font runs wider than the preview's)
function hnBig(g,t,y,c){g.font='64px '+RYE;const w=g.measureText(t).width,z=w>880?Math.floor(64*880/w):64;a2t(g,t,480,y||270,z,'rgba(0,0,0,0.35)');a2t(g,t,477,(y||270)-3,z,c||'#f2c94c')}
function hnSky(g,mode,f){const H=g.canvas.height;const sk=g.createLinearGradient(0,0,0,H*0.62);
 if(mode==='sunset'){sk.addColorStop(0,'#3a2a5a');sk.addColorStop(0.55,'#e8763a');sk.addColorStop(1,'#f6c060')}else{sk.addColorStop(0,'#8fc6e8');sk.addColorStop(1,'#f3d9a8')}
 g.fillStyle=sk;g.fillRect(0,0,960,H);g.fillStyle=mode==='sunset'?'#5a2a3a':'#c9a06a';g.beginPath();g.moveTo(0,H*0.6);for(let x=0;x<=960;x+=40)g.lineTo(x,H*0.6-18-14*Math.sin(x*0.013)-10*Math.sin(x*0.031));g.lineTo(960,H*0.6);g.fill()}
const HN_LOOKS=[{hat:'tengallon',hatCol:'black',band:'grey',eyes:'both',shirt:'red',bando:2,hair:'none'},{hat:'tall',hatCol:'brown',band:'none',eyes:'left',shirt:'blue',bando:1,hair:'none'},{hat:'normal',hatCol:'tan',band:'purple',eyes:'both',shirt:'green',bando:0,hair:'none'},{hat:'normal',hatCol:'grey',band:'white',eyes:'right',shirt:'orange',bando:1,hair:'none'},{hat:'tengallon',hatCol:'brown',band:'black',eyes:'both',shirt:'yellow',bando:2,hair:'none'}];
const HN_SPR={};
function hnSpr(k){return HN_SPR[k]||(HN_SPR[k]=w21spr(HN_LOOKS[k%HN_LOOKS.length]))}
function hnMan(g,k,x,foot,s,o){o=o||{};const sp=o.spr||hnSpr(k);if(o.shadow!==false){g.fillStyle='rgba(0,0,0,0.22)';g.beginPath();g.ellipse(x,foot,6*s,1.4*s,0,0,7);g.fill()}
 // o.sq: squash (+) or stretch (−), anchored at his feet; o.dy: a small up/down jitter (game pixels)
 const sq=o.sq||0;g.save();if(sq||o.dy){g.translate(x,foot+(o.dy||0)*s);g.scale(1+sq,1-sq);g.translate(-x,-foot)}
 if(o.sil){g.save();g.filter='brightness(0)';}w21blit(g,sp,0,22,x-6*s,foot-22*s,12*s,22*s);if(o.sil)g.restore();
 // his gun hand, reaching: 0 = hanging, 1 = on the grip
 const r=o.reach||0;
 if(o.arm&&!o.sil){// Dec 30: a real arm. The holster sits on his hip; the hand eases from hanging loose (out by his side)
  // down onto the grip as r goes 0 → 1 (smoothstep, so it starts and ends gently). Sleeve in his shirt colour.
  // (sprite rows map to the screen as foot − 22s + row·s: his shoulder is at row 10, his hip at rows 13–15)
  const e=r*r*(3-2*r),dr=!!o.drawn,hx=dr?x+4.3*s:x+(5.9-1.3*e)*s,hy=dr?foot-11.4*s:foot-(10.8-2.4*e)*s,sx0=x+3.5*s,sy0=foot-11.6*s;
  g.fillStyle='#5a3a1c';g.fillRect(x+3.9*s,foot-8.6*s,1.7*s,3.4*s);if(!dr){g.fillStyle='#6e4420';g.fillRect(x+4.1*s,foot-9.8*s,1.2*s,1.3*s)}   // holster (and the grip, while the gun's in it)
  g.strokeStyle=o.armCol||'#7a4b22';g.lineWidth=1.1*s;g.lineCap='round';g.beginPath();g.moveTo(sx0,sy0);g.quadraticCurveTo(x+(dr?4.6:5.6)*s,foot-(dr?12.2:11.6)*s,hx,hy);g.stroke();g.lineCap='butt';
  g.fillStyle='#e8b48a';g.fillRect(hx-0.6*s,hy-0.6*s,1.2*s,1.2*s)}
 else{g.fillStyle=o.sil?'#14100c':'#e8b48a';g.fillRect(x+3.6*s,foot-(10.6-1.2*r)*s,1.4*s,1.4*s)}
 if(o.drawn){g.fillStyle='#4a4f56';g.fillRect(x+4*s,foot-12*s,4*s,s);g.fillStyle='#fff1b0';if(o.flash){g.beginPath();g.arc(x+8.6*s,foot-11.5*s,2*s,0,7);g.fill()}}
 g.restore()}
function hnHand(g,x,y,S,r,o){o=o||{};const P=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a*S,y+b*S,w*S,h*S)};
 // hip, belt, holster with the revolver grip sticking out
 P(-10,-4,26,10,o.shirt||'#8a3a2a');P(-10,6,26,3,'#4a2a12');for(let k=0;k<6;k++)P(-8+k*4,6.5,1.4,2,'#d8b040');P(-9,9,26,14,'#3a4a6a');
 P(4,6,7,14,'#6e4420');P(4,6,7,1,'#8a5a2b');P(5,1,4,6,'#5a3a24');P(5,1,4,1,'#7a4b22');P(4.5,-1,5,2.5,'#4a4f56');
 // the hand: hovering, twitching fingers, then down onto the grip
 const tw=o.twitch?Math.sin(o.t*40)*0.4:0,hy=-14+r*14+(o.fake?Math.sin(o.t*3)*2:0),hx=(o.fake?-6:3)+r*1.5;
 P(hx-6,hy-10,8,12,o.sleeve||'#8a3a2a');P(hx,hy-2,7,6,'#e8b48a');P(hx,hy-2,7,1,'#f2c8a0');for(let k=0;k<4;k++)P(hx+k*1.8,hy+4+(k%2?tw:-tw),1.3,3,'#e0a878');P(hx+6.5,hy,1.2,2.5,'#c98a5a');
 if(o.sweat)P(hx-1,hy-9+((o.t*20)%8),0.8,1.4,'#bfe0ff');
 if(r>=1){g.strokeStyle='#fff8ec';g.lineWidth=4;g.beginPath();g.arc(x+7*S,y+2*S,(6+((o.t*8)%1)*6)*S/2,0,7);g.stroke()}}
function hnRevRear(g,mag,spin,hammer){const P=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 P(-2,1,5,8,'#6e4420');P(-2,1,1,8,'#8a5a2b');P(-3,-5,7,6,'#5a5f66');P(-3,-5,7,1,'#8a9098');P(-1,-7,3,2,'#4a4f56');P(0,-8,1,1,'#c9ced4');P(0,-6,1,2,'#2b1d14');
 P(-4,-4,9,4,'#6b727c');P(-4,-4,9,1,'#9aa0a8');
 // the hammer: back (cocked) or down
 P(1-hammer*0.5,-6-hammer*2.2,1.6,1.8+hammer*1.6,'#3a3f46');P(1-hammer*0.5,-6-hammer*2.2,1.6,0.6,'#8a9098')}
const HNARM={cuff:'#232c38',cuffHi:'#303c4c',sl:'#36455a',slHi:'#4a5c74',slLo:'#283444',fold:'#2f3d50',btn:'#9a8456'};
function hnSleeve(g){const P=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};const band=(y0,y1,x0,x1,w0,w1,paint)=>{for(let y=y0;y<y1;y++){const f=(y-y0)/Math.max(1,y1-y0-1),cx=x0+(x1-x0)*f,w=w0+(w1-w0)*f;paint(Math.round(cx-w/2),y,Math.round(w))}};
 band(6,12,-2.5,-4,9,10,(x,y,w)=>{P(x,y,w,1,HNARM.cuff);P(x,y,1,1,HNARM.cuffHi)});band(12,48,-4,-18,10,14,(x,y,w)=>{P(x,y,w,1,HNARM.sl);P(x,y,2,1,HNARM.slHi);P(x+w-3,y,3,1,HNARM.slLo);if(y%7===3)P(x+3,y,w-6,1,HNARM.fold)});P(-4,13,1,1,HNARM.btn)}
function hnFist(g){const P=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};P(-6,3,7,7,HNARM.cuff);P(0,1,6,7,'#34363c');P(0,1,6,1,'#4a4d55');P(1,3,1,4,'#1e1f23');P(3,3,1,4,'#1e1f23')}
function hnOther(g,hx,hy,kind,thumb){const P=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
 g.strokeStyle=HNARM.sl;g.lineWidth=7;g.lineCap='butt';g.beginPath();g.moveTo(hx-4,hy+2);g.lineTo(-26,44);g.stroke();g.strokeStyle=HNARM.slHi;g.lineWidth=1.4;g.beginPath();g.moveTo(hx-6,hy);g.lineTo(-29,42);g.stroke();
 P(hx-6,hy-1.5,3,5,HNARM.cuff);
 if(kind==='palm'){P(hx-3,hy-1.5,6,3.2,'#34363c');P(hx-3,hy-1.5,6,0.8,'#4a4d55');for(let k=0;k<4;k++)P(hx+3,hy-1.4+k*0.8,2.2,0.65,k%2?'#2a2c31':'#34363c');P(hx-1,hy-2.6,2,1.2,'#2a2c31')}
 else{P(hx-3,hy-1.5,5,4.5,'#34363c');P(hx-3,hy-1.5,5,0.8,'#4a4d55');P(hx+1,hy-1.5-thumb,1.4,1.5+thumb,'#2a2c31');P(hx+1,hy-1.8-thumb,1.4,0.6,'#4a4d55')}}

/* ---------- arms (approved Dec 10: option B, recoloured): dark muted blue duster sleeves, dark grey/black gloves, running off the bottom of the screen ---------- */
const ARMC={cuff:'#232c38',cuffHi:'#303c4c',sl:'#36455a',slHi:'#4a5c74',slLo:'#283444',fold:'#2f3d50',btn:'#9a8456'};
/** Recolouring map: each skin colour in the hand sprites becomes a glove colour (and brown cuffs become the sleeve colours). */
const GLOVE={'#e8b48a':'#34363c','#f2c8a0':'#4a4d55','#c98a5a':'#1e1f23','#6e4420':ARMC.cuff,'#7a4b22':ARMC.cuffHi};
/** The gloved hand sprites, made once by recolouring the bare-hand ones pixel by pixel. */
let GLOVES=null;
function gloveSpr(){if(GLOVES)return GLOVES;const S=WART.fpSprites(),rc=src=>{const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);const d=g.getImageData(0,0,c.width,c.height),p=d.data;
  const map=Object.entries(GLOVE).map(([a,b])=>[parseInt(a.slice(1),16),parseInt(b.slice(1),16)]);for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const v=(p[i]<<16)|(p[i+1]<<8)|p[i+2];const m=map.find(q=>q[0]===v);if(m){p[i]=m[1]>>16;p[i+1]=(m[1]>>8)&255;p[i+2]=m[1]&255}}g.putImageData(d,0,0);return c};
 GLOVES={hand:rc(S.hand),fist:rc(S.fist),hand0:S.hand,fist0:S.fist};S.hand=GLOVES.hand;S.fist=GLOVES.fist;return GLOVES}
// six-shooter reload: the coat sleeve comes up from below the screen to the cuff of each glove (drawn in the gun's own 2.4x pixel frame)
function sixArm(g){gloveSpr();const P=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const band=(y0,y1,x0,x1,w0,w1,paint)=>{for(let y=y0;y<y1;y++){const f=(y-y0)/Math.max(1,y1-y0-1),cx=x0+(x1-x0)*f,w=w0+(w1-w0)*f;paint(Math.round(cx-w/2),y,Math.round(w))}};
 band(6,12,-2.5,-4,9,10,(x,y,w)=>{P(x,y,w,1,ARMC.cuff);P(x,y,1,1,ARMC.cuffHi)});
 band(12,48,-4,-18,10,14,(x,y,w)=>{P(x,y,w,1,ARMC.sl);P(x,y,2,1,ARMC.slHi);P(x+w-3,y,3,1,ARMC.slLo);if(y%7===3)P(x+3,y,w-6,1,ARMC.fold)});
 P(-4,13,1,1,ARMC.btn);P(-6,14,1,1,ARMC.btn)}
// shotgun, rifle and bow: every glove drawn into the first-person buffer is recorded, then a sleeve is drawn behind it down past the bottom edge
/**
 * ARMREC = where each gloved hand was drawn this frame. The first-person canvas's drawImage is wrapped: whenever a
 * glove is drawn it notes the position and angle, so fpArms can afterwards draw a sleeve from that hand down off the
 * bottom of the screen — without changing every weapon animation to know about arms.
 */
const ARMREC=[];
{const _di=FPG.drawImage.bind(FPG);FPG.drawImage=function(img,...a){const G2=GLOVES;if(G2&&(img===G2.hand||img===G2.fist)&&a.length===2){const m=FPG.getTransform(),k=curW();
  // shotgun / rifle front hand: no bent wrist. The glove sits under the fore-end lined up with the barrel, fingers toward the muzzle,
  // and the forearm runs straight back along the barrel line and off the screen
  if(img===G2.hand&&(k==='shotgun'||k==='rifle')){const th=Math.atan2(m.b,m.a),ga=th+(k==='shotgun'?0.2:0.1),ux=Math.cos(ga),uy=Math.sin(ga),nx=-uy,ny=ux,dn=ny<0?-1:1;
   ARMREC.push({fore:true,x:m.e+ux*9-nx*dn*4,y:m.f+uy*9-ny*dn*4,ux,uy,nx:nx*dn,ny:ny*dn});FPG.save();FPG.rotate(ga-th);FPG.translate(9,-4);FPG.scale(-1,1);const r=_di(img,...a);FPG.restore();return r}
  const lx=a[0],ly=a[1]+(img===G2.hand?8:6.5),tx=a[0]+6,ty=ly;
  const pt=(x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f],w=pt(lx,ly),inn=pt(tx,ty);ARMREC.push({x:w[0],y:w[1],dx:w[0]-inn[0],dy:w[1]-inn[1],big:img===G2.hand})}return _di(img,...a)}}
/** A square of sleeve; fpArms draws each recorded hand's sleeve behind the gun ("destination-over" paints under what's already there). */
function armBlob(g,X,Y,w){g.fillStyle=ARMC.slLo;g.fillRect(X-w/2,Y-w/2,w,w);g.fillStyle=ARMC.sl;g.fillRect(X-w/2,Y-w/2,w-2,w-1);g.fillStyle=ARMC.slHi;g.fillRect(X-w/2,Y-w/2,1,w-1)}
function fpArms(g){if(!ARMREC.length||curW()==='bow')return;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-over';
 for(const r of ARMREC){
  if(r.fore){// straight forearm, parallel to the barrel, from the back of the glove to past the screen edge
   const sx=r.x+r.ux*5,sy=r.y+r.uy*5;let last=null;for(let d=0;d<260;d+=1){const X=Math.round(sx+r.ux*d),Y=Math.round(sy+r.uy*d);if(X>215||Y>140||X<-15)break;if(last&&last[0]===X&&last[1]===Y)continue;last=[X,Y];armBlob(g,X,Y,8+Math.min(4,d/30))}
   g.fillStyle=ARMC.cuff;g.fillRect(Math.round(sx)-4,Math.round(sy)-4,8,8);continue}
  const L=Math.hypot(r.dx,r.dy)||1,ux=r.dx/L,uy=r.dy/L,side=r.x<118?-1:1;
  // trigger hand: leave the glove along its own line, then drop down to the bottom of the screen
  const p0=[r.x,r.y],p1=[r.x+ux*5,r.y+10],p2=[r.x+(side<0?-6:12),140];
  let last=null;for(let t=0;t<=1.0001;t+=0.02){const a=1-t,x=a*a*p0[0]+2*a*t*p1[0]+t*t*p2[0],y=a*a*p0[1]+2*a*t*p1[1]+t*t*p2[1],w=(r.big?8:7)+t*4,X=Math.round(x),Y=Math.round(y);if(last&&last[0]===X&&last[1]===Y)continue;last=[X,Y];armBlob(g,X,Y,w)}
  g.fillStyle=ARMC.cuff;g.fillRect(Math.round(r.x+ux*3)-4,Math.round(r.y+uy*3)-4,8,8)}
 g.restore()}
// Give the automated tests access; make sure the gloves exist before the first-person view draws.
if(window.__TESTMODE)Object.assign(window.__DGX,{gloveSpr,ARMREC});
PIPES.fpView.around('053_arms-approved-dec-10-option-b-recoloured#66',5366,function(_f,g){gloveSpr();return _f(g)});


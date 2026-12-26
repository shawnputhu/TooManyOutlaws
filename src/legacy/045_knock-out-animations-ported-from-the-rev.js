/* ---------- knock-out animations (ported from the Review Hub: Dec 5 parts, Dec 8 poses + deaths, Dec 9 fixes) ---------- */
/**
 * DEATHS8 — the 15 knock-out animations for outlaws on the ground (5 kinds × 3 versions A, B, C):
 * blown back, spin, hands up, crumple, gun flying. Wrapped in one function that runs once so its many helpers stay
 * private; only the parts listed at the bottom are handed out.
 * Each animation is a function (g, t, tier, x, footY, scale) that draws the outlaw at time t seconds into his fall.
 */
const DEATHS8=(()=>{
/** Cut-out body parts for each outlaw colour (with eyes closed, with and without hat), made once and kept in DSPR. */
const DSPR={};
function dParts(t){if(DSPR[t])return DSPR[t];const T=TIERS[t],D=Object.assign({},T,{closed:true}),N=Object.assign({},D,{hat:null,cap:false,hairTop:T.hair||'#4a2c14'});
 const mk=(o,p)=>mkS(12,18,R=>ch(R,o,p,0,0));const full=mk(D,'stand'),bare=mk(N,'stand');
 // the hat on its own: pixels of the hatted sprite that differ from the bare-headed one
 const hat=document.createElement('canvas');hat.width=12;hat.height=18;{const a=full.getContext('2d').getImageData(0,0,12,18),b=bare.getContext('2d').getImageData(0,0,12,18),o=hat.getContext('2d').createImageData(12,18);for(let i=0;i<a.data.length;i+=4){const same=a.data[i]===b.data[i]&&a.data[i+1]===b.data[i+1]&&a.data[i+2]===b.data[i+2]&&a.data[i+3]===b.data[i+3];if(!same&&a.data[i+3]>0){o.data[i]=a.data[i];o.data[i+1]=a.data[i+1];o.data[i+2]=a.data[i+2];o.data[i+3]=a.data[i+3]}}hat.getContext('2d').putImageData(o,0,0)}
 // eyes close as soon as he is hit
 return DSPR[t]={aim:SP.enemy[t].aim,stand:full,up:mk(D,'hands'),body:bare,hat,upBody:mk(N,'hands')}}
/** Drawing helpers: a sprite turned around a pivot, the dropped gun, a dust cloud, and the white hit flash. */
function dSpr(g,img,x,fy,S,rot,sx,alpha,pivotY){g.save();g.globalAlpha=alpha==null?1:alpha;const py=pivotY==null?fy:pivotY;g.translate(x,py);g.rotate(rot||0);g.scale(sx||1,1);g.imageSmoothingEnabled=false;g.drawImage(img,-6*S,fy-py-18*S,12*S,18*S);g.restore()}
function dGun(g,x,y,rot,S){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle='#9aa2aa';g.fillRect(-3*S,-S,6*S,1.6*S);g.fillStyle='#6e4420';g.fillRect(-3*S,0,1.6*S,2.4*S);g.restore()}
function dDust(g,x,y,f){if(f<=0||f>=1)return;g.fillStyle=`rgba(220,190,140,${0.7*(1-f)})`;for(let k=0;k<5;k++){g.beginPath();g.arc(x+(k-2)*18*(0.6+f),y-6-f*14,10+f*14,0,7);g.fill()}}
function dHit(g,x,y,f){if(f<0||f>0.12)return;g.fillStyle='#fff8ec';g.beginPath();g.arc(x,y,16*(1-f*6),0,7);g.fill()}
/**
 * Easing curves (they make movement start and stop smoothly instead of at constant speed): SS = "smootherstep"
 * (slow, fast, slow), E = move from a to b along it, easeOut = fast then slowing, easeIn = slow then speeding up.
 */
const SS=f=>{f=Math.max(0,Math.min(1,f));return f*f*f*(f*(f*6-15)+10)},E=(a,b,f)=>a+(b-a)*SS(f),easeOut=f=>1-Math.pow(1-Math.max(0,Math.min(1,f)),2),easeIn=f=>Math.pow(Math.max(0,Math.min(1,f)),2);
/** Draws one of the new in-between poses (hit in the gut, hands going up...) for an outlaw's outfit o. */
function poseDraw(R,o,pose){const P=(x,y,w,h,c)=>{if(c)R(x,y,w,h,c)},sk='#e8b48a',dk='#2b1d14',hair=o.hair||'#4a2c14',hat=o.hat,band=o.band;
 const head=(dy,face,eyes)=>{P(3,3+dy,6,3,face==='back'?hair:sk);if(face==='front'){P(3,5+dy,6,1,o.mask);P(4,6+dy,4,1,o.mask);if(eyes==='closed'){P(3,4+dy,2,1,'#5a3a2a');P(7,4+dy,2,1,'#5a3a2a')}else{P(4,4+dy,1,1,dk);P(7,4+dy,1,1,dk)}}
  if(face==='side'){P(3,3+dy,2,3,hair);P(9,4+dy,1,1,sk);P(7,4+dy,2,1,'#5a3a2a');P(5,5+dy,4,1,o.mask)}
  if(face==='back'){P(3,5+dy,6,1,o.mask)}
  P(4,0+dy,4,2,hat);P(4,1+dy,4,1,band);P(2,2+dy,8,1,hat)};
 const legs=(sp)=>{P(3,12,2,4,o.pants);P(7,12,2,4,o.pants);P(3-sp,16,3,2,o.boots);P(7+sp,16,3,2,o.boots)};
 if(pose==='gut'){ // doubled over, both hands on his stomach
  legs(0);P(3,7,6,4,o.shirt);P(3,7,1,4,o.vest);P(8,7,1,4,o.vest);P(3,11,6,1,dk);P(2,7,1,2,o.shirt);P(9,7,1,2,o.shirt);P(3,9,2,1,o.shirt);P(7,9,2,1,o.shirt);P(5,9,2,2,sk);head(1,'front','closed')}
 else if(pose==='gutK'){ // on his knees, still holding his stomach
  P(2,15,8,2,o.pants);P(1,16,2,2,o.boots);P(9,16,2,2,o.boots);P(3,10,6,4,o.shirt);P(3,10,1,4,o.vest);P(8,10,1,4,o.vest);P(3,14,6,1,dk);P(2,10,1,2,o.shirt);P(9,10,1,2,o.shirt);P(3,12,2,1,o.shirt);P(7,12,2,1,o.shirt);P(5,12,2,2,sk);head(4,'front','closed')}
 else if(pose==='shoulder'){ // right hand clutching the left shoulder, left arm hanging
  legs(0);P(3,6,6,5,o.shirt);P(3,6,1,5,o.vest);P(8,6,1,5,o.vest);P(3,11,6,1,dk);P(2,6,1,5,o.shirt);P(2,11,1,1,sk);P(9,6,1,2,o.shirt);P(7,8,2,1,o.shirt);P(4,7,3,1,o.shirt);P(3,6,2,1,sk);head(0,'front','closed')}
 else if(pose==='side'){ // turning: side view, arm across the chest
  P(4,12,2,4,o.pants);P(6,12,2,4,o.pants);P(4,16,3,2,o.boots);P(6,16,3,2,o.boots);P(4,6,4,5,o.shirt);P(4,6,1,5,o.vest);P(4,11,4,1,dk);P(6,7,2,3,o.shirt);P(7,8,1,1,sk);head(0,'side')}
 else if(pose==='back'){ // turning: seen from behind
  legs(0);P(3,6,6,5,o.vest);P(4,6,4,5,o.shirt);P(3,11,6,1,dk);P(2,6,1,4,o.shirt);P(9,6,1,4,o.shirt);P(2,10,1,1,sk);P(9,10,1,1,sk);head(0,'back')}
 else if(pose==='upK'){ // hands up, on his knees
  P(2,15,8,2,o.pants);P(1,16,2,2,o.boots);P(9,16,2,2,o.boots);P(3,9,6,5,o.shirt);P(3,9,1,5,o.vest);P(8,9,1,5,o.vest);P(3,14,6,1,dk);P(2,5,1,4,o.shirt);P(9,5,1,4,o.shirt);P(2,4,1,1,sk);P(9,4,1,1,sk);head(3,'front','closed')}}
/** Pose sprites made once and kept: pose(colour, pose name), and his hat on its own (pHat) for when it flies off. */
const PSPR={};
function pose(t,p){const k=t+p;return PSPR[k]||(PSPR[k]=mkS(12,18,R=>poseDraw(R,TIERS[t],p)))}
function pHat(t){const k=t+'hat';return PSPR[k]||(PSPR[k]=mkS(12,4,R=>{const o=TIERS[t];R(4,0,4,2,o.hat);R(4,1,4,1,o.band);R(2,2,8,1,o.hat)}))}
/** More helpers: smooth in-between (lerp8), drawing a sprite scaled and turned, his shadow, and the gun falling and bouncing. */
const lerp8=(a,b,f)=>a+(b-a)*SS(f);
function pDraw(g,img,x,fy,S,rot,sx,sy,pivot){g.save();g.translate(x,pivot==null?fy:pivot);g.rotate(rot||0);g.scale(sx||1,sy||1);g.imageSmoothingEnabled=false;g.drawImage(img,-6*S,fy-(pivot==null?fy:pivot)-18*S,12*S,18*S);g.restore()}
function shadow(g,x,y,w){g.fillStyle='rgba(60,40,20,0.25)';g.beginPath();g.ellipse(x,y,w,w*0.18,0,0,7);g.fill()}
function gunFall(g,x0,y0,vx,t,ground,S){const g9=900,tl=Math.sqrt(2*Math.max(1,ground-y0)/g9);let x,y,a;if(t<tl){x=x0+vx*t;y=y0+0.5*g9*t*t;a=t*14}else{const tb=t-tl,al=tl*14,flat=Math.round(al/Math.PI)*Math.PI;const bounce=tb<0.22?Math.sin(tb/0.22*Math.PI)*12:0;x=x0+vx*tl+vx*0.35*(1-Math.exp(-tb*7));y=ground-bounce;a=al+(flat-al)*SS(tb/0.3)}dGun(g,x,y,a,S)}
/** D8 — the animations themselves, by name (blowA, blowB... gunC). Each starts with half a second of him aiming before the hit lands. */
const D8={
 // 1 · blown back: hands on the stomach, shrinks as he flies away from you
 blowA:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}const f=Math.min(1,a/0.55),sc=lerp8(1,0.58,f),yy=fy-lerp8(0,26,f)-Math.sin(f*Math.PI)*34;shadow(g,x,fy-lerp8(0,26,f),40*sc);
  pDraw(g,pose(T,'gut'),x,yy,S*sc,a>0.4?-lerp8(0,Math.PI/2,(a-0.4)/0.35):-0.15*f);if(a>0.75)dDust(g,x-30*sc,fy-26,(a-0.75)/0.6)},
 blowB:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}const f=Math.min(1,a/0.7),sc=lerp8(1,0.5,f),gy=fy-lerp8(0,34,f),yy=gy-Math.sin(f*Math.PI)*70;const land=a>0.7?Math.abs(Math.sin((a-0.7)*10))*Math.max(0,8-(a-0.7)*24):0;shadow(g,x+lerp8(0,30,f),gy,40*sc);
  pDraw(g,pose(T,'gut'),x+lerp8(0,30,f),yy-land,S*sc,-lerp8(0,Math.PI*0.5,f));const hf=Math.min(1.4,a);g.save();g.imageSmoothingEnabled=false;g.translate(x-hf*70,fy-110-Math.sin(Math.min(1,hf/0.9)*Math.PI)*50+lerp8(0,60,hf/1.4));g.rotate(-hf*6);g.drawImage(pHat(T),-6*S*sc,-2*S*sc,12*S*sc,4*S*sc);g.restore();if(a>0.7)dDust(g,x+30,gy,(a-0.7)/0.6)},
 blowC:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}const st=Math.min(1,a/0.7),sc=lerp8(1,0.78,st),yy=fy-lerp8(0,12,st)-Math.abs(Math.sin(st*Math.PI*2))*6;shadow(g,x,fy-lerp8(0,12,st),40*sc);
  if(a<0.7)pDraw(g,pose(T,'gut'),x,yy,S*sc,-0.1);else{const k=(a-0.7);pDraw(g,pose(T,k<0.35?'gutK':'gutK'),x,yy,S*sc,-lerp8(0,Math.PI/2,(k-0.3)/0.4),1,lerp8(1,1,k));if(k>0.7)dDust(g,x-30,yy,(k-0.7)/0.6)}},
 // 2 · spin: a real turn (front, side, back, side, front), holding his shoulder
 spinA:(g,t,T,x,fy,S)=>spinGen(g,t,T,x,fy,S,1.0,'fwd'),
 spinB:(g,t,T,x,fy,S)=>spinGen(g,t,T,x,fy,S,1.5,'side'),
 spinC:(g,t,T,x,fy,S)=>spinGen(g,t,T,x,fy,S,0.5,'knees'),
 // 3 · hands up: B's wobble and fall, with A's gun drop
 upA:(g,t,T,x,fy,S)=>upGen(g,t,T,x,fy,S,0),upB:(g,t,T,x,fy,S)=>upGen(g,t,T,x,fy,S,1),upC:(g,t,T,x,fy,S)=>upGen(g,t,T,x,fy,S,2),
 // 4 · crumple: holding his stomach, folds up and goes down
 crA:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);const sq=Math.sin(Math.min(a,0.3)/0.3*Math.PI)*0.08;
  if(a<0.55)pDraw(g,pose(T,'gut'),x,fy,S,0,1+sq,1-sq);else if(a<1.0)pDraw(g,pose(T,'gutK'),x,fy,S,0,1,1-lerp8(0.15,0,(a-0.55)/0.2));else pDraw(g,pose(T,'gutK'),x,fy,S,lerp8(0,Math.PI/2,(a-1.0)/0.4));if(a>1.35)dDust(g,x+40,fy,(a-1.35)/0.6)},
 crB:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}const side=lerp8(0,34,a/0.7)+Math.sin(Math.min(a,0.7)/0.7*Math.PI*3)*5;shadow(g,x+side,fy,40);
  if(a<0.7)pDraw(g,pose(T,'gut'),x+side,fy,S,Math.sin(a*12)*0.06);else if(a<1.05)pDraw(g,pose(T,'gutK'),x+side,fy,S,0);else pDraw(g,pose(T,'gutK'),x+side,fy,S,-lerp8(0,Math.PI/2,(a-1.05)/0.4));if(a>1.4)dDust(g,x+side-40,fy,(a-1.4)/0.6)},
 crC:(g,t,T,x,fy,S)=>{const a=(t-0.5)*0.8;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);if(a<0.45)pDraw(g,pose(T,'gut'),x,fy+lerp8(0,6,a/0.45),S);else if(a<1.0)pDraw(g,pose(T,'gutK'),x,fy,S,Math.sin((a-0.45)*8)*0.05);else pDraw(g,pose(T,'gutK'),x,fy,S,lerp8(0,Math.PI/2,(a-1.0)/0.5));if(a>1.45)dDust(g,x+40,fy,(a-1.45)/0.6)},
 // 5 · gun goes flying: the gun lands, slides and stops
 gunA:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x-lerp8(0,30,a/0.5),fy,40);gunFall(g,x+30,fy-110,120,Math.max(0,a),fy-6,S);pDraw(g,pose(T,'shoulder'),x-lerp8(0,30,a/0.5),fy,S,a>0.5?-lerp8(0,Math.PI/2,(a-0.5)/0.4):-0.08*SS(a/0.5));if(a>0.9)dDust(g,x-80,fy,(a-0.9)/0.6)},
 gunB:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);gunFall(g,x-20,fy-90,-160,Math.max(0,a),fy-6,S);const fr=a<0.25?'shoulder':a<0.45?'side':'back';pDraw(g,pose(T,fr),x,fy,S,a>0.55?lerp8(0,Math.PI/2,(a-0.55)/0.4):0);if(a>0.95)dDust(g,x+60,fy,(a-0.95)/0.6)},
 gunC:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);gunFall(g,x-36,fy-80,-200,Math.max(0,a),fy-6,S);gunFall(g,x+36,fy-80,200,Math.max(0,a),fy-6,S);if(a<0.5)pDraw(g,pose(T,'gut'),x,fy,S);else if(a<0.9)pDraw(g,pose(T,'gutK'),x,fy,S);else pDraw(g,pose(T,'gutK'),x,fy,S,lerp8(0,Math.PI/2,(a-0.9)/0.4));if(a>1.25)dDust(g,x+40,fy,(a-1.25)/0.6)}};
/** Builders shared by the spin and hands-up versions (how many turns, how he ends). */
function spinGen(g,t,T,x,fy,S,turns,end){const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);
 const dur=0.45+turns*0.35,ph=lerp8(0,turns*4,Math.min(1,a/dur));const k=Math.floor(ph+0.5)%4;const fr=['shoulder','side','back','side'][k],flip=k===3?-1:1;
 if(a<dur){pDraw(g,pose(T,fr),x,fy,S,0,flip);return}
 const b=a-dur;if(end==='knees'){if(b<0.35)pDraw(g,pose(T,'back'),x,fy+lerp8(0,S*4,b/0.35),S);else pDraw(g,pose(T,'back'),x,fy+S*4,S,lerp8(0,Math.PI/2,(b-0.35)/0.4));if(b>0.7)dDust(g,x+40,fy,(b-0.7)/0.6);return}
 const lastFr=end==='side'?'side':'shoulder';pDraw(g,pose(T,lastFr),x,fy,S,(end==='side'?-1:1)*lerp8(0,Math.PI/2,b/0.4),1);if(b>0.4)dDust(g,x+(end==='side'?-40:40),fy,(b-0.4)/0.6)}
function upGen(g,t,T,x,fy,S,v){const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);const P=dParts(T);
 gunFall(g,x+(v===1?-26:26),fy-12*S,v===1?-30:30,Math.max(0,a-0.05),fy-6,S);
 const wob=Math.sin(a*12)*0.07*Math.max(0,1-a/0.9);const knee=v===2?0.55:0.75;
 if(a<knee)pDraw(g,P.up,x,fy,S,wob);else if(a<knee+0.3)pDraw(g,pose(T,'upK'),x,fy,S,wob*0.5);else{const fall=lerp8(0,Math.PI/2,(a-knee-0.3)/0.4);pDraw(g,pose(T,'upK'),x,fy,S,fall);if(v===1){const h=Math.max(0,a-knee-0.6);if(h>0){g.save();g.imageSmoothingEnabled=false;g.translate(x+40+h*120,fy-8-Math.sin(Math.min(1,h*2)*Math.PI)*20);g.rotate(h*10*(h<0.8?1:0));g.drawImage(pHat(T),-6*S,-2*S,12*S,4*S);g.restore()}}}
 if(a>knee+0.7)dDust(g,x+40,fy,(a-knee-0.7)/0.6)}
/** POSE2 — the newer, more detailed poses: gut hit (and kneeling, mid-fall), hands up (and kneeling, lying). */
const POSE2={
 gutM:(P,o,head,sk,dk)=>{P(3,13,2,3,o.pants);P(7,13,2,3,o.pants);P(2,16,3,2,o.boots);P(7,16,3,2,o.boots);P(3,8,6,4,o.shirt);P(3,8,1,4,o.vest);P(8,8,1,4,o.vest);P(3,12,6,1,dk);P(2,8,1,2,o.shirt);P(9,8,1,2,o.shirt);P(3,10,2,1,o.shirt);P(7,10,2,1,o.shirt);P(5,10,2,2,sk);head(2)},
 upM:(P,o,head,sk,dk)=>{P(3,13,2,3,o.pants);P(7,13,2,3,o.pants);P(2,16,3,2,o.boots);P(7,16,3,2,o.boots);P(3,7,6,5,o.shirt);P(3,7,1,5,o.vest);P(8,7,1,5,o.vest);P(3,12,6,1,dk);P(2,3,1,4,o.shirt);P(9,3,1,4,o.shirt);P(2,2,1,1,sk);P(9,2,1,1,sk);head(1)},
 upL:(P,o,head,sk,dk)=>{P(3,12,2,4,o.pants);P(7,12,2,4,o.pants);P(3,16,3,2,o.boots);P(7,16,3,2,o.boots);P(3,6,6,5,o.shirt);P(3,6,1,5,o.vest);P(8,6,1,5,o.vest);P(3,11,6,1,dk);P(2,2,1,4,o.shirt);P(9,2,1,4,o.shirt);P(2,1,1,1,sk);P(9,1,1,1,sk);head(0)}};
/** How far down the eyes sit in each pose; EYESTYLE = which way closed eyes are drawn. */
const EYEDY={gut:1,gutK:4,gutM:2,shoulder:0,upK:3,upM:1,upL:0};
let EYESTYLE=0;
/** Paints closed eyes on a pose sprite. pose2 makes (once) and returns a POSE2 sprite for a colour, pose and eye style. */
function eyePaint(R,dy,style){const sk='#e8b48a',y=4+dy;R(3,y,2,1,sk);R(7,y,2,1,sk);
 if(style===0){R(3,y,2,1,'#5a3a2a');R(7,y,2,1,'#5a3a2a')}
 else if(style===1){R(3,y,2,1,'#1a100a');R(7,y,2,1,'#1a100a')} // A: dark lash line, same black as the open eyes
 else if(style===2){R(3,y-1,2,1,'#c98a5a');R(7,y-1,2,1,'#c98a5a');R(3,y,2,1,'#1a100a');R(7,y,2,1,'#1a100a')} // B: dark line + a shaded eyelid above it
 else if(style===3){R(3,y,2,1,'#1a100a');R(7,y,2,1,'#1a100a');R(3,y-1,1,1,'#3a2414');R(8,y-1,1,1,'#3a2414');R(4,y-1,1,1,'#7a4a2a');R(7,y-1,1,1,'#7a4a2a')}}
const PSPR2={};
function pose2(t,p,style){style=style==null?EYESTYLE:style;const k=t+p+style;if(PSPR2[k])return PSPR2[k];
 const o=TIERS[t];const img=mkS(12,18,R=>{if(POSE2[p]){const P=(x,y,w,h,c)=>{if(c)R(x,y,w,h,c)},sk='#e8b48a',dk='#2b1d14';const head=dy=>{P(3,3+dy,6,3,sk);P(3,5+dy,6,1,o.mask);P(4,6+dy,4,1,o.mask);P(3,4+dy,2,1,'#5a3a2a');P(7,4+dy,2,1,'#5a3a2a');P(4,0+dy,4,2,o.hat);P(4,1+dy,4,1,o.band);P(2,2+dy,8,1,o.hat)};POSE2[p](P,o,head,sk,dk)}else poseDraw(R,o,p);
  if(EYEDY[p]!=null&&style)eyePaint(R,EYEDY[p],style)});return PSPR2[k]=img}
/** Lying down: which frame (kneel, mid, flat) at fraction k of the fall, nudged so he lies on the ground; LIEDUR = how long the fall-over takes. */
const LIEOFF={gutK:0,gutM:2,gut:3,upK:0,upM:2,upL:3};
function lieDraw(g,T,x,fy,S,rot,k,kind){const seq=kind==='up'?['upK','upM','upL']:['gutK','gutM','gut'];const fr=seq[k<0.34?0:k<0.67?1:2],d=LIEOFF[fr]*S;
 pDraw(g,pose2(T,fr),x-d*Math.sin(rot),fy+d*Math.cos(rot),S,rot)}
const LIEDUR=0.36;
// The later (revised) versions of some animations, replacing the first ones.
Object.assign(D8,{
 blowC:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}const st=Math.min(1,a/0.7),sc=lerp8(1,0.78,st),yy=fy-lerp8(0,12,st)-Math.abs(Math.sin(st*Math.PI*2))*6;shadow(g,x,fy-lerp8(0,12,st),40*sc);
  if(a<0.7)pDraw(g,pose2(T,'gut'),x,yy,S*sc,-0.1);else{const k=a-0.7;if(k<0.7)pDraw(g,pose2(T,'gutK'),x,yy,S*sc,-lerp8(0,Math.PI/2,(k-0.3)/0.4));else lieDraw(g,T,x,yy,S*sc,-Math.PI/2,(k-0.7)/LIEDUR,'gut');if(k>0.7)dDust(g,x-30,yy,(k-0.7)/0.6)}},
 crA:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);const sq=Math.sin(Math.min(a,0.3)/0.3*Math.PI)*0.08;
  if(a<0.55)pDraw(g,pose2(T,'gut'),x,fy,S,0,1+sq,1-sq);else if(a<1.0)pDraw(g,pose2(T,'gutK'),x,fy,S,0,1,1-lerp8(0.15,0,(a-0.55)/0.2));else if(a<1.4)pDraw(g,pose2(T,'gutK'),x,fy,S,lerp8(0,Math.PI/2,(a-1.0)/0.4));else lieDraw(g,T,x,fy,S,Math.PI/2,(a-1.4)/LIEDUR,'gut');if(a>1.35)dDust(g,x+40,fy,(a-1.35)/0.6)},
 crB:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}const side=lerp8(0,34,a/0.7)+Math.sin(Math.min(a,0.7)/0.7*Math.PI*3)*5;shadow(g,x+side,fy,40);
  if(a<0.7)pDraw(g,pose2(T,'gut'),x+side,fy,S,Math.sin(a*12)*0.06);else if(a<1.05)pDraw(g,pose2(T,'gutK'),x+side,fy,S,0);else if(a<1.45)pDraw(g,pose2(T,'gutK'),x+side,fy,S,-lerp8(0,Math.PI/2,(a-1.05)/0.4));else lieDraw(g,T,x+side,fy,S,-Math.PI/2,(a-1.45)/LIEDUR,'gut');if(a>1.4)dDust(g,x+side-40,fy,(a-1.4)/0.6)},
 crC:(g,t,T,x,fy,S)=>{const a=(t-0.5)*0.8;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);if(a<0.45)pDraw(g,pose2(T,'gut'),x,fy+lerp8(0,6,a/0.45),S);else if(a<1.0)pDraw(g,pose2(T,'gutK'),x,fy,S,Math.sin((a-0.45)*8)*0.05);else if(a<1.5)pDraw(g,pose2(T,'gutK'),x,fy,S,lerp8(0,Math.PI/2,(a-1.0)/0.5));else lieDraw(g,T,x,fy,S,Math.PI/2,(a-1.5)/LIEDUR,'gut');if(a>1.45)dDust(g,x+40,fy,(a-1.45)/0.6)},
 gunC:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);gunFall(g,x-36,fy-80,-200,Math.max(0,a),fy-6,S);gunFall(g,x+36,fy-80,200,Math.max(0,a),fy-6,S);if(a<0.5)pDraw(g,pose2(T,'gut'),x,fy,S);else if(a<0.9)pDraw(g,pose2(T,'gutK'),x,fy,S);else if(a<1.3)pDraw(g,pose2(T,'gutK'),x,fy,S,lerp8(0,Math.PI/2,(a-0.9)/0.4));else lieDraw(g,T,x,fy,S,Math.PI/2,(a-1.3)/LIEDUR,'gut');if(a>1.25)dDust(g,x+40,fy,(a-1.25)/0.6)},
 upA:(g,t,T,x,fy,S)=>upGen2(g,t,T,x,fy,S,0),upB:(g,t,T,x,fy,S)=>upGen2(g,t,T,x,fy,S,1),upC:(g,t,T,x,fy,S)=>upGen2(g,t,T,x,fy,S,2),
 // blown back and gun-flying deaths already end with straight legs; they now use the eye option too
 blowA:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}const f=Math.min(1,a/0.55),sc=lerp8(1,0.58,f),yy=fy-lerp8(0,26,f)-Math.sin(f*Math.PI)*34;shadow(g,x,fy-lerp8(0,26,f),40*sc);
  pDraw(g,pose2(T,'gut'),x,yy,S*sc,a>0.4?-lerp8(0,Math.PI/2,(a-0.4)/0.35):-0.15*f);if(a>0.75)dDust(g,x-30*sc,fy-26,(a-0.75)/0.6)},
 gunA:(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x-lerp8(0,30,a/0.5),fy,40);gunFall(g,x+30,fy-110,120,Math.max(0,a),fy-6,S);pDraw(g,pose2(T,'shoulder'),x-lerp8(0,30,a/0.5),fy,S,a>0.5?-lerp8(0,Math.PI/2,(a-0.5)/0.4):-0.08*SS(a/0.5));if(a>0.9)dDust(g,x-80,fy,(a-0.9)/0.6)}});
function upGen2(g,t,T,x,fy,S,v){const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);const P=dParts(T);
 gunFall(g,x+(v===1?-26:26),fy-12*S,v===1?-30:30,Math.max(0,a-0.05),fy-6,S);
 const wob=Math.sin(a*12)*0.07*Math.max(0,1-a/0.9);const knee=v===2?0.55:0.75;const down=knee+0.7;
 if(a<knee)pDraw(g,P.up,x,fy,S,wob);else if(a<knee+0.3)pDraw(g,pose2(T,'upK'),x,fy,S,wob*0.5);else if(a<down)pDraw(g,pose2(T,'upK'),x,fy,S,lerp8(0,Math.PI/2,(a-knee-0.3)/0.4));else lieDraw(g,T,x,fy,S,Math.PI/2,(a-down)/LIEDUR,'up');
 if(v===1&&a>knee+0.3){const h=Math.max(0,a-knee-0.6);if(h>0){g.save();g.imageSmoothingEnabled=false;g.translate(x+40+h*120,fy-8-Math.sin(Math.min(1,h*2)*Math.PI)*20);g.rotate(h*10*(h<0.8?1:0));g.drawImage(pHat(T),-6*S,-2*S,12*S,4*S);g.restore()}}
 if(a>knee+0.7)dDust(g,x+40,fy,(a-knee-0.7)/0.6)}
/** Which animations blow him backward (need room behind) and which keep him in place. */
const rpick=a=>a[Math.floor(Math.random()*a.length)];
const BLOWKEYS=['blowA','blowB','blowC'],STILLKEYS=['crA','crB','crC','upA','upB','upC','gunA','gunB','gunC','spinA','spinB','spinC'];
// Final fixes: eye style 4, versions of the poses without the hat (when it was shot off), a revised blowB, lying and hands-up.
EYESTYLE=4;
{const _ep=eyePaint;eyePaint=function(R,dy,style){if(style===4){const y=4+dy;R(3,y,2,1,'#e8b48a');R(7,y,2,1,'#e8b48a');R(3,y,2,1,'#c98a5a');R(7,y,2,1,'#c98a5a')}else _ep(R,dy,style)}}
{const _p2=pose2;pose2=function(t,p,style){if(!p.endsWith('!'))return _p2(t,p,style);const base=p.slice(0,-1);style=style==null?EYESTYLE:style;const k=t+p+style;if(PSPR2[k])return PSPR2[k];
 const src=_p2(t,base,style),c=document.createElement('canvas');c.width=12;c.height=18;const g=c.getContext('2d');g.drawImage(src,0,0);const o=TIERS[t],dy=EYEDY[base]||0;
 const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];const kill=[hx(o.hat),hx(o.band)];const id=g.getImageData(0,0,12,18);
 for(let y=dy;y<=dy+2&&y<18;y++)for(let x=0;x<12;x++){const i=(y*12+x)*4;if(kill.some(c=>c[0]===id.data[i]&&c[1]===id.data[i+1]&&c[2]===id.data[i+2]))id.data[i+3]=0}g.putImageData(id,0,0);
 g.fillStyle='#4a2c14';g.fillRect(4,dy+2,4,1);g.fillRect(3,dy+3,1,1);g.fillRect(8,dy+3,1,1);return PSPR2[k]=c}}
D8.blowB=(g,t,T,x,fy,S)=>{const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}const f=Math.min(1,a/0.7),sc=lerp8(1,0.5,f),gy=fy-lerp8(0,34,f),yy=gy-Math.sin(f*Math.PI)*70;const land=a>0.7?Math.abs(Math.sin((a-0.7)*10))*Math.max(0,8-(a-0.7)*24):0;shadow(g,x+lerp8(0,30,f),gy,40*sc);
 pDraw(g,pose2(T,'gut!'),x+lerp8(0,30,f),yy-land,S*sc,-lerp8(0,Math.PI*0.5,f));const hf=Math.min(1.4,a);g.save();g.imageSmoothingEnabled=false;g.translate(x-hf*70,fy-110-Math.sin(Math.min(1,hf/0.9)*Math.PI)*50+lerp8(0,60,hf/1.4));g.rotate(-hf*6);g.drawImage(pHat(T),-6*S*sc,-2*S*sc,12*S*sc,4*S*sc);g.restore();if(a>0.7)dDust(g,x+30,gy,(a-0.7)/0.6)};
{const _lie=lieDraw;lieDraw=function(g,T,x,fy,S,rot,k,kind,nh){if(!nh)return _lie(g,T,x,fy,S,rot,k,kind);const seq=kind==='up'?['upK','upM','upL']:['gutK','gutM','gut'];const fr=seq[k<0.34?0:k<0.67?1:2],d=LIEOFF[fr]*S;pDraw(g,pose2(T,fr+'!'),x-d*Math.sin(rot),fy+d*Math.cos(rot),S,rot)}}
upGen2=function(g,t,T,x,fy,S,v){const a=t-0.5;if(a<0){shadow(g,x,fy,40);dSpr(g,SP.enemy[T].aim,x,fy,S);return}shadow(g,x,fy,40);const P=dParts(T);
 gunFall(g,x+(v===1?-26:26),fy-12*S,v===1?-30:30,Math.max(0,a-0.05),fy-6,S);const wob=Math.sin(a*12)*0.07*Math.max(0,1-a/0.9);const knee=v===2?0.55:0.75;const down=knee+0.7;const hatGone=v===1&&a>knee+0.6;const hk=p=>hatGone?p+'!':p;
 if(a<knee)pDraw(g,P.up,x,fy,S,wob);else if(a<knee+0.3)pDraw(g,pose2(T,'upK'),x,fy,S,wob*0.5);else if(a<down)pDraw(g,pose2(T,hk('upK')),x,fy,S,lerp8(0,Math.PI/2,(a-knee-0.3)/0.4));else lieDraw(g,T,x,fy,S,Math.PI/2,(a-down)/LIEDUR,'up',hatGone);
 if(hatGone){const h=a-knee-0.6;g.save();g.imageSmoothingEnabled=false;g.translate(x+40+Math.min(h,0.8)*120,Math.min(fy-6,fy-8-Math.sin(Math.min(1,h*2)*Math.PI)*20+(h>0.5?(h-0.5)*40:0)));g.rotate(h<0.8?h*10:8);g.drawImage(pHat(T),-6*S,-2*S,12*S,4*S);g.restore()}
 if(a>knee+0.7)dDust(g,x+40,fy,(a-knee-0.7)/0.6)};
/**
 * SHADOWS THAT FOLLOW THE BODY, in simple terms: each animation is first drawn onto a scrap canvas that nobody sees,
 * only to record where the body and its shadow end up (SHCAP collects them). Then the shadow is drawn once, stretched
 * to match how far he's leaning, and the animation is drawn for real with its own simple shadow switched off.
 */
const SHCAP={on:false,off:false,body:null,ground:null},SCRAP=document.createElement('canvas').getContext('2d');
{const _pD=pDraw,_dS=dSpr,_sh=shadow;
 pDraw=function(g,img,x,fy,S,rot,sx,sy,pivot){if(SHCAP.on){if(!SHCAP.body&&img&&img.width===12&&img.height===18)SHCAP.body={x,py:pivot==null?fy:pivot,fy,S,rot:rot||0,sy:sy||1}}
  // as he tips over, lift him so his side rests on the ground instead of sinking half into it
  if(img&&img.width===12&&img.height===18&&rot){const lift=4*S*Math.abs(Math.sin(rot))*(sx||1);return _pD.call(this,g,img,x,fy-lift,S,rot,sx,sy,pivot==null?null:pivot-lift)}return _pD.apply(this,arguments)};
 dSpr=function(g,img,x,fy,S,rot,sx,alpha,pivotY){if(SHCAP.on){if(!SHCAP.body&&img&&img.height===img.width*1.5)SHCAP.body={x,py:pivotY==null?fy:pivotY,fy,S,rot:rot||0,sy:1}}return _dS.apply(this,arguments)};
 shadow=function(g,x,y,w){if(SHCAP.on){if(!SHCAP.ground)SHCAP.ground={x,y,w};return}if(SHCAP.off)return;_sh(g,x,y,w)}}
/** Draws an animation with that matched shadow. */
function withShadow(g,draw){SHCAP.on=true;SHCAP.body=null;SHCAP.ground=null;SCRAP.save();draw(SCRAP);SCRAP.restore();SHCAP.on=false;const b=SHCAP.body,gr=SHCAP.ground;
 if(b&&gr){const cyL=(b.fy-b.py)-9*b.S*b.sy,c=Math.cos(b.rot),s=Math.sin(b.rot),cx=b.x-cyL*s,lean=Math.abs(s);const w=gr.w*(1-lean)+9*b.S*b.sy*1.05*lean;
  g.fillStyle='rgba(60,40,20,0.25)';g.beginPath();g.ellipse(cx,gr.y,Math.max(8,w),Math.max(4,gr.w*0.18*(1-lean*0.3)),0,0,7);g.fill()}
 SHCAP.off=!!(b&&gr);draw(g);SHCAP.off=false}
// where each animation ends up (hub units, S=6): body centre x, ground y offset, lying or not
const END={};const KEYS=['blowA','blowB','blowC','spinA','spinB','spinC','upA','upB','upC','crA','crB','crC','gunA','gunB','gunC'];
/** Measures where an animation ends (body centre, ground height, lying or not) by drawing its last frame in secret; ends() does all 15 once. */
function measure(k){const c=document.createElement('canvas').getContext('2d');SHCAP.on=true;SHCAP.body=null;SHCAP.ground=null;try{D8[k](c,3.2,'green',0,0,6)}catch(e){}SHCAP.on=false;const b=SHCAP.body,gr=SHCAP.ground;if(!b||!gr)return{cx:0,gy:0,lying:false};
 const cyL=(b.fy-b.py)-9*b.S*b.sy,s=Math.sin(b.rot);return{cx:b.x-cyL*s,gy:gr.y,lying:Math.abs(s)>0.7}}
function ends(){if(!END.done){KEYS.forEach(k=>END[k]=measure(k));END.done=true}return END}
// For an outlaw whose hat was shot off: use the hatless poses.
let HATLESS=false;{const _p3=pose2;pose2=function(t,p,st){if(HATLESS&&!p.endsWith('!')&&EYEDY[p]!=null)p=p+'!';return _p3(t,p,st)}}
// The parts other files may use.
return{setHatless(v){HATLESS=!!v},D8,withShadow,KEYS,ends,pose2,STILL:['crA','crB','crC','upA','upB','upC','gunA','gunB','gunC','spinA','spinB','spinC'],BLOW:['blowA','blowB','blowC']}})();


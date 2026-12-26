/* ---------- weapons: art + first-person animations ported from the Review Hub (approved Dec 8/9) ---------- */
/**
 * WART — the long guns' art and first-person animations (the gun in your hands at the bottom of the screen):
 * shotgun, rifle and bow, their reload animations, and their sounds. Wrapped in one function that runs once so its
 * helpers stay private; the parts handed out are listed at the bottom.
 */
const WART=(()=>{
/** Easing curves (smooth starts and stops) and a pixel-block drawing helper pxP(g, x, y, scale). */
const easeOut=f=>1-Math.pow(1-Math.max(0,Math.min(1,f)),3),easeIn=f=>Math.pow(Math.max(0,Math.min(1,f)),3),SS=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};const a2t=()=>{},A2S='sans-serif';
function pxP(g,x,y,S){return(a,b,c,w=1,h=1)=>{if(!c)return;g.fillStyle=c;g.fillRect(x+a*S,y+b*S,w*S,h*S)}}
/** The first-person view's size in pixels (drawn small, then scaled up). */
const FPW=120,FPH=68;
function fpK(t,keys){ // smooth keyframes: [[time,value],...]
 if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){const[a,va]=keys[i-1],[b,vb]=keys[i];if(t<=b){const f=(t-a)/(b-a),e=f*f*(3-2*f);return va+(vb-va)*e}}return keys[keys.length-1][1]}
/** Draws a straight pixel line (one pixel at a time, so it stays crisp pixel art). fpSpr makes a small sprite. */
function fpLine(g,x0,y0,x1,y1,c){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;g.fillStyle=c;for(let n=0;n<400;n++){g.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
function fpSpr(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw((x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(x,y,ww,hh)});return c}
/** The first-person sprites (hands, shotgun, rifle, bow, shells, arrow...), made once and kept in FPS. */
const FPS={};
function fpSprites(){if(FPS.ok)return FPS;
 FPS.hand=fpSpr(14,12,R=>{R(0,4,10,8,'#6e4420');R(1,5,8,6,'#7a4b22');R(8,1,6,8,'#e8b48a');R(8,0,5,2,'#e8b48a');R(13,2,1,5,'#c98a5a');R(9,8,4,1,'#c98a5a')}); // sleeve + hand
 FPS.fist=fpSpr(12,10,R=>{R(0,3,7,7,'#6e4420');R(6,1,6,7,'#e8b48a');R(6,1,6,1,'#f2c8a0');R(7,3,1,4,'#c98a5a');R(9,3,1,4,'#c98a5a')});
 FPS.sgRear=fpSpr(36,12,R=>{R(0,2,12,8,'#7a7f86');R(0,2,12,1,'#a8aeb6');R(6,9,3,3,'#2b1d14');R(12,4,24,6,'#6e4420');R(12,5,24,1,'#8a5a2b');R(14,9,22,2,'#5a3418')}); // stock + receiver
 FPS.sgFront=fpSpr(46,9,R=>{R(2,0,44,3,'#4a4f56');R(2,0,44,1,'#6e737a');R(2,3,44,3,'#3a3f46');R(22,6,20,3,'#8a5a2b');R(22,6,20,1,'#a8743e');R(1,0,2,1,'#c9ced4')}); // barrels + fore-end
 FPS.sgBreech=fpSpr(5,8,R=>{R(0,0,5,8,'#2b2f36');R(1,1,3,2,'#14100c');R(1,5,3,2,'#14100c')});
 FPS.shell=fpSpr(8,4,R=>{R(0,0,6,4,'#c0392b');R(0,0,6,1,'#e05a4a');R(6,0,2,4,'#d8b040');R(6,0,2,1,'#f2d070')});
 FPS.rfl=fpSpr(96,10,R=>{R(70,4,26,6,'#8a5a2b');R(70,5,26,1,'#a8743e');R(74,8,22,2,'#6e4420');R(56,3,14,6,'#5a5f66');R(56,3,14,1,'#8a9098');R(4,4,52,2,'#3a3f46');R(4,4,52,1,'#5a5f66');R(26,6,30,3,'#8a5a2b');R(4,2,2,2,'#c9ced4');R(65,9,2,1,'#2b1d14')});
 FPS.knob=fpSpr(4,6,R=>{R(1,0,2,4,'#9aa2aa');R(0,4,4,2,'#c9ced4')});
 FPS.round=fpSpr(7,3,R=>{R(0,0,5,3,'#d8b040');R(0,0,5,1,'#f2d070');R(5,0,2,3,'#9a7a3a');R(6,1,1,1,'#6e5a2a')});
 FPS.clip=fpSpr(4,16,R=>{R(0,0,4,16,'#7a7f86');for(let k=0;k<5;k++){R(0,1+k*3,4,2,'#d8b040')}});
 FPS.arrow=fpSpr(40,5,R=>{R(4,2,30,1,'#8a5a2b');R(34,1,3,3,'#9aa2aa');R(37,2,2,1,'#c9ced4');R(0,0,5,1,'#c0392b');R(0,4,5,1,'#c0392b');R(1,1,3,1,'#e05a4a');R(1,3,3,1,'#e05a4a')});
 FPS.ok=1;return FPS}
function fpBow(g,x,y,rot,pull,col){ // pixel bow: limbs bent by "pull", string drawn to the nock point
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(rot);const H=34;
 for(let yy=-H;yy<=H;yy++){const b=Math.round((7+pull*3)*(1-Math.pow(yy/H,2)));g.fillStyle=Math.abs(yy)<5?'#5a3418':(yy%5===0?'#6e4420':'#8a5a2b');g.fillRect(-b,yy,2,1)}
 const nx=Math.round(pull*18);fpLine(g,0,-H,nx,0,'#f6efe0');fpLine(g,0,H,nx,0,'#f6efe0');g.restore();return nx}
/** Draws a sprite turned by angle a around a point (ox, oy), optionally mirrored. */
function rot(g,img,x,y,a,ox,oy,flip){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);if(flip)g.scale(-1,1);g.drawImage(img,-ox,-oy);g.restore()}
function fpShotF2(g,t){const S=fpSprites();t%=2.6; // flick open, THEN the shells pop out, left hand puts two shells into the barrel holes, snap shut fast
 const gx=fpK(t,[[0,150],[0.2,158],[0.4,142],[1.75,142],[1.9,150]]),gy=fpK(t,[[0,96],[0.15,82],[0.35,100],[1.75,100],[1.85,90],[1.95,96]]),ga=fpK(t,[[0,0.42],[0.15,0.9],[0.35,0.18],[1.75,0.18],[1.85,0.7],[1.95,0.42]]),open=fpK(t,[[0.2,0],[0.34,0.62],[1.72,0.62],[1.8,0]]);
 // the breech holes in world space (where the shells go)
 const bxl=-2,byl=-1,brx=gx+bxl*Math.cos(ga)-byl*Math.sin(ga),bry=gy+bxl*Math.sin(ga)+byl*Math.cos(ga);
 const eject=t>0.38&&t<1.0?(t-0.38)/0.62:null;
 const handPath=[[0,[120,96]],[0.5,[120,96]],[0.8,[44,140]],[1.2,[brx-18,bry+10]],[1.35,[brx-6,bry+2]],[1.55,[brx-6,bry+2]],[1.75,[120,96]]];
 const lx=fpK(t,handPath.map(([a,p])=>[a,p[0]])),ly=fpK(t,handPath.map(([a,p])=>[a,p[1]]));
 g.save();g.translate(Math.round(gx),Math.round(gy));g.rotate(ga);g.drawImage(S.sgRear,0,-4);g.drawImage(S.sgBreech,-2,-6);g.save();g.rotate(-open);g.drawImage(S.sgFront,-46,-5);g.restore();
 // shell rims visible in the holes: old ones before they pop out, new ones after they go in
 if((t<0.38&&open>0.4)||(t>1.5&&open>0.1)){g.fillStyle='#c0392b';g.fillRect(-2,-5,3,2);g.fillRect(-2,-2,3,2);g.fillStyle='#d8b040';g.fillRect(-1,-5,1,2);g.fillRect(-1,-2,1,2)}g.restore();
 if(eject!=null){for(const k of[0,1]){const f=eject;const x=brx+f*50+k*8,y=bry-4-Math.sin(f*Math.PI)*46+f*f*30;g.save();g.translate(Math.round(x),Math.round(y));g.rotate(f*9+k);g.scale(1+f*0.8,1+f*0.8);g.drawImage(S.shell,-4,-2);g.restore()}}
 if(t>0.8&&t<1.5){const into=t>1.35?Math.min(1,(t-1.35)/0.15):0;for(let k=0;k<2;k++){g.save();g.translate(Math.round(lx+4-into*4),Math.round(ly-4+k*3-into*2));g.rotate(ga-0.5);g.globalAlpha=1-into*0.9;g.drawImage(S.shell,-4,-2);g.restore()}}
 rot(g,S.hand,lx,ly,ga-0.2,7,6);rot(g,S.fist,gx+18*Math.cos(ga)-8*Math.sin(ga),gy+18*Math.sin(ga)+8*Math.cos(ga),ga,6,5,true)}
/** Small rifle parts: a cartridge and the loading-gate cover. */
const SLIM=fpSpr(7,2,R=>{R(0,0,5,2,'#d8b040');R(0,0,5,1,'#f2d070');R(5,0,2,2,'#8a9098')});
const RCOVER=fpSpr(11,3,R=>{R(0,0,11,3,'#7a7f86');R(0,0,11,1,'#a8aeb6');R(0,2,11,1,'#5a5f66')});
function rifleBody(g,S,back,bolt){g.drawImage(S.rfl,-96,-6);g.fillStyle='#14100c';g.fillRect(-40,-3,10,3); // the loading hole
 g.drawImage(RCOVER,-41+back*10,-4); // cover slides with the bolt: closed when the bolt is forward
 const kx=-30+back*10;g.save();g.translate(kx,-2);g.rotate(bolt*1.4);g.drawImage(S.knob,-2,-6);g.restore()}
/** A cartridge going into the loading hole (clipped so it disappears inside the gun). */
function roundIn(g,x,y){g.save();g.beginPath();g.rect(-60,-40,40,37);g.rect(-40,-3,10,3);g.clip();g.save();g.translate(x,y);g.rotate(1.25);g.drawImage(SLIM,-3,-1);g.restore();g.restore()}
/** Rifle animations: firing (work the lever) and the full reload, one round at a time. */
function fpRifleD3(g,t){const S=fpSprites();t%=1.6;const gx=170,gy=100;
 const ga=fpK(t,[[0,0.32],[0.2,0.28],[1.2,0.28],[1.5,0.32]]),bolt=fpK(t,[[0.25,0],[0.4,1],[1.05,1],[1.2,0]]),back=fpK(t,[[0.4,0],[0.65,1],[0.85,1],[1.05,0]]),casing=t>0.6&&t<1.3?(t-0.6)/0.7:null,hand=[fpK(t,[[0,164],[0.25,142],[1.2,148],[1.4,164]]),fpK(t,[[0,104],[0.25,88],[1.2,88],[1.4,104]])];
 g.save();g.translate(gx,gy);g.rotate(ga);rifleBody(g,S,back,bolt);g.restore();
 if(casing!=null){const x=gx-34*Math.cos(ga)+casing*40,y=gy-34*Math.sin(ga)-Math.sin(casing*Math.PI)*36+casing*20;g.save();g.translate(Math.round(x),Math.round(y));g.rotate(casing*12);g.drawImage(S.round,-3,-1);g.restore()}
 rot(g,S.fist,hand[0],hand[1],ga,6,5,true);rot(g,S.hand,gx-62*Math.cos(ga),gy-62*Math.sin(ga)+6,ga-0.1,7,6)}
function fpRifleF3(g,t){const S=fpSprites();t%=3.4;const gx=170,gy=100;
 const ga=fpK(t,[[0,0.32],[0.4,0.18],[3.0,0.18],[3.3,0.32]]),bolt=fpK(t,[[0.3,0],[0.45,1],[2.9,1],[3.05,0]]),back=fpK(t,[[0.45,0],[0.65,1],[2.75,1],[2.9,0]]);
 const cyc=t>0.8&&t<2.7?((t-0.8)%0.38)/0.38:null,n=Math.min(5,Math.floor(Math.max(0,t-0.8)/0.38));
 g.save();g.translate(gx,gy);g.rotate(ga);rifleBody(g,S,back,bolt);
 if(n>0&&back>0.6){g.fillStyle='#b8862a';g.fillRect(-39,-1,5,1)} // only the top of the last round shows, down inside the hole
 let hx,hy;if(cyc!=null&&n<5){const f=cyc,down=SS(Math.min(1,f*1.5));const rx=-35+(1-down)*8,ry=-12+down*11;roundIn(g,rx,ry);hx=rx+3;hy=ry-6}else{hx=back>0.5?-24:2;hy=back>0.5?-10:4}
 g.save();g.translate(hx,hy);g.rotate(-0.6);g.drawImage(S.fist,-6,-5);g.restore();g.restore();
 rot(g,S.hand,gx-62*Math.cos(ga),gy-62*Math.sin(ga)+6,ga-0.1,7,6)}
/** The bow's reload: draw an arrow from the quiver and nock it. */
function fpBowE3(g,t){const S=fpSprites();t%=2.8;
 const pull=fpK(t,[[1.15,0],[1.75,1],[2.1,1],[2.13,0]]);
 const br=fpK(t,[[0,-0.5],[1.15,-0.5],[1.6,0],[2.25,0],[2.65,-0.5]]); // canted while nocking, level while drawing and firing, tips back after
 const by=82-pull*4,bx=110;
 const fx=fpK(t,[[0,150],[0.4,200],[0.55,200],[1.0,122],[1.15,122]]),fy=fpK(t,[[0,90],[0.4,140],[0.55,140],[1.0,86],[1.15,86]]);
 const nx=fpBow(g,bx,by,br,pull);const nwx=bx+nx*Math.cos(br),nwy=by+nx*Math.sin(br);
 if(t>0.4&&t<1.0){g.save();g.translate(Math.round(fx),Math.round(fy));g.rotate(SS((t-0.4)/0.6)*(br)+(1-SS((t-0.4)/0.6))*1.0);g.scale(-1,1);g.drawImage(S.arrow,-2,-2);g.restore()}
 else if(t>=1.0&&t<2.12){g.save();g.translate(Math.round(nwx),Math.round(nwy));g.rotate(br);g.scale(-1,1);g.drawImage(S.arrow,-2,-2);g.restore()}
 if(t>=2.12&&t<2.5){const f=(t-2.12)/0.38;g.save();g.translate(Math.round(nwx-f*260*Math.cos(br)),Math.round(nwy-f*260*Math.sin(br)));g.rotate(br);g.scale(-1,1);g.drawImage(S.arrow,-2,-2);g.restore()} // flies the same way it was pointing: level
 rot(g,S.fist,bx-2,by+4,br+1.57,6,5);const hx=t<1.15?fx:t<2.12?nwx+4:fpK(t,[[2.12,nwx+4],[2.5,nwx+14]]),hy=t<1.15?fy:t<2.12?nwy:fpK(t,[[2.12,nwy],[2.5,nwy+6]]);rot(g,S.hand,hx,hy,-0.2,4,6)}
/** The guns as drawn on the HUD side panel, following their state (st.ph = phase: open, eject, load, close / draw, hold...; st.f = how far through it). */
function wpShotgun(g,S,st){const P=pxP(g,0,0,S),ph=st.ph,f=st.f;const open=ph==='open'?easeOut(f):ph==='eject'||ph==='load'?1:ph==='close'?1-easeIn(f):0;
 P(-14,0,'#6e4420',10,3);P(-15,1,'#5a3418',2,3);P(-4,-1,'#7a7f86',6,4);P(-2,3,'#2b1d14',1,2); // stock, receiver, trigger
 g.save();g.translate(2*S,0);g.rotate(open*0.5);const Q=pxP(g,0,0,S);Q(0,-1,'#4a4f56',18,1.4);Q(0,0.6,'#3a3f46',18,1.4);Q(2,1.6,'#8a5a2b',9,1.4);Q(17,-1.4,'#9aa2aa',1,1); // barrels, fore-end, bead
 if(open>0.6&&ph!=='eject'&&ph!=='load'){Q(-0.6,-1,'#c0392b',1,1);Q(-0.6,0.6,'#c0392b',1,1)}g.restore();
 if(ph==='fire'&&f<0.35){g.fillStyle='#ffd45a';g.beginPath();g.arc(21*S,0,(1-f*2.5)*5*S,0,7);g.fill();g.fillStyle='rgba(200,190,170,0.6)';g.beginPath();g.arc(24*S,-S,(f*2.5)*6*S,0,7);g.fill()}
 if(ph==='eject'){for(const k of[0,1]){const t=f;g.save();g.translate((-1-t*6-k*2)*S,(-2-Math.sin(t*Math.PI)*8+k)*S);g.rotate(t*9+k);g.fillStyle='#c0392b';g.fillRect(-S,-0.6*S,2*S,1.2*S);g.fillStyle='#d8b040';g.fillRect(-1.6*S,-0.6*S,0.7*S,1.2*S);g.restore()}}
 if(ph==='load'){const k=f<0.5?0:1,t=(f%0.5)/0.5;g.save();g.translate((-6+t*5.4)*S,(-6+t*5+k*1.6)*S);g.fillStyle='#e8b48a';g.fillRect(-2*S,-1*S,3*S,2.4*S);g.fillStyle='#c0392b';g.fillRect(0.6*S,-0.4*S,2*S,1.1*S);g.restore()}}
function wpRifle(g,S,st){const P=pxP(g,0,0,S),ph=st.ph,f=st.f;
 P(-18,0,'#8a5a2b',12,3);P(-19,1,'#6e4420',2,3);P(-6,-1,'#5a5f66',8,3);P(2,-0.6,'#3a3f46',22,1.4);P(2,0.8,'#8a5a2b',12,1.6);P(23,-1.6,'#9aa2aa',1,1);P(-3,2,'#2b1d14',1,2);
 // bolt handle: up, back, forward, down
 let bx=0,by=0;if(ph==='bolt'){if(f<0.2)by=-easeOut(f/0.2)*2;else if(f<0.5){by=-2;bx=-easeOut((f-0.2)/0.3)*4}else if(f<0.8){by=-2;bx=-4+easeOut((f-0.5)/0.3)*4}else by=-2+easeOut((f-0.8)/0.2)*2}
 if(ph==='load'){by=-2;bx=-4}
 P(-2+bx,-2+by,'#9aa2aa',1,2);P(-2+bx,-2.6+by,'#c9ced4',1.6,1);
 if(ph==='bolt'&&f>0.35&&f<0.9){const t=(f-0.35)/0.55;g.save();g.translate((-3-t*6)*S,(-3-Math.sin(t*Math.PI)*7)*S);g.rotate(t*10);g.fillStyle='#d8b040';g.fillRect(-S,-0.4*S,2*S,0.8*S);g.restore()}
 if(ph==='load'){const n=Math.floor(f*5),t=(f*5)%1;g.save();g.translate((-2-(1-t)*3)*S,(-5+t*3)*S);g.fillStyle='#e8b48a';g.fillRect(-1.6*S,-1.4*S,2.6*S,2.6*S);g.fillStyle='#d8b040';g.fillRect(0.4*S,-0.3*S,1.6*S,0.7*S);g.restore();a2t(g,`${n}/5`,-4*S,-7*S,Math.max(10,S*1.6),'#fff8ec',A2S)}
 if(ph==='fire'&&f<0.3){g.fillStyle='#ffd45a';g.beginPath();g.arc(25*S,0,(1-f*3)*3*S,0,7);g.fill()}}
function wpBow(g,S,st){const ph=st.ph,f=st.f;const draw=ph==='draw'?easeOut(f):ph==='hold'?1:0;const shake=ph==='hold'?Math.sin(performance.now()/30)*0.15*S:0;
 g.save();g.translate(shake,0);g.strokeStyle='#8a5a2b';g.lineWidth=1.6*S;g.beginPath();g.moveTo(0,-14*S);g.quadraticCurveTo(-6*S-draw*2*S,0,0,14*S);g.stroke();g.fillStyle='#5a3418';g.fillRect(-2.6*S,-2*S,1.6*S,4*S); // limbs + grip
 const nx=draw*9*S+(ph==='release'?Math.sin(f*30)*(1-f)*2*S:0);g.strokeStyle='#f6efe0';g.lineWidth=0.5*S;g.beginPath();g.moveTo(0,-14*S);g.lineTo(nx,0);g.lineTo(0,14*S);g.stroke(); // string
 if(ph!=='release'){g.fillStyle='#8a5a2b';g.fillRect(-12*S+nx,-0.3*S,12*S+(-nx>0?0:0)+nx*0,0.6*S);g.fillRect(-12*S+nx,-0.3*S,Math.max(4*S,12*S),0.6*S);g.fillStyle='#9aa2aa';g.beginPath();g.moveTo(-13.5*S+nx,0);g.lineTo(-11.5*S+nx,-1*S);g.lineTo(-11.5*S+nx,1*S);g.fill();g.fillStyle='#c0392b';g.fillRect(-1*S+nx,-1*S,1.4*S,2*S)}
 if(ph==='release'){const t=f;g.fillStyle='#8a5a2b';g.fillRect(-12*S-t*40*S,-0.3*S,8*S*(1-t),0.6*S)}
 if(draw>=1&&ph==='hold'){g.fillStyle='rgba(242,201,76,0.35)';g.beginPath();g.arc(-12*S,0,3*S,0,7);g.fill()}g.restore()}
/** Runs f after ms milliseconds. WSND = each long gun's sound sets (three choices each, picked by a tuning setting): fire, reload steps, empty click. */
const at=(ms,f)=>setTimeout(f,ms);
const WSND={
 shotgun:[{name:'A · Big boom',fire:()=>{audio();noise(0.4,600,0.55);tone(70,0.3,'sine',0.45,30)},reload:()=>{tone(700,0.04,'square',0.12);at(250,()=>{tone(2400,0.03,'triangle',0.1);at(60,()=>tone(2600,0.03,'triangle',0.1))});at(650,()=>noise(0.06,1400,0.2));at(950,()=>noise(0.06,1400,0.2));at(1250,()=>{tone(260,0.06,'square',0.2);noise(0.05,900,0.2)})}},
  {name:'B · Sharp crack',fire:()=>{audio();noise(0.18,2200,0.5);tone(140,0.12,'square',0.18,60)},reload:()=>{tone(1100,0.03,'square',0.12);at(200,()=>tone(3000,0.025,'triangle',0.1));at(550,()=>noise(0.04,2000,0.2));at(800,()=>noise(0.04,2000,0.2));at(1050,()=>tone(500,0.04,'square',0.2))}},
  {name:'C · Canyon echo',fire:()=>{audio();noise(0.3,800,0.5);at(220,()=>noise(0.3,700,0.22));at(480,()=>noise(0.3,600,0.1))},reload:()=>{tone(600,0.05,'square',0.12);at(300,()=>tone(2000,0.05,'triangle',0.08));at(700,()=>noise(0.08,1100,0.18));at(1000,()=>noise(0.08,1100,0.18));at(1300,()=>{tone(200,0.08,'square',0.22)})}}],
 rifle:[{name:'A · Long crack',fire:()=>{audio();noise(0.22,3000,0.5);tone(220,0.2,'sawtooth',0.12,80);at(300,()=>noise(0.4,900,0.12))},reload:()=>{tone(900,0.03,'square',0.14);at(120,()=>tone(700,0.04,'square',0.14));at(260,()=>tone(3200,0.03,'triangle',0.08));at(380,()=>tone(800,0.04,'square',0.14));at(480,()=>tone(1000,0.03,'square',0.14))}},
  {name:'B · Heavy thump',fire:()=>{audio();noise(0.3,1200,0.55);tone(90,0.25,'sine',0.4,40)},reload:()=>{tone(500,0.05,'square',0.16);at(140,()=>noise(0.06,1500,0.18));at(300,()=>noise(0.06,1500,0.18));at(420,()=>tone(400,0.05,'square',0.16))}},
  {name:'C · Ricochet whine',fire:()=>{audio();noise(0.16,2600,0.45);at(60,()=>tone(2400,0.35,'sine',0.08,900))},reload:()=>{tone(1300,0.025,'square',0.12);at(110,()=>tone(1000,0.025,'square',0.12));at(240,()=>tone(3500,0.03,'triangle',0.07));at(360,()=>tone(1100,0.025,'square',0.12));at(460,()=>tone(1400,0.025,'square',0.12))}}],
 bow:[{name:'A · Twang',fire:()=>{audio();tone(240,0.3,'triangle',0.35,170);noise(0.12,3000,0.15)},reload:()=>{audio();tone(70,0.6,'sawtooth',0.05,120);at(620,()=>tone(1600,0.12,'sine',0.15,2000))}},
  {name:'B · Whoosh',fire:()=>{audio();noise(0.35,1800,0.3);tone(180,0.15,'triangle',0.2,140)},reload:()=>{audio();noise(0.5,400,0.06);at(550,()=>tone(1200,0.1,'sine',0.14))}},
  {name:'C · Thwip and thunk',fire:()=>{audio();tone(400,0.08,'triangle',0.3,200);at(260,()=>{noise(0.08,500,0.3);tone(110,0.08,'sine',0.25)})},reload:()=>{audio();tone(90,0.6,'sawtooth',0.04,160);at(640,()=>{tone(1800,0.06,'square',0.08);at(70,()=>tone(2400,0.06,'square',0.08))})}}]};
// a state-driven bow: same drawing as reload E, but pull and tilt come from the game
function bowFP(g,t,pullO,brO){const S=fpSprites();
 const pull=pullO!=null?pullO:fpK(t,[[1.15,0],[1.75,1],[2.1,1],[2.13,0]]);
 const br=brO!=null?brO:fpK(t,[[0,-0.5],[1.15,-0.5],[1.6,0],[2.25,0],[2.65,-0.5]]);
 const by=82-pull*4,bx=110;
 const fx=fpK(t,[[0,150],[0.4,200],[0.55,200],[1.0,122],[1.15,122]]),fy=fpK(t,[[0,90],[0.4,140],[0.55,140],[1.0,86],[1.15,86]]);
 const nx=fpBow(g,bx,by,br,pull);const nwx=bx+nx*Math.cos(br),nwy=by+nx*Math.sin(br);
 if(t>0.4&&t<1.0){g.save();g.translate(Math.round(fx),Math.round(fy));g.rotate(SS((t-0.4)/0.6)*(br)+(1-SS((t-0.4)/0.6))*1.0);g.scale(-1,1);g.drawImage(S.arrow,-2,-2);g.restore()}
 else if(t>=1.0&&t<2.12){g.save();g.translate(Math.round(nwx),Math.round(nwy));g.rotate(br);g.scale(-1,1);g.drawImage(S.arrow,-2,-2);g.restore()}
 if(t>=2.12&&t<2.5){const f=(t-2.12)/0.38;g.save();g.translate(Math.round(nwx-f*260),Math.round(nwy));g.scale(-1,1);g.drawImage(S.arrow,-2,-2);g.restore()}
 rot(g,S.fist,bx-2,by+4,br+1.57,6,5);const hx=t<1.15?fx:t<2.12?nwx+4:fpK(t,[[2.12,nwx+4],[2.5,nwx+14]]),hy=t<1.15?fy:t<2.12?nwy:fpK(t,[[2.12,nwy],[2.5,nwy+6]]);rot(g,S.hand,hx,hy,-0.2,4,6)}
// The parts other files may use.
return{FPW,FPH,fpShotF2,fpRifleD3,fpRifleF3,bowFP,wpShotgun,wpRifle,wpBow,WSND,fpSprites}})();


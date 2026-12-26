/* ---------- Opening: posters in the wind, bullet holes in the sign (approved Dec 20) ----------
   The posters' top edges stay nailed; the lower part ripples and lifts off the board, catching the light as it turns,
   with gusts that come and go so they don't all move together. The bare wood of the sign has bullet holes. */
// a poster cached to a canvas, then drawn in thin rows: the top stays nailed, the lower part ripples and lifts off the sign
/** Poster pictures, made once per size and seed and kept. */
const I15PC={};
function i15posterCan(w,h,seed){const k=w+'x'+h+'x'+seed;if(I15PC[k])return I15PC[k];const c=document.createElement('canvas');c.width=Math.ceil(w)+4;c.height=Math.ceil(h)+4;const g=c.getContext('2d');g.translate(c.width/2,c.height/2);
 i3poster(g,0,0,w,h,0,seed,0,0);I15PC[k]=c;return c}
/**
 * Draws a poster blowing in the wind, in thin horizontal strips: the top strip stays put (nailed), and each strip
 * further down is shifted and lifted a little more, following a wave — so the paper ripples. Brighter where it turns to the light.
 */
function i15poster(g,x,y,w,h,rot,seed,t,wind){const c=i15posterCan(w,h,seed),rows=Math.max(10,Math.round(h/2)),rh=c.height/rows;g.save();g.translate(x,y);g.rotate(rot);
 const gust=0.55+0.45*Math.sin(t*0.9+seed*1.7),A=wind*gust;
 // shadow on the sign under the lifted part
 g.fillStyle='rgba(40,20,5,0.22)';g.fillRect(-w/2+3,-h/2+4,w,h);
 let yy=-c.height/2;for(let r=0;r<rows;r++){const v=r/rows,lift=Math.pow(v,1.7)*A,dx=Math.sin(t*6.5-v*4+seed)*lift*w*0.16+lift*w*0.1,sx=1-lift*0.08,sh=rh*(1-lift*0.32);
  g.drawImage(c,0,r*rh,c.width,rh,-c.width/2*sx+dx,yy,c.width*sx,sh+0.6);
  const tilt=Math.cos(t*6.5-v*4+seed)*lift;if(Math.abs(tilt)>0.02){g.fillStyle=tilt>0?`rgba(255,250,230,${Math.min(0.35,tilt*0.5)})`:`rgba(60,35,10,${Math.min(0.3,-tilt*0.45)})`;g.fillRect(-c.width/2*sx+dx+2,yy,c.width*sx-4,sh+0.6)}
  yy+=sh}
 g.fillStyle='#7a7a80';g.beginPath();g.arc(0,-h/2+5,2.2,0,7);g.fill();g.restore()}
/** Where the bullet holes are on the sign's bare wood; i15hole draws one (splintered rim, dark centre). */
const I15HOLES=[[-246,-302],[-196,-309],[-92,-304],[18,-310],[96,-301],[188,-306],[244,-296],[-250,-248],[252,-244],[-236,-290],[236,-282],[-226,-14],[234,-28],[-232,-120],[226,-160]];
function i15hole(g,x,y,r){g.fillStyle='#a8743f';g.beginPath();g.arc(x+0.6,y+0.6,r+1.6,0,7);g.fill();g.fillStyle='#1a0e06';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='rgba(255,230,180,0.35)';g.fillRect(x-r-1,y-r-1,1.5,1.5);
 g.strokeStyle='rgba(40,20,8,0.55)';g.lineWidth=1;g.beginPath();for(let k=0;k<4;k++){const a=k*1.7+x*0.13;g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(a)*(r+4),y+Math.sin(a)*(r+4))}g.stroke()}
// Adds the posters and bullet holes to the front of the DRY GULCH sign.
PIPES.i3sign.around('075_opening-posters-in-the-wind-bullet-holes#171',7571,function(_s,g,cx,baseY,sc,t,front){if(!front)return _s(g,cx,baseY,sc,t,front);g.save();g.translate(cx,baseY);g.scale(sc,sc);
 const post=(x)=>{g.fillStyle='#5a3418';g.fillRect(x-14,-300,28,300);g.fillStyle='#6e4420';g.fillRect(x-14,-300,8,300);g.fillStyle='#4a2a12';for(let y=-290;y<0;y+=22)g.fillRect(x-6,y,2,12)};
 post(-230);post(230);
 g.fillStyle='#6e4420';g.fillRect(-262,-318,524,92);g.fillStyle='#8a5a2b';g.fillRect(-262,-318,524,10);g.fillStyle='#4a2c14';g.fillRect(-262,-236,524,10);g.fillStyle='rgba(60,30,10,0.4)';for(let y=-300;y<-236;y+=16)g.fillRect(-258,y,516,2);
 g.fillStyle='#3a2414';g.fillRect(-150,-226,4,40);g.fillRect(146,-226,4,40);
 I15HOLES.forEach(([x,y],k)=>i15hole(g,x,y,2.2+(k%3)*0.6));
 g.font=`50px ${RYE}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#2b1d14';g.strokeText('DRY GULCH',0,-270);g.fillStyle='#f0dfb4';g.fillText('DRY GULCH',0,-270);
 g.fillStyle='rgba(110,68,32,0.5)';for(let k=0;k<14;k++)g.fillRect(-150+k*23,-292+(k*7)%40,4,3);
 const wind=1;for(const p of I3SIGN){if(p.post!=null)i15poster(g,(p.post?230:-230)+p.dx,-262+p.y*36+60,p.w*0.7,p.h*0.7,p.rot,p.seed,t,0.55*wind)}
 for(const p of I3SIGN){if(p.bx!=null)i15poster(g,p.bx,-272+p.by,p.w*0.66,p.h*0.66,p.rot,p.seed,t,(p.by>20?1:0.6)*wind)}
 g.restore()});


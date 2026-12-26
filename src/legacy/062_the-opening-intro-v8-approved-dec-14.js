/* ---------- The opening (intro v8, approved Dec 14) ----------
   He walks in out of the haze; the lines; walking toward us, the angry squint; under the DRY GULCH sign he draws, twirls twice, holds;
   then the main menu. Two presses or taps skip it: the first shows "Tap again to skip" / "Click or press again to skip" for 3 seconds; a press after it has gone just shows it again. */
/** The hero's colours (hat, studs, orange shirt, blue jeans, skin...) for the opening and the endings. */
const HC={hat:'#6e4420',hatD:'#4a2c14',hatL:'#8a5a2b',band:'#2a1a10',stud:'#c9a046',shade:'#120c0a',eye:'#f6f0e0',eyeG:'rgba(246,240,224,0.35)',
 org:'#e8862a',orgD:'#b8641a',orgL:'#f2a44a',blu:'#2f5fa8',bluD:'#1f4078',bluL:'#4a7cc4',
 red:'#b8261e',redD:'#8a1a14',redL:'#d8442e',yel:'#f2c94c',yelD:'#c9a02a',stitch:'#fff1b0',
 sl:'#36455a',slD:'#283444',slL:'#4a5c74',glove:'#34363c',gloveD:'#1e1f23',gloveL:'#4a4d55',
 shirt:'#2a3a34',pants:'#3e4a44',pantsD:'#2e3833',belt:'#4a2c14',gold:'#c9a046',boot:'#6e4420',bootD:'#4a2c14',spur:'#c9ced4',strap:'#4a2a12',bul:'#e0b33a'};
/**
 * Draws the bounty hunter (48 × 70 pixels) in the pose described by o: t = animation time, walking (v = speed),
 * facing away (back), coat open, eyes narrowed, guns drawn and twirling... Used by the opening, the endings and the credits.
 */
function hero2(g,o){const P=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w||1,h||1)};const t=o.t||0,v=o.v||1,open=!!o.open,back=!!o.back,cx=24;
 const wv=(y,amp)=>Math.sin(t*3.1-y*0.28)*amp*((y-24)/34)*(o.windK||1);
 // legs, boots and spurs (mostly hidden by the cape; they show below the hem and through the opening)
 const wk=o.walk,lL=wk!=null?Math.round(Math.max(0,Math.sin(wk))*3):0,lR=wk!=null?Math.round(Math.max(0,-Math.sin(wk))*3):0;
 P(17,48,6,10-lL,HC.pants);P(25,48,6,10-lR,HC.pants);P(16,56-lL,7,8,HC.boot);P(25,56-lR,7,8,HC.boot);P(15,63-lL,9,2,HC.bootD);P(24,63-lR,9,2,HC.bootD);P(13,62-lL,1,1,HC.spur);P(34,62-lR,1,1,HC.spur);
 if(!back){P(16,28,16,20,HC.sl);P(21,28,6,19,HC.shirt);for(let k=0;k<8;k++){P(18+k*2,30+k*2,2,2,HC.strap);P(18+k*2,30+k*2,1,1,HC.bul)}P(16,45,16,3,HC.belt);P(22,45,4,3,HC.gold);P(14,46,3,6,HC.belt);P(31,46,3,6,HC.belt)}
 // the cape: wife's red blanket, shoulders to just above the boots, falling fairly straight with a little flare; ragged hem
 const top=23,bot=58;for(let y=top;y<=bot;y++){const f=(y-top)/(bot-top),half=Math.round(12+f*5+(y<27?(y-top)*-0.5:0)),sh=wv(y,2.2),x0=cx-half+sh,x1=cx+half+sh+wv(y+3,1.6);
  if(open&&!back&&y>27){const gap=Math.round(2+f*9+Math.max(0,Math.sin(t*2.3)*2*f));P(x0,y,cx-gap-x0,1,HC.red);P(cx+gap,y,x1-cx-gap+1,1,HC.red);P(cx-gap-1,y,1,1,HC.redD);P(cx+gap,y,1,1,HC.redD)}
  else P(x0,y,x1-x0+1,1,HC.red);
  P(x0,y,1,1,HC.redD);P(x1,y,1,1,HC.redD);if(y%5===2)P(x0+2,y,Math.max(1,(x1-x0)*0.3),1,HC.redL);if(y%7===4)P(cx+4+sh,y,Math.max(1,(x1-x0)*0.25),1,HC.redD)}
 {const hemY=bot+1,half=17;for(let x=cx-half-1;x<=cx+half+1;x++){const d=[2,4,1,3,2,5,1,3][(x+Math.floor(t*6))%8];if(open&&!back&&Math.abs(x-cx)<10)continue;P(x+wv(bot,2.2),hemY,1,d,(x%3)?HC.red:HC.redD)}}
 // the baby's yellow blanket, cut and stitched on as a V from the shoulders to shoulder-blade height (front and back)
 const vTop=25,vBot=36;const Vband=(th,col,stitch)=>{for(let y=vTop;y<=vBot;y++){const k=(y-vTop)/(vBot-vTop),xl=cx-11+k*11+wv(y,2.2),xr=cx+11-k*11+wv(y,2.2);if(open&&!back&&y>27&&Math.abs(xl-cx)<3)continue;
   P(xl,y,th,1,col);P(xr-th+1,y,th,1,col);if(stitch&&y%2===0){P(xl-1,y,1,1,HC.stitch);P(xr+1,y,1,1,HC.stitch);P(xl+th,y,1,1,HC.stitch);P(xr-th,y,1,1,HC.stitch)}}};
 if(v===1){Vband(3,HC.yel,true);for(let y=vTop;y<=vBot;y+=3){const k=(y-vTop)/(vBot-vTop),xl=cx-11+k*11+wv(y,2.2);P(xl+1,y,1,1,HC.yelD)}}
 if(v===2){for(let y=vTop;y<=vBot;y++){const k=(y-vTop)/(vBot-vTop),xl=cx-11+k*11+wv(y,2.2),xr=cx+11-k*11+wv(y,2.2);if(open&&!back&&y>27&&Math.abs(xl-cx)<3)continue;P(xl,y,1,1,HC.yel);P(xl+3,y,1,1,HC.yel);P(xr,y,1,1,HC.yel);P(xr-3,y,1,1,HC.yel);if(y%2)P(xl+1.5,y,1,1,HC.stitch),P(xr-1.5,y,1,1,HC.stitch)}}
 if(v===3){Vband(4,HC.yel,false);for(let y=vTop;y<=vBot;y++){const k=(y-vTop)/(vBot-vTop),xl=cx-11+k*11+wv(y,2.2),xr=cx+11-k*11+wv(y,2.2);if(open&&!back&&y>27&&Math.abs(xl-cx)<3)continue;if(y%2===0){P(xl-1,y,1,2,HC.stitch);P(xr+1,y,1,2,HC.stitch)}if(y%3===0){P(xl+1,y,2,1,HC.yelD);P(xr-2,y,2,1,HC.yelD)}}}
 // gloved hands at his sides (closed: just showing at the cape's edge)
 if(!back&&!o.noHands){if(open){P(14,44,4,4,HC.glove);P(30,44,4,4,HC.glove);P(14,44,4,1,HC.gloveL);P(30,44,4,1,HC.gloveL)}else{P(8+wv(44,2.2),44,4,4,HC.glove);P(36+wv(44,2.2),44,4,4,HC.glove)}}
 // neck: son's blue blanket; face: daughter's orange blanket and the shadow under the hat
 if(!back){P(15,21,18,4,HC.blu);P(15,21,18,1,HC.bluL);for(let k=0;k<5;k++)P(19+k,25+k,10-k*2,1,HC.blu);P(16,17,16,5,HC.org);P(16,17,16,1,HC.orgL);for(let k=0;k<4;k++)P(19+k,22+k,10-k*2,1,HC.org);P(16,21,16,1,HC.orgD);P(17,12,14,5,o.noHat?'#b9784c':HC.shade);if(!o.noEyes){P(19,14,3,1,HC.eye);P(20,15,2,1,HC.eye);P(26,14,3,1,HC.eye);P(26,15,2,1,HC.eye)}}
 else{P(15,21,18,3,HC.blu);P(17,17,14,4,HC.org);P(18,16,4,1,HC.orgD);P(17,12,14,6,'#2a1a10')}
 // hat (or, with noHat, his hair: the donkey ending blows it away)
 if(o.noHat&&!back){P(17,8,14,4,'#3a2414');P(19,7,10,1,'#3a2414');P(16,10,1,4,'#3a2414');P(31,10,1,4,'#3a2414');P(20,8,4,1,'#5a3a1c');return}if(o.noHat){P(17,8,14,6,'#3a2414');return}
 P(17,3,14,8,HC.hat);P(18,2,12,1,HC.hat);P(19,1,4,1,HC.hat);P(25,1,4,1,HC.hat);P(23,2,2,1,HC.hatD);P(17,3,2,8,HC.hatL);P(29,3,2,8,HC.hatD);P(17,8,14,2,HC.band);P(19,8,1,1,HC.stud);P(23,8,1,1,HC.stud);P(27,8,1,1,HC.stud);
 P(6,10,36,2,HC.hat);P(4,9,3,1,HC.hat);P(41,9,3,1,HC.hat);P(3,8,2,1,HC.hat);P(43,8,2,1,HC.hat);P(6,12,36,1,HC.hatD);P(8,10,10,1,HC.hatL)}
/** Easing curves for the opening: smooth (i3ease), fast-then-slow (i3out), and overshoot-then-settle (i3back). */
const i3ease=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};
const i3out=f=>{f=Math.max(0,Math.min(1,f));return 1-Math.pow(1-f,3)};
const i3back=f=>{f=Math.max(0,Math.min(1,f));const c=1.7;return 1+(c+1)*Math.pow(f-1,3)+c*Math.pow(f-1,2)};
/** A small canvas the hero is drawn on at full pixel size before being scaled onto the screen; i3hero does that (with a shadow). */
const I3F=(()=>{const c=document.createElement('canvas');c.width=48;c.height=70;return c})();
function i3hero(g,o,x,footY,sc,shadow){const f=I3F.getContext('2d');f.clearRect(0,0,48,70);f.save();f.translate(0,2+(o.bob||0));hero2(f,o);f.restore();
 if(shadow!==false){g.fillStyle='rgba(60,30,10,0.28)';g.beginPath();g.ellipse(x,footY,17*sc,3.2*sc,0,0,7);g.fill()}
 g.imageSmoothingEnabled=false;g.drawImage(I3F,x-24*sc,footY-67*sc,48*sc,70*sc)}
/** Scenery for the opening: the sky, the sun's glow, hill ridges, mesas, the ground, the road to the horizon, scrub, cactus, dust, a tumbleweed. */
function i3sky(g,h){const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#4f8fca');s.addColorStop(0.65,'#9fcbe8');s.addColorStop(1,'#f0dcb0');g.fillStyle=s;g.fillRect(0,0,960,h+2)}
function i3sun(g,x,y){const r=g.createRadialGradient(x,y,6,x,y,130);r.addColorStop(0,'rgba(255,250,225,1)');r.addColorStop(0.12,'rgba(255,240,190,0.9)');r.addColorStop(0.4,'rgba(255,230,170,0.25)');r.addColorStop(1,'rgba(255,230,170,0)');g.fillStyle=r;g.fillRect(x-130,y-130,260,260)}
function i3ridge(g,pts,base,col){g.fillStyle=col;g.beginPath();g.moveTo(0,base);pts.forEach(([x,y])=>g.lineTo(x,y));g.lineTo(960,base);g.closePath();g.fill()}
function i3mesas(g,hz,par){par=par||0;
 i3ridge(g,[[0,hz-38],[70,hz-52],[150,hz-40],[230,hz-70],[300,hz-62],[380,hz-44],[470,hz-58],[560,hz-36],[640,hz-66],[720,hz-72],[800,hz-48],[880,hz-60],[960,hz-42]].map(([x,y])=>[x+par*0.3,y]),hz,'#b99a9a');
 i3ridge(g,[[0,hz-14],[60,hz-14],[80,hz-40],[170,hz-40],[190,hz-12],[420,hz-12],[440,hz-30],[500,hz-30],[516,hz-10],[700,hz-10],[724,hz-46],[840,hz-46],[862,hz-14],[960,hz-14]].map(([x,y])=>[x+par*0.7,y]),hz,'#b0785a');
 g.fillStyle='rgba(120,70,40,0.35)';[[80,hz-40,90],[440,hz-30,60],[724,hz-46,116]].forEach(([x,y,w])=>{g.fillRect(x+par*0.7,y+6,w,2);g.fillRect(x+par*0.7+8,y+14,w-16,2)})}
function i3ground(g,hz){const gr=g.createLinearGradient(0,hz,0,540);gr.addColorStop(0,'#e0bd86');gr.addColorStop(1,'#c99a5c');g.fillStyle=gr;g.fillRect(0,hz,960,540-hz)}
function i3road(g,vx,hz,wBot){g.fillStyle='#d4ab72';g.beginPath();g.moveTo(vx-3,hz);g.lineTo(vx+3,hz);g.lineTo(vx+wBot/2,540);g.lineTo(vx-wBot/2,540);g.closePath();g.fill();
 g.strokeStyle='rgba(140,95,50,0.35)';g.lineWidth=3;for(const k of[-0.22,0.22]){g.beginPath();g.moveTo(vx,hz);g.lineTo(vx+k*wBot,540);g.stroke()}
 g.fillStyle='rgba(150,105,60,0.25)';for(let i=0;i<60;i++){const z=1+i*0.9,y=hz+260/z*0+(540-hz)*(1/(1+i*0.18)),x=vx+((i*137)%200-100)/100*(y-hz)*1.1;g.fillRect(x,y,Math.max(1,(y-hz)*0.05),1)}}
function i3scrub(g,hz,seed){for(let i=0;i<26;i++){const a=(seed*31+i*97)%960,d=((i*53)%100)/100,y=hz+6+d*d*(540-hz-10),s=0.6+d*2.4;g.fillStyle=i%3?'#8a8a4a':'#a09a58';g.beginPath();g.ellipse(a,y,6*s,2.6*s,0,0,7);g.fill();g.fillStyle='#6e6e3a';g.fillRect(a-1,y-2*s,2,2*s)}}
function i3cactus(g,x,y,s){g.fillStyle='#4f7a3a';g.fillRect(x-3*s,y-26*s,6*s,26*s);g.fillRect(x-10*s,y-18*s,4*s,9*s);g.fillRect(x-10*s,y-12*s,8*s,3*s);g.fillRect(x+6*s,y-22*s,4*s,10*s);g.fillRect(x+2*s,y-14*s,8*s,3*s);g.fillStyle='#3e6430';g.fillRect(x+1*s,y-26*s,2*s,26*s)}
function i3dust(g,P,dt){for(let i=P.length-1;i>=0;i--){const p=P[i];p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.gr*dt;if(p.l>p.L){P.splice(i,1);continue}g.fillStyle=`rgba(${p.c||'205,170,120'},${(1-p.l/p.L)*p.a})`;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()}}
function i3tumble(g,x,y,s,rot){g.save();g.translate(x,y);g.rotate(rot);g.strokeStyle='#8a6a3a';g.lineWidth=Math.max(1,s*0.7);for(let k=0;k<9;k++){g.beginPath();g.arc(Math.cos(k*2.3)*s*2,Math.sin(k*1.7)*s*2,s*(5+k%3),k,k+3.5);g.stroke()}g.restore()}
/** A wanted poster flapping in the wind (its corners lift by different amounts, so it looks like real paper). */
function i3poster(g,x,y,w,h,rot,seed,t,flut){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle='rgba(40,20,5,0.25)';g.fillRect(-w/2+3,-h/2+4,w,h);
 const pap=['#efe2bc','#e9d8a8','#f2e6c4','#e2cf9c'][seed%4];g.fillStyle=pap;g.fillRect(-w/2,-h/2,w,h);g.strokeStyle='rgba(120,80,30,0.35)';g.lineWidth=1;g.strokeRect(-w/2+3,-h/2+3,w-6,h-6);
 g.fillStyle='#3a2414';g.font=`${Math.round(w*0.19)}px ${RYE}`;g.textAlign='center';g.textBaseline='middle';g.fillText('WANTED',0,-h*0.36);
 g.fillStyle='#d8c494';g.fillRect(-w*0.3,-h*0.25,w*0.6,h*0.36);g.fillStyle='#5a4030';const hs=w*0.13;g.beginPath();g.arc(0,-h*0.1,hs,0,7);g.fill();g.fillRect(-w*0.22,-h*0.02+hs*0.2,w*0.44,h*0.09);g.fillStyle='#3a2414';g.fillRect(-w*0.24,-h*0.13-hs,w*0.48,hs*0.5);g.fillRect(-hs*0.7,-h*0.13-hs*1.6,hs*1.4,hs*0.8);
 g.font=`${Math.round(w*0.11)}px Georgia, serif`;g.fillStyle='#5a3a22';g.fillText(['DEAD OR ALIVE','REWARD','FOR ROBBERY','HORSE THIEF'][seed%4],0,h*0.2);
 g.fillStyle='#8a1f18';g.font=`bold ${Math.round(w*0.17)}px Georgia, serif`;g.fillText('$'+[50,100,250,500,75,1000,300,150][seed%8],0,h*0.37);
 g.fillStyle='#7a7a80';g.beginPath();g.arc(0,-h/2+5,2.2,0,7);g.fill();
 if(flut){const f=(Math.sin(t*5+seed)*0.5+0.5)*flut;g.fillStyle='rgba(0,0,0,0.12)';g.beginPath();g.moveTo(w/2,h/2);g.lineTo(w/2-14*f-2,h/2);g.lineTo(w/2,h/2-14*f-2);g.fill();g.fillStyle='#fff6dc';g.beginPath();g.moveTo(w/2-14*f-2,h/2);g.lineTo(w/2,h/2-14*f-2);g.lineTo(w/2-12*f-3,h/2-12*f-3);g.closePath();g.fill()}
 g.restore()}
/** The DRY GULCH sign's wood-grain lines, made once from a fixed seed (so the grain never changes). i3sign draws the sign. */
const I3SIGN=(()=>{const L=[];let s=1;const R=()=>{s=(s*9301+49297)%233280;return s/233280};
 // posts: covered top to bottom
 for(const px of[0,1])for(let j=0;j<8;j++)L.push({post:px,y:j,dx:(R()-0.5)*8,rot:(R()-0.5)*0.18,w:58+R()*10,h:72+R()*10,seed:L.length});
 // board: posters around the name, over its edges, between the words
 [[-200,-6],[-168,30],[208,-4],[176,32],[-14,26],[2,-40],[-110,-44],[120,-44],[-60,44],[70,44],[-206,40],[214,42]].forEach(([bx,by])=>L.push({bx,by,rot:(R()-0.5)*0.2,w:52+R()*10,h:64+R()*8,seed:L.length}));return L})();
function i3sign__core(g,cx,baseY,sc,t,front){g.save();g.translate(cx,baseY);g.scale(sc,sc);
 const post=(x)=>{g.fillStyle='#5a3418';g.fillRect(x-14,-300,28,300);g.fillStyle='#6e4420';g.fillRect(x-14,-300,8,300);g.fillStyle='#4a2a12';for(let y=-290;y<0;y+=22)g.fillRect(x-6,y,2,12)};
 post(-230);post(230);
 g.fillStyle='#6e4420';g.fillRect(-262,-318,524,92);g.fillStyle='#8a5a2b';g.fillRect(-262,-318,524,10);g.fillStyle='#4a2c14';g.fillRect(-262,-236,524,10);g.fillStyle='rgba(60,30,10,0.4)';for(let y=-300;y<-236;y+=16)g.fillRect(-258,y,516,2);
 g.fillStyle='#3a2414';g.fillRect(-150,-226,4,40);g.fillRect(146,-226,4,40);
 if(front){g.font=`50px ${RYE}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#2b1d14';g.strokeText('DRY GULCH',0,-270);g.fillStyle='#f0dfb4';g.fillText('DRY GULCH',0,-270);
  g.fillStyle='rgba(110,68,32,0.5)';for(let k=0;k<14;k++)g.fillRect(-150+k*23,-292+(k*7)%40,4,3);
  for(const p of I3SIGN){if(p.post!=null)i3poster(g,(p.post?230:-230)+p.dx,-262+p.y*36+60,p.w*0.7,p.h*0.7,p.rot,p.seed,t,0.6)}
  for(const p of I3SIGN){if(p.bx!=null)i3poster(g,p.bx,-272+p.by,p.w*0.66,p.h*0.66,p.rot,p.seed,t,p.by>20?1:0.4)}}
 g.restore()}
/** The town's buildings in a row on the horizon (moving slightly with parallax). */
function i3town(g,hz,sc,par){const L=[['saloon',-330],['bank',-170],['jail',10],['church',150],['tower',300]];for(const[k,x]of L){const s=SP.bld[k];if(!s)continue;const w=BLD[k].w*sc,h=BLD[k].h*sc;g.imageSmoothingEnabled=false;g.drawImage(s,480+x*sc/1.6-w/2+(par||0),hz-h+4,w,h)}
 g.fillStyle='rgba(240,220,180,0.35)';g.fillRect(0,hz-140,960,140)}
/** The squint: eyes snap narrower, overshoot a little, settle. i5eyes draws the narrowed eyes; i5hero draws the hero with them. */
function i5snap(u){if(u<=0)return 0;if(u<0.14){const f=u/0.14;return f*f*1.08}if(u<0.24)return 1.08-0.08*((u-0.14)/0.1);return 1}
function i5eyes(g,x,footY,sc,bob,nar){const X=c=>x-24*sc+c*sc,Y=r=>footY-67*sc+(r+2+bob)*sc;nar=Math.max(0,nar);
 g.fillStyle=HC.eye;for(const[x0,inner]of[[19,1],[26,-1]]){if(nar<0.02){g.fillRect(X(x0),Y(14),3*sc,sc);g.fillRect(X(x0+(inner>0?1:0)),Y(15),2*sc,sc);continue}
  const h=Math.max(0.32,2*(1-Math.min(1,nar)))*sc,sl=Math.min(1,nar)*0.55*sc,top=Y(14)+(2*sc-h)*0.55,xa=X(x0)-(inner<0?0.3*sc*nar:0),xb=X(x0+3)+(inner>0?0.3*sc*nar:0);
  const yOut=inner>0?top:top+sl,yIn=inner>0?top+sl:top;g.beginPath();g.moveTo(xa,inner>0?yOut:yIn);g.lineTo(xb,inner>0?yIn:yOut);g.lineTo(xb,(inner>0?yIn:yOut)+h);g.lineTo(xa,(inner>0?yOut:yIn)+h);g.closePath();g.fill()}}
function i5hero(g,o,x,footY,sc,nar){const bob=o.bob||0;i3hero(g,Object.assign({noEyes:!o.back},o),x,footY,sc);if(!o.back)i5eyes(g,x,footY,sc,bob,nar||0)}
/** Dust drifting across the screen (a back and a front layer). */
function i5dust(g,t,layer){const F=layer==='front',n=F?4:6;for(let k=0;k<n;k++){const sp=F?150+k*30:50+k*12,span=1500,x=((k*397+t*sp)%span)-270,y=F?430+((k*53)%90):232+((k*37)%40),r=F?120+(k%3)*40:60+(k%3)*24,a=F?0.16:0.2;
 for(let j=0;j<4;j++){const cx=x+j*r*0.55,cy=y+Math.sin(t*0.8+k+j)*6-j*4,rr2=r*(0.7+0.2*((j+k)%3));const gr=g.createRadialGradient(cx,cy,0,cx,cy,rr2);gr.addColorStop(0,`rgba(226,196,150,${a})`);gr.addColorStop(1,'rgba(226,196,150,0)');g.fillStyle=gr;g.fillRect(cx-rr2,cy-rr2,rr2*2,rr2*2)}}}
/** A cow skull sprite (made once) and drawing it; i5wagon = a wagon in the scenery. */
const I5SK=(()=>{const c=document.createElement('canvas');c.width=40;c.height=18;const x=c.getContext('2d'),R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};const B='#efe6d2',S='#c9bda4',D='#5a4a3a';
 // ribs and spine
 R(16,12,18,1,S);for(let i=0;i<6;i++){R(17+i*3,6,1,6,B);R(17+i*3,5,2,1,B)}R(16,5,19,1,S);R(34,9,4,1,B);R(37,10,2,1,S);
 R(22,15,6,1,B);R(29,14,1,3,S);R(12,16,5,1,B);
 // skull with horns, eye sockets and the long snout
 R(2,5,10,5,B);R(4,10,6,5,B);R(5,15,4,2,B);R(4,6,2,2,D);R(8,6,2,2,D);R(5,15,1,1,D);R(8,15,1,1,D);R(2,9,1,1,S);R(11,9,1,1,S);
 R(0,3,3,2,B);R(0,1,1,2,S);R(11,3,3,2,B);R(13,1,1,2,S);return c})();
function i5skull(g,x,y,s){g.fillStyle='rgba(60,30,10,0.22)';g.beginPath();g.ellipse(x+20*s,y,22*s,3*s,0,0,7);g.fill();g.imageSmoothingEnabled=false;g.drawImage(I5SK,x,y-18*s,40*s,18*s)}
function i5wagon(g,x,y,s){const t=performance.now()/1000;g.save();g.translate(x,y);g.imageSmoothingEnabled=false;const R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a*s,b*s,w*s,h*s)};
 g.fillStyle='rgba(60,30,10,0.22)';g.beginPath();g.ellipse(26*s,0,34*s,4*s,0,0,7);g.fill();
 g.save();g.rotate(-0.12);R(0,-14,52,8,'#7a4a24');R(0,-14,52,1,'#9a6234');for(let i=1;i<6;i++)R(i*9,-14,1,8,'#5a341c');R(0,-7,52,1,'#4a2c14');
 // hoops (three left), one with canvas still on it
 for(const hx of[6,22,40]){g.strokeStyle='#6a4428';g.lineWidth=1.6*s;g.beginPath();g.arc((hx+4)*s,-14*s,10*s,Math.PI,0);g.stroke()}
 g.fillStyle='rgba(236,226,200,0.95)';g.beginPath();g.moveTo(-2*s,-14*s);g.quadraticCurveTo(4*s,-30*s,14*s,-26*s);g.lineTo(18+Math.sin(t*3)*2,-16*s);g.lineTo(10*s,-18*s+Math.sin(t*4)*s);g.lineTo(4*s,-14*s);g.closePath();g.fill();
 g.fillStyle='rgba(236,226,200,0.85)';g.beginPath();g.moveTo(26*s,-23*s);g.lineTo((34+Math.sin(t*5)*2)*s,(-18+Math.cos(t*4))*s);g.lineTo(28*s,-16*s);g.closePath();g.fill();
 g.restore();
 // one wheel on, one fallen flat, a broken spoke
 g.strokeStyle='#4a2c14';g.lineWidth=1.6*s;g.beginPath();g.arc(8*s,-4*s,6*s,0,7);g.stroke();for(let i=0;i<6;i++){const a=i/6*Math.PI*2;g.beginPath();g.moveTo(8*s,-4*s);g.lineTo(8*s+Math.cos(a)*6*s,-4*s+Math.sin(a)*6*s);g.stroke()}
 g.beginPath();g.ellipse(58*s,0,7*s,2*s,0,0,7);g.stroke();R(48,-2,7,1,'#6a4428');R(-8,-3,12,1.4,'#6a4428');g.restore()}
/** Later versions of the eyes and the hero (v6). */
const SS6=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};
function i6eyes(g,x,footY,sc,bob,nar){const X=c=>x-24*sc+c*sc,Y=r=>footY-67*sc+(r+2+bob)*sc;nar=Math.max(0,Math.min(1.08,nar));g.fillStyle=HC.eye;
 for(const[x0,innerRight]of[[19,true],[26,false]]){if(nar<0.02){g.fillRect(X(x0),Y(14),3*sc,sc);g.fillRect(X(x0+(innerRight?1:0)),Y(15),2*sc,sc);continue}
  const n=Math.min(1,nar),yb=Y(16)-n*0.3*sc,ho=(2-1.25*n)*sc*(nar>1?0.92:1),hi=(2-1.82*n)*sc,xo=innerRight?X(x0)-0.2*sc*n:X(x0+3)+0.2*sc*n,xi=innerRight?X(x0+3)+0.35*sc*n:X(x0)-0.35*sc*n;
  g.beginPath();g.moveTo(xo,yb-ho);g.lineTo(xi,yb-hi);g.lineTo(xi,yb);g.lineTo(xo,yb);g.closePath();g.fill()}}
function i6hero(g,o,x,footY,sc,nar){const bob=o.bob||0,f=I3F.getContext('2d');f.clearRect(0,0,48,70);f.save();f.translate(0,2+bob);hero2(f,Object.assign({noEyes:!o.back},o));if(o.back&&o.gd)i6guns(f,o.gd);f.restore();
 g.fillStyle='rgba(60,30,10,0.28)';g.beginPath();g.ellipse(x,footY,17*sc,3.2*sc,0,0,7);g.fill();g.imageSmoothingEnabled=false;g.drawImage(I3F,x-24*sc,footY-67*sc,48*sc,70*sc);if(!o.back)i6eyes(g,x,footY,sc,bob,nar||0)}
/** The desert wind: a looping noise sound (I6A holds it) whose volume gusts up and down. */
const I6A={src:null,gain:null,filt:null};
function i6windStart(){if(I6A.src||typeof AC==='undefined')return;audio();if(!AC)return;const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+0.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}
 const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=0.6;const gn=AC.createGain();gn.gain.value=0;s.connect(f);f.connect(gn);gn.connect(busOut('sfx'));s.start();I6A.src=s;I6A.gain=gn;I6A.filt=f}
function i6wind(t,on,level){if(!on){if(I6A.gain)I6A.gain.gain.setTargetAtTime(0,AC.currentTime,0.2);return}i6windStart();if(!I6A.gain)return;const gust=0.65+0.3*Math.sin(t*0.7)+0.15*Math.sin(t*2.3+1);I6A.gain.gain.setTargetAtTime(level*gust,AC.currentTime,0.15);I6A.filt.frequency.setTargetAtTime(330+260*(0.5+0.5*Math.sin(t*0.45)),AC.currentTime,0.3)}
/** The revolver sprite for the draw (made once). i7guns: he draws both guns, twirls them twice, and holds them up. */
const I7REV=(()=>{const c=document.createElement('canvas');c.width=26;c.height=12;const x=c.getContext('2d'),R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 R(12,3,13,2,'#9aa2aa');R(12,3,13,1,'#c9ced4');R(24,2,1,1,'#5a5f66');R(12,5,9,1,'#5a5f66');
 R(8,2,5,5,'#7a828c');R(8,2,5,1,'#a8b0b8');R(9,3,1,3,'#5a5f66');R(11,3,1,3,'#5a5f66');
 R(5,3,4,4,'#5a5f66');R(5,3,4,1,'#7a828c');R(4,1,2,2,'#3a3a40');R(5,2,1,1,'#3a3a40');
 R(9,7,4,1,'#5a5f66');R(9,9,4,1,'#5a5f66');R(12,7,1,3,'#5a5f66');R(10,7,1,2,'#3a3a40');
 R(3,6,4,2,'#6e4420');R(2,7,4,2,'#6e4420');R(1,8,4,3,'#6e4420');R(3,6,1,4,'#8a5a2b');R(1,10,4,1,'#4a2c14');return c})();
const SSX=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};
function i7guns(g,x,footY,sc,u){const gd=SSX((u-3.7)/0.5);if(gd<=0)return;const X=c=>x-24*sc+c*sc,Y=r=>footY-67*sc+(r+2)*sc,k=sc*0.78,spin=SSX((u-4.4)/1.0)*Math.PI*4,sway=u>5.4?Math.sin((u-5.4)*2.2)*0.04:0;
 for(const d of[-1,1]){const sx=X(24+d*11),sy=Y(29),hx=X(24+d*(9+15*gd)),hy=Y(46-2*gd);
  g.strokeStyle=HC.sl;g.lineCap='round';g.lineWidth=3.4*sc;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(X(24+d*(13+8*gd)),Y(40),hx,hy);g.stroke();g.lineWidth=2.6*sc;g.strokeStyle='#1d2b48';g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+(hx-sx)*0.25,sy+(hy-sy)*0.25);g.stroke();
  const base=Math.PI/2-0.55,ang=(Math.PI/2)*(1-gd)+base*gd+spin+sway;g.save();g.translate(hx,hy);g.scale(d,1);g.rotate(ang);g.imageSmoothingEnabled=false;g.drawImage(I7REV,-11*k,-7*k,26*k,12*k);
  g.fillStyle=HC.glove;g.fillRect(-6*k,-1.5*k,5.5*k,5*k);g.fillStyle=HC.gloveL;g.fillRect(-6*k,-1.5*k,5.5*k,1.2*k);g.fillStyle=HC.glove;g.fillRect(-0.5*k,0.5*k,2.4*k,1.6*k);g.restore()}}
/** Opening sounds: boot steps (with spur jingles), a hawk's cry, a whoosh, and the gun clicks. */
function i7crunch(spur){noise(0.07,1900,0.05);tone(90,0.06,'sine',0.06,60);if(spur)setTimeout(()=>{tone(2700,0.09,'triangle',0.018);tone(3500,0.07,'triangle',0.012)},40)}
function i7hawk(){audio();if(!AC)return;const t0=AC.currentTime+0.02,o=AC.createOscillator(),bp=AC.createBiquadFilter(),gn=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(2300,t0);o.frequency.exponentialRampToValueAtTime(2900,t0+0.12);o.frequency.exponentialRampToValueAtTime(1500,t0+0.95);bp.type='bandpass';bp.frequency.value=2400;bp.Q.value=3;gn.gain.setValueAtTime(0.0001,t0);gn.gain.exponentialRampToValueAtTime(0.05,t0+0.06);gn.gain.exponentialRampToValueAtTime(0.0001,t0+1.0);o.connect(bp);bp.connect(gn);gn.connect(busOut('sfx'));o.start(t0);o.stop(t0+1.05)}
function i7whoosh(){audio();if(!AC)return;const t0=AC.currentTime,n=AC.sampleRate*0.25,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource(),bp=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=b;bp.type='bandpass';bp.Q.value=2;bp.frequency.setValueAtTime(500,t0);bp.frequency.exponentialRampToValueAtTime(2200,t0+0.2);gn.gain.setValueAtTime(0.0001,t0);gn.gain.exponentialRampToValueAtTime(0.09,t0+0.08);gn.gain.exponentialRampToValueAtTime(0.0001,t0+0.24);s.connect(bp);bp.connect(gn);gn.connect(busOut('sfx'));s.start(t0)}
function i7click(){tone(3200,0.02,'square',0.04);setTimeout(()=>tone(1800,0.03,'square',0.035),45)}
/** The opening lasts 26.8 s. i8tick = a quick run of ticks (the guns spinning). */
const I8={T:26.8};
function i8tick(n,dur){for(let i=0;i<n;i++)setTimeout(()=>{tone(2600+Math.random()*500,0.012,'square',0.03);noise(0.01,4000,0.025)},i*dur*1000/n)}
/** Plays each sound once at its moment (p = last frame's time, t = now: a sound plays when its time falls between them). */
function i8sounds(p,t){const X=T=>p<T&&t>=T,cnt=(f)=>Math.floor(f(t))!==Math.floor(f(Math.max(0,p)))&&p>=0;
 if(X(1.1)||X(3.9))i7hawk();
 if(t<5.6&&cnt(q=>7.19*q/Math.PI))i7crunch(true);
 if(t>1.4&&t<5.6&&cnt(q=>Math.max(0,(q-1.4)/4.2)*14/Math.PI))noise(0.06,600,0.05);
 if(t>9.8&&t<13.9&&cnt(q=>Math.max(0,q-9.8)*6.2/Math.PI))i7crunch(true);
 if(t>13.9&&t<17.6){const ph=q=>{const u=Math.max(0,q-13.9),D=Math.min(1,u/3.6),e=1-Math.pow(1-D,2.2);return e*6};if(cnt(ph))i7crunch(true)}
 for(let k=0;k<4;k++)if(X(14.8+k*1.6))noise(0.3,900,0.05);
 if(X(17.62)){noise(0.25,1200,0.07);setTimeout(i7click,330)}
 if(X(18.32)){i7whoosh();i8tick(12,0.5)}if(X(18.8)){i7whoosh();i8tick(12,0.5)}if(X(19.3))i7click()}
/**
 * The opening film, as five shots with a quick dip to black at each cut: he walks in out of the haze; the lines;
 * walking toward us with the angry squint; under the DRY GULCH sign he draws, twirls twice and holds; then the menu.
 * Returns a function that draws the film at time t.
 */
function introScene8(){const S={dust:[],step:-1,last:-1,homeBg:null,tcan:null};
 // shots: [start,end]; a quick dip to black at every cut
 const SH=[[0,5.6],[5.6,9.8],[9.8,13.9],[13.9,24.4],[24.8,I8.T]],FD=0.32;
 return(g,t,dt)=>{t=t%I8.T;if(t<S.last){S.dust.length=0;S.step=-1}S.last=t;g.save();g.fillStyle='#000';g.fillRect(0,0,960,540);g.imageSmoothingEnabled=false;
  const shot=SH.findIndex(([a,b])=>t>=a&&t<b);
  const stepDust=(ph,x,fy,sc)=>{const n=Math.floor(ph/Math.PI);if(n!==S.step){S.step=n;for(let k=0;k<3;k++)S.dust.push({x:x+(n%2?6:-6)*sc+(Math.random()-0.5)*8*sc,y:fy-2,vx:(Math.random()-0.5)*14*sc,vy:-6*sc,r:2*sc,gr:5*sc,l:0,L:0.9,a:0.5})}};
  // 1. the road in: out of the heat haze toward us
  if(shot===0){const hz=262,push=1+t*0.006;g.save();g.translate(480,300);g.scale(push,push);g.translate(-480,-300);
    i3sky(g,hz);i3sun(g,690,120);i3mesas(g,hz,0);i5dust(g,t,'back');i3ground(g,hz);i3road(g,480,hz,760);i3scrub(g,hz,3);i3cactus(g,420,300,1.1);i3cactus(g,96,392,3.0);i5skull(g,206,418,3.2);i5wagon(g,742,380,3.4);i3cactus(g,900,430,3.8);
    const hk=t*0.7;g.strokeStyle='#3a2a22';g.lineWidth=2;const hx=300+Math.cos(hk)*70,hy=90+Math.sin(hk)*22,fl=Math.sin(t*9)*3;g.beginPath();g.moveTo(hx-9,hy-fl);g.lineTo(hx,hy);g.lineTo(hx+9,hy-fl);g.stroke();
    const z=40-6.2*t,fy=hz+1150/z,sc=27/z,ph=(40-z)*1.16;stepDust(ph,480,fy,sc);i3dust(g,S.dust,dt);
    i5hero(g,{v:1,t,walk:ph,windK:1.3,noHands:true,bob:-Math.round(Math.abs(Math.sin(ph)))},480,fy,sc,0);
    if(t>1.4){const u=(t-1.4)/4.2,tx=-80+u*1120,ty=420-Math.abs(Math.sin(u*14))*24;i3tumble(g,tx,ty,3,u*26)}i5dust(g,t,'front');g.restore();
    const cv=g.canvas,m=g.getTransform();g.save();g.setTransform(1,0,0,1,0,0);for(let y=hz-30;y<hz+22;y+=2){const o=Math.sin(y*0.9+t*7)*1.6*(1-Math.abs(y-hz)/32),yy=y*m.d+m.f;g.drawImage(cv,0,yy,cv.width,2*m.d,o*m.a,yy,cv.width,2*m.d)}g.restore()}
  // 2. the lines, typed on black
  if(shot===1){g.textBaseline='middle';g.font=`34px ${RYE}`;const line=(s,t0,y)=>{let w=g.measureText(s).width,x=480-w/2;g.textAlign='left';const n=Math.max(0,Math.min(s.length,Math.floor((t-t0)/0.055)));g.fillStyle='#f6e7c8';g.fillText(s.slice(0,n),x,y)};
    line("This world's got its flaws...",6.0,232);line('The worst one?',7.9,296)}
  // 3. his front: still walking toward us, and the eyes narrow
  if(shot===2){const u=t-9.8,push=1+u*0.03;g.save();g.translate(480,300);g.scale(push,push);g.translate(-480,-300);
    i3sky(g,330);i3sun(g,760,150);i3mesas(g,330,0);i5dust(g,t,'back');i3ground(g,330);i3road(g,480,330,800);i3scrub(g,330,11);
    if(Math.random()<dt*14)S.dust.push({x:-10,y:380+Math.random()*150,vx:260+Math.random()*120,vy:-10,r:3+Math.random()*4,gr:6,l:0,L:2.4,a:0.35});
    const fy=600+u*14,sc=6.4+u*0.32,ph=u*6.2;stepDust(ph,480,fy,sc);i3dust(g,S.dust,dt);
    i6hero(g,{v:1,t,walk:ph,windK:1.5,noHands:true,bob:-Math.round(Math.abs(Math.sin(ph)))},480,fy,sc,i5snap(u-1.9));i5dust(g,t,'front');g.restore()}
  // 4. behind him: he walks up to the sign, passes under it, and stops; the title lands at the top
  if(shot===3){const u=t-13.9,push=1+u*0.01,hz=300;g.save();g.translate(480,330);g.scale(push,push);g.translate(-480,-330);
    i3sky(g,hz);i3sun(g,240,110);i3mesas(g,hz,0);i5dust(g,t,'back');i3ground(g,hz);i3road(g,480,hz,900);i3town(g,hz+2,1.25,0);i3scrub(g,hz,7);
    // walk distance eases to a stop; the step cycle follows the distance, so the feet stop when he does
    const D=Math.min(1,u/3.6),e=1-Math.pow(1-D,2.2),fy=560-80*e,sc=4.6-1.25*e,ph=e*Math.PI*6;
    i3sign(g,480,436,0.9,t,true);i7guns(g,480,fy,sc,u);i6hero(g,{v:1,t,back:true,walk:ph,windK:1.4,bob:u<3.6?-Math.round(Math.abs(Math.sin(ph))):0},480,fy,sc,0);i5dust(g,t,'front');
    for(let k=0;k<4;k++){const st=14.8+k*1.6,v=(t-st)/2.4;if(v>0&&v<1){g.save();i3poster(g,-60+v*1100,150+k*80+Math.sin(v*9)*30,40,50,v*8+k,k+3,t,0);g.restore()}}
    g.restore();
    if(t>17.7){if(!S.tcan){S.tcan=document.createElement('canvas');S.tcan.width=960;S.tcan.height=120}const tc=S.tcan.getContext('2d');tc.clearRect(0,0,960,120);tc.font=`58px ${RYE}`;tc.textAlign='center';tc.textBaseline='middle';tc.lineJoin='round';tc.lineWidth=12;tc.strokeStyle='#2b1d14';tc.strokeText('TOO MANY OUTLAWS',480,62);tc.fillStyle='#f2c94c';tc.fillText('TOO MANY OUTLAWS',480,62);
     const sx=((t-18.2)/1.1)*1300-200;if(sx>-200&&sx<1100){tc.globalCompositeOperation='source-atop';const sg=tc.createLinearGradient(sx-60,0,sx+60,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(0.5,'rgba(255,255,240,0.85)');sg.addColorStop(1,'rgba(255,255,255,0)');tc.fillStyle=sg;tc.fillRect(0,0,960,120);tc.globalCompositeOperation='source-over'}
     const k=i3back((t-17.7)/0.6),s=1.35-0.35*k;g.save();g.translate(480,62);g.scale(s,s);g.imageSmoothingEnabled=true;g.drawImage(S.tcan,-480,-62);g.restore()}}
  // 5. straight to the main menu
  if(shot===4){if(!S.homeBg)S.homeBg=renderBg(STAGES[0]);g.drawImage(S.homeBg,0,0);g.fillStyle='rgba(0,0,0,0.25)';g.fillRect(0,0,960,540);g.font=`52px ${RYE}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=10;g.strokeStyle='#2b1d14';g.strokeText('TOO MANY OUTLAWS',480,110);g.fillStyle='#f2c94c';g.fillText('TOO MANY OUTLAWS',480,110);g.font='18px system-ui';g.fillStyle='#fff8ec';g.fillText('(main menu)',480,160)}
  // one black screen over everything: a quick fade out at the end of each shot and in at the start of the next
  if(shot>=0&&shot!==1){const[a,b]=SH[shot];const k=Math.max(0,1-(t-a)/FD,1-(b-t)/FD);if(k>0){g.fillStyle=`rgba(0,0,0,${Math.min(1,k)})`;g.fillRect(0,0,960,540)}}
  g.restore();
  {const on=!muted&&!!AC&&MODE==='intro';i6wind(t,on,shot===1?0.06:shot===4?0:0.2);const p=S.lastSndT==null||S.lastSndT>t?-1:S.lastSndT;if(on)i8sounds(p,t);S.lastSndT=t}
}}
/** The opening's state: playing, time, the film, the skip prompt, and the menu fade-in after. */
const INTRO={on:false,t:0,last:0,S:null,skip:0,fadeMenu:0};
/** Starts sound (browsers only allow it after a tap or click). */
function introUnlock(){try{audio();if(AC&&AC.state!=='running')AC.resume()}catch(e){}}
/** Starts the opening. If sound isn't allowed yet (no tap so far), it first waits for a tap ("gate") so it can play with sound. */
function introStart__core(){INTRO.on=true;INTRO.t=0;INTRO.skip=0;INTRO.gate=!(typeof AC!=='undefined'&&AC&&AC.state==='running');INTRO.S=introScene8();INTRO.last=performance.now();MODE='intro';try{musicStop(0)}catch(e){}introBars(true)}
/** Black page edges during the opening (so it looks like a film on any screen shape). */
function introBars(on){try{document.documentElement.style.background=document.body.style.background=on?'#000':''}catch(e){}}
/** Ends the opening: the wind fades, the menu fades in. */
function introEnd__core(){INTRO.on=false;introBars(false);if(I6A.gain)try{I6A.gain.gain.setTargetAtTime(0,AC.currentTime,0.1)}catch(e){}MODE='menu';INTRO.fadeMenu=0.45}
/** A press during the opening: the first starts it (if waiting for sound); otherwise the first shows "Tap again to skip" (3 s) and a second skips. */
function introInput(){if(MODE!=='intro')return false;introUnlock();if(INTRO.gate){INTRO.gate=false;INTRO.t=0;INTRO.last=performance.now();INTRO.S=introScene8();return true}if(INTRO.skip>0){introEnd();SFX.click();return true}INTRO.skip=3.0;return true}
// While the opening plays it takes over drawing, clicks and keys, and the game itself doesn't update.
PIPES.render.around('062_the-opening-intro-v8-approved-dec-14#108',6208,function(_r){if(MODE==='intro'){const g=ctx,now=performance.now(),dt=Math.min(0.05,(now-INTRO.last)/1000);INTRO.last=now;INTRO.t+=dt;if(INTRO.skip>0)INTRO.skip=Math.max(0,INTRO.skip-dt);
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,g.canvas.width,g.canvas.height);g.setTransform(K,0,0,K,0,0);g.imageSmoothingEnabled=false;
  if(INTRO.gate){INTRO.t=0;const a=0.55+0.45*Math.sin(now/380);g.save();g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';g.font=`30px ${RYE}`;g.fillStyle='#f6e7c8';g.fillText(T(TOUCH?'Tap to begin':'Click or press any key to begin'),W/2,H/2);g.restore();return}
  if(INTRO.t>=24.4){introEnd();return _r()}g.save();INTRO.S(g,INTRO.t,dt);g.restore();
  if(INTRO.skip>0){const a=Math.min(1,INTRO.skip*2);g.save();g.globalAlpha=a;outlined(g,T(TOUCH?'Tap again to skip':'Click or press again to skip'),W-24,H-24,16,'#fff8ec','right');g.restore()}return}
 _r();if(INTRO.fadeMenu>0){const n=performance.now(),dt=Math.min(0.05,(n-(INTRO.fl||n))/1000);INTRO.fl=n;INTRO.fadeMenu=Math.max(0,INTRO.fadeMenu-dt);ctx.fillStyle=`rgba(0,0,0,${INTRO.fadeMenu/0.45})`;ctx.fillRect(0,0,W,H)}});
PIPES.onLeft.around('062_the-opening-intro-v8-approved-dec-14#109',6209,function(_l){if(introInput())return;return _l()});
PIPES.onKey.around('062_the-opening-intro-v8-approved-dec-14#110',6210,function(_k,code){if(MODE==='intro'){introInput();return}return _k(code)});
PIPES.update.around('062_the-opening-intro-v8-approved-dec-14#111',6211,function(_u,rdt){if(MODE==='intro')return;return _u(rdt)});
// while it plays, every press, click or tap goes to the skip logic first (nothing underneath reacts)
for(const ty of['touchend','mouseup','pointerup'])document.addEventListener(ty,()=>{if(MODE==='intro')introUnlock()},{capture:true});
// Press handling for the opening (ignoring held-down key repeats and Tab).
for(const ty of['mousedown','touchstart','keydown'])document.addEventListener(ty,e=>{if(MODE!=='intro')return;if(ty==='keydown'&&(e.repeat||e.key==='Tab'))return;e.stopPropagation();if(ty!=='keydown')e.preventDefault();introInput()},{capture:true,passive:false});
// play it when the game starts (not in tests or the Hub's prototype copy)
if(!window.__TESTMODE&&!/[?&]demo=/.test(location.search)&&!/[?&]nointro/.test(location.search)&&introShouldPlay())introStart();
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{introStart,introEnd,introInput,INTRO,getMODE:()=>MODE});

/* ===== Dec 14 bow fixes =====
   1. Aim: the bow follows the cursor all the way to the right edge (angle measured from a point just past the bow, so it never runs out of tilt).
   2. Quick shots: a press while the next arrow is still being nocked is remembered. Still holding: it starts drawing the moment it's ready. Already let go: it fires a quick ×1 arrow then.
   3. Missed arrows that stick are drawn at the right depth: in a wall behind everything in front of it, in a barrel or crate at that object's depth, in the ground at the spot's depth, and far-off landings at their depth. */
const BOWIN={down:false};
// Track whether the mouse button / a finger is down (for the bow's "still holding" check).
cv.addEventListener('mousedown',e=>{if(e.button===0)BOWIN.down=true},true);
addEventListener('mouseup',e=>{if(e.button===0)BOWIN.down=false},true);
cv.addEventListener('touchstart',()=>{BOWIN.down=true},{capture:true,passive:true});
addEventListener('touchend',e=>{if(!e.touches||!e.touches.length)BOWIN.down=false},true);
addEventListener('touchcancel',()=>{BOWIN.down=false},true);

// 1. aim from a point a little right of and below the nock
bowAim=function(b){const cv0=fOn('coverView')?SS01(G.coverT||0):0,sc=3+(fV('cvScale')-3)*cv0,ax0=534,ay0=288,ax=ax0+(480-118*sc-ax0)*cv0,ay=ay0+(330-62*sc-ay0)*cv0,m=FPG.getTransform();
 const nbx=110,nby=82,nsx=ax+(nbx+m.e)*sc,nsy=ay+(nby+m.f)*sc,ox=Math.max(nsx+146,W+50),oy=nsy+66;
 let a=Math.atan2(my-oy,mx-ox)-Math.PI;while(a<-Math.PI)a+=Math.PI*2;while(a>Math.PI)a-=Math.PI*2;a=clamp(a,-0.6,1.75);
 const now=performance.now(),dt=Math.min(0.05,(now-(b.aT||now))/1000);b.aT=now;b.brS=b.brS==null?a:b.brS+(a-b.brS)*Math.min(1,dt*16);
 b.nockS={x:nsx,y:nsy};return b.brS};

// 2. remember a press made too early
PIPES.bowStart.around('062_the-opening-intro-v8-approved-dec-14#112',6212,function(_bs){const b=G.W.bw;if(b.st!=='ready'||!wReady()){if(b.st!=='draw'){b.queue=true;b.qT=performance.now()}return}b.queue=false;_bs()});
PIPES.bowLoose.around('062_the-opening-intro-v8-approved-dec-14#113',6213,function(_bl){const b=G.W.bw;if(b.queue&&b.st!=='draw'){b.qUp=true;return}return _bl()});
// When the bow is ready again, a remembered press starts drawing (still held) or fires a quick ×1 arrow (already let go).
PIPES.update.after('062_the-opening-intro-v8-approved-dec-14#114',6214,function(rdt){if(MODE!=='play'||PAUSED||!G||!G.W||curW()!=='bow'){if(G&&G.W)G.W.bw.queue=false;return}const b=G.W.bw;
 if(b.queue&&performance.now()-b.qT>1500)b.queue=b.qUp=false;
 if(b.queue&&b.st==='ready'&&wReady()){const up=b.qUp||!BOWIN.down&&!WT.down;b.queue=false;b.qUp=false;bowStart();if(up&&b.st==='draw'){if(canShoot())bowLoose();else b.held=true}}});

// 3. depth for stuck arrows
PIPES.arrowFly.around('062_the-opening-intro-v8-approved-dec-14#115',6215,function(_af,x,y,hit){const n0=ARROWS.length;_af(x,y,hit);if(ARROWS.length===n0||hit||!G||G.chase)return;const a=ARROWS[ARROWS.length-1];
 if(a.far){a.lay=a.far.ly;return}
 let best=null;for(const p of G.props||[]){if(!SP.p[p[0]]||p.broken||p.gone)continue;const r=propRect(p);if(inR(x,y,r)&&(!best||p[2]>best[2]))best=p}
 if(best)a.lay=best[2]+0.01;else if(y>392)a.lay=y;else a.lay='bg'});
/** Is an arrow stuck (landed and staying)? drawArrowStuck draws it at its landing spot (far-off ones at their depth). */
function arrowStuck(a){if(a.lay==null||a.pin)return false;if(a.far)return a.t>=0.12+a.far.T&&!a.far.hidden;return a.t>=0.12}
function drawArrowStuck(g,a){g.save();if(a.far){const F=a.far,dx=F.lx-a.x,dy=F.ly-a.y+F.arc*Math.PI,ang=Math.atan2(dy,dx);g.globalAlpha=Math.max(0,Math.min(1,(0.12+F.T+a.stick-a.t)/0.5));g.translate(F.lx,F.ly);g.rotate(ang);g.fillStyle='rgba(60,40,20,0.35)';g.fillRect(-1,2,4,1);g.scale(0.42,0.42);g.fillStyle='#8a5a2b';g.fillRect(-26,-2,26,4);g.fillStyle='#c0392b';g.fillRect(-26,-5,8,4);g.fillRect(-26,1,8,4);g.restore();return}
 const ang=Math.atan2(a.y-a.y0,a.x-a.x0);g.globalAlpha=Math.max(0,Math.min(1,(0.12+a.stick-a.t)/0.5));g.translate(a.x,a.y);g.rotate(ang);g.fillStyle='#8a5a2b';g.fillRect(-22,-1.5,22,3);g.fillStyle='#c0392b';g.fillRect(-22,-4,7,3);g.fillRect(-22,1,7,3);g.restore()}
/** Arrows stuck in the background (drawn right after the background, behind everything in front). */
let ARW_BG=[];
PIPES.drawStageBg.around('062_the-opening-intro-v8-approved-dec-14#116',6216,function(_d,g){_d(g);for(const a of ARW_BG)drawArrowStuck(g,a)});
// Arrows stuck in a prop or the ground are slipped into the depth-sorted list as pretend props, so they're drawn at the right depth.
PIPES.drawProp.around('062_the-opening-intro-v8-approved-dec-14#117',6217,function(_dp,g,p){if(p.__arw){drawArrowStuck(g,p.__arw);return}return _dp(g,p)});
PIPES.renderPlay.around('062_the-opening-intro-v8-approved-dec-14#5',6201,function(_rp,g){if(!G||G.range||G.chase||!ARROWS.length)return _rp(g);
 const all=ARROWS.slice(),lay=all.filter(arrowStuck),fake=[];ARW_BG=lay.filter(a=>a.lay==='bg');
 for(const a of lay)if(a.lay!=='bg'){const p=['__arw',0,a.lay,1];p.__arw=a;fake.push(p)}
 ARROWS.length=0;for(const a of all)if(!lay.includes(a))ARROWS.push(a);const props=G.props;G.props=props.concat(fake);
 try{_rp(g)}finally{G.props=props;const now=ARROWS.slice();ARROWS.length=0;for(const a of all)if(lay.includes(a)||now.includes(a))ARROWS.push(a);for(const a of now)if(!all.includes(a))ARROWS.push(a);ARW_BG=[]}});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{bowAim,bowStart,bowLoose,arrowFly,BOWIN});


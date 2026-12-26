/* ---------- controls overview (shoot the sign to continue) ---------- */
/**
 * THE "HOW TO SHOOT" SCREEN — six small looping animations that show the controls (keyboard + mouse, or touch),
 * and a wooden sign at the bottom you shoot to carry on.
 * CTRL = the screen while it's open ({ from: where it was opened from }, or null when closed);
 * CTRLSEEN = has the player seen it at least once.
 */
let CTRL=null,CTRLSEEN=false;
/** Opens the screen (not during automated tests) and restarts its animations. */
function openControls(from){if(window.__TESTMODE)return;CTRL={from};CTRLSEEN=true;CTRLS.reset();PAUSEVIEW='main'}
/** Closes the screen. */
function closeControls(){CTRL=null}
/**
 * CTRLS — everything the screen needs, wrapped in one function that runs once (an "IIFE") so its many little helpers
 * stay private and can't clash with names elsewhere in the game. Only draw, press, reset and dbg are handed out (bottom).
 * g = the canvas being drawn on; MODE = 'pc' (keyboard + mouse) or 'mb' (touch); now() = time in seconds.
 */
const CTRLS=(()=>{let g=null,MODE='pc';const now=()=>performance.now()/1000;
/**
 * SG = the sign's box, DB = the dead-eye bar's box (top left).
 * HIT = when and where the sign was shot (null until then); SHOTS = recent shots (for flashes and dust);
 * NOKEY = when you clicked without holding A or D (shows a warning); TURN = alternates guns on touch;
 * AT = animation clock (slows during dead-eye); LAST = last frame time;
 * DES = time speed (1 normal, 0.22 in dead-eye); DEM = dead-eye meter (0–1); DEREC = meter recharging; MBRUN = dead-eye on (touch).
 */
const SG={x:360,y:476,w:240,h:32},DB={x:62,y:38,w:178,h:34};let HIT=null,SHOTS=[],NOKEY=-9,TURN=0,AT=0,LAST=0,DES=1,DEM=1,DEREC=false,MBRUN=false;
/** Drawing helpers for this screen: R fills a rectangle (snapped to whole pixels), rr a rounded box path, txt / sans / sansT write text. */
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function txt(t,x,y,s,c,al,font){g.font=`${s}px ${font||RYE}`;g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)}
function sans(t,x,y,s,c,al,w){txt(t,x,y,s,c,al,`${w||600} ${s}px system-ui,sans-serif`.replace(/^\d+ \d+px /,'')); }
function sansT(t,x,y,s,c,al,wgt){g.font=`${wgt||600} ${s}px system-ui,-apple-system,sans-serif`;g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)}
/* --- pixel props --- */
/** Pixel-art props for the demos: a keyboard key (pressed or not), a mouse (left or right button lit), a six-shooter (with a muzzle flash). */
function key(x,y,lab,down,w){w=w||44;const d=down?4:0;R(x,y+6,w,40,'#7a5a3a');R(x,y+d,w,40-d+0,'#4a2c14');R(x+3,y+3+d,w-6,30,down?'#f2c94c':'#fff8ec');R(x+3,y+3+d,w-6,3,down?'#fff1b0':'#ffffff');sansT(lab,x+w/2,y+19+d,lab.length>2?13:18,'#2b1d14','center',800)}
function mouse(x,y,btn,flash){R(x+4,y,32,52,'#2b1d14');R(x,y+4,40,44,'#2b1d14');R(x+4,y+4,32,44,'#efe9dc');R(x+19,y+4,2,18,'#2b1d14');R(x+4,y+22,32,2,'#2b1d14');
 const on=flash>0.0;if(btn==='L'&&on)R(x+5,y+5,13,16,'#f2c94c');if(btn==='R'&&on)R(x+22,y+5,13,16,'#9fd0e8');R(x+18,y-10,4,10,'#2b1d14')}
function gun(x,y,flip,firing,s){s=s||4;g.save();g.translate(x,y);if(flip){g.scale(-1,1)}const P=(a,b,w,h,c)=>R(a*s,b*s,w*s,h*s,c);
 P(0,4,16,3,'#6b727c');P(0,4,16,1,'#9aa3ad');P(9,3,6,6,'#555c66');P(10,4,4,4,'#3a3f46');P(14,7,3,7,'#8a5a2b');P(15,7,2,7,'#6e4420');P(12,8,3,2,'#3a3a3a');P(16,3,1,2,'#3a3a3a');
 if(firing){P(-6,3,6,5,'#f2c94c');P(-9,4,3,3,'#fff1b0');P(-4,1,2,2,'#f2a33a');P(-4,9,2,2,'#f2a33a')}g.restore()}
/** A gun cylinder with `filled` bullets, turned by rot, with an optional gold glow. */
function cyl(cx,cy,r,filled,rot,hl){g.save();g.translate(cx,cy);g.rotate(rot||0);g.fillStyle='#555c66';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle='#3a3f46';g.beginPath();g.arc(0,0,r*0.3,0,7);g.fill();
 for(let k=0;k<6;k++){const a=k/6*Math.PI*2,x=Math.cos(a)*r*0.6,y=Math.sin(a)*r*0.6;g.fillStyle=k<filled?'#e0b33a':'#1a1a1a';g.beginPath();g.arc(x,y,r*0.2,0,7);g.fill();if(k<filled){g.fillStyle='#fff1b0';g.fillRect(x-r*0.08,y-r*0.12,r*0.08,r*0.08)}}g.restore();
 if(hl){g.strokeStyle=`rgba(242,201,76,${hl})`;g.lineWidth=5;g.beginPath();g.arc(cx,cy,r+8,0,7);g.stroke()}}
/** More props: a pointing hand (for touch demos), a tap ripple, a little outlaw (flashes when hit), a desert backdrop. */
function hand(x,y,press){const d=press?3:0;y+=d;const P=(a,b,w,h,c)=>R(x+a*3,y+b*3,w*3,h*3,c);P(0,0,3,9,'#2b1d14');P(1,1,1,8,'#f0c8a0');P(-1,8,10,8,'#2b1d14');P(0,9,8,6,'#f0c8a0');P(3,6,2,3,'#2b1d14');P(4,7,1,2,'#f0c8a0');P(5,7,2,2,'#2b1d14');P(6,8,1,1,'#f0c8a0');P(0,15,8,2,'#c9a46a')}
function ripple(x,y,t){if(t<0||t>1)return;g.strokeStyle=`rgba(255,248,236,${1-t})`;g.lineWidth=4;g.beginPath();g.arc(x,y,8+t*30,0,7);g.stroke()}
function outlaw(x,y,s,hit){const P=(a,b,w,h,c)=>R(x+a*s,y+b*s,w*s,h*s,c);P(1,0,8,2,'#2b1d14');P(0,2,10,1,'#2b1d14');P(2,3,6,4,'#e8b88a');P(3,4,1,1,'#2b1d14');P(6,4,1,1,'#2b1d14');P(2,6,6,1,'#c0392b');P(2,7,6,6,hit?'#ffffff':'#c0392b');P(2,13,6,4,'#4a3b30');P(2,17,2,1,'#2b1d14');P(6,17,2,1,'#2b1d14')}
function scene(x,y,w,h){R(x,y,w,h*0.45,'#f4d9a6');R(x,y+h*0.45,w,h*0.55,'#d9b77e');R(x,y+h*0.3,w*0.35,h*0.15,'#c26e40');R(x+w*0.55,y+h*0.25,w*0.3,h*0.2,'#b8603a')}
/** Writes several coloured text pieces in one centred line (P = [[text, colour, weight]...]). */
function segT(P,cx,y,sz){const F=w=>`${w||700} ${sz}px system-ui,-apple-system,sans-serif`;let tot=0;P.forEach(p=>{g.font=F(p[2]);tot+=g.measureText(p[0]).width});let x=cx-tot/2;P.forEach(p=>{g.font=F(p[2]);g.textAlign='left';g.textBaseline='middle';g.fillStyle=p[1];g.fillText(p[0],x,y);x+=g.measureText(p[0]).width})}
/** The sign's bullseyes, a crosshair, and a demo card (title + description box). */
function bull(x,y,r){[['#fff8ec',r],['#d6332a',r*0.72],['#fff8ec',r*0.44],['#d6332a',r*0.2]].forEach(([c,q])=>{g.fillStyle=c;g.beginPath();g.arc(x,y,q,0,7);g.fill()});g.strokeStyle='#2b1d14';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.stroke()}
function cross(x,y,c){g.strokeStyle=c||'#d6332a';g.lineWidth=3;g.beginPath();g.arc(x,y,10,0,7);g.moveTo(x-16,y);g.lineTo(x-5,y);g.moveTo(x+5,y);g.lineTo(x+16,y);g.moveTo(x,y-16);g.lineTo(x,y-5);g.moveTo(x,y+5);g.lineTo(x,y+16);g.stroke()}
function card(x,y,w,h,title,sub){rr(x,y,w,h,14);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#c9a46a';g.stroke();const L=sub.split('\n');txt(title,x+w/2,y+h-(L.length>1?42:34),17,'#4a2c14');L.forEach((l,k)=>sansT(l,x+w/2,y+h-(L.length>1?24:14)+k*14,12,'#7a5a3a'))}
/** How far (0–1) time t is through a loop of p seconds — every demo repeats on its own loop. */
const ph=(t,p)=>((t%p)+p)%p/p;
/* --- PC demos --- */
/** Keyboard + mouse demos. A heart (full or empty), and the first-person crate you duck behind. */
function heart(x,y,on){const P=(a,b,w,h,c)=>R(x+a*2,y+b*2,w*2,h*2,c);const c=on?'#d6332a':'#7a5a3a';P(1,0,2,1,c);P(4,0,2,1,c);P(0,1,7,2,c);P(1,3,5,1,c);P(2,4,3,1,c);P(3,5,1,1,c);if(on)P(1,1,1,1,'#ff8a7a')}
function cover(x,y,up){// first-person crate in front of you: up = hiding behind it
 const cy=up?y+50:y+104;R(x+15,cy,240,60,'#a06a35');R(x+15,cy,240,5,'#7a4b22');for(let i=0;i<9;i++)R(x+15+i*28,cy+5,2,55,'#7a4b22');for(let i=0;i<5;i++)R(x+40+i*44,cy+14+(i%2)*10,16,2,'#7a4b22')}
/** A muzzle flash from the outlaw at a chosen moment in the loop. */
function enemyShot(x,y,u,at){if(u>at&&u<at+0.08){R(x-14,y+8,10,6,'#f2c94c');R(x-18,y+9,4,4,'#fff1b0')}}
/** Demo: press W to pop out of cover; you can shoot but get hit (a heart is lost, "Ouch!"). */
function pcPop(x,y,t){scene(x+15,y+12,240,86);const u=ph(t,3.6),out=u>0.2;outlaw(x+180,y+36,3,false);enemyShot(x+182,y+36,u,0.55);
 if(out){gun(x+80,y+96,true,false,3);gun(x+190,y+96,false,false,3)}cover(x,y,!out);
 const hurt=u>0.58&&u<0.7;if(hurt){g.fillStyle='rgba(214,51,42,0.28)';g.fillRect(x+15,y+12,240,86)}
 key(x+22,y+18,'W',u>0.15&&u<0.35);[0,1,2].forEach(k=>heart(x+210+k*16,y+18,!(k===2&&u>0.6)));sansT(out?(hurt?'Ouch!':'Out of cover'):'In cover',x+135,y+24,12,out&&hurt?'#9a1f18':'#4a2c14','center',800)}
/** Both gun cylinders at the bottom of a demo, labelled L and R. */
function ammoPair(x,y,l,r,sl,sr){cyl(x+36,y+109,14,l,sl||0,0);cyl(x+234,y+109,14,r,sr||0,0);sansT('L',x+56,y+112,11,'#4a2c14','center',900);sansT('R',x+214,y+112,11,'#4a2c14','center',900)}
/** Demo: the crosshair follows the mouse in a figure-of-eight. */
function pcAim(x,y,t){scene(x+15,y+12,240,86);const u=ph(t,3),a=u*Math.PI*2,cx=x+150+Math.sin(a)*60,cy=y+56+Math.sin(a*2)*16;outlaw(x+120,y+36,2,false);outlaw(x+196,y+40,2,false);cross(cx,cy);mouse(x+28,y+38+Math.round(Math.sin(a*2)*4),'',0);
 g.strokeStyle='rgba(74,44,20,0.5)';g.setLineDash([3,4]);g.lineWidth=2;g.beginPath();g.moveTo(x+48,y+30);g.lineTo(cx,cy);g.stroke();g.setLineDash([])}
/** Demo: hold A (or D) and click to fire the left (or right) gun only — its bullets run down. */
function pcOne(x,y,t){scene(x+15,y+12,240,86);const T=t%6.4,left=T<3.2,lt=left?T:T-3.2,shots=Math.min(3,Math.floor((lt-0.2)/0.8)+(lt>=0.2?1:0));const sinceShot=(lt-0.2)%0.8,click=lt>=0.2&&sinceShot<0.15&&shots<=3;
 const L=left?6-Math.max(0,shots):3,Rr=left?6:6-Math.max(0,shots);outlaw(x+150,y+38,3,click);cross(x+165,y+60);
 key(x+20,y+22,left?'A':'D',true);sansT('+',x+76,y+42,22,'#4a2c14','center',800);mouse(x+92,y+18,'L',click?1:0);sansT(left?'left gun':'right gun',x+210,y+24,12,'#4a2c14','center',800);
 gun(x+110,y+92,true,left&&click,3);gun(x+160,y+92,false,!left&&click,3);ammoPair(x,y,L,Rr)}
/** Demo: hold A and D and click to fire both guns at once ("x2!"). */
function pcBoth(x,y,t){scene(x+15,y+12,240,86);const T=t%6,shots=Math.floor(T),click=(T%1)<0.15&&shots>=1;const n=6-Math.min(5,shots);outlaw(x+205,y+38,3,click);cross(x+220,y+60);
 key(x+16,y+22,'A',true);key(x+64,y+22,'D',true);sansT('+',x+118,y+42,22,'#4a2c14','center',800);mouse(x+132,y+18,'L',click?1:0);if(click)sansT('x2!',x+190,y+24,14,'#9a1f18','center',900);
 gun(x+110,y+92,true,click,3);gun(x+160,y+92,false,click,3);ammoPair(x,y,n,n)}
/** The reload progress bar with a bouncing arrow toward the gun being reloaded. */
function relBar(x,y,left,f,t,noArrow){const bx=x+85,bw=100,by=y+104;rr(bx,by,bw,12,6);g.fillStyle='#efdcb8';g.fill();if(f>0){rr(bx,by,Math.max(12,bw*f),12,6);g.fillStyle='#e08a2b';g.fill()}g.strokeStyle='#fff8ec';g.lineWidth=2;for(let k=1;k<6;k++){g.beginPath();g.moveTo(bx+bw*k/6,by);g.lineTo(bx+bw*k/6,by+12);g.stroke()}
 if(noArrow)return;const b=Math.sin(t*8)*3,ax=x+135+(left?-b:b),ay=y+96,d=left?-1:1;g.fillStyle='#e08a2b';g.strokeStyle='#4a2c14';g.lineWidth=2;g.beginPath();g.moveTo(ax+d*26,ay);g.lineTo(ax+d*12,ay-8);g.lineTo(ax+d*12,ay-3);g.lineTo(ax-d*18,ay-3);g.lineTo(ax-d*18,ay+3);g.lineTo(ax+d*12,ay+3);g.lineTo(ax+d*12,ay+8);g.closePath();g.fill();g.stroke()}
/** A reload demo: one gun refills bullet by bullet, then the other; ctrl draws the keys / taps for it. */
function relDemo(x,y,t,ctrl){scene(x+15,y+12,240,86);const T=t%7,left=T<3.5,lt=left?T:T-3.5;const fill=k=>lt<0.4?k:Math.min(6,k+Math.floor((lt-0.4)/0.35)+1);
 const L=left?fill(1):6,Rr=left?2:fill(2),spinL=left&&lt>0.4&&L<6?t*9:0,spinR=!left&&lt>0.4&&Rr<6?-t*9:0;ctrl(left,lt);
 sansT(left?'Left gun reloading':'Right gun reloading',x+135,y+80,11.5,'#4a2c14','center',800);ammoPair(x,y,L,Rr,spinL,spinR);relBar(x,y,left,(left?L:Rr)/6,t)}
/** Half-width reload bars, one under each gun. */
function halfBar(x,by,side,f,on,t){const bw=62,bx=side<0?x+66:x+142;rr(bx,by,bw,12,6);g.fillStyle='#efdcb8';g.fill();if(f>0){rr(bx,by,Math.max(12,bw*f),12,6);g.fillStyle=on?'#e08a2b':'#9aa0a8';g.fill()}
 if(on){const b=Math.sin(t*8)*3,d=side,ax=bx+bw/2+d*b,ay=by-9;g.fillStyle='#e08a2b';g.strokeStyle='#4a2c14';g.lineWidth=2;g.beginPath();g.moveTo(ax+d*20,ay);g.lineTo(ax+d*8,ay-7);g.lineTo(ax+d*8,ay-3);g.lineTo(ax-d*14,ay-3);g.lineTo(ax-d*14,ay+3);g.lineTo(ax+d*8,ay+3);g.lineTo(ax+d*8,ay+7);g.closePath();g.fill();g.stroke()}}
/**
 * Demo: reloading each gun separately (hold A, D or both and right-click), and still
 * shooting with the other gun while one reloads. It replays the timeline from the start each frame (in 0.02 s steps)
 * to work out how many bullets each gun has at this moment — simple and always matches the clock.
 */
function pcReload(x,y,t){scene(x+15,y+12,240,86);const T=t%4.6;let L=1,Rr=2,lr=false,rl=false,lt=0,rt=0;const per=0.4;
 for(let s=0;s<T;s+=0.02){if(!lr&&s>=0.3&&s<0.32)lr=true;if(!rl&&s>=1.1&&s<1.12)rl=true;if(s>=1.6&&s<1.62&&L>0)L--;if(s>=2.1&&s<2.12&&Rr>0)Rr--;
  if(lr){lt+=0.02;if(lt>=per){lt-=per;L++}if(L>=6){L=6;lr=false}}if(rl){rt+=0.02;if(rt>=per){rt-=per;Rr++}if(Rr>=6){Rr=6;rl=false}}}
 const fl=T>1.6&&T<1.72,fr=T>2.1&&T<2.22,act=T<1.1?['A','R',0.3]:T<1.6?['D','R',1.1]:T<2.1?['A','L',1.6]:T<2.6?['D','L',2.1]:null;
 if(act){key(x+20,y+16,act[0],true);sansT('+',x+76,y+36,22,'#4a2c14','center',800);mouse(x+92,y+12,act[1],T>=act[2]&&T-act[2]<0.18?1:0)}
 outlaw(x+205,y+40,2,fl||fr);gun(x+110,y+80,true,fl,3);gun(x+160,y+80,false,fr,3);
 const lab=T>=1.6&&T<2.6?'Still shooting!':lr&&rl?'Both reloading':lr?'Left reloading':rl?'Right reloading':T>2.6?'Both guns full':'';if(lab)sansT(lab,act?x+128:x+135,y+24,11.5,'#4a2c14',act?'left':'center',800);
 ammoPair(x,y,L,Rr,lr?t*9:0,rl?-t*9:0);halfBar(x,y+106,-1,L/6,lr,t);halfBar(x,y+106,1,Rr/6,rl,t)}
/** Demo: ducking behind cover with W — the outlaw's shot goes "ping!" off the crate. */
function pcDuck(x,y,t){scene(x+15,y+12,240,86);const u=ph(t,3.6),hide=u>0.2;outlaw(x+180,y+36,3,false);enemyShot(x+182,y+36,u,0.55);
 if(!hide){gun(x+80,y+96,true,false,3);gun(x+190,y+96,false,false,3)}cover(x,y,hide);
 if(hide&&u>0.57&&u<0.7){[[130,60],[136,56],[142,62]].forEach(([a,b])=>R(x+a,y+b,3,3,'#f2c94c'));sansT('ping!',x+150,y+48,12,'#4a2c14','center',900)}
 key(x+22,y+18,'W',u>0.15&&u<0.35);[0,1,2].forEach(k=>heart(x+210+k*16,y+18,true));sansT(hide?'Safe behind cover':'Out of cover',x+135,y+24,12,'#2f6a3a','center',800)}
/* --- Mobile demos --- */
/** Touch demos (the same six ideas, with taps). A rounded on-screen button ("Hide" / "Pop out"). */
function phoneScene(x,y){scene(x+15,y+12,240,86)}
function pill(x,y,lab,on){rr(x,y,84,28,14);g.fillStyle=on?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();txt(lab,x+42,y+15,14,'#4a2c14')}
/** Touch demo: tap Pop out to shoot (and get hit). */
function mbPop(x,y,t){scene(x+15,y+12,240,86);const u=ph(t,3.6),out=u>0.2;outlaw(x+180,y+36,3,false);enemyShot(x+182,y+36,u,0.55);
 if(out){gun(x+80,y+96,true,false,3);gun(x+190,y+96,false,false,3)}cover(x,y,!out);const hurt=u>0.58&&u<0.7;if(hurt){g.fillStyle='rgba(214,51,42,0.28)';g.fillRect(x+15,y+12,240,86)}
 pill(x+22,y+18,out?'Hide':'Pop out',u>0.13&&u<0.22);hand(x+60,y+42,u>0.13&&u<0.22);[0,1,2].forEach(k=>heart(x+210+k*16,y+18,!(k===2&&u>0.6)));if(hurt)sansT('Ouch!',x+150,y+24,12,'#9a1f18','center',800)}
/** Touch demo: tap right on an outlaw — the shot lands where you tap. */
function mbAim(x,y,t){scene(x+15,y+12,240,86);const k=Math.floor(t/1.6)%2,u=ph(t,1.6),tx=k?x+204:x+128,ty=y+52,tap=u>0.45&&u<0.6;outlaw(x+120,y+36,2,tap&&!k);outlaw(x+196,y+40,2,tap&&k);
 const hx=x+60+(tx-x-60)*Math.min(1,u/0.45);hand(hx-6,ty+6,tap);if(u>0.45){cross(tx,ty);ripple(tx,ty,(u-0.45)/0.4)}}
/** Touch demo: each tap fires the next gun, left and right in turn. */
function mbOne(x,y,t){scene(x+15,y+12,240,86);const T=t%6.4,n=Math.floor(T/0.8)+1,shots=Math.min(6,n),u=(T%0.8)/0.8,tap=u<0.2,left=(n%2)===1;
 const L=6-Math.ceil(shots/2),Rr=6-Math.floor(shots/2);outlaw(x+150,y+38,3,tap);hand(x+152,y+56,tap);ripple(x+160,y+58,u/0.5);
 sansT(left?'left gun':'right gun',x+60,y+24,12,'#4a2c14','center',800);gun(x+110,y+92,true,left&&tap,3);gun(x+160,y+92,false,!left&&tap,3);ammoPair(x,y,L,Rr)}
/** Touch demo: two fingers fire both guns ("x2!"). */
function mbBoth(x,y,t){scene(x+15,y+12,240,86);const T=t%6,shots=Math.floor(T),u=T%1,tap=u<0.15&&shots>=1;const n=6-Math.min(5,shots);outlaw(x+170,y+38,3,tap);
 hand(x+140,y+58,tap);hand(x+186,y+52,tap);ripple(x+148,y+58,u/0.5);ripple(x+194,y+52,u/0.5);if(tap)sansT('x2!',x+80,y+30,14,'#9a1f18','center',900);
 gun(x+110,y+92,true,tap,3);gun(x+160,y+92,false,tap,3);ammoPair(x,y,n,n)}
/** Touch demo: tap either cylinder and both guns refill together. */
function mbReload(x,y,t){scene(x+15,y+12,240,86);const T=t%3.6,tap=T>0.2&&T<0.4,n=T<0.4?1:Math.min(6,1+Math.floor((T-0.4)/0.3)+1),sp=T>0.4&&n<6?t*9:0;
 sansT(n<6?'Both guns reloading':'Both guns full!',x+135,y+80,11.5,'#4a2c14','center',800);ammoPair(x,y,n,n,sp,-sp);relBar(x,y,true,n/6,t,true);hand(x+28,y+100,tap);if(tap)ripple(x+36,y+109,(T-0.2)/0.4)}
/** Touch demo: tap Hide to duck behind cover. */
function mbDuck(x,y,t){scene(x+15,y+12,240,86);const u=ph(t,3.6),hide=u>0.2;outlaw(x+180,y+36,3,false);enemyShot(x+182,y+36,u,0.55);
 if(!hide){gun(x+80,y+96,true,false,3);gun(x+190,y+96,false,false,3)}cover(x,y,hide);
 if(hide&&u>0.57&&u<0.7){[[130,60],[136,56],[142,62]].forEach(([a,b])=>R(x+a,y+b,3,3,'#f2c94c'));sansT('ping!',x+150,y+48,12,'#4a2c14','center',900)}
 pill(x+22,y+18,hide?'Pop out':'Hide',u>0.13&&u<0.22);hand(x+60,y+42,u>0.13&&u<0.22);[0,1,2].forEach(k=>heart(x+210+k*16,y+18,true));if(hide)sansT('Safe!',x+160,y+28,13,'#2f6a3a','center',900)}
/** The six demo cards: [title, description, drawing function] — PC for keyboard + mouse, MB for touch. */
const PC=[['Pop out to shoot','Press W. You can only shoot out of cover,\nbut outlaws can hit you too.',pcPop],['Aim','Move the mouse to aim\nwhere you want to shoot.',pcAim],['Fire one gun','Hold A (left gun) or D (right gun)\nand left-click. Each shot uses a bullet.',pcOne],['Fire both guns','Hold A + D and left-click.\nBoth guns fire for double damage.',pcBoth],['Reload','Hold A, D or A + D and right-click to fill\nthose guns. You can still shoot meanwhile.',pcReload],['Duck into cover','Press W again. Behind cover,\noutlaw attacks can\'t hurt you.',pcDuck],['Dead-eye pop out','Press S in cover: you pop out\nwith Dead-eye slow motion on.',pcPop]];
const MB=[['Pop out to shoot','Tap Pop out. You can only shoot out of cover,\nbut outlaws can hit you too.',mbPop],['Aim','Tap right on an outlaw.\nYour shot lands where you tap.',mbAim],['Fire one gun','Each tap fires one gun. They take turns:\nleft, right, left. Each shot uses a bullet.',mbOne],['Fire both guns','Tap with two fingers.\nBoth guns fire for double damage.',mbBoth],['Reload','Tap either cylinder.\nBoth guns reload at the same time.',mbReload],['Duck into cover','Tap Hide. Behind cover,\noutlaw attacks can\'t hurt you.',mbDuck]];
/** The dead-eye bar (hold Space / tap it to slow time): a blue tint while on, the meter, and a hint or "recharging…". */
function drawDE(t,on){const a=(1-DES)/0.78;if(a>0.01){g.fillStyle=`rgba(40,70,140,${a*0.22})`;g.fillRect(0,0,W,H);g.strokeStyle=`rgba(47,90,148,${a*0.7})`;g.lineWidth=6;g.strokeRect(3,3,W-6,H-6)}
 const f=DEM;rr(DB.x,DB.y,DB.w,DB.h,9);g.fillStyle='#24406e';g.fill();g.lineWidth=3;g.strokeStyle='#162a4a';g.stroke();g.fillStyle=DEREC?'#5a7fa8':on?'#6fa8cf':'#9fd0e8';g.fillRect(DB.x+5,DB.y+5,(DB.w-10)*f,DB.h-10);txt('Dead-eye',DB.x+DB.w/2,DB.y+DB.h/2+1,17,'#fff8ec');
 const p=0.5+0.5*Math.sin(t*5),hc=`rgba(47,90,148,${0.4+p*0.5})`,hx=DB.x+DB.w/2,hy=DB.y+DB.h+10;
 if(DEREC)sansT('recharging…',hx,hy,11,'#5a7fa8','center',900);else if(!on)sansT(MODE==='pc'?'hold Space':'tap',hx,hy,11,hc,'center',900)}
/** Is (x, y) on the sign? */
function inSign(x,y){return x>SG.x&&x<SG.x+SG.w&&y>SG.y&&y<SG.y+SG.h}
/** Small key and mouse icons for the hint under the sign. */
function miniKey(x,y,lab,on,bad){rr(x,y,26,24,5);g.fillStyle=bad?'#d6332a':on?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=2.5;g.strokeStyle='#4a2c14';g.stroke();sansT(lab,x+13,y+13,13,bad?'#fff8ec':'#2b1d14','center',900)}
function miniMouse(x,y,on){rr(x,y,20,28,9);g.fillStyle='#efe9dc';g.fill();g.lineWidth=2.5;g.strokeStyle='#2b1d14';g.stroke();g.save();g.beginPath();rr(x,y,20,28,9);g.clip();R(x,y,10,12,on?'#f2c94c':'#d6332a');g.restore();R(x+9,y,2,12,'#2b1d14');R(x,y+11,20,2,'#2b1d14')}
/**
 * Draws the wooden sign: it sways gently; once shot it swings, shows the holes, and drops away, then the screen closes
 * (after 1.05 s). Before that, a hint: "Hold A or D + left-click" (mouse) or "Tap the sign" (touch).
 */
function drawSign(t){let ang=0,drop=0;if(HIT){const d=t-HIT.t;ang=Math.sin(d*14)*0.22*Math.exp(-d*2.5);drop=d>0.7?Math.min(80,(d-0.7)*300):0}
 const wob=HIT?0:Math.sin(t*2.4)*0.025;g.save();g.translate(480,SG.y-6+drop);g.rotate(ang+wob);
 R(-80,-8,3,10,'#2b1d14');R(77,-8,3,10,'#2b1d14');
 rr(-120,2,240,32,6);g.fillStyle='#a06a35';g.fill();g.lineWidth=3;g.strokeStyle='#2b1d14';g.stroke();R(-116,12,232,2,'#7a4b22');R(-116,24,232,2,'#7a4b22');
 bull(-100,18,11);bull(100,18,11);const warn=!HIT&&MODE==='pc'&&t-NOKEY<0.8;txt(warn?'Hold A or D!':'Shoot to ride!',0,19,16,warn?'#ffb0a0':'#fff1b0');
 if(HIT)HIT.holes.forEach(([hx,hy])=>{g.fillStyle='#2b1d14';g.beginPath();g.arc(hx,hy,3.5,0,7);g.fill();g.fillStyle='#d9b77e';g.fillRect(hx-5,hy-1,2,2);g.fillRect(hx+3,hy+2,2,2)});
 g.restore();
 if(!HIT){const bad=t-NOKEY<0.8,p=0.5+0.5*Math.sin(t*5);
  if(MODE==='pc'){sansT('Hold',248,492,13,'#4a2c14','center',800);miniKey(270,480,'A',keys.KeyA,bad);sansT('or',308,492,12,'#4a2c14','center',800);miniKey(318,480,'D',keys.KeyD,bad);
   sansT('+',622,492,16,'#4a2c14','center',900);miniMouse(636,478,keys.KeyA||keys.KeyD);sansT('left-click',700,492,13,'#4a2c14','center',800);
}
  else sansT('Tap the sign',480,SG.y+36,11,`rgba(74,44,20,${0.35+p*0.4})`,'center',800)}
 if(HIT&&t-HIT.t>1.05)closeControls()}
/** Shot effects: a bullet trail from the gun, a flash on the sign, or dust if you missed. */
function drawShots(t){SHOTS=SHOTS.filter(s=>t-s.t<0.45);SHOTS.forEach(s=>{const d=(t-s.t)/0.45;
 if(s.from!=null&&d<0.35){const fx=s.from<0?70:890;g.strokeStyle=`rgba(255,241,176,${1-d/0.35})`;g.lineWidth=3;g.beginPath();g.moveTo(fx,540);g.lineTo(s.x,s.y);g.stroke();g.fillStyle=`rgba(242,201,76,${1-d/0.35})`;g.beginPath();g.arc(fx,532,16,0,7);g.fill()}
 if(s.hit){g.fillStyle=`rgba(255,241,176,${1-d})`;g.beginPath();g.arc(s.x,s.y,6+d*14,0,7);g.fill()}else{g.fillStyle=`rgba(154,120,80,${0.7*(1-d)})`;for(let k=0;k<5;k++){const a=k*1.26;g.beginPath();g.arc(s.x+Math.cos(a)*d*12,s.y+Math.sin(a)*d*12-d*6,3+d*3,0,7);g.fill()}}})}
/** Starts everything fresh (when the screen opens). */
function reset(){HIT=null;SHOTS=[];NOKEY=-9;AT=0;LAST=0;DES=1;DEM=1;DEREC=false;MBRUN=false}
/**
 * Draws the whole screen each frame: runs the dead-eye meter (drains over 3 s, refills over 2 s), the panel and title,
 * the six demo cards (their animations slow down in dead-eye), then the dead-eye bar, the sign, and the shots.
 */
function draw(gg){g=gg;MODE=TOUCH?'mb':'pc';const t=now(),dt=LAST?Math.min(0.1,t-LAST):0;LAST=t;
 if(DEREC){DEM=Math.min(1,DEM+dt/2);if(DEM>=1)DEREC=false}const want=MODE==='pc'?!!keys.Space:MBRUN,deOn=want&&!DEREC&&DEM>0;if(deOn){DEM=Math.max(0,DEM-dt/3);if(DEM<=0){DEREC=true;MBRUN=false}}if(MODE==='mb'&&!deOn)MBRUN=false;
 DES+=((deOn?0.22:1)-DES)*Math.min(1,dt*5);AT+=dt*DES;
 g.save();g.imageSmoothingEnabled=false;g.fillStyle='rgba(20,10,4,0.62)';g.fillRect(0,0,W,H);
 rr(40,22,880,496,24);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();
 txt('How to Shoot',480,60,32,'#4a2c14');
 if(MODE==='pc')segT([['Keyboard + mouse  ·  Hold Space: ','#9a5a2a'],['dead-eye','#2f5a94',900],['  ·  P or Esc: pause','#9a5a2a']],480,88,14);
 else segT([['Touch screen  ·  Tap the blue bar: ','#9a5a2a'],['dead-eye','#2f5a94',900],['  ·  Top-right: pause','#9a5a2a']],480,88,14);
 const P=MODE==='pc'?PC:MB;P.forEach(([ti,su,fn],i)=>{const cx=62+(i%3)*282,cy=100+Math.floor(i/3)*186;card(cx,cy,270,178,ti,su);g.save();g.beginPath();rr(cx+4,cy+4,262,122,10);g.clip();fn(cx,cy,AT+i*0.37);g.restore()});
 drawDE(t,deOn);drawSign(t);drawShots(t);g.restore()}
/**
 * Handles a click or tap: on the dead-eye bar (touch) turns dead-eye on; otherwise fires — with the mouse you must
 * hold A and/or D (the same rule as the game), on touch guns alternate. Hitting the sign starts the close.
 */
function press(x,y,btn,touch){const t=now();if(btn!==0)return;MODE=touch||TOUCH?'mb':'pc';
 if(x>DB.x&&x<DB.x+DB.w&&y>DB.y&&y<DB.y+DB.h){if(MODE==='mb'&&!DEREC&&DEM>0)MBRUN=true;return}
 if(HIT)return;let guns;
 if(MODE==='pc'){guns=[keys.KeyA&&-1,keys.KeyD&&1].filter(Boolean);if(!guns.length){NOKEY=t;SFX.empty();return}}else guns=[TURN++%2?1:-1];
 const on=inSign(x,y);uiShot();guns.forEach(side=>{const ox=guns.length>1?(side<0?-7:7):0;SHOTS.push({x:x+ox,y,t,hit:on,from:side})});
 if(on){HIT={t,holes:guns.map(side=>[x-480+(guns.length>1?(side<0?-7:7):0),y-(SG.y-6)])};setTimeout(()=>{tone(660,0.08,'square',0.08);setTimeout(()=>tone(990,0.12,'square',0.08),90)},60)}}
/** The parts other code may use. dbg reports the dead-eye state for the debug panel and tests. */
return{draw,press,reset,dbg:()=>({DES,DEM,DEREC,open:!!CTRL})}})();


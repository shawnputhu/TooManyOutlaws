/* ---------- Bottled! (Dec 20) ----------
   A bottle that reaches you smashes on you instead of jamming a gun. You're knocked back into cover, stunned:
   no shooting, no popping out, stars round your head and the screen sways. Tap Pop out (mobile) or your pop-out
   key (PC, W unless remapped) enough times to shake it off; the last tap pops you straight back out.
   If a boss has you out in the open ("No hiding"), you stay out there, stunned, until you shake it off. */
/** How many taps shake off being bottled: 4 in Casual, 6 in Gunslinger. */
function bottledNeed(){return curMode()==='ca'?4:6}
/**
 * You're bottled: stunned and knocked into cover (unless a boss is keeping you out in the open), the screen shakes,
 * "Bottled!", and the bottle breaks low on the screen where it hit (tx), throwing 9 green shards.
 */
function bottled(tx){if(!G||G.phase==='done')return;const was=!!G.bottled;
 G.bottled={n:0,need:bottledNeed(),t:0,wob:0,tap:0,fresh:was?G.bottled.fresh:1};if(!G.forceOut)G.coverTarget=1;
 G.shake=Math.max(G.shake||0,12);G.hurtT=0.4;stat('bottled');try{grunt(120,1)}catch(e){}noise(0.3,4200,0.34);tone(2600,0.08,'triangle',0.05,1600);
 // the bottle breaks low on the screen where it struck: a few small shards, no overlay
 const cx=Math.max(60,Math.min(900,tx||480));G.glass={t:0,sh:Array.from({length:9},(_,k)=>({x:cx+rand(-14,14),y:525,vx:rand(-220,220),vy:rand(-420,-160),r:rand(0,6),vr:rand(-12,12),c:k%3?'#3a8a3a':'#c9e8c0'}))};
 pop('Bottled!',480,250,'#d6332a',30)}
/** One shake-off tap: the count goes up with a rising beep; enough taps and you pop straight back out ("Shook it off!"), with 0.4 s where the pop-out key is ignored so an extra tap doesn't duck you again. */
function bottledTap(){const B=G.bottled;if(!B)return false;B.n++;B.tap=0.18;B.wob+=0.6;tone(300+B.n*90,0.06,'square',0.05);noise(0.05,1800,0.06);
 if(B.n>=B.need){G.bottled=null;G.coverTarget=0;G.stunGrace=0.4;pop('Shook it off!',480,300,'#3a8a3a',24);tone(880,0.08,'triangle',0.06);setTimeout(()=>tone(1320,0.1,'triangle',0.05),70)}return true}
// While stunned you can't shoot (trying shows how to shake it off), and the pop-out key / button counts taps instead.
PIPES.canShoot.around('073_bottled-dec-20#162',7362,function(_c){if(G&&G.bottled)return false;return _c()});
PIPES.fireGuns.around('073_bottled-dec-20#163',7363,function(_f,guns){if(G&&G.bottled){hint(TOUCH?'Stunned! Tap Pop out to shake it off':'Stunned! Press '+kName(kOf('pop'))+' to shake it off');G.bottled.wob+=0.15;return}return _f(guns)});
PIPES.onKey.around('073_bottled-dec-20#164',7364,function(_k,code){if(MODE==='play'&&G&&G.stunGrace>0&&code==='KeyW')return;if(MODE==='play'&&G&&G.bottled&&!PAUSED&&!G.range){if(code==='KeyW'){bottledTap();return}if(code==='KeyS'){hint('Stunned! Press '+kName(kOf('pop'))+' to shake it off');return}}return _k(code)});
PIPES.touchBtn.around('073_bottled-dec-20#165',7365,function(_t,id,ident){if(G&&G.stunGrace>0&&id==='act')return;if(G&&G.bottled&&MODE==='play'&&!PAUSED){if(id==='act'){bottledTap();return}if(id==='dep'||id==='scope')return}return _t(id,ident)});
// Each frame: the stun's wobble settles and you stay in cover; it ends with the stage or in the chase; the shards fall and fade.
PIPES.update.after('073_bottled-dec-20#166',7366,function(rdt){if(!G||MODE!=='play'||PAUSED)return;const B=G.bottled;if(G.stunGrace>0)G.stunGrace-=rdt;
 if(B){B.t+=rdt;B.tap=Math.max(0,B.tap-rdt);B.wob=Math.max(0,B.wob-rdt*1.5);if(!G.forceOut)G.coverTarget=1;if(G.phase==='done'||G.chase)G.bottled=null}
 const L=G.glass;if(L){L.t+=rdt;for(const s of L.sh){s.x+=s.vx*rdt;s.y+=s.vy*rdt;s.vy+=900*rdt;s.r+=s.vr*rdt}if(L.t>1.1)G.glass=null}});
// the woozy sway: the world (not the HUD) tilts a little, more right after each tap; scaled by the screen-shake comfort setting
function bottledSway(g){const B=G.bottled,T=performance.now()/1000,k=(typeof shakeK==='function'?shakeK():1),sway=(Math.sin(T*2.1)*0.012*(1+B.wob)+Math.sin(B.t*13)*0.012*B.tap/0.18)*k;g.translate(480,540);g.rotate(sway);g.scale(1+0.03*k,1+0.03*k);g.translate(-480,-540)}
// stars, the splash and the "shake it off" counter
PIPES.render.around('073_bottled-dec-20#167',7367,function(_r){const on=MODE==='play'&&G&&(G.bottled||G.glass);if(!on){_r();return}const B=G.bottled,g=ctx,T=performance.now()/1000;
 _r();
 g.save();if(typeof K!=='undefined')g.setTransform(K,0,0,K,0,0);
 const L=G.glass;if(L){for(const q of L.sh){g.save();g.translate(q.x,q.y);g.rotate(q.r);g.globalAlpha=Math.max(0,1-L.t/1.1);g.fillStyle=q.c;g.fillRect(-4,-3,8,6);g.restore()}g.globalAlpha=1}
 if(B){const in1=Math.min(1,B.t/0.25);g.globalAlpha=0.22*in1;const vg=g.createRadialGradient(480,270,220,480,270,560);vg.addColorStop(0,'rgba(30,20,10,0)');vg.addColorStop(1,'rgba(30,20,10,1)');g.fillStyle=vg;g.fillRect(0,0,960,540);g.globalAlpha=1;
  // stars circling across the top of the view
  for(let k=0;k<5;k++){const a=T*3+k*6.28/5,sx=480+Math.cos(a)*120,sy=120+Math.sin(a)*24,sz=(10+Math.sin(a)*4)*in1;g.fillStyle=k%2?'#f2c94c':'#fff1b0';g.beginPath();for(let q=0;q<10;q++){const an=q*Math.PI/5-Math.PI/2+T*2,r=q%2?sz*0.45:sz;g.lineTo(sx+Math.cos(an)*r,sy+Math.sin(an)*r)}g.closePath();g.fill()}
  // the counter: one pip per tap, bounces on each tap
  const bx=480,by=200,pw=26,tot=B.need,w=tot*pw+20,sq=1+B.tap*1.6;g.save();g.translate(bx,by);g.scale(sq,2-sq);rr(g,-w/2,-22,w,44,22);g.fillStyle='rgba(43,29,20,0.82)';g.fill();
  for(let k=0;k<tot;k++){g.beginPath();g.arc(-w/2+20+k*pw+3,0,8,0,7);g.fillStyle=k<B.n?'#f2c94c':'rgba(255,248,236,0.3)';g.fill()}g.restore();
  outlined(g,TOUCH?'Shake it off! Tap Pop out':'Shake it off! Press '+kName(kOf('pop')),480,244,18,'#fff8ec')}
 g.restore()});
// mobile: the Pop out button reads "Shake it off!" while you're stunned
PIPES.drawTouchHUD.around('073_bottled-dec-20#168',7368,function(_d,g){_d(g);if(!G||!G.bottled)return;const a=touchBtns().find(q=>q.id==='act');if(!a)return;const B=G.bottled,sq=B.tap*0.35;
 g.save();g.translate(a.x+a.w/2,a.y+a.h/2);g.scale(1+sq*0.3,1-sq*0.2);rr(g,-a.w/2,-a.h/2,a.w,a.h,18);g.fillStyle='#f2c94c';g.fill();g.lineWidth=3;g.strokeStyle='#4a2c14';g.stroke();
 txt(g,'Shake it off!',0,-12,26,'#4a2c14');sans(g,`Tap fast · ${B.n}/${B.need}`,0,18,14,'#4a2c14','center',700);g.restore()});


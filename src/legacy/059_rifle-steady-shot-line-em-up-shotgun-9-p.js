/* ---------- Rifle: steady shot + line 'em up; shotgun: 9 pellet lines (approved Dec 14) ----------
   Rifle: first click or tap raises the scope there; the view sways; the next click or tap squeezes the trigger at the crosshair.
   Calm for a moment, then the sway grows and you lower it (unless "no time limit" is on). D raises or lowers the scope any time. */
const RS={on:false,cx:0,cy:0,t:0};
/** How far the scope has swayed at time t: a gentle sway while calm, then growing (with jitter) as your arms tire, unless "no time limit" is on. */
function rsSway(t){const calm=fV('rfCalm'),nl=fOn('rfNoLimit');let amp=fV('rfSway');if(!nl&&t>calm)amp+=Math.pow(t-calm,1.3)*fV('rfTire');const j=!nl&&t>calm+0.8?(Math.random()-0.5)*(t-calm-0.8)*6:0;
 const st=t<0.25?(1-t/0.25):0;return{x:Math.sin(t*1.6)*amp+Math.sin(t*3.7+1)*amp*0.3+j+st*fV('rfSettle'),y:Math.sin(t*2.5+0.8)*amp*0.7+j+st*fV('rfSettle')*0.66}}
/** Where the scope is aimed now (centre + sway). rsReady: can you raise it (a round in, not reloading, out of cover). */
function rsAim(){const w=rsSway(RS.t);return{x:RS.cx+w.x,y:RS.cy+w.y}}
function rsReady(){const r=G.W&&G.W.rf;return r&&!r.rel&&r.bolt<=0&&r.n>0&&wReady()&&canShoot()}
/** Raises the scope at (x, y); rsLower lowers it (with an optional message); rsUnder counts outlaws under a point. */
function rsRaise(x,y){if(!rsReady())return false;RS.on=true;RS.cx=x;RS.cy=y;RS.t=0;noise(0.08,900,0.08);return true}
function rsLower(msg){if(!RS.on)return;RS.on=false;if(msg)pop(msg,RS.cx,RS.cy-40,'#ff8a6a',18)}
function rsUnder(x,y){return G.enemies.filter(e=>hittable(e)&&!e.dead).filter(e=>{const r=enemyRect(e);return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h}).length}
// Firing the rifle with the scope up: the shot goes where the swaying scope points, not where the mouse is.
PIPES.wFire.around('059_rifle-steady-shot-line-em-up-shotgun-9-p#87',5987,function(_f){if(!G||!G.W||curW()!=='rifle'||!fOn('rfSteady'))return rifleLine(_f);
 if(!RS.on)return rifleLine(_f);
 const a=rsAim(),ox=mx,oy=my;mx=a.x;my=a.y;try{rifleLine(_f)}finally{mx=ox;my=oy}}); // the scope stays up (Dec 25): it lowers only when your arms tire, you lower it (D) or you reload
// line 'em up: every extra outlaw one bullet drops pays a bonus and a little gold
function rifleLine(fire){if(!G||curW()!=='rifle'||!fOn('rfLine'))return fire();const k0=G.kills;fire();const n=G.kills-k0;if(n>=2){const b=(n-1)*fV('rfLineB')*cm();G.score+=b;stat&&stat('collaterals');pop('Collateral ×'+n+'! +$'+b,mx,my-60,'#f2c94c',24);G.pickups.push({type:'gold',x:mx,y:my-20,t:0,life:7,float:true})}}
// D raises or lowers the scope; each frame the scope's clock runs, and it drops when your arms tire out.
PIPES.onKey.around('059_rifle-steady-shot-line-em-up-shotgun-9-p#88',5988,function(_k,code){if(code==='KeyD'&&MODE==='play'&&G&&G.W&&curW()==='rifle'&&fOn('rfSteady')&&!PAUSED){if(RS.on)rsLower();else rsRaise(mx,my);return}return _k(code)});
PIPES.update.after('059_rifle-steady-shot-line-em-up-shotgun-9-p#89',5989,function(rdt){if(!RS.on)return;if(!G||MODE!=='play'||!G.W||curW()!=='rifle'||!canShoot()){RS.on=false;return}const dt=Math.min(0.05,rdt);RS.t+=dt;
 if(!TOUCH){RS.cx+=(mx-RS.cx)*Math.min(1,dt*7);RS.cy+=(my-RS.cy)*Math.min(1,dt*7)}if(!fOn('rfNoLimit')&&RS.t>fV('rfLimit'))rsLower(T('Arms gave out'))});
// the scope: the world under it is a zoomed copy of this frame; the gun and normal crosshair are hidden while it's up
const RSC=document.createElement('canvas'),RSG=RSC.getContext('2d');
// While scoped, the normal first-person rifle isn't drawn.
PIPES.fpView.around('059_rifle-steady-shot-line-em-up-shotgun-9-p#90',5990,function(_fv,g){if(RS.on)return;return _fv(g)});
/** Draws the scope view: the screen magnified inside a round lens (copied from what's already drawn), with crosshairs and a dark ring. */
function rsScope(g){const cv=g.canvas;if(RSC.width!==cv.width||RSC.height!==cv.height){RSC.width=cv.width;RSC.height=cv.height}RSG.setTransform(1,0,0,1,0,0);RSG.drawImage(cv,0,0);
  const m=g.getTransform(),a=rsAim(),R=150,sx=clamp(RS.cx,R+10,W-R-10),sy=clamp(RS.cy,R+10,H-R-10),k=Math.min(1,RS.t/0.2),rr2=R*(0.7+0.3*k),Z=fV('rfZoom');
  g.save();g.fillStyle='rgba(10,6,2,0.62)';g.beginPath();g.rect(0,0,W,H);g.moveTo(sx+rr2,sy);g.arc(sx,sy,rr2,0,Math.PI*2,true);g.fill('evenodd');
  g.beginPath();g.arc(sx,sy,rr2,0,7);g.clip();const sw=rr2*2/Z,sh=rr2*2/Z;g.imageSmoothingEnabled=false;g.drawImage(RSC,(a.x-sw/2)*m.a+m.e,(a.y-sh/2)*m.d+m.f,sw*m.a,sh*m.d,sx-rr2,sy-rr2,rr2*2,rr2*2);g.restore();
  const vg=g.createRadialGradient(sx,sy,rr2*0.7,sx,sy,rr2);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.55)');g.fillStyle=vg;g.beginPath();g.arc(sx,sy,rr2,0,7);g.fill();
  g.strokeStyle='#1a1410';g.lineWidth=12;g.beginPath();g.arc(sx,sy,rr2+6,0,7);g.stroke();g.strokeStyle='#14100c';g.lineWidth=2;g.beginPath();g.moveTo(sx-rr2,sy);g.lineTo(sx-8,sy);g.moveTo(sx+8,sy);g.lineTo(sx+rr2,sy);g.moveTo(sx,sy-rr2);g.lineTo(sx,sy-8);g.moveTo(sx,sy+8);g.lineTo(sx,sy+rr2);g.stroke();
  g.lineWidth=5;g.beginPath();g.moveTo(sx-rr2,sy);g.lineTo(sx-rr2*0.55,sy);g.moveTo(sx+rr2*0.55,sy);g.lineTo(sx+rr2,sy);g.moveTo(sx,sy+rr2*0.55);g.lineTo(sx,sy+rr2);g.stroke();g.fillStyle='#d6332a';g.beginPath();g.arc(sx,sy,2.5,0,7);g.fill();
  const nl=fOn('rfNoLimit'),calm=fV('rfCalm'),steady=nl||RS.t<calm,f=nl?1:steady?1-RS.t/calm:Math.max(0,1-(RS.t-calm)/Math.max(0.1,fV('rfLimit')-calm));g.lineWidth=6;g.strokeStyle='rgba(0,0,0,0.4)';g.beginPath();g.arc(sx,sy,rr2+20,0,7);g.stroke();
  g.strokeStyle=steady?'#7fd07a':f>0.45?'#f2c94c':'#e0563a';g.beginPath();g.arc(sx,sy,rr2+20,-Math.PI/2,-Math.PI/2+Math.PI*2*f);g.stroke();
  const n=fOn('rfLine')?rsUnder(a.x,a.y):0;if(n>=2)outlined(g,'×'+n,sx+30,sy-26,20,'#f2c94c','left');
  {let ly=sy+rr2+42;if(ly>418)ly=sy-rr2-34;if(ly<96)ly=sy+rr2*0.78;outlined(g,T(steady?'Steady…':f>0.45?'Breathing':'Arms tiring!'),sx,ly,15,'#fff8ec')}
  {const r=G.W&&G.W.rf;if(r&&r.bolt>0){g.lineWidth=5;g.strokeStyle='#f2c94c';g.beginPath();g.arc(sx,sy,rr2*0.5,-Math.PI/2,-Math.PI/2+(1-r.bolt)*Math.PI*2);g.stroke();outlined(g,T('Bolt…'),sx,sy+rr2*0.5+24,15,'#f2c94c')}else if(r&&r.n>0&&RS.t>0.3&&r.n<5)outlined(g,T(TOUCH?'Tap to fire':'Click to fire'),sx,sy+rr2*0.5+24,14,'#fff1b0')}
}
// Show the scope on the HUD; reloading lowers it.
PIPES.drawHUD.around('059_rifle-steady-shot-line-em-up-shotgun-9-p#91',5991,function(_h,g){if(RS.on&&MODE==='play'&&G&&G.W){rsScope(g);
  const ox=mx,oy=my;mx=-9999;my=-9999;try{_h(g)}finally{mx=ox;my=oy}return}
 _h(g);
 // line 'em up hint on the normal crosshair (mouse only)
 if(MODE==='play'&&G&&G.W&&!TOUCH&&curW()==='rifle'&&fOn('rfLine')&&canShoot()){const n=rsUnder(mx,my);if(n>=2){g.save();g.strokeStyle='#f2c94c';g.lineWidth=3;g.beginPath();g.arc(mx,my,34,0,7);g.stroke();g.restore();outlined(g,'×'+n,mx+40,my-24,20,'#f2c94c','left')}}});
PIPES.wReload.around('059_rifle-steady-shot-line-em-up-shotgun-9-p#92',5992,function(_r){rsLower();return _r()});
// shotgun: the blast as 9 pellet lines in an even pattern inside the big crosshair, each with a puff where it lands
PIPES.wShotFx.around('059_rifle-steady-shot-line-em-up-shotgun-9-p#93',5993,function(_fx,hit,kick,shake){_fx(hit,kick,shake);if(!G||curW()!=='shotgun'||!fOn('sgSpread'))return;G.tracers.pop();const R=tune('sgR');
 const pts=[[mx,my]];for(let i=0;i<8;i++){const a=i/8*Math.PI*2+0.2,r=R*(i%2?0.55:0.85);pts.push([mx+Math.cos(a)*r,my+Math.sin(a)*r])}
 for(const[x,y]of pts){G.tracers.push({x:760,t:0,tx:x,ty:y,gold:false,thin:true});G.fx.push({k:'puff',x,y,t:0})}});

// the shooting range draws its own HUD: put the scope up there too
PIPES.wHUD.around('059_rifle-steady-shot-line-em-up-shotgun-9-p#94',5994,function(_w,g){if(G&&G.range&&RS.on&&G.W){rsScope(g);const ox=mx,oy=my;mx=-9999;my=-9999;try{return _w(g)}finally{mx=ox;my=oy}}return _w(g)});


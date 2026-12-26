/* ---------- Knock-backs v3 (approved Dec 13/14) ----------
   Shotgun, rifle and full-charge bow kills blow outlaws straight back, away from you. They bounce off the town buildings (which jolt and
   shed dust), break barrels, crates, hay, troughs and sandbags (the wreck stays; some drop a power-up that floats up), and knock into other
   outlaws (1 damage, off their feet). High-up outlaws fall and land with a dust cloud. Hit-stop, shake and a matching sound on every impact. */
/** KBW.w = which kind of bow shot was last (a full-charge 'bow3' knocks outlaws back; a weaker one doesn't). */
let KBW={w:null};
PIPES.bowLoose.around('058_knock-backs-v3-approved-dec-13-14#79',5879,function(_bl){const lv=G&&G.W&&G.W.bw?G.W.bw.lvl:0;_bl();KBW.w=lv===3?'bow3':'bow'});
/** Knock-back sounds: thump (on the ground / a body), crack (something breaking), bump (a wall). Each can be switched off. */
const kbSnd={thump(b){if(!fOn('kbSnd'))return;tone(b?70:110,b?0.26:0.16,'sine',b?0.32:0.2,38);noise(b?0.2:0.12,b?380:500,b?0.32:0.2)},
 crack(){if(!fOn('kbSnd'))return;noise(0.2,2600,0.24);tone(240,0.08,'square',0.05,110);setTimeout(()=>noise(0.12,1400,0.12),60)},
 hay(){if(fOn('kbSnd'))noise(0.45,1500,0.14)},splash(){if(!fOn('kbSnd'))return;noise(0.45,900,0.16);tone(520,0.22,'sine',0.05,180)},
 creak(){if(fOn('kbSnd'))tone(76,0.7,'sawtooth',0.05,54)},body(){if(!fOn('kbSnd'))return;tone(95,0.18,'sine',0.26,50);noise(0.1,700,0.18)}};
/** Props that break when an outlaw is knocked into them. */
const KB_BREAK={barrel:1,crate:1,crateStack:1,hay:1,trough:1,sandbags:1};
/** Every impact: a hit-stop and a shake (bigger for big hits). */
function kbImpact(big){hitStop(fV('kbHS'));G.shake=Math.max(G.shake||0,fV('kbShake')*(big?1:0.6))}
// ---- the town buildings on their own layer, so they can jolt
function stageBlds(){if(!G.kbB){G.kbB=(G.st.bld||[]).map(([k,bx,by,s])=>({k,bx,by,s,w:BLD[k].w*s,h:BLD[k].h*s,base:by+BLD[k].h*s,jolt:0,wob:0}))}return G.kbB}
/** Draws the town background; if a building was just hit, redraws it with that building jolted and wobbling. */
function drawStageBg__core(g){if(!G.st.bld||!G.st.bld.length||G.st.type==='interior'||!stageBlds().some(b=>b.jolt>0||b.wob>0)){g.drawImage(G.bg,0,0);return}
 if(!G.bgNB)G.bgNB=renderBg(Object.assign({},G.st,{bld:[]}),true);g.drawImage(G.bgNB,0,0);const t=performance.now()/1000;
 for(const b of stageBlds()){g.save();g.translate(b.bx+b.w/2+Math.sin(t*70)*b.jolt*5,b.base);if(b.wob)g.rotate(Math.sin(t*11)*b.wob*0.035);g.drawImage(SP.bld[b.k],-b.w/2,-b.h,b.w,b.h);drawSign(g,BLD[b.k],-b.w/2,-b.h,b.s);g.restore()}}
// ---- props: a wreck that stays; jolts for the ones that don't break
function kbWreck(g,k,x,y,sc){const s=SP.p[k];if(!s)return;const w=s.width*sc,h=s.height*sc;g.imageSmoothingEnabled=false;
 if(k==='hay'){g.drawImage(s,x-w*0.12,y-h*0.42,w*1.24,h*0.42);g.strokeStyle='#e8c860';g.lineWidth=Math.max(1,sc*0.5);for(let i=0;i<16;i++){const a=x+((i*37)%100)/100*w*1.6-w*0.3,b=y-((i*13)%10)*0.4*sc;g.beginPath();g.moveTo(a,b);g.lineTo(a+(i%2?6:-6)*sc*0.4,b-2*sc*0.4);g.stroke()}return}
 if(k==='trough'){g.fillStyle='rgba(111,176,216,0.55)';g.beginPath();g.ellipse(x+w/2,y+2,w*0.75,h*0.32,0,0,7);g.fill();g.save();g.translate(x,y);g.rotate(0.06);g.drawImage(s,0,0,s.width*0.55,s.height,0,-h,w*0.55,h);g.restore();g.save();g.translate(x+w*0.6,y);g.rotate(-0.16);g.drawImage(s,s.width*0.6,0,s.width*0.4,s.height,0,-h,w*0.4,h);g.restore();return}
 if(k==='sandbags'){g.drawImage(s,0,s.height*0.45,s.width,s.height*0.55,x,y-h*0.55,w,h*0.55);g.fillStyle='#c9b48a';g.beginPath();g.ellipse(x+w*0.55,y,w*0.35,3*sc*0.4,0,0,7);g.fill();return}
 const keep=k==='crateStack'?0.5:0.42,top=y-h*keep;g.save();g.beginPath();g.moveTo(x-2,y+2);g.lineTo(x-2,top);for(let i=0;i<=8;i++)g.lineTo(x+w*i/8,top-((i*5)%3)*sc*0.8);g.lineTo(x+w+2,y+2);g.closePath();g.clip();g.drawImage(s,x,y-h,w,h);g.restore();
 for(let i=0;i<5;i++){const px=x-w*0.3+((i*53)%100)/100*w*1.6,py=y-((i*7)%3)*sc*0.6,pw=Math.max(2,s.width/3)*sc,ph=Math.max(2,s.height/4)*sc;g.save();g.translate(px,py);g.rotate(((i*41)%10)/10*3-1.5);g.drawImage(s,(i*3)%Math.max(1,s.width-2),(i*2)%Math.max(1,s.height-2),Math.max(2,s.width/3),Math.max(2,s.height/4),-pw/2,-ph/2,pw*0.8,ph*0.7);g.restore()}}
// Props: wrecked ones are drawn as wrecks; ones that were bumped jiggle.
PIPES.drawProp.around('058_knock-backs-v3-approved-dec-13-14#80',5880,function(_dp,g,p){const j=p.kbJ||0;if(p.broken){kbWreck(g,p[0],p[1]+(p.kbDx||0),p[2],p[3]);return}if(!j&&!p.kbDx)return _dp(g,p);const r=propRect(p),t=performance.now()/1000;g.save();g.translate((p.kbDx||0)+Math.sin(t*80)*j*3,0);if(j){g.translate(r.x+r.w/2,p[2]);g.rotate(Math.sin(t*40)*j*0.08);g.translate(-(r.x+r.w/2),-p[2])}_dp(g,p);g.restore()});
/** Breaks prop p: a crack, flying pieces, the wreck stays, and some drop a power-up that floats up. */
function kbBreak(p,o){const s=SP.p[p[0]],r=propRect(p),sc=p[3];p.broken=true;kbSnd.crack();kbImpact(true);G.kbP=G.kbP||[];
 for(let i=0;i<10;i++)G.fx.push({k:'puff',x:r.x+rand(0,r.w),y:p[2]-rand(0,r.h*0.6),t:rand(-0.1,0)});
 if(p[0]==='hay'){kbSnd.hay();for(let i=0;i<46;i++)G.kbP.push({k:'straw',x:r.x+Math.random()*r.w,y:p[2]-Math.random()*r.h,vx:(Math.random()-0.3)*260,vy:-120-Math.random()*240,rot:Math.random()*6,vr:(Math.random()-0.5)*16,floor:p[2]+Math.random()*10-4,l:0})}
 else if(p[0]==='trough'){kbSnd.splash();for(let i=0;i<30;i++)G.kbP.push({k:'drop',x:r.x+Math.random()*r.w,y:p[2]-r.h*0.7,vx:(Math.random()-0.5)*240,vy:-160-Math.random()*200,floor:p[2]+Math.random()*8,l:0})}
 const n=p[0]==='hay'?3:8;for(let i=0;i<n;i++){const sw=Math.max(2,Math.round(s.width/3)),sh=Math.max(2,Math.round(s.height/(p[0]==='crateStack'?4:3)));G.kbP.push({k:'shard',img:s,sx:Math.floor(Math.random()*(s.width-sw+1)),sy:Math.floor(Math.random()*(s.height*0.6)),sw,sh,sc,x:r.x+Math.random()*r.w,y:p[2]-r.h*(0.4+Math.random()*0.5),vx:(Math.random()-0.5)*300+(o?o.kb.vx*0.4:0),vy:-160-Math.random()*260,rot:0,vr:(Math.random()-0.5)*18,floor:p[2]+Math.random()*12-4,l:0})}
 // it no longer hides anyone
 for(const sp of G.spawns)if(sp.kind==='pop'&&sp.x>r.x&&sp.x<r.x+r.w&&Math.abs(sp.footY-p[2])<10){sp.gone=true;if(!sp.busy)sp.busy={dead:false,gone:true}}
 for(const e of G.enemies)if(e.sp&&e.sp.gone&&!e.dead){e.occl=null;e.clip=null}
 if(G.phase==='clear'&&Math.random()<fV('kbDrop'))G.pickups.push({type:pickReward(),x:r.x+r.w/2,y:p[2]-r.h-10,t:0,life:9,float:true})}
// ---- start a knock-back when the right weapon finishes an outlaw
function kbWeapon(){if(LASTW==='shotgun')return['shotgun',fV('kbShot')];if(LASTW==='rifle')return['rifle',fV('kbRifle')];if(LASTW==='bow'&&KBW.w==='bow3')return['bow',fV('kbBow')];return null}
/** Which outlaws can be knocked back: in a normal outdoor stage (not the range, the chase or inside the train). */
function kbOk(e){return fOn('knock')&&!G.range&&!G.chase&&!e.jumper&&e.sp&&!e.sp.dyn&&G.st&&G.st.type!=='interior'&&G.st.type!=='chase'}
/** Starts an outlaw's knock-back: he flies straight back from your shot (push = how hard), spinning; outlaws in windows fall into the room or out of high spots. */
function kbStart(e,push,hitX){const ground=e.sp.kind==='ground'||e.sp.kind==='pop';e.d8=null;e.state='kb';e.t=0;e.smooth=true;e.clip=e.sp.kind==='pop'?null:e.clip;e.occl=null;
 if(e.sp.busy===e)e.sp.busy=null;e.lean=0;
 if(ground)e.kb={vx:clamp((e.x-hitX)*1.5,-60,60)+(Math.random()-0.5)*20,vy:-(330+Math.random()*80)*push,vz:(190+Math.random()*50)*push,z:0,rot:0,vr:(Math.random()<0.5?-1:1)*(1+Math.random())*push,a:1,st:'fly'};
 else if(e.sp.kind==='stand'&&fOn('kbFall')){const gy=e.footY>=340?e.footY:360;e.kb={vx:(e.x<480?-1:1)*(60+Math.random()*60),vy:0,vz:120*push,z:gy-e.footY,rot:0,vr:(e.x<480?-1:1)*2.6,a:1,st:'fly',wall:true,high:true};e.footY=gy}
 else{e.kb={vx:0,vy:0,vz:0,z:0,rot:0,vr:0,a:1,st:'room',shrink:1}}}
// A shotgun, rifle or full-charge bow knock-out starts a knock-back instead of the normal fall.
PIPES.killEnemy.around('058_knock-backs-v3-approved-dec-13-14#81',5881,function(_k,e){_k(e);if(e.state!=='dying'||!kbOk(e))return;const w=kbWeapon();if(!w)return;kbStart(e,w[1],mx)});
// ---- physics
function kbStepE(e,dt){const k=e.kb;if(k.st==='room'){k.shrink=Math.max(0.7,k.shrink-dt*0.5);k.a=Math.max(0,k.a-dt*1.6);if(k.a<=0)kbDone(e);return}
 const s=e.s;
 if(k.st==='fly'||k.st==='stagger'){e.x+=k.vx*dt;e.footY+=k.vy*dt;k.z+=k.vz*dt;k.vz-=fV('kbGrav')*dt;k.rot+=k.vr*dt;if(!k.high){if(gs(e.footY)<1.4)k.vy=Math.max(0,k.vy);e.s=Math.max(1.2,gs(e.footY))*(e.k||1)}
  if(k.z<=0){k.z=0;if(k.vz<-200){const big=k.high&&!k.landed;k.landed=true;k.vz*=-fV('kbBounce');kbSnd.thump(big);if(big)kbImpact(true);for(let i=0;i<(big?14:6);i++)G.fx.push({k:'puff',x:e.x+rand(-30,30)*(big?1.6:1),y:e.footY-rand(0,10),t:rand(-0.1,0),big:big?1:0})}
   else{k.vz=0;const f=Math.exp(-6*dt);k.vx*=f;k.vy*=f;k.vr*=f;if(Math.hypot(k.vx,k.vy)<18){if(k.st==='stagger'){e.state='active';e.kb=null;e.lean=0;e.t=0;e.s=gs(e.footY)*(e.k||1);return}k.st='down';k.dt=0}}}
  // into a building front
  if(fOn('kbBld')&&!k.wall&&k.vy<0)for(const b of stageBlds()){if(e.footY<=b.base+3&&e.footY>b.base-40&&e.x>b.bx+4&&e.x<b.bx+b.w-4){k.wall=true;e.footY=b.base+3;b.jolt=1;if(b.k==='tower'){b.wob=1;kbSnd.creak()}kbSnd.thump(true);kbImpact(true);
    for(let i=0;i<12;i++)G.fx.push({k:'puff',x:e.x+rand(-20,20),y:e.footY-k.z-rand(0,12*s),t:rand(-0.1,0)});G.kbP=G.kbP||[];for(let i=0;i<14;i++)G.kbP.push({k:'grit',x:e.x+(Math.random()-0.5)*b.w*0.5,y:b.by+6+Math.random()*10,vy:60+Math.random()*70,l:0});
    k.vy=Math.abs(k.vy)*0.12;k.vx*=0.2;k.vr=(k.vr>0?-1:1)*1.2;k.vz=Math.min(k.vz,0);break}}
  // into a prop
  if(fOn('kbProps')||true)for(const p of G.props){if(p.broken)continue;const r=propRect(p),cx=r.x+r.w/2+(p.kbDx||0);if(Math.abs(e.footY-p[2])<14&&Math.abs(e.x-cx)<r.w/2+3*s&&k.z<r.h&&k.lastP!==p){k.lastP=p;
    if(fOn('kbProps')&&KB_BREAK[p[0]]){kbBreak(p,e);k.vx*=0.4;k.vy*=0.4;k.vz=Math.max(k.vz,190);k.vr*=1.3}
    else{p.kbJ=1;p.kbDx=(p.kbDx||0)+Math.sign(k.vx||1)*10;kbSnd.thump(true);kbImpact(false);for(let i=0;i<8;i++)G.fx.push({k:'puff',x:cx+rand(-20,20),y:p[2]-rand(0,8),t:rand(-0.1,0)});k.vx*=-0.3;k.vy*=-0.2;k.vz=Math.max(k.vz,110)}}}
  // into another outlaw
  if(fOn('kbOut')&&k.st==='fly')for(const q of G.enemies){if(q===e||q.dead||q.kb||q.jumper||(q.state!=='active'&&q.state!=='appear')||!(q.sp.kind==='ground'))continue;if(Math.abs(e.x-q.x)<7*s&&Math.abs(e.footY-q.footY)<16&&k.z<16*s){
    kbSnd.body();kbImpact(false);for(let i=0;i<6;i++)G.fx.push({k:'puff',x:(e.x+q.x)/2+rand(-15,15),y:q.footY,t:0});damageEnemy(q,1,q.x,q.footY-10*q.s);
    if(q.state==='kb'){q.kb.vx=k.vx*0.75;q.kb.vy=k.vy*0.85;q.kb.vz=170}else if(!q.dead&&q.state!=='dying'){q.state='kb';q.smooth=true;if(q.sp.busy!==q){}q.kb={vx:k.vx*0.75,vy:k.vy*0.85,vz:170,z:0,rot:0,vr:(k.vx>0?1:-1)*2.4,a:1,st:'stagger'};pop('-1',q.x,eTop(q)-10,'#ff8a6a',20)}
    else if(q.state==='dying'&&!q.kb&&kbOk(q)){kbStart(q,0.8,e.x);q.kb.vx=k.vx*0.75;q.kb.vy=k.vy*0.85}
    k.vx*=-0.28;k.vy*=0.3;k.vz=Math.max(k.vz,120)}}
  if(!k.wall&&!k.high&&e.footY<fV('kbFade'))k.a=Math.max(0,k.a-dt*1.8);if(k.a<=0)kbDone(e)}
 else if(k.st==='down'){k.dt+=dt;k.rot+=((k.rot>=0?1.45:-1.45)-k.rot)*Math.min(1,dt*8);if(k.dt>1.4)k.a=Math.max(0,k.a-dt*1.5);if(k.a<=0)kbDone(e)}}
/** The knock-back is over: the outlaw is gone and his spot is free. */
function kbDone(e){e.dead=true;e.state='dying';if(e.sp.busy===e)e.sp.busy=null}
// (This file used to change how some outlaws behave here; that code moved to game/systems/OutlawBehaviours.js, OUTLAW_OVERRIDES.)

// building jolts, prop jolts and loose bits
PIPES.update.after('058_knock-backs-v3-approved-dec-13-14#83',5883,function(rdt){if(!G||MODE!=='play')return;const dt=Math.min(0.05,rdt);
 for(const b of G.kbB||[]){b.jolt=Math.max(0,b.jolt-dt*3.2);b.wob=Math.max(0,b.wob-dt*0.9)}for(const p of G.props||[])if(p.kbJ)p.kbJ=Math.max(0,p.kbJ-dt*4);
 for(const p of G.kbP||[]){p.l+=dt;if(p.k==='shard'){p.vy+=950*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;if(p.y>p.floor){p.y=p.floor;p.vy*=-0.25;p.vx*=0.55;p.vr*=0.5;if(Math.abs(p.vy)<30)p.vy=0}}
  else if(p.k==='straw'){if(p.y<p.floor){p.vy+=420*dt;p.vx*=Math.exp(-2*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;if(p.vy>60)p.vy=60+Math.sin(p.l*9)*10}else p.y=p.floor}
  else if(p.k==='drop'){if(p.y<p.floor){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}else if(p.k==='grit'){p.y+=p.vy*dt}}
 if(G.kbP)G.kbP=G.kbP.filter(p=>p.k==='shard'?p.l<12:p.k==='grit'?p.l<1.1:p.l<6)});
// ---- drawing: flying, sliding, lying; shards and straw over the street
PIPES.drawEnemy.around('058_knock-backs-v3-approved-dec-13-14#84',5884,function(_d,g,e){if(!(e.state==='kb'&&e.kb))return _d(g,e);const k=e.kb;if(k.a<=0)return;const s=e.s,spr=(e.tall?SP.enemyNH:SP.enemy)[e.tier].stand;g.save();g.globalAlpha=k.a;
 if(k.st==='room'){if(e.clip){g.beginPath();g.rect(e.clip.x,e.clip.y,e.clip.w,e.clip.h);g.clip()}const sc=s*k.shrink;drawSpr(g,spr,e.x-6*sc,e.footY-18*sc-(1-k.shrink)*30,12*sc,18*sc,true);g.restore();return}
 g.fillStyle='rgba(60,30,10,0.25)';g.beginPath();g.ellipse(e.x,e.footY,Math.max(0.5,Math.abs(6*s*(1-Math.min(0.6,k.z/300)))),Math.max(0.5,Math.abs(1.6*s)),0,0,7);g.fill();
 g.translate(e.x,e.footY-k.z-9*s);g.rotate(k.rot);drawSpr(g,spr,-6*s,-9*s,12*s,18*s,true);g.restore()});
// Flying pieces of broken props are drawn over the cover.
PIPES.drawCover.around('058_knock-backs-v3-approved-dec-13-14#85',5885,function(_dc,g,GG){if(GG===G&&G&&G.kbP&&G.kbP.length){g.save();
 for(const p of G.kbP){if(p.k==='shard'){g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.imageSmoothingEnabled=false;g.drawImage(p.img,p.sx,p.sy,p.sw,p.sh,-p.sw*p.sc/2,-p.sh*p.sc/2,p.sw*p.sc,p.sh*p.sc);g.restore()}
  else if(p.k==='straw'){g.strokeStyle='#e8c860';g.lineWidth=2;g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.beginPath();g.moveTo(-5,0);g.lineTo(5,0);g.stroke();g.restore()}
  else if(p.k==='drop'){g.fillStyle=p.y<p.floor?'rgba(111,176,216,0.9)':'rgba(111,176,216,0.4)';g.fillRect(p.x,p.y,3,p.y<p.floor?4:2)}
  else if(p.k==='grit'){g.fillStyle=`rgba(150,110,70,${0.7*(1-p.l/1.1)})`;g.fillRect(p.x,p.y,3,3)}}g.restore()}return _dc(g,GG)});
// new stage: fresh buildings and props state
PIPES.startStage.around('058_knock-backs-v3-approved-dec-13-14#86',5886,function(_ss,...a){const r=_ss(...a);if(G){G.kbB=null;G.bgNB=null;G.kbP=[];G.props=(G.props||[]).map(p=>p.slice())}return r});


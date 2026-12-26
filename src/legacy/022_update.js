/* ---------- update ---------- */
/**
 * THE MAIN UPDATE — one 1/60 s step of the game (rdt = real seconds, scaled by the 'speed' tuning).
 * First the screens that aren't play: the Wanted poster, the claimed poster (with its thud and "Yee-haw!"), results,
 * the fail screen (the boss laughs), the title card, the ending, and the 3-2-1 countdown ("Go!" at zero).
 * Then, only while playing and not paused, the stage itself (see the notes inside).
 */
function update__core(rdt){rdt*=tune('speed');
 if(G&&G.tv&&MODE==='play'&&!PAUSED&&!CTRL)tvUpdate(rdt*(G.slow?0.35:1));
 if(G&&G.phase==='done'&&G.boss&&G.boss.dead){G.coverTarget=0;G.dodge=0}
 musicTick();
 if(TOUCH&&(needRotate()||needGate()))return;
 if(MODE==='poster'&&POSTER)POSTER.t+=rdt;
 if(MODE==='claimed'&&POSTER){POSTER.t+=rdt;if(!POSTER.thud&&POSTER.t>=1.05){POSTER.thud=true;setTimeout(yeeHaw,250);tone(90,0.35,'sine',0.5,40);noise(0.18,700,0.5)}}
 if(MODE==='result'&&RESULT)RESULT.t+=rdt;
 if(MODE==='rushResult'&&RUSHRES&&!RUSHRES.won){RUSHRES.t+=rdt;if(RUSHRES.laughAt&&RUSHRES.t>=RUSHRES.laughAt){RUSHRES.laughAt=0;RUSHRES.ld=bossLaugh(RUSHRES.i);RUSHRES.lt=RUSHRES.t}}
 if(MODE==='fail'&&FAIL){FAIL.t+=rdt;if(FAIL.laughAt&&FAIL.t>=FAIL.laughAt&&G&&!G.rush){FAIL.laughAt=0;FAIL.ld=bossLaugh(G.i);FAIL.lt=FAIL.t}}
 if(MODE==='title'&&TITLE)TITLE.t+=rdt;
 if(MODE==='ending'&&ENDING)updEnding(rdt);
 if(MODE==='countdown'){CD-=rdt;const n=Math.ceil(CD);if(n!==CDN&&n>0){CDN=n;tone(660,0.12,'square',0.07)}if(CD<=0){MODE='play';G.goT=0.8;SFX.draw()}return}
 if(G&&G.goT>0)G.goT-=rdt;
 if(MODE!=='play'||PAUSED||!G)return;
 // Dead-eye: works out whether it's on this frame (holding Space, or a pop-out run) and slows time to match (ts).
 // dt = game time this step (slowed in Dead-eye); rdt stays real time for things that shouldn't slow down.
 let ts=1;G.slow=false;
 if(TOUCH&&G.chase&&G.phase!=='done'){keys.KeyW=TB.speed}const deCov=!G.chase&&G.coverTarget>0.5;ENGINE.player.sync(G,RUN);if(stepDeadEye(ENGINE.player.get(DeadEye),{held:!!keys.Space,inCover:deCov,allowed:G.phase!=='done'&&!dmod('nodeadeye'),drain:tune('deDrain'),dt:rdt})){G.slow=true;ts=tune('deFrz')?0:tune('deSlow')}else if(G.deWas)deSnap();if(G.slow&&!G.deWas)stat('deadeyeUses');if(G.slow)stat('deadeyeSecs',rdt);G.deWas=G.slow;
 if(dbgOn('de'))RUN.deadeye=Math.max(RUN.deadeye,1);
 const dt=rdt*ts;G.t+=dt;
 // Cover slides towards where you're heading; the guns' reloads tick (in real time); the range has its own update.
 if(!G.chase)stepCover(ENGINE.player.get(Cover),rdt,!!G.forceOut);
 SIX.update(SIX_CTX,G.L,G.R,rdt);
 if(G.range){updRange(dt,rdt);return}
 // The stage clock counts down (not between waves or after the boss); at zero: "Time's up!".
 if(G.phase!=='done'&&G.phase!=='wait'&&!dbgOn('inv')){G.time-=dt;if(G.time<=0){G.time=0;failStage("Time's up!");return}}
 if(G.chase){updChase(dt);if(MODE!=='play')return}
 // Every outlaw takes his step; the ones that are gone are removed.
 for(const e of G.enemies)updEnemy(e,dt);
 if(MODE!=='play')return;
 G.enemies=G.enemies.filter(e=>!e.dead);
 // Townspeople run off when freed; cows wander, run, trot or stampede, and new ones wander in on cattle stages.
 for(const c of G.civs){c.t+=dt;if(c.state==='free'||c.state==='bolt'){c.x+=c.dir*(c.state==='bolt'?400:c.s*34)*dt;if(c.x<-120||c.x>W+120)c.state='gone'}else if(c.state==='lost'&&c.t>0.9)c.state='gone';else if(c.state==='ko'&&c.t>1.1){c.state='drag';c.dir=c.x<480?-1:1}else if(c.state==='drag'){c.x+=c.dir*110*dt;if(c.x<-120||c.x>W+120)c.state='gone'}}
 G.civs=G.civs.filter(c=>c.state!=='gone');
 for(const c of G.cows){c.frT+=dt;if(c.frT>(c.state==='wander'?0.4:0.1)){c.frT=0;c.fr^=1}
  if(c.state==='wander'){c.x+=c.dir*c.s*5*dt;c.turn-=dt;if(c.turn<=0||c.x<70||c.x>890){c.dir=c.x<70?1:c.x>890?-1:-c.dir;c.turn=rand(2,5)}}
  else if(c.state==='run'){c.x+=c.dir*420*dt;c.jy=0}else if(c.state==='stampede'){c.x-=560*dt}else if(c.state==='trot'){c.x+=c.dir*150*dt}else if(c.state==='bolt'){c.x+=c.dir*430*dt}else if(c.state==='jump'){c.t+=dt;c.x+=c.vx*dt;c.jy=Math.abs(Math.sin(c.t*3.4))*100;if((c.vx>0&&c.x>W+90)||(c.vx<0&&c.x<-90))c.x=-9999}}
 G.cows=G.cows.filter(c=>c.x>-150&&c.x<W+900);
 if(G.st.cows&&G.cows.filter(c=>c.state==='wander').length<2&&Math.random()<dt*0.2){const c=newCow();c.x=Math.random()<.5?-60:W+60;c.dir=c.x<0?1:-1;G.cows.push(c)}
 // Power-ups float up and away; things in the air (bottles, dynamite) move; the crow thieves.
 for(const p of G.pickups){p.t+=dt;if(p.float&&!p.held){p.y-=40*dt;p.x+=Math.sin(p.t*1.6)*18*dt}}G.pickups=G.pickups.filter(p=>p.float?p.y>-40:p.held||p.t<p.life*tune('life'));
 G.proj=G.proj.filter(p=>p.update(dt*tune('proj')*(tune('ps_'+p.kind)||1))!==false);updThieves(dt);
 if(MODE!=='play')return;
 // Crows fly or scatter; effects, pop text and tracer lines age and disappear.
 for(const c of G.crows){c.fr+=dt;const cd=dt*tune('crow');if(c.state==='fly'&&c.patrol){c.x+=c.vx*cd;c.y=c.baseY+Math.sin(c.fr*3+c.ph)*16;if(c.enter){if(c.x>370&&c.x<590)c.enter=false}else if(c.x<370||c.x>590){c.vx=-c.vx;c.x=clamp(c.x,370,590)}}else if(c.state==='fly'){c.x+=c.vx*cd;c.y+=Math.sin(c.fr*5+c.ph)*40*cd}else{c.x+=c.vx*0.5*cd;c.y+=c.vy*cd}}
 G.crows=G.crows.filter(c=>c.x<W+60&&c.x>-80&&c.y>-40);
 for(const f of G.fx)f.t+=rdt;G.fx=G.fx.filter(f=>f.t<(f.k==='boom'?0.6:f.k==='hat'?1.6:f.k==='strap'?0.8:f.k==='crate'?0.9:0.35));
 for(const p of G.pops)p.t+=rdt;G.pops=G.pops.filter(p=>p.t<1.3);
 for(const t of G.tracers)t.t+=rdt;G.tracers=G.tracers.filter(t=>t.t<0.09);
 // New outlaws appear (game/systems/Spawner.js); a power-up drifts down now and then while clearing the street;
 // a tumbleweed rolls across town stages.
 updSpawner(dt);
 if(G.phase==='clear'){G.pickCD-=dt;if(G.pickCD<=0){G.pickCD=(G.i===2?rand(7,11)/Math.max(0.05,tune('p3')):rand(16,24))/Math.max(0.05,tune('drop'));G.pickups.push({type:pickReward(),x:rand(180,780),y:rand(150,300),t:0,life:7})}}
 if(G.st.type==='town'&&!G.tumble){G.tumbleCD-=dt;if(G.tumbleCD<=0){G.tumble={x:-40,y:rand(380,440),r:0}}}else if(G.tumble){G.tumble.x+=160*dt;G.tumble.r+=dt*6;if(G.tumble.x>W+40){G.tumble=null;G.tumbleCD=rand(8,16)}}
 // After the street is cleared: a short pause, then the boss's Wanted poster. The boss fight itself, and his death
 // animation once he's down; smoke clouds; the train's ticket inspector walking through the carriage.
 if(G.phase==='wait'){G.waitT-=rdt;if(G.waitT<=0){musicDuck(0.15,1);MODE='poster';POSTER={i:G.i,t:0};G.coverTarget=1}}
 if(G.boss&&G.boss.inv>0)G.boss.inv=Math.max(0,G.boss.inv-dt);
 if(G.phase==='done'&&G.boss&&G.boss.dead){G.boss.dt+=rdt;if(G.boss.dieUpd)G.boss.dieUpd(rdt)}
 if(G.smokes){for(const s of G.smokes){s.t+=dt;s.r=Math.min(s.R,s.r+dt*180);s.x+=s.vx*dt}G.smokes=G.smokes.filter(s=>s.t<s.life)}
 if(G.phase==='boss'&&G.boss)G.boss.update(dt*tune('boss'));updTix(dt);
 if(G.st.type==='interior'&&G.phase!=='done'&&G.phase!=='boss'){G.tkT=(G.tkT==null?10:G.tkT)-dt;if(G.tkT<=0&&!G.tk){G.tkT=40;const d=Math.random()<.5?1:-1;G.tk={x:d>0?-70:W+70,dir:d,s:10,footY:560,fr:0,frT:0,said:0};tkSay(false)}}
 if(G.tk){const t=G.tk;t.x+=t.dir*75*dt;t.frT+=dt;if(t.frT>0.22){t.frT=0;t.fr^=1}if(!t.said&&Math.abs(t.x-480)<30){t.said=1;tkSay(false)}if(t.x<-90||t.x>W+90)G.tk=null}
 
 // Boss beaten: after a moment, the claimed poster. Every step: screen shake settles, the red flash and hint fade.
 if(G.phase==='done'){G.doneT-=rdt;if(G.doneT<=0){MODE='claimed';POSTER={i:G.i,t:0,claimed:true,thud:false}}}
 G.shake*=Math.pow(0.02,rdt);G.hurtT=Math.max(0,G.hurtT-rdt);G.hintT=Math.max(0,G.hintT-rdt)}
/**
 * The train chase each step: W rides harder to close the gap, the gap drifts open on its own (faster when the train
 * whistles), kicking up dust hides you, dodging has a cooldown, the camera slides along the train as outlaws are
 * beaten, scenery scrolls past, and if the gap reaches the end, the train gets away ("The train got away!").
 */
function updChase(dt){const c=G.chase,S=keys.KeyS,Wk=keys.KeyW&&!chaseDust();
 const drift=0.025+(c.whistle>0?0.13:0);c.whistle=Math.max(0,c.whistle-dt);
 const pg=c.gap;if(chaseDust()){if(G.phase!=='done')c.gap+=(0.3-c.gap)*Math.min(1,dt*2)}else if(G.phase!=='done')c.gap=clamp(c.gap+(drift-(Wk?0.34:0))*dt,0,1.05);
 G.skid=Math.max(0,(G.skid||0)-dt);if(G.dustT>0)G.dustT=Math.max(0,G.dustT-dt);else if(chaseDust())G.dustM=Math.min(1,(G.dustM||0)+(tune('dustCD')<=0?1:dt/(3*tune('dustCD'))));
 {const hold=chaseDust()&&dustHold(),act=G.enemies.filter(e=>e.state==='active'&&!e.dead);act.sort((a,b)=>a.timer-b.timer);act.forEach((e,i)=>{e.held=chaseDust()&&(hold||i>=2)})}G.dodge=Math.max(0,(G.dodge||0)-dt);G.dodgeCD=Math.max(0,(G.dodgeCD||0)-dt);c.rate=lerp(c.rate||0,dt>0?(c.gap-pg)/dt:0,0.08);
 if(dbgOn('inv')&&G.phase!=='done')c.gap=Math.min(c.gap,0.95);if(c.gap>=1&&G.phase!=='done'){failStage('You lost the train!');return}
 const target=G.phase==='clear'||G.phase==='wait'?Math.min(1,G.kills/G.total):1;if(c.gap<0.6&&c.camProg<target)c.camProg=Math.min(target,c.camProg+0.16*dt);
 c.scroll+=dt*(320+(Wk?120:0));c.clack=(c.clack||0)-dt;if(c.clack<=0){c.clack=0.5;noise(0.04,2200,0.06);tone(95,0.05,'square',0.03);setTimeout(()=>{if(MODE==='play'&&!PAUSED){noise(0.04,1900,0.055);tone(85,0.05,'square',0.027)}},120)}c.bob+=dt*(Wk?12:9);
 c.scenCD-=dt;if(c.scenCD<=0){c.scenCD=rand(0.35,0.9);const y=rand(352,520);c.scen.push({k:pick(['cactus','rock','cactus','tumble']),x:W+60,y,s:2+(y-352)/40})}
 for(const s of c.scen)s.x-=dt*(250+s.s*120);c.scen=c.scen.filter(s=>s.x>-120);
 for(const e of G.enemies){if(e.state!=='dying'&&e.sp.dyn){const g=geom(e.sp);if(g.x<30||g.x>930){e.dead=true;e.sp.busy=null;G.spawned--}}}}


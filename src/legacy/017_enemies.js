/* ---------- enemies ---------- */
// outlaw colours unlock by stage: green 1, blue 2, orange 3, yellow 4, red 5
/** Keeps early stages gentle: before stage 5 a red outlaw becomes blue, and on stage 1 a blue becomes green (not at the range). */
function stageTier(t){if(!G||G.range)return t;if(t==='red'&&G.i<4)t='blue';if(t==='blue'&&G.i<1)t='green';return t}
/**
 * Creates an outlaw at spawn point sp of a given colour (tier). opt.force = keep that colour even on early stages;
 * opt.stand = standing in the open; opt.x = a starting x. Sets his health (+1 with the "tough" modifier), state
 * ('appear', rising up), bullet holes, facing, and the details of where he stands, then his shot timer.
 */
function makeEnemy__core(sp,tier,opt){opt=opt||{};tier=opt.force?tier:stageTier(tier);const e={sp,tier,hp:HP[tier]+(dmod('tough')?1:0),kind:sp.kind,state:'appear',t:0,rise:0,holes:[],dir:Math.random()<.5?1:-1,fr:0,frT:0,stand:!!opt.stand,captive:null,hidden:0,dead:false};
 if(sp.dyn)Object.assign(e,geom(sp));else{e.x=sp.x;e.footY=sp.footY;e.s=sp.s;e.clip=sp.clip||null;e.occl=sp.occl||null;e.hideDist=sp.hideDist||0}
 if(sp.kind==='ground'){e.footY=sp.y;e.s=sp.s;e.clip=null;e.occl=null;e.hideDist=0;e.x=opt.x!=null?opt.x:(e.dir>0?sp.path[0]:sp.path[1]);e.patrol=!e.stand}
 e.tmax=e.timer=tune('ring')*rand(3,4.4)*TM[tier]*(opt.fast?0.75:1)*(G&&G.chase?1.4:1)*(dmod('quick')?0.75:1);e.vf=rand(88,150);e.vfm=rand(0.92,1.08);e.bottle=G&&G.i>=2&&!G.chase&&Math.random()<0.2;if(e.bottle){e.tier='orange';e.hp=1}e.tall=e.hatOn=!!G&&!G.chase&&(!e.clip||e.clip.y<=5)&&Math.random()<(G.i===2?0.7:0.25)*tune('hat');sp.busy=e;e.band=e.tier==='blue'?1:e.tier==='red'?2:0;return e}
/**
 * Shooting an outlaw's hat off: if he's wearing one and the shot is in the hat's area (and inside his window), the hat
 * flies off and you earn $250 (× combo). Returns true if the hat was hit.
 */
function hatHit(e,x,y){if(!e.hatOn)return false;const top=eTop(e),s=e.s;if(Math.abs(x-e.x)>2.6*s||y<top-4.6*s||y>top+1.4*s)return false;if(e.clip&&(x<e.clip.x||x>e.clip.x+e.clip.w||y<e.clip.y||y>e.clip.y+e.clip.h))return false;
 e.hatOn=false;const hp=Math.round(250*cm()*tune('ptsK'));G.score+=hp;SFX.ping();stat('hatsShot');pop('Hat trick! +'+hp,e.x,top-5*s-10,'#f2c94c',20);G.fx.push({k:'hat',x:e.x,y:top-1.5*s,s,vx:rand(-120,120),vy:-380,col:TIERS[e.tier].hat,band:TIERS[e.tier].band,t:0});G.pickups.push({type:pickReward(),x:e.x,y:top-30,t:0,life:99,float:true});e.stun=2;return true}
/** The top of an outlaw's head on screen: lower while he's lying down (prone), and lower the more he's ducked (rise < 1). */
function eTop__core(e){if(e.prone)return e.footY-7.5*e.s;return e.footY-18*e.s+(1-e.rise)*e.hideDist}
/** An outlaw's hit box: his body from head to feet, 10 game pixels wide at his size, cut to his window if he's in one. */
function enemyRect(e){if(e.prone)return proneRect(e);const top=eTop(e);let r={x:e.x-5*e.s,y:top,w:10*e.s,h:e.footY-top};if(e.clip){const x0=Math.max(r.x,e.clip.x),y0=Math.max(r.y,e.clip.y),x1=Math.min(r.x+r.w,e.clip.x+e.clip.w),y1=Math.min(r.y+r.h,e.clip.y+e.clip.h);r={x:x0,y:y0,w:x1-x0,h:y1-y0}}if(e.occl!=null)r.h=Math.min(r.h,e.occl-r.y);return r}
/** True if an outlaw can be shot: up and shooting, or more than halfway up (or down) while appearing or ducking. */
function hittable(e){return(e.state==='active'||((e.state==='appear'||e.state==='hide')&&e.rise>0.5))&&!e.dead}
/** One frame of an outlaw's behaviour (the state machine in game/systems/OutlawBehaviours.js). */
function updEnemy__core(e,dt){OUTLAW_AI.step(OUTLAW_CTX,e,dt)} // states and overrides: game/systems/OutlawBehaviours.js
/** Whether outlaws can hit you: out of cover (more than halfway out), or on the train, close to it and not dodging. */
function playerExposed__core(){if(G.chase)return G.chase.gap<0.5&&!(G.dodge>0);return G.coverT<0.5}
/** Whether you can shoot: less than 30% into cover (always on the train chase). */
function canShoot__core(){return G.chase?true:G.coverT<0.3}
/**
 * An outlaw fires. If he was holding a hostage, the hostage is lost (or the cow bolts). A Bottle Slinger throws a bottle
 * instead. Otherwise: his gunshot and muzzle flash, then if you're exposed you're hit, or the shot ricochets off your cover.
 */
function enemyFire__core(e){if(e.captive&&e.captive.state==='held'){const c=e.captive;c.t=0;e.captive=null;c.captor=null;if(c.cow){c.state='bolt';c.dir=c.x<480?-1:1;mooSad();pop('The cow ran off!',c.x,civTop(c)-20,'#d6332a',22)}else{c.state='lost';stat('hostagesTaken');pop('The hostage was taken!',c.x,civTop(c)-20,'#d6332a',22);setTimeout(()=>ohNo(c.k,c.x,civTop(c)-55),150)}}if(e.bottle&&G.phase!=='done'){throwBottle(e);return}SFX.eshot();G.fx.push(e.prone?{k:'flash',x:e.x+e.dir*3.5*e.s,y:e.footY-(Math.random()<0.5?6:1.5)*e.s,t:0}:{k:'flash',x:e.x+(e.dir>0?6:-6)*e.s,y:eTop(e)+10.5*e.s,t:0});if(playerExposed())hurt(1,'outlaw');else ricochet()}
/** A shot that missed you: a ping and a spark on your cover (or "Dodged!" on the train). */
function ricochet__core(){if(G.chase&&G.dodge>0){pop('Dodged!',480,360,'#f2c94c',24);return}SFX.ping();const top=G.chase?400:468-G.coverT*250;G.fx.push({k:'spark',x:rand(200,760),y:top+rand(0,20),t:0})}
/**
 * You're hit for n hearts (from src = what hit you). Two hits within 4 seconds flash DUCK FOR COVER. Then (unless
 * debug invincibility is on) the combo breaks and hearts come off. The damage setting ('dmg') scales each hit; fractions
 * are saved up until they make a whole heart (at half damage, every second hit costs one). The screen shakes and
 * flashes red, a "-1" pops up,
 * and at zero hearts the stage fails (or the mode's own onDown runs, e.g. the Hotel's "Evicted!").
 */
function hurt__core(n,src){if(G.phase==='done'||(MODE!=='play'&&!G.isHost))return;{const now=performance.now()/1000;G.hurtLog=(G.hurtLog||[]).filter(t=>now-t<4);G.hurtLog.push(now);if(G.hurtLog.length>=2&&!G.chase&&G.st.cover!=="horse"){G.flashD=1.8;G.hurtLog=[]}} // repeated hits: flash DUCK FOR COVER
G.dmg=G.dmg||{};const sk=src||'outlaw';G.dmg[sk]=(G.dmg[sk]||0)+n;if(dbgOn('inv')){pop('Invincible',480,290,'#9fd0e8',22);return}comboBreak();if(tune('dmg')!==1){G.dmgAcc=(G.dmgAcc||0)+n*tune('dmg');n=Math.floor(G.dmgAcc+1e-6);G.dmgAcc-=n;if(n<=0)return}G.hp=Math.max(0,G.hp-n);G.hurtT=0.5;G.shake=11;SFX.hurt();pop('-'+n,480,290,'#d6332a',32);if(G.hp<=0){if(G.onDown)G.onDown();else failStage('You were gunned down!')}}
/**
 * An outlaw takes damage at (x, y): a mid-air Jumper dodges instead. Otherwise his health drops, a bullet hole is
 * added where you hit him, and either he goes down (a death cry and killEnemy) or he grunts; a bandolier he wears is
 * shot off first, as extra protection.
 */
function damageEnemy__core(e,dmg,x,y){if(e.jumper&&!e.jumped){jumperDodge(e);return}e.hp-=dmg;const u=(x-e.x)/e.s*(e.dir<0?-1:1),v=(y-eTop(e))/e.s;e.holes.push({u,v});SFX.hit();if(e.hp<=0){deathCry(e.vf,e.vfm);killEnemy(e)}else{grunt(e.vf,e.vfm);if(e.band>0){e.band--;const s=e.s,top=eTop(e);G.fx.push({k:'strap',x:e.x,y:top+8*s,s,t:0,vx:rand(-60,60),flip:e.band%2?1:-1});noise(0.06,3000,0.08)}if(e.state==='active'){e.timer+=2;e.tmax=Math.max(e.tmax,e.timer)}}}
/**
 * THE COMBO. G.combo counts hits in a row. CT(k) = how many hits reach tier k (k × 'cHits', the tuning for hits per
 * tier). cm() = the current multiplier: ×1, then ×2, ×3, ×4, ×5 as the count passes each tier.
 */
function CT(k){return k*Math.max(1,Math.round(tune('cHits')))}
function cm(){const c=G.combo||0;return c>=CT(4)?5:c>=CT(3)?4:c>=CT(2)?3:c>=CT(1)?2:1}
/** A power-up's combo boost: jumps straight to the next tier (with its jingle), or just says "Combo x5!" if already at the top. */
function comboUp(){const m0=cm();if(m0>=5){pop('Combo x5!',480,236,'#f2c94c',24);return}G.combo=CT(m0);const m1=cm();G.comboPop=0.6;comboTune(m1);pop('Combo x'+m1+'!',480,236,'#f2c94c',26)}
// a note per hit that climbs toward the next tier; a little tune when the tier goes up
/**
 * Combo sounds. comboNote: a note per hit, climbing towards the next tier (the pitch rises a step each hit).
 * comboTune: a little four-note jingle when a new tier is reached (higher for higher tiers).
 */
function comboNote(m,c){try{const N=Math.max(1,CT(1)),k=m>=5?N:((c-CT(m-1))%N)+1;tone(392*Math.pow(2,((m-1)*N+k)/(N*5)),0.07,'triangle',0.06)}catch(e){}}
function comboTune(m){try{const b=440*Math.pow(2,(m-1)/5);[0,4,7,12].forEach((s,i)=>setTimeout(()=>tone(b*Math.pow(2,s/12),0.09,'square',0.06),i*70))}catch(e){}}
/** A hit that counts for the combo: one more in the count; reaching a new tier pops "Combo x3!" with its jingle, otherwise a note. Records the best combo. */
function comboHit(){const m0=cm();G.combo=(G.combo||0)+1;const m1=cm();statMax('maxTier',m1);statMax('maxCombo',G.combo);G.comboHitPop=0.25;if(m1>m0){G.comboPop=0.6;comboTune(m1);pop('Combo x'+m1+'!',480,236,'#f2c94c',26)}else comboNote(m1,G.combo)}
/** A miss: drops the combo one tier ("Combo down to x2"), or at ×2 or less, resets it ("Combo broken"). */
function comboBreak(){const m=cm();if(m>=2){G.comboBreak=0.5;pop(m>2?'Combo down to x'+(m-1):'Combo broken',480,236,'#d6332a',20);G.combo=CT(m-2)}else G.combo=0}
/**
 * An outlaw goes down: counted, his money paid (× combo, unless he's worth nothing), +2 seconds on the clock, the pop
 * text, any hostage he held is rescued, and a red outlaw sometimes drops a power-up.
 */
function killEnemy__core(e){e.state='dying';e.t=0;G.kills++;stat('kill_'+e.tier);const kp=e.noPts?0:Math.round(PTS[e.tier]*cm()*tune('ptsK'));G.score+=kp;G.time+=2;if(kp)pop('+$'+kp,e.x,eTop(e)-12,'#fff1b0',20);if(e.captive)rescue(e.captive);if(e.tier==='red'&&Math.random()<0.3*tune('drop')&&G.phase==='clear')G.pickups.push({type:pickReward(),x:e.x,y:Math.max(150,eTop(e)),t:0,life:7})}
/** True if a spawn point is clear of the boss bar on the left side of the screen (bosses' helpers mustn't appear behind it). */
function barClear(sp){if(sp.kind==='ground')return sp.path[1]>200;if(sp.dyn)return geom(sp).x-7*geom(sp).s>100;return sp.x-7*sp.s>100}
/** Spawns the boss's helpers: one outlaw of each listed colour at free spots of the listed kinds (clear of the boss bar), sometimes a Jumper. */
function spawnMinions(tiers,kinds,filter){const out=[];for(const t of tiers){const pool=G.spawns.filter(sp=>!sp.busy&&kinds.includes(sp.kind)&&barClear(sp)&&(!filter||filter(sp))&&(!sp.dyn||onScreen(sp)));if(!pool.length)break;if(kinds.includes('ground')&&jumperRoll()){const gp=pool.filter(sp=>sp.kind==='ground');if(gp.length){const j=makeJumper(pick(gp));G.enemies.push(j);out.push(j);continue}}const e=makeEnemy(pick(pool),t,{fast:true,stand:Math.random()<.3});if(e.kind==='ground'&&e.x<100+6*e.s)e.x=100+6*e.s+rand(0,120);G.enemies.push(e);out.push(e)}return out}
/** The spawner's two entry points: spawn one outlaw now (spawnNext), and the wave clock each frame (updSpawner). See game/systems/Spawner.js. */
function spawnNext__core(){return SPAWNER.next(SPAWN_CTX)} // spawn rules: game/systems/Spawner.js
function updSpawner(dt){SPAWNER.update(SPAWN_CTX,dt)} // game/systems/Spawner.js


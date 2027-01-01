/* ---------- civilians, cows, pickups ---------- */
/**
 * Picks which power-up drops, by weighted chance: golden bullets 2, Dead-eye 2, star 1.2, clock 1.2, and a heart when
 * you're hurt (much likelier below 7 hearts). E.g. gold is 2 out of the total, so picked about 2/6.4 of the time at full health.
 */
function pickReward(){const opts=[['gold',2],['star',1.2],['time',1.2]];if(deadEyeOn())opts.push(['deadeye',2]);if(G.hp<12)opts.push(['health',G.hp<7?4:2.5]);let tot=opts.reduce((a,o)=>a+o[1],0),r=Math.random()*tot;for(const o of opts){r-=o[1];if(r<=0)return o[0]}return'star'}
/** The top of a townsperson's head (or a cow's back) on screen. */
function civTop(c){return c.cow?c.footY-10*c.s:c.footY-18*c.s}
/** You shot a hostage (or the cow): the combo breaks, -$300, and the hostage falls (the cow bolts). */
function hostageHit(c){comboBreak();G.cbk=true;if(c.captor)c.captor.captive=null;c.captor=null;G.score-=300;c.t=0;if(c.cow){c.state='bolt';c.dir=c.x<480?-1:1;mooSad();pop('You hit the cow! -300',c.x,civTop(c)-16,'#d6332a',20)}else{c.state='ko';tone(110,0.25,'sine',0.4,60);stat('hostagesHit');pop('Hostage knocked out! -300',c.x,civTop(c)-16,'#d6332a',20)}}
/** A hostage is rescued (his captor went down): he runs off and thanks you, +$500 (× combo), +5 seconds, and a free power-up. */
function rescue(c){c.state='free';c.dir=c.x<480?-1:1;setTimeout(()=>c.cow?mooHappy():thankYou(c.k,c.x,c.footY-18*c.s-62),350);G.saved++;stat('hostagesSaved');const rp=500*cm();G.score+=rp;G.time+=5;pop('Rescued! +$'+rp,c.x,c.footY-18*c.s-20,'#f2c94c',22);applyPickup(pickReward(),c.x,c.footY-18*c.s-50)}
/** Collects a power-up: coin sound, a stat, its effect through the shared power-up code (shooter/systems/PowerUps.js), and a pop saying what it did. */
function applyPickup(type,x,y){SFX.coin();stat('pu_'+type);const lab={health:'+2 health',gold:'Golden bullets!',deadeye:'Dead-eye +1 bar',star:'Star! +'+tune('starP')+'% stage score',time:'Reload +'+tune('clockR')+'%'+(tune('clockT')>0?' · +'+tune('clockT')+'s':'')}[type];
 ENGINE.player.sync(G,RUN);applyPowerUp(ENGINE.world,ENGINE.player.player,type,PU_CTX);
 pop(lab,x,y,'#fff1b0',22)}
/** A flock of 7 crows flying across the screen from the left (a shot near one scatters it with a "Caw!"). */
function spawnFlock(){for(let k=0;k<7;k++)G.crows.push({x:-40-k*42,y:rand(130,330),vx:rand(230,290),ph:rand(0,6),vy:0,state:'fly',fr:0})}


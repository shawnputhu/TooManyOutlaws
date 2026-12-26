/* ---------- hits ---------- */
/** A shot at (x, y) hitting a cow (only cows standing in front of minY): it runs off (or, in a stampede, keeps going) with a moo. */
function cowHit(x,y,minY){for(const c of G.cows){if(c.footY<minY||c.hitOnce||c.state==='run')continue;const jy=c.jy||0;if(inR(x,y,{x:c.x-8*c.s,y:c.footY-10*c.s-jy,w:16*c.s,h:10*c.s})){const st=c.state;c.hitOnce=true;if(st!=='stampede'){c.state='run';c.dir=c.x<480?-1:1}G.score-=150;G.cowsHit++;comboBreak();G.cbk=true;SFX.moo();pop('-150',c.x,c.footY-10*c.s-jy-14,'#d6332a',20);if(G.boss&&G.phase==='boss'&&G.boss.onCowShot)G.boss.onCowShot();return true}}return false}
/** A crow patrolling the sky, entering from a random side (init = already on screen at the start). */
function spawnPatrolCrow(init){const fromL=Math.random()<.5;G.crows.push({x:init?rand(380,580):(fromL?-30:W+30),y:0,baseY:rand(108,200),vx:(fromL?1:-1)*rand(110,170),ph:rand(0,6),vy:0,state:'fly',fr:rand(0,1),patrol:true,enter:!init})}
/**
 * A Bottle Slinger throws a bottle: it arcs towards you over 1.4 s, then smashes. If you're out of cover when it lands,
 * it hurts you; otherwise it smashes against your cover. You can shoot it out of the air.
 */
function throwBottle__core(e){SFX.click();const x0=e.x+6*e.s*(e.dir<0?-1:1),y0=eTop(e)+8*e.s,tx=rand(300,660),rot=rand(6,10);G.proj.push(makeProj({kind:'bottle',dur:1.4,update(dt){this.t+=dt;if(this.t>=this.dur){noise(0.25,4000,0.3);if(playerExposed()){if(!dbgOn('ammo'))bottled(tx)}else pop('Clink!',tx,380,'#fff8ec',18);return false}return true},pos(){const f=this.t/this.dur;return{x:lerp(x0,tx,f),y:lerp(y0,420,f)-Math.sin(f*Math.PI)*130,sz:22+f*64}},hit(x,y){const p=this.pos();if(Math.abs(x-p.x)<p.sz*0.45+6&&Math.abs(y-p.y)<p.sz*0.7+6){noise(0.25,4500,0.35);for(let k=0;k<6;k++)G.fx.push({k:'spark',x:p.x+rand(-10,10),y:p.y+rand(-10,10),t:0});pop('Smashed!',p.x,p.y-16,'#f2c94c',18);return'kill'}return false},draw(g){const p=this.pos();g.save();g.translate(p.x,p.y);g.rotate(this.t*rot);g.fillStyle='#3a8a3a';rr(g,-p.sz*0.18,-p.sz*0.2,p.sz*0.36,p.sz*0.7,p.sz*0.1);g.fill();g.fillRect(-p.sz*0.07,-p.sz*0.5,p.sz*0.14,p.sz*0.32);g.fillStyle='#c9e8c0';g.fillRect(-p.sz*0.1,-p.sz*0.1,p.sz*0.06,p.sz*0.4);g.restore()}}))}
/** Works out what a shot at (x, y) hits (dmg = its damage; both = both guns fired together). Hit boxes get 10 px of extra room on touch screens. */
function hitAt(x,y,dmg,both){HITPAD=TOUCH?10:0;try{return hitAt0(x,y,dmg,both)}finally{HITPAD=0}}
/**
 * The order things are checked in, front to back (the first thing hit takes the shot):
 * the shooting range's own targets; the ticket inspector on the train ("Tickets only!"); crows; the crow thief; things
 * in the air (bottles, dynamite...); then outlaws nearest the camera first, with the boss slotted in at his depth
 * (outlaws in front of him, then him, then those behind); hostages (hitting one is a penalty); cows; and power-ups.
 * Returns true if the shot hit something that counts.
 */
function hitAt0(x,y,dmg,both){
 if(G.range)return rangeHit(x,y,dmg,both);
 if(G.tk&&inR(x,y,{x:G.tk.x-5*G.tk.s,y:G.tk.footY-18*G.tk.s,w:10*G.tk.s,h:18*G.tk.s})){G.tk.dir*=-1;G.tk.said=1;pop('Careful! Tickets only!',G.tk.x,G.tk.footY-18*G.tk.s-16,'#fff8ec',18);return false}
 for(const c of G.crows){if(c.state==='fly'&&Math.abs(x-c.x)<26&&Math.abs(y-c.y)<18){c.state='scatter';c.vy=-320;caw();pop('Caw!',c.x,c.y-14,'#fff8ec',16);return true}}
 if(thiefHit(x,y))return true;
 for(let k=G.proj.length-1;k>=0;k--){const p=G.proj[k];if(p.hit){let hx=x,hy=y;const hk=tune('projHit');if(hk!==1&&p.pos){const q=p.pos();hx=q.x+(x-q.x)/hk;hy=q.y+(y-q.y)/hk}const r=p.hit(hx,hy,dmg);if(r)stat('shotDown_'+(p.kind||'other'));if(r){if(r==='kill')G.proj.splice(k,1);return true}}}
 if(airShot(x,y))return true;
 const live=G.enemies.filter(e=>hittable(e)).sort((a,b)=>b.footY-a.footY);
 const by=G.boss&&G.phase==='boss'?G.boss.footY:-1;
 for(const e of live){if(e.footY<by)break;if(hatHit(e,x,y))return true;if(inR(x,y,enemyRect(e))){damageEnemy(e,dmg,x,y);return true}}
 if(by>=0&&cowHit(x,y,by))return false;
 if(by>=0&&G.boss.hit(x,y,dmg,both))return true;
 for(const e of live){if(e.footY>=by)continue;if(hatHit(e,x,y))return true;if(inR(x,y,enemyRect(e))){damageEnemy(e,dmg,x,y);return true}}
 HITPAD=0;for(const c of G.civs){if(c.state!=='held')continue;const r=c.cow?{x:c.x-8*c.s,y:c.footY-10*c.s,w:16*c.s,h:10*c.s}:{x:c.x-5*c.s,y:c.footY-18*c.s,w:10*c.s,h:18*c.s};if(inR(x,y,r)){hostageHit(c);return false}}
 if(cowHit(x,y,-1))return false;
 for(let k=G.pickups.length-1;k>=0;k--){const p=G.pickups[k];if(Math.hypot(x-p.x,y-p.y)<30){if(p.crow&&p.crow.p===p){thiefShot(p.crow);return true}applyPickup(p.type,p.x,p.y-20);G.pickups.splice(k,1);return true}}
 return false}


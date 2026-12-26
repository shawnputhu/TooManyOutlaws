/* ---------- test lab: spawn outlaws, run bosses, control what they do ---------- */
const LAB={on:false,open:true,tier:0,spot:0,freeze:false,speed:1,pause:false,step:false,boxes:false,spots:false,bossHP:0,btns:[]};
/** The choices: outlaw colours, which kind of spot to use, and speeds (normal, half, quarter, double). */
const LTIERS=['green','blue','red','yellow'],LSPOTS=['any','window','door','pop','ground','stand'],LSPEEDS=[1,0.5,0.25,2];
/** Spawns an outlaw of the chosen colour at a random free spot of the chosen kind ("No free spot" if there isn't one). */
function labSpawn(){const kind=LSPOTS[LAB.spot];const pool=G.spawns.filter(sp=>!sp.busy&&!sp.bossOnly&&(kind==='any'||sp.kind===kind)&&(!sp.dyn||onScreen(sp)));if(!pool.length){pop('No free '+kind+' spot',480,300,'#d6332a',18);return}
 const e=makeEnemy(pick(pool),LTIERS[LAB.tier],{fast:true});G.enemies.push(e);G.total++;SFX.click()}
/** Skips straight to the boss: removes the outlaws and counts the stage's outlaws as done. */
function labBoss(){if(G.phase==='boss')return;G.enemies.forEach(e=>{e.dead=true;if(e.sp)e.sp.busy=null});G.enemies=[];G.kills=G.total;G.spawned=G.total;G.captors=0;beginBoss()}
/** The Test Lab panel during play (switch on with the ` key): spawn an outlaw (colour, spot), start the boss, make outlaws shoot now, knock all out, freeze them, game speed, pause / step one frame, hit boxes and spawn spots, boss health, and links to Game feel and Tuning. */
function drawLab(g){LAB.btns=[];const x=G.boss&&G.phase==='boss'?94:8,w=196;let y=130;
 const B=(bx,by,bw,lab,cb,on)=>{rr(g,bx,by,bw,24,8);g.fillStyle=on?'#9fd0e8':'rgba(255,248,236,0.92)';g.fill();g.lineWidth=1.5;g.strokeStyle='#24406e';g.stroke();sans(g,lab,bx+bw/2,by+12,11,'#1f2a36','center',800);LAB.btns.push({x:bx,y:by,w:bw,h:24,cb})};
 rr(g,x,y,w,LAB.open?262:30,10);g.fillStyle='rgba(20,26,34,0.85)';g.fill();sans(g,'TEST LAB',x+10,y+15,12,'#9fd0e8','left',800);B(x+w-62,y+3,56,LAB.open?'Hide':'Show',()=>{LAB.open=!LAB.open});if(!LAB.open)return;
 let r=y+32;const half=(w-24)/2,third=(w-28)/3;
 B(x+8,r,half,'Tier: '+LTIERS[LAB.tier],()=>{LAB.tier=(LAB.tier+1)%LTIERS.length});B(x+16+half,r,half,'Spot: '+LSPOTS[LAB.spot],()=>{LAB.spot=(LAB.spot+1)%LSPOTS.length});r+=28;
 B(x+8,r,w-16,'Spawn outlaw',labSpawn);r+=28;
 B(x+8,r,third,LAB.freeze?'Frozen':'Freeze',()=>{LAB.freeze=!LAB.freeze},LAB.freeze);B(x+14+third,r,third,'Shoot now',()=>{for(const e of G.enemies)if(e.state==='active')e.timer=0.02});B(x+20+2*third,r,third,'KO all',()=>{for(const e of G.enemies.slice())if(hittable(e)){e.hp=0;killEnemy(e)}});r+=28;
 B(x+8,r,half,G.phase==='boss'?'Boss: on':'Start boss',labBoss,G.phase==='boss');B(x+16+half,r,half,'Boss HP: '+['full','half','1 hit'][LAB.bossHP],()=>{LAB.bossHP=(LAB.bossHP+1)%3;if(G.boss){G.boss.hp=LAB.bossHP===0?G.boss.max:LAB.bossHP===1?Math.ceil(G.boss.max/2):1}});r+=28;
 B(x+8,r,third,'Speed '+LAB.speed+'×',()=>{LAB.speed=LSPEEDS[(LSPEEDS.indexOf(LAB.speed)+1)%LSPEEDS.length]},LAB.speed!==1);B(x+14+third,r,third,LAB.pause?'Paused':'Pause',()=>{LAB.pause=!LAB.pause},LAB.pause);B(x+20+2*third,r,third,'Step',()=>{LAB.pause=true;LAB.step=true});r+=28;
 B(x+8,r,half,'Hit boxes',()=>{LAB.boxes=!LAB.boxes},LAB.boxes);B(x+16+half,r,half,'Spawn spots',()=>{LAB.spots=!LAB.spots},LAB.spots);r+=28;
 B(x+8,r,half,'Game feel',()=>{PAUSED=true;PAUSEVIEW='feel';FPAGE=0});B(x+16+half,r,half,'Tuning',()=>{PAUSED=true;PAUSEVIEW='tune';TPAGE=0});r+=28;
 sans(g,'Debug cheats and stats: pause › Debug',x+w/2,r+8,10,'#9fd0e8','center',600)}
/** Draws the debug overlays on the scene: outlaws' hit boxes and the spawn spots. */
function labOverlays(g){g.save();g.lineWidth=1.5;
 if(LAB.boxes){HITPAD=fOn('pad')?(TOUCH?fV('padTouch'):fV('padPC')):0;for(const e of G.enemies)if(hittable(e)){const r=enemyRect(e);g.strokeStyle='#7cf07c';g.strokeRect(r.x,r.y,r.w,r.h);if(HITPAD){g.strokeStyle='rgba(124,240,124,0.4)';g.strokeRect(r.x-HITPAD,r.y-HITPAD,r.w+2*HITPAD,r.h+2*HITPAD)}}HITPAD=0;if(G.boss&&G.phase==='boss'&&typeof bossRect==='function'){const r=bossRect(G.boss);if(r){g.strokeStyle='#ff8a7a';g.strokeRect(r.x,r.y,r.w,r.h)}}}
 if(LAB.spots)for(const sp of G.spawns){const c={window:'#9fd0e8',door:'#f2c94c',pop:'#e08a2b',ground:'#7cf07c',stand:'#d07cf0'}[sp.kind]||'#fff';g.strokeStyle=c;g.fillStyle=c;
  if(sp.rect)g.strokeRect(sp.rect.x,sp.rect.y,sp.rect.w,sp.rect.h);else if(sp.path){g.beginPath();g.moveTo(sp.path[0],sp.y||sp.footY);g.lineTo(sp.path[1],sp.y||sp.footY);g.stroke()}else if(sp.x!=null){g.beginPath();g.arc(sp.x,sp.y||sp.footY||0,5,0,7);g.fill()}
  if(sp.busy){g.fillStyle='rgba(255,255,255,0.7)';sans(g,'busy',sp.x||(sp.path&&sp.path[0])||0,(sp.y||sp.footY||0)-10,9,'#fff','center',700)}}
 g.restore()}
// clicks on the lab panel don't fire the guns
function inLab(x,y){if(OVB&&G&&MODE==='play'&&!PAUSED&&x>=OVB.x&&x<=OVB.x+OVB.w&&y>=OVB.y&&y<=OVB.y+OVB.h)return OVB;return LAB.on&&DBG.unlocked&&G&&MODE==='play'&&!PAUSED&&LAB.btns.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
// Clicks and taps on the Lab panel or the stats Hide / Show button are used there instead of firing a shot; the debug pages of the pause menu take clicks too.
PIPES.onLeft.around('043_test-lab-spawn-outlaws-run-bosses-contro#18',4318,function(_ol){const b=inLab(mx,my);if(b){b.cb();SFX.click();return}if(MODE==='play'&&PAUSED&&PAUSEVIEW!=='main'&&PAUSEVIEW!=='controls'){clickUI();return}return _ol()});
PIPES.fireTouch.around('043_test-lab-spawn-outlaws-run-bosses-contro#19',4319,function(_ft,x,y,both){const b=inLab(x,y);if(b){b.cb();SFX.click();return}return _ft(x,y,both)});


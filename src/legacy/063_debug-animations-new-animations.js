/* ---------- Debug › Animations › New animations ----------
   Every new animation, played for real in a stage: pick one and it sets the scene and plays it on a loop.
   You're invincible and the guns don't run dry. ◀ Animations goes back to the list; Replay starts it again. */
const DEMO={cur:null,t:0,i:0,ev:0,btns:[]};
/**
 * Little helpers the demos use: dLane = the ground spot nearest height y; dPut = place an outlaw; dHit = hit an outlaw;
 * dFireAt = fire at (x, y) out of cover; dClear = remove everyone; dWeapon = switch weapon.
 */
function dLane(y){const gp=G.spawns.filter(s=>s.kind==='ground');return gp.slice().sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0]}
function dPut(tier,x,y,kind){const k0=TEST.spot,t0=TEST.tier;TEST.spot=kind||'ground';TEST.tier=tier;const n=G.enemies.length;try{testPlace(x,y)}finally{TEST.spot=k0;TEST.tier=t0}return G.enemies.length>n?G.enemies[G.enemies.length-1]:null}
function dHit(e,dmg){if(!e||e.dead||e.hp<=0)return;const r=enemyRect(e);damageEnemy(e,dmg||1,e.x,r.y+r.h*0.35)}
function dFireAt(x,y){const ox=mx,oy=my;mx=x;my=y;G.coverTarget=0;G.coverT=0;try{wFire()}finally{if(curW()!=='bow'){mx=ox;my=oy}}}
function dClear(){for(const e of G.enemies){e.dead=true;if(e.sp&&e.sp.busy===e)e.sp.busy=null}G.enemies=[];G.civs=[];if(typeof ARROWS!=='undefined')ARROWS.length=0}
function dWeapon(k){testWeapon(k)}
// each demo: stage index, caption, and timed steps [seconds, action]; it loops after len seconds
const DEMOS=[
 {n:'Opening (intro v8)',intro:true,cap:'The opening. It returns here when it ends.'},
 {n:'Red tough guy',st:0,len:11,cap:'Walks up to your cover, warns with "!", staggers when hit, then goes down',s:[[0.3,()=>{dWeapon('six');DEMO.e=dPut('red',300,430)}],[5.2,()=>dHit(DEMO.e)],[7.4,()=>dHit(DEMO.e,9)]]},
 {n:'Blue captor + hostage',st:0,len:8,cap:'A blue outlaw holding a townsperson; shoot him, not them',s:[[0.3,()=>{const sp=dLane(430),cx=420,side=1,e=makeEnemy(sp,'blue',{stand:true,x:cx,force:true});const civ={k:1,cow:false,x:cx+side*12*sp.s,footY:sp.y+2,s:sp.s,state:'held',t:0,dir:side,captor:e};e.captive=civ;e.bottle=false;e.dir=side;G.civs.push(civ);G.enemies.push(e);DEMO.e=e}],[4.6,()=>dHit(DEMO.e,9)]]},
 {n:'Orange: two hits (bandolier)',st:0,len:7,cap:'Takes two hits; the bandolier flies off on the first',s:[[0.3,()=>{DEMO.e=dPut('orange',520,430)}],[2.4,()=>dHit(DEMO.e)],[4.4,()=>dHit(DEMO.e)]]},
 {n:'Yellow jumper: dive and lie down',st:0,len:9,cap:'Jumps in, lands, and lies on his side with the small barrels',s:[[0.3,()=>{const sp=dLane(430);const e=makeJumper(sp,false);G.enemies.push(e);DEMO.e=e}],[6.8,()=>dHit(DEMO.e,9)]]},
 {n:'Knock-back into a barrel',st:0,len:7,cap:'Shotgun knock-back: he flies back, the barrel breaks, he lands in the dust',s:[[0.3,()=>{dWeapon('shotgun');DEMO.e=dPut('green',560,430)}],[1.6,()=>{const r=enemyRect(DEMO.e);dFireAt(DEMO.e.x,r.y+r.h*0.4)}]]},
 {n:'Outlaw knocks into outlaw',st:0,len:7,cap:'A knocked-back outlaw bowls over the one behind him',s:[[0.3,()=>{dWeapon('shotgun');DEMO.e=dPut('green',380,440);DEMO.f=dPut('green',300,420)}],[1.6,()=>{const r=enemyRect(DEMO.e);dFireAt(DEMO.e.x,r.y+r.h*0.4)}]]},
 {n:'Rifle: down the sights, bolt',st:0,len:7,cap:'Down the sights while aiming; between shots the bolt is worked from the side',s:[[0.3,()=>{dWeapon('rifle');FEEL.on.rfSteady=false;DEMO.e=dPut('green',480,420)}],[1.4,()=>dFireAt(470,300)],[3.4,()=>dFireAt(560,330)],[5.4,()=>{FEEL.on.rfSteady=FDEF.on.rfSteady}]]},
 {n:'Rifle: steady shot scope',st:0,len:7,cap:'First click raises the scope; it sways; the next click fires',s:[[0.3,()=>{dWeapon('rifle');FEEL.on.rfSteady=true;DEMO.e=dPut('green',480,430)}],[1.2,()=>{const r=enemyRect(DEMO.e);dFireAt(DEMO.e.x,r.y+r.h*0.3)}],[3.6,()=>{dFireAt(0,0)}]]},
 {n:'Shotgun: down the sights, spread',st:0,len:6,cap:'Down the barrel while aiming, with the nine pellet lines',s:[[0.3,()=>{dWeapon('shotgun')}],[1,()=>dFireAt(420,330)],[3.2,()=>dFireAt(600,300)]]},
 {n:'Reloading in cover',st:0,len:9,cap:'The guns come up bigger and lower down while you reload in cover',s:[[0.2,()=>{dWeapon('shotgun');G.coverTarget=1}],[0.4,()=>{G.W.sg.shells=0;wReload()}],[4.5,()=>{dWeapon('rifle');G.coverTarget=1}],[4.7,()=>{G.W.rf.n=0;wReload()}]]},
 {n:'Bow: aim sweep and quick shots',st:0,len:8,cap:'Follows your aim across the screen; quick taps fire once the arrow is nocked',s:[[0.2,()=>{dWeapon('bow');DEMO.sweep=true}],[3.6,()=>{DEMO.sweep=false;mx=320;my=240;bowStart();bowLoose()}],[3.9,()=>{bowStart();bowLoose()}],[4.3,()=>{bowStart();bowLoose()}],[4.8,()=>{bowStart();bowLoose()}]]},
 {n:'Missed arrows: in front or behind',st:0,len:8,cap:'Misses stick in the wall, the barrel or the ground, at the right depth',s:[[0.2,()=>{dWeapon('bow');DEMO.e=dPut('green',620,470)}],[0.5,()=>{arrowFly(240,250,false);arrowFly(625,440,false);arrowFly(380,420,false);arrowFly(700,300,false)}]]},
 {n:'Purple Wildcard',st:6,len:9,cap:'Purple, but secretly a Greenhorn, Bluecoat, Bottle Slinger or Redeye',s:[[0.3,()=>{dWeapon('six');DEMO.e=dPut('purple',360,470);DEMO.f=dPut('purple',600,470)}],[6,()=>{dHit(DEMO.e,9);dHit(DEMO.f,9)}]]},
 {n:'Chico\'s bindle swing (B)',chico:true,len:8,cap:'Chico swings the sack on its rope; green shirt, poncho flowing'}];
/** Starts demo k: the opening, Chico, or a stage on the test screen with you invincible and unlimited ammo, then plays its steps. */
function demoStart(k){const d=DEMOS[k];DEMO.cur=d;DEMO.k=k;DEMO.t=0;DEMO.i=0;DEMO.sweep=false;
 if(d.intro){DEMO.back=true;introStart();return}
 if(d.chico){if(typeof chicoDemo==='function'){chicoDemo();DEMO.k=k;return}}
 testStart(d.st);TEST.place=false;TEST.noShoot=false;DEMO.inv=DBG.inv;DEMO.ammo=DBG.ammo;DBG.inv=true;DBG.ammo=true;dClear()}
/** Leaves the demo (restoring your Invincible and ammo switches); demoReplay starts it again with the stage reset. */
function demoLeave(){if(DEMO.cur&&!DEMO.cur.intro){DBG.inv=DEMO.inv;DBG.ammo=DEMO.ammo;FEEL.on.rfSteady=FDEF.on.rfSteady}DEMO.cur=null;TEST.on=false;TEST.G=null;if(G&&G.range)G.range=null;MODE='debug';DBG.page='newanim';RS.on=false;try{musicStop(0.3)}catch(e){}}
function demoReplay(){const k=DEMO.k;if(DEMOS[k].chico){demoStart(k);return}dClear();for(const p of G.props)p.broken=false;G.props=(G.st.props||[]).map(p=>p.slice());G.kbP=[];DEMO.t=0;DEMO.i=0;G.coverTarget=0;G.coverT=0}
// After the opening demo, go back to the animations list.
PIPES.introEnd.around('063_debug-animations-new-animations#118',6318,function(_ie){_ie();if(DEMO.back){DEMO.back=false;DEMO.cur=null;MODE='debug';DBG.page='newanim'}});
// Each frame: move the demo's clock (following the Lab speed) and run its next scripted steps when their time comes.
PIPES.update.after('063_debug-animations-new-animations#119',6319,function(rdt){const d=DEMO.cur;if(!d||d.intro||d.chico||MODE!=='play'||!G||!G.test||PAUSED)return;DEMO.t+=Math.min(0.05,rdt)*(LAB.speed||1);
 while(DEMO.i<d.s.length&&DEMO.t>=d.s[DEMO.i][0]){try{d.s[DEMO.i][1]()}catch(e){console.warn(e)}DEMO.i++}
 if(DEMO.sweep){const u=DEMO.t*0.9;mx=480+Math.sin(u)*450;my=220+Math.cos(u*1.3)*150}
 if(DEMO.t>=d.len)demoReplay()});
// while a demo runs, its own bar replaces the Test panels
PIPES.testPanel.around('063_debug-animations-new-animations#120',6320,function(_tp,g){if(!DEMO.cur||!G||!G.test)return _tp(g);TEST.btns=[];const B=(x,y,w,h,lab,cb,col)=>{rr(g,x,y,w,h,8);g.fillStyle=col||'rgba(255,248,236,0.94)';g.fill();g.lineWidth=1.5;g.strokeStyle='#24406e';g.stroke();sans(g,lab,x+w/2,y+h/2,12,'#1f2a36','center',800);TEST.btns.push({x,y,w,h,cb})};
 rr(g,240,92,480,62,12);g.fillStyle='rgba(20,26,34,0.88)';g.fill();sans(g,DEMO.cur.n,480,108,14,'#f2c94c','center',800);sans(g,DEMO.cur.cap,480,128,11,'#f6e7c8','center',600);

 B(14,128,120,26,'◀ Animations',demoLeave,'#9fd0e8');B(14,160,120,26,'Replay',demoReplay);B(14,192,120,26,LAB.speed!==1?'Slow-mo: on':'Slow-mo: off',()=>{LAB.speed=LAB.speed===1?0.35:1},LAB.speed!==1?'#9fd0e8':null)});
// The demo's small panel counts as panel, not a shot.
PIPES.testPanelRect.around('063_debug-animations-new-animations#121',6321,function(_pr,x,y){if(DEMO.cur&&G&&G.test)return x>=14&&x<=134&&y>=128&&y<=218;return _pr(x,y)});
// the list
PIPES.drawDebug.around('063_debug-animations-new-animations#122',6322,function(_dd,g){if(DBG.page==='anims'){_dd(g);button(g,300,370,360,48,'New animations ▶',()=>{DBG.page='newanim'},{size:18,fill:'#f2c94c'});return}
 if(DBG.page!=='newanim')return _dd(g);g.fillStyle='#1f2a36';g.fillRect(0,0,W,H);outlined(g,'New animations',480,40,34,'#f2c94c');
 sans(g,'Each one plays for real in a stage, on a loop. You can\'t be hurt and the guns don\'t run dry.',480,76,13,'#9fd0e8');
 DEMOS.forEach((d,k)=>{const c=k%2,r=Math.floor(k/2),x=90+c*400,y=96+r*54;button(g,x,y,380,44,d.n,()=>demoStart(k),{size:15,fill:d.intro||d.chico?'#f6d68a':'#fff8ec',r:10})});
 button(g,380,494,200,40,'Back',()=>{DBG.page='anims'},{size:16})});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{DEMOS,DEMO,demoStart,demoLeave,demoReplay});


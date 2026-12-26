/* ---------- Test screen (Debug › Test screen) ----------
   Pick a stage; no timer, no waves. Place any outlaw where you click: on the ground, in a window, behind an object, up high or in a door.
   Switch weapons in one tap, grab any power-up, and tune whatever is being tested (Knock-backs, Outlaws, Rifle, Shotgun) right there.
   Leave with ◀ Debug and come back to the same stage, with everything where you left it. */
const TEST={on:false,G:null,place:false,spot:'auto',tier:'green',pu:false,tune:true,group:0,noShoot:true,respawn:false,last:null,btns:[],drag:null};
/** The choices on the test screen: kinds of spot, outlaw colours, tuning groups, and power-ups. */
const TSPOTS=[['ground','Ground'],['window','Window'],['door','Door'],['pop','Behind object'],['stand','Up high']],TTIERS=['green','blue','red','yellow','orange','purple'];
const TGROUPS=['Knock-backs','Outlaws','Rifle','Shotgun'];
const TPU=[['health','Heart'],['gold','Gold bullets'],['deadeye','Dead-eye'],['star','Star'],['time','Clock']];
/** Starts the test screen on stage i: no outlaws, no timer, no waves, shotgun and rifle ready. Kept in TEST.G so you can leave and come back. */
function testStart(i){RUSH=null;DBG.unlocked=true;startStage(i,true,true);MODE='play';CTRL=null;G.test=true;G.enemies.length=0;G.spawnCD=9e9;G.total=9999;G.spawned=0;G.captors=0;G.pickCD=9e9;G.time=999;G.coverTarget=0;G.coverT=0;
 G.W=makeW(['shotgun','rifle']);TEST.on=true;TEST.G=G;LAB.on=false;try{musicStop(0.3)}catch(e){}}
/** Return to / leave the test screen (the stage is kept as it is). */
function testResume(){if(!TEST.G)return;G=TEST.G;MODE='play';TEST.on=true;PAUSED=false}
function testLeave(){TEST.G=G;TEST.on=false;MODE='debug';DBG.page='test';try{musicStop(0.3)}catch(e){}}
/** Switch weapon: six-shooters, or a long gun (paired with the other long gun). */
function testWeapon(k){if(k==='six'){G.W=null;hint('Six-shooters ready');return}G.W=makeW([k,k==='rifle'?'shotgun':'rifle']);G.W.cur=0;hint(WDEF[k].short+' ready')}
// placing an outlaw: snap to the nearest spot of the chosen kind (on the ground, wherever you click along the street)
function testSpotAt(x,y){const sps=G.spawns.filter(sp=>!sp.bossOnly&&!sp.gone);
 for(const k of['window','door','stand']){let best=null,bd=1e9;for(const sp of sps){if(sp.kind!==k)continue;const s=sp.s||3,hw=(k==='window'?8:10)*s,top=sp.footY-(k==='window'?19:27)*s;if(Math.abs(x-sp.x)<=hw&&y>=top&&y<=sp.footY+3*s){const d=Math.abs(x-sp.x);if(d<bd){bd=d;best=sp}}}if(best)return best}
 {let best=null,bd=1e9;for(const sp of sps){if(sp.kind!=='pop')continue;const s=sp.s||4;if(Math.abs(x-sp.x)<=11*s&&y>=sp.footY-30*s&&y<=sp.footY+4){const d=Math.hypot(x-sp.x,y-sp.footY);if(d<bd){bd=d;best=sp}}}if(best)return best}
 {const gr=sps.filter(sp=>sp.kind==='ground');if(gr.length){const best=gr.slice().sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0];if(Math.abs(best.y-y)<=60&&x>=best.path[0]-24&&x<=best.path[1]+24)return best}}
 return null}
/** "Can't do that here": a red message, a flash and a buzz at (x, y). */
function testNo(x,y,msg){pop(msg,clamp(x,250,710),Math.max(170,y-28),'#d6332a',15);G.fx.push({k:'flash',x,y,t:0});try{tone(150,0.12,'square',0.12)}catch(e){}}
function testPlace(x,y){if(TEST.spot==='auto'||!TEST.spot){const sp=testSpotAt(x,y);if(!sp){testNo(x,y,'Can\'t put an outlaw there: try the street, a window, a door or behind cover');return}
  if(TEST.tier==='yellow'&&sp.kind!=='ground'){testNo(x,y,'Yellows only go on the street');return}
  const k0=TEST.spot;TEST.spot=sp.kind;try{testPlace(sp.kind==='ground'?x:sp.x,sp.kind==='ground'?sp.y:(sp.footY||y))}finally{TEST.spot=k0}return}
 const kind=TEST.spot,pool=G.spawns.filter(sp=>sp.kind===kind&&!sp.bossOnly&&!sp.gone);if(!pool.length){pop('No '+TSPOTS.find(s=>s[0]===kind)[1].toLowerCase()+' spot on this stage',480,300,'#d6332a',18);return}
 let sp,e;if(kind==='ground'){sp=pool.slice().sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0];const px=clamp(x,sp.path[0],sp.path[1]);
  if(TEST.tier==='yellow'){e=makeJumper(sp,true);e.x=px}else e=makeEnemy(sp,TEST.tier,{stand:true,x:px,test:true})}
 else{sp=pool.slice().sort((a,b)=>Math.hypot(a.x-x,(a.footY||0)-y)-Math.hypot(b.x-x,(b.footY||0)-y))[0];if(sp.busy&&!sp.busy.dead){const old=sp.busy;old.dead=true}sp.busy=null;e=makeEnemy(sp,TEST.tier==='yellow'?'green':TEST.tier,{test:true})}
 if(TEST.tier!=='yellow'&&e.tier!==TEST.tier)setTier(e,TEST.tier);if(e.tier==='red'&&kind==='ground'&&!e.tough&&fOn('redTough')){/* a red on the ground is always the tough guy */}
 G.enemies.push(e);TEST.last={kind,tier:TEST.tier,x,y};SFX.click()}
// outlaws hold their fire while that box is ticked; respawn the same one after a KO if asked
PIPES.enemyFire.around('060_test-screen-debug-test-screen#95',6095,function(_ef,e){if(G&&G.test&&TEST.noShoot){e.timer=e.tmax=2;return}return _ef(e)});
PIPES.killEnemy.around('060_test-screen-debug-test-screen#96',6096,function(_k,e){_k(e);if(G&&G.test&&TEST.respawn&&TEST.last){const L=TEST.last;setTimeout(()=>{if(G&&G.test&&MODE==='play'){const s=TEST.spot,t=TEST.tier;TEST.spot=L.kind;TEST.tier=L.tier;testPlace(L.x,L.y);TEST.spot=s;TEST.tier=t}},1400)}});
// Each frame on the test screen: keep the clock full, no new waves or hints, and never let the stage end.
PIPES.update.after('060_test-screen-debug-test-screen#97',6097,function(rdt){if(G&&G.test&&MODE==='play'){G.time=999;G.spawnCD=9e9;G.hint=null;G.hintT=0;if(G.phase!=='clear'&&G.phase!=='boss')G.phase='clear'}});
// two panels, clear of the HUD: tools on the left (under the Dead-eye bar), tuners on the right (under the money panel)
function testPanel__core(g){TEST.btns=[];const B=(x,y,w,h,lab,cb,on,col)=>{rr(g,x,y,w,h,8);g.fillStyle=on?(col||'#9fd0e8'):'rgba(255,248,236,0.94)';g.fill();g.lineWidth=1.5;g.strokeStyle='#24406e';g.stroke();sans(g,lab,x+w/2,y+h/2,11,'#1f2a36','center',800);TEST.btns.push({x,y,w,h,cb})};
 const box=(x,yy,lab,on,cb,bw)=>{rr(g,x,yy,14,14,3);g.fillStyle=on?'#9fd0e8':'#3a4a5a';g.fill();g.strokeStyle='#fff8ec';g.lineWidth=1.5;g.stroke();if(on){g.strokeStyle='#1f2a36';g.lineWidth=2.5;g.beginPath();g.moveTo(x+3,yy+7);g.lineTo(x+6,yy+11);g.lineTo(x+11,yy+3);g.stroke()}sans(g,lab,x+20,yy+7,10.5,'#f6e7c8','left',600);TEST.btns.push({x,y:yy-2,w:bw||96,h:18,cb})};
 let X=10,w=210,y=128;rr(g,X,y,w,300,12);g.fillStyle='rgba(20,26,34,0.9)';g.fill();sans(g,'TEST · '+G.st.name,X+10,y+14,12,'#9fd0e8','left',800);B(X+w-66,y+4,60,20,'◀ Debug',testLeave);y+=30;
 TTIERS.forEach((t,k)=>{const bx=X+8+k*39;rr(g,bx,y,35,22,6);g.fillStyle=TIERS[t].shirt;g.fill();g.lineWidth=TEST.tier===t?3:1;g.strokeStyle=TEST.tier===t?'#fff8ec':'#14100c';g.stroke();TEST.btns.push({x:bx,y,w:35,h:22,cb:()=>{TEST.tier=t}})});y+=28;
 B(X+8,y,w-16,46,TEST.place?(TOUCH?'Spawn on tap: ON':'Spawn on click: ON'):(TOUCH?'Spawn on tap: off':'Spawn on click: off'),()=>{TEST.place=!TEST.place},TEST.place,'#f2c94c');sans(g,TEST.place?'street · window · door · behind cover':'turn on, then pick the spot in the scene',X+w/2,y+38,9,'#1f2a36','center',600);y+=54;
 y+=26;
 const cw=curW();[['six','Six'],['shotgun','Shotgun'],['rifle','Rifle'],['bow','Bow']].forEach(([k,l],i)=>B(X+8+i*49,y,45,22,l,()=>testWeapon(k),cw===k));y+=28;
 B(X+8,y,w-16,22,TEST.pu?'Power-ups ◀':'Power-ups ▶',()=>{TEST.pu=!TEST.pu},TEST.pu);
 if(TEST.pu){const px=X+w+6,py=y-60;rr(g,px,py,96,TPU.length*26+10,10);g.fillStyle='rgba(20,26,34,0.9)';g.fill();TPU.forEach(([k,l],i)=>B(px+6,py+6+i*26,84,22,l,()=>applyPickup(k,480,300)))}y+=28;
 box(X+8,y,'Don\'t shoot',TEST.noShoot,()=>{TEST.noShoot=!TEST.noShoot});box(X+108,y,'Freeze',LAB.freeze,()=>{LAB.freeze=!LAB.freeze});y+=19;
 box(X+8,y,'Invincible',DBG.inv,()=>{DBG.inv=!DBG.inv});box(X+108,y,'Infinite ammo',DBG.ammo,()=>{DBG.ammo=!DBG.ammo});y+=19;
 box(X+8,y,'Respawn',TEST.respawn,()=>{TEST.respawn=!TEST.respawn});box(X+108,y,'Hit boxes',LAB.boxes,()=>{LAB.boxes=!LAB.boxes});y+=19;
 box(X+8,y,'Slow-mo',LAB.speed!==1,()=>{LAB.speed=LAB.speed===1?0.35:1});box(X+108,y,'Tuners',TEST.tune,()=>{TEST.tune=!TEST.tune});y+=22;
 B(X+8,y,96,20,'Clear outlaws',()=>{for(const e of G.enemies){e.dead=true;if(e.sp&&e.sp.busy===e)e.sp.busy=null}G.enemies=G.enemies.filter(e=>!e.dead)});
 B(X+108,y,94,20,'Reset props',()=>{G.props=(G.st.props||[]).map(p=>p.slice());G.kbP=[];for(const sp of G.spawns){if(sp.gone){sp.gone=false;if(sp.busy&&sp.busy.gone)sp.busy=null}}});
 if(!TEST.tune)return;
 // tuners for what's being tested: tick boxes and sliders straight from Game feel (the same settings)
 X=742;y=92;rr(g,X,y,w,336,12);g.fillStyle='rgba(20,26,34,0.9)';g.fill();sans(g,'TUNERS',X+10,y+13,12,'#9fd0e8','left',800);
 B(X+w-56,y+3,24,20,'▲',()=>{TEST.sc=Math.max(0,(TEST.sc||0)-1)});B(X+w-30,y+3,24,20,'▼',()=>{TEST.sc=(TEST.sc||0)+1});y+=28;
 TGROUPS.forEach((n,i)=>B(X+8+(i%2)*98,y+Math.floor(i/2)*22,94,18,n,()=>{TEST.group=i;TEST.sc=0},TEST.group===i));y+=46;
 const rows=FROWS.filter(r=>r[2]===TGROUPS[TEST.group]),items=[];rows.forEach(r=>{items.push({r});r[3].forEach(p=>items.push({p,r}))});TEST.sc=Math.min(TEST.sc||0,Math.max(0,items.length-7));
 const bottom=92+336-32;for(const it of items.slice(TEST.sc)){if(y>bottom-18)break;
  if(!it.p){box(X+8,y,it.r[1].length>32?it.r[1].slice(0,31)+'…':it.r[1],FEEL.on[it.r[0]],()=>{FEEL.on[it.r[0]]=!FEEL.on[it.r[0]];feelSave()},w-16);y+=20;continue}
  const p=it.p,k=p[0],v=FEEL.v[k],f=clamp((v-p[2])/(p[3]-p[2]),0,1),sx=X+14,sw=w-28;sans(g,p[1].length>30?p[1].slice(0,29)+'…':p[1],sx,y+4,9.5,'#9fd0e8','left',600);sans(g,(Math.round(v*100)/100)+(p[6]?' '+p[6]:''),X+w-10,y+4,9.5,'#f6e7c8','right',700);
  rr(g,sx,y+11,sw,6,3);g.fillStyle='#3a4a5a';g.fill();rr(g,sx,y+11,sw*f,6,3);g.fillStyle='#9fd0e8';g.fill();g.fillStyle='#fff8ec';g.beginPath();g.arc(sx+sw*f,y+14,6,0,7);g.fill();
  TEST.btns.push({x:sx-6,y:y+4,w:sw+12,h:20,slider:{k,p,sx,sw},cb:()=>{}});y+=26}
 B(X+8,92+336-28,96,22,'Save as defaults',()=>{feelSaveDefaults();pop('Saved',X+60,380,'#9fd0e8',16)});B(X+108,92+336-28,94,22,'Reset group',()=>{for(const r of rows){FEEL.on[r[0]]=FUDEF.on[r[0]];for(const p of r[3])FEEL.v[p[0]]=FUDEF.v[p[0]]}feelSave()})}
/** Dragging a slider in the test panel sets that Game feel value. */
function testSlide(b,x){const{k,p,sx,sw}=b.slider,f=clamp((x-sx)/sw,0,1);FEEL.v[k]=+(Math.round((p[2]+f*(p[3]-p[2]))/p[4])*p[4]).toFixed(3);feelSave()}
/** Which test-panel button is at (x, y), if any; testPanelRect: is (x, y) over any test panel (so it isn't a shot). */
function testHit(x,y){return TEST.on&&G&&G.test&&MODE==='play'&&!PAUSED?TEST.btns.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h):null}
function testPanelRect__core(x,y){return TEST.on&&G&&G.test&&((x>=10&&x<=220&&y>=128&&y<=428)||(TEST.tune&&x>=742&&x<=952&&y>=92&&y<=428)||(TEST.pu&&x>=226&&x<=322&&y>=220&&y<=390))}
// Clicks and taps on the panel press its buttons instead of firing (or place an outlaw when placing).
PIPES.onLeft.around('060_test-screen-debug-test-screen#98',6098,function(_ol){if(TEST.on&&G&&G.test&&MODE==='play'&&!PAUSED){const b=testHit(mx,my);if(b){if(b.slider){TEST.drag=b;testSlide(b,mx)}else{b.cb();SFX.click()}return}if(testPanelRect(mx,my))return;if(TEST.place){testPlace(mx,my);return}}return _ol()});
PIPES.fireTouch.around('060_test-screen-debug-test-screen#99',6099,function(_ft,x,y,both){if(TEST.on&&G&&G.test&&MODE==='play'&&!PAUSED){const b=testHit(x,y);if(b){if(b.slider)testSlide(b,x);else{b.cb();SFX.click()}return}if(testPanelRect(x,y))return;if(TEST.place){testPlace(x,y);return}}return _ft(x,y,both)});
// Slider dragging with the mouse.
addEventListener('mousemove',()=>{if(TEST.drag)testSlide(TEST.drag,mx)});
addEventListener('mouseup',()=>{TEST.drag=null});
// Draw the test panel over the game (and "click to place" while placing).
PIPES.render.after('060_test-screen-debug-test-screen#100',6000,function(){if(TEST.on&&G&&G.test&&MODE==='play'&&!PAUSED){testPanel(ctx);if(TEST.place){outlined(ctx,(TOUCH?'Tap':'Click')+' where you want a '+TEST.tier+' outlaw',480,100,14,'#f2c94c')}}if(G&&G.test&&MODE==='play'&&LAB.boxes&&!LAB.on)labOverlays(ctx)});
// slow motion in the test screen uses the lab's speed
PIPES.update.around('060_test-screen-debug-test-screen#101',6098,function(_up,rdt){if(G&&G.test&&MODE==='play'&&LAB.speed!==1)rdt*=LAB.speed;return _up(rdt)});
// Debug › Test screen: pick a stage, or go back to the one you left
PIPES.drawDebug.around('060_test-screen-debug-test-screen#102',6002,function(_dd,g){if(DBG.page==='main'){_dd(g);button(g,380,494,200,40,'Test screen',()=>{DBG.page='test'},{size:17,fill:'#9fd0e8'});return}
 if(DBG.page!=='test')return _dd(g);g.fillStyle='#1f2a36';g.fillRect(0,0,W,H);outlined(g,'Test screen',480,40,36,'#9fd0e8');
 sans(g,'No timer, no waves. Place outlaws where you click, switch weapons, grab power-ups and tune what you\'re testing.',480,78,13,'#9fd0e8');
 if(TEST.G){button(g,300,96,360,44,'Back to '+TEST.G.st.name+' (as you left it)',testResume,{size:16,fill:'#f2c94c'})}
 for(let i=0;i<9;i++){const x=i%3,yy=Math.floor(i/3);button(g,90+x*270,160+yy*80,250,60,`${i+1} · ${STAGES[i].name}`,()=>testStart(i),{size:16,fill:'#fff8ec'})}
 button(g,380,494,200,40,'Back',()=>{DBG.page='main'},{size:16})});
// makeEnemy: in the test screen, put him exactly where asked (no window/ground colour swaps)
PIPES.makeEnemy.around('060_test-screen-debug-test-screen#103',6003,function(_mk,sp,tier,opt){const e=_mk(sp,tier,opt);if(opt&&opt.test&&G&&G.test&&tier!=='yellow'&&e.tier!==tier){setTier(e,tier);if(tier==='red'&&sp.kind==='ground'&&fOn('redTough')){e.tough=true;e.patrol=false;e.stand=true;e.rt='walk';e.stride=0;e.k=1;e.cd=0;e.tx=clamp(lerp(e.x,480,0.35),240,720);e.ty=fV('redNear');e.spd=Math.hypot(e.tx-e.x,e.ty-e.footY)/Math.max(7,fV('redWalk'))}}return e});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{TEST,testStart,testPlace,testWeapon,testLeave,testResume,testPanel});
// while spawning is on, the panels fold into one thin bar in the sky strip at the top, so every building, window and door can be clicked
PIPES.testPanel.around('060_test-screen-debug-test-screen#104',6004,function(_tp,g){if(!TEST.place||(typeof DEMO!=='undefined'&&DEMO.cur))return _tp(g);TEST.btns=[];
 const B=(x,y,w,h,lab,cb,on,col)=>{rr(g,x,y,w,h,8);g.fillStyle=on?(col||'#9fd0e8'):'rgba(255,248,236,0.94)';g.fill();g.lineWidth=1.5;g.strokeStyle='#24406e';g.stroke();sans(g,lab,x+w/2,y+h/2,10.5,'#1f2a36','center',800);TEST.btns.push({x,y,w,h,cb})};
 const X=270,y=10;rr(g,X,y,336,46,12);g.fillStyle='rgba(20,26,34,0.9)';g.fill();
 B(X+5,y+5,76,36,TOUCH?'Tap: ON':'Spawn: ON',()=>{TEST.place=false},true,'#f2c94c');
 TTIERS.forEach((t,k)=>{const bx=X+86+k*26,by=y+8;rr(g,bx,by,23,30,6);g.fillStyle=TIERS[t].shirt;g.fill();g.lineWidth=TEST.tier===t?3:1;g.strokeStyle=TEST.tier===t?'#fff8ec':'#14100c';g.stroke();TEST.btns.push({x:bx,y:by,w:23,h:30,cb:()=>{TEST.tier=t}})});
 B(X+246,y+5,44,36,'Clear',()=>{for(const e of G.enemies){e.dead=true;if(e.sp&&e.sp.busy===e)e.sp.busy=null}G.enemies=G.enemies.filter(e=>!e.dead)});B(X+294,y+5,37,36,'◀',testLeave)});
// While placing, the whole scene counts as the panel (so clicks place instead of shoot).
PIPES.testPanelRect.around('060_test-screen-debug-test-screen#105',6005,function(_pr,x,y){if(TEST.place&&!(typeof DEMO!=='undefined'&&DEMO.cur)&&TEST.on&&G&&G.test)return x>=270&&x<=606&&y>=10&&y<=56;return _pr(x,y)});


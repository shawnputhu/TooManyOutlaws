/* ---------- debug mode (password: 10GallonHat) ---------- */
const DBG={unlocked:false,inv:false,ammo:false,de:false,page:'main',confirm:0};
// Load the saved debug switches (always starting on the main debug page).
try{const d=JSON.parse(localStorage.getItem('dryGulch_debug')||'null');if(d)Object.assign(DBG,d,{page:'main',confirm:0})}catch(e){}
/** Saves the debug switches on this device. */
function dbgSave(){try{localStorage.setItem('dryGulch_debug',JSON.stringify({unlocked:DBG.unlocked,inv:DBG.inv,ammo:DBG.ammo,de:DBG.de}))}catch(e){}}
/** Is debug switch k on? (Only counts when debug is unlocked.) */
function dbgOn(k){return DBG.unlocked&&DBG[k]}
/** The faint "Debug" link in the bottom-left corner of the menu (✓ once unlocked). */
function drawDebugLink(g){const x=8,y=514,w=70,h=20;g.globalAlpha=0.45;sans(g,DBG.unlocked?'Debug ✓':'Debug',x+4,y+10,11,'#f6e7c8','left',600);g.globalAlpha=1;BTNS.push({x,y,w,h,cb:()=>{if(DBG.unlocked){DBG.page='main';MODE='debug'}else openPw()}})}
/** The password box (a normal web page form over the game, so phones show their keyboard). PW = the box while open. */
let PW=null;
function openPw(){if(PW)return;const c=cv.getBoundingClientRect();PW=document.createElement('div');PW.style.cssText=`position:fixed;left:${c.left+c.width/2-150}px;top:${c.top+c.height*0.3}px;width:300px;padding:16px;background:#fff8ec;border:3px solid #7a4b22;border-radius:16px;font-family:Georgia,serif;color:#4a2c14;z-index:10;text-align:center;box-sizing:border-box`;
 PW.innerHTML='<div style="font-size:20px;margin-bottom:10px">Debug password</div><input type="password" autocomplete="off" style="width:100%;font-size:18px;padding:8px;border:2px solid #7a4b22;border-radius:8px;box-sizing:border-box"><div style="margin-top:12px;display:flex;gap:8px;justify-content:center"><button data-k="ok" style="font-size:16px;padding:8px 18px;border-radius:20px;border:2px solid #7a4b22;background:#f2c94c;cursor:pointer">Enter</button><button data-k="no" style="font-size:16px;padding:8px 18px;border-radius:20px;border:2px solid #7a4b22;background:#fff8ec;cursor:pointer">Cancel</button></div>';
 document.body.appendChild(PW);cv.style.cursor='auto';const inp=PW.querySelector('input');inp.focus();setTimeout(()=>inp.focus(),30);
 const close=()=>{if(PW){PW.remove();PW=null;cv.style.cursor='none'}};
 const tryIt=()=>{if(inp.value==='10GallonHat'){DBG.unlocked=true;dbgSave();close();DBG.page='main';MODE='debug';SFX.coin()}else{inp.value='';PW.animate&&PW.animate([{transform:'translateX(0)'},{transform:'translateX(-10px)'},{transform:'translateX(10px)'},{transform:'translateX(0)'}],{duration:260});SFX.empty()}};
 PW.querySelector('[data-k=ok]').onclick=tryIt;PW.querySelector('[data-k=no]').onclick=close;inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')tryIt();if(e.key==='Escape')close()})}
/** Starts stage i straight away; with boss = true it skips the outlaws and goes to the boss. */
function dbgStage(i,boss){RUSH=null;startStage(i,true,true);if(boss){musicStop(0.3);MODE='play';G.kills=G.total;G.spawned=G.total;G.captors=0;G.pickCD=9999;G.coverTarget=0;G.coverT=0;if(G.chase){G.chase.camProg=1;G.chase.gap=0.3}}}
/** Starts stage i with its boss already out and ready to fight; returns the boss. */
function dbgBossReady(i){dbgStage(i,true);G.phase='wait';G.waitT=0;MODE='play';beginBoss();const b=G.boss;
 if(i===0){b.x=480;b.state='ready';b.st=9}if(i===1){b.state='open';b.e=1;b.pos='top';b.st=9;b.update(0)}if(i===6){b.x=348;b.copies=[];b.state='aim';b.rise=1;b.footY=b.HI;b.st=9}if(i===8){b.plates.forEach(p=>p.hp=0);b.phase=2;b.offT=0;b.jump=null;b.dy=0;b.x=480}return b}
/** Shows boss i's knock-out: puts the player out of cover and deals him 999 damage (the stage 4 boss is first placed peeking out so he can be hit). */
function dbgDeath(i){const b=dbgBossReady(i);G.coverTarget=0;G.coverT=0;b.inv=0;if(i===3){b.side=pick([-1,1]);b.cx=480-b.side*55;b.x=b.cx+b.side*74;b.peek=1}bossDamage(b,999,b.x,b.footY-50)}
/** Shows boss i's Wanted poster stamped "claimed". */
function dbgClaimed(i){dbgBossReady(i);G.boss.hp=0;G.phase='done';musicStop(0.3);MODE='claimed';POSTER={i,t:0,claimed:true,thud:false}}
/** Plays ending tier t (with a made-up bounty total for that tier); full = from the start, otherwise just the ending scene. */
function dbgEnding(tier,full){endSprites();startStage(8,true,true);startEnding();ENDING.tier=tier;ENDING.sum=[30000,80000,120000,180000][tier];ENDING.unlocked=false;ENDING.debug=true;if(!full){ENDING.scene=2;ENDING.st=0}}
/** Debug buttons: an on/off switch, and a row of numbered buttons (1, 2, 3... or given labels). */
function dbgToggle(g,x,y,k,label){const on=DBG[k];button(g,x,y,250,44,`${label}: ${on?'On':'Off'}`,()=>{DBG[k]=!DBG[k];dbgSave()},{fill:on?'#9fd0e8':'#fff8ec',size:16})}
function dbgNums(g,x,y,cb,n,lab){for(let k=0;k<n;k++)button(g,x+k*58,y,50,40,lab?lab[k]:String(k+1),()=>cb(k),{size:16,r:10})}
/**
 * The debug screen. Main page: Invincible, Infinite ammo, Infinite Dead-eye, the Stages and Screens pages, Reset all
 * saves (tap twice to confirm), Turn debug off, Music, Back to main menu. The Stages page starts any stage or its boss;
 * the Screens page opens any screen (map, poster, claimed, results, a boss death, each ending).
 */
function drawDebug__core(g){g.fillStyle='#1f2a36';g.fillRect(0,0,W,H);g.strokeStyle='rgba(159,208,232,0.12)';g.lineWidth=1;for(let x=0;x<W;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 outlined(g,'Debug',480,40,40,'#9fd0e8');const back=()=>{DBG.page='main'};
 if(DBG.page==='main'){dbgToggle(g,60,90,'inv','Invincible');dbgToggle(g,355,90,'ammo','Infinite ammo');dbgToggle(g,650,90,'de','Infinite Dead-eye');
  button(g,180,170,280,56,'Stages',()=>{DBG.page='stages'},{size:20,fill:'#f2c94c'});button(g,500,170,280,56,'Screens',()=>{DBG.page='screens'},{size:20,fill:'#f2c94c'});button(g,180,240,280,56,'Animations',()=>{DBG.page='anims'},{size:20,fill:'#f2c94c'});button(g,500,240,280,56,'Unlock everything',()=>{SAVE.unlocked=9;SAVE.won=true;persist();SFX.coin()},{size:18});
  button(g,180,310,280,56,DBG.confirm>performance.now()?'Tap again to reset':'Reset all saves',()=>{if(DBG.confirm>performance.now()){SAVE=freshSave(SAVE.settings);persist();DBG.confirm=0;SFX.boom()}else DBG.confirm=performance.now()+3000},{size:18,fill:DBG.confirm>performance.now()?'#e08a2b':'#fff8ec'});
  button(g,500,310,280,56,'Turn debug off',()=>{DBG.unlocked=false;DBG.inv=DBG.ammo=DBG.de=false;dbgSave();MODE='menu'},{size:18});
  button(g,180,380,280,50,'Music',()=>{DBG.page='music'},{size:20,fill:'#f2c94c'});button(g,500,380,280,50,'Back to main menu',()=>{MODE='menu';G=null},{size:18,fill:'#f2c94c'});button(g,60,444,200,40,tuned()?'Tuning ●':'Tuning',()=>{DBG.page='tune';TPAGE=0},{size:17,fill:tuned()?'#e08a2b':'#9fd0e8'});button(g,280,444,200,40,typeof feeled==='function'&&feeled()?'Game feel ●':'Game feel',()=>{DBG.page='feel';FPAGE=0},{size:17,fill:'#9fd0e8'});button(g,500,444,200,40,'Run stats',()=>{DBG.page='stats'},{size:17,fill:'#9fd0e8'});button(g,720,444,200,40,'Overlay & lab',()=>{DBG.page='ovl'},{size:17,fill:'#9fd0e8'});sans(g,'Cheats stay on until you switch them off. Debug stays unlocked on this device.',480,506,13,'#9fd0e8');return}
 if(DBG.page==='tune'){drawTuning(g);return}
 if(DBG.page==='ovl'){sans(g,'Stats overlay (top right while you play)',480,96,15,'#9fd0e8');ovToggles(g,170,116);button(g,170,186,300,44,LAB.on?'Test lab: On':'Test lab: Off',()=>{LAB.on=!LAB.on;dbgSave()},{fill:LAB.on?'#9fd0e8':'#fff8ec',size:16});sans(g,'Test lab: a panel on the left while you play. Spawn outlaws, start the boss,',480,262,13,'#9fd0e8');sans(g,'freeze them or make them fire, change speed, step frames, show hit boxes and spawn spots.',480,282,13,'#9fd0e8');sans(g,'Shortcut in a stage: ` turns the lab on/off, . steps one frame. Pick a stage under Stages.',480,302,13,'#9fd0e8');button(g,490,186,300,44,'Stages',()=>{DBG.page='stages'},{size:16,fill:'#f2c94c'});button(g,380,494,200,40,'Back',back,{size:16});return}
 if(DBG.page==='stats'){drawStats(g);return}
 if(DBG.page==='music'){const nice=n=>n.replace(/^(stage|boss)\d-/,'').replace(/-/g,' '),jb=n=>{if(MUS.cur===n&&MUS.el){if(MUS.el.paused){const q=MUS.el.play();if(q&&q.catch)q.catch(()=>{})}else MUS.el.pause()}else musicPlay(n)};
  if(DBG.mtab==='screens'){MUSIC_SCREEN.forEach(([n,l],k)=>{const x=k%2?500:200,y=80+Math.floor(k/2)*60,on=MUS.cur===n,pl=on&&MUS.el&&!MUS.el.paused;button(g,x,y,260,44,`${pl?'❚❚':'▶'} ${l}`,()=>jb(n),{size:15,r:10,fill:on?'#9fd0e8':'#fff8ec'})})}
  else for(let i=0;i<9;i++){const y=70+i*44;txt(g,`${i+1} · ${STAGES[i].name}`,60,y+19,16,'#f6e7c8','left');[[MUSIC_STAGE[i],'Stage',330],[MUSIC_BOSS[i],'Boss',610]].forEach(([n,l,x])=>{const on=MUS.cur===n;const pl=on&&MUS.el&&!MUS.el.paused;button(g,x,y,260,38,`${pl?'❚❚':'▶'} ${l}: ${nice(n)}`,()=>{if(MUS.cur===n&&MUS.el){if(MUS.el.paused){const q=MUS.el.play();if(q&&q.catch)q.catch(()=>{})}else MUS.el.pause()}else musicPlay(n)},{size:13,r:10,fill:on?'#9fd0e8':'#fff8ec'})})}
  drawTracker(g);button(g,60,494,180,40,DBG.mtab==='screens'?'Stages & bosses':'Screens',()=>{DBG.mtab=DBG.mtab==='screens'?'':'screens'},{size:15,fill:'#f2c94c'});button(g,280,494,180,40,'Stop',()=>musicStop(0.4),{size:16});button(g,500,494,180,40,'Back',()=>{musicStop(0.4);back()},{size:16});return}
 if(DBG.page==='stages'){for(let i=0;i<9;i++){const y=78+i*46;txt(g,`${i+1} · ${STAGES[i].name}`,90,y+20,17,'#f6e7c8','left');button(g,420,y,140,38,'Map',()=>startStage(i,true),{size:15,r:10});button(g,570,y,140,38,'Play',()=>openLoadout(()=>dbgStage(i,false)),{size:15,r:10});button(g,720,y,140,38,'Boss',()=>openLoadout(()=>dbgStage(i,true)),{size:15,r:10,fill:'#f2c94c'})}button(g,380,494,200,40,'Back',back,{size:16});return}
 if(DBG.page==='screens'){txt(g,'Wanted poster',60,98,17,'#f6e7c8','left');dbgNums(g,300,78,i=>{dbgStage(i,true);G.phase='wait';MODE='poster';POSTER={i,t:0}},9);
  txt(g,'Bounty claimed',60,158,17,'#f6e7c8','left');dbgNums(g,300,138,dbgClaimed,9);
  button(g,60,210,260,48,'Main menu',()=>{MODE='menu';G=null},{size:16});button(g,350,210,260,48,'Stage results',()=>{dbgStage(0,false);RESULT={stage:0,score:4200,timeBonus:900,accBonus:800,total:5900,acc:0.8,time:90,saved:2,cows:0,t:0,newHigh:true};MODE='result'},{size:16});button(g,640,210,260,48,'Gunned down',()=>{dbgStage(0,false);MODE='fail';FAIL={reason:'You were gunned down!',t:0}},{size:16});
  button(g,60,276,260,48,'5 Cent Shop',()=>{startRush();RUSH.wallet=5000;RUSH.last=2000;RUSH.beaten=1;RUSH.hp=8;MODE='shop';SHOP={t:0}},{size:16});button(g,350,276,260,48,'Jailbreak! results',()=>{startRush();RUSH.beaten=4;RUSH.earned=12000;RUSHRES={won:false,reason:'You were gunned down!',beaten:4,earned:12000,best:false};MODE='rushResult'},{size:16});button(g,640,276,260,48,'Map (any stage)',()=>{DBG.page='stages'},{size:16});
  button(g,380,494,200,40,'Back',back,{size:16});return}
 if(DBG.page==='anims'){txt(g,'Boss death',60,98,17,'#f6e7c8','left');dbgNums(g,300,78,dbgDeath,9);sans(g,BOSSDEF.map((b,k)=>`${k+1} ${b.name}`).join('   ·   '),480,138,11,'#9fd0e8');
  txt(g,'Ending only',60,190,17,'#f6e7c8','left');['Poor','Okay','Good','Great'].forEach((n,k)=>button(g,300+k*140,170,128,40,n,()=>dbgEnding(k,false),{size:15,r:10}));
  txt(g,'Full ending',60,250,17,'#f6e7c8','left');['Poor','Okay','Good','Great'].forEach((n,k)=>button(g,300+k*140,230,128,40,n,()=>dbgEnding(k,true),{size:15,r:10}));
  sans(g,'Full ending plays the jail, the gold sack, the ending and The End. Continue comes back here.',480,300,13,'#9fd0e8');button(g,380,494,200,40,'Back',back,{size:16})}}
/** The debug panel beside the pause menu (switches and shortcuts while playing). */
function drawDebugPause(g){if(!DBG.unlocked||!G||PAUSEVIEW!=='main')return;rr(g,24,130,250,370,20);g.fillStyle='rgba(31,42,54,0.95)';g.fill();g.lineWidth=2.5;g.strokeStyle='#9fd0e8';g.stroke();txt(g,'Debug',149,156,18,'#9fd0e8');
 button(g,44,176,210,42,'Win stage',()=>{PAUSED=false;musicStop(0.5);completeStage()},{size:15});
 button(g,44,226,210,42,'Defeat boss',()=>{PAUSED=false;if(G.boss&&G.phase==='boss'){G.boss.inv=0;bossDamage(G.boss,999,G.boss.x,G.boss.footY-50)}else if(G.phase==='clear'){G.enemies.forEach(e=>{e.dead=true;if(e.sp)e.sp.busy=null});G.enemies=[];G.kills=G.total;G.spawned=G.total;G.captors=0;if(G.chase)G.chase.camProg=1}},{size:15});
 button(g,44,276,210,42,typeof feeled==='function'&&feeled()?'Game feel ●':'Game feel',()=>{PAUSEVIEW='feel';FPAGE=0},{size:15,fill:'#9fd0e8'});
 button(g,44,326,210,42,tuned()?'Tuning ●':'Tuning',()=>{PAUSEVIEW='tune';TPAGE=0},{size:15,fill:'#9fd0e8'});
 button(g,44,376,210,42,'Stats & test lab',()=>{PAUSEVIEW='overlay'},{size:15,fill:'#9fd0e8'});
 button(g,44,426,210,42,'Debug menu',()=>{PAUSED=false;musicStop(0.5);MODE='debug';DBG.page='main';DBG.level=true},{size:15,fill:'#9fd0e8'})}

/** DBG.from = this game was started from the debug screen (so a "Back to debug" button shows). */
DBG.from=false;
/** The "Back to debug" button: where it is, what it does (stops the game and returns), and drawing it. */
function inDebugBack(x,y){const X=TOUCH?760:830;return x>=X&&x<=X+120&&y>=100&&y<=132}
function debugBack(){PAUSED=false;musicStop(0.4);if(PW){PW.remove();PW=null}MODE='debug'}
function drawDebugBack(g){const X=TOUCH?760:830;rr(g,X,100,120,32,16);g.fillStyle='rgba(31,42,54,0.92)';g.fill();g.lineWidth=2;g.strokeStyle='#9fd0e8';g.stroke();txt(g,'◀ Debug',X+60,117,15,'#9fd0e8');BTNS.push({x:X,y:100,w:120,h:32,cb:debugBack})}

/** The music player's track bar on the debug screen: TRK = its position and width; SEEKDRAG = dragging it. */
const TRK={x:250,y:470,w:520};
let SEEKDRAG=false;
/** Formats seconds as m:ss. */
function fmtT(v){v=Math.max(0,Math.floor(v||0));return`${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`}
/** Jumps the music to the point clicked on the track bar. */
function seekTo(px){const a=MUS.el;if(!a||!isFinite(a.duration))return;a.currentTime=clamp((px-TRK.x)/TRK.w,0,1)*a.duration}
/** Draws the track bar: how far the song has played, and the time. */
function drawTracker(g){const a=MUS.el,dur=a&&isFinite(a.duration)?a.duration:0,cur=a?a.currentTime:0,f=dur?cur/dur:0;
 sans(g,a?(a.paused?'Paused':'Playing'):'Nothing playing',TRK.x-14,TRK.y,12,'#9fd0e8','right',700);
 rr(g,TRK.x,TRK.y-5,TRK.w,10,5);g.fillStyle='#4a3a2c';g.fill();if(f>0){rr(g,TRK.x,TRK.y-5,Math.max(10,TRK.w*f),10,5);g.fillStyle='#f2c94c';g.fill()}
 g.beginPath();g.arc(TRK.x+TRK.w*f,TRK.y,9,0,7);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();
 sans(g,a?'−'+fmtT(dur-cur):'−0:00',TRK.x+TRK.w+14,TRK.y,13,'#f6e7c8','left',700);
 if(a)BTNS.push({x:TRK.x-10,y:TRK.y-14,w:TRK.w+20,h:28,cb:()=>{seekTo(mx);SEEKDRAG=true},quiet:true})}


/* ---------- game state ---------- */
// Screens (engine rebuild, stage 5): MODE is the bottom screen of SCREENS and PAUSED is the pause overlay on top of it.
// Each screen draws through SCREEN_DRAW (src/game/070_screens.js); ids nobody registered draw like play.
/** A screen that draws through SCREEN_DRAW by its name (unknown names draw like play). Only 'pause' is see-through. */
class GameScreen extends Screen{draw(g){(SCREEN_DRAW[this.id]||SCREEN_DRAW.play)(g)}get transparent(){return this.id==='pause'}}
/** SCREENS — the stack of screens (see engine/core/ScreenStack.js). Any screen name nobody registered becomes a GameScreen. */
const SCREENS=new ScreenStack(ENGINE.world.events,{fallback:id=>new GameScreen(id)});
/**
 * MODE — which screen the game is on ('menu', 'play', 'hotel', 'journal'...). It's a global "property", not a plain
 * variable: reading MODE gives the bottom screen of SCREENS, and setting MODE = 'menu' swaps that screen. That let the
 * older code keep writing MODE = '...' while the screen stack was built underneath.
 */
Object.defineProperty(globalThis,'MODE',{get:()=>SCREENS.base,set:v=>SCREENS.setBase(v),configurable:true});
/** PAUSED — the same trick for the pause overlay: reading it asks whether 'pause' is on the stack; setting it adds or removes it. */
Object.defineProperty(globalThis,'PAUSED',{get:()=>SCREENS.has('pause'),set:v=>{if(v){if(!SCREENS.has('pause'))SCREENS.push('pause')}else SCREENS.remove('pause')},configurable:true});
// The game starts on the main menu.
MODE='menu';
/**
 * The big shared state:
 *   G       the current stage (null on menus): hearts, money, outlaws, effects, cover, guns... (made by startStage)
 *   POSTER  the Wanted poster screen's state    RESULT  the results screen's    FAIL  the "gunned down" screen's
 *   TITLE   the stage title card's               CD / CDN  the 3-2-1 countdown's time and number
 */
let G=null,POSTER=null,RESULT=null,FAIL=null,TITLE=null,CD=0,CDN=4;
/** RUN — the whole run across stages: Dead-eye carried over, total money, the stage it started on, per-stage stats. */
let RUN={deadeye:1,total:0,startStage:0,stats:[]};
/** Each outlaw type's health (HP), money (PTS) and shot timing (TM), looked up by colour, from the outlaw table (game/data/outlaws.js). */
const HP=statTable('hp'),PTS=statTable('points'),TM=statTable('timing'); // outlaw numbers: game/data/outlaws.js
/** A fresh six-shooter: six silver rounds, not reloading, no flashes. (See shooter/weapons/SixShooters.js for the fields.) */
function newGun(){return{mag:['silver','silver','silver','silver','silver','silver'],reloading:false,rt:0,flash:0,empty:0}}
/** Pop text: a short message that rises and fades at (x, y), e.g. "+$100" (translated by T()). Size 20 unless given. */
function pop(t,x,y,col,size){if(G)G.pops.push({t:0,txt:T(t),x,y,col:col||'#fff8ec',size:size||20})}
/** Shows a tip in the hint banner for 3.2 seconds. */
function hint(t){if(G){G.hint=T(t);G.hintT=3.2}}

/**
 * The train chase's camera maths. ts = how big the train looks (bigger when you're close: gap 0); base = the track's
 * height on screen; cam = how far along the train the camera is (camProg 0 → 1 slides from the back car to the engine);
 * sx(tx) = turns a position along the train into a screen x.
 */
function trainGeo(){const c=G.chase;const ts=4-c.gap*1.4,base=334-c.gap*46,cam=40+c.camProg*252;return{ts,base,cam,sx:tx=>480+(tx-cam)*ts}}
/**
 * The train's spawn points: on each of the three cars, six windows and two spots on the roof; plus the engine's cab
 * window and roof. They move with the train (dyn = true), so their screen position is worked out each frame by geom.
 */
function chaseSpawns(){const out=[];for(let i=0;i<3;i++){for(let k=0;k<6;k++)out.push({kind:'window',dyn:true,car:i,lx:10+k*10,ly:13,lw:6,lh:9});out.push({kind:'stand',dyn:true,car:i,lx:20,ly:3});out.push({kind:'stand',dyn:true,car:i,lx:60,ly:3})}out.push({kind:'window',dyn:true,car:3,lx:8,ly:14,lw:10,lh:8});return out}
/**
 * Where a train spawn point is on screen right now: for a window, the outlaw's position, size, and the window's
 * outline (clip, so he's only drawn inside the window frame) and how far he can duck (hideDist); for a roof spot,
 * just position and size.
 */
function geom(sp){const T=trainGeo(),ts=T.ts,top=T.base-(sp.car===3?42:38)*ts,X=T.sx(sp.car*84+sp.lx);
 if(sp.kind==='window'){const Y=top+sp.ly*ts,Wd=sp.lw*ts,Ht=sp.lh*ts,es=Math.min(ts*0.9,Wd/10.5);return{x:X+Wd/2,footY:Y+ts+18*es,s:es,clip:{x:X+ts,y:Y+ts,w:Wd-2*ts,h:Ht-2*ts},hideDist:Ht,occl:null}}
 return{x:X,footY:top+sp.ly*ts+ts,s:ts*0.85,clip:null,hideDist:0,occl:null}}
/** True if a train spawn point is on screen now (not hidden behind the HUD at either side). */
function onScreen(sp){const g=geom(sp);return g.x>90&&g.x<870}

/**
 * Starts stage i (fresh = a new run, so RUN resets; skipTitle = go straight to the countdown).
 * Makes a new G: 12 hearts, $0, 15 outlaws to beat (up to 2–6 on screen at once, more on later stages), the stage's
 * time limit, two hostage captors, starting in cover, two loaded guns, clock power-ups carried from earlier stages.
 * A chase stage sets up the train (and starts out of cover); others draw the background, set up the train-car
 * interior if needed, and lay out the spawn points. Adds props and cows, then shows the title card (or the countdown),
 * the controls overview the first time this session, and starts the stage's stats.
 */
function startStage__core(i,fresh,skipTitle){
 if(fresh)RUN={deadeye:1,total:0,startStage:i,stats:[]};
 const st=STAGES[i];
 G={i,st,bg:null,spawns:[],enemies:[],civs:[],cows:[],pickups:[],proj:[],crows:[],fx:[],pops:[],tracers:[],
  hp:12,score:0,kills:0,spawned:0,total:15,maxAlive:i===1?2:Math.min(6,3+Math.floor(i/2)),spawnCD:1.4,captors:2,
  time:st.time,shots:0,hits:0,saved:0,cowsHit:0,coverT:1,coverTarget:1,L:newGun(),R:newGun(),
  boss:null,phase:'clear',waitT:0,doneT:0,shake:0,hurtT:0,hint:'',hintT:0,pickCD:i===2?rand(5,8):rand(14,20),t:0,forceOut:false,broken:null,chase:null,slow:false,tumble:null,tumbleCD:rand(6,12)};G.clocks=RUN.clocks||0; // reload upgrades carry through a run; a retry starts from what you had when the stage began

 if(st.type==='chase'){G.chase={gap:0.3,camProg:0,scroll:0,scen:[],scenCD:0,whistle:0,bob:0};G.coverT=0;G.coverTarget=0;G.spawns=chaseSpawns();G.dustM=1;G.dustT=0;G.dustDur=0;G.dust0=-9;G.skid=0;hint('Tap W to kick up dust and hide. Press S to dodge!')}
 else{G.bg=renderBg(st,true);if(st.type==='interior')tvInit();G.spawns=buildSpawns(st,i);hint(deadEyeOn()?'Press W to pop out and shoot, W again to duck. S pops out in Dead-eye.':'Press W to pop out and shoot, W again to duck.')}
 G.props=(st.props||[]).slice();
 for(let k=0;k<(st.cows||0);k++)G.cows.push(newCow());
 PAUSED=false;if(skipTitle)startCountdown();else{MODE='title';TITLE={t:0}}
 statBase()}
/** Starts the 3-2-1 countdown and the stage's music. */
function startCountdown(){MODE='countdown';CD=3.0;CDN=4;musicPlay(MUSIC_STAGE[G.i])}
/** A cow wandering the street: random spot and direction, sized for its distance (gs), turning every 2–5 s. */
function newCow(){const y=rand(392,428);return{x:rand(80,880),footY:y,s:gs(y),dir:Math.random()<.5?1:-1,state:'wander',fr:0,frT:0,turn:rand(2,5)}}


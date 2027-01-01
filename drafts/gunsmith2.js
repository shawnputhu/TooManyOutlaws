/* =====================================================================================================================
   DRAFT: THE GUNSMITH SCENE, VERSION 2 (Jan 1, 2027) — for the Review Hub only. The live game doesn't contain this file.
   drafts/build_gunsmith2.mjs puts it at the end of the scene's own file (120), so it can replace that file's functions.
   Once approved, each part moves into 120_gunsmith_intro.js for good.

   What's new:
     GuardWatch   Cecil's look cycle: uneven rings, half-turn glances, a real turn. Holding all the way through gets you caught
     sneaking     holding moves you on, letting go hides you, and your progress is kept
     close1       after you reach the second hiding spot: Cecil's close-up and Smitty's distraction
     the shot     a plain Pop out (no Dead-eye anywhere), a real-looking revolver waved about, a glint, a wide hit area with a
                  gentle tug on your aim, and a flinch if you hit Cecil instead of the gun
     rings        bigger, just above his hat, with the same heat highlight as the Campaign Trail
   ===================================================================================================================== */

/* ---------------------------------------------- the revolver, pixel by pixel ---------------------------------------------- */
/** Its colours: k black, g→G→s→S→T steel from dark to light, b→w→W walnut from dark to light. */
const GUN_PAL={k:'#14110f',g:'#33383f',G:'#59616b',s:'#7f8893',S:'#b4bcc6',T:'#e4e9ee',b:'#4a2a16',w:'#7a4b22',W:'#a06a35'};
/** Two hand-placed views: barrel level to the right, and raised at 45 degrees. The other six are exact quarter turns and mirrors. */
const GUN_ART={
 level:['...gg.........T','..gGGSSSSSSSSST','..GsGsGGGGGGGGG','..GkSkSgggggggg','.bGsGsGGk......','.wWGkskg.......','bwW.ggk.k......','bwWb.k..k......','bwb...kk.......','.bb............'],
 diag:['..........TT.','.........SGG.','........SGg..','.......SGg...','..gg..SGg....','..gGsSGg.....','...GkSsG.....','..bGSkSg.....','.bwWGsG.k....','bwWb.gk.k....','bwb...kk.....','.b...........']};
/** gunSprite(dir): the revolver pointing one of 8 ways: 0 right, 1 up-right, 2 up, 3 up-left, 4 left ... 7 down-right. */
const GUN_SPR=[];
function gunSprite(dir){dir=((dir%8)+8)%8;if(GUN_SPR[dir])return GUN_SPR[dir];
 const art=GUN_ART[dir%2?'diag':'level'],w0=Math.max(...art.map(r=>r.length)),h0=art.length,q=dir>>1,px=[];
 art.forEach((r,y)=>[...r].forEach((c,x)=>{if(GUN_PAL[c])px.push([x,y,GUN_PAL[c]])}));
 // q quarter turns to the left: each pixel moves to an exact new cell, so nothing is ever smeared
 let w=w0,h=h0,P=px;for(let i=0;i<q;i++){P=P.map(([x,y,c])=>[y,w-1-x,c]);[w,h]=[h,w]}
 // pointing left, she'd be upside down after two turns: mirror the right-pointing one instead
 if(dir===4||dir===3){const s=gunSprite(dir===4?0:1),c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');g.translate(s.width,0);g.scale(-1,1);g.drawImage(s,0,0);return GUN_SPR[dir]=c}
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');P.forEach(([x,y,col])=>{g.fillStyle=col;g.fillRect(x,y,1,1)});return GUN_SPR[dir]=c}
/** Where the grip (the hand) and the muzzle are on each view he uses: [grip x, grip y, muzzle x, muzzle y]. */
const GUN_AT={0:[1,7,14,1],1:[2,9,11,0],2:[7,13,1,0],3:[10,9,1,0]};

/* ------------------------------------------------ Cecil, with that gun ------------------------------------------------ */
/** His pictures are 64 wide now (32 before), with him in the middle, so the gun has room to swing. CEC_X = his left edge. */
const CEC_X=16;
/** Starts a 64 x 40 picture with `img` (one of his old 32 or 36-wide pictures) in the middle; returns [canvas, pen]. */
function cecWide(img){const c=document.createElement('canvas');c.width=64;c.height=40;const g=c.getContext('2d');g.imageSmoothingEnabled=false;if(img)g.drawImage(img,CEC_X,0);return[c,(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(CEC_X+x,y,w,h)},g]}
/** Puts the gun in his fist at (hx, hy), pointing dir; notes where the muzzle and the gun's box are (c.gun) for aiming and the glint. */
function cecGun(c,g,hx,hy,dir){const s=gunSprite(dir),A=GUN_AT[dir],x=CEC_X+hx-A[0],y=hy-A[1];g.drawImage(s,x,y);g.fillStyle=CEC2.skin;g.fillRect(CEC_X+hx-1,hy-1,4,3);g.fillStyle=CEC2.skinD;g.fillRect(CEC_X+hx+2,hy-1,1,3);c.gun={x,y,w:s.width,h:s.height,mx:x+A[2],my:y+A[3]}}
/** His right arm from the shoulder to the fist: a thick purple sleeve with a lit top and a dark underside. */
function cecArm(R,hx,hy){const n=12;for(let i=0;i<=n;i++){const k=i/n,x=Math.round(21+(hx-21)*k),y=Math.round(22+(hy+1-22)*k-Math.sin(k*Math.PI)*1.5);R(x,y,4,4,CEC2.coatD);R(x,y,4,3,CEC2.coat);R(x,y,3,1,CEC2.coatL)}}
/**
 * The wave, from behind: 5 poses. up (gun at the ceiling) → tilt → out (arm flung wide) and back; `jab` shakes it up high,
 * and `smear` is the fast middle of the swing, drawn as streaks.
 */
function cecWave(p){const base=cecBack({}),[c,R,g]=cecWide(base);g.clearRect(CEC_X+22,20,4,13);R(21,20,3,9,CEC2.coatD);
 const H={up:[34,16,2],jab:[35,13,2],tilt:[34,15,1],out:[36,16,0],low:[35,18,0]}[p==='smear'?'tilt':p];cecArm(R,H[0],H[1]);
 if(p==='smear')for(let i=0;i<5;i++){g.globalAlpha=0.55-i*0.09;g.fillStyle=i%2?CEC2.gunL:CEC2.gun;g.fillRect(CEC_X+38-i*3,3+i,7-i,2);g.fillRect(CEC_X+42-i*2,8+i,5,1)}g.globalAlpha=1;
 cecGun(c,g,H[0],H[1],H[2]);return c}
/** Facing us, gun held up by his shoulder (the turn, the look and the squint). */
function cecFrontGun(o){const [c,R,g]=cecWide(cecFront(Object.assign({},o,{gun:false})));g.clearRect(CEC_X+22,20,4,13);R(21,20,3,8,CEC2.coatD);cecArm(R,34,17);cecGun(c,g,34,17,2);return c}
/** The half-turn glance: still facing the safe, but his head turns until his good eye shows over his shoulder. */
function cecGlance(){const c=cecWave('up'),g=c.getContext('2d'),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(CEC_X+x,y,w,h)};
 R(10,10,12,8,CEC2.hair);R(9,10,8,8,CEC2.skin);R(9,16,8,2,CEC2.skinS);R(8,13,1,2,CEC2.skin);R(16,10,1,8,CEC2.skinD);R(8,8,14,2,CEC2.hat);R(6,8,3,2,CEC2.hat);
 R(10,11,4,1,'#3a2414');R(10,12,3,2,'#f6f0e4');R(10,12,1,2,'#1a1a1a');R(11,10,1,1,CEC2.scar);R(11,15,1,2,CEC2.scar);R(13,13,2,1,CEC2.scar);R(9,17,4,1,'#7a4a30');return c}
/** Shot in the back of the coat by a rubber-nosed bullet: he arches, arms flung out, hat jumping (he keeps hold of the gun). */
function cecFlinch(k){const src=cecWave('low'),[c,,g]=cecWide(null);for(let y=39;y>=0;y--){const l=Math.round((1-y/40)*(k?4:7)*-1);g.drawImage(src,0,y,64,1,l,y-(y<10?(k?1:3):0),64,1)}c.gun=Object.assign({},src.gun,{x:src.gun.x-3});return c}
const CEC_W={up:cecWave('up'),jab:cecWave('jab'),tilt:cecWave('tilt'),out:cecWave('out'),low:cecWave('low'),smear:cecWave('smear'),glance:cecGlance(),flinch:[cecFlinch(0),cecFlinch(1)],empty:cecWide(cecBack({arm:0,empty:true}))[0]};
/**
 * Disarmed: he turns to face you with an empty, stinging hand. look = 'shock' (eye wide, mouth open, hand still up where
 * the gun was), 'hand' (he looks at it, shaking it: `k` swaps its two positions) or 'mad' (he glares at you, fist clenched).
 * sx = how squashed he is partway through the spin (1 = not at all): whole pixel columns are dropped, so nothing blurs.
 */
function cecDisarmed(look,k,sx=1){const [c,R,g]=cecWide(cecFront({sq:look==='mad',lookL:look==='hand'}));g.clearRect(CEC_X+22,20,4,13);R(21,20,3,8,CEC2.coatD);
 const [hx,hy]=look==='mad'?[28,25]:[29+(k?1:0),12+(k?2:0)];cecArm(R,hx,hy);R(hx,hy-1,4,4,CEC2.skin);R(hx+3,hy-1,1,4,CEC2.skinD);
 if(look!=='mad'){R(hx,hy-3,1,2,CEC2.skin);R(hx+2,hy-4,1,3,CEC2.skin);R(hx+4,hy-2,1,2,CEC2.skin);R(hx-2,hy-4,1,2,'#fff1b0');R(hx+6,hy-4,1,2,'#fff1b0');R(hx+2,hy-7,1,2,'#fff1b0')}   // spread fingers, and the sting
 if(look==='shock'){R(17,11,4,4,'#f6f0e4');R(18,12,2,2,'#1a1a1a');R(17,9,4,1,'#3a2414');R(15,16,4,3,'#5a1f1a');R(15,16,4,1,'#3a1410')}
 if(sx>=1)return c;const [o,,q]=cecWide(null),w=Math.round(64*sx);for(let x=0;x<w;x++)q.drawImage(c,Math.floor(x/sx),0,1,40,Math.round(32-w/2)+x,0,1,40);return o}
/** The spin after the gun's knocked away: [picture, until (s)]. Jolt, a fast turn (over the shoulder, edge-on, round), shock, his hand, then you. */
const DISARM=(()=>{const back=cecWide(cecBack({arm:1,empty:true}))[0];return[[back,0.1],[cecGlanceEmpty(),0.17],[cecDisarmed('shock',0,0.45),0.23],[cecDisarmed('shock',0,0.8),0.28],[cecDisarmed('shock',0),0.95],...[0,1,0,1,0,1].map((k,i)=>[cecDisarmed('hand',k),0.95+(i+1)*0.1]),[cecDisarmed('mad',0),9]]})();
function cecGlanceEmpty(){const a=cecGlance(),[c,R,g]=cecWide(null);g.drawImage(a,0,0);g.clearRect(CEC_X+24,0,24,24);cecArm(R,32,15);R(32,14,4,4,CEC2.skin);return c}
CECB.squint=cecFrontGun({sq:true});CECB.turn=cecFrontGun({lookL:true});CECB.front=cecFrontGun({});
/** The wave's timing: [pose, until (s)]. He winds up, flings the gun out, shakes it, and swings it back: holds and snaps, not a pendulum. */
const WAVE=[['up',0.3],['jab',0.38],['up',0.46],['jab',0.54],['up',0.66],['smear',0.72],['out',0.86],['low',0.96],['out',1.3],['tilt',1.38],['smear',1.43]];
function waveAt(t){const u=((t%1.43)+1.43)%1.43;return CEC_W[WAVE.find(w=>u<w[1])[0]]}
CECB.taunt=[CEC_W.up,CEC_W.jab,CEC_W.tilt,CEC_W.out];ceTaunt=t=>waveAt(t);

// bb() reports a person's MIDDLE as x, but everything that used Cecil's box took it for his left edge, so his ring and speech
// bubbles sat off to his right. His box now really is a box.
// Two hiding spots moved a little: hidden, you can't see him (or he you); leaning out, you see him clearly (he was lost behind the case before).
COVER[0].lean=2.5;COVER[1].x=-3.8;COVER[1].lean=2.6;
const scene1=scene;scene=function(){scene1();if(S.ceR&&!S.ceR.box){S.ceR.x-=S.ceR.w/2;S.ceR.box=true}};
/** The quick zoom onto his face before the close-up, kept inside the picture (it used to run off the edge and draw him twice). */
gsSpotZoom=function(t){if(!(t>=0.3&&t<0.6&&S.ceR))return;const z=1+((t-0.3)/0.3)*5,w=320/z,h=180/z,fx=S.ceR.x+S.ceR.w/2,fy=S.ceR.y+S.ceR.h*0.3,c=document.createElement('canvas');c.width=LW;c.height=LH;c.getContext('2d').drawImage(LR,0,0);L.imageSmoothingEnabled=false;L.drawImage(c,cl(fx-w/2,0,LW-w),cl(fy-h/2,0,LH-h),w,h,0,0,LW,LH)};

/* ------------------------------------------------ Cecil's look cycle ------------------------------------------------ */
/** The draft's settings (they'd become tuners): seconds to sneak each stretch, ring lengths, how often he glances. */
const GS2={sneak:{door:4.5,cover0:6,cover1:6.5,barrel:6},busy:0.9,ring:[1.6,3.4],look:[1,1.6],grace:0.2,glance:0.4,glanceT:0.75,glanceWarn:0.35,caughtLoss:0.35,tug:150,tugK:0.45};
/**
 * GuardWatch: a guard who looks round now and then. It knows nothing about this scene, so other stealth scenes can use it.
 *   ph     'busy' (somebody has his full attention), 'ring' (counting down to a look), 'look' (facing you)
 *   t, len seconds into the phase, and how long it lasts (rings are never the same length twice running)
 *   glance null, or {at, t}: partway through some rings he half turns. Move then and his ring is cut short
 * step(dt, moving) returns what just happened: 'ring', 'glance', 'hurry', 'look', 'caught', 'busy' or null.
 */
class GuardWatch{
 constructor(o,rnd=Math.random){this.o=o;this.rnd=rnd;this.round=0;this.last=0;this.go('busy')}
 between([a,b]){return a+(b-a)*this.rnd()}
 go(ph){this.ph=ph;this.t=0;this.glance=null;if(ph==='busy')this.len=this.o.busy;
  if(ph==='look')this.len=this.between(this.o.look);
  if(ph==='ring'){do this.len=this.between(this.o.ring);while(Math.abs(this.len-this.last)<0.35);this.last=this.len;
   if(this.round++>0&&this.len>2.2&&this.rnd()<this.o.glance)this.glance={at:this.len*(0.3+this.rnd()*0.25),t:-1}}}
 get left(){return this.len-this.t}
 /** Is he half turned now? warn = it's only the start of it (his shoulder twitches): time to let go. */
 get glancing(){const G=this.glance;return !!G&&G.t>=0&&G.t<this.o.glanceT}
 get glanceSees(){return this.glancing&&this.glance.t>=this.o.glanceWarn}
 step(dt,moving){this.t+=dt;const G=this.glance;let ev=null;
  if(this.ph==='ring'&&G){if(G.t<0&&this.t>=G.at){G.t=0;ev='glance'}else if(G.t>=0)G.t+=dt;if(this.glanceSees&&moving&&!G.cut){G.cut=true;this.t=Math.max(this.t,this.len-0.5);ev='hurry'}}
  if(this.ph==='look'&&moving&&this.t>this.o.grace)return 'caught';
  if(this.t>=this.len){const n={busy:'ring',ring:'look',look:'busy'}[this.ph];this.go(n);ev=n}return ev}}

/* ------------------------------------------------ the rules of each beat ------------------------------------------------ */
/** The beats where you sneak, and what comes next. */
const SNEAK_NEXT={door:'crawl0',cover0:'dash0',cover1:'dash1'};
const gsUpdate1=gsUpdate,drawGsIntro1=drawGsIntro;
/** Caught: Cecil's close-up and Smitty's save, then you carry on from a bit further back. */
function gsCaught(S_){S_.spot=1e-6;gsCue('spotted')}
/** One step of sneaking (shared by the door, both hiding spots and the reach). Returns true once you've made it. */
function sneakStep(S_,dt,hold,secs){const W_=S_.watch||(S_.watch=new GuardWatch(GS2));
 if(S_.spot){S_.spot+=dt;S_.exp=Math.max(0,S_.exp-dt*4);if(S_.spot>=3){S_.spot=0;S_.prog=Math.max(0,S_.prog-GS2.caughtLoss);W_.go('busy');S_.smN=(S_.smN||0)+1}return false}
 // you come out on the very frame you press, and duck just as fast
 const was=S_.moving;S_.moving=hold;if(hold){S_.prog=Math.min(1,S_.prog+dt/secs);S_.stepT=(S_.stepT||0)+dt;if(!was||S_.stepT>0.42){S_.stepT=0;gsCue('step',0.28)}}else if(was)gsCue('snap');
 const want=hold?0.72+0.28*S_.prog:0;S_.exp+=(want-S_.exp)*Math.min(1,dt*(hold?16:20));
 const ev=W_.step(dt,hold);if(ev==='look'){gsCue('turn')}else if(ev==='glance')gsCue('dart');else if(ev==='busy')S_.smN=(S_.smN||0)+1;else if(ev==='caught')gsCaught(S_);
 if(W_.ph==='ring'&&Math.ceil(W_.left)!==Math.ceil(W_.left+dt))gsCue('tick');
 return S_.prog>=1&&!S_.spot}
gsUpdate=function(dt){const S_=GS;if(!S_||S_.paused||SETT)return;const hold=gsHold(),st=S_.st;if(S_.beat!==st){S_.beat=st;S_.prog=0;S_.exp=0;S_.watch=null;S_.spot=0;S_.moving=false}
 const tick=()=>{S_.t+=dt;S_.clock+=dt};
 if(SNEAK_NEXT[st]){tick();if(sneakStep(S_,dt,hold,GS2.sneak[st])){S_.lean=0;gsGo(SNEAK_NEXT[st])}return}
 // reaching the second hiding spot: you bump it, he swings round, his close-up, and Smitty pulls him back (Shawn's call)
 if(st==='close1'){tick();S_.exp=0.8;   // (caught halfway into hiding, so you see him swing round)
  if(S_.t>=3.0){gsGo('cover1');S_.smN=1}return}
 if(st==='barrel'){if(!S_.sub)S_.sub={ph:'reach',t:0};if(S_.sub.ph==='reach'){tick();S_.sub.t+=dt;const done=sneakStep(S_,dt,hold,GS2.sneak.barrel);S_.h=S_.prog;if(done){S_.sub.ph='got';S_.sub.t=0;gsCue('grab')}return}}
 if(st==='shot'){if(!S_.sub)S_.sub={ph:'open',t:0};const sb=S_.sub;if(S_.flinch>0)S_.flinch-=dt;if(sb.ph==='aim'||sb.ph==='pop'){tick();sb.t+=dt;if(sb.ph==='pop'&&sb.t>=0.3){sb.ph='aim';sb.t=0}S_.wave=(S_.wave||0)+(S_.flinch>0?0:dt);
   // the glint: a sparkle and a tiny chime every 1.3 s, sooner right after you pop out
   if(sb.ph==='aim'){S_.gl=(S_.gl==null?1.0:S_.gl)+dt;if(S_.gl>=1.3){S_.gl=0;tone(2400,0.12,'sine',0.05,3100)}}return}}
 const from=st;gsUpdate1(dt);if(GS&&from==='dash0'&&GS.st==='cover1')gsGo('close1')};

/* ------------------------------------------------ the shot ------------------------------------------------ */
/** The gun's box and middle on the small canvas this frame (from Cecil's picture), and his body's. */
function shotBoxes(){const R=S.ceR,img=S.cecil&&S.cecil.img;if(!R||!img||!img.gun)return null;const k=R.w/64,q=img.gun;return{k,gun:{x:R.x+q.x*k,y:R.y+q.y*k,w:q.w*k,h:q.h*k},mx:R.x+q.mx*k,my:R.y+q.my*k,cx:R.x+(q.x+q.w/2)*k,cy:R.y+(q.y+q.h/2)*k,body:{x:R.x+(CEC_X+7)*k,y:R.y+3*k,w:18*k,h:36*k}}}
/** Where your aim really is: near the gun it's drawn in gently (stronger the closer you are), so a near miss becomes a hit. */
function tugAim(){const B=GS&&GS.boxes;if(!B||!GS.sub||GS.sub.ph!=='aim')return[mx,my];const gx=B.cx*3,gy=B.cy*3,d=Math.hypot(gx-mx,gy-my),f=Math.max(0,1-d/GS2.tug)*GS2.tugK;return[mx+(gx-mx)*f,my+(gy-my)*f]}
gsFire=function(){const S_=GS,sb=S_.sub;if(S_.st!=='shot'||!sb||sb.ph!=='aim'||!S_.boxes)return;const L_=S_.L,R_=S_.R;let gun=keys.KeyA&&L_.mag.length?L_:keys.KeyD&&R_.mag.length?R_:(L_.mag.length>=R_.mag.length?L_:R_);if(!gun.mag.length)return;gun.mag.pop();gsCue('shot');S_.kick=1;
 const B=S_.boxes,last=!L_.mag.length&&!R_.mag.length,[ax,ay]=tugAim(),px=last?B.cx:ax/3,py=last?B.cy:ay/3,pad=TOUCH?16:9,inB=(r,p)=>px>=r.x-p&&px<=r.x+r.w+p&&py>=r.y-p&&py<=r.y+r.h+p;S_.flash=0.1;
 if(last||inB(B.gun,pad)){sb.ph='hit';sb.t=0;gsCue('deout');S_.spark={x:B.cx,y:B.cy,t:0};return}
 if(inB(B.body,2)){S_.flinch=0.7;S_.hitMan=2.2;gsCue('vc','Hrrgh!');gsCue('bump');return}
 S_.holes.push({x:px,y:py,t:0});S_.missT=1.2;gsCue('miss')};
// the crosshair shows the tugged aim, so you can feel it being drawn to the gun
PIPES.drawCrosshair.around('draft_gunsmith2_tug',12020,function(_c,g){if(MODE!=='gsintro'||!GS||GS.st!=='shot'||!GS.sub||GS.sub.ph!=='aim')return _c(g);const a=mx,b=my;[mx,my]=tugAim();try{return _c(g)}finally{mx=a;my=b}});
// W pops out (as on the Campaign Trail). Dead-eye's S does nothing here
PIPES.onKey.around('draft_gunsmith2_keys',12021,function(_k,code){if(MODE==='gsintro'&&GS&&!GS.paused&&!SETT&&GS.st==='shot'&&GS.sub&&GS.sub.ph==='await'&&(code==='KeyW'||code==='KeyS')){if(code==='KeyW'){GS.sub.ph='pop';GS.sub.t=0;gsCue('pop')}return}return _k(code)});

/* ------------------------------------------------ the HUD and buttons ------------------------------------------------ */
/** Hearts and guns only: no Dead-eye bar. On touch the guns share the right corner and the left corner is your button, as in the game. */
hudGuns=function(g){const S_=GS;try{const v={hp:12,slow:false,touch:TOUCH,deadEyeBars:[0,0]};for(const w of GAME_HUD.widgets)if(w instanceof HealthBar)w.draw(g,v,UI_KIT)}catch(e){}
 if(TOUCH){const G0=G;G={L:S_.L,R:S_.R};try{drawTouchGuns(g)}catch(e){}finally{G=G0}gsActBtn(g)}
 else{panel(g,10,434,252,96);panel(g,698,434,252,96);drawCyl__core(g,58,482,S_.L,'A',!!keys.KeyA,-1);drawCyl__core(g,902,482,S_.R,'D',!!keys.KeyD,1)}};
/** The action button: Sneak while you're hiding (hold it, or anywhere), Pop out when it's time. Same look and corner as the game's. */
const gsActRect=()=>{const l=SAVE.settings&&SAVE.settings.lefty;return TOUCH?{x:l?698:10,y:434,w:252,h:96}:{x:354,y:452,w:252,h:72}};
function gsActBtn(g){const S_=GS,st=S_.st,pop=st==='shot'&&S_.sub&&S_.sub.ph==='await',sneak=SNEAK_NEXT[st]||(st==='barrel'&&(!S_.sub||S_.sub.ph==='reach')),load=st==='barrel'&&S_.sub&&S_.sub.ph==='reload';if(!pop&&!(TOUCH&&(sneak||load)))return;
 const r=gsActRect(),on=sneak&&gsHold(),k=pop?0.5+0.5*Math.sin(S_.clock*7):0,d=on?3:0;if(pop){g.save();g.shadowColor='rgba(242,201,76,'+(0.6+0.4*k)+')';g.shadowBlur=14+12*k;rr(g,r.x-3,r.y-3,r.w+6,r.h+6,24);g.lineWidth=4;g.strokeStyle='#f2c94c';g.stroke();g.restore()}
 rr(g,r.x,r.y+d,r.w,r.h-d,22);g.fillStyle=pop||on||load?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,pop?'Pop out':load?'Reload':st==='barrel'?'Reach':'Sneak',r.x+r.w/2,r.y+r.h/2-9+d,26,'#4a2c14');sans(g,pop?(TOUCH?'Shoot from cover':'Press W or click'):load?'Tap to load both guns':on?'Let go to hide':'Hold to move, let go to hide',r.x+r.w/2,r.y+r.h/2+19+d,13,'#7a5a3a','center',700)}
gsDeRects=()=>({de:gsActRect()});gsDeBtn=g=>{if(!TOUCH)gsActBtn(g)};
/** Cecil's ring: big, right above his hat, heating up like the Campaign Trail's. */
function cecRing(g,W_){if(W_.ph!=='ring'||!S.ceR)return;const r=27,x=(S.ceR.x+S.ceR.w/2)*3,y=Math.max(r+10,(S.ceR.y+S.ceR.h*0.08)*3-r-20);heatRing(g,W_,x,y,r,W_.left,W_.len,()=>ring(g,x,y,r,W_.left/W_.len,Math.max(1,Math.ceil(W_.left)),false));
 if(W_.glancing){const k=Math.min(1,W_.glance.t/0.12);outlined(g,'?',x+r+16,y-4-8*k,Math.round(20+14*k),'#f2c94c')}}
/** The prompt for a sneaking beat, and its progress bar. */
function sneakPrompt(g,S_,go){const W_=S_.watch,key=TOUCH?'Hold Sneak':'Hold W';GSB.gauge=S_.prog;GSB.gaugeLab=S_.moving?'Moving':S_.prog>0?'Hidden (kept)':'Hidden';
 const bad=S_.spot||W_&&(W_.ph==='look'||W_.glanceSees),t=S_.spot?'He saw you!':W_&&W_.ph==='look'?'He’s looking! Stay still':W_&&W_.glancing?'He’s glancing round… let go!':S_.moving?(W_&&W_.ph==='ring'&&W_.left<0.9?'Let go! He’s about to turn':go):key+' to '+go.toLowerCase();prompt(g,t,bad||(W_&&W_.ph==='ring'&&W_.left<0.9&&S_.moving)?'#ff7a5a':null)}

/* ------------------------------------------------ drawing each beat ------------------------------------------------ */
/** Cecil's picture for the look cycle: waving, glancing over his shoulder, turning, or looking straight at you. */
function cecLook(S_){const W_=S_.watch;if(S_.spot)return S_.spot>0.25?CECB.squint:CECB.turn;if(!W_)return waveAt(S_.clock);if(W_.ph==='look')return W_.t<0.14?CEC_W.glance:W_.t<0.28||W_.left<0.15?CECB.turn:CECB.squint;return W_.glancing?CEC_W.glance:waveAt(S_.clock)}
/** Smitty at the safe: at the dial, or hands up while Cecil shouts. */
const smAtSafe=S_=>!S_.watch||(S_.watch.ph==='busy'&&S_.watch.t<0.8)?SMS.backDial:((S_.clock%2.4)<1.2?SMS.backUp:SMS.backDial);
/** The pixel sparkle at the gun's muzzle: it opens, holds and closes in five steps. */
function gunGlint(S_,B){const t=S_.gl;if(t==null||t>0.3||!B)return;const n=[2,5,7,5,2][Math.min(4,Math.floor(t/0.06))],R=mkR(L),x=Math.round(B.mx),y=Math.round(B.my);R(x-n,y,n*2+1,1,'#fff8d8');R(x,y-n,1,n*2+1,'#fff8d8');R(x-1,y-1,3,3,'#ffffff');if(n>4){R(x-2,y-2,1,1,'#ffe9a0');R(x+2,y-2,1,1,'#ffe9a0');R(x-2,y+2,1,1,'#ffe9a0');R(x+2,y+2,1,1,'#ffe9a0')}}
/** Four gold corners round the gun: this is the target. They breathe, and close in when your aim is near. */
function gunMark(g,S_,B){const p=1+Math.sin(S_.clock*6)*0.5,near=Math.hypot(B.cx*3-mx,B.cy*3-my)<GS2.tug*0.6&&!TOUCH?-4:0,x0=B.gun.x*3-12-p*4-near,y0=B.gun.y*3-12-p*4-near,x1=(B.gun.x+B.gun.w)*3+12+p*4+near,y1=(B.gun.y+B.gun.h)*3+12+p*4+near;
 for(const [col,lw] of [['#2b1d14',8],['#f2c94c',4]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(const [x,y,a,b] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){g.moveTo(x+a*18,y);g.lineTo(x,y);g.lineTo(x,y+b*18)}g.stroke()}}
/** The shot: he waves the gun at Smitty; pop out, aim, fire. Real time, nothing slowed down. */
drawShot=function(g){const S_=GS,sb=S_.sub||{ph:'open',t:0},t=sb.t,ph=sb.ph,open=ph!=='open'||t>1.0,hit=ph==='hit';
 const fl=S_.flinch>0?CEC_W.flinch[S_.flinch>0.5?0:1]:null;// once the safe opens he steps back to gloat, clear of the cash register, so the whole swing of the gun can be seen
 const cxm=2.6-2.1*(ph==='open'?ease(cl((t-1.0)/0.6,0,1)):1);S={cecil:{x:cxm,z:21.2,img:hit?DISARM.find(d=>t<d[1])[0]:fl||waveAt(ph==='aim'||ph==='pop'?S_.wave||0:S_.clock)},smitty:{x:4.9,z:22.6,img:open?SMS.cheer:SMS.backDial},door:0,safeOpen:open,hideBox:true,extra:[]};
 const pop=ph==='open'||ph==='await'?0:ph==='pop'?hcBack(t/0.3):1;atCover(2,0);CAM.e=2.4+pop*2.8;CAM.x=COVER[2].x+pop*2.4;CAM.z=COVER[2].z+pop*1.6;CAM.yaw=0.04+pop*0.03;
 if(S_.kick>0)S_.kick=Math.max(0,S_.kick-0.08);let sh=hit&&t<0.5?Math.sin(t*80)*(1-t/0.5)*3:(S_.kick||0)*Math.sin(S_.clock*90)*2;CAM.roll=sh*0.01;
 // the gun knocked out of his hand: it spins through the air in clean eighth-turns, clatters, and lies on the floor
 if(hit&&t>0.06){const k=t-0.06,dn=k>=1.45,q=dn?{x:1.6,y:0.3,z:18.2}:{x:2.8-k*0.8,y:5.2+k*4.6-k*k*5.4,z:21-k*1.95},d=dn?4:Math.floor(k*15)%8,im=gunSprite(d);S.cecil.lift=k<0.22?Math.sin(k/0.22*Math.PI)*0.5+0.35*(k/0.22):t<0.95?0.35:Math.max(0,0.35-(t-0.95)*2);   // a hop as he spins, up on his toes in shock, then he sinks back down
  S.extra.push({x:q.x,z:q.z,draw:()=>{const p=proj(q.x,Math.max(0.05,q.y),q.z);if(!p)return;const s=p.k*5.9/40;L.imageSmoothingEnabled=false;L.drawImage(im,Math.round(p.x-im.width*s/2),Math.round(p.y-im.height*s/2),Math.round(im.width*s),Math.round(im.height*s))}});if(dn&&!S_.clat){S_.clat=true;gsCue('clatter')}}
 scene();const B=S_.boxes=shotBoxes();if(ph==='aim'&&!fl)gunGlint(S_,B);
 if(S_.spark){const q=S_.spark,k=hit?t:1;if(k<0.25){const R=mkR(L);for(let i=0;i<10;i++){const a=i*0.63,r=3+k*80;R(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,i%2?2:3,2,i%3?'#ffe08a':'#fff8d8')}}}
 g.save();g.translate(Math.round(sh*3),0);up(g);g.restore();
 for(const hl of S_.holes){const hx=hl.x*3,hy=hl.y*3;g.fillStyle='#5a3a1c';g.fillRect(hx-6,hy-6,12,12);g.fillStyle='#1a120c';g.fillRect(hx-3,hy-3,6,6)}
 if(S_.flash>0){S_.flash-=1/60;g.fillStyle='rgba(255,241,176,0.35)';g.fillRect(0,0,W,H)}
 hudGuns(g);GSB.prev=S_.lastShT!=null&&S_.lastShT<=t&&S_.lastShPh===ph?S_.lastShT:null;GSB.cur=t;const cx=S.ceR?(S.ceR.x+S.ceR.w/2)*3:480,cy=S.ceR?S.ceR.y*3:200;
 if(ph==='open'){E(0,'dialspin',0.45);E(0.5,'vs','Got it! It’s open!');E(1.0,'safe');E(1.4,'vc','Heh heh!');smSay(g,t,0.5,1.1,['Got it! It’s open!']);if(t>1.4){const [x,y]=freeSpot(150,48,cx,cy);bubble(g,x,y,150,48,cx,cy+10,['Heh heh!'],15)}}
 if(ph==='await'){gsDeBtn(g);prompt(g,TOUCH?'He’s busy with the safe. Tap Pop out!':'He’s busy with the safe. Press W to pop out!')}
 if(ph==='aim'){if(S_.missT>0)S_.missT-=1/60;if(S_.hitMan>0)S_.hitMan-=1/60;if(B&&!fl)gunMark(g,S_,B);const left=S_.L.mag.length+S_.R.mag.length;
  prompt(g,S_.hitMan>0?'That only made him mad. Shoot the gun!':S_.missT>0?'Missed! Shoot the gun in his hand':left<=1?'Last bullet: it can’t miss. Fire!':TOUCH?'Tap the gun in his hand!':'Shoot the gun out of his hand!',S_.hitMan>0||S_.missT>0?'#ff7a5a':null)}
 if(hit){if(t<0.1){g.fillStyle='rgba(255,241,176,0.55)';g.fillRect(0,0,960,540)}smSay(g,t,0.8,1.4,['Whoa!'])}S_.lastShT=t;S_.lastShPh=ph};
/** The sneaking beats and the close-up; every other beat is drawn as before. */
drawGsIntro=function(g){const S_=GS,st=S_&&S_.st;if(!S_||!(SNEAK_NEXT[st]||st==='close1'||(st==='barrel'&&(!S_.sub||S_.sub.ph==='reach'))))return drawGsIntro1(g);
 g.save();g.setTransform(K,0,0,K,0,0);g.textAlign='left';gsTiming();const spot=st==='close1'?S_.t:S_.spot,k=st==='door'?-1:st==='cover0'?0:1;
 if(spot>=0.6&&spot<2.9)gsSpotCloseUp(g,S_,spot);
 else{if(!(spot>0))S_.lastSpT=null;
  S={cecil:{x:2.6,z:21.2,img:st==='close1'?(spot<0.15?CEC_W.glance:CECB.squint):cecLook(S_)},smitty:{x:3.8,z:22.6,img:smAtSafe(S_)},door:0,hands:null};
  if(st==='door'){GSB.glow=[-6.3,5,3];CAM.x=0;CAM.z=-1.2;CAM.e=2.4;CAM.yaw=0.05;CAM.roll=0;CAM.bob=S_.moving?Math.sin(S_.clock*11)*0.7:0}
  else if(st==='barrel'){GSB.glow=null;atCover(2,0);CAM.e=2.4;CAM.yaw=0.04;const h=S_.h||0;S.hands=()=>{const B=S.boxR||{x:120,y:60,w:16,h:12},tx=B.x+B.w*0.5,ty=B.y+B.h+10,sk=S_.moving?0:0;if(h>0.005)armReach(Math.round(tx)+sk,Math.round(200+(ty-200)*h),true,false)};if(S.boxR)GSB.lastBox=Object.assign({},S.boxR)}
  else{SB_glow(k);atCover(k,S_.exp);CAM.bob=S_.moving?Math.sin(S_.clock*11)*0.8:0}
  scene();if(st==='barrel'&&S.boxR)GSB.lastBox=Object.assign({},S.boxR);
  if(spot>=0.3)gsSpotZoom(spot);else if(st==='door'){const gap=Math.round(14+S_.exp*236);L.fillStyle='#2b1d14';L.fillRect(0,0,160-gap/2,LH);L.fillRect(160+gap/2,0,LW,LH);L.fillStyle='#7a4b22';L.fillRect(160+gap/2,0,10,LH);L.fillRect(160-gap/2-10,0,10,LH)}
  up(g);hudGuns(g);if(st==='door'&&S_.moving&&S_.exp<0.1)gsCue('creak');
  if(!(spot>=0.3)){if(st!=='close1'){sneakPrompt(g,S_,st==='barrel'?'Reach for the box':st==='door'?'Sneak inside':st==='cover0'?'Creep to the crates':'Creep to the barrel');if(S_.watch&&!S_.spot&&(st!=='door'||S_.exp>0.05||S.ceR&&Math.abs(S.ceR.x+S.ceR.w/2-160)<8))cecRing(g,S_.watch)}else prompt(g,'He heard that!','#ff7a5a')}
  if(st!=='close1'){const W_=S_.watch;gsSmAttempt(g,S_,W_&&W_.ph==='busy'&&!S_.spot?'attempt':'x',W_?W_.t:0);const cc=S_.clock%7;gsCycleTiming(cc,S_.lastCc);if(!S_.spot&&!(W_&&(W_.ph==='look'||W_.glancing)))ceSay(g,cc,[[4.2,CL_LINES[(Math.floor(S_.clock/7)+(k+1)*2)%5]]]);S_.lastCc=cc}}
 drawPauseBtn(g);if(S_.paused)drawGsPause(g);S_.lastDrawT=S_.t;S_.lastSt=st;g.restore()};

/* ------------------------------------------------ the draft page ------------------------------------------------ */
/** Opens straight into the scene. ?beat=door|cover0|close1|cover1|barrel|shot starts there; ?auto=1 plays itself (a careful player). */
needGate=()=>false;gsFinish=function(){gsDraftStart()};
const GS_Q=new URLSearchParams(location.search);
function gsDraftStart(beat){beat=beat||GS_Q.get('beat');startGsIntro();if(beat&&beat!=='street'){GS.clock=2;gsGo(beat);if(beat==='shot')for(const q of[GS.L,GS.R])q.mag=Array(6).fill('silver')}}
/** The careful player: holds when it's safe, lets go in time, reloads, pops out, and shoots the gun. */
function gsBot(){const S_=GS;if(!S_||!GS_Q.get('auto'))return;const W_=S_.watch,sb=S_.sub;S_.ptr=!!(W_&&!S_.spot&&(W_.ph==='busy'||(W_.ph==='ring'&&W_.left>0.45&&!W_.glancing)));
 if(S_.st==='barrel'&&sb&&sb.ph==='reload'&&sb.t>0.6)gsReload();if(S_.st==='shot'&&sb){if(sb.ph==='await'&&sb.t>0.8){sb.ph='pop';sb.t=0;gsCue('pop')}if(sb.ph==='aim'&&S_.boxes){const B=S_.boxes,f=Math.min(1,sb.t/2.2);mx=300+(B.cx*3-300)*f;my=420+(B.cy*3-420)*f;if(sb.t>2.6)gsFire()}}if(S_.st==='sale')gsAdvance()}
PIPES.update.around('draft_gunsmith2_bot',12022,function(_u,dt){if(MODE==='gsintro')gsBot();return _u(dt)});
if(window.__TESTMODE)window.__GS2={start:gsDraftStart,get GS(){return GS},GuardWatch,gunSprite,CEC_W,CECB,DISARM,waveAt,tugAim,GS2,fire:()=>gsFire()};
else if(!GS_Q.has('hold'))setTimeout(()=>gsDraftStart(),60);

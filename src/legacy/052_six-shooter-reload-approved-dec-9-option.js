/* ---------- six-shooter reload (approved Dec 9: option L): load down the sights, turn to the side, two quick spins on the trigger, turn back ---------- */
/**
 * SIXFP — the six-shooters' reload animation in your hands: each gun opens, bullets go in one by one, it turns to the
 * side, spins twice on the trigger finger, and turns back. Wrapped in one function that runs once (helpers stay
 * private); it hands out tick, draw and VS.
 */
const SIXFP=(()=>{const SS=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};const fpSprites=WART.fpSprites;
/** A bullet; pixDisk = a filled pixel circle. */
function sixRound(g,x,y,a){g.save();g.translate(x,y);g.rotate(a||0);g.fillStyle='#d8b040';g.fillRect(-2,-1,3,2);g.fillStyle='#9a7a3a';g.fillRect(1,-1,1,2);g.restore()}
function pixDisk(g,cx,cy,r,c){g.fillStyle=c;for(let y=-r;y<=r;y++){const w=Math.sqrt(Math.max(0,r*r-(y+0.5)*(y+0.5)));g.fillRect(cx-w,cy+y,w*2,1)}}
/** The revolver seen from the side (cylinder swung open or not, bullets in it, spinning). */
function revSide(g,open,mag,spin){const P=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 P(-2,0,4,7,'#6e4420');P(-2,0,1,7,'#8a5a2b');P(-3,-3,10,4,'#5a5f66');P(-3,-3,10,1,'#8a9098');P(7,-3,13,2,'#4a4f56');P(7,-3,13,1,'#6e737a');P(19,-4,1,1,'#c9ced4');P(-4,-4,2,2,'#2b1d14');
 P(1,1,3,1,'#2b1d14');P(1,2,1,2,'#2b1d14');P(3,2,1,1,'#2b1d14'); // trigger guard + trigger (the pivot)
 if(open<0.5){P(1,-4,6,5,'#6b727c');P(1,-4,6,1,'#9aa0a8')}
 if(open>0){const ox=4-open*2,oy=-5-open*4.5;P(ox-0.5,oy,1,-3-oy,'#5a5f66');pixDisk(g,ox,oy,4.6,'#4a4f56');pixDisk(g,ox,oy,4,'#7a818a');
  for(let k=0;k<6;k++){const a=-Math.PI/2+(k+(spin||0))*Math.PI/3,x=ox+Math.cos(a)*2.5,y=oy+Math.sin(a)*2.5;pixDisk(g,x,y,1.15,k<mag?'#d8b040':'#14100c');if(k<mag)P(x-0.4,y-0.6,0.8,0.6,'#f2d070')}
  pixDisk(g,ox,oy,0.7,'#3a3f46')}}
/** The pivot point the cylinder swings out on. revRear draws the revolver from behind (cylinder face with its six chambers). */
const PIV={x:2.5,y:2};
function revRear(g,open,mag,spin,inward){const P=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 P(-2,1,5,8,'#6e4420');P(-2,1,1,8,'#8a5a2b');P(-3,-5,7,6,'#5a5f66');P(-3,-5,7,1,'#8a9098');P(-1,-7,3,2,'#4a4f56');P(-1,-7,1,1,'#2b1d14');P(1,-7,1,1,'#2b1d14');P(0,-8,1,1,'#c9ced4');P(0,-6,1,2,'#2b1d14');
 if(open<0.5){P(-4,-4,9,4,'#6b727c');P(-4,-4,9,1,'#9aa0a8')}
 if(open>0){const dir=inward?1:-1,ox=dir*(5+open*7),oy=-3;P(Math.min(0,ox)+(dir>0?0:0),oy-0.5,Math.abs(ox),1,'#5a5f66');pixDisk(g,ox,oy,5,'#4a4f56');pixDisk(g,ox,oy,4.3,'#7a818a');
  for(let k=0;k<6;k++){const a=-Math.PI/2+(k+(spin||0))*Math.PI/3,x=ox+Math.cos(a)*2.7,y=oy+Math.sin(a)*2.7;pixDisk(g,x,y,1.25,k<mag?'#d8b040':'#14100c');if(k<mag)P(x-0.4,y-0.6,0.8,0.6,'#f2d070')}pixDisk(g,ox,oy,0.8,'#3a3f46')}}
// per-gun look: how open the cylinder is, and where it is in the after-reload turn and twirl
const VS={L:{open:0,post:-1,was:false},R:{open:0,post:-1,was:false}};
/** Timing of the after-reload flourish: turn to the side (0.2 s), twirl (0.62 s), turn back; POSTL = all of it. per() = seconds per bullet. */
const TURN=0.2,TWIRL=0.62,POSTL=TURN*2+TWIRL;
function per(){return typeof rPer==='function'?rPer():1.6/6}
/** Each frame: opens a gun's cylinder while it reloads, and starts the turn-and-twirl when it finishes. */
function tick(dt){if(!G||!G.L)return;for(const k of['L','R']){const q=k==='L'?G.L:G.R,v=VS[k],rel=q.reloading&&!q.clearing;
 if(rel){v.open=Math.min(1,v.open+dt/Math.min(0.18,per()*0.6));v.post=-1}else{if(v.was&&q.mag.length>=6&&fOn('sixTwirl'))v.post=0;v.open=0;if(v.post>=0){v.post+=dt*fV('sixTwSpd');if(v.post>POSTL)v.post=-1}}v.was=rel}}
/** Is any of it showing now? */
function active(){return G&&G.L&&(VS.L.was||VS.R.was||VS.L.post>=0||VS.R.post>=0)}
/** Draws one gun (side -1 = left, 1 = right) at its current point in the animation. */
function gun(g,side,q,v){const S=fpSprites();const rel=q.reloading&&!q.clearing,mag=q.mag.length,f=rel?Math.min(1,Math.max(0,q.rt)/per()):0,open=rel?v.open:0;
 if(!rel&&v.post<0)return;// only the gun that's reloading (or finishing its twirl) comes up
 const x=side<0?52:108,y=58,dy=(rel&&mag<6&&v.open>=1)?Math.sin(f*Math.PI)*12:0,p=v.post;
 let turn=0,spin=0;if(p>=0){if(p<TURN)turn=SS(p/TURN);else if(p<TURN+TWIRL){turn=1;spin=SS((p-TURN)/TWIRL)*Math.PI*4}else turn=1-SS((p-TURN-TWIRL)/TURN)}
 const tiltR=0.18,tiltS=-0.9;g.save();g.translate(x,y+dy);g.scale(2.4,2.4);if(side>0)g.scale(-1,1);if(typeof sixArm==='function')sixArm(g);
 if(turn<1){g.save();g.rotate(tiltR);g.scale(Math.max(0.02,Math.cos(turn*Math.PI/2)),1);revRear(g,open,mag,mag+f,false);if(rel&&mag<6&&open>=1&&f>0.5)sixRound(g,-16+(f-0.5)*8,-3+6-(f-0.5)*12,-0.9);g.restore()}
 if(turn>0){g.save();g.rotate(tiltS*turn+tiltR*(1-turn));g.scale(Math.max(0.02,Math.sin(turn*Math.PI/2)),1);g.rotate(spin);g.translate(-PIV.x,-PIV.y);revSide(g,0,6,0);g.restore()}
 g.drawImage(typeof gloveSpr==='function'?gloveSpr().fist:S.fist,-6,0);g.restore();
 if(rel&&v.open>0&&v.open<1){for(let k=0;k<6;k++){g.fillStyle='#c9a046';g.fillRect(x+(side<0?-26:22)+k%3*3,y-6+v.open*34+(k>2?4:0),3,2)}}}
/** A small canvas (160 × 120) the two guns are drawn on, then scaled up onto the screen; draw does that each frame (when switched on). */
const B=document.createElement('canvas');B.width=160;B.height=120;const BG=B.getContext('2d');
function draw(g){if(!active()||!fOn('sixReload'))return;BG.clearRect(0,0,160,120);BG.imageSmoothingEnabled=false;gun(BG,-1,G.L,VS.L);gun(BG,1,G.R,VS.R);
 // low in the middle while you're out; up at eye level in the middle when you're in cover
 const cv=fOn('coverView')?SS(G.coverT||0):0,sc=3+(fV('cvScale')+0.6-3)*cv,cx=480,cy=380+(300-380)*cv;g.save();g.imageSmoothingEnabled=false;g.drawImage(B,cx-80*sc,cy-52*sc,160*sc,120*sc);g.restore()}
// The parts other code may use.
return{tick,draw,VS}})();
// Run the animation each frame and draw it under the HUD (not while a long gun is in hand); in the range too.
PIPES.update.after('052_six-shooter-reload-approved-dec-9-option#63',5263,function(rdt){if(MODE==='play'&&G)SIXFP.tick(Math.min(0.05,rdt))});
PIPES.drawHUD.around('052_six-shooter-reload-approved-dec-9-option#64',5264,function(_h,g){if(G&&!(G.W&&curW()!=='six'))SIXFP.draw(g);_h(g)});
PIPES.drawRangeHUD.around('052_six-shooter-reload-approved-dec-9-option#65',5265,function(_rh,g){if(G&&!(G.W&&curW()!=='six'))SIXFP.draw(g);_rh(g)});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{SIXFP,reloadBoth,startReload,update});


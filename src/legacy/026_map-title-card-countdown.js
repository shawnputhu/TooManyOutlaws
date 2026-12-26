/* ---------- map title card & countdown ---------- */
/**
 * THE MAP BEFORE EACH STAGE — a hand-drawn map of the Dry Gulch territory showing where the stage is, a panel with its
 * name and one-line story, then a 3-2-1 countdown.
 * TAGS = each stage's one-line story, in stage order.
 */
const TAGS=['Outlaws are shooting up Main Street. Clean it up.','A sharpshooter has taken the water tower.','Somebody is ringing the church bell at all hours.','The jail has been taken over from the inside.','Rustlers are on the ranch. Mind the cows.','Catch the Gold Line before it leaves you in the dust.','Clear the cars, one passenger at a time.','Cross the canyon. Watch for falling dynamite.','The gang\'s hideout. Time to end this.'];
/** Where each stage sits on the map: [x, y, which picture to show]. */
const MAPPTS=[[150,360,'saloon'],[290,300,'tower'],[215,185,'church'],[392,138,'jail'],[540,226,'barn'],[640,336,'engine'],[790,270,'car'],[848,150,'bridge'],[690,100,'hideout']];
/** Draws a stage's little picture on the map: its building (scaled to 74 px wide), the engine (flipped to face the track), or a drawn bridge. */
function mapIcon(g,k,x,y){let s;if(k==='bridge'){g.fillStyle='#6e4420';g.fillRect(x-40,y-6,80,8);g.fillStyle='#8a5a2b';for(let i=-36;i<40;i+=8)g.fillRect(x+i,y-8,4,12);g.strokeStyle='#8a5a2b';g.lineWidth=3;for(let i=-30;i<=30;i+=20){g.beginPath();g.moveTo(x+i,y+2);g.lineTo(x+i-8,y+26);g.moveTo(x+i,y+2);g.lineTo(x+i+8,y+26);g.stroke()}return}
 s=BLD[k]?SP.bld[k]:SP.p[k];const sc=74/s.width;if(k==='engine'){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(s,-s.width*sc/2,y-s.height*sc+18,s.width*sc,s.height*sc);g.restore();return}g.drawImage(s,x-s.width*sc/2,y-s.height*sc+18,s.width*sc,s.height*sc)}
// map railroad: a winding line that runs off the paper at both ends, through the Gold Line engine (6) and its car (7)
const RAILCP=[[430,600],[470,520],[560,404],[640,350],[790,284],[870,262],[950,246],[1010,240]];
/** The railroad's smoothed points, worked out once and kept (null until first needed). */
let RAILPTS=null;
/**
 * Turns the few control points into a smooth curve (a "spline": it bends through each point instead of making sharp
 * corners), 16 points per section. Each point also stores how far along the track it is, used by railAt.
 */
function railPts(){if(RAILPTS)return RAILPTS;const P=RAILCP,o=[];for(let k=1;k<P.length-2;k++){const[a,b,c,d]=[P[k-1],P[k],P[k+1],P[k+2]];for(let j=0;j<16;j++){const t=j/16,t2=t*t,t3=t2*t;o.push([0,1].map(q=>0.5*(2*b[q]+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(-a[q]+3*b[q]-3*c[q]+d[q])*t3)))}}o.push(P[P.length-2]);let L=0;o.forEach((p,k)=>{if(k)L+=Math.hypot(p[0]-o[k-1][0],p[1]-o[k-1][1]);p[2]=L});RAILPTS=o;return o}
/** The point d pixels along the track: its x, y and angle (a = which way the track points there). */
function railAt(d){const o=railPts();for(let k=1;k<o.length;k++)if(o[k][2]>=d){const a=o[k-1],b=o[k],f=(d-a[2])/((b[2]-a[2])||1);return{x:lerp(a[0],b[0],f),y:lerp(a[1],b[1],f),a:Math.atan2(b[1]-a[1],b[0]-a[0])}}const b=o[o.length-1];return{x:b[0],y:b[1],a:0}}
/** How far along the track is the point nearest to screen position x. */
function railNear(x){const o=railPts();let best=0,bd=1e9;for(const p of o){const dd=Math.abs(p[0]-x);if(dd<bd){bd=dd;best=p[2]}}return best}
/** Draws the railroad: a trestle over the river, the sleepers (crosswise ties every 14 px) and the two rails, kept inside the map's paper. */
function drawRail(g){const o=railPts(),L=o[o.length-1][2];g.save();rr(g,27,23,906,494,11);g.clip();
 // trestle where it crosses the river
 const rv=railAt(railNear(893));g.fillStyle='#7a5530';g.fillRect(rv.x-26,rv.y+6,52,5);g.strokeStyle='#7a5530';g.lineWidth=3;for(let i=-20;i<=20;i+=13){g.beginPath();g.moveTo(rv.x+i,rv.y+8);g.lineTo(rv.x+i-5,rv.y+30);g.moveTo(rv.x+i,rv.y+8);g.lineTo(rv.x+i+5,rv.y+30);g.stroke()}
 g.strokeStyle='#5a4a3a';g.lineWidth=3;for(let d=0;d<L;d+=14){const p=railAt(d),nx=-Math.sin(p.a),ny=Math.cos(p.a);g.beginPath();g.moveTo(p.x-nx*9,p.y-ny*9);g.lineTo(p.x+nx*9,p.y+ny*9);g.stroke()}
 for(const off of[-6,6]){g.beginPath();o.forEach((p,k)=>{const q=railAt(p[2]),nx=-Math.sin(q.a),ny=Math.cos(q.a);k?g.lineTo(p[0]+nx*off,p[1]+ny*off):g.moveTo(p[0]+nx*off,p[1]+ny*off)});g.stroke()}
 g.restore()}
// two rail cars coupled between the engine (6) and the passenger car (7)
function drawRailCars(g){const d6=railNear(640),d7=railNear(790),cars=[{x:railAt(lerp(d6,d7,0.4)).x,y:0,k:'coal'},{x:railAt(lerp(d6,d7,0.68)).x,y:0,k:'box'}];
 const base=x=>railAt(railNear(x)).y;
 // couplers
 g.strokeStyle='#3a2a1c';g.lineWidth=3;g.beginPath();const xs=[668,cars[0].x,cars[1].x,758];for(let k=0;k<xs.length-1;k++){g.moveTo(xs[k],base(xs[k])-6);g.lineTo(xs[k+1],base(xs[k+1])-6)}g.stroke();
 cars.forEach(c=>{const y=base(c.x),w=c.k==='coal'?34:38,h=c.k==='coal'?14:22;g.save();g.translate(c.x,y);
  g.fillStyle='#2a2420';[-w/2+7,w/2-7].forEach(wx=>{g.beginPath();g.arc(wx,-3,4,0,7);g.fill()});
  g.fillStyle='#3a2a1c';g.fillRect(-w/2,-9,w,4);
  if(c.k==='coal'){g.fillStyle='#4a4a52';g.fillRect(-w/2+2,-9-h,w-4,h);g.fillStyle='#1c1c20';g.beginPath();g.moveTo(-w/2+3,-9-h);g.quadraticCurveTo(0,-9-h-9,w/2-3,-9-h);g.fill();g.fillStyle='#62626c';g.fillRect(-w/2+2,-9-h,w-4,2)}
  else{g.fillStyle='#9a3a24';g.fillRect(-w/2+1,-9-h,w-2,h);g.fillStyle='#7a2c1a';g.fillRect(-w/2+1,-9-h-3,w-2,3);g.strokeStyle='#e8c898';g.lineWidth=1.5;g.strokeRect(-7,-9-h+4,14,h-6);g.beginPath();g.moveTo(-7,-9-h+4);g.lineTo(7,-11);g.moveTo(7,-9-h+4);g.lineTo(-7,-11);g.stroke()}
  g.restore()})}

/** The whole map screen: the map and the stage panel. */
function drawMap(g){drawMapBase(g,G.i,TITLE?TITLE.t:0);mapPanel(g,G.i)}
/**
 * Draws the map itself for stage i (t = time, for the pulsing ring): the paper, stains, hills, the river, the railroad,
 * cactus, the dashed trail joining the stages, the rail cars, each stage (green = done, red ring = this one, faded =
 * still locked), the compass, and the "Territory of Dry Gulch" title.
 */
function drawMapBase(g,i,t){
 g.fillStyle='#5a3a1c';g.fillRect(0,0,W,H);rr(g,14,10,932,520,18);g.fillStyle='#ead2a0';g.fill();rr(g,26,22,908,496,12);g.fillStyle='#f1dfb4';g.fill();g.lineWidth=3;g.strokeStyle='#8a5a2b';g.stroke();
 g.fillStyle='rgba(138,90,43,0.08)';for(let k=0;k<40;k++){g.beginPath();g.arc((k*197)%900+40,(k*113)%480+30,8+(k*7)%22,0,7);g.fill()}
 g.fillStyle='#c9a46a';[[90,250,60],[130,230,46],[470,320,50],[520,330,38],[600,120,56],[560,110,40],[330,420,44]].forEach(([x,y,s])=>{g.beginPath();g.moveTo(x-s,y);g.lineTo(x,y-s*0.9);g.lineTo(x+s,y);g.closePath();g.fill();g.fillStyle='#efe2c0';g.beginPath();g.moveTo(x-s*0.25,y-s*0.68);g.lineTo(x,y-s*0.9);g.lineTo(x+s*0.25,y-s*0.68);g.closePath();g.fill();g.fillStyle='#c9a46a'});
 g.strokeStyle='#6fa8c8';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(905,30);g.bezierCurveTo(860,90,880,120,848,160);g.bezierCurveTo(820,200,900,260,912,330);g.stroke();g.lineWidth=4;g.strokeStyle='#9fd0e8';g.stroke();
 drawRail(g);
 [[60,420],[470,200],[750,420],[110,140],[330,240]].forEach(([x,y])=>g.drawImage(SP.p.cactus,x,y,18,28));
 g.setLineDash([10,8]);g.strokeStyle='#8a5a2b';g.lineWidth=3;g.beginPath();MAPPTS.forEach((p,k)=>{k?g.lineTo(p[0],p[1]+30):g.moveTo(p[0],p[1]+30)});g.stroke();g.setLineDash([]);
 drawRailCars(g);
 MAPPTS.forEach((p,k)=>{const done=k<i||SAVE.high[k]>0,cur=k===i;g.globalAlpha=cur||done||k<SAVE.unlocked?1:0.5;mapIcon(g,p[2],p[0],p[1]);g.globalAlpha=1;
  const bx=p[0],by=p[1]+30;if(cur){const pr=18+Math.sin(t*5)*4;g.beginPath();g.arc(bx,by,pr,0,7);g.strokeStyle='#c0392b';g.lineWidth=3;g.stroke()}
  g.beginPath();g.arc(bx,by,12,0,7);g.fillStyle=cur?'#c0392b':done?'#5a9a40':'#8a5a2b';g.fill();g.lineWidth=2;g.strokeStyle='#fff8ec';g.stroke();if(done&&!cur){g.strokeStyle='#fff8ec';g.lineWidth=3;g.beginPath();g.moveTo(bx-5,by);g.lineTo(bx-1,by+4);g.lineTo(bx+6,by-5);g.stroke()}else sans(g,String(k+1),bx,by+1,13,'#fff8ec','center',800)});
 const cx=86,cy=86;g.strokeStyle='#8a5a2b';g.lineWidth=2;g.beginPath();g.arc(cx,cy,30,0,7);g.stroke();g.fillStyle='#8a5a2b';[[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy])=>{g.beginPath();g.moveTo(cx+dx*34,cy+dy*34);g.lineTo(cx-dy*7,cy+dx*7);g.lineTo(cx+dy*7,cy-dx*7);g.closePath();g.fill()});txt(g,'N',cx,cy-46,15,'#5a3a1c');
 rr(g,330,30,300,38,8);g.fillStyle='#8a3a2a';g.fill();txt(g,'Territory of Dry Gulch',480,50,20,'#f6e7c8');
 }
/** The stage panel: "Stage N · name", its story line, and the buttons (Weapons when long guns are owned, Start, Menu). */
function mapPanel(g,i){rr(g,250,410,460,104,20);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,`Stage ${i+1} · ${G.st.name}`,480,436,28,'#4a2c14');sans(g,TAGS[i],480,464,14,'#7a5a3a');
 if(typeof wUnlocked==='function'&&wUnlocked()&&WLONG.some(wOwned)&&!G.daily&&!G.rush)button(g,262,476,100,32,'Weapons',()=>{const k=G.i;openLoadout(()=>startStage(k,true,true));if(LO)LO.from='title'},{size:15,fill:'#c9a46a'});
 button(g,370,476,140,32,'Start',startCountdown,{fill:'#f2c94c',size:17});button(g,520,476,90,32,'Menu',()=>{MODE='menu';G=null},{size:15})}
/** The countdown: "Get ready" and a big 3, 2, 1 that shrinks each second. */
function drawCountdown(g){g.fillStyle='rgba(30,18,10,0.35)';g.fillRect(0,0,W,H);const n=Math.max(1,Math.ceil(CD)),f=CD-Math.floor(CD);outlined(g,'Get ready',480,170,30,'#fff8ec');outlined(g,String(n),480,270,Math.round(110+60*f),'#f2c94c')}


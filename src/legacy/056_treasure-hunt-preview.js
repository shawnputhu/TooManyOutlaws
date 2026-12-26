/* ---------- Treasure Hunt (preview) ----------
   An old western map on a 10 x 7 grid. Landmarks overlap and some span many cells (the river, the canyon, the railroad, the desert,
   the grasslands, the cactus forest, the mountains). Seven clues, one from each boss, combine landmarks and narrow the treasure
   down to exactly one cell. Mark cells with X (likely), grey (ruled out) or ? (maybe). The first dig is free; each wrong dig after costs more. */
const TM_={C:10,R:7,X0:40,Y0:72,CW:64,CH:60,cols:'ABCDEFGHIJ'};
/** The map's areas that span many cells: mountains, the river, the canyon, the railroad, desert, grasslands, cactus forest ([column, row] lists). */
const TMAP_={
 mount:[[0,0],[1,0],[2,0],[0,1],[1,1],[6,0],[7,0],[8,0]],
 river:[[2,1],[2,2],[3,2],[3,3],[4,3],[4,4],[4,5],[5,5],[5,6]],
 canyon:[[7,1],[8,1],[8,2],[9,2],[9,3]],
 rail:[[0,4],[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4]],
 desert:[[6,5],[7,5],[8,5],[9,5],[6,6],[7,6],[8,6],[9,6],[7,4],[8,4],[9,4]],
 grass:[[4,1],[5,1],[4,2],[5,2],[6,2],[5,3],[6,3],[7,3]],
 cactus:[[0,5],[1,5],[0,6],[1,6],[2,6]]};
/** Point landmarks (one cell each): the waterfall, the mines, the oasis, the cave, the forts, the bridges, the hanging tree, the windmill... */
const TMLM=[ // point landmarks: [id, name, col, row, kind]
 ['falls','the waterfall',2,1,'falls'],['coal','the coal mine',0,2,'mine'],['gold','the gold mine',7,0,'mine'],['silver','the silver mine',1,0,'mine'],['copper','the copper mine',9,0,'mine'],
 ['oasis','the oasis',8,6,'oasis'],['cave','the cave',0,1,'cave'],['potter','the potter\'s field',3,6,'potter'],['fortA','the old fort',6,1,'fort'],['fortB','the ruined fort',9,5,'fort'],
 ['bridgeR','the railroad bridge',4,4,'bridge'],['bridgeC','the canyon footbridge',8,2,'bridge'],['store','the Inconvenience Store',3,5,'store'],
 ['tree','the hanging tree',3,1,'tree'],['wagon','the wagon wreck',7,2,'wagon'],['mill','the windmill',1,3,'mill']];
/** The regions' names as the clues write them. */
const TMREG={desert:'the Painted Desert',grass:'the grasslands',cactus:'the cactus forest',mount:'the mountains'};
/**
 * Grid helpers: tmIn = is cell (c, r) in list L; tmTouch = is it right next to L (including diagonally) but not in it;
 * tmMd = steps apart going only across and down ("Manhattan distance"); tmCd = steps apart when diagonal steps count ("king's moves").
 */
const tmIn=(L,c,r)=>L.some(p=>p[0]===c&&p[1]===r);
const tmTouch=(L,c,r)=>L.some(([a,b])=>Math.max(Math.abs(a-c),Math.abs(b-r))===1)&&!tmIn(L,c,r);
const tmMd=(a,b,c,d)=>Math.abs(a-c)+Math.abs(b-d),tmCd=(a,b,c,d)=>Math.max(Math.abs(a-c),Math.abs(b-d));
/** You can dig anywhere except in the river or the canyon. */
function tmDiggable(c,r){return!tmIn(TMAP_.river,c,r)&&!tmIn(TMAP_.canyon,c,r)}
/** Every diggable cell (made once at start-up). */
const TMCELLS=[];
for(let r=0;r<TM_.R;r++)for(let c=0;c<TM_.C;c++)if(tmDiggable(c,r))TMCELLS.push([c,r]);
/** The leftmost and rightmost river cells in row r (for "east / west of the river" clues). */
function tmRiverCol(r){const xs=TMAP_.river.filter(p=>p[1]===r).map(p=>p[0]);return xs.length?[Math.min(...xs),Math.max(...xs)]:null}
// every clue: [type, sentence, test(c,r)]; all are true for the treasure cell
function tmClues(tc,tr){const out=[],LM=TMLM,lm=id=>LM.find(l=>l[0]===id);
 for(const k in TMREG){const inn=tmIn(TMAP_[k],tc,tr);out.push(['region',inn?`It lies in ${TMREG[k]}.`:`It is not in ${TMREG[k]}.`,(c,r)=>tmIn(TMAP_[k],c,r)===inn])}
 for(const[k,nm]of[['river','the river'],['rail','the railroad'],['canyon','the canyon']]){const t=tmTouch(TMAP_[k],tc,tr)||(k==='rail'&&tmIn(TMAP_.rail,tc,tr));out.push(['touch',t?`It is right beside ${nm}.`:`It is nowhere beside ${nm}.`,(c,r)=>(tmTouch(TMAP_[k],c,r)||(k==='rail'&&tmIn(TMAP_.rail,c,r)))===t])}
 {const s=tr<4?'north':tr>4?'south':'on';out.push(['rail',s==='on'?'It is buried under the railroad tracks.':`It is ${s} of the railroad tracks.`,(c,r)=>(r<4?'north':r>4?'south':'on')===s])}
 {const rc=tmRiverCol(tr);if(rc&&(tc<rc[0]||tc>rc[1])){const w=tc<rc[0];out.push(['bank',`It is on the ${w?'west':'east'} bank of the river.`,(c,r)=>{const q=tmRiverCol(r);return!!q&&(w?c<q[0]:c>q[1])}])}}
 for(const l of LM){const[,n,lc,lr]=l,d=tmCd(tc,tr,lc,lr);
  if(d<=2)out.push(['near',`It is within 2 steps of ${n} (diagonals count).`,(c,r)=>tmCd(c,r,lc,lr)<=2]);
  if(d>=4)out.push(['far',`It is at least 4 steps from ${n}.`,(c,r)=>tmCd(c,r,lc,lr)>=4]);
  const ns=tr<lr?'north':tr>lr?'south':'',ew=tc<lc?'west':tc>lc?'east':'';if(ns&&ew)out.push(['dir',`It is ${ns}-${ew} of ${n}.`,(c,r)=>(r<lr?'north':r>lr?'south':'')===ns&&(c<lc?'west':c>lc?'east':'')===ew]);
  if(tc===lc||tr===lr)out.push(['line',`It lines up with ${n}, in the same row or column.`,(c,r)=>c===lc||r===lr])}
 // comparisons and between
 const mines=LM.filter(l=>l[4]==='mine');for(let a=0;a<LM.length;a++)for(let b=a+1;b<LM.length;b++){const A=LM[a],B=LM[b],da=tmMd(tc,tr,A[2],A[3]),db=tmMd(tc,tr,B[2],B[3]);if(da!==db){const[C1,C2]=da<db?[A,B]:[B,A];out.push(['closer',`It is closer to ${C1[1]} than to ${C2[1]} (walking, no diagonals).`,(c,r)=>tmMd(c,r,C1[2],C1[3])<tmMd(c,r,C2[2],C2[3])])}
  const x0=Math.min(A[2],B[2]),x1=Math.max(A[2],B[2]),y0=Math.min(A[3],B[3]),y1=Math.max(A[3],B[3]);if(x1-x0>=2&&y1-y0>=2&&tc>=x0&&tc<=x1&&tr>=y0&&tr<=y1)out.push(['between',`It lies between ${A[1]} and ${B[1]} (inside the box they make).`,(c,r)=>c>=x0&&c<=x1&&r>=y0&&r<=y1])}
 {const n=mines.filter(m=>tmCd(tc,tr,m[2],m[3])<=3).length;out.push(['count',n===0?'No mine is within 3 steps of it.':`Exactly ${['','one mine is','two mines are','three mines are','four mines are'][n]} within 3 steps of it.`,(c,r)=>mines.filter(m=>tmCd(c,r,m[2],m[3])<=3).length===n])}
 return out}
// choose 7 clues (one per boss) that leave exactly one cell; no clue gives it away early, and no more than 2 of one type
function tmMake(){for(let tries=0;tries<500;tries++){const T=TMCELLS[Math.floor(Math.random()*TMCELLS.length)];const pool=tmClues(T[0],T[1]);let cand=TMCELLS.slice();const chosen=[],types={};
  for(let k=0;k<7;k++){const opts=pool.filter(p=>!chosen.includes(p)&&(types[p[0]]||0)<2).map(p=>({p,left:cand.filter(([c,r])=>p[2](c,r))})).filter(o=>o.left.length<cand.length&&(k===6?o.left.length===1:o.left.length>1));
   if(!opts.length)break;opts.sort((a,b)=>b.left.length-a.left.length);const o=k<6?opts[Math.floor(Math.random()*Math.min(opts.length,Math.max(3,Math.floor(opts.length*0.5))))]:opts[0];chosen.push(o.p);types[o.p[0]]=(types[o.p[0]]||0)+1;cand=o.left}
  if(cand.length===1&&chosen.length===7&&cand[0][0]===T[0]&&cand[0][1]===T[1])return{T,clues:chosen.map(p=>p[1])}}
 return null}
/** Which boss gives each of the seven clues (their places). */
const TMBOSS=['Cactus Farm','Morgue','Cemetery','Courthouse','Post Office','Gold Mine','Bank'];
/** TR = the treasure hunt while playing: the puzzle, your marks, dug cells, the tool, digs and money spent. */
let TR=null;
/** Starts a hunt with a fresh puzzle. */
function startTreasure(){const M=tmMake();if(!M){hint('Try again');return}TR={M,marks:{},dug:{},tool:'x',digs:0,spent:0,found:false,t:0,intro:true,msg:null};MODE='treasure';try{musicPlay('screen-map')}catch(e){}}
/** The cost of the next dig: free the first time, then $50 × the digs made so far. */
function tmDigCost(){return TR.digs===0?0:50*TR.digs}
/** Which grid cell (column, row) is at screen point (x, y), if any. */
function tmCell(x,y){const c=Math.floor((x-TM_.X0)/TM_.CW),r=Math.floor((y-TM_.Y0)/TM_.CH);return c>=0&&c<TM_.C&&r>=0&&r<TM_.R?[c,r]:null}
/** A click on the map: dig (finds the treasure or "Nothing but dirt"), or put / remove a mark (X, grey, ?). */
function tmClick(){if(!TR||TR.intro||TR.found)return false;const cell=tmCell(mx,my);if(!cell)return false;const[c,r]=cell,key=c+','+r;
 if(TR.tool==='dig'){if(TR.dug[key])return true;if(!tmDiggable(c,r)){TR.msg={t:0,txt:'You can\'t dig in the '+(tmIn(TMAP_.river,c,r)?'river':'canyon')+'.'};return true}
  const cost=tmDigCost();TR.spent+=cost;TR.digs++;TR.dug[key]=true;SFX.thud();
  if(c===TR.M.T[0]&&r===TR.M.T[1]){TR.found=true;TR.foundT=0;SFX.coin();SFX.bell()}else TR.msg={t:0,txt:'Nothing but dirt'+(cost?` (-$${cost})`:' (first dig is free)')+'.'};return true}
 const cur=TR.marks[key];TR.marks[key]=cur===TR.tool?null:TR.tool;SFX.click();return true}
// map drawing: parchment, burnt edges, ink
function tmInk(a){return`rgba(70,40,18,${a})`}
/** Map drawings in ink: a mountain, a cactus, and the landmark icons. */
function tmMountain(g,x,y,s){g.fillStyle='#c9a46a';g.beginPath();g.moveTo(x-14*s,y+10*s);g.lineTo(x,y-12*s);g.lineTo(x+14*s,y+10*s);g.fill();g.strokeStyle=tmInk(0.85);g.lineWidth=1.6;g.beginPath();g.moveTo(x-14*s,y+10*s);g.lineTo(x,y-12*s);g.lineTo(x+14*s,y+10*s);g.stroke();g.beginPath();g.moveTo(x,y-12*s);g.lineTo(x+4*s,y+10*s);g.stroke();g.fillStyle='#fff8ec';g.beginPath();g.moveTo(x-4*s,y-6*s);g.lineTo(x,y-12*s);g.lineTo(x+4*s,y-6*s);g.fill()}
function tmCactus(g,x,y,s){g.strokeStyle='#4a6a2a';g.lineWidth=2.4*s;g.lineCap='round';g.beginPath();g.moveTo(x,y+8*s);g.lineTo(x,y-8*s);g.moveTo(x,y);g.lineTo(x-5*s,y);g.lineTo(x-5*s,y-5*s);g.moveTo(x,y-2*s);g.lineTo(x+5*s,y-2*s);g.lineTo(x+5*s,y-7*s);g.stroke();g.lineCap='butt'}
function tmIcon(g,k,x,y){g.lineWidth=1.6;g.strokeStyle=tmInk(0.9);const I=tmInk(0.9);
 if(k==='mine'){g.fillStyle='#3a2414';g.beginPath();g.arc(x,y+4,9,Math.PI,0);g.fill();g.fillRect(x-9,y+4,18,3);g.strokeStyle='#8a5a2b';g.lineWidth=2;g.beginPath();g.moveTo(x-11,y+6);g.lineTo(x-11,y-6);g.lineTo(x+11,y-6);g.lineTo(x+11,y+6);g.stroke()}
 if(k==='falls'){g.fillStyle='#7aa8c8';g.fillRect(x-6,y-10,12,18);g.strokeStyle='#fff8ec';for(let k2=-4;k2<=4;k2+=4){g.beginPath();g.moveTo(x+k2,y-10);g.lineTo(x+k2,y+8);g.stroke()}}
 if(k==='oasis'){g.fillStyle='#6aa0c0';g.beginPath();g.ellipse(x,y+5,12,5,0,0,7);g.fill();g.strokeStyle='#4a6a2a';g.lineWidth=2;g.beginPath();g.moveTo(x-4,y+3);g.quadraticCurveTo(x-6,y-6,x-2,y-10);g.stroke();g.fillStyle='#4a6a2a';for(const a of[-1.6,-0.8,0,0.8])g.fillRect(x-2+Math.cos(a)*6-3,y-10+Math.sin(a)*3,6,2)}
 if(k==='cave'){g.fillStyle='#14100c';g.beginPath();g.ellipse(x,y+4,8,7,0,Math.PI,0);g.fill();g.fillRect(x-8,y+4,16,2)}
 if(k==='potter'){g.fillStyle=I;for(const[a,b]of[[-8,0],[0,-4],[8,2]]){g.fillRect(x+a-1,y+b-5,3,10);g.fillRect(x+a-4,y+b-2,9,2)}}
 if(k==='fort'){g.fillStyle='#a07a4a';g.fillRect(x-12,y-4,24,12);for(let k2=-12;k2<12;k2+=6)g.fillRect(x+k2,y-8,4,4);g.strokeRect(x-12,y-4,24,12);g.fillStyle='#14100c';g.fillRect(x-3,y+2,6,6);g.strokeStyle='#9a1f18';g.beginPath();g.moveTo(x-12,y-4);g.lineTo(x+12,y+8);g.stroke()}
 if(k==='bridge'){g.strokeStyle=tmInk(1);g.lineWidth=2;g.beginPath();g.moveTo(x-14,y+4);g.quadraticCurveTo(x,y-6,x+14,y+4);g.stroke();for(let k2=-10;k2<=10;k2+=5){g.beginPath();g.moveTo(x+k2,y+2-(10-Math.abs(k2))*0.45);g.lineTo(x+k2,y+6);g.stroke()}}
 if(k==='store'){g.fillStyle='#c98a5a';g.fillRect(x-11,y-6,22,14);g.fillStyle='#7a4b22';g.fillRect(x-13,y-9,26,4);g.fillStyle='#14100c';g.fillRect(x-3,y+1,6,7);g.strokeRect(x-11,y-6,22,14)}
 if(k==='tree'){g.strokeStyle='#5a3a1c';g.lineWidth=3;g.beginPath();g.moveTo(x,y+8);g.lineTo(x,y-8);g.lineTo(x+10,y-8);g.stroke();g.lineWidth=1;g.beginPath();g.moveTo(x+8,y-8);g.lineTo(x+8,y-1);g.stroke();g.beginPath();g.arc(x+8,y+1,2,0,7);g.stroke()}
 if(k==='wagon'){g.strokeStyle=tmInk(0.9);g.lineWidth=2;g.beginPath();g.arc(x-6,y+4,5,0,7);g.stroke();g.beginPath();g.arc(x+7,y+6,4,0,Math.PI);g.stroke();g.fillStyle='#e8dcc4';g.beginPath();g.moveTo(x-10,y);g.quadraticCurveTo(x,y-14,x+12,y+2);g.fill();g.stroke()}
 if(k==='mill'){g.strokeStyle=tmInk(0.9);g.lineWidth=2;g.beginPath();g.moveTo(x-5,y+9);g.lineTo(x,y-4);g.lineTo(x+5,y+9);g.stroke();for(let a=0;a<4;a++){const an=a*Math.PI/2+0.3;g.beginPath();g.moveTo(x,y-4);g.lineTo(x+Math.cos(an)*10,y-4+Math.sin(an)*10);g.stroke()}}}
/** Draws the old map: paper, the grid with letters and numbers, the regions, the river and canyon, the landmarks, your marks and holes. */
function drawTreasureMap(g){const{X0,Y0,CW,CH,C,R}=TM_,MW=C*CW,MH=R*CH;
 g.fillStyle='#3b2516';g.fillRect(0,0,W,H);
 // parchment with burnt, torn edges
 const pg=g.createRadialGradient(X0+MW/2,Y0+MH/2,60,X0+MW/2,Y0+MH/2,420);pg.addColorStop(0,'#efdcaa');pg.addColorStop(1,'#d2b072');
 g.save();g.beginPath();{const L=X0-22,Rr=X0+MW+22,T=Y0-36,B=Y0+MH+22,j=k=>Math.sin(k*2.17)*5+Math.sin(k*0.71)*4;let k=0;g.moveTo(L,T);for(let x=L;x<=Rr;x+=14)g.lineTo(x,T+j(k++));for(let y=T;y<=B;y+=14)g.lineTo(Rr+j(k++),y);for(let x=Rr;x>=L;x-=14)g.lineTo(x,B+j(k++));for(let y=B;y>=T;y-=14)g.lineTo(L+j(k++),y);g.closePath()}
 g.fillStyle=pg;g.fill();g.lineWidth=9;g.strokeStyle='rgba(70,35,12,0.65)';g.stroke();g.lineWidth=3;g.strokeStyle='rgba(30,14,4,0.8)';g.stroke();g.clip();
 g.fillStyle='rgba(120,80,30,0.07)';for(let k=0;k<30;k++){g.beginPath();g.arc(X0+(k*173)%MW,Y0+(k*97)%MH,18+(k%5)*14,0,7);g.fill()}
 const at=(c,r)=>[X0+c*CW+CW/2,Y0+r*CH+CH/2];
 // regions
 for(const[c,r]of TMAP_.desert){const[x,y]=at(c,r);g.fillStyle='rgba(222,170,100,0.35)';g.fillRect(x-CW/2,y-CH/2,CW,CH);g.fillStyle=tmInk(0.35);for(let k=0;k<14;k++)g.fillRect(x-28+(k*23)%56,y-24+(k*17)%48,2,2);g.strokeStyle=tmInk(0.4);g.lineWidth=1.2;g.beginPath();g.arc(x-8,y+18,12,Math.PI*1.15,Math.PI*1.85);g.stroke()}
 for(const[c,r]of TMAP_.grass){const[x,y]=at(c,r);g.fillStyle='rgba(150,170,90,0.35)';g.fillRect(x-CW/2,y-CH/2,CW,CH);g.strokeStyle='rgba(70,90,30,0.7)';g.lineWidth=1.3;for(let k=0;k<6;k++){const gx=x-24+(k*19)%50,gy=y-16+(k*23)%36;g.beginPath();g.moveTo(gx,gy+6);g.lineTo(gx-3,gy);g.moveTo(gx,gy+6);g.lineTo(gx,gy-1);g.moveTo(gx,gy+6);g.lineTo(gx+3,gy);g.stroke()}}
 for(const[c,r]of TMAP_.cactus){const[x,y]=at(c,r);for(const[a,b]of[[-16,-10],[10,-4],[-4,14],[18,16]])tmCactus(g,x+a,y+b,0.9)}
 for(const[c,r]of TMAP_.mount){const[x,y]=at(c,r);tmMountain(g,x-12,y+4,1);tmMountain(g,x+12,y-4,1.2)}
 // canyon: a jagged ravine across its cells, dark floor with lit rims
 {const pts=TMAP_.canyon.map(([c,r])=>at(c,r));pts.unshift([pts[0][0]-34,pts[0][1]+4]);const side=(o,jit)=>pts.map(([x,y],k)=>[x+o*0.5+Math.sin(k*3.1)*jit,y-o+Math.cos(k*2.3)*jit]);
  const A=side(15,6),B=side(-15,6);g.beginPath();A.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));B.slice().reverse().forEach(([x,y])=>g.lineTo(x,y));g.closePath();{const gr=g.createLinearGradient(0,0,0,300);gr.addColorStop(0,'#5a2e16');gr.addColorStop(1,'#7a4422');g.fillStyle=gr;g.fill()}
  g.beginPath();const C2=side(0,2);C2.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle='#3a1a0c';g.lineWidth=4;g.stroke();
  g.strokeStyle=tmInk(0.9);g.lineWidth=1.6;for(const S of[A,B]){g.beginPath();S.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  g.strokeStyle=tmInk(0.5);g.lineWidth=1;for(let k=0;k<A.length;k++){const[x,y]=A[k];g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y+6);g.stroke()}}
 // river: winding blue ink from the waterfall
 g.strokeStyle='#6a9ab8';g.lineWidth=12;g.lineCap='round';g.beginPath();TMAP_.river.forEach(([c,r],k)=>{const[x,y]=at(c,r);k?g.quadraticCurveTo(x+(k%2?14:-14),y-CH/2,x,y):g.moveTo(x,y)});{const[x,y]=at(5,6);g.lineTo(x+6,y+40)}g.stroke();g.strokeStyle='rgba(255,255,255,0.45)';g.lineWidth=2;g.stroke();g.lineCap='butt';
 // railroad with ties
 {const[x0,y0]=at(0,4),[x1]=at(9,4);g.strokeStyle=tmInk(0.9);g.lineWidth=2;for(const o of[-4,4]){g.beginPath();g.moveTo(x0-40,y0+o);g.lineTo(x1+40,y0+o);g.stroke()}for(let x=x0-40;x<x1+40;x+=9){g.beginPath();g.moveTo(x,y0-7);g.lineTo(x,y0+7);g.stroke()}}
 // landmarks
 for(const[,n,c,r,k]of TMLM){const[x,y]=at(c,r);tmIcon(g,k,x,y-6);const lab=n.replace(/^the /,'').replace('canyon footbridge','footbridge').replace('railroad bridge','rail bridge').replace('Inconvenience Store','Inconvenience St.');g.font="11px 'Rye', Georgia, serif";g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(239,220,170,0.75)';const w=g.measureText(lab).width;g.fillRect(x-w/2-2,y+14,w+4,13);g.fillStyle=tmInk(1);g.fillText(lab,x,y+21)}
 // region names
 const rl=(t,x,y,a)=>{g.save();g.translate(x,y);g.rotate(a||0);g.font="italic 14px Georgia, serif";g.textAlign='center';g.fillStyle=tmInk(0.75);g.fillText(t,0,0);g.restore()};
 rl('Painted Desert',...at(7.6,5.55),-0.05);rl('Grasslands',...at(5.6,2.1),0);rl('Cactus Forest',...at(1,5.6),0);rl('Rattlesnake Canyon',...at(8.4,1.55),0.45);rl('Iron Horse Line',...at(6.5,3.72),0);rl('Snake River',...at(3.55,2.55),0.9);rl('Lonesome Peaks',...at(1,0.6),0);
 // compass rose
 {const cx=X0+MW-26,cy=Y0+MH-22;g.strokeStyle=tmInk(0.8);g.lineWidth=1.5;g.beginPath();g.arc(cx,cy,16,0,7);g.stroke();g.fillStyle=tmInk(0.85);g.beginPath();g.moveTo(cx,cy-24);g.lineTo(cx+5,cy);g.lineTo(cx,cy+24);g.lineTo(cx-5,cy);g.fill();g.beginPath();g.moveTo(cx-24,cy);g.lineTo(cx,cy-5);g.lineTo(cx+24,cy);g.lineTo(cx,cy+5);g.fill();txt(g,'N',cx,cy-34,13,tmInk(1))}
 // grid (dashed) and marks
 g.strokeStyle=tmInk(0.35);g.lineWidth=1;g.setLineDash([3,4]);for(let c=0;c<=C;c++){g.beginPath();g.moveTo(X0+c*CW,Y0);g.lineTo(X0+c*CW,Y0+MH);g.stroke()}for(let r=0;r<=R;r++){g.beginPath();g.moveTo(X0,Y0+r*CH);g.lineTo(X0+MW,Y0+r*CH);g.stroke()}g.setLineDash([]);
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){const key=c+','+r,m=TR&&TR.marks[key],x=X0+c*CW,y=Y0+r*CH;
  if(m==='grey'){g.fillStyle='rgba(60,50,40,0.45)';g.fillRect(x+1,y+1,CW-2,CH-2)}
  if(m==='x'){g.strokeStyle='#9a1f18';g.lineWidth=4;g.beginPath();g.moveTo(x+16,y+12);g.lineTo(x+CW-16,y+CH-12);g.moveTo(x+CW-16,y+12);g.lineTo(x+16,y+CH-12);g.stroke()}
  if(m==='q')txt(g,'?',x+CW/2,y+CH/2,30,'#24406e');
  if(TR&&TR.dug[key]){const found=TR.found&&c===TR.M.T[0]&&r===TR.M.T[1];g.fillStyle='#3a2414';g.beginPath();g.ellipse(x+CW/2,y+CH/2+8,16,8,0,0,7);g.fill();g.fillStyle='#8a5a2b';g.beginPath();g.ellipse(x+CW/2+14,y+CH/2+2,9,5,0,0,7);g.fill();
   if(found){const b=Math.sin((TR.foundT||0)*6)*2;g.fillStyle='#7a4b22';g.fillRect(x+CW/2-14,y+CH/2-14+b,28,18);g.fillStyle='#c9a046';g.fillRect(x+CW/2-14,y+CH/2-8+b,28,3);g.fillRect(x+CW/2-3,y+CH/2-10+b,6,7);g.fillStyle='#f2c94c';for(let k=0;k<5;k++)g.fillRect(x+CW/2-12+k*6,y+CH/2-17+b,4,4)}}}
 g.restore();
 for(let c=0;c<C;c++)txt(g,TM_.cols[c],X0+c*CW+CW/2,Y0-14,14,'#f6e7c8');for(let r=0;r<R;r++)txt(g,String(r+1),X0-16,Y0+r*CH+CH/2,14,'#f6e7c8');
 txt(g,'Treasure Hunt',X0+MW/2,22,24,'#f2c94c');sans(g,'PREVIEW',X0+MW/2+122,24,11,'#e0a090','left',800)}
/** The treasure hunt screen: the map, the clue panel, tool buttons, money spent, and the found-it celebration. */
function drawTreasure(g){if(!TR){MODE='menu';return}drawTreasureMap(g);
 if(window.PROTO_HUD)protoTreasureHUD(g);else{
 // clue panel and tools
 const px=696;rr(g,px,40,254,486,14);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,'Clues',px+127,62,18,'#4a2c14');let y=80;TR.M.clues.forEach((c,i)=>{sans(g,(i+1)+' · '+TMBOSS[i],px+12,y+6,10,'#9a1f18','left',800);y=para(g,c,px+12,y+12,230,11.5,'#3a2414')+6});
 const tools=[['dig','Dig'+(TR.digs?` $${tmDigCost()}`:' (free)')],['x','X'],['grey','Rule out'],['q','?']];
 tools.forEach(([k,l],i)=>{const bx=px+10+(i%2)*120,by=426+Math.floor(i/2)*42;button(g,bx,by,114,36,l,()=>{TR.tool=k},{size:13,fill:TR.tool===k?'#f2c94c':'#fff8ec'})});
 sans(g,`Digs: ${TR.digs} · Spent: $${TR.spent}`,px+127,516,11,'#7a5a3a','center',700);
 if(TR.msg){TR.msg.t+=1/60;if(TR.msg.t<2.4){rr(g,170,494,420,32,12);g.fillStyle='rgba(255,248,236,0.95)';g.fill();sans(g,TR.msg.txt,380,510,14,'#3a2414','center',800)}else TR.msg=null}
 }
 if(TR.found){TR.foundT=(TR.foundT||0)+1/60;if(TR.foundT>1.2){g.fillStyle='rgba(20,10,4,0.65)';g.fillRect(0,0,W,H);rr(g,240,130,480,280,22);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();
  txt(g,'You found the treasure!',480,178,28,'#2e6b2e');sans(g,'Buried at '+TM_.cols[TR.M.T[0]]+(TR.M.T[1]+1),480,214,15,'#3a2414','center',800);
  const reward=Math.max(0,2000-TR.spent);sans(g,`Digs: ${TR.digs} · Spent: $${TR.spent} · Treasure: $${reward}`,480,244,14,'#3a2414','center',700);sans(g,'(preview: nothing goes into your bank)',480,266,11,'#7a5a3a','center',700);
  button(g,290,320,180,48,'New map',startTreasure,{size:18,fill:'#f2c94c'});button(g,490,320,180,48,'Menu',()=>{TR=null;MODE='menu';try{musicPlay('screen-menu')}catch(e){}},{size:18})}}
 if(TR.intro){g.fillStyle='rgba(20,10,4,0.72)';g.fillRect(0,0,W,H);rr(g,150,70,660,400,22);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();txt(g,'Treasure Hunt',480,112,30,'#4a2c14');
  let yy=140;for(const l of['Each boss you beat gives up one clue. Together the seven clues point to exactly one square on the map.','Mark squares as you work it out: X where you think it is, Rule out to grey a square, ? for maybe. Tap a mark again to clear it.','Then pick Dig and tap a square. The first dig is free; every wrong dig after that costs more ($50, $100, $150…).','"Steps" count squares, and diagonals count unless a clue says walking. The river and the canyon can\'t be dug.','In this preview you get all seven clues at once.'])yy=para(g,l,190,yy,580,15,'#3a2414')+10;
  button(g,380,400,200,48,'Start',()=>{TR.intro=false},{size:20,fill:'#f2c94c'});button(g,600,408,120,34,'Back',()=>{TR=null;MODE='menu'},{size:14})}}
// Input: clicks on the map; keys D (dig), X, G (grey), Q (?) pick the tool, Escape leaves.
PIPES.onLeft.around('056_treasure-hunt-preview#73',5673,function(_l){if(MODE==='treasure'&&TR&&!SETT){if(tmClick())return}return _l()});
PIPES.onKey.around('056_treasure-hunt-preview#74',5674,function(_k,code){if(MODE==='treasure'&&TR){const m={KeyD:'dig',KeyX:'x',KeyG:'grey',KeyQ:'q'}[code];if(m)TR.tool=m;if(code==='Escape'){TR=null;MODE='menu'}return}return _k(code)});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{startTreasure,trGet:()=>TR,tmMake,tmClick,onLeft,onKey});


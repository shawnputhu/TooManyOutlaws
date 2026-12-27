/* ---------- stages ---------- */
/** How big a person standing at height y looks: further down the screen = nearer = bigger (3 at y 360, growing 0.022 per pixel). */
const gs=y=>3+(y-360)*0.022;
/**
 * THE NINE STAGES, in order. Each has:
 *   name, type ('town', 'chase' = on horseback after the train, 'interior' = inside the train, 'bridge'), time (seconds),
 *   cover (what you duck behind: crates, hay, rocks, sandbags, horse),
 *   bld   buildings: [which building, x, y, size] (their windows and doors become spawn points)
 *   props props in the street: [which, x, y of its base, size] (outlaws pop up behind them)
 *   ground the strips of street outlaws walk along: [left x, right x, y]
 *   roofs  spots on rooftops: [x, y, size];  deco = extra scenery (fence, cliff);  cows = how many cows wander about.
 */
const STAGES=[
 {name:'Main Street',type:'town',time:150,cover:'crates',bld:[['saloon',36,192,3],['bank',384,192,3],['store',732,192,3]],props:[['wagon',112,472,4],['barrel',600,462,5],['barrel',645,462,5],['crateStack',822,478,4]],ground:[[60,900,412],[80,880,448]],roofs:[],deco:[]},
 {name:'Water Tower',type:'town',time:150,cover:'crates',bld:[['store',16,192,3],['tower',352,104,4],['saloon',752,192,3]],props:[['trough',445,384,5],['barrel',700,462,5],['hay',815,470,5]],ground:[[60,900,410],[90,870,450]],roofs:[[410,146,3],[550,146,3]],deco:[]},
 {name:'Church',type:'town',time:150,cover:'crates',bld:[['store',8,192,3],['church',320,40,5],['jail',760,192,3]],props:[['crateStack',170,478,4],['barrel',700,462,5],['barrel',745,462,5]],ground:[[60,900,410],[90,870,452]],roofs:[],deco:[]},
 {name:'Jailhouse',type:'town',time:150,cover:'crates',bld:[['saloon',20,192,3],['jail',352,136,4],['bank',748,192,3]],props:[['wagon',104,472,4],['trough',590,460,5],['crateStack',822,478,4]],ground:[[60,900,410],[90,870,450]],roofs:[],deco:[]},
 {name:'Cattle Ranch',type:'town',time:150,cover:'hay',bld:[['barn',352,136,4]],props:[['hay',120,468,5],['hay',780,468,5],['trough',560,452,5]],ground:[[60,900,408],[90,870,448]],roofs:[],deco:'fence',cows:3},
 {name:'Train Chase',type:'chase',time:160,cover:'horse'},
 {name:'Inside the Train',type:'interior',time:150,cover:'crates',bld:[],props:[],ground:[[60,900,486]],roofs:[],deco:[]},
 {name:'Canyon Bridge',type:'bridge',time:150,cover:'sandbags',bld:[],props:[['crateStack',245,456,4],['sandbags',600,430,5],['barrel',420,412,4]],ground:[[330,630,392],[250,710,440]],roofs:[],deco:[]},
 {name:'Outlaw Hideout',type:'town',time:160,cover:'rocks',bld:[['hideout',320,80,5]],props:[['rock',84,470,6],['rock',802,470,6],['barrel',296,455,5]],ground:[[60,900,410],[90,870,452]],roofs:[],deco:'cliff'}
];
/** How often each outlaw colour appears on each stage: [green, blue, red] shares. Stage 1 is all green; red outlaws arrive from stage 5. */
const TIER_W=[[1,0,0],[.65,.35,0],[.55,.45,0],[.5,.5,0],[.4,.35,.25],[.38,.35,.27],[.33,.37,.3],[.3,.37,.33],[.25,.37,.38]];

/** A prop's rectangle on screen (from its picture's size × its scale, standing on its base line). */
function propRect(p){const s=SP.p[p[0]];return{x:p[1],y:p[2]-s.height*p[3],w:s.width*p[3],h:s.height*p[3]}}
/**
 * Builds a stage's spawn points from its layout: inside the train, the four carriage windows (for the boss only); for
 * each building, its windows (outlaws lean out, drawn only inside the frame) and doors; behind each prop (outlaws pop
 * up from behind it); two walkers per ground strip; and rooftop spots.
 */
function buildSpawns(st,i){
 const out=[];
 if(st.type==='interior'){[6,26,46,66].forEach(wx=>{const X=(wx+1)*12,Y=11*12,Wd=120,Ht=120,es=4.6;out.push({kind:'window',trainWin:true,bossOnly:true,x:X+Wd/2,footY:Y+Ht-4+7.5*es,s:es,clip:{x:X+4,y:Y+4,w:Wd-8,h:Ht-8},hideDist:11*es})});[24,264,504,744].forEach(x=>{const s=4.6;out.push({kind:'pop',x:x+84,footY:354,s,occl:314,hideDist:18*s*0.8})});out.push({kind:'ground',path:[70,890],y:486,s:5.4});out.push({kind:'ground',path:[120,840],y:486,s:5.4});return out}
 (st.bld||[]).forEach(([k,bx,by,s])=>{const b=BLD[k];
  b.win.forEach(([wx,wy,ww,wh])=>{const X=bx+wx*s,Y=by+wy*s,Wd=ww*s,Ht=wh*s,es=Math.min(s*0.9,Wd/10.5);out.push({kind:'window',x:X+Wd/2,footY:Y+s+18*es,s:es,clip:{x:X+s,y:Y+s,w:Wd-2*s,h:Ht-2*s},hideDist:Ht,b:k})});
  b.door.forEach(([dx,dy,dw,dh])=>{const X=bx+dx*s,Y=by+dy*s,Wd=dw*s,Ht=dh*s,es=Ht/18*tune('doorS'); /* head top at a share of the door's height (tuner, 0.75 by default) so the hat stays inside the door */out.push({kind:'door',x:X+Wd/2,footY:Y+Ht,s:es,clip:{x:X,y:Y,w:Wd,h:Ht},hideDist:0,b:k})})});
 (st.props||[]).forEach(p=>{const r=propRect(p),s=Math.min(gs(p[2]),r.w/10);out.push({kind:'pop',x:r.x+r.w/2,footY:p[2]-4,s,occl:r.y+3,hideDist:18*s,clip:{x:r.x+1,y:0,w:r.w-2,h:p[2]-1}})});
 (st.ground||[]).forEach(([a,b,y])=>{out.push({kind:'ground',path:[a,b],y,s:gs(y)});out.push({kind:'ground',path:[a,b],y,s:gs(y)})});
 (st.roofs||[]).forEach(([x,y,s])=>out.push({kind:'stand',x,footY:y,s}));
 return out;
}
/** The sandy ground: the base colour with rows of darker and lighter streaks. */
function drawGround(g,top){g.fillStyle='#d9b77e';g.fillRect(0,top,W,H-top);g.fillStyle='#c49a5e';for(let y=top+18;y<H;y+=26){for(let x=(y*7)%40;x<W;x+=60)g.fillRect(x,y,28,3)}g.fillStyle='#e6c792';for(let y=top+30;y<H;y+=34){for(let x=(y*13)%50;x<W;x+=90)g.fillRect(x,y,6,3)}}
/** A building's painted sign (e.g. SALOON), shrinking the text until it fits the sign board. */
function drawSign(g,b,bx,by,s){if(!b.sign)return;const[x,y,w,h,t,c]=b.sign;let fs=Math.round(h*s*0.62);g.font=`${fs}px ${RYE}`;while(g.measureText(t).width>w*s-6&&fs>8){fs--;g.font=`${fs}px ${RYE}`}g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(t,bx+(x+w/2)*s,by+(y+h/2)*s+1)}
/**
 * Draws a stage's background once onto its own canvas (reused every frame, which is much faster than redrawing it):
 * inside the train, the carriage (with the windows cut out if `live`, so the moving scenery can show through); the far
 * backdrop of sky and mesas; the canyon and bridge, or the ground; fence and cactus, or cliffs; then the buildings
 * with their signs.
 */
function renderBg__core(st,live){
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#f8e4bc';g.fillRect(0,0,W,H);
 if(st.type==='interior'){g.drawImage(SP.p.interior,0,0,960,528);if(live)TV_WIN.forEach(w=>g.clearRect(w.x,w.y,w.w,w.h));else drawTrainView(g,3,0);g.fillStyle='#5a3a1c';g.fillRect(0,528,W,12);g.fillStyle='#7a1c16';g.fillRect(120,440,720,100);g.fillStyle='#8a2a20';for(let x=130;x<840;x+=40)g.fillRect(x,450,20,4);return c}
 g.drawImage(BACKDROP2(),0,60,960,300);
 if(st.type==='bridge'){g.fillStyle='#8a4a2a';g.fillRect(0,330,W,210);g.fillStyle='#6a3a22';g.fillRect(0,330,W,8);g.fillStyle='#4a8ab8';g.fillRect(0,500,W,40);g.fillStyle='#6fb0d8';for(let x=0;x<W;x+=48)g.fillRect(x,508,20,3);
  g.fillStyle='#c0703a';g.fillRect(0,180,110,360);g.fillRect(110,240,30,300);g.fillRect(850,180,110,360);g.fillRect(820,240,30,300);g.fillStyle='#a85a2a';[220,270,330,400,470].forEach(y=>{g.fillRect(0,y,140,4);g.fillRect(820,y,140,4)});
  g.fillStyle='#6e4420';g.beginPath();g.moveTo(380,330);g.lineTo(580,330);g.lineTo(920,540);g.lineTo(40,540);g.closePath();g.fill();g.fillStyle='#5a3a1c';for(let i=0;i<14;i++){const y=332+Math.pow(i/13,1.6)*206,h=2+i*0.5;const f=(y-330)/210;g.fillRect(380-340*f,y,200+680*f,h)}
  g.fillStyle='#8a5a2b';for(let i=0;i<8;i++){const f=i/7,y=330+f*210,x1=380-340*f-6,x2=580+340*f;g.fillRect(x1,y-30*f-8,6+6*f,30*f+8);g.fillRect(x2,y-30*f-8,6+6*f,30*f+8)}g.strokeStyle='#8a5a2b';g.lineWidth=5;g.beginPath();g.moveTo(374,322);g.lineTo(34,510);g.moveTo(586,322);g.lineTo(926,510);g.stroke();return c}
 drawGround(g,356);
 if(st.deco==='fence'){for(let x=0;x<W;x+=64){if(x>320&&x<620)continue;g.drawImage(SP.p.fence,x,340,64,32)}g.drawImage(SP.p.cactus,24,300,36,56);g.drawImage(SP.p.cactus,900,296,36,56)}
 if(st.deco==='cliff'){g.fillStyle='#8a6a5a';g.fillRect(0,150,W,210);g.fillStyle='#6e5244';[190,240,300].forEach(y=>g.fillRect(0,y,W,4));for(let x=0;x<W;x+=24){const t=150-Math.round(18*Math.abs(Math.sin(x/70)));g.fillStyle='#8a6a5a';g.fillRect(x,t,24,150-t)}}
 (st.bld||[]).forEach(([k,bx,by,s])=>{g.drawImage(SP.bld[k],bx,by,BLD[k].w*s,BLD[k].h*s);drawSign(g,BLD[k],bx,by,s)});
 if(st.deco!=='fence'&&st.deco!=='cliff'){g.drawImage(SP.p.cactus,2,300,30,48)}
 return c;
}
/** Draws one prop at its position and size. */
function drawProp__core(g,p){const s=SP.p[p[0]];g.drawImage(s,p[1],p[2]-s.height*p[3],s.width*p[3],s.height*p[3])}
/** A bench inside the train carriage, cut from the interior picture. */
function drawInteriorBench(g,x){g.drawImage(SP.p.interior,(x-24)/12+2,26,14,10,x,312,168,120)}

/* foreground cover */
/**
 * Draws your cover in the foreground. It rises as you duck (t = how far into cover; its top goes from y 468 up to 218),
 * with the screen darkening a little. Crates, hay bales, rocks or sandbags in rows; a boss can break pieces of the rocks
 * and sandbags (G.broken), which are then left out.
 */
function drawCover__core(g,G){
 const t=G.coverT,type=G.st.cover;
 if(t>0.01){g.fillStyle=`rgba(40,25,15,${0.28*t})`;g.fillRect(0,0,W,H)}
 const top=468-t*250;
 if(type==='crates'){for(let row=0;top+row*80<H;row++)for(let x=160;x<800;x+=80)g.drawImage(SP.p.crate,x,top+row*80,80,80)}
 else if(type==='hay'){for(let row=0;top+row*76<H;row++)for(let x=120;x<840;x+=120)g.drawImage(SP.p.hay,x,top+row*76,120,80)}
 else if(type==='rocks'){const br=G.broken||[];for(let row=0;top+row*84<H;row++)for(let i=0,x=130;x<830;x+=175,i++){if(br[i])continue;g.drawImage(SP.p.rock,x-((row%2)*40),top+row*84,180,105)}}
 else if(type==='sandbags'){const broken=G.broken||[];for(let col=0;col<6;col++){if(broken[col])continue;const x=120+col*120;for(let row=0;top+row*50<H;row++)g.drawImage(SP.p.sandbag,x+(row%2?-30:0),top+row*50,120,80)}}
}


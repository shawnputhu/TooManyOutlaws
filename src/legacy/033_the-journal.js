/* ---------- the Journal ---------- */
/**
 * THE JOURNAL — a leather field book of everything you've met: the map, power-ups, weapons, outlaws, townsfolk,
 * critters, buildings, stages and bosses. Pages unlock as you beat stages; after the game, the ending documents
 * sit on the desk behind the closed book.
 * JT = the Journal's text by entry: JT[entry id][field] = text (built just below from JDATA, which is in file 032).
 */
const JT={};
JDATA.forEach(s=>s.items.forEach(it=>{JT[it.id]={};it.f.forEach(f=>JT[it.id][f[0]]=f[2])}));
/** The two pages' box: left page starts at x0, right page at x1; each is w × h, from y. */
const JR={x0:72,x1:484,y:40,w:404,h:460};
/** Paper and ink colours. */
const JPAPER='#f4e7b4',JINK='#3a2414';
/** JN = the open Journal: i = current spread, anim = a page turn in progress, cache = finished spread pictures, S = all spreads. */
let JN=null;
/** Is stage i beaten (or everything unlocked for testing)? */
function jBeat(i){return DBG.unlocked||(SAVE.high[i]||0)>0}
/** Has ending tier t been seen? (No tier given = any ending.) */
function jEnd(t){return DBG.unlocked||(SAVE.endSeen||[]).includes(t)||(t==null&&(SAVE.won||(SAVE.endSeen||[]).length>0))}
/** The small line under the Journal button: "N/9 chapters", or "Field notes" before any. */
function journalSub(){const n=SAVE.high.filter(v=>v>0).length;return n?`${n}/9 chapters`:'Field notes'}
/** Text helpers: wrapT splits text into lines that fit width w; para writes a wrapped paragraph; jTitle writes a heading in Rye. */
function wrapT(g,t,font,w){g.font=font;const out=[];let line='';for(const wd of t.split(' ')){const tr=line?line+' '+wd:wd;if(g.measureText(tr).width>w&&line){out.push(line);line=wd}else line=tr}if(line)out.push(line);return out}
function para(g,t,x,y,w,size,col,opt){opt=opt||{};const font=opt.italic?`italic ${size}px Georgia,serif`:`${opt.bold?700:400} ${size}px system-ui,-apple-system,Segoe UI,sans-serif`;const L=wrapT(g,t,font,w);g.font=font;g.fillStyle=col;g.textAlign=opt.align||'left';g.textBaseline='top';const lh=opt.lh||Math.round(size*1.35);L.forEach((l,k)=>g.fillText(l,opt.align==='center'?x+w/2:x,y+k*lh));return y+L.length*lh}
function jTitle(g,t,x,y,size,col){g.font=`${size}px ${RYE}`;g.fillStyle=col||JINK;g.textAlign='left';g.textBaseline='top';g.fillText(t,x,y)}
/** Draws sprite s scaled to fit the box (sharp pixels); locked entries are drawn as a dark silhouette. */
function fitSpr(g,s,x,y,w,h,lock){if(!s)return;const sc=Math.min(w/s.width,h/s.height);g.imageSmoothingEnabled=false;g.drawImage(lock?blackOf(s):s,x+(w-s.width*sc)/2,y+(h-s.height*sc)/2,s.width*sc,s.height*sc)}
/** A picture frame on the page. */
function jFrame(g,x,y,w,h){g.fillStyle='rgba(138,90,43,0.12)';g.fillRect(x,y,w,h);g.strokeStyle='#8a5a2b';g.lineWidth=2;g.strokeRect(x+0.5,y+0.5,w-1,h-1);g.fillStyle='#8a5a2b';[[x,y],[x+w-6,y],[x,y+h-6],[x+w-6,y+h-6]].forEach(([a,b])=>g.fillRect(a,b,6,6))}
/* entry: {id, pic:()=>sprite or fn(g,x,y,w,h,lock), lock:bool, why:'Beat Stage 3', extra:fn} */
function jEntry(g,e,x,y,w,h){const t=JT[e.id]||{},pw=Math.min(h-12,e.big?130:104),lock=e.lock;
 jFrame(g,x,y+4,pw,pw);if(typeof e.pic==='function'&&e.pic.length>=5)e.pic(g,x+6,y+10,pw-12,pw-12,lock);else fitSpr(g,e.pic&&e.pic(),x+6,y+10,pw-12,pw-12,lock);
 const tx=x+pw+14,tw=w-pw-14;let yy=y+2;
 if(lock){jTitle(g,'???',tx,yy,18,'#7a5a3a');para(g,e.why+' to unlock.',tx,yy+28,tw,13,'#7a5a3a',{italic:1});return}
 jTitle(g,t.name||e.title||'',tx,yy,18);yy+=26;if(e.sub){yy=para(g,e.sub,tx,yy,tw,12,'#9a1f18',{bold:1})+2}
 if(t.does)yy=para(g,t.does,tx,yy,tw,13,JINK)+4;if(t.text)yy=para(g,t.text,tx,yy,tw,13,JINK)+4;if(t.cap)yy=para(g,'“'+t.cap+'”',tx,yy,tw,13,'#6e4420',{italic:1})+4;if(e.how)para(g,e.how,tx,yy,tw,11.5,'#24406e',{})}
/** A page heading with a double underline. */
function jHead(g,t,x,y,w){jTitle(g,t,x,y,26,'#6e2a14');g.fillStyle='#8a5a2b';g.fillRect(x,y+34,w,2);g.fillRect(x,y+38,w*0.6,1)}
/** Fills a page with entries stacked top to bottom (with an optional heading), sharing the height equally. */
function jStack(g,P,es,head){let y=P.y+22;if(head){jHead(g,head,P.x+24,P.y+18,P.w-48);y+=48}const h=(P.y+P.h-20-y)/es.length;es.forEach((e,k)=>jEntry(g,e,P.x+24,y+k*h,P.w-48,h-8))}
/** A stage's page: the picture of the stage (or locked), then what's new there. */
function jStage(g,P,i,y0){const lock=!jBeat(i),x=P.x+24,w=P.w-48,ph=170;jFrame(g,x,y0,w,ph);
 if(lock){g.fillStyle='#3a2414';g.fillRect(x+4,y0+4,w-8,ph-8);txt(g,'?',x+w/2,y0+ph/2,48,'#7a5a3a');para(g,`Beat Stage ${i+1} to unlock.`,x,y0+ph+8,w,13,'#7a5a3a',{italic:1});return}
 const bg=jStageImg(i);g.imageSmoothingEnabled=false;g.drawImage(bg,0,0,bg.width,bg.height,x+4,y0+4,w-8,ph-8);
 jTitle(g,`${i+1} · ${STAGES[i].name}`,x,y0+ph+6,18);const cy=para(g,'“'+JT['s'+(i+1)].cap+'”',x,y0+ph+32,w,13,'#6e4420',{italic:1});jStageNotes(g,i,x,cy+8,w)}
// what's new at each location: outlaws, mechanics and the boss (shown under the stage picture once beaten)
const JSTN=[
 {o:'Greenhorns (1 hit), and Bluecoats with hostages.',m:'W pops out and ducks; S pops out in Dead-eye. A or D picks a gun; right-click reloads. Shoot the Bluecoat, not his hostage.',b:'Mad Dog McCrae: he builds his own crate cover. Ignore his quick peeks; shoot when he really comes up.'},
 {o:'Bluecoats (2 hits): his bandolier soaks your first shot. He patrols the street or stands his ground.',m:'Outlaws now lean out of the tower and rooftops.',b:'Long Rifle Lou: pop out to draw his fire, duck fast, then shoot him while he reloads.'},
 {o:'Bottle Slingers (2 hits, one bandolier) throw bottles from windows and rooftops: shoot them out of the air. Lots of ten-gallon hats.',m:'Crows swoop for every power-up. Shoot the crow before it flies off with it.',b:'Silas Crow: shoot him any time, and shoot the bell rope to stop him ringing in more outlaws.'},
 {o:'Jumpers: they dive in and roll away from your first shot, then lie on their side, guns out. One more hit drops them.',m:'More outlaws at once, from doors, windows and rooftops.',b:'Deputy Dunn: hides behind his shield and leans out either side, with a hostage nearby.'},
 {o:'Redeyes (3 hits, two bandoliers): they walk right up to your cover, staggering back each time you hit them, and wait there to hit you when you pop out. They may drop a power-up.',m:'Rustlers grab cows as hostages. Shoot the rustler; hitting a cow costs 300 points and it runs off.',b:'Cattle Baron Hoss: shoot Hoss, not his cows. Hit a cow and he shoots back.'},
 {o:'Riders alongside the train.',m:'On horseback: press S to swerve from shots and crates, and W to kick up a dust cloud that freezes every ring for 3 seconds.',b:'The Conductor: hide in dust from his shotgun and dodge or shoot his crates.'},
 {o:'Passengers who turn out to be outlaws, and purple Wildcards: each one acts like a different outlaw, and you only find out which when he moves.',m:'The ticket inspector: when he asks for your ticket, duck to pay or he takes time off the clock.',b:'Lily the Card Sharp: the real Lily wears purple. One of her Petals holds the red ticket: shoot it, then duck to pay.'},
 {o:'Jumpers on the bridge: roll one too far and he falls into the canyon.',m:'Dynamite falls from above. Shoot it before it lands.',b:'Pinhead Larry: throws three sticks of dynamite at a time. Shoot them down before they land.'},
 {o:'Every outlaw in the territory.',m:'Rocks for cover and the most outlaws on screen at once.',b:"Dirty Dan: break his four armour plates. His gang never leaves his side."}];
/** Writes a stage's notes: new outlaws, what to watch for, and the boss. */
function jStageNotes(g,i,x,y,w){let yy=y;for(const[k,lab,col]of[['o','New outlaws','#8a3a2a'],['m','Watch for','#24406e'],['b','Boss','#5a3a1c']]){sans(g,lab,x,yy+7,12,col,'left',800);yy=para(g,JSTN[i][k],x,yy+16,w,12.5,JINK)+6}return yy}
// Train Chase picture: galloping alongside the Gold Line, an outlaw rider by the cars, dust behind
function jChasePic(g){try{chaseSky(g,0,0)}catch(e){}const hor=328;g.fillStyle='#d9a868';g.fillRect(0,hor,W,H-hor);g.fillStyle='#c98a5a';for(let k=0;k<5;k++){g.beginPath();g.moveTo(k*230-40,hor);g.lineTo(k*230+60,hor-46-(k%2)*20);g.lineTo(k*230+170,hor);g.fill()}
 g.fillStyle='#5a4a3a';g.fillRect(0,hor+40,W,5);g.fillRect(0,hor+52,W,4);for(let x=0;x<W;x+=22)g.fillRect(x,hor+38,8,20);
 const ty=hor+40;if(SP.p.car){g.drawImage(SP.p.car,0,ty-140,300,140);g.drawImage(SP.p.car,310,ty-140,300,140)}g.drawImage(SP.p.engine,620,ty-150,300,150);
 g.fillStyle='rgba(120,110,100,0.55)';for(let k=0;k<7;k++){g.beginPath();g.arc(790-k*30,ty-170-k*12,18+k*5,0,7);g.fill()}
 const rider=(x,fy,sc,spr,flip)=>{g.save();g.translate(x,fy);if(flip)g.scale(-1,1);g.drawImage(SP.p.horseSide,-11*sc,-14*sc,22*sc,14*sc);try{riderUpper(g,spr,-1*sc,-8*sc,sc)}catch(e){}g.restore()};
 g.fillStyle='rgba(235,205,150,0.75)';for(let k=0;k<4;k++){g.beginPath();g.arc(600-k*22,ty+58-(k%2)*8,9+k*3,0,7);g.fill()}
 rider(690,ty+64,5,SP.enemy.green.stand,false);
 g.fillStyle='rgba(235,205,150,0.8)';for(let k=0;k<8;k++){g.beginPath();g.arc(230-k*26,510-(k%3)*12,18+k*5,0,7);g.fill()}
 rider(380,520,9,SP.player,false);
 g.fillStyle='rgba(255,248,236,0.9)';g.fillRect(560,ty+10,6,2)}
/** Each stage's background picture, made once and kept. */
const JSIMG=[];
/** Makes (once) a stage's picture for its page, from the same background the game draws (the chase stage has its own). */
function jStageImg(i){if(JSIMG[i])return JSIMG[i];let c;try{if(STAGES[i].type!=='chase')c=renderBg(STAGES[i])}catch(e){}
 if(c&&STAGES[i].type==='interior'){const g=c.getContext('2d');g.imageSmoothingEnabled=false;try{[[150,0],[520,1],[700,2]].forEach(([x,k])=>{const sp=SP.civ[k];g.drawImage(sp,0,0,sp.width,Math.ceil(sp.height*0.45),x,312-Math.ceil(sp.height*0.45)*7,sp.width*7,Math.ceil(sp.height*0.45)*7)});const ins=SP.ticket[0];g.drawImage(ins,430,520-ins.height*11,ins.width*11,ins.height*11)}catch(e){}} // passengers in their seats, the ticket inspector in the aisle
 if(!c){c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const sk=g.createLinearGradient(0,0,0,300);sk.addColorStop(0,'#8fc6e8');sk.addColorStop(1,'#f3d9a8');g.fillStyle=sk;g.fillRect(0,0,W,H);g.fillStyle='#c98a5a';g.fillRect(0,250,W,60);g.fillStyle='#e3c08a';g.fillRect(0,300,W,240);g.fillStyle='#5a4a3a';g.fillRect(0,330,W,8);
  jChasePic(g)}
 return JSIMG[i]=c}
/** A boss's Wanted poster page. */
function jPoster(g,P,i){const x=P.x+40,y=P.y+30,w=P.w-80,h=P.h-60;g.fillStyle='#e9d29c';g.fillRect(x,y,w,h);g.fillStyle='#d9bd80';for(let k=0;k<30;k++)g.fillRect(x+(k*53)%w,y+(k*97)%h,6,6);g.strokeStyle='#8a5a2b';g.lineWidth=4;g.strokeRect(x+8,y+8,w-16,h-16);
 g.fillStyle='#6e4420';[[x+w/2-4,y-6]].forEach(([a,b])=>g.fillRect(a,b,8,12));
 txt(g,'WANTED',x+w/2,y+44,40,'#4a1f10');sans(g,'DEAD OR ALIVE',x+w/2,y+76,13,'#6e4420','center',800);
 jFrame(g,x+w/2-80,y+92,160,160);fitSpr(g,SP.boss[i],x+w/2-74,y+98,148,148);
 const B=BOSSDEF[i];g.font=`22px ${RYE}`;txt(g,B.name,x+w/2,y+278,B.name.length>16?19:22,'#4a1f10');para(g,B.crimes,x+24,y+296,w-48,12,'#4a2c14',{align:'center',italic:1});
 txt(g,`$${fmt(B.bounty)} REWARD`,x+w/2,y+h-34,24,'#9a1f18');
 if(!SP.stampPx)SP.stampPx=mkStampPx();g.save();g.globalAlpha=0.85;g.translate(x+w-58,y+232);g.rotate(-0.3);g.imageSmoothingEnabled=false;g.drawImage(SP.stampPx,-60,-25,120,49);g.restore()}
/** A boss's notes page: name, then the Journal's text about him. */
function jBossText(g,P,i){const t=JT['boss'+(i+1)],x=P.x+28,w=P.w-56;jHead(g,BOSSDEF[i].name,x,P.y+22,w);let y=P.y+80;
 jTitle(g,'The story',x,y,16,'#6e2a14');y=para(g,t.story,x,y+24,w,15,JINK,{lh:22})+18;
 jTitle(g,'Likes',x,y,16,'#3a6a2a');y=para(g,t.likes,x,y+24,w,14,JINK,{lh:20})+16;
 jTitle(g,'Dislikes',x,y,16,'#9a1f18');y=para(g,t.dislikes,x,y+24,w,14,JINK,{lh:20})+18;
 const s=SP.boss[i];fitSpr(g,s,P.x+P.w-120,P.y+P.h-120,90,100)}
/** A locked page: a big "?" and what you need to do to unlock it. */
function jLock(g,P,why){g.fillStyle='rgba(58,36,20,0.08)';g.fillRect(P.x+20,P.y+20,P.w-40,P.h-40);txt(g,'?',P.x+P.w/2,P.y+P.h/2-30,90,'#c9b27a');para(g,why+' to unlock this page.',P.x+40,P.y+P.h/2+40,P.w-80,15,'#7a5a3a',{italic:1,align:'center'})}
/** The Journal's copy of the map, made once and kept in JMAPC.c. */
const JMAPC={c:null};
/** Draws that map (reusing the pre-stage map drawing). */
function jMap(){if(JMAPC.c)return JMAPC.c;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');drawMapBase(g,-1,0);return JMAPC.c=c}
/** Picture makers for entries: a building, the bridge, the belted outlaw, an outlaw of a colour, the hat-shot outlaw. */
function jBld(k){return()=>BLD[k]?SP.bld[k]:SP.p[k]}
function jBridgePic(g,x,y,w,h,lock){g.save();g.translate(x+w/2,y+h/2+6);g.scale(w/100,w/100);if(lock){g.globalAlpha=1;g.fillStyle='#111'}mapIcon(g,'bridge',0,-6);g.restore()}
function jBelt(g,x,y,w,h,lock){const sp=SP.enemy.red.stand,s=Math.floor(Math.min(w/12,h/18)),x0=x+(w-12*s)/2,y0=y+(h-18*s)/2;g.imageSmoothingEnabled=false;g.drawImage(sp,x0,y0,12*s,18*s);if(!lock)drawBandoliers(g,x0,y0,s,2);if(lock){g.fillStyle='rgba(60,40,20,0.85)';g.globalCompositeOperation='source-atop';g.fillRect(x,y,w,h);g.globalCompositeOperation='source-over'}}
function jOut(tier,n){return(g,x,y,w,h,lock)=>{const sp=SP.enemy[tier].stand,s=Math.min(w/12,h/18),x0=x+(w-12*s)/2,y0=y+(h-18*s)/2;g.imageSmoothingEnabled=false;g.drawImage(lock?blackOf(sp):sp,x0,y0,12*s,18*s);if(!lock)drawBandoliers(g,x0,y0,s,n)}}
function jHat(g,x,y,w,h,lock){const s=SP.enemyNH.red.stand,sc=Math.min(w/16,h/22);const fx=x+w/2,fy=y+h;g.imageSmoothingEnabled=false;g.drawImage(lock?blackOf(s):s,fx-6*sc,fy-18*sc,12*sc,18*sc);if(!lock)drawBandoliers(g,fx-6*sc,fy-18*sc,sc,2);tallHat(g,fx,fy-18*sc,sc,lock?'#111':TIERS.red.hat,lock?'#111':TIERS.red.band)}
/* build spreads: each = [leftPageFn, rightPageFn]; null = no page (closed side) */
function jSpreads(){const b=jBeat,S=[];const e=(id,pic,lock,why,o)=>Object.assign({id,pic,lock:!!lock,why},o||{});
 const cover=(g,P)=>jCover(g,P,true),back=(g,P)=>jCover(g,P,false);
 S.push({name:'Cover',p:[null,cover]});
 S.push({name:'Contents',p:[(g,P)=>jToc(g,P,0),(g,P)=>jToc(g,P,1)]});
 S.push({name:'Map',map:true,p:[(g,P)=>{},(g,P)=>{}]});
 S.push({name:'Power-ups',p:[(g,P)=>jStack(g,P,[e('pu_health',()=>SP.p.health),e('pu_gold',()=>SP.p.gold),e('pu_deadeye',()=>SP.p.deadeye)],'Power-ups'),(g,P)=>{jStack(g,{x:P.x,y:P.y,w:P.w,h:P.h-110},[e('pu_star',()=>SP.p.star),e('pu_time',()=>SP.p.time)]);g.fillStyle='#8a5a2b';g.fillRect(P.x+24,P.y+P.h-112,P.w-48,1);para(g,JT.pu_note.text,P.x+24,P.y+P.h-100,P.w-48,13,'#6e4420',{italic:1})}]});
 jWeaponSpreads(S);
 S.push({name:'Outlaws',p:[(g,P)=>jStack(g,P,[e('o_green',()=>SP.enemy.green.stand,0,0,{sub:'1 hit · 100 points',how:'Goes anywhere: street, doors, windows and rooftops.'}),e('o_blue',jOut('blue',1),0,0,{sub:'2 hits · 200 points · the hostage-taker',how:'Street only. Patrols or stands; he\'s the one who grabs hostages. One belt.'}),e('o_orange',jOut('orange',1),!b(1),'Beat Stage 2',{sub:'2 hits · 150 points · throws bottles',how:'Throws bottles from up high: shoot them down. A hit stuns you in cover until you tap Pop out enough times. One belt.'})],'Outlaws'),(g,P)=>jStack(g,P,[e('o_red',jOut('red',2),0,0,{sub:'3 hits · 300 points · the tough guy',how:'Street only. Walks up to your cover, staggers back when hit, then hits you if you pop out ("!"). Two belts.'}),e('o_yellow',()=>SP.enemy.yellow.stand,!b(2),'Beat Stage 3',{sub:'1 hit once he lands · 250 points',how:'Dives in and rolls away from your first shot, then lies on his side with his guns out.'})])]});
 S.push({name:null,p:[(g,P)=>jStack(g,P,[e('o_purple',()=>SP.enemy.purple.stand,!b(5),'Beat Stage 6',{sub:'Takes his type\'s hits · its bounty +100',how:'Stage 7. Each Wildcard secretly acts like one of the others: Greenhorn, Bluecoat, Bottle Slinger or Redeye. Watch what he does.'}),e('o_hat',jHat,0,0,{title:'Ten-gallon hats'})],'More outlaws'),(g,P)=>{if(typeof jBadgeLegend==='function')jBadgeLegend(g,P)}]});
 S.push({name:'Folks',p:[(g,P)=>jStack(g,P,[e('h_daisy',()=>SP.civ[0],!b(0),'Beat Stage 1'),e('h_earl',()=>SP.civ[1],!b(0),'Beat Stage 1'),e('h_gus',()=>SP.civ[2],!b(0),'Beat Stage 1')],'Folks of Dry Gulch'),(g,P)=>jStack(g,P,[e('f_store',()=>SP.shopkeep,!jEnd(),'See any ending'),e('f_inspector',()=>SP.ticket[0],!b(6),'Beat Stage 7',{how:"How it works: in Lily's fight he appears whenever you're in cover and wants a ticket. Shoot one of Lily's tickets out of the air to catch it, then duck to hand it over and he leaves (+350). Keep him waiting 5 seconds and he gets angry: each time you duck, he dashes over and steals bullets, golden ones first."})])]});
 S.push({name:'Critters',p:[(g,P)=>jStack(g,P,[e('f_lefty',()=>SP.gamblers[0],!jEnd(3),'See the Town Owner ending'),e('f_joe',()=>SP.gamblers[1],!jEnd(3),'See the Town Owner ending')]),(g,P)=>jStack(g,P,[e('c_cow',()=>SP.p.cow,!b(4),'Beat Stage 5'),e('c_crow',()=>SP.p.crowA,!b(2),'Beat Stage 3',{how:"How it works: in the Church, a crow swoops in for every power-up the moment it appears and flies off with it. Shoot the crow, or what it's carrying, to claim the power-up right away plus 50 points."})],'Critters')]});
 S.push({name:'Buildings',p:[(g,P)=>jStack(g,P,[e('c_horse',()=>SP.p.horseSide,!b(5),'Beat Stage 6',{how:"How it works: on the train chase, press S (or Dodge) to swerve away from shots and crates. When the dust meter on the right is full, press W to kick up a 3-second dust cloud that freezes every outlaw's ring. It refills 3 seconds after the dust settles."}),e('c_donkey',()=>SP.donkey,!jEnd(0),'See the Penny-Pincher ending')]),(g,P)=>jStack(g,P,[e('b_saloon',jBld('saloon'),!b(0),'Beat Stage 1',{title:'Saloon'}),e('b_bank',jBld('bank'),!b(0),'Beat Stage 1',{title:'Bank'})],'Buildings')]});
 S.push({p:[(g,P)=>jStack(g,P,[e('b_store',jBld('store'),!b(0),'Beat Stage 1',{title:'General Store'}),e('b_tower',jBld('tower'),!b(1),'Beat Stage 2',{title:'Water Tower'})]),(g,P)=>jStack(g,P,[e('b_church',jBld('church'),!b(2),'Beat Stage 3',{title:'Church'}),e('b_jail',jBld('jail'),!b(3),'Beat Stage 4',{title:'Jailhouse'})])]});
 S.push({p:[(g,P)=>jStack(g,P,[e('b_barn',jBld('barn'),!b(4),'Beat Stage 5',{title:'Barn'}),e('b_hideout',jBld('hideout'),!b(8),'Beat Stage 9',{title:'Outlaw Hideout'})]),(g,P)=>jStack(g,P,[e('b_engine',()=>SP.p.engine,!b(5),'Beat Stage 6',{title:'Train Engine'}),e('b_bridge',jBridgePic,!b(7),'Beat Stage 8',{title:'Canyon Bridge'})])]});
 S.push({name:'Range',p:[(g,P)=>jRange(g,P),(g,P)=>jChico(g,P)]});
 for(let k=0;k<4;k++){const a=k*2;S.push({name:k?null:'Stages',p:[(g,P)=>{if(!k){jHead(g,'Stages',P.x+24,P.y+18,P.w-48);jStage(g,P,a,P.y+76)}else{jStage(g,P,a,P.y+30)}},(g,P)=>jStage(g,P,a+1,P.y+30)]})}
 S.push({p:[(g,P)=>jStage(g,P,8,P.y+30),(g,P)=>{txt(g,'The',P.x+P.w/2,P.y+170,30,'#6e2a14');txt(g,'Most Wanted',P.x+P.w/2,P.y+220,40,'#6e2a14');para(g,'Nine outlaws. Nine bounties. One very tired bounty hunter.',P.x+50,P.y+270,P.w-100,15,'#6e4420',{italic:1,align:'center'})}]});
 for(let i=0;i<9;i++)S.push({name:i?null:'Bosses',boss:i,p:[(g,P)=>b(i)?jPoster(g,P,i):jLock(g,P,`Beat Stage ${i+1}`),(g,P)=>b(i)?jBossText(g,P,i):jLock(g,P,`Beat Stage ${i+1}`)]});
 S.push({name:'Back',p:[back,null]});return S}
/** The front (or back) cover: leather, brass corner plates and a dashed gold border. */
function jCover(g,P,front){const x=P.x-14,y=P.y-14,w=P.w+20,h=P.h+28;jLeather(g,x,y,w,h);
 g.fillStyle='#b5871f';[[x+10,y+10],[x+w-34,y+10],[x+10,y+h-34],[x+w-34,y+h-34]].forEach(([a,b])=>{g.fillRect(a,b,24,24);g.fillStyle='#8a6a1f';g.fillRect(a+6,b+6,12,12);g.fillStyle='#b5871f'});
 g.strokeStyle='#d9a72b';g.setLineDash([6,6]);g.lineWidth=2;g.strokeRect(x+44,y+44,w-88,h-88);g.setLineDash([]);
 if(front){txt(g,'Dry Gulch',x+w/2,y+150,48,'#f2c94c');txt(g,'Journal',x+w/2,y+206,40,'#f2c94c');g.fillStyle='#d9a72b';g.fillRect(x+w/2-80,y+240,160,4);
  g.save();g.translate(x+w/2,y+320);g.scale(5,5);g.fillStyle='#d9a72b';g.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?4:9;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.restore();
  sans(g,'Field notes of the Fastest Gun in the West',x+w/2,y+h-80,13,'#e8c98a','center',700)}
 else{txt(g,JT.back.text,x+w/2,jDocList().length?y+70:y+h/2,30,'#f2c94c')}}
/** Leather texture: a brown fill with scattered darker speckles (placed by a fixed formula, so it never flickers). */
function jLeather(g,x,y,w,h){g.fillStyle='#5a2e18';g.fillRect(x,y,w,h);for(let k=0;k<260;k++){const px=x+((k*137)%Math.max(1,w-6)),py=y+((k*71+k*k*3)%Math.max(1,h-6));g.fillStyle=k%3?'rgba(0,0,0,0.12)':'rgba(255,220,180,0.06)';g.fillRect(Math.round(px/6)*6,Math.round(py/6)*6,6,6)}g.strokeStyle='#2a160b';g.lineWidth=4;g.strokeRect(x+2,y+2,w-4,h-4)}
/** The contents page: chapter names with page numbers, each one clickable (they're saved in `toc`). */
function jToc(g,P,side){const x=P.x+28,w=P.w-56;
 if(side===0){jHead(g,'Contents',x,P.y+22,w);const L=[['Map of Dry Gulch','Map'],['Power-ups','Power-ups'],['Weapons','Weapons'],['Outlaws','Outlaws'],['Folks of Dry Gulch','Folks'],['Critters','Critters'],['Buildings','Buildings'],['Shooting Range & Chico','Range'],['Stages','Stages'],['The Most Wanted','Bosses']];
  L.forEach(([l,n],k)=>{const y=P.y+76+k*29,idx=JN.S.findIndex(s=>s.name===n);jTitle(g,l,x,y,18);g.fillStyle='#c9b27a';for(let d=x+g.measureText(l).width+8;d<x+w-34;d+=8)g.fillRect(d,y+15,3,3);sans(g,String(idx*2-1),x+w,y+10,14,'#6e4420','right',700);JN.toc.push({x,y:y-4,w,h:32,to:idx})});
  para(g,JT.toc.text,x,P.y+P.h-92,w,13,'#6e4420',{italic:1})}
 else{jHead(g,'Wanted list',x,P.y+22,w);for(let i=0;i<9;i++){const y=P.y+82+i*40,ok=jBeat(i),idx=JN.S.findIndex(s=>s.boss===i);fitSpr(g,SP.boss[i],x,y-4,30,34,!ok);jTitle(g,ok?BOSSDEF[i].name:'???',x+40,y+2,17,ok?JINK:'#9a8a70');sans(g,ok?'$'+fmt(BOSSDEF[i].bounty):`Stage ${i+1}`,x+w,y+12,13,ok?'#9a1f18':'#9a8a70','right',700);JN.toc.push({x,y:y-4,w,h:36,to:idx})}}}
/** Opens the Journal at the cover. */
function openJournal(){endSprites();endPix();JN={i:0,anim:null,cache:{},toc:[],S:null};JN.S=jSpreads();MODE='journal'}
/**
 * Draws one whole spread (two pages) into its own picture the first time, then reuses it. Pages don't change while
 * you're reading, so this saves redrawing all the text and pictures every frame — and lets the page-turn animation
 * fold the finished pictures.
 */
function jRenderSpread(k){if(JN.cache[k])return JN.cache[k];const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const sp=JN.S[k];
 if(sp.docs){jDesk(g);c.toc=[];return c}
 const tocSave=JN.toc;JN.toc=[];
 [0,1].forEach(side=>{const fn=sp.p[side];if(!fn)return;const P={x:side?JR.x1:JR.x0,y:JR.y,w:JR.w,h:JR.h};
  if(fn.name==='cover'||fn.name==='back'||(k===0&&side===1)||(k===JN.S.length-1&&side===0)){fn(g,P);return}
  g.fillStyle=JPAPER;g.fillRect(P.x,P.y,P.w,P.h);g.fillStyle='rgba(160,120,60,0.10)';for(let yy=P.y+26;yy<P.y+P.h;yy+=24)g.fillRect(P.x+14,yy,P.w-28,1);
  const gr=g.createLinearGradient(side?P.x:P.x+P.w,0,side?P.x+40:P.x+P.w-40,0);gr.addColorStop(0,'rgba(90,60,20,0.25)');gr.addColorStop(1,'rgba(90,60,20,0)');g.fillStyle=gr;g.fillRect(side?P.x:P.x+P.w-40,P.y,40,P.h);
  g.save();g.beginPath();g.rect(P.x,P.y,P.w,P.h);g.clip();
  if(sp.map){}
  else fn(g,P);g.restore();
  if(k>0&&k<JN.S.length-1)sans(g,String(k*2-1+side),side?P.x+P.w-20:P.x+20,P.y+P.h-14,12,'#9a8a70',side?'right':'left',700)});
 if(sp.map){const m=jMap(),top=JR.y+62,Hd=JR.h-62-52,Wd=Hd*W/H,X=480-Wd/2;g.save();g.shadowColor='rgba(40,20,8,0.35)';g.shadowBlur=8;g.shadowOffsetY=3;g.drawImage(m,0,0,W,H,X,top,Wd,Hd);g.restore();jHead(g,'Map of Dry Gulch',JR.x0+24,JR.y+14,300);para(g,'“'+JT.map.cap+'”',JR.x0+24,JR.y+JR.h-34,700,14,'#6e4420',{italic:1})}
 const toc=JN.toc;JN.toc=tocSave;c.toc=toc;JN.cache[k]=c;return c}
/** Turns d pages (+1 forward, -1 back) with a paper rustle; jGo jumps straight to a spread (from the contents or a tab). */
function jTurn(d){if(!JN||JN.anim)return;const to=clamp(JN.i+d,0,JN.S.length-1);if(to===JN.i)return;JN.anim={from:JN.i,to,t0:performance.now(),dir:Math.sign(to-JN.i)};JN.i=to;noise(0.22,2600,0.16);setTimeout(()=>noise(0.12,1800,0.1),180)}
function jGo(to){if(!JN||JN.anim||to===JN.i||to<0)return;JN.anim={from:JN.i,to,t0:performance.now(),dir:Math.sign(to-JN.i)};JN.i=to;noise(0.22,2600,0.16);setTimeout(()=>noise(0.12,1800,0.1),180)}
/** Keyboard: right arrow / D turns forward, left arrow / A back, Escape or P closes. */
function journalKey(code){if(code==='ArrowRight'||code==='KeyD')jTurn(1);else if(code==='ArrowLeft'||code==='KeyA')jTurn(-1);else if(code==='Escape'||code==='KeyP'){MODE='menu';JN=null}}
/** Draws the left (side 0) or right (side 1) half of a spread picture. */
function jHalf(g,c,side){const x=side?480:0;g.drawImage(c,x,0,480,H,x,0,480,H)}
/**
 * Draws the Journal each frame: the tabs, then either a page turn in progress (the turning page is squeezed narrower
 * to look like it's folding over the spine, with a shadow; the cover swings when opening or closing; the ending
 * documents cross-fade) or the current spread, plus the ◀ ▶ and Close buttons.
 */
function drawJournal(g){g.fillStyle='#3b2516';g.fillRect(0,0,W,H);g.fillStyle='#4a2e1b';for(let y=0;y<H;y+=36)g.fillRect(0,y,W,3);jTabs(g);
 const A=JN.anim,S=JN.S;let cur;
 const last=S.length-1,closing=!!(A&&!S[A.from].docs&&!S[A.to].docs&&(A.to===last||A.from===last)),opening=!!(A&&!S[A.from].docs&&!S[A.to].docs&&(A.to===0||A.from===0)),hasL=opening?false:!!(S[JN.i].p[0]||(A&&S[A.from].p[0])),hasR=closing?false:!!(S[JN.i].p[1]||(A&&S[A.from].p[1]));jBoards(g,hasL,hasR);
 if(A&&(S[A.from].docs||S[A.to].docs)){const T=Math.min(1,(performance.now()-A.t0)/550),a=jRenderSpread(A.from),b=jRenderSpread(A.to);g.globalAlpha=1-T;g.drawImage(a,(S[A.to].docs?-T:T)*80,0);g.globalAlpha=T;g.drawImage(b,(S[A.to].docs?1-T:T-1)*80,0);g.globalAlpha=1;if(T>=1)JN.anim=null;cur=b}
 else if(A){const T=Math.min(1,(performance.now()-A.t0)/550),a=jRenderSpread(A.from),b=jRenderSpread(A.to),e=Math.max(0.001,T<0.5?1-T*2:T*2-1);
  const rb=(k)=>{g.save();g.translate(480,0);g.scale(k,1);g.translate(-480,0);g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(JR.x1-10,JR.y-4,JR.w+30,JR.h+26);jLeather(g,JR.x1-6,JR.y-14,JR.w+24,JR.h+28);g.restore()};
  const lb=(k)=>{g.save();g.translate(480,0);g.scale(k,1);g.translate(-480,0);g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(JR.x0-10,JR.y-4,JR.w+26,JR.h+26);jLeather(g,JR.x0-18,JR.y-14,JR.w+24,JR.h+28);g.restore()};
  if(closing&&A.dir>0&&T<0.5)rb(e);if(closing&&A.dir<0&&T>=0.5)rb(e);if(opening&&A.dir>0&&T>=0.5)lb(e);if(opening&&A.dir<0&&T<0.5)lb(e);
  if(A.dir>0){jHalf(g,a,0);if(!closing)jHalf(g,b,1);if(T<0.5)g.drawImage(a,480,0,480,H,480,0,480*e,H);else g.drawImage(b,0,0,480,H,480-480*e,0,480*e,H)}
  else{jHalf(g,b,0);if(!closing)jHalf(g,a,1);if(T<0.5)g.drawImage(a,0,0,480,H,480-480*e,0,480*e,H);else g.drawImage(b,480,0,480,H,480,0,480*e,H)}
  const fx=(A.dir>0)===(T<0.5)?480:480-480*e;g.fillStyle=`rgba(40,20,5,${(1-e)*0.45})`;g.fillRect(fx,JR.y-14,480*e,JR.h+28);
  if(T>=1)JN.anim=null;cur=b}
 else{cur=S[JN.i].docs?(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;jDesk(c.getContext('2d'));return c})():jRenderSpread(JN.i);g.drawImage(cur,0,0);if(S[JN.i].name==='Back')jBackDocs(g)}
 if(!A){const L=JN.i>0,R=JN.i<S.length-1;
  if(L)button(g,6,236,50,68,'◀',()=>jTurn(-1),{size:26,r:14,quiet:true});if(R)button(g,904,236,50,68,'▶',()=>jTurn(1),{size:26,r:14,quiet:true});
  button(g,6,6,66,30,'Close',()=>{MODE='menu';JN=null},{size:14,r:12});
  if(cur.toc)for(const t of cur.toc)if(t.to>0)BTNS.push({x:t.x,y:t.y,w:t.w,h:t.h,cb:()=>jGo(t.to),quiet:true});
  if(JN.i===0)sans(g,TOUCH?'Swipe or tap ▶ to open':'Press ▶ or the right arrow key to open',700,524,13,'#e8c98a','center',700)}}
/** The cover boards behind the pages (a shadow and leather edge on each side that has a page). */
function jBoards(g,hasL,hasR){g.fillStyle='rgba(0,0,0,0.35)';if(hasL)g.fillRect(JR.x0-10,JR.y-4,JR.w+26,JR.h+26);if(hasR)g.fillRect(JR.x1-10,JR.y-4,JR.w+30,JR.h+26);
 if(hasL)jLeather(g,JR.x0-18,JR.y-14,JR.w+24,JR.h+28);if(hasR)jLeather(g,JR.x1-6,JR.y-14,JR.w+24,JR.h+28);
 if(hasL&&hasR){g.fillStyle='#2a160b';g.fillRect(474,JR.y-14,12,JR.h+28);g.fillStyle='#b5871f';for(let y=JR.y;y<JR.y+JR.h;y+=26)g.fillRect(478,y,4,10);
  g.fillStyle='#9a1f18';g.fillRect(600,JR.y+JR.h+10,12,26)}}
/** Touch swiping: JSW = where the finger started. Swipe more than 70 px left or right to turn a page. */
let JSW=null;
cv.addEventListener('touchstart',e=>{if(MODE==='journal'&&e.touches.length===1)JSW=e.touches[0].clientX},{passive:true});
cv.addEventListener('touchend',e=>{if(MODE==='journal'&&JSW!=null){const r=cv.getBoundingClientRect(),dx=(e.changedTouches[0].clientX-JSW)/r.width*W;if(Math.abs(dx)>70)jTurn(dx<0?1:-1)}JSW=null},{passive:true});

/** Which ending documents you have (one per ending tier seen). */
function jDocList(){const L=[];for(let t=0;t<4;t++)if(DBG.unlocked||(SAVE.endSeen||[]).includes(t))L.push(t);return L}
/** The wooden desk behind the closed Journal. */
function jDesk(g){g.fillStyle='#6e4420';g.fillRect(0,0,W,H);for(let y=0;y<H;y+=54){g.fillStyle='#5a3418';g.fillRect(0,y,W,4);for(let x=(y/54%2)*120;x<W;x+=240){g.fillRect(x,y,4,54)}g.fillStyle='rgba(255,220,170,0.05)';g.fillRect(0,y+8,W,10)}
 g.save();g.translate(170,280);g.rotate(-0.08);g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(-120,-160,250,330);jLeather(g,-128,-168,250,330);g.fillStyle='#b5871f';g.fillRect(-118,-158,16,16);g.fillRect(96,-158,16,16);g.fillRect(-118,136,16,16);g.fillRect(96,136,16,16);txt(g,'Dry Gulch',-3,-40,28,'#f2c94c');txt(g,'Journal',-3,-6,24,'#f2c94c');g.restore();
 const L=jDocList();if(!L.length){g.save();g.translate(600,270);g.rotate(0.04);g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(-150,-86,310,180);g.fillStyle='#f4e7b4';g.fillRect(-156,-92,310,180);txt(g,'Nothing here yet…',-1,-30,24,'#6e2a14');para(g,'Finish the story to earn your reward. Whatever you buy, the paperwork ends up here.',-130,0,260,14,'#6e4420',{italic:1,align:'center'});g.restore();return}
 const top=L[(L.length-1+(JN&&JN.docTop||0))%L.length],order=L.filter(t=>t!==top).concat([top]);
 order.forEach((t,k)=>{const off=order.length-1-k;jDoc(g,t,600-off*26,272+off*14,(off%2?-1:1)*0.05*off+(k===order.length-1?0.02:0))});
 if(L.length>1)sans(g,TOUCH?'Tap the papers to shuffle through them':'Click the papers to shuffle through them',600,40,14,'#f6e7c8','center',700)}
/** Draws ending document t: a receipt for the two cheaper endings, a deed (bigger) for the saloon and the town. */
function jDoc(g,t,cx,cy,rot){const deed=t>=2,w=deed?330:270,h=deed?400:330;g.save();g.translate(cx,cy);g.rotate(rot);g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(-w/2+8,-h/2+10,w,h);
 const P=6;g.fillStyle=deed?'#efe0b0':'#f4ead0';g.fillRect(-w/2,-h/2,w,h);g.fillStyle=deed?'#e2cf98':'#e6dcc0';for(let k=0;k<70;k++)g.fillRect(Math.round((-w/2+(k*61)%w)/P)*P,Math.round((-h/2+(k*37+k*k)%h)/P)*P,P,P);
 g.fillStyle=deed?'#2b1d14':'#3a2414';for(let x=-w/2;x<w/2;x+=P*2){g.fillStyle=deed?'#efe0b0':'#f4ead0';}
 g.strokeStyle=deed?'#8a5a2b':'#c9b48a';g.lineWidth=deed?6:2;g.strokeRect(-w/2+12,-h/2+12,w-24,h-24);if(deed){g.lineWidth=2;g.strokeRect(-w/2+22,-h/2+22,w-44,h-44)}
 if(!deed){const big=t===1,items=big?[['1 Horse, fine','$900'],['1 Hat, proper','$25']]:[['1 Donkey, small','$40'],['1 Hat, tiny','$2']];
  txt(g,big?'Bill of Sale':'Receipt',0,-h/2+44,26,'#3a2414');sans(g,'Dry Gulch General Store',0,-h/2+72,12,'#7a5a3a','center',700);g.fillStyle='#c9b48a';g.fillRect(-w/2+30,-h/2+88,w-60,2);
  items.forEach(([a,p],k)=>{sans(g,a,-w/2+32,-h/2+116+k*32,14,'#3a2414','left',600);sans(g,p,w/2-32,-h/2+116+k*32,14,'#3a2414','right',700)});
  g.fillStyle='#3a2414';g.fillRect(-w/2+30,h/2-92,w-60,3);sans(g,'Total',-w/2+32,h/2-70,15,'#3a2414','left',800);sans(g,big?'$925':'$42',w/2-32,h/2-70,15,'#9a1f18','right',800);
  g.save();g.translate(40,10);g.rotate(-0.25);if(SP.stamp)g.drawImage(SP.stamp,-52,-20,104,40);txt(g,'PAID',0,1,24,'#fbe9d0');g.restore()}
 else{const town=t===3;txt(g,'Title Deed',0,-h/2+56,32,'#4a1f10');g.fillStyle='#8a5a2b';g.fillRect(-60,-h/2+80,120,3);
  txt(g,town?'The Town of Dry Gulch':'The Dry Gulch Saloon',0,-h/2+108,town?20:21,'#6e2a14');
  para(g,town?'Know all by these presents that the bearer, the Fastest Gun in the West, is the rightful owner of the whole Town of Dry Gulch: every building, cow and tumbleweed within its borders.':'Know all by these presents that the bearer, the Fastest Gun in the West, is the rightful owner of the Dry Gulch Saloon, its piano (bullet holes included) and every drop of sarsaparilla.',-w/2+38,-h/2+132,w-76,13,'#3a2414',{italic:1,align:'center',lh:19});
  sans(g,'Price paid',-w/2+40,h/2-110,12,'#7a5a3a','left',700);sans(g,town?'$140,000':'$100,000',-w/2+40,h/2-92,16,'#9a1f18','left',800);
  g.fillStyle='#3a2414';g.fillRect(-w/2+40,h/2-56,130,2);para(g,'Mayor of Dry Gulch',-w/2+40,h/2-48,150,11,'#7a5a3a',{});g.font='italic 18px Georgia,serif';g.fillStyle='#24406e';g.textAlign='left';g.fillText('J. Thistlewood',-w/2+44,h/2-64);
  const sx=w/2-70,sy=h/2-74,R=30;g.fillStyle=town?'#b5871f':'#9a1f18';for(let a=0;a<16;a++){const an=a/16*Math.PI*2;g.fillRect(Math.round((sx+Math.cos(an)*R-5)/3)*3,Math.round((sy+Math.sin(an)*R-5)/3)*3,10,10)}g.beginPath();g.arc(sx,sy,R-2,0,7);g.fill();g.fillStyle=town?'#f2d77a':'#c0392b';g.beginPath();for(let k=0;k<10;k++){const an=k*Math.PI/5-Math.PI/2,r=k%2?7:15;g.lineTo(sx+Math.cos(an)*r,sy+Math.sin(an)*r)}g.closePath();g.fill();
  g.fillStyle=town?'#b5871f':'#9a1f18';g.fillRect(sx-4,sy+R-4,8,22);g.fillRect(sx+6,sy+R-4,8,18)}
 g.restore()}

// closed journal: documents stack on the right; each one you've looked at slides over onto the left pile
function jBackDocs(g){const L=jDocList();if(!L.length)return;const n=L.length,k=JN.docK=clamp(JN.docK||0,0,n-1),RX=688,LX=272,CY=312,sc=0.74;
 const A=JN.docA,af=A?clamp((performance.now()-A.t0)/320,0,1):1,ease=af<1?1-Math.pow(1-af,3):1;if(A&&af>=1)JN.docA=null;
 const moving=A&&af<1?A.doc:-1,place=(t,x,y,rot)=>{g.save();g.translate(x,y);g.scale(sc,sc);jDoc(g,t,0,0,rot);g.restore()};
 L.slice(0,k).forEach((t,i)=>{if(i===moving)return;const off=k-1-i;place(L[i],LX-off*10,CY+off*6,-0.05-off*0.03)});
 for(let i=n-1;i>=k;i--){if(i===moving)continue;const off=i-k;place(L[i],RX+off*12,CY+off*7,(off%2?-1:1)*0.04*off+0.02)}
 if(moving>=0){const fwd=A.dir>0,x0=fwd?RX:LX,x1=fwd?LX:RX,r0=fwd?0.02:-0.05,r1=fwd?-0.05:0.02;place(L[moving],x0+(x1-x0)*ease,CY-Math.sin(ease*Math.PI)*30,r0+(r1-r0)*ease)}
 const y=66,go=d=>{const nk=k+d;if(nk<0||nk>n-1)return;JN.docA={t0:performance.now(),dir:d,doc:d>0?k:nk};JN.docK=nk;noise(0.15,2200,0.12)};
 if(n>1){button(g,RX-170,y,44,30,'◀',()=>go(-1),{size:16,r:10,quiet:true,fill:k>0?'#fff8ec':'#c9b89a'});button(g,RX+126,y,44,30,'▶',()=>go(1),{size:16,r:10,quiet:true,fill:k<n-1?'#fff8ec':'#c9b89a'})}
 button(g,RX-110,y,220,30,'Watch this ending',()=>jReplayEnding(L[k]),{size:14,r:10,fill:'#f2c94c'});if(n>1)sans(g,`${k+1} of ${n}`,RX,y+44,12,'#f2c94c','center',800)}
// replay an ending from its document, then come back to the closed journal
function jReplayEnding(t){endSprites();ENDING={scene:2,st:0,sum:[30000,80000,120000,180000][t],tier:t,unlocked:false,ev:{},coins:[],ct:0,replay:true};MODE='ending';musicStop(0.6)}

/* ---- chapter tabs along the top edge: always visible, even mid page-turn; tap one to jump to the start of that chapter ---- */
const JTABS=[['Contents','Contents','#d9c49a'],['Map','Map','#c9d9a0'],['Power-ups','Power-ups','#f2c94c'],['Weapons','Weapons','#c9a46a'],['Outlaws','Outlaws','#e0907a'],['Folks','Folks','#a8c8e0'],['Critters','Critters','#b8d8a0'],['Buildings','Buildings','#d8b890'],['Range','Range','#9fd0e8'],['Stages','Stages','#e8c07a'],['Bosses','Bosses','#d88a7a']];
/** Which tab is current for spread i (the last chapter that starts at or before it). */
function jTabAt(i){let cur=-1;JTABS.forEach(([n],k)=>{const idx=JN.S.findIndex(s=>s.name===n);if(idx>=0&&idx<=i)cur=k});return cur}
/** Draws the chapter tabs along the top; tap one to jump to its chapter. */
function jTabs(g){if(!JN)return;const n=JTABS.length,x0=84,x1=WIDTHTABS,w=(x1-x0)/n,cur=JN.S[JN.i]&&(JN.i===0||JN.i===JN.S.length-1)?-1:jTabAt(JN.i);
 JTABS.forEach(([name,lab,col],k)=>{const idx=JN.S.findIndex(s=>s.name===name);if(idx<0)return;const on=k===cur,x=x0+k*w+2,y=on?0:4,h=on?34:30;
  g.fillStyle='rgba(0,0,0,0.3)';rr(g,x+2,y+2,w-4,h,8);g.fill();rr(g,x,y,w-4,h,8);g.fillStyle=col;g.fill();g.lineWidth=on?2.5:1.5;g.strokeStyle=on?'#3a2414':'#6e4420';g.stroke();
  if(on){g.fillStyle='rgba(255,255,255,0.25)';g.fillRect(x+4,y+3,w-12,3)}sans(g,lab,x+(w-4)/2,y+(on?14:12),w<70?11:12,'#3a2414','center',on?800:700);
  BTNS.push({x,y:0,w:w-4,h:40,cb:()=>{if(JN.i!==idx)jGo(idx)},quiet:true})})}
/** Where the tab row ends (x). */
const WIDTHTABS=900;
/* ---- Weapons ---- */
function jWText(k){const t=(v,d)=>(+v).toFixed(d==null?1:d).replace(/\.0$/,''),tc=TOUCH;
 if(k==='six')return{name:'Six-shooters',sub:'2 guns · 6 bullets each · always carried',lines:[
  ['Ammo','Two revolvers, 6 bullets in each. Golden Bullets fill both with 6 golden rounds (3 damage each).'],
  ['Reload',`About ${t(6*1.6/6/Math.max(0.05,tune('reload')))} s for an empty gun, one bullet at a time. Both guns can reload together.`],
  ['Use','1 damage per gun. Fire both at once for double damage. A bottle that hits you stuns you in cover: tap Pop out to shake it off.'],
  ['Controls',tc?'Tap to fire (taps alternate guns). Two-finger tap fires both. Tap the reload panel to reload both.':'Hold A (left) or D (right) and click to fire, A + D for both. Hold A or D and right-click to reload that gun. In Casual Pilgrim, R reloads both; in Expert Gunslinger it doesn\'t.']]};
 if(k==='shotgun')return{name:'Double-barrel shotgun',sub:'2 shells · Gunsmith $'+tune('wPrice'),lines:[
  ['Ammo','2 shells loaded, from your banked shells. Run out mid-stage and the Gunsmith sells you a box on the spot, plus a shootout fee. Shell boxes also drop as power-ups.'],['Reload',`About ${t(0.9/Math.max(0.05,tune('sgRel')))} s per shell, ${t(1.8/Math.max(0.05,tune('sgRel')))} s for both. Reloads on its own when empty.`],
  ['Use',`${tune('sgDmg')} damage to everything inside the circle (the nine pellet lines show the spread): outlaws, bottles, cans, hats, and hostages too, so mind who's in it. Big hits knock outlaws flying, into barrels, crates and each other.`],
  ['Controls',tc?'Tap to fire (no gun choice needed). Tap the reload corner to reload.':'Click to fire (no A or D needed). Right-click or R reloads.']]};
 if(k==='rifle')return{name:'Bolt-action rifle',sub:'5 rounds · Gunsmith $'+tune('wPrice'),lines:[
  ['Ammo','5 rounds loaded, from your banked rounds. Run out mid-stage and the Gunsmith sells you a box on the spot, plus a shootout fee. Cartridge boxes also drop as power-ups.'],['Reload',`About ${t(rfRelLen(5)/Math.max(0.05,tune('rfRel')))} s for a full reload, one round at a time. Working the bolt between shots takes ${t(1.5/Math.max(0.05,tune('rfBolt')))} s.`],
  ['Use',`${tune('rfDmg')} damage, and the bullet goes through: every outlaw lined up behind your aim gets hit, and each extra one pays a Collateral bonus and some gold. A ${tc?'tap':'click'} fires straight away. For the scope, ${tc?'hold your finger down, drag to correct your aim and let go to fire. The scope stays up: wait for the bolt, then tap anywhere to fire again (drag to nudge it)':'hold the mouse button (or press D), move the mouse to correct your aim and let go (or click) to fire. The scope stays up: wait for the bolt, then click to fire again'}. It sways, and the sway grows the longer it is up. It comes down when your arms tire, when you reload${tc?'':' or when you press D'}.`],
  ['Controls',tc?'Tap to fire. Hold to aim through the scope, drag, let go to fire; it stays up, so tap again after the bolt. Tap the reload corner to reload (that lowers it).':'Click to fire. Hold the mouse button to scope, let go to fire; it stays up, so click again after the bolt. D raises or lowers the scope. Right-click or R reloads.']]};
 const nock=0.4+1.15/(Math.max(0.05,tune('bwNock'))*5.359*Math.max(0.05,1+tune('bwNockP')/100));
 return{name:'Bow and arrow',sub:'1 arrow at a time · Gunsmith $'+tune('wPrice'),lines:[
  ['Ammo','One arrow on the string at a time, from your banked arrows. Run out mid-stage and the Gunsmith sells you a quiver on the spot, plus a shootout fee. Quivers also drop as power-ups.'],['Reload',`Nocks the next arrow in about ${t(nock)} s. Drawing to full power takes about ${t(1.6/Math.max(0.05,tune('bwDraw')))} s.`],
  ['Use',`The longer you draw, the harder it hits. ×1: ${tune('bwDmg')} damage. ×2: double damage and freezes the outlaw for ${tune('bwStun2')} s. ×3: triple damage, pierces everyone in a line and freezes them for ${tune('bwStun3')} s. The bow follows your aim anywhere on screen. A quick ${tc?'tap':'click'} while the next arrow is going on fires it as soon as it's ready. Misses stick in walls, barrels and the ground, or sail off into the distance.`],
  ['Controls',tc?'Press and hold to draw, lift to let go. In cover: keep holding, pop out, then lift to fire.':'Hold the mouse to draw, let go to fire. In cover: keep holding, pop out (W), then let go. Letting go in cover lets the string down.']]}}
/** A weapon's entry: picture, name, and its numbers (locked until long guns unlock, except the six-shooters). */
function jWeapon(g,x,y,w,h,k){const lock=k!=='six'&&!wUnlocked(),pw=96;jFrame(g,x,y+4,pw,pw);
 g.save();if(lock){g.globalAlpha=0.25}try{wIcon(g,k,x+pw/2,y+4+pw/2,{six:2.4,shotgun:2.1,rifle:2.0,bow:3.2}[k])}catch(e){}g.restore();
 const tx=x+pw+14,tw=w-pw-14;if(lock){jTitle(g,'???',tx,y+2,18,'#7a5a3a');para(g,'Beat the Campaign Trail to unlock the Gunsmith.',tx,y+30,tw,13,'#7a5a3a',{italic:1});return}
 const T=jWText(k);jTitle(g,T.name,tx,y+2,19);para(g,T.sub,tx,y+30,tw,12,'#9a1f18',{bold:1});let yy=y+pw+16;
 for(const[a,b]of T.lines){sans(g,a,x,yy+8,12,'#6e2a14','left',800);yy=para(g,b,x+70,yy,w-70,12.5,JINK)+7}}
/** Adds the Weapons chapter's spreads. */
function jWeaponSpreads(S){S.push({name:'Weapons',p:[(g,P)=>{const x=P.x+24,w=P.w-48;jHead(g,'Weapons',x,P.y+18,w);
   para(g,'Beat the Campaign Trail to open the Gunsmith. Each weapon costs $'+tune('wPrice')+' from your bank. Take two into a stage: the six-shooters count as one. Swap with the swap button'+(TOUCH?'':', Q or the mouse wheel')+'.',x,P.y+64,w,12.5,'#6e4420',{italic:1});
   jWeapon(g,x,P.y+124,w,330,'six')},(g,P)=>jWeapon(g,P.x+24,P.y+26,P.w-48,420,'shotgun')]});
 S.push({p:[(g,P)=>jWeapon(g,P.x+24,P.y+26,P.w-48,420,'rifle'),(g,P)=>jWeapon(g,P.x+24,P.y+26,P.w-48,420,'bow')]})}
/* ---- Shooting Range & Chico ---- */
function jRange(g,P){const x=P.x+24,w=P.w-48;jHead(g,'Shooting Range',x,P.y+18,w);try{rangeSprites();jFrame(g,x,P.y+64,w,112);g.drawImage(SP.rangeBg,140,180,680,300,x+4,P.y+68,w-8,104);const fy=P.y+128;g.fillStyle='#8a5a2b';g.fillRect(x+24,fy,w-48,40);g.fillStyle='#6e4420';for(let k=x+24;k<x+w-24;k+=9)g.fillRect(k,fy+4,1,36);g.fillStyle='#a06a34';g.fillRect(x+20,fy-3,w-40,4);g.fillRect(x+20,fy+18,w-40,3);for(let i=0;i<6;i++)g.drawImage(SP.rBottle,x+50+i*55,fy-27,11,26);g.drawImage(SP.rCan,x+8,fy-14,13,16)}catch(e){}
 let y=P.y+186;const L=[['Practice','Ten lessons walk you through the controls (Lessons replays them). Break bottles, juggle the tin can on the posts for a bigger multiplier, and don\'t shoot the hand that sets up the bottles.'],
  ['Speed trial','Shoot the spittoon to start: 60 seconds and 3 lives. Bottles pay $10 × your combo, every second bottle drops a power-up, a stopwatch adds 5 seconds. Shooting the hand costs a life. Hit the spittoon with both guns to restart.'],
  ['Weapons','Weapons can be changed in practice with the Weapons button, not during a trial. Your best trial is kept for each weapon pair.']];
 for(const[a,b]of L){sans(g,a,x,y+8,12,'#6e2a14','left',800);y=para(g,b,x+86,y,w-86,12,JINK)+8}}
/** Chico the Tin Can's page (the secret range boss): shown once you've met him. */
function jChico(g,P){const x=P.x+24,w=P.w-48,met=DBG.unlocked||SAVE.chicoMet||SAVE.chicoBeat;jHead(g,'Chico the Tin Can',x,P.y+18,w);
 if(!met){jFrame(g,x,P.y+64,w,170);txt(g,'?',x+w/2,P.y+150,90,'#c9b27a');para(g,'Somebody looks after the bottles at the range. Try not to make him angry. Or do.',x,P.y+260,w,14,'#7a5a3a',{italic:1,align:'center'});return}
 jFrame(g,x,P.y+64,w,170);try{const c=document.createElement('canvas');c.width=20*CH_S;c.height=28*CH_S;const cg=c.getContext('2d');drawChicoFig(cg,{x:10*CH_S,footY:27*CH_S,wind:0,inv:0,state:'up',sip:0,t:0});fitSpr(g,c,x+w/2-80,P.y+70,160,158)}catch(e){}
 let y=P.y+246;const L=[['Wakes up','Shoot the bottle hand 3 times in one practice visit.'],['Fight','You have 5 hearts. He pops up behind the fence and throws bottles: shoot them out of the air. When the red ring runs out he swings his bindle, a sack of bean cans on a rope: duck into cover. Hit him and he ducks and pops up somewhere else, faster as he gets hurt.'],['Reward',SAVE.chicoBeat||DBG.unlocked?'$2,000 × your combo, and the range is yours, amigo.':'Beat him to find out.']];
 for(const[a,b]of L){sans(g,a,x,y+8,12,'#6e2a14','left',800);y=para(g,b,x+80,y,w-80,12,JINK)+8}}


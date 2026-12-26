/* ---------- Secret Shooting Range boss: Chico the Tin Can ----------
   Shoot the hand that sets up the bottles 3 times in one visit (practice) and Chico loses his temper.
   He pops up behind the fence, throws range bottles (shoot them down) and swings his bindle full of
   tin cans of beans (duck behind cover or get hit). Look: hub option 1 until a look is picked. */
const CHICO_LOOK={hat:'#e2c27a',hatD:'#b8964a',band:'#c0392b',pon:['#c0392b','#f2c94c','#2a6a8a'],ponB:'#8a2a20',skin:'#c98a5a',stache:'#3a2414'};
/** Chico's lines: when he appears, while sipping, when you shoot his hand, when he loses, when he wins... */
const CHICO_LINES={start:'You keep breaking my bottles!',sip:['I can\'t drink that much and that fast!','I was keeping a collection!'],hit1:'Shot the hand that trains you!',win:'Okay, okay! The range is yours, amigo.',lose:'Ha! Learn to duck, amigo.'};
/**
 * CHX = the three places he pops up; CH_S = his pixel scale; CH_UP / CH_DOWN = his feet's height when up / hidden;
 * CH_HP = his health (12); CH_HEARTS = your hearts in this fight (5).
 */
const CHX=[300,480,660],CH_S=7,CH_UP=372,CH_DOWN=600,CH_HP=12,CH_HEARTS=5;
/** Starts the fight: breaks the bottles still on the fence, clears the hands, and Chico pops up with his first line. */
function chicoStart(){const R=G.range;R.hands=[];for(let i=0;i<RSLOTS.length;i++)if(R.bottles[i]){shatter(RSLOTS[i],RFT-24);R.bottles[i]=null}
 R.chico={x:480,footY:CH_DOWN,state:'rise',t:0,thr:0.9,bindleT:rand(4,6),hp:CH_HP,php:CH_HEARTS,inv:0,ring:0,ringMax:1,atk:'throw',bots:[],cans:[],say:null,hitOnce:false,wind:0,sip:0,n:0};R.chico.update=chicoBrain(R.chico);
 SAVE.chicoMet=true;try{persist()}catch(e){}G.combo=0;G.shake=8;SFX.boom();pop('Chico the Tin Can!',480,RFT-120,'#f2c94c',30);chicoSay(CHICO_LINES.start);stat('chicoFights');hint('Shoot his bottles out of the air! Duck (W) when the red ring runs out: that\'s his bindle.')}
/** Chico says a line: a speech bubble and babble syllables in his voice. */
function chicoSay(s){const C=G.range.chico;if(!C)return;C.say={s,t:0};const n=Math.min(6,Math.ceil(s.length/7));let at=0;for(let k=0;k<n;k++){const v=pick(['ah','o','e','u']);setTimeout(()=>voice({f0:118,fm:1.05,dur:0.12,curve:[1,1.15,0.9],v,vol:0.3,rasp:0.35}),at*1000);at+=0.13}}
/** The top of his head, and his hit box (only the part above the fence). */
function chicoTop(){const C=G.range.chico;return C.footY-26*CH_S}
function chicoRect(){const C=G.range.chico,t=chicoTop();return{x:C.x-9*CH_S,y:t-2*CH_S,w:18*CH_S,h:Math.max(0,RFT+6-(t-2*CH_S))}}
/** Chico hurts you ("Beans to the face!" from the bindle, "Bottled!" from a bottle): a heart lost, combo broken; at 0 hearts he gloats and you lose. */
function chicoHurtPlayer(src){const C=G.range.chico;C.php--;G.hurtT=0.45;G.shake=10;grunt(120,1);comboBreak();pop(src==='bindle'?'Beans to the face!':'Bottled!',480,300,'#d6332a',26);if(C.php<=0){C.state='gloat';C.t=0;C.ring=0;chicoSay(CHICO_LINES.lose)}}
/** After an attack he takes a sip (and sometimes grumbles). */
function chicoAttackEnd(){const C=G.range.chico;C.state='sip';C.t=0;C.sipT=rand(1.1,1.6);if(Math.random()<0.45)chicoSay(pick(CHICO_LINES.sip))}
/** Throws a bottle (two sometimes, below half health) in an arc toward you — shoot it before it lands. */
function chicoThrow(){const C=G.range.chico,n=C.hp<=CH_HP/2&&Math.random()<0.4?2:1;C.throwT=0.25;for(let k=0;k<n;k++){const x0=C.x+8*CH_S,y0=chicoTop()+4*CH_S,tx=rand(300,660),ty=rand(380,450);
  C.bots.push({x0,y0,tx,ty,t:-k*0.18,dur:1.35,rot:rand(5,9)})}tone(300,0.12,'triangle',0.08,200)}
/** Swings his bindle: if you're out of cover it hits and cans of beans fly; if you're hidden, "Whiff!". */
function chicoSwing(){const C=G.range.chico;if(playerExposed()){chicoHurtPlayer('bindle');for(let k=0;k<6;k++)C.cans.push({x:480+rand(-60,60),y:330,vx:rand(-380,380),vy:rand(-520,-260),r:0,vr:rand(-12,12),t:0})}else{pop('Whiff!',C.x,chicoTop()-30,'#fff8ec',22);noise(0.25,500,0.18)}G.shake=Math.max(G.shake,6)}
function updChico(dt){const C=G.range.chico;if(C)C.update(dt)} // Chico runs on the shared boss parts: chicoBrain below
// Chico as a boss: before (timers, bottles in flight, cans), his bottle throwing as an attack that runs before his
// phases, then one phase at a time. His trigger, hearts, lines and endings stay the Range's own.
function chicoBrain(C){const R=G.range;return BOSS_AI.brain(C,{attacksFirst:true,
 before:dt=>{C.t+=dt;C.throwT=Math.max(0,(C.throwT||0)-dt);C.inv=Math.max(0,C.inv-dt);C.wind+=dt;if(C.say){C.say.t+=dt;if(C.say.t>2.4)C.say=null}
  for(const b of C.bots){b.t+=dt;if(b.t>=b.dur&&!b.done){b.done=true;if(playerExposed())chicoHurtPlayer('bottle');else{tone(1800,0.05,'triangle',0.05);noise(0.15,3000,0.15)}shatter(b.tx,b.ty,'#3a8a3a')}}C.bots=C.bots.filter(b=>!b.done&&!b.shot);
  for(const c of C.cans){c.t+=dt;c.x+=c.vx*dt;c.vy+=1100*dt;c.y+=c.vy*dt;c.r+=c.vr*dt}C.cans=C.cans.filter(c=>c.t<1.6&&c.y<H+40)},
 // while he's up he keeps throwing bottles (no ring); every few seconds he winds up his bindle (2-second red ring)
 attacks:[['bottles',dt=>{const S=C.state,sp=chicoSpeed();if(S==='up'||S==='rise'&&C.footY<RFT+120){C.thr-=dt*sp;if(C.thr<=0){chicoThrow();C.thr=rand(1.1,1.5)}}}]],
 phases:{
  rise:dt=>{const sp=chicoSpeed();C.footY=Math.max(CH_UP,C.footY-700*sp*dt);if(C.footY<=CH_UP){C.state='up';C.t=0;if(Math.random()<0.35)chicoSay(pick(CHICO_LINES.sip))}},
  up:dt=>{C.bindleT-=dt*chicoSpeed();if(C.bindleT<=0){C.state='aim';C.t=0;C.atk='bindle';C.ringMax=2;C.ring=2}},
  aim:dt=>{C.ring-=dt;if(C.ring<=0){C.state='swing';C.t=0;C.hitDone=false}},
  swing:()=>{if(!C.hitDone&&C.t>=0.28){C.hitDone=true;chicoSwing()}if(C.t>=0.6){C.state='up';C.t=0;C.bindleT=rand(5,8);C.thr=0.6}},
  duck:dt=>{const sp=chicoSpeed();C.footY=Math.min(CH_DOWN,C.footY+900*sp*dt);if(C.footY>=CH_DOWN){C.state='move';C.t=0;C.mvT=rand(0.35,0.7)/sp;C.x=pick(CHX.filter(x=>x!==C.x))}},
  move:()=>{if(C.t>C.mvT){C.state='rise';C.thr=Math.min(C.thr,0.5)}},
  beaten:dt=>{C.footY=Math.min(CH_DOWN,C.footY+(C.t>2.2?500:0)*dt);if(C.t>4){R.chico=null;R.empty=R.empty.map(()=>9)}},
  gloat:dt=>{if(C.t>1.2)C.footY=Math.min(CH_DOWN,C.footY+500*dt);if(C.t>3.4){R.chico=null;R.handHits=0;R.empty=R.empty.map(()=>9)}}}})}
/** A shot at Chico: his flying bottles first (+50 each), then Chico himself while he's up (+100; right after a hit he's briefly safe and the shot just pings). Hit, he ducks and pops up elsewhere; at 0 health he's beaten (+2000). */
function chicoHit(x,y,dmg){const C=G.range.chico;if(!C)return false;
 for(const b of C.bots){if(b.t<0)continue;const p=chicoBotPos(b);if(Math.hypot(x-p.x,y-p.y)<p.sz*0.6+HITPAD){b.shot=true;shatter(p.x,p.y,'#3a8a3a');const pts=50*cm();G.score+=pts;comboUp();pop('Bottle! +$'+pts,p.x,p.y-20,'#7fe09a',18);return true}}
 if(['up','aim','swing','rise'].includes(C.state)&&C.footY<RFT+120&&inR(x,y,chicoRect())){if(C.inv>0){SFX.ping();return true}C.inv=1.0;C.hp=Math.max(0,C.hp-(dmg||1));SFX.hit();grunt(110,1);const pts=100*cm();G.score+=pts;comboUp();pop('+$'+pts,x,y-20,'#ffffff',20);
  if(C.hp>0&&C.state!=='aim'&&C.state!=='swing'){C.state='duck';C.t=0;C.sip=0} // ducks and pops up elsewhere; a bindle wind-up keeps going
  if(!C.hitOnce){C.hitOnce=true;chicoSay(CICO_HIT1())}
  if(C.hp<=0){C.state='beaten';C.t=0;C.bots=[];C.ring=0;const b=2000*cm();G.score+=b;SAVE.chicoBeat=true;stat('chicoBeaten');persist();chicoSay(CHICO_LINES.win);pop('Chico beaten! +'+b,480,RFT-130,'#f2c94c',30);SFX.coin()}return true}
 return false}
/** His line the first time you hit him. */
function CICO_HIT1(){return CHICO_LINES.hit1}
// he speeds up as he gets hurt: up to 1.7x faster throws, ducking, popping up and bindle swings (ring stays 2 seconds)
function chicoSpeed(){const C=G.range.chico;return C?Math.min(1.7,1+0.7*(1-C.hp/CH_HP)):1}
/** Where a thrown bottle is now: an arc (up and down, 150 px at the top) that grows as it comes toward you. */
function chicoBotPos(b){const f=clamp(b.t/b.dur,0,1);return{x:lerp(b.x0,b.tx,f),y:lerp(b.y0,b.ty,f)-Math.sin(f*Math.PI)*150,sz:18+f*62,f}}
// his figure, on a 20 x 26 grid: hat with upturned brim, serape poncho flapping, a bottle or his bindle
function drawChicoFig(g,C){const L=CHICO_LOOK,S=CH_S,ox=C.x-10*S,oy=C.footY-26*S,P=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(ox+x*S,oy+y*S,w*S,h*S)};const wind=[0,1,2,1][Math.floor(C.wind*6)%4];
 P(7,20,'#5a4a3a',2,4);P(11,20,'#5a4a3a',2,4);P(6,24,'#3a2414',3,2);P(11,24,'#3a2414',3,2);
 [[6,9,8],[5,10,10],[4,11,12],[3,12,14],[3,13,14],[3,14,14],[3,15,14],[3,16,14],[4,17,13],[4,18,12]].forEach(([x,y,w],i)=>{const ww=Math.round(w+(i>=5?wind*(i-4)/3:0));for(let k=0;k<ww;k++)P(x+k,y,i%3===1?L.ponB:L.pon[(i+((k>>2)&1))%L.pon.length])});
 for(let k=0;k<12;k+=2)P(4+k,19,L.ponB);
 const hurt=C.inv>0.3;P(7,5,hurt?'#e08a6a':L.skin,6,4);P(8,6,'#2a2018');P(11,6,'#2a2018');P(7,8,L.stache,6,1);P(6,8,L.stache);P(13,8,L.stache);
 const angry=C.state==='aim'||C.state==='swing';if(angry){P(7,5,'#2a2018',2,1);P(11,5,'#2a2018',2,1)}
 P(1,4,L.hatD,18,1);P(0,3,L.hatD,2,1);P(18,3,L.hatD,2,1);P(2,3,L.hat,16,1);P(7,0,L.hat,6,3);P(8,-1,L.hat,4,1);P(7,2,L.band,6,1);
 if(C.state==='aim'&&C.atk==='bindle'||C.state==='swing'){ // bindle: a stick over his shoulder with a polka-dot sack of bean cans
  const a=C.state==='swing'?Math.min(1,C.t/0.3):0;g.save();g.translate(ox+15*S,oy+11*S);g.rotate(-2.2+a*2.6);g.fillStyle='#8a5a2b';g.fillRect(0,-S*0.6,S*13,S*1.2);g.translate(S*13,0);g.fillStyle='#c0392b';g.beginPath();g.arc(0,0,S*3.4,0,7);g.fill();g.fillStyle='#fff8ec';[[-1.5,-1],[1,-2],[1.5,1],[-1,1.8]].forEach(([u,v])=>g.fillRect(u*S,v*S,S*0.8,S*0.8));g.fillStyle='#b8c0c8';g.fillRect(-S,-S*4.2,S*2,S*1.4);g.restore();P(14,11,L.pon[0],2,3)}
 else if(C.throwT>0){const r=1-C.throwT/0.25;P(15,Math.round(10-r*5),L.pon[0],2,4);P(16,Math.round(8-r*5),L.skin,2,2);P(16,Math.round(4-r*5),'#3a8a3a',2,4);P(16,Math.round(3-r*5),'#2a6a2a',1,1)}
 else{const sip=C.sip||0,hx=Math.round(16-sip*3),hy=Math.round(16-sip*8);P(14,12,L.pon[0],2,2);if(sip>0.2)P(Math.min(15,hx+1),Math.round((12+hy)/2),L.pon[0],2,2);P(hx,hy,L.skin,2,2);if(sip<0.5){P(hx+1,hy-1,'#3a8a3a',2,5);P(hx+1,hy-2,'#2a6a2a')}else{P(hx-1,hy-3,'#3a8a3a',3,2);P(hx-2,hy-3,'#2a6a2a')}}}
/** Draws Chico behind the fence (blinking while just hit). */
function drawChicoBack(g){const C=G.range.chico;if(!C)return;if(C.inv>0&&C.state!=='beaten'&&Math.floor(C.inv*14)%2===0)return;g.save();g.beginPath();g.rect(0,0,W,RFT+10);g.clip();drawChicoFig(g,C);g.restore()}
// thrown bottles and bean cans are drawn before the cover crates, so ducking puts the crates in front of them
function drawChicoMid(g){const C=G.range.chico;if(!C)return;
 for(const b of C.bots){if(b.t<0)continue;const p=chicoBotPos(b);g.save();g.translate(p.x,p.y);g.rotate(b.t*b.rot);g.drawImage(SP.rBottle,-p.sz*0.22,-p.sz*0.5,p.sz*0.44,p.sz);g.restore()}
 for(const c of C.cans){g.save();g.translate(c.x,c.y);g.rotate(c.r);g.drawImage(SP.rCan,-16,-20,32,40);g.restore()}
}
/** Draws what's in front: his flying bottles and cans, and his speech bubble. */
function drawChicoFront__core(g){const C=G.range.chico;if(!C)return;
 if(C.state==='aim')ring(g,C.x,chicoTop()-40,15,C.ring/C.ringMax,Math.ceil(C.ring),false);
 if(C.state==='aim'&&C.atk==='bindle')outlined(g,'DUCK!',C.x,chicoTop()-78,24,'#e0342a');
 if(C.state==='swing'&&C.t>0.15&&C.t<0.45){const f=(C.t-0.15)/0.3;g.save();g.globalAlpha=1-f*0.6;g.translate(480,300);g.scale(0.6+f*2.6,0.6+f*2.6);g.fillStyle='#c0392b';g.beginPath();g.arc(0,0,40,0,7);g.fill();g.fillStyle='#fff8ec';[[-15,-10],[10,-20],[15,10],[-10,18]].forEach(([u,v])=>g.fillRect(u,v,8,8));g.restore()}
 if(C.say){const a=Math.min(1,C.say.t*6,(2.4-C.say.t)*3),y=Math.max(104,chicoTop()-120);g.save();g.globalAlpha=Math.max(0,a);g.font='16px '+RYE;const w=Math.min(420,g.measureText(C.say.s).width+30),x=clamp(C.x,w/2+10,W-w/2-10);rr(g,x-w/2,y-22,w,44,14);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#5a3518';g.stroke();txt(g,C.say.s,x,y+1,16,'#3a2414');g.restore()}
 // boss bar and your hearts for the fight
 panel(g,290,10,290,50,'#9a1f18');txt(g,'Chico the Tin Can',435,26,15,'#4a2c14');rr(g,306,40,258,11,5.5);g.fillStyle='#ecd5c8';g.fill();if(C.hp>0){rr(g,306,40,Math.max(11,258*C.hp/CH_HP),11,5.5);g.fillStyle='#d6332a';g.fill()}}
/** Your hearts in the Chico fight (top left). */
function drawChicoHearts(g){const C=G.range.chico;txt(g,'Chico!',58,39,17,'#4a2c14');for(let k=0;k<CH_HEARTS;k++){heartPath(g,112+k*32,40,0.55);g.fillStyle=k<C.php?'#d6332a':'#e7d6bc';g.fill();g.lineWidth=2;g.strokeStyle=k<C.php?'#9a1f18':'#c9b89c';g.stroke()}}

/**
 * THE JOURNAL'S TEXT for every entry, by chapter: each item has an id and fields [name, label, text]
 * (the Journal turns it into JT[id][name] = text). It lives here for historical reasons; file 033 uses it.
 */
const JDATA=[
{sec:'Contents & map',items:[
 {id:'toc',title:'Contents page note',f:[['text','Note',"Property of the Fastest Gun in the West. If found, return to the Dry Gulch Saloon. Reward: one (1) sarsaparilla.",140]]},
 {id:'map',title:'Map of Dry Gulch',f:[['cap','Caption','Not to scale. Not even close.',60]]}]},
{sec:'Power-ups',items:[
 {id:'pu_health',title:'Heart',f:[['name','Name','Heart',18],['does','What it does','+2 health, up to 12. Only shows up when you\'re hurt.',90],['cap','Caption',"Doc's orders: two spoonfuls of courage.",60]]},
 {id:'pu_gold',title:'Golden bullets',f:[['name','Name','Golden Bullets',18],['does','What it does','Fills both guns with 6 golden rounds. Each does 3 damage.',90],['cap','Caption','Shiny, deadly, and not legal tender.',60]]},
 {id:'pu_deadeye',title:'Dead-eye',f:[['name','Name','Dead-eye',18],['does','What it does','+1 Dead-eye bar, up to 5. Hold Space to slow time.',90],['cap','Caption',"Time slows down. Your aim doesn't.",60]]},
 {id:'pu_star',title:'Star',f:[['name','Name','Star',18],['does','What it does','+300 points, multiplied by your combo.',90],['cap','Caption',"A gold star for good behaviour. Shootin' counts.",60]]},
 {id:'pu_time',title:'Stopwatch',f:[['name','Name','Stopwatch',18],['does','What it does','+10 seconds on the clock (+5 in the range trial).',90],['cap','Caption','Borrowed from the Conductor. He wants it back.',60]]},
 {id:'pu_note',title:'Where power-ups come from',f:[['text','Footnote','They float in during stages, drop from red outlaws, come from rescued hostages and pop out of shot-off hats.',140]]}]},
{sec:'Outlaws',items:[
 {id:'o_green',title:'Green outlaw',f:[['name','Name','Greenhorn',18],['cap','Caption','New in town. Still owes his mama a letter.',60]]},
 {id:'o_blue',title:'Blue outlaw',f:[['name','Name','Bluecoat',18],['cap','Caption','Thinks a vest counts as armour.',60]]},
 {id:'o_orange',title:'Orange outlaw',f:[['name','Name','Bottle Slinger',18],['cap','Caption',"Throws empties. Hasn't finished a drink in years.",60]]},
 {id:'o_red',title:'Red outlaw',f:[['name','Name','Redeye',18],['cap','Caption','Ate a cactus once on a dare. Won.',60]]},
 {id:'o_purple',title:'Purple outlaw',f:[['name','Name','Wildcard',18],['cap','Caption','Never the same man twice.',60]]},
 {id:'o_yellow',title:'Yellow outlaw',f:[['name','Name','Jumper',18],['cap','Caption','Learned to dive off a stagecoach. Never learned to land.',60]]},
 {id:'o_hat',title:'Ten-gallon hat note',f:[['text','Note','1 in 4 wear one. Shoot it off for +250, a free power-up and 2 seconds of dazed outlaw. Big hat, small brain.',140]]},
 {id:'o_belt',title:'Bandolier note',f:[['text','Note','Bluecoats and Bottle Slingers wear one ammo belt and Redeyes wear two. Every belt is one more hit he can take: each shot snaps one off, and the jolt adds 2 seconds to his ring. Pretty, but not much use as armour.',200]]}]},
{sec:'Folks of Dry Gulch',items:[
 {id:'h_daisy',title:'Hostage (bonnet)',f:[['name','Name','Miss Daisy',18],['cap','Caption','Bakes the best pie in town. Gets kidnapped weekly.',60]]},
 {id:'h_earl',title:'Hostage (apron)',f:[['name','Name','Earl the Grocer',18],['cap','Caption','Will thank you, then charge you for the thanks.',60]]},
 {id:'h_gus',title:'Hostage (white beard)',f:[['name','Name','Old Gus',18],['cap','Caption','Been "retiring next year" since 1842.',60]]},
 {id:'f_store',title:'General store owner',f:[['name','Name','The Storekeeper',18],['cap','Caption','Sells donkeys, horses, saloons and entire towns. No refunds.',60]]},
 {id:'f_lefty',title:'Poker player (left)',f:[['name','Name','Lefty',18],['cap','Caption','Bluffs with seven-high. Every. Single. Time.',60]]},
 {id:'f_joe',title:'Poker player (right)',f:[['name','Name','Surly Joe',18],['cap','Caption','Had a full house. Lost the actual house.',60]]},
 {id:'f_inspector',title:'Ticket inspector',f:[['name','Name','Ticket Inspector',18],['cap','Caption','Has punched 40,000 tickets and zero outlaws.',60]]}]},
{sec:'Critters',items:[
 {id:'c_cow',title:'Cows',f:[['name','Name','Cows',18],['cap','Caption','Do not shoot. −300 points and one very disappointed moo.',60]]},
 {id:'c_crow',title:'Crows',f:[['name','Name','Crows',18],['cap','Caption',"Silas's feathered henchmen. They work for crumbs. Literally.",60]]},
 {id:'c_horse',title:'Horse',f:[['name','Name','The Horse',18],['cap','Caption','Fastest horse in the territory. Terrified of tumbleweeds.',60]]},
 {id:'c_donkey',title:'Donkey',f:[['name','Name','The Donkey',18],['cap','Caption','Cost five dollars. Worth every cent. Not one cent more.',60]]}]},
{sec:'Buildings',items:[
 {id:'b_saloon',title:'Saloon',f:[['cap','Caption',"The piano's been shot 14 times. Still in tune.",60]]},
 {id:'b_bank',title:'Bank',f:[['cap','Caption',"Robbed every Tuesday. Large deposits on Wednesday.",60]]},
 {id:'b_store',title:'General Store',f:[['cap','Caption','Sells everything except what you came in for.',60]]},
 {id:'b_tower',title:'Water Tower',f:[['cap','Caption','Holds water, snipers, and occasionally both.',60]]},
 {id:'b_church',title:'Church',f:[['cap','Caption','The bell rings whenever a crow lands on it. So, always.',60]]},
 {id:'b_jail',title:'Jailhouse',f:[['cap','Caption','The lock works if you jiggle it.',60]]},
 {id:'b_barn',title:'Barn',f:[['cap','Caption','Smells exactly how you think.',60]]},
 {id:'b_hideout',title:'Outlaw Hideout',f:[['cap','Caption',"Top secret. The sign out front says 'Secret Hideout'.",60]]},
 {id:'b_engine',title:'Train Engine',f:[['cap','Caption','Runs on coal, steam and stolen payroll.',60]]},
 {id:'b_bridge',title:'Canyon Bridge',f:[['cap','Caption',"Rebuilt four times. Larry's been busy.",60]]}]},
{sec:'Stages',items:[
 {id:'s1',title:'1 · Main Street',f:[['cap','Caption','Where it all begins. Mind the piano.',60]]},
 {id:'s2',title:'2 · Water Tower',f:[['cap','Caption','Sniper country. Bring a canteen.',60]]},
 {id:'s3',title:'3 · Church',f:[['cap','Caption','Quiet. Too quiet. Then crows.',60]]},
 {id:'s4',title:'4 · Jailhouse',f:[['cap','Caption','Breaking INTO a jail. Ironic.',60]]},
 {id:'s5',title:'5 · Cattle Ranch',f:[['cap','Caption',"Don't shoot the cows. We mean it.",60]]},
 {id:'s6',title:'6 · Train Chase',f:[['cap','Caption','Kick up dust. Hold your hat.',60]]},
 {id:'s7',title:'7 · Inside the Train',f:[['cap','Caption','Have your ticket ready.',60]]},
 {id:'s8',title:'8 · Canyon Bridge',f:[['cap','Caption',"It's a long way down. Ask Larry.",60]]},
 {id:'s9',title:'9 · Outlaw Hideout',f:[['cap','Caption',"Dirty Dan's front door. Knock loudly.",60]]}]},
{sec:'Bosses',items:[
 {id:'boss1',title:'Mad Dog McCrae',f:[['story','Backstory','Claims he was raised by coyotes. His mother disagrees. Began his life of crime robbing a lemonade stand and never looked back.',220],['likes','Likes','Howling at the moon, piano music (to shoot at).',60],['dislikes','Dislikes','Bath day, being told to "sit".',60]]},
 {id:'boss2',title:'Long Rifle Lou',f:[['story','Backstory',"Can hit a coin from a mile away but can't find his spectacles from a foot away. Lives on the water tower because the rent is free.",220],['likes','Likes','High places, long naps.',60],['dislikes','Dislikes','Ladders, being asked "How\'s the weather up there?"',60]]},
 {id:'boss3',title:'Silas Crow',f:[['story','Backstory','Speaks fluent Crow and broken English. His birds do his chores, his taxes and most of his robberies.',220],['likes','Likes','Shiny things, ringing the bell at 3 a.m.',60],['dislikes','Dislikes','Scarecrows ("traitors"), expired birdseed coupons.',60]]},
 {id:'boss4',title:'Deputy Dunn',f:[['story','Backstory','Was the most honest deputy in Dry Gulch for nearly a week. Bought his famous shield with bribe money. It was on sale.',220],['likes','Likes','His shield, being in charge.',60],['dislikes','Dislikes','The sheriff, honesty, gravity.',60]]},
 {id:'boss5',title:'Cattle Baron Hoss',f:[['story','Backstory','Owns 4,000 cattle, 3,999 of them stolen. Names every cow after a relative, which makes family reunions confusing.',220],['likes','Likes',"Bessie, steak (it's complicated).",60],['dislikes','Dislikes','Vegetarians, cows that moo behind his back.',60]]},
 {id:'boss6',title:'The Conductor',f:[['story','Backstory','Ran the Gold Line on time for 30 years, then ran off with it. Still punches tickets out of habit.',220],['likes','Likes','Schedules, a good loud whistle.',60],['dislikes','Dislikes','Delays, passengers, anyone who says "choo choo".',60]]},
 {id:'boss7',title:'Lily the Card Sharp',f:[['story','Backstory','Never lost a hand. Keeps three aces up each sleeve. Lily and her Petals lead the gang. She taught the Petals everything she knows, except how to win.',220],['likes','Likes',"The colour purple, high stakes, other people's wallets.",60],['dislikes','Dislikes','Honest dealers, the word "fold".',60]]},
 {id:'boss8',title:'Pinhead Larry',f:[['story','Backstory','Blew up three bridges and a gold mine, two of them on purpose. Believes dynamite is a seasoning.',220],['likes','Likes','Big booms, matches, his lucky goggles.',60],['dislikes','Dislikes','Wet fuses, sentences starting with "Larry, why…"',60]]},
 {id:'boss9',title:'Dirty Dan',f:[['story','Backstory',"Leader of the whole gang. Hasn't bathed since the Gold Rush. Smoke follows him everywhere, mostly because he's slightly on fire.",220],['likes','Likes','Being the boss, money, more money.',60],['dislikes','Dislikes','Soap, fresh air, you.',60]]}]},
{sec:'Back cover',items:[{id:'back',title:'Back cover',f:[['text','Line','The End… for now.',40]]}]}];

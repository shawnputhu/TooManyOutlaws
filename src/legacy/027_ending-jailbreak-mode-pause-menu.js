/* ---------- ending, Jailbreak! mode, pause menu ---------- */
const PLAYER_O={hat:'#8a5a2b',band:'#3a2414',brim:'#6e4420',shirt:'#3f7cc4',vest:'#7a4b22',pants:'#2f4a73',boots:'#4a2c14',badge:1,stache:'#7a4b22'};
/**
 * ENDING = the ending film while it plays; RUSH = a Jailbreak! run in progress; SHOP = the shop between Jailbreak! bosses;
 * RUSHRES = the Jailbreak! results screen; PAUSEVIEW = which page of the pause menu is showing ('main' or 'controls').
 */
let ENDING=null,RUSH=null,SHOP=null,RUSHRES=null,PAUSEVIEW='main';
/** Builds the sprites the ending and Jailbreak! need, once: each boss behind bars (no guns), the player (with and without hat), and the donkey. */
function endSprites(){if(SP.player)return;SP.bossJail=BOSSDEF.map((b,i)=>mkS(16,20,R=>{ch(R,Object.assign({},b.o,{gun:false}),'stand',2,2);if(i===2||i===4||i===6)b.ex(R);if(i===7)R(6,3,4,1,'#7fc8e0')}));SP.player=mkS(16,20,R=>ch(R,PLAYER_O,'stand',2,2));SP.playerNoHat=mkS(16,20,R=>ch(R,Object.assign({},PLAYER_O,{hat:null,hairTop:'#5a3a1c'}),'stand',2,2));SP.playerWalk=[mkS(16,20,R=>ch(R,PLAYER_O,'walk1',2,2)),mkS(16,20,R=>ch(R,PLAYER_O,'walk2',2,2))];
 SP.donkey=mkS(16,12,R=>{R(3,4,9,4,'#8a8a8a');R(3,7,9,1,'#6e6e6e');R(11,2,3,3,'#8a8a8a');R(13,3,3,2,'#9a9a9a');R(15,4,1,1,'#2b2b2b');R(11,0,1,3,'#8a8a8a');R(13,0,1,3,'#8a8a8a');R(12,2,1,1,'#2b2b2b');R(2,4,1,3,'#6e6e6e');R(1,6,1,2,'#3a3a3a');[4,6,9,11].forEach(x=>{R(x,8,1,3,'#7a7a7a');R(x,11,1,1,'#2b2b2b')})})}
/** Which ending you get from your total best score across all stages: 0 under 60,000 · 1 from 60,000 · 2 from 100,000 · 3 from 140,000. */
function endTier(sum){return sum>=140000?3:sum>=100000?2:sum>=60000?1:0}
/** The four endings' names, by tier. */
const TIERNAME=['The Penny-Pincher Ending','The Sunset Ending','The Saloon Owner Ending','The Town Owner Ending'];
/** Starts the ending: works out the tier, records it as seen (for the Journal), marks the game won, saves, and starts the film. */
function startEnding(){endSprites();const sum=SAVE.high.reduce((a,b)=>a+(b||0),0);SAVE.endSeen=SAVE.endSeen||[];if(!SAVE.endSeen.includes(endTier(sum)))SAVE.endSeen.push(endTier(sum));const first=!SAVE.won;SAVE.won=true;persist();ENDING={scene:0,st:0,sum,tier:endTier(sum),unlocked:first,ev:{},coins:[],ct:0};MODE='ending';musicStop(1)}
/** How long the current scene lasts: 0 = the bosses in jail, 1 = your bounty money pouring in, 2 = your ending (its length depends on the tier). */
function sceneDur(){const T=ENDING.tier;return[10.8,6.5,T===3?19:T===2?10.5:T===0?20:15][ENDING.scene]}
/** Runs f only the first time key k comes up in this ending — so each sound or line plays once, even though this is checked every frame. */
function once(k,f){if(!ENDING.ev[k]){ENDING.ev[k]=1;f()}}
/**
 * Each frame of the ending: plays each scene's sounds and lines at their moments —
 * scene 0: each jailed boss's line and grunt (plus a cow, a clock, a crash...);
 * scene 1: coins fall faster the bigger your bounty total;
 * scene 2: the ending's events — 0: buy a donkey and a tornado carries you off ("My hat!", "Whoa!"); 1: a quiet buy and
 * ride into the sunset; 2: buy the saloon, "Drinks all around!" and the crowd cheers; 3: win the town in a poker game ("All in!").
 * When a scene's time is up the next one starts; after the last, a replay from the Journal returns there.
 */
function updEnding__core(rdt){const E=ENDING;if(E.scene>=3){if(E.replay){E.replay=false;BUBS=[];MODE='journal';musicStop(0.6)}return}E.st+=rdt;const t=E.st;
 if(E.scene===0){JAIL.forEach((j,k)=>{if(t>jailT(k))once('jail'+k,()=>{bossGrunt(k);if(k===0)for(let q=0;q<4;q++)setTimeout(()=>tone(200,0.06,'square',0.1,120),q*90);if(k===4)mooHappy();if(k===5)for(let q=0;q<4;q++)setTimeout(()=>tone(2200,0.02,'square',0.04),q*250);if(k===8)setTimeout(()=>noise(0.25,900,0.25),150)})})}
 if(E.scene===1){const fill=Math.min(1,E.sum/160000);E.ct-=rdt;if(t<4.6&&E.ct<=0){E.ct=0.12-0.09*fill;E.coins.push({x:480+rand(-60,60),y:-20,vy:rand(260,380),r:rand(0,6)});if(Math.random()<0.4)tone(rand(1500,2200),0.06,'square',0.03)}for(const c of E.coins){c.y+=c.vy*rdt;c.vy+=600*rdt}E.coins=E.coins.filter(c=>c.y<390)}
 if(E.scene===2){const T=E.tier;
  if(T<=1){if(t>1.2)once('ring',()=>{tone(1320,0.12,'square',0.06);setTimeout(()=>tone(1760,0.2,'square',0.06),120)});if(t>2.2)once('rcpt',()=>noise(0.3,3000,0.12))}
  if(T===0&&t>9.5)once('hat',()=>{sayPlayer('My hat!');noise(0.8,600,0.3)});if(T===0){[6.8,8.2].forEach((c,k)=>{if(t>c)once('bray'+k,bray)});[12,13,14].forEach((c,k)=>{if(t>c)once('whoa'+k,()=>{sayPlayer('Whoa!');bray()})});for(let k=0;k<14;k++)if(t>10.3+k*0.5)once('wind'+k,()=>noise(0.7,260+Math.random()*160,0.16))}if(T===1){if(t>9.6)once('see',()=>sayPlayer('See ya, pardner.'));if(t>11.6)once('rear',()=>neigh())}
  if(T===2){if(t>1.5)once('sold',()=>{tone(90,0.35,'sine',0.5,40);noise(0.18,700,0.5)});if(t>3)once('drinks',()=>sayPlayer('Drinks all around!'));if(t>4.6)once('cheer',()=>{crowdCheer();[[300,250,'Hooray!'],[650,240,'Yee-haw!'],[480,330,'Hooray!'],[180,380,'Woo-hoo!'],[790,380,'Yahoo!']].forEach(([x,y,tx],k)=>setTimeout(()=>bubble(tx,x,y,1.8),k*140))})}
  if(T===3){if(t>0.4)once('allinv',()=>sayPlayer('All in!'));if(t>1.4)once('allin',()=>{SFX.coin()});if(t>2.6)once('weep',()=>sayPlayer("Read 'em and weep!"));[2.5,3,3.5,4,4.5].forEach((c,k)=>{if(t>c)once('card'+k,()=>tone(900,0.05,'square',0.06))});if(t>5.3)once('opp1',()=>sayAt('He called my bluff!',170,40,{f0:128,fm:1.05,rasp:0.2}));if(t>6)once('opp2',()=>sayAt('Just my luck...',730,40,{f0:88,fm:0.9,rasp:0.35}));if(t>5)once('win',()=>{SFX.coin()});if(t>8.2)once('paint',()=>noise(0.6,3000,0.15));[10.2,10.5,10.8].forEach((c,k)=>{if(t>c)once('ham'+k,()=>tone(180,0.12,'square',0.15,90))});if(t>11.6)once('richest',()=>sayPlayer('Fastest gun in the West is now the richest bounty hunter under the sun!'));if(t>16.3)once('laugh',playerLaugh)}}
 if(E.st>=sceneDur()){E.scene++;E.st=0;BUBS=[]}}
/** The jailed bosses' lines, in stage order, and when each one speaks (k = boss number). */
const JAIL=['Lemme outta here!','Still got ya in my sights.','Shoo! Shoo!','This used to be MY jail!','Bessie? Is that you?',"This cell is runnin' late.",'Wanna play for the key?','Anybody got a match?','*cough* Darn smoke.'];
function jailT(k){return 0.7+k*1.1}
/** A speech bubble kept on screen; rye: Rye-font text; endCaption: a big outlined caption at the top. */
function speech(g,tx,x,y){g.font=`14px ${RYE}`;const w=g.measureText(tx).width+24,bx=clamp(x-w/2,6,W-w-6);speechBubble(g,bx,y-15,w,30,x,y+26,[tx],14,{fill:'#fff',line:'#3a2414',lw:2,half:7,maxLen:12,minLen:11})}
function rye(g,s,x,y,size,col,align){txt(g,s,x,y,size+1,col,align)}
function endCaption(g,s,y){outlined(g,s,480,y||40,26,'#f6e7c8')}
/** Draws only the top 13 rows of a rider sprite (the part above the saddle). */
function riderUpper__core(g,spr,x,y,s){g.drawImage(spr,0,0,16,13,x-8*s,y-13*s,16*s,13*s)}
/** Tiny pixel fonts for the poker cards: card letters (PXF) and suit symbols (SUIT); pat draws one of them. */
const PXF={A:['.#.','#.#','###','#.#','#.#'],K:['#.#','##.','#..','##.','#.#'],Q:['.#.','#.#','#.#','##.','.##'],'2':['##.','..#','.#.','#..','###'],'3':['##.','..#','.#.','..#','##.'],'4':['#.#','#.#','###','..#','..#'],'7':['###','..#','.#.','.#.','.#.'],'8':['.#.','#.#','.#.','#.#','.#.']};
const SUIT={S:['..#..','.###.','#####','..#..','.###.'],H:['.#.#.','#####','#####','.###.','..#..'],D:['..#..','.###.','#####','.###.','..#..'],C:['.###.','#####','#####','..#..','.###.']};
function pat(R,x,y,rows,c){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')R(x+i,y+j,1,1,c)})}
/** Builds the ending's extra sprites once: the money sack, spinning coins, the backgrounds (store, desert, saloon, town...), the shopkeeper, receipt and PAID stamp, and the poker pieces. */
function endPix(){if(SP.sack)return;
 SP.sack=mkS(22,26,R=>{R(8,0,6,2,'#f2c94c');R(9,0,2,1,'#fff1b0');R(8,2,6,3,'#c9a46a');R(7,4,8,2,'#8a5a2b');R(8,4,1,1,'#b5871f');for(let y=6;y<26;y++){const h=Math.round(10*Math.sqrt(Math.max(0,1-Math.pow((y-17)/11,2))))+(y>20?1:0);R(11-h,y,h*2,1,'#c9a46a');R(11+h-3,y,3,1,'#b08850');R(11-h,y,2,1,'#dcc08a')}R(1,25,20,1,'#8a6a3a');pat(R,9,11,['.#.','###','#..','###','..#','###','.#.'],'#8a5a2b')});
 SP.coin=[mkS(7,7,R=>{circ(R,3,3,3,'#f2c94c','#b5871f');R(2,2,1,2,'#fff1b0')}),mkS(7,7,R=>{R(2,0,3,7,'#b5871f');R(2,1,3,5,'#f2c94c')}),mkS(7,7,R=>{R(3,0,1,7,'#b5871f')})];
 SP.cardBack=mkS(11,15,R=>{R(0,0,11,15,'#2b2b2b');R(1,1,9,13,'#fff8ec');R(2,2,7,11,'#9a1f18');for(let y=3;y<12;y+=2)for(let x=3+(y%4===1?1:0);x<8;x+=2)R(x,y,1,1,'#c0392b')});
 const mkCard=([r,s])=>mkS(11,15,R=>{const red=s==='H'||s==='D',c=red?'#c0392b':'#1a1a1a';R(0,0,11,15,'#2b2b2b');R(1,1,9,13,'#ffffff');pat(R,2,2,PXF[r],c);pat(R,3,8,SUIT[s],c)});SP.oppCards=[[['7','H'],['2','C'],['8','D'],['3','C'],['Q','S']].map(mkCard),[['K','S'],['K','H'],['K','D'],['4','C'],['4','H']].map(mkCard)];
 SP.gamblers=[{hat:'#2b2b2b',band:'#c9a46a',shirt:'#e8e0d0',vest:'#3a6a4a',pants:'#3a3330',boots:'#1a1a1a',stache:'#3a2414'},{hat:'#8a5a2b',band:'#2b1d14',shirt:'#d9c7a0',vest:'#8a2a2a',pants:'#4a3b30',boots:'#2b1d14',beard:'#7a7a7a'}].map(o=>mkS(12,18,R=>ch(R,o,'stand',0,0)));
 SP.cards=[['A','S'],['A','H'],['A','D'],['A','C'],['K','S']].map(([r,s])=>mkS(11,15,R=>{const red=s==='H'||s==='D',c=red?'#c0392b':'#1a1a1a';R(0,0,11,15,'#2b2b2b');R(1,1,9,13,'#ffffff');pat(R,2,2,PXF[r],c);pat(R,3,8,SUIT[s],c)}));
 SP.chips=['#c0392b','#3f72c0','#f2c94c'].map(c=>mkS(7,4,R=>{R(1,0,5,4,c);R(0,1,7,2,c);R(1,1,1,1,'#fff');R(5,2,1,1,'#fff');R(3,0,1,1,'#fff');R(0,3,1,0,c);R(1,3,5,1,'rgba(0,0,0,0.25)')}));
 SP.hat=mkS(12,4,R=>{R(4,0,4,2,'#8a5a2b');R(4,1,4,1,'#3a2414');R(0,2,12,1,'#6e4420');R(1,3,10,1,'#5a3a1c')});
 SP.signB=mkS(54,14,R=>{planks(R,0,0,54,14,'#a8743f','#8a5a2b',4);R(0,0,54,1,'#6e4420');R(0,13,54,1,'#6e4420');R(0,0,1,14,'#6e4420');R(53,0,1,14,'#6e4420');[[2,2],[51,2],[2,11],[51,11]].forEach(([x,y])=>R(x,y,1,1,'#3a2414'))});
 SP.post=mkS(3,40,R=>{R(0,0,3,40,'#6e4420');R(0,0,1,40,'#8a5a2b');for(let y=4;y<40;y+=7)R(1,y,1,2,'#5a3a1c')});
 SP.board=mkS(38,8,R=>{R(0,0,38,8,'#efe2c0');R(0,0,38,1,'#c9b48a');R(0,7,38,1,'#a8946a');R(0,0,1,8,'#c9b48a');R(37,0,1,8,'#a8946a');R(2,2,1,1,'#5a3a1c');R(35,2,1,1,'#5a3a1c')});
 SP.stamp=mkS(26,10,R=>{R(1,0,24,10,'#c0261c');R(0,1,26,8,'#c0261c');R(2,1,22,1,'#e0574a');R(2,8,22,1,'#8a1a12');R(1,1,1,8,'#e0574a');for(let x=3;x<24;x+=5)R(x,0,2,1,'rgba(255,255,255,0.25)')});
 SP.receipt=mkS(36,46,R=>{R(0,0,36,44,'#f4ead0');R(0,0,36,1,'#d9c9a0');R(0,0,1,44,'#d9c9a0');R(35,0,1,44,'#c9b48a');for(let x=0;x<36;x+=4){R(x,44,2,1,'#f4ead0');R(x+2,44,2,2,'#f4ead0')}for(let y=12;y<36;y+=6)R(3,y,30,1,'#e2d4b0');R(3,37,30,1,'#8a6a3a')});
 SP.shopkeep=mkS(12,18,R=>ch(R,CIVS[1],'stand',0,0));
 const bgs={};bgs.store=mkS(96,54,R=>{planks(R,0,0,96,40,'#8a5a2b','#7a4b22',4);for(let x=0;x<96;x+=12)R(x,0,1,40,'#6e4420');R(0,40,96,14,'#5a3a1c');R(6,10,30,2,'#6e4420');R(60,10,30,2,'#6e4420');[[7,6,'#c0392b'],[12,5,'#3f72c0'],[17,6,'#e0b33a'],[23,5,'#3a8a3a'],[29,6,'#c9a46a'],[62,6,'#8a5a2b'],[68,5,'#c0392b'],[74,6,'#efe2c0'],[80,5,'#3f72c0'],[86,6,'#e0b33a']].forEach(([x,h,c])=>R(x,10-h+1,4,h-1,c));R(40,4,16,16,'#3a2414');R(41,5,14,14,'#f4d9a6');R(41,14,14,5,'#d9b77e');R(47,5,1,14,'#3a2414');R(41,11,14,1,'#3a2414')});
 bgs.counter=mkS(96,12,R=>{planks(R,0,2,96,10,'#a8743f','#8a5a2b',3);R(0,0,96,2,'#6e4420');R(0,2,96,1,'#c49a5e')});
 bgs.sunset=mkS(96,54,R=>{const b=['#f8d690','#f6b26b','#f29a5b','#e0704a','#c0504a','#8a3a5a'];for(let y=0;y<40;y++){const i=Math.min(5,Math.floor(y/7)),j=Math.min(5,i+1),dith=(y%7)>=5;for(let x=0;x<96;x++)R(x,y,1,1,dith&&((x+y)%2===0)?b[j]:b[i])}circ(R,52,40,15,'#fff1b0','#ffd27a');circ(R,52,40,11,'#fff8d8','#fff1b0');R(0,40,96,14,'#4a2430');R(0,40,96,1,'#6a3040');for(let x=0;x<96;x+=9)R(x+((x*7)%5),38+((x*3)%3),5,2,'#4a2430')});
 bgs.desert=mkS(96,54,R=>{for(let y=0;y<34;y++)R(0,y,96,1,y<12?'#f0d8a8':y<24?'#ecca90':'#e8c088');R(0,22,20,12,'#c0703a');R(4,19,12,3,'#c0703a');R(34,24,26,10,'#b8603a');R(40,21,12,3,'#b8603a');R(70,25,26,9,'#c0703a');R(0,33,96,21,'#d9b77e');for(let y=36;y<54;y+=4)for(let x=(y*5)%9;x<96;x+=13)R(x,y,4,1,'#c49a5e')});
 SP.endBg=bgs}
/** (Empty: the sun is drawn as part of the backgrounds now.) */
function pixSun(g){}
/** Draws a horse or donkey (with its rider) bobbing as it walks; sil = a dark silhouette version for the sunset. */
function drawMount__core(g,kind,x,fy,t,sc,sil){const bob=-Math.abs(Math.sin(t*9))*(kind==='donkey'?5:7),tilt=Math.sin(t*9)*0.05;g.save();g.translate(x,fy+bob);g.rotate(tilt);
 if(kind==='donkey'){const d=sc;g.drawImage(sil?blackOf(SP.donkey):SP.donkey,-8*d,-12*d,16*d,12*d);const rs=d*0.72,sy=-8*d;riderUpper(g,sil?blackOf(SP.playerNoHat):SP.playerNoHat,-4,sy+2,rs);return{headTop:fy+bob+sy+2-13*rs+5*rs,hx:x-4,rs,bob}}
 const d=sc;g.drawImage(sil?blackOf(SP.p.horseSide):SP.p.horseSide,-11*d,-14*d,22*d,14*d);riderUpper(g,sil?blackOf(SP.player):SP.player,-1*d,-11*d+3*d,d);g.restore();return{bob}}
/** The store scene for the two cheaper endings: tier 0 buys a small donkey and a tiny hat ($42), tier 1 a fine horse and a proper hat ($925); "Ka-ching!", then a stamped Bill of Sale. */
function drawPurchase(g,T,t){const B=SP.endBg;g.drawImage(B.store,0,0,960,540);const big=T===1;
 const animal=big?SP.p.horseSide:SP.donkey;g.save();g.beginPath();g.rect(410,50,140,140);g.clip();if(big)g.drawImage(SP.p.horseSide,425,118,110,70);else g.drawImage(SP.donkey,440,128,80,60);g.restore();g.fillStyle='#3a2414';g.fillRect(470,50,10,140);g.fillRect(410,110,140,10);
 g.drawImage(SP.shopkeep,600,170,96,144);g.drawImage(B.counter,0,0,96,12,0,300,960,120);
 const hs=big?5:2.4;g.fillStyle='#efe2c0';g.fillRect(450,300,140,8);g.fillStyle='#c9b48a';g.fillRect(450,306,140,2);g.drawImage(SP.hat,520-6*hs,302-4*hs,12*hs,4*hs);if(t<2.2)outlined(g,big?'Proper hat':'Tiny hat',520,302-4*hs-18,14,'#f6e7c8');
 endHero(g,234,410,2.25,t,{look:-0.6});
 if(t>1.2&&t<2.4)outlined(g,'Ka-ching!',640,150,26,'#f2c94c');
 if(t>2.2){const f=ease((t-2.2)/0.6),rx=700,ry=lerp(560,120,f);g.drawImage(SP.receipt,rx,ry,216,276);txt(g,'Bill of Sale',rx+108,ry+28,20,'#3a2414');sans(g,'Dry Gulch General Store',rx+108,ry+50,11,'#7a5a3a');
  const items=big?[['1 Horse, fine','$900'],['1 Hat, proper','$25']]:[['1 Donkey, small','$40'],['1 Hat, tiny','$2']];items.forEach(([a,p],k)=>{sans(g,a,rx+22,ry+84+k*36,13,'#3a2414','left',600);sans(g,p,rx+196,ry+84+k*36,13,'#3a2414','right',700)});
  sans(g,'Total',rx+22,ry+243,14,'#3a2414','left',800);sans(g,big?'$925':'$42',rx+196,ry+243,14,'#9a1f18','right',800);if(t>3.2){g.save();g.translate(rx+150,ry+172);g.rotate(-0.25);g.drawImage(SP.stamp,-52,-20,104,40);txt(g,'PAID',0,1,20,'#fff8ec');g.restore()}}
 endCaption(g,big?'A new horse and a proper hat.':'All you could afford...')}
/** Draws the ending film: scene 0 the three jail cells, scene 1 the money sack filling with coins and your total, scene 2 your ending. */
function drawEnding__core(g){endPix();const E=ENDING,t=E.st;g.imageSmoothingEnabled=false;
 if(E.scene===0){g.fillStyle='#5a564f';g.fillRect(0,0,W,H);g.fillStyle='#6a665e';for(let y=0;y<380;y+=40)for(let x=(y/40%2)*40;x<W;x+=80)g.fillRect(x,y,76,36);g.fillStyle='#6e4420';g.fillRect(0,440,W,100);g.fillStyle='#5a3a1c';for(let x=0;x<W;x+=60)g.fillRect(x,440,2,100);
  const cells=[[80,[0,1,2]],[360,[3,4,5]],[640,[6,7,8]]],s=6.4,fy=440,bub=[];
  for(const[cx,ids]of cells){g.fillStyle='#3a3630';g.fillRect(cx,150,240,290);
   if(ids.includes(4)){const wx=cx+86,wy=166,ww=72,wh=46;g.fillStyle='#e8b45a';g.fillRect(wx,wy,ww,wh);if(t>jailT(4)-0.4){const pk=clamp((t-jailT(4)+0.4)/0.4,0,1);g.save();g.beginPath();g.rect(wx,wy,ww,wh);g.clip();const cs=3;g.drawImage(SP.p.cow,wx+ww-SP.p.cow.width*cs*pk*0.75,wy+8,SP.p.cow.width*cs,SP.p.cow.height*cs);g.restore()}g.fillStyle='#2b2b2b';for(let bx=wx;bx<=wx+ww;bx+=12)g.fillRect(bx,wy,3,wh)}
   ids.forEach((id,k)=>{const x=cx+44+k*76,on=t>jailT(id)&&t<jailT(id)+1.02;let dx=0,dy=Math.sin(t*2+id)*2,rot=0,spr=SP.bossJail[id];
    if(id===0&&on)dx=Math.sin(t*60)*3;
    if(id===1&&on){dx=6}
    
    if(id===7&&on)rot=Math.sin(t*16)*0.06;
    if(id===8)rot=on?Math.sin(t*14)*0.05:0;
    g.save();g.translate(x+dx,fy+dy);g.rotate(rot);g.drawImage(spr,-8*s,-20*s,16*s,20*s);g.restore();
    const head=fy+dy-20*s;
    if(id===3){g.save();g.translate(x+26,fy);g.rotate(0.18);g.drawImage(SP.shield,-24,-56,48,56);g.restore()}
    if(id===2){const pk=on?Math.abs(Math.sin(t*14))*6:0;g.drawImage((t*6%2<1)?SP.p.crowA:SP.p.crowB,x-8,head-4+pk,38,24)}
    if(id===5){const sw=Math.sin(t*3)*0.5;g.save();g.translate(x+30,fy-64);g.rotate(sw);g.fillStyle='#b5871f';g.fillRect(-1,0,2,14);g.beginPath();g.arc(0,18,6,0,7);g.fillStyle='#f2c94c';g.fill();g.strokeStyle='#8a6a1f';g.lineWidth=1.5;g.stroke();g.restore()}
    if(id===6){const ph=(t*3)%1;g.fillStyle='#fff';g.fillRect(x-18+ph*36,fy-64-Math.sin(ph*Math.PI)*20,8,12);g.fillStyle='#c0392b';g.fillRect(x-16+ph*36,fy-60-Math.sin(ph*Math.PI)*20,3,3)}
    if(id===8&&t>jailT(8))for(let q=0;q<3;q++){const ph=((t-jailT(8))*0.8+q*0.33)%1,sz=Math.round((4+ph*12)/4)*4;g.fillStyle=`rgba(140,140,140,${0.6*(1-ph)})`;g.fillRect(Math.round((x+8+Math.sin(ph*6)*4-sz/2)/4)*4,Math.round((head+26-ph*50)/4)*4,sz,sz)}
    if(on)bub.push([JAIL[id],x,head-34])});
   g.fillStyle='#2b2b2b';for(let bx=cx;bx<=cx+240;bx+=24)g.fillRect(bx,150,6,290);g.fillRect(cx,150,240,8);g.fillRect(cx,300,240,6)}
  for(const[tx,x,y]of bub)speech(g,tx,x,y);
  endCaption(g,"Dry Gulch's most wanted. Behind bars at last.")}
 else if(E.scene===1){g.fillStyle='#2b1d14';g.fillRect(0,0,W,H);g.fillStyle='#3a2818';for(let r=6;r>0;r--){const R2=r*60;g.globalAlpha=0.1;g.fillStyle='#f2c94c';for(let y=300-R2;y<300+R2;y+=12){const hw=Math.round(Math.sqrt(Math.max(0,R2*R2-(y-300)*(y-300)))/12)*12;g.fillRect(480-hw,y,hw*2,12)}}g.globalAlpha=1;
  const prog=ease(t/4.6),fill=Math.min(1,E.sum/160000)*prog,sc=Math.round((7+7*fill))*1.0,cx=480,cy=470;
  for(const c of E.coins){const fr=Math.floor((c.y/30+c.r))%4,spr=SP.coin[[0,1,2,1][fr]];g.drawImage(spr,Math.round((c.x-12)/4)*4,Math.round((c.y-12)/4)*4,24,24)}
  g.drawImage(SP.sack,cx-11*sc,cy-26*sc,22*sc,26*sc);
  outlined(g,'$'+fmt(E.sum*prog),480,110,54,'#f2c94c');endCaption(g,'Your reward for cleaning up Dry Gulch',50)}
 else if(E.scene===2)drawEndTier(g,E.tier,t);
 else{g.fillStyle='#2b1d14';g.fillRect(0,0,W,H);outlined(g,'The End',480,170,80,'#f6e7c8');txt(g,TIERNAME[E.tier],480,250,26,'#f2c94c');rye(g,`Your best scores add up to ${fmt(E.sum)} points`,480,292,16,'#f6e7c8');
  if(E.unlocked){rr(g,250,320,460,56,16);g.fillStyle='#9a1f18';g.fill();txt(g,'Jailbreak! unlocked',480,340,22,'#fff8ec');rye(g,'The outlaws escaped. Find it on the main menu.',480,362,13,'#fff8ec')}
  button(g,380,410,200,48,'Continue',()=>creditsStart(),{fill:'#f2c94c'})}
 if(E.scene<3)button(g,850,488,96,36,'Skip',()=>{E.scene=3;E.st=0},{size:15})}
/** The tornado in the Penny-Pincher ending: 22 swirling layers of dust, wider at the top. */
function drawTornado(g,x,fy,t){const P=6,cols=['#8c8378','#a39a8e','#6e665d','#b5ab9c'];for(let k=0;k<22;k++){const yy=fy-k*17,w=18+k*k*0.55+k*4,ox=Math.sin(t*5+k*0.45)*14*(k/22)+Math.sin(t*1.3)*10;g.globalAlpha=0.9;g.fillStyle=cols[(k+Math.floor(t*12))%4];g.fillRect(Math.round((x+ox-w/2)/P)*P,Math.round(yy/P)*P,Math.round(w/P)*P,18);g.fillStyle='rgba(60,54,48,0.35)';g.fillRect(Math.round((x+ox-w/2+((t*160+k*23)%w))/P)*P,Math.round(yy/P)*P,P*3,P)}g.globalAlpha=1;
 for(let k=0;k<16;k++){const a=t*7+k*0.8,h=(k*37)%330,rad=(14+h*0.45),dx=Math.cos(a)*rad,dz=Math.sin(a);g.fillStyle=k%3?'#7a5a3a':'#5a4a3a';g.fillRect(Math.round((x+dx)/P)*P,Math.round((fy-10-h)/P)*P,P*(dz>0?2:1),P)}
 g.fillStyle='rgba(210,170,110,0.5)';for(let k=0;k<8;k++){const a=t*6+k*0.8;g.fillRect(Math.round((x+Math.cos(a)*(40+k*6))/P)*P,Math.round((fy-4+Math.sin(a)*6)/P)*P,P*3,P*2)}}
/** Draws each tier's ending scene (the donkey and the tornado, the sunset ride, the saloon party, the poker game). */
function drawEndTier(g,T,t){const s=4.5,B=SP.endBg;
 if(T===0){if(t<5){drawPurchase(g,0,t);return}const u=t-5;g.drawImage(B.desert,0,0,960,540);
  const fy=460,d=6,TX=u<5.5?1200:u<7?lerp(1200,516,ease((u-5.5)/1.5)):u<10?516+Math.sin((u-7)*2)*20:516+(u-10)*95+Math.sin(u*2)*40;let x=180+Math.min(u,7)*48,my=fy,rot=0,gone=false;
  if(u>=7&&u<10){const a=(u-7)*Math.PI*2,lift=Math.min(1,(u-7)/0.6);x=TX+Math.sin(a)*80*lift;my=fy-lift*60-(u-7)*35;rot=a}else if(u>=10){const f=u-10;x=TX-f*900;my=fy-165-f*520+f*f*120;rot=(u-7)*Math.PI*2+f*6;gone=f>1.4}
  let r={headTop:my-20*d,hx:x};if(!gone){g.save();g.translate(x,my-40);g.rotate(rot);g.translate(-x,-(my-40));r=drawMount(g,'donkey',x,my,u,d,false);g.restore();g.restore()}if(u>5.3&&TX<1150)drawTornado(g,TX,fy+10,u);if(u>=7&&u<10&&(u-7)%1<0.55)speech(g,'Whoa!',clamp(x,80,880),my-150);
  const hs=1.4,hy=r.headTop;if(u<4.5)g.drawImage(SP.hat,r.hx-6*hs,hy-3*hs,12*hs,4*hs);else{const f=u-4.5;g.save();g.translate(r.hx-f*260,hy-f*150+f*f*20);g.rotate(f*9);g.drawImage(SP.hat,-6*hs*1.6,-2*hs*1.6,12*hs*1.6,4*hs*1.6);g.restore();if(f<2.2){rr(g,x+12,fy-200,96,30,15);g.fillStyle='#fff';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();rye(g,'My hat!',x+60,fy-185,15,'#9a1f18','center',800)}}
  const a=clamp(0.15+u*0.05,0,0.55);g.globalAlpha=a;g.fillStyle='#d2aa6e';for(let y=0;y<H;y+=12)for(let xx=((y*7)%24);xx<W;xx+=24)g.fillRect(xx,y,12,12);g.globalAlpha=1;
  g.fillStyle='#f0d7aa';for(let k=0;k<70;k++){const y=(k*53)%H,xx=W-((u*900+k*137)%(W+200));g.fillRect(Math.round(xx/6)*6,Math.round(y/6)*6,24,6)}endCaption(g,'You bought a tiny donkey and a tiny hat.')}
 else if(T===1){if(t<5){drawPurchase(g,1,t);return}const u=t-5;g.drawImage(B.sunset,0,0,960,540);
  const RU=6.6,GO=7.4,fy=402,sc=Math.max(3.4,5.4-Math.min(u,5.5)*0.22),x=u<5.5?150+u*60:u<GO?480:480+(u-GO)*(500+(u-GO)*400);
  for(let k=0;k<18;k++){const ts=GO+k*0.12;if(u<ts)continue;const age=u-ts;if(age>1.3)continue;const sx=480+(ts-GO)*(500+(ts-GO)*400)-10*sc,r=Math.round((8+age*34)/6)*6;g.globalAlpha=0.55*(1-age/1.3);g.fillStyle='#b5754a';g.fillRect(Math.round((sx-age*40-r/2)/6)*6,Math.round((fy-r*0.6-age*12)/6)*6,r,Math.round(r*0.6/6)*6+6);g.globalAlpha=1}
  if(u>=5.5&&u<GO){const f=u<RU?0:clamp((u-RU)/(GO-RU),0,1),ang=-0.55*Math.sin(f*Math.PI);g.save();g.translate(x-8*sc,fy);g.rotate(ang);g.translate(-(x-8*sc),-fy);drawMount(g,'horse',x,fy,0,sc,true);g.restore();g.restore()}
  else{drawMount(g,'horse',x,fy,u<5.5?u:u*2.4,sc,true);g.restore()}
  if(u>4.6&&u<6.5){rr(g,x-130,fy-210,170,30,15);g.fillStyle='#fff';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();rye(g,'See ya, pardner.',x-45,fy-195,15,'#4a2c14','center',800)}endCaption(g,'A new horse, a new hat, and the open range.')}
 else if(T===2){g.drawImage(BACKDROP2(),0,0,960,300);g.fillStyle='#d9b77e';g.fillRect(0,300,W,240);const bx=224,by=-10;g.drawImage(SP.bld.saloon,bx,by,512,448);drawSign(g,BLD.saloon,bx,by,8);
  if(t>1.5){const f=clamp((t-1.5)/0.25,0,1),sc=2.2-1.2*f;g.save();g.translate(480,130);g.rotate(-0.15);g.scale(sc,sc);g.globalAlpha=f;g.drawImage(SP.stamp,-130,-50,260,100);txt(g,'SOLD!',0,3,44,'#fff8ec');g.restore()}
  for(let k=0;k<6;k++){const x=120+k*150+(k>2?60:0),j=Math.abs(Math.sin(t*5+k))*30*(t>3?1:0.2),s2=4.6;if(Math.abs(x-480)<60)continue;g.drawImage(SP.civ[k%3],x-6*s2,500-18*s2-j,12*s2,18*s2)}
  endHero(g,480,520,1.3,t,{cheer:t>3?t-3:0});if(t>3){rr(g,500,330,190,30,15);g.fillStyle='#fff';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();rye(g,'Drinks all around!',595,345,15,'#4a2c14','center',800)}endCaption(g,'You bought the saloon!',30)}
 else{if(t<7){g.fillStyle='#2b1d14';g.fillRect(0,0,W,H);g.fillStyle='#4a2c14';for(let y=0;y<H;y+=24)g.fillRect(0,y,W,2);
   g.fillStyle='#6e4420';g.fillRect(84,150,792,330);g.fillStyle='#2f6a3a';g.fillRect(108,168,744,294);g.fillStyle='#3a7a46';for(let y=168;y<462;y+=12)for(let x=108+((y/12)%2)*12;x<852;x+=24)g.fillRect(x,y,12,12);g.fillStyle='#8a5a2b';g.fillRect(84,150,792,12);g.fillRect(84,468,792,12);
   g.drawImage(SP.shopkeep,456,40,48,72);
   [[170,0],[730,1]].forEach(([ox,q])=>{const sl=t>5.4?Math.min(1,(t-5.4)/0.4):0;g.save();g.translate(ox,112+sl*8);g.rotate((q?1:-1)*sl*0.12);g.drawImage(SP.gamblers[q],-30,-90,60,90);g.restore();
    for(let k=0;k<3;k++)g.drawImage(SP.chips[(k+q)%3],ox-80+q*130,200-k*6,28,16);
    SP.oppCards[q].forEach((spr,k)=>{const x=ox-84+k*42,y=262,f=clamp((t-2.5-k*0.5)/0.25,0,1),sx=Math.max(0.05,Math.abs(Math.cos((1-f)*Math.PI/2)));g.save();g.translate(x,y);g.scale(sx,1);g.drawImage(f>0.5?spr:SP.cardBack,-20,-28,40,56);g.restore()})});
   const cf=clamp((t-1.2)/0.5,0,1),won=t>5.3?clamp((t-5.3)/0.6,0,1):0;for(let k=0;k<12;k++){const px=440+(k%4)*16,py=lerp(lerp(470,300,cf),470,won)-Math.floor(k/4)*10;g.drawImage(SP.chips[k%3],px-14,py,28,16)}
   if(t>0.4&&t<2.4)outlined(g,'ALL IN!',480,230,44,'#f2c94c');if(t>2.6&&t<4.9)outlined(g,"Read 'em and weep!",480,230,40,'#f2c94c');
   SP.cards.forEach((spr,k)=>{const x=280+k*100,y=360,f=clamp((t-2.5-k*0.5)/0.25,0,1),sx=Math.max(0.05,Math.abs(Math.cos((1-f)*Math.PI/2)));g.save();g.translate(x,y);g.scale(sx,1);g.drawImage(f>0.5?spr:SP.cardBack,-33,-45,66,90);g.restore()});
   if(t>5)outlined(g,'Four aces and the King of Spades!',480,140,30,'#f2c94c');endCaption(g,'You bet it all...')}
  else{const u=t-7;g.drawImage(BACKDROP2(),0,0,960,320);g.fillStyle='#d9b77e';g.fillRect(0,320,W,220);
   [['tower',40,1.7],['church',150,1.6],['saloon',290,1.8],['bank',420,1.8],['store',550,1.8],['jail',680,1.8],['barn',810,1.7]].forEach(([k,x,sc])=>{const bd=BLD[k];g.drawImage(SP.bld[k],x,326-bd.h*sc,bd.w*sc,bd.h*sc)});g.fillStyle='rgba(240,214,170,0.35)';g.fillRect(0,180,W,146);g.fillStyle='#c49a5e';g.fillRect(0,322,W,4);
   g.drawImage(SP.post,250,150,24,330);g.drawImage(SP.post,688,150,24,330);g.drawImage(SP.signB,210,160,540,140);
   g.font=`72px ${RYE}`;g.textAlign='left';g.textBaseline='middle';const w1=g.measureText('Dry ').width,wf=g.measureText('Dry Gulch').width,x0=480-wf/2;g.fillStyle='#3a2414';g.fillText('Dry Gulch',x0,232);
   if(u>1.2){const f=clamp((u-1.2)/0.8,0,1),pw=Math.round((w1+12)*f/10)*10;g.fillStyle='#c0392b';for(let yy=190;yy<276;yy+=10)g.fillRect(x0-10,yy,Math.max(0,pw-((yy/10)%2)*10),10);g.fillStyle='#e0574a';for(let yy=196;yy<276;yy+=20)g.fillRect(x0-4,yy,Math.max(0,pw-30),4)}
   if(u>2.2){g.fillStyle='#fff8ec';g.font=`72px ${RYE}`;g.textAlign='right';g.fillText('My',x0+w1-6,232)}
   if(u>3.0){const f=ease((u-3.0)/0.5),sy=lerp(-80,330,f);g.fillStyle='#5a3a1c';g.fillRect(328,Math.min(300,sy),6,Math.max(0,sy-300+4));g.fillRect(626,Math.min(300,sy),6,Math.max(0,sy-300+4));g.drawImage(SP.board,290,sy,380,80);txt(g,'No Outlaws Allowed',480,sy+40,30,'#9a1f18')}
   endHero(g,820,530,1.85,u,{laugh:u>9.3?u-9.3:0,lean:-1})
   if(u>4.6){const laugh=u>9.3;rr(g,150,418,560,54,16);g.fillStyle='#fff';g.fill();g.lineWidth=2.5;g.strokeStyle='#7a4b22';g.stroke();g.beginPath();g.moveTo(690,440);g.lineTo(760,446);g.lineTo(690,456);g.closePath();g.fillStyle='#fff';g.fill();if(laugh)txt(g,'Ha ha ha ha!',430,446,26,'#4a2c14');else{rye(g,'Fastest gun in the West is now the richest',430,436,15,'#4a2c14','center',800);rye(g,'bounty hunter under the sun!',430,456,15,'#4a2c14','center',800)}}
   endCaption(g,'...won, and bought the whole town.',40)}}}

/* Jailbreak! */
/**
 * JAILBREAK! MODE — all nine bosses escaped; fight them one after another with no outlaws in between.
 * Health (12) and bullets carry over from fight to fight; between fights you spend your bounty in the shop.
 * startRush starts a run at the first boss.
 */
function startRush(){endSprites();RUN={deadeye:1,total:0,startStage:0,stats:[]};RUSH={i:0,hp:12,L:null,R:null,wallet:0,earned:0,beaten:0,price:{health:500,deadeye:500}};rushBoss()}
/** Starts the next boss fight: loads the boss's stage, skips its outlaws, and carries over health and bullets. */
function rushBoss(){const i=RUSH.i;startStage(i,false,true);musicStop(0.3);MODE='play';G.rush=true;G.hp=RUSH.hp;if(RUSH.L){G.L.mag=RUSH.L.slice();G.R.mag=RUSH.R.slice()}G.kills=G.total;G.spawned=G.total;G.captors=0;G.pickCD=9999;G.coverTarget=0;G.coverT=0;if(G.chase){G.chase.camProg=1;G.chase.gap=0.3}hint(`Jailbreak! Outlaw ${i+1} of 9`)}
/** After a boss is beaten: banks the bounty (score + 10 per second left), carries health and bullets over, then opens the shop — or wins after the ninth. */
function rushNext(){const bonus=Math.max(0,G.score)+Math.floor(G.time)*10;RUSH.wallet+=bonus;RUSH.earned+=bonus;RUSH.beaten++;RUSH.hp=G.hp;RUSH.L=G.L.jam?[]:G.L.mag.slice();RUSH.R=G.R.jam?[]:G.R.mag.slice();RUSH.last=bonus;if(RUSH.i>=8)rushEnd(true,'You stopped the Jailbreak!');else{MODE='shop';SHOP={t:0}}}
/** Ends the run (won or lost): saves your best (most bosses, then most money; not with tuned settings) and shows the results. */
function rushEnd(won,reason){musicStop(2);const r={won,reason,beaten:RUSH.beaten,earned:RUSH.earned,best:false,t:0,i:G?G.i:0,dmg:G&&G.dmg,laughAt:won?0:0.8};const b=SAVE.rushBest;if(!tuned()&&(!b||r.beaten>b.beaten||(r.beaten===b.beaten&&r.earned>b.earned))){SAVE.rushBest={beaten:r.beaten,earned:r.earned};r.best=true;persist()}RUSHRES=r;MODE='rushResult'}
/** The 5 Cent Shop between Jailbreak! fights: your bounty and things to buy (health, dead-eye). */
function drawShop(g){g.fillStyle='#3a2414';g.fillRect(0,0,W,H);g.drawImage(SP.bld.store,240,-40,480,420);drawSign(g,Object.assign({},BLD.store,{sign:[8,8,48,7,'5 Cent Shop','#4a2c14']}),240,-40,7.5);g.fillStyle='rgba(30,18,10,0.55)';g.fillRect(0,0,W,H);
 rr(g,170,60,620,440,24);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,'The 5 Cent Shop',480,100,36,'#4a2c14');sans(g,`Last bounty: +${fmt(RUSH.last||0)}   ·   Outlaws caught: ${RUSH.beaten} of 9`,480,134,14,'#7a5a3a');
 txt(g,`Your bounty: ${money(RUSH.wallet)}`,480,170,24,'#9a1f18');
 const items=[['health','Health','+2 hearts',RUSH.hp>=12,`You have ${RUSH.hp} / 12`],['deadeye','Dead-eye','+1 bar',RUN.deadeye>=5,`You have ×${Math.ceil(RUN.deadeye-1e-6)}`]].filter(i=>i[0]!=='deadeye'||deadEyeOn());
 items.forEach(([k,n,d,maxed,have],j)=>{const x=(items.length>1?210:350)+j*280;rr(g,x,196,260,190,18);g.fillStyle='#f6e7c8';g.fill();const spr=SP.p[k];g.drawImage(spr,x+130-spr.width*4,212,spr.width*8,spr.height*8);txt(g,n,x+130,286,22,'#4a2c14');sans(g,`${d} · ${have}`,x+130,310,13,'#7a5a3a');
  const price=RUSH.price[k],can=!maxed&&RUSH.wallet>=price;button(g,x+30,326,200,46,maxed?'Maxed out':`Buy · ${fmt(price)}`,()=>{RUSH.wallet-=price;RUSH.price[k]+=250;if(k==='health')RUSH.hp=Math.min(12,RUSH.hp+2);else RUN.deadeye=Math.min(DE_MAX,RUN.deadeye+1);SFX.coin()},{disabled:!can,fill:'#f2c94c',size:17})});
 sans(g,'Prices go up by 250 every time you buy.',480,404,13,'#7a5a3a');
 button(g,330,424,300,52,`Next: ${BOSSDEF[RUSH.i+1].name}`,()=>{RUSH.i++;rushBoss()},{size:18,fill:'#f2c94c'})}
/** The Jailbreak! results: bosses caught, money earned, "new best", and if you lost, what hurt you most. */
function drawRushRes(g){const r=RUSHRES,info=r.won?null:failInfo(r.reason,r.dmg,r.i),ph=info?(info.others?476:458):360,py=Math.round((H-ph)/2),o=py-90;g.fillStyle='#2b1d14';g.fillRect(0,0,W,H);rr(g,230,py,500,ph,26);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,'Jailbreak!',480,130+o,30,'#9a1f18');txt(g,r.reason,480,176+o,r.reason.length>24?22:26,'#4a2c14');
 sans(g,'Outlaws caught',360,226+o,15,'#7a5a3a');txt(g,`${r.beaten} / 9`,360,256+o,30,'#4a2c14');sans(g,'Bounty earned',600,226+o,15,'#7a5a3a');txt(g,money(r.earned),600,256+o,30,'#4a2c14');
 if(r.best)txt(g,'New Jailbreak! record!',480,306+o,18,'#e08a2b');else if(SAVE.rushBest)sans(g,`Record: ${SAVE.rushBest.beaten} / 9 · ${money(SAVE.rushBest.earned)}`,480,306+o,14,'#7a5a3a');
 if(!r.won){let y=330+o;if(info)y=drawHintBox(g,info,y);sans(g,'Having a tough time? Free lessons at the Shooting Range.',480,y+6,13,'#9a1f18','center',700);const by=y+30;button(g,246,by,150,48,'Try again',startRush,{fill:'#f2c94c',size:16});button(g,405,by,150,48,'Shooting Range',()=>{RUSH=null;startRange()},{fill:'#9fd0e8',size:14});button(g,564,by,150,48,'Main menu',()=>{MODE='menu';G=null;RUSH=null},{size:16});drawLaughBoss(g,r.i,r)}
 else{button(g,260,370,210,48,'Try again',startRush,{fill:'#f2c94c'});button(g,490,370,210,48,'Main menu',()=>{MODE='menu';G=null;RUSH=null})}}

/* pause menu */
/** Draws the pause menu: the controls page, or the button list for the current mode (from PAUSE_MENU). */
function drawPauseMenu__core(g){g.fillStyle='rgba(30,18,10,0.6)';g.fillRect(0,0,W,H);
 if(PAUSEVIEW==='controls'){rr(g,200,70,560,400,24);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();txt(g,'Controls',480,108,30,'#4a2c14');
  const rows=TOUCH?TOUCHROWS:[['Mouse','Aim'],['Hold A + left-click','Fire left gun'],['Hold D + left-click','Fire right gun'],['A + D + left-click','Fire both, double damage'],['A or D + right-click','Reload that gun (Casual Pilgrim: R reloads both)'],['W','Pop out of cover or duck back in / speed up the horse'],...(deadEyeOn()?[['S','Pop out with Dead-eye on / dodge on the horse'],['Hold Space','Dead-eye slow motion']]:[['S','Dodge on the horse']]),['P or Esc','Pause'],['M','Mute']];
  rows.forEach((r,k)=>{sans(g,r[0],240,146+k*26,14,'#4a2c14','left',700);sans(g,r[1],480,146+k*26,14,'#7a5a3a','left')});button(g,380,412,200,44,'Back',()=>{PAUSEVIEW='main'},{fill:'#f2c94c'});return}
 const items=(PAUSE_MENU[MODE]||campaignPauseItems)();drawPausePanel(g,items)}
/** Pause menus by mode: PAUSE_MENU.myMode = () => [[label, callback], ...]. Modes not listed use the campaign's list. */
const PAUSE_MENU={};
/** Fullscreen, How to shoot, Settings and Sound: in every pause menu. */
function pauseCommonItems(){const a=[];if(FSOK)a.push([fsLabel(),fsToggle]);a.push(['How to shoot',()=>openControls('pause')],['Settings',()=>openSettings()],[muted?'Sound: Off':'Sound: On',()=>{muted=!muted}]);return a}
/** The campaign's pause buttons: Resume, Restart (stage or range), the common ones, then Quit (to the map, to the Daily, or to the menu). Risky ones ask "are you sure?" first. */
function campaignPauseItems(){const rush=G&&G.rush,rng=G&&G.range,items=[['Resume',()=>{PAUSED=false}]];
 if(G&&G.daily){}
 else if(rng)items.push(['Restart range',pconf('Restart the range?','Your score in this round is lost.',()=>{PAUSED=false;startRange()})]);
 else if(!rush){items.push(['Restart stage',pconf('Restart this stage?','Everything you\'ve done in it so far is lost.',()=>{PAUSED=false;startStage(G.i,false,true)})])}
 items.push(...pauseCommonItems());
 if(G&&G.daily){const gu=G.daily.scored&&!G.daily.done,cb=()=>{PAUSED=false;musicStop(0.5);dailyAbandon();openDaily()};items.push([gu?'Give up (uses your run)':'Back to Daily',gu?pconf('Give up today\'s run?','You only get one run a day.',cb):cb])}
 else if(!rush&&!rng)items.push(['Quit to map',pconf('Quit to the map?','This stage\'s progress is lost.',()=>{PAUSED=false;musicStop(0.5);startStage(G.i,false)})]);
 items.push([rush?'Quit Jailbreak!':'Quit to main menu',pconf(rush?'Quit Jailbreak!?':'Quit to the main menu?',rush?'This Jailbreak! run ends here.':'This stage\'s progress is lost.',()=>{PAUSED=false;musicStop(0.5);if(G&&G.daily){dailyAbandon();openDaily()}MODE='menu';G=null;RUSH=null})]);return items}
/** Draws the pause panel with one button per item (the first, Resume, in gold); buttons get closer together when there are more than 7. */
function drawPausePanel(g,items){
 const sp=items.length>7?46:52,h=100+items.length*sp,y0=Math.max(4,(H-h)/2);rr(g,330,y0,300,h,24);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();txt(g,'Paused',480,y0+44,36,'#4a2c14');
 items.forEach(([l,cb],k)=>button(g,360,y0+72+k*sp,240,sp-8,l,cb,{fill:k===0?'#f2c94c':'#fff8ec',size:17}))}


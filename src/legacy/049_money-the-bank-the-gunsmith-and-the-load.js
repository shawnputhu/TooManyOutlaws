/* ---------- money: the bank, the Gunsmith and the loadout screen ---------- */
/** THE BANK — money you keep between stages, spent at the Gunsmith. bank() = how much you have; bankAdd adds (or takes, if negative) and saves. */
function bank(){return Math.max(0,Math.round(SAVE.bank||0))}
function bankAdd(n){n=Math.round(n||0);if(!n)return;SAVE.bank=bank()+n;persist()}
/** The bank pill: a coin, "Bank" and your money. */
function drawBank(g,x,y,w){w=w||186;rr(g,x,y,w,40,20);g.fillStyle='rgba(255,248,236,0.95)';g.fill();g.lineWidth=2.5;g.strokeStyle='#7a4b22';g.stroke();
 g.beginPath();g.arc(x+22,y+20,12,0,7);g.fillStyle='#f2c94c';g.fill();g.lineWidth=2;g.strokeStyle='#b5871f';g.stroke();sans(g,'$',x+22,y+21,14,'#7a4b22','center',900);
 sans(g,'Bank',x+42,y+13,11,'#7a5a3a','left',800);txt(g,money(bank()),x+42,y+29,17,'#4a2c14','left')}
// stage cleared: the stage's earnings go into the bank (scored daily runs too; practice runs don't)
PIPES.completeStage.around('049_money-the-bank-the-gunsmith-and-the-load#40',4940,function(_cs){_cs.apply(this,arguments);const r=RESULT;if(!r||r.banked||G&&G.range)return;let n=r.total||0;if(r.daily)n=r.daily.practice?0:(r.daily.final||n);r.banked=n;bankAdd(n)});
// Stage lost: you keep a share of what you'd earned (a tunable %; not in practice Dailies).
PIPES.failStage.around('049_money-the-bank-the-gunsmith-and-the-load#41',4941,function(_fs,reason){const was=MODE;_fs(reason);if(was==='play'&&MODE==='fail'&&FAIL&&G&&!G.range){const keep=Math.round(Math.max(0,G.score)*tune('bankKeep')/100);if(keep&&!(G.daily&&FAIL.daily&&FAIL.daily.practice)){FAIL.kept=keep;bankAdd(keep)}}});
// the difficulty and bank badges sit in their own row along the top of the card, inside it (Dec 15)
PIPES.drawResult.around('049_money-the-bank-the-gunsmith-and-the-load#42',4942,function(_dr,g){_dr(g);const r=RESULT;if(!r||r._top==null)return;const y=r._top+10;
 if(r.casual){rr(g,248,y,140,24,12);g.fillStyle='#3f7a3a';g.fill();sans(g,'Casual Pilgrim',318,y+12,11,'#fff8ec','center',800)}
 if(r.banked!=null){const a=r.banked?'Banked +'+money(r.banked):'Practice: nothing banked',b='Bank '+money(bank());g.save();g.font='800 12px system-ui,-apple-system,Segoe UI,sans-serif';const w=Math.min(318,g.measureText(a).width+g.measureText(b).width+48);g.restore();
  const x=712-w;rr(g,x,y,w,24,12);g.fillStyle='#2b1d14';g.fill();sans(g,a,x+14,y+12,12,'#f2c94c','left',800);sans(g,b,x+w-14,y+12,12,'#fff8ec','right',800)}});

/* ---- the Gunsmith ---- */
let GS=null;
/** GS = the Gunsmith screen while open. openGunsmith opens it; gunsmithSub = the line under its button ("2 of 3 weapons owned"). */
function openGunsmith(){SFX.click();GS={t:0,msg:null,from:MODE};MODE='gunsmith'}
function gunsmithSub(){const n=WLONG.filter(k=>SAVE.weapons&&SAVE.weapons[k]).length;return n?`${n} of ${WLONG.length} weapons owned`:`Weapons from ${money(tune('wPrice'))}`}
/** A weapon's picture for the shop and loadout (long guns from WART; revolverIcon draws the six-shooter). */
function wIcon(g,k,cx,cy,S){g.save();g.translate(cx,cy);g.imageSmoothingEnabled=false;try{if(k==='shotgun')WART.wpShotgun(g,S,{ph:'idle',f:0});else if(k==='rifle')WART.wpRifle(g,S*0.85,{ph:'idle',f:0});else if(k==='bow'){g.rotate(-0.3);WART.wpBow(g,S*0.7,{ph:'idle',f:0})}else if(k==='six'){for(const[dx,fl]of[[-34,1],[34,-1]]){g.save();g.translate(dx,0);g.scale(fl,1);revolverIcon(g,S*0.9);g.restore()}}else{g.globalAlpha=0.35;txt(g,'?',0,8,40,'#4a2c14')}}catch(e){}g.restore()}
function revolverIcon(g,S){const P=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*S,y*S,w*S,h*S)};P(-8,-2,12,2,'#5a5f66');P(-8,-2,12,1,'#8a9098');P(2,-3,5,5,'#6b727c');P(3,-2,3,3,'#3a3f46');P(5,0,3,6,'#6e4420');P(5,0,1,6,'#8a5a2b');P(3,2,2,2,'#2b1d14')}
/** Each weapon's three facts shown in the shop: damage, ammo, reload. */
const WSTATS={six:['Damage 1 per bullet (2 with both)','6 + 6 shots','Reload one bullet at a time'],shotgun:['Damage 2 to every outlaw in the circle','2 shells','Shells come back one at a time'],rifle:['Damage 3','5 rounds, bolt after each shot','Rounds go in one by one'],bow:['Damage ×1, ×2 or ×3 by draw','Arrows from your bank','Nocks the next arrow by itself']};
/** The Gunsmith's shop: the plank wall, rack and counter, and a card for each weapon (six-shooters, shotgun, rifle, bow, daggers, Gatling) with its facts and a Buy button (every weapon costs the same tunable price). */
function drawGunsmith(g){GS.t+=1/60;// shop interior: plank wall, rack, counter
 g.fillStyle='#4a2e1c';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=48){g.fillStyle=(x/48)%2?'#53331f':'#4a2e1c';g.fillRect(x,0,48,360)}g.fillStyle='#2b1d14';for(let x=0;x<W;x+=48)g.fillRect(x,0,2,360);
 g.fillStyle='#6e4420';g.fillRect(0,120,W,10);g.fillRect(0,250,W,10);g.fillStyle='#8a5a2b';g.fillRect(0,352,W,188);g.fillStyle='#6e4420';g.fillRect(0,352,W,10);
 outlined(g,'The Gunsmith',480,48,40,'#f6e7c8');sans(g,'Buy once, keep forever. Six-shooter ammo is free; buy boxes for the rest.',480,82,14,'#f2c94c','center',700);drawBank(g,W-206,14,192);
 const list=['six','shotgun','rifle','bow','daggers','gatling'],cw=146,gap=8,x0=480-(list.length*cw+(list.length-1)*gap)/2,price=tune('wPrice');
 list.forEach((k,i)=>{const x=x0+i*(cw+gap),y=110,h=330,soon=!WDEF[k],own=!soon&&wOwned(k)&&(k==='six'||SAVE.weapons&&SAVE.weapons[k]||DBG.unlocked);
  rr(g,x,y,cw,h,14);g.fillStyle=soon?'rgba(246,236,210,0.55)':'#f6ecd2';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
  wIcon(g,k,x+cw/2,y+62,3);txt(g,soon?(k==='daggers'?'Smoke & daggers':'Gatling gun'):WDEF[k].short,x+cw/2,y+118,17,'#4a2c14');
  if(soon){sans(g,'Coming soon',x+cw/2,y+146,12,'#9a5a2a','center',800);return}
let yy=y+144;for(const s of WSTATS[k]){for(const ln of wrapLines(s,19)){sans(g,ln,x+cw/2,yy,11,'#5a3a2a','center',600);yy+=14}yy+=4}
  if(own&&typeof ammoLimited==='function'&&ammoLimited(k)){const box=ammoBox(k),ap=ammoPrice(k),A=AMMO_K[k];sans(g,'Owned ✓',x+cw/2,y+h-82,12,'#3f7a3a','center',800);sans(g,ammoOf(k)+' '+A.many+' banked',x+cw/2,y+h-66,12,'#5a3a2a','center',800);
   button(g,x+12,y+h-54,cw-24,42,A.box+' +'+box+' · '+money(ap),()=>{if(bank()<ap){GS.msg={s:`You need ${money(ap-bank())} more for a ${A.box.toLowerCase()}.`,t:0};SFX.empty();return}SAVE.bank=bank()-ap;SAVE.ammo=SAVE.ammo||{};SAVE.ammo[k]=ammoOf(k)+box;persist();GS.msg={s:`${A.box} bought: ${ammoOf(k)} ${A.many} banked.`,t:0};tone(1200,0.08,'triangle',0.15)},{size:13,fill:bank()>=ap?'#f2c94c':'#e7c9a0'})}
  else if(own){rr(g,x+16,y+h-52,cw-32,38,19);g.fillStyle='#efdcb8';g.fill();sans(g,k==='six'?'Yours':'Owned ✓',x+cw/2,y+h-33,15,'#3f7a3a','center',800)}
  else button(g,x+12,y+h-54,cw-24,42,'Buy '+money(price),()=>{if(bank()<price){GS.msg={s:`You need ${money(price-bank())} more. Clear stages to earn bounties.`,t:0};SFX.empty();return}SAVE.bank=bank()-price;SAVE.weapons=SAVE.weapons||{};SAVE.weapons[k]=true;persist();GS.msg={s:`${WDEF[k].short} bought! Pick it before your next stage.`,t:0};tone(1200,0.08,'triangle',0.15);setTimeout(()=>tone(1600,0.12,'triangle',0.15),90)},{size:15,fill:bank()>=price?'#f2c94c':'#e7c9a0'})});
 if(GS.msg){GS.msg.t+=1/60;const a=Math.min(1,3-GS.msg.t);if(a<=0)GS.msg=null;else{g.globalAlpha=a;rr(g,240,452,480,30,15);g.fillStyle='#2b1d14';g.fill();sans(g,GS.msg.s,480,467,13,'#f2c94c','center',800);g.globalAlpha=1}}
 button(g,380,490,200,42,'Back',()=>{MODE=GS&&GS.from==='loadout'?'loadout':'menu'},{size:17})}

/* ---- loadout: pick up to 2 weapons before a stage ---- */
let LO=null;
/** LO = the loadout screen while open. openLoadout lets you pick your two weapons before a stage (skipped if long guns are locked or you own none); cb runs after. */
function openLoadout(cb){if(!wUnlocked()){cb();return}const owned=['six',...WLONG.filter(wOwned)];if(owned.length<2){cb();return}LO={cb,pick:wLoadout().slice(),from:MODE==='play'&&G&&G.range?'range':null};MODE='loadout';SFX.click()}
/** Draws the loadout screen: each owned weapon as a card to pick (two at most), and Go. */
function drawLoadout(g){g.fillStyle='#3b2416';g.fillRect(0,0,W,H);g.fillStyle='#4a2e1c';for(let y=0;y<H;y+=36)g.fillRect(0,y,W,2);
 outlined(g,'Choose your weapons',480,50,36,'#f6e7c8');sans(g,'Pick up to 2. The first one is in your hands when the stage starts.',480,84,14,'#f2c94c','center',700);drawBank(g,W-206,14,192);
 const list=['six',...WLONG],cw=list.length>4?146:196,gap=list.length>4?8:12,x0=480-(list.length*cw+(list.length-1)*gap)/2;
 list.forEach((k,i)=>{const x=x0+i*(cw+gap),y=112,h=270,own=wOwned(k),idx=LO.pick.indexOf(k),on=idx>=0;
  rr(g,x,y,cw,h,16);g.fillStyle=!own?'rgba(246,236,210,0.45)':on?'#fff3c4':'#f6ecd2';g.fill();g.lineWidth=on?5:3;g.strokeStyle=on?'#f2c94c':'#7a4b22';g.stroke();
  wIcon(g,k,x+cw/2,y+64,cw<190?3:3.4);txt(g,WDEF[k].short,x+cw/2,y+124,19,'#4a2c14');let yy=y+150;for(const ln of wrapLines(WDEF[k].desc,cw<190?19:26)){sans(g,ln,x+cw/2,yy,cw<190?11:12,'#5a3a2a','center',600);yy+=cw<190?14:16}
  if(on){rr(g,x+cw/2-46,y+h-46,92,32,16);g.fillStyle='#f2c94c';g.fill();sans(g,idx===0?'1st · in hand':'2nd',x+cw/2,y+h-30,13,'#4a2c14','center',900)}
  else if(!own){sans(g,'Buy at the Gunsmith',x+cw/2,y+h-30,13,'#9a5a2a','center',800)}else sans(g,'Tap to take it',x+cw/2,y+h-30,13,'#7a5a3a','center',700);
  if(own)BTNS.push({x,y,w:cw,h,cb:()=>{const p=LO.pick;if(on){if(p.length>1)p.splice(idx,1)}else{p.push(k);if(p.length>2)p.shift()}SFX.click()}})});
 sans(g,'In a stage: the swap button, Q or the mouse wheel switches weapons',480,404,13,'#f6e7c8','center',700);
 button(g,170,440,200,52,'Back',()=>{MODE=LO&&LO.from==='range'&&G&&G.range?'play':LO&&LO.from==='title'&&G?'title':'menu';LO=null},{size:18});button(g,380,440,200,52,'Gunsmith',openGunsmith,{size:18,fill:'#c9a46a'});
 button(g,590,440,200,52,'Ride!',()=>{SAVE.loadout=LO.pick.slice();persist();const cb=LO.cb;LO=null;cb()},{size:20,fill:'#f2c94c',sub:LO.pick.map(k=>WDEF[k].short).join(' + ')})}

// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{openGunsmith,openLoadout,bank,bankAdd,completeStage,failStage,drawGunsmith,drawLoadout});

/* ---- weapon controls: shown once weapons are unlocked and you own at least one ---- */
function wControlsOn(){return wUnlocked()&&(DBG.unlocked||Object.values(SAVE.weapons||{}).some(Boolean))}
/** The long-gun controls lists, for keyboard + mouse and for touch, shown on the menu and in the pause menu. */
const WCTRL_PC=[['Click','Shotgun / rifle: fire (no A or D needed)'],['Hold click, let go','Bow: draw, then fire. ×2 freezes, ×3 pierces'],['Right-click or R','Reload the shotgun or rifle'],['Swap button · Q · wheel','Swap between your two weapons'],['S then W','Bow: draw in cover, pop out still holding, let go to fire']];
const WCTRL_MB=[['Tap','Shotgun / rifle: fire'],['Press, then lift','Bow: draw, then fire'],['Reload corner','Reload the shotgun or rifle'],['Swap button','Tap to swap weapons']];
// home screen: a weapons strip under the controls card
PIPES.drawMenu.around('049_money-the-bank-the-gunsmith-and-the-load#43',4943,function(_dm,g){_dm(g);if(!wControlsOn())return;const L=TOUCH?WCTRL_MB:WCTRL_PC;rr(g,90,476,780,TOUCH?40:56,14);g.fillStyle='rgba(43,29,20,0.88)';g.fill();sans(g,'WEAPONS',108,TOUCH?496:490,11,'#f2c94c','left',900);
 L.forEach((r,k)=>{const col=k%2,row=Math.floor(k/2),x=190+col*340,y=(TOUCH?490:487)+row*16;sans(g,r[0],x,y,11,'#f6e7c8','left',800);sans(g,r[1],x+118,y,11,'#e7d6bc','left',600)})});
// pause menu: a Weapon controls page
PIPES.drawPauseMenu.around('049_money-the-bank-the-gunsmith-and-the-load#44',4944,function(_pm,g){if(PAUSEVIEW==='wctrl'){g.fillStyle='rgba(30,18,10,0.55)';g.fillRect(0,0,W,H);rr(g,180,90,600,360,24);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();txt(g,'Weapon controls',480,128,28,'#4a2c14');
 (TOUCH?WCTRL_MB:WCTRL_PC).forEach((r,k)=>{sans(g,r[0],210,176+k*34,15,'#4a2c14','left',800);sans(g,r[1],400,176+k*34,15,'#7a5a3a','left')});sans(g,'Six-shooters work as before: hold A / D to pick the gun.',480,370,13,'#7a5a3a','center',700);
 button(g,380,392,200,44,'Back',()=>{PAUSEVIEW='main'},{fill:'#f2c94c'});return}
 _pm(g);if(PAUSEVIEW==='main'&&wControlsOn()&&MODE==='play')button(g,380,490,200,40,'Weapon controls',()=>{PAUSEVIEW='wctrl'},{size:15,fill:'#c9a46a'})});


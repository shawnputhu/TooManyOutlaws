/* ---------- New-player main menu, Journal receipt + Cecil, (approved Dec 25) ----------
   First visit: only Campaign Trail, Shooting Range, Gunsmith and Journal. Other modes stay hidden until unlocked:
   Saloon Poker after level 1, High Noon after level 2, Daily Challenge after level 3, Hotel Highscore after the Deputy,
   Jailbreak after the Campaign (Treasure Hunt stays hidden for now). A newly unlocked mode
   drops in with a reveal the next time you're on the menu, and keeps a NEW! badge until you finish a level of it.
   No control list at the bottom any more; a small Credits button sits in the corner. */
/** Menu timing: t0 = when the menu was last opened (for animations), toast = a short message at the bottom { t: text, at: when shown }. */
const MENU_NEW={t0:performance.now(),toast:null};
/**
 * Which extra modes are unlocked. SAVE.high = your best score per stage (above 0 = cleared), SAVE.won = finished the
 * campaign. Debug mode unlocks everything. poker after stage 1, noon after 2, daily after 3, hotel after 4, Jailbreak (rush) after winning.
 */
function mnUnlocked(){const S_=SAVE,dbg=DBG.unlocked,hi=S_.high||[];return{poker:dbg||(hi[0]||0)>0,noon:dbg||(hi[1]||0)>0,daily:dbg||(hi[2]||0)>0,hotel:dbg||(hi[3]||0)>0,rush:dbg||!!S_.won}}
/** Has this mode been played (so it no longer needs its NEW! badge)? Each mode records that differently in the save. */
function mnPlayed(k){const S_=SAVE;if(k==='rush')return !!(S_.rushBest&&S_.rushBest.beaten>0);if(k==='hotel')return (S_.hotelBest||0)>0;if(k==='noon'||k==='poker')return !!(S_.modeDone&&S_.modeDone[k]);if(k==='daily')return !!(S_.daily&&S_.daily.runs&&Object.keys(S_.daily.runs).length);return true}
/** Has this mode's "New mode unlocked!" reveal already been shown? */
function mnRevealed(k){return !!(SAVE.revealed&&SAVE.revealed[k])}
/** Records that a mode's reveal has been shown (and saves). */
function mnSetRevealed(k){SAVE.revealed=SAVE.revealed||{};if(!SAVE.revealed[k]){SAVE.revealed[k]=true;try{persist()}catch(e){}}}
/**
 * Draws a menu card's little picture, centred on (x, y): a horse (Campaign Trail), a target (Range), Smitty (Gunsmith),
 * a book (Journal), a sun with a clock hand (High Noon), two cards (Poker), today's date on a calendar (Daily), the
 * saloon building (Hotel), the jail (Jailbreak).
 */
function mnIcon(g,k,x,y){g.save();g.imageSmoothingEnabled=false;
 if(k==='trail'){const i=SP.p.horseSide;g.drawImage(i,x-i.width*1.5,y-i.height*1.5,i.width*3,i.height*3)}
 // the target: four rings, red and cream alternating, on a little post
 else if(k==='range'){for(let r=4,c=0;r>0;r--,c++){g.fillStyle=c%2?'#fff8ec':'#c0392b';g.beginPath();g.arc(x,y,r*3.6,0,7);g.fill()}g.fillStyle='#7a4b22';g.fillRect(x-1,y+16,3,8)}
 else if(k==='smith'){const i=GS_CAST&&GS_CAST.smitty();if(i)g.drawImage(i,x-16,y-22,32,40)}
 else if(k==='journal'){g.fillStyle='#5a2e18';g.fillRect(x-16,y-20,32,40);g.fillStyle='#7a3e1e';g.fillRect(x-14,y-18,28,36);g.fillStyle='#f6ecd2';g.fillRect(x+12,y-17,3,34);g.fillStyle='#e0b33a';g.fillRect(x-8,y-6,16,3);g.fillRect(x-6,y,12,2)}
 else if(k==='noon'){g.fillStyle='#fff1b0';g.beginPath();g.arc(x,y,14,0,7);g.fill();g.fillStyle='#f2c94c';g.beginPath();g.arc(x,y,10,0,7);g.fill();g.strokeStyle='#4a2c14';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-8);g.stroke()}
 // two playing cards, tilted apart: [offset, tilt, colour]
 else if(k==='poker'){for(const [dx,r,c] of [[-6,-0.25,'#fff8ec'],[6,0.25,'#fff8ec']]){g.save();g.translate(x+dx,y);g.rotate(r);g.fillStyle=c;g.fillRect(-9,-13,18,26);g.fillStyle='#c0392b';g.fillRect(-3,-4,6,8);g.restore()}}
 else if(k==='daily'){g.fillStyle='#fff8ec';g.fillRect(x-14,y-14,28,28);g.fillStyle='#c0392b';g.fillRect(x-14,y-14,28,8);sans(g,String(new Date().getDate()),x,y+5,13,'#3a2414','center',900)}
 else if(k==='hotel'){const b=SP.bld.saloon;g.drawImage(b,x-b.width*0.35,y-b.height*0.35,b.width*0.7,b.height*0.7)}
 else if(k==='rush'){const b=SP.bld.jail;g.drawImage(b,x-b.width*0.35,y-b.height*0.35,b.width*0.7,b.height*0.7)}
 g.restore()}
/**
 * The red "NEW!" starburst badge at (x, y), bobbing gently and tilted. The star is 24 points alternating between
 * radius 26 and 20. sc = an optional size (smaller badges when the cards are narrow).
 */
function mnBadge(g,x,y,t,sc){g.save();g.translate(x,y+Math.sin(t*5)*2);g.rotate(0.18);if(sc)g.scale(sc,sc);g.fillStyle='#c0392b';g.beginPath();for(let k=0;k<24;k++){const a=k/24*Math.PI*2,r=k%2?20:26;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.lineWidth=2;g.strokeStyle='#fff8ec';g.stroke();sans(g,'NEW!',0,1,13,'#fff8ec','center',900);g.restore()}
/**
 * One menu card: a rounded panel (lighter when the mouse is over it) with its icon on the left, the title in the
 * Western font and a smaller line underneath. Clicking it runs cb.
 * Options (o): size = title size; right = room to leave on the right (for a badge or button); glow = a soft gold glow
 * (0–1); shine = a light streak sweeping across (0–1 = how far across).
 * The title and subtitle shrink a size at a time until they fit the room available (never below 11 / 9).
 */
function mnCard(g,x,y,w,h,title,sub,fill,icon,cb,o){o=o||{};const hov=!TOUCH&&mx>=x&&mx<=x+w&&my>=y&&my<=y+h;g.save();if(o.glow){g.shadowColor=`rgba(255,230,120,${o.glow})`;g.shadowBlur=26}rr(g,x,y,w,h,18);g.fillStyle=hov?'#ffe9c2':fill;g.fill();g.shadowBlur=0;g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();g.restore();
 rr(g,x+10,y+10,h-20,h-20,12);g.fillStyle='rgba(255,248,236,0.45)';g.fill();mnIcon(g,icon,x+h/2,y+h/2);
 const room=w-h-(o.right||0)-12,tx=x+h-2;let fs=o.size||20;g.font=`${fs}px ${RYE}`;while(g.measureText(title).width>room&&fs>11){fs--;g.font=`${fs}px ${RYE}`}txt(g,title,tx,y+h/2-(sub?9:0),fs,'#3a2414','left');if(sub){let ss=12;g.font=`700 ${ss}px system-ui`;while(g.measureText(sub).width>room&&ss>9){ss--;g.font=`700 ${ss}px system-ui`}sans(g,sub,tx,y+h/2+15,ss,'#5a3a1c','left',700)}
 // the shine: a soft white band (a gradient clear → white → clear), clipped to the card's shape
 if(o.shine!=null){g.save();rr(g,x,y,w,h,18);g.clip();const sx=x-80+(w+160)*o.shine,gr=g.createLinearGradient(sx-40,0,sx+40,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(0.5,'rgba(255,255,255,0.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x,y,w,h);g.restore()}
 if(cb)BTNS.push({x,y,w,h,cb})}
/** Shows a short message at the bottom of the menu for 2.2 seconds. */
function mnToast(t){MENU_NEW.toast={t,at:performance.now()}}
/**
 * The main menu. From top to bottom:
 *  - the background picture, darkened; the title and tagline; the debug switch and your money (top left);
 *  - the big Campaign Trail card ("Start: 1 · Main Street", "Continue: …", or "All 9 stages cleared"), glowing on your
 *    first visit, with its "Ride ▸" button;
 *  - three cards: Shooting Range, Gunsmith, Journal;
 *  - "MORE WAYS TO PLAY": the unlocked extra modes (see below);
 *  - on your first visit, Smitty in a speech bubble: "New in town? Start here, partner.";
 *  - the Credits button (bottom right) and any toast message.
 * t = seconds since the menu opened (for animations); now = the current time in milliseconds.
 */
function drawNewMenu(g){const now=performance.now(),t=(now-MENU_NEW.t0)/1000;if(MENUBG)g.drawImage(MENUBG,0,0);g.fillStyle='rgba(43,29,20,0.42)';g.fillRect(0,0,W,H);
 outlined(g,'Too Many Outlaws',480,76,52,'#f6e7c8');txt(g,'A dual six-shooter showdown',480,114,17,'#f2c94c');
 if(DBG.unlocked)button(g,14,12,186,48,'Turn debug off',()=>{DBG.unlocked=false;DBG.inv=DBG.ammo=DBG.de=false;dbgSave()},{size:16,fill:'#e7c9a0',sub:'Debug is on · all unlocked'});drawBank(g,14,DBG.unlocked?66:12);
 // nx = the next stage to play; allDone = every stage cleared; fresh = nothing cleared yet (a brand-new player)
 const nx=trailNext(),allDone=SAVE.high.every(v=>v>0),fresh=!(SAVE.high||[]).some(v=>v>0);
 mnCard(g,250,140,460,108,'Campaign Trail',allDone?'All 9 stages cleared \u00b7 replay any stage':(fresh?'Start: ':'Continue: ')+(nx+1)+' \u00b7 '+STAGES[nx].name,'#f2c94c','trail',()=>{SFX.click();openTrail()},{size:30,glow:fresh?0.35+0.35*Math.sin(t*3):0,right:110});
 rr(g,594,176,100,36,18);g.fillStyle='#3a2414';g.fill();sans(g,'Ride  \u25b8',644,194,15,'#fff1b0','center',900);
 mnCard(g,128,268,224,74,'Shooting Range',SAVE.rangeBest?`Best trial ${money(SAVE.rangeBest)}`:'Lessons & practice','#9fd0e8','range',()=>openLoadout(startRange),{size:18});
 mnCard(g,368,268,224,74,'Gunsmith','Guns, ammo, lessons','#c9a46a','smith',()=>openCounter({from:'menu'}),{size:18});
 mnCard(g,608,268,224,74,'Journal',journalSub(),'#d9a66b','journal',openJournal,{size:18});
 // modes appear only once unlocked; a new one drops in with a reveal on your next visit
 // M = the unlocked modes as [key, name, subtitle, colour, what clicking does]. Poker and High Noon aren't built yet:
 // `soon` marks them as played and shows "… is coming soon".
 const U=mnUnlocked(),M=[],soon=(k,n)=>()=>{SAVE.modeDone=SAVE.modeDone||{};SAVE.modeDone[k]=true;try{persist()}catch(e){}mnToast(n+' is coming soon')};if(U.poker)M.push(['poker','Saloon Poker','Cards with the regulars','#d8b0e0',soon('poker','Saloon Poker')]);if(U.noon)M.push(['noon','High Noon','Read their eyes. Draw.','#f6b04a',()=>{SFX.click();SAVE.modeDone=SAVE.modeDone||{};SAVE.modeDone.noon=true;try{persist()}catch(e){}startNoon()}]);if(U.daily)M.push(['daily','Daily Challenge',typeof dailyMenuSub==='function'?dailyMenuSub():'A new one every day','#bfe0a0',()=>{SFX.click();openDaily()}]);if(U.hotel)M.push(['hotel','Hotel Highscore','Room-by-room shootouts','#e0a0b0',startHotel]);if(U.rush)M.push(['rush','Jailbreak!','Every boss, back to back','#e08a2b',()=>openLoadout(startRush)]);
 // Lay the mode cards out in one centred row: each up to 224 wide, narrower when there are more of them (the row
 // stays within 924 px). Gaps are 16 px, or 12 px for more than three cards.
 if(M.length){sans(g,'MORE WAYS TO PLAY',480,364,11,'#f6e7c8','center',900);const n=M.length,w=Math.min(224,(924-(n-1)*12)/n),gap=n>3?12:16,x0=480-(n*w+(n-1)*gap)/2;let revealing=null;
  M.forEach(([k,nm,sb,c,cb],i)=>{let x=x0+i*(w+gap),y=378,o={size:17,right:n>3&&!mnPlayed(k)?24:0};const fresh_=!mnRevealed(k)&&!DBG.unlocked;
   /*
    * The reveal for a newly unlocked mode (only one at a time; others wait their turn and stay hidden). rt = seconds
    * into the reveal. After 0.6 s the card drops in from 90 px above over 0.45 s (eased so it slows as it lands),
    * glowing, with a shine sweeping across every 1.6 s. At 1.05–1.6 s a ring of dust puffs spreads out where it
    * landed. A "New mode unlocked!" banner slides up from the bottom, stays, and slides back down at 3.6–3.9 s; after
    * that the reveal is recorded as seen.
    */
   if(fresh_&&!revealing){revealing=k;MENU_NEW.rev=MENU_NEW.rev&&MENU_NEW.rev.k===k?MENU_NEW.rev:{k,t0:now};const rt=(now-MENU_NEW.rev.t0)/1000,d=Math.max(0,Math.min(1,(rt-0.6)/0.45));if(rt<0.02)SFX.click();if(d<=0)return;y=378-(1-(1-Math.pow(1-d,2)))*90;o.glow=0.5+0.5*Math.sin(rt*4);o.shine=rt>1.1?((rt-1.1)%1.6)/1.6:null;
    if(rt>1.05&&rt<1.6){const k2=(rt-1.05)/0.55;g.fillStyle=`rgba(226,196,150,${0.7*(1-k2)})`;for(let p=0;p<8;p++){const a=p/8*Math.PI*2;g.beginPath();g.arc(x+w/2+Math.cos(a)*(60+k2*80),y+70+Math.sin(a)*(10+k2*16),8+k2*6,0,7);g.fill()}}
    if(rt<3.9){const dd=Math.min(1,rt/0.35),u=rt>3.6?Math.min(1,(rt-3.6)/0.3):0,ty=560-dd*92+u*92;rr(g,300,ty,360,52,14);g.fillStyle='#3a2414';g.fill();g.lineWidth=3;g.strokeStyle='#f2c94c';g.stroke();txt(g,'New mode unlocked!',480,ty+18,19,'#f2c94c');sans(g,nm,480,ty+38,12,'#fff1b0','center',800)}else mnSetRevealed(k)}
   // waiting its turn to be revealed: not drawn yet. Unplayed: a gentle glow.
   else if(fresh_)return;else if(!mnPlayed(k))o.glow=0.25+0.2*Math.sin(t*3);
   mnCard(g,x,y,w,70,nm,sb,c,k,cb,o);if(!mnPlayed(k)){if(n>3)mnBadge(g,x+w-20,y+5,t,0.72);else mnBadge(g,x+w-8,y+4,t)}})}
 // first visit: Smitty points you at the Campaign Trail
 // (The bubble's pointer bobs with b; the top of Smitty's picture (32 × 22) peeks out inside the bubble.)
 if(fresh){const b=Math.sin(t*4)*3;speechBubble(g,736,156,206,60,712+b,186,[],14,{maxLen:24,minLen:18});
  const i=GS_CAST&&GS_CAST.smitty();if(i){g.save();g.imageSmoothingEnabled=false;g.drawImage(i,0,0,32,22,742,164,40,28);g.restore()}txt(g,'New in town?',856,174,14,'#3a2414','center');txt(g,'Start here, partner.',856,196,12,'#5a3a1c','center')}
 // small credits button, nothing else down here
 button(g,838,496,108,30,'\u2605 Credits',()=>{SFX.click();ENDING={scene:4,st:0,sum:[0,0],debug:false};MODE='ending';creditsStart()},{size:12,r:15});
 if(MENU_NEW.toast){const a=(now-MENU_NEW.toast.at)/1000;if(a<2.2){rr(g,330,470,300,40,14);g.fillStyle='rgba(58,36,20,0.9)';g.fill();sans(g,MENU_NEW.toast.t,480,490,14,'#fff1b0','center',800)}else MENU_NEW.toast=null}}
// The menu screen now draws this menu (plus the debug link).
SCREEN_DRAW.menu=g=>{drawNewMenu(g);drawDebugLink(g)};
// Each time you arrive at the menu, restart its animation clock (so the reveal and glows start fresh).
ENGINE.world.events.on(ModeChanged,e=>{if(e.to==='menu')MENU_NEW.t0=performance.now()});
// ---- Journal: Smitty's receipt comes first among the documents, and replays the Gunsmith scene ----
// These wrap the Journal's functions: each keeps the original (old) and adds the receipt ('gs') in front of it.
// The receipt is in the document list once you've finished the Gunsmith scene (or in debug mode).
{const old=jDocList;jDocList=function(){const L=old();return SAVE.gsDone||DBG.unlocked?['gs'].concat(L):L}}
/*
 * Draws the receipt (other documents go to the original). At (cx, cy), tilted by rot: a shadow, white paper with a
 * zig-zag torn bottom edge (small triangles), faint ruled lines, the shop's name, "RECEIPT No. 1", the one item
 * (non-lethal ammo, $0.00), the total, "Paid in full by: clearing out outlaws", Smitty's signature in blue italic
 * over a signature line, and a tilted red "PAID" stamp in the corner.
 */
{const old=jDoc;jDoc=function(g,t,cx,cy,rot){if(t!=='gs')return old(g,t,cx,cy,rot);const w=250,h=330;g.save();g.translate(cx,cy);g.rotate(rot);g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(-w/2+8,-h/2+10,w,h);g.fillStyle='#fffdf4';g.fillRect(-w/2,-h/2,w,h);for(let x=-w/2;x<w/2;x+=10){g.beginPath();g.moveTo(x,h/2);g.lineTo(x+5,h/2+7);g.lineTo(x+10,h/2);g.fill()}
 g.fillStyle='rgba(160,120,60,0.10)';for(let y=-h/2+30;y<h/2;y+=22)g.fillRect(-w/2+14,y,w-28,1);txt(g,'SMITTY W. JENSEN',0,-h/2+30,17,'#3a2414');sans(g,'GUNSMITH \u00b7 DRY GULCH',0,-h/2+52,11,'#7a4b22','center',800);g.fillStyle='#7a4b22';g.fillRect(-w/2+20,-h/2+66,w-40,2);
 sans(g,'RECEIPT No. 1',-w/2+22,-h/2+88,12,'#3a2414','left',900);sans(g,'Non-lethal ammo',-w/2+22,-h/2+118,13,'#3a2414','left',800);sans(g,'clearance \u00b7 as many as you need',-w/2+22,-h/2+136,11,'#7a5a3a','left',700);sans(g,'$0.00',w/2-22,-h/2+118,14,'#3a2414','right',900);
 g.fillStyle='#7a4b22';g.fillRect(-w/2+20,-h/2+156,w-40,1);sans(g,'TOTAL',-w/2+22,-h/2+176,13,'#3a2414','left',900);sans(g,'$0.00',w/2-22,-h/2+176,15,'#3a2414','right',900);sans(g,'Paid in full by: clearing out outlaws',0,-h/2+206,11,'#7a5a3a','center',700);
 g.font='italic 15px Georgia, serif';g.fillStyle='#2b3a6a';g.textAlign='center';g.fillText('Smitty Werbenj\u00e4germanjensen I',0,-h/2+248);g.fillStyle='#7a4b22';g.fillRect(-104,-h/2+256,208,1);sans(g,'signed',0,-h/2+268,9,'#9a8a70','center',700);
 g.save();g.translate(64,h/2-46);g.rotate(-0.3);g.strokeStyle='rgba(180,40,30,0.8)';g.lineWidth=3;g.strokeRect(-40,-16,80,32);g.font=`20px ${RYE}`;g.fillStyle='rgba(180,40,30,0.8)';g.textAlign='center';g.textBaseline='middle';g.fillText('PAID',0,1);g.restore();g.restore()}}
// "Replay" on the receipt plays the Gunsmith scene again.
{const old=jReplayEnding;jReplayEnding=function(t){if(t==='gs'){if(GS_CAST)GS_CAST.start();return}return old(t)}}
// While the receipt is the document on show, a gold "Replay the Gunsmith scene" button appears above it (JN = the Journal's state; docK = which document).
{const old=jBackDocs;jBackDocs=function(g){old(g);const L=jDocList();if(!L.length||!JN)return;const k=clamp(JN.docK||0,0,L.length-1);if(L[k]==='gs'){const RX=688;button(g,RX-110,66,220,30,'Replay the Gunsmith scene',()=>jReplayEnding('gs'),{size:13,r:10,fill:'#f2c94c'})}}}
// ---- Journal: Cecil's spread, before the Bosses ----
/*
 * Adds a two-page spread about Cecil to the Journal, just before the "Bosses" spread. Both pages are locked ("Finish
 * the Gunsmith scene") until you've played it.
 *  P0 (left page): his Wanted poster: "ALIVE · HE GOT AWAY ONCE", his portrait in a frame, his name, the charges, "$??? REWARD".
 *  P1 (right page): his story, likes and dislikes, with a small picture of him in the corner.
 * para(...) writes a wrapped paragraph and returns the y where it ended, so the next heading goes underneath.
 */
{const old=jSpreads;jSpreads=function(){const S_=old(),k=S_.findIndex(s=>s.name==='Bosses');if(k<0)return S_;const ok=SAVE.gsDone||DBG.unlocked;
 const P0=(g,P)=>{if(!ok)return jLock(g,P,'Finish the Gunsmith scene');const x=P.x+40,y=P.y+30,w=P.w-80,h=P.h-60;g.fillStyle='#e9d29c';g.fillRect(x,y,w,h);g.strokeStyle='#8a5a2b';g.lineWidth=4;g.strokeRect(x+8,y+8,w-16,h-16);txt(g,'WANTED',x+w/2,y+44,40,'#4a1f10');sans(g,'ALIVE \u00b7 HE GOT AWAY ONCE',x+w/2,y+76,13,'#6e4420','center',800);jFrame(g,x+w/2-80,y+92,160,160);if(GS_CAST)fitSpr(g,GS_CAST.cecil(),x+w/2-74,y+98,148,148);txt(g,'Cecil \u201cthe Crosshair\u201d Sullivan',x+w/2,y+278,17,'#4a1f10');para(g,'Robbing Smitty\u2019s gun shop, and threatening a man over a safe combination.',x+24,y+296,w-48,12,'#4a2c14',{align:'center',italic:1});txt(g,'$??? REWARD',x+w/2,y+h-34,24,'#9a1f18')};
 const P1=(g,P)=>{if(!ok)return jLock(g,P,'Finish the Gunsmith scene');const x=P.x+28,w=P.w-56;jHead(g,'Cecil Sullivan',x,P.y+22,w);let y=P.y+80;jTitle(g,'The story',x,y,16,'#6e2a14');y=para(g,'Lost an eye to a rival\u2019s bullet; the scars around the other look like a gunsight. Held up Smitty the day you rode in, and kicked the back door off its hinges getting away.',x,y+24,w,15,JINK,{lh:22})+18;
  jTitle(g,'Likes',x,y,16,'#3a6a2a');y=para(g,'Quiet shops, full safes, people who don\u2019t look back.',x,y+24,w,14,JINK,{lh:20})+16;jTitle(g,'Dislikes',x,y,16,'#9a1f18');y=para(g,'Being spotted. Bounty hunters. Smitty\u2019s memory.',x,y+24,w,14,JINK,{lh:20})+24;if(GS_CAST)fitSpr(g,GS_CAST.cecil(),P.x+P.w-130,P.y+P.h-150,100,120)};
 S_.splice(k,0,{name:'Cecil',p:[P0,P1]});return S_}}
if(window.__TESTMODE)Object.assign(window.__DGX,{drawNewMenu,mnUnlocked});

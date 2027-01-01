/* ---------- Smitty's counter: the weapon select (approved mockups Dec 23, ws1-ws3) ----------
   In cover you pick up to two weapons laid out on his counter (the six-shooters count as one). Pop out (W, or the button
   where the game's Hide / Pop out button lives) to talk to Smitty: Lessons, About Dry Gulch, The outlaws.
   Reached from the main menu's Gunsmith card, before a stage (openLoadout), and straight after the Gunsmith scene.

   LO = the counter's state while it's open (null otherwise):
     cb    what to do after "Ride!" (e.g. start the chosen stage)     pick  the weapons chosen, in order ([0] is in hand)
     from  where you came from (menu, range, title, gs = the Gunsmith scene), so Back returns there
     view  'cover' (choosing weapons) or 'talk' (popped out, talking)  topic  the talk topic open (lessons/town/outlaws)
     say   what Smitty is saying; sayAt = when he started (for the typing effect and mouth)  face  his expression
     sel   the outlaw picked in "The outlaws" (or null)                t0    when the counter opened */
/** The six weapon cards on the counter: [code name, name, one-line description]. */
const CTR_CARDS=[['six','Six-shooters','Two revolvers. Fire both for double damage.'],['shotgun','Shotgun','Hits everything inside the circle.'],['rifle','Rifle','Heavy damage. Work the bolt.'],['bow','Bow and arrows','Hold to draw. Full draw \u00d73.'],['gatling','Gatling gun','Hold to spin up. Mind the heat.'],['daggers','Smoke & Daggers','Throw, then Retract. Smoke freezes time.']];
/** Each weapon's name as shown at the counter. */
const CTR_NAME={six:'Six-shooters',shotgun:'Shotgun',rifle:'Rifle',bow:'Bow and arrows',gatling:'Gatling gun',daggers:'Smoke & Daggers'};
/** The lessons, in the order they're listed. */
const LESSON_ORDER=['six','shotgun','rifle','bow','gatling','daggers'];
/** Everything Smitty says at the counter, by situation. Each line has a recorded voice clip (found by its exact text). */
const CTR_SAY={
 cover:'Pick your weapons. Most you can swap between is two.',
 hello:'Smitty W. Jensen. #1 gunsmith in the county. What can I do for you?',
 town:'I\u2019d shut up shop and leave, but I can\u2019t. The minute I\u2019m out of town, they\u2019d ride me down and take every gun I\u2019ve got.',
 outlaws:'Here\u2019s who you\u2019ve met. Pick one and I\u2019ll tell you what I know.',
 none:'You ain\u2019t met any yet. Ride out and come tell me about \u2019em.',
 lessons:'Lessons are free once the gun\u2019s yours. Out back on my range.',
 notOwned:'That one\u2019s for sale first, partner.',
 locked:'Beat the Campaign Trail and I\u2019ll open the gun cases.',
 more:'Anything else I can do for you?'};
/**
 * The counter's sounds: buf = decoded sounds by name, loading = whether loading has started, ix = the voice index
 * (line of text -> its sound file), cur = the voice clip playing now (so a new line cuts off the old one).
 */
let CTR_SND={buf:{},loading:false};
/** Splits text into lines that fit `mw` pixels in the current font, breaking between words. */
function ctrWrap(g,t,mw){const o=[];let c='';for(const w of String(t).split(' ')){const n=c?c+' '+w:w;if(g.measureText(n).width>mw&&c){o.push(c);c=w}else c=n}if(c)o.push(c);return o}
/**
 * Loads the counter's sounds once: five UI sounds shared with the Gunsmith scene, the fanfare and lever, and every
 * voice line listed in audio/counter/index.json. Each file is fetched, then decoded into playable sound; a file
 * that fails is just skipped (the game carries on silently). If the index can't be read, the other sounds still load.
 */
function ctrSndLoad(){if(CTR_SND.loading)return;const a=audio();if(!a)return;CTR_SND.loading=true;
 const L=['next','pop','grab','turn','prompt'].map(n=>['gsi/'+n,n]).concat([['counter/fanfare','fanfare'],['counter/lever','lever']]);fetch('audio/counter/index.json').then(r=>r.json()).then(ix=>{CTR_SND.ix=ix;for(const f of Object.values(ix))L.push(['counter/'+f,f]);go()}).catch(go);
 function go(){for(const [p,n] of L)if(!CTR_SND.buf[n])fetch('audio/'+p+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(d=>{CTR_SND.buf[n]=d}).catch(()=>{})}}
/** Plays a loaded sound (if it's loaded and sound is on). voice = true sends it through the voice volume and stops any line already playing. */
function ctrPlay(n,voice){const a=audio();if(!a||muted||!CTR_SND.buf[n])return;try{const s=a.createBufferSource();s.buffer=CTR_SND.buf[n];s.connect(voice?BUS.voice:BUS.sfx);s.start();if(voice){if(CTR_SND.cur)try{CTR_SND.cur.stop()}catch(e){}CTR_SND.cur=s}}catch(e){}}
/** Plays Smitty's recorded clip for a line of text, if there is one. */
function ctrVoice(text){const f=CTR_SND.ix&&CTR_SND.ix[text];if(f)ctrPlay(f,true)}
/** Opens the counter. o.cb = what Ride! does; o.from = where you came from (worked out if not given). Starts in cover, with your saved weapons picked. */
function openCounter(o){o=o||{};ctrSndLoad();const pick=wLoadout().slice();LO={cb:o.cb||null,pick,from:o.from||(MODE==='play'&&G&&G.range?'range':MODE),view:'cover',topic:null,say:null,sayAt:performance.now(),face:'n',sel:null,t0:performance.now(),hello:false};MODE='loadout';SFX.click();ctrSay(CTR_SAY.cover,'n')}
/** Smitty says a line with an expression ('n' neutral, 'smile', 'worried', 'wink'; 'talk' by default), and his voice clip plays. */
function ctrSay(t,face){if(!LO)return;LO.say=t;LO.sayAt=performance.now();LO.face=face||'talk';ctrVoice(t)}
/** Pops out to talk (or ducks back to the guns), with the matching greeting. */
function ctrPop(){if(!LO)return;LO.view=LO.view==='cover'?'talk':'cover';ctrPlay('pop');if(LO.view==='talk'){LO.topic=null;ctrSay(CTR_SAY.hello,'smile')}else{LO.topic=null;ctrSay(CTR_SAY.cover,'n')}}
/** Back: saves the weapons you picked and returns where you came from (the range, the map, or the main menu). */
function ctrBack(){const L=LO;if(L){SAVE.loadout=L.pick.slice();persist()}LO=null;if(L&&L.from==='range'&&G&&G.range){MODE='play';return}MODE=L&&L.from==='title'&&G?'title':'menu'}
/** Ride!: saves the weapons, closes the counter, and carries on (the waiting action, or the Campaign Trail map). */
function ctrRide(){const L=LO;SAVE.loadout=L.pick.slice();persist();LO=null;HOWTO_PREV=()=>openCounter({from:L.from,cb:L.cb});try{if(L.cb)L.cb();else openTrail()}finally{HOWTO_PREV=null}}   // (HOWTO_PREV: if a weapon's first How to Shoot card opens, its Back button returns here)
// the room: plank wall, gun racks with boxes
/**
 * The back wall: the Gunsmith scene's wall art scaled 3× (skipSign = leave off the shop sign at the top, for the
 * cover view), and a floor strip. If that art isn't available, the older hand-drawn wall instead.
 */
function ctrWall(g,skipSign){const B=GS_CAST&&GS_CAST.wall?GS_CAST.wall():null;if(B){g.save();g.imageSmoothingEnabled=false;const sy=skipSign?24:0;g.drawImage(B,0,sy,320,144-sy,0,0,960,432-sy*3);g.restore();g.fillStyle='#6e4420';g.fillRect(0,432,W,108);return}ctrWallOld(g)}
/** The older wall: vertical planks, two racks of nine rifles each, and four coloured boxes per rack. */
function ctrWallOld(g){g.fillStyle='#4a2e1c';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=48){g.fillStyle=(x/48)%2?'#53331f':'#4a2e1c';g.fillRect(x,0,48,H)}g.fillStyle='#2b1d14';for(let x=0;x<W;x+=48)g.fillRect(x,0,2,H);
 for(const y of [110,215]){g.fillStyle='#6e4420';g.fillRect(40,y,880,10);g.fillStyle='#8a5a2b';g.fillRect(40,y,880,3);
  for(let k=0;k<9;k++){const x=70+k*96;g.fillStyle='#3a3f46';g.fillRect(x,y-62,6,58);g.fillStyle='#7a4b22';g.fillRect(x-2,y-22,10,20);g.fillStyle='#6b727c';g.fillRect(x+1,y-62,2,40)}
  for(let k=0;k<4;k++){const x=118+k*200;g.fillStyle=['#c0392b','#3f72c0','#e0b33a','#5a9a40'][k];g.fillRect(x,y-18,30,18);g.fillStyle='rgba(255,255,255,0.25)';g.fillRect(x,y-18,30,4)}}}
// extra stock on a low shelf: ammo boxes and a couple of revolvers, like the display in the Gunsmith scene
function ctrShelf(g){g.save();g.imageSmoothingEnabled=false;
 // a pegboard of revolvers on the left wall
 // (the board, a grid of peg holes every 12 px, then five revolvers: barrel, cylinder, grip)
 g.fillStyle='#5a3a1c';g.fillRect(8,152,84,170);g.fillStyle='#7a4e28';g.fillRect(12,156,76,162);for(let y=164;y<316;y+=12)for(let x=18;x<88;x+=12){g.fillStyle='#5a3a1c';g.fillRect(x,y,2,2)}
 for(let k=0;k<5;k++){const y=170+k*29,x=22;g.fillStyle='#4a2c14';g.fillRect(x+26,y-4,3,6);g.fillStyle='#6b727c';g.fillRect(x,y,40,6);g.fillStyle='#9aa0a8';g.fillRect(x,y,40,2);g.fillStyle='#3a3f46';g.fillRect(x+30,y-2,12,10);g.fillStyle='#7a4b22';g.fillRect(x+36,y+8,8,12);g.fillStyle='#9a6a3a';g.fillRect(x+36,y+8,3,12)}
 // stacks of blue AMMO boxes on the counter
 const box=(x,y)=>{g.fillStyle='#2a56b0';g.fillRect(x,y,44,26);g.fillStyle='#4a7ed8';g.fillRect(x,y,44,5);g.fillStyle='#1c3a80';g.fillRect(x+40,y,4,26);g.fillStyle='#fff';g.fillRect(x+8,y+12,22,4);g.fillStyle='#d6332a';g.fillRect(x+32,y+10,6,8)};
 box(4,374);box(50,374);box(28,348);g.restore()}
/**
 * Draws Smitty at (x, y), s times his picture's size. clipH: cut him off that many pixels down (so he's hidden behind
 * the counter). While he's talking (long enough for the line: 55 ms a character, at least 1.6 s) his mouth flaps (the
 * 'talk' face on alternate 140 ms) and he bobs up slightly; after that he goes back to his neutral face.
 */
function ctrSmitty(g,x,y,s,clipH){const talking=LO.say&&performance.now()-LO.sayAt<Math.max(1600,LO.say.length*55);let f=LO.face;if(f==='talk'){f=talking&&mouthFace(LO.say,(performance.now()-LO.sayAt)/22)||'n'}   /* Dec 31: the mouth matches the letter typing in his bubble */
 const i=GS_CAST&&GS_CAST.smFace?GS_CAST.smFace(f==='talk'?'talk':f):null;if(!i)return;const bottom=clipH!=null?y+clipH:null;if(talking)y+=Math.round(Math.abs(Math.sin(performance.now()/160))*-3*s/4);g.save();g.imageSmoothingEnabled=false;if(bottom!=null){g.beginPath();g.rect(x,y,i.width*s,bottom-y);g.clip()}g.drawImage(i,x,y,i.width*s,i.height*s);g.restore()}
// a speech bubble with its tail toward (tx,ty); the text types on
// (one character every 22 ms since he started the line; returns the bubble's height)
function ctrBubble(g,x,y,w,tx,ty,text,size){size=size||15;const lines=speechWrap(g,text,w-36,size),h=24+lines.length*(size+7);speechBubble(g,x,y,w,h,tx,ty,lines,size,{typed:Math.floor((performance.now()-LO.sayAt)/22)});return h}
/**
 * A pill-shaped button with a label in the Western font and an optional small line under it (both shrink to fit).
 * fill = its colour; cb = what clicking does; o.dim = faded; o.glow = a soft gold glow (0–1).
 */
function ctrPill(g,x,y,w,h,label,sub,fill,cb,o){o=o||{};g.save();if(o.dim)g.globalAlpha=0.6;if(o.glow){g.shadowColor=`rgba(242,201,76,${o.glow})`;g.shadowBlur=18}rr(g,x,y,w,h,h/2);const hov=!TOUCH&&mx>=x&&mx<=x+w&&my>=y&&my<=y+h&&cb;g.fillStyle=hov?'#ffe9c2':fill||'#fff8ec';g.fill();g.shadowBlur=0;g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 let fs=18;g.font=`${fs}px ${RYE}`;while(g.measureText(label).width>w-20&&fs>11){fs--;g.font=`${fs}px ${RYE}`}if(sub){txt(g,label,x+w/2,y+h/2-8,fs,'#4a2c14');let ss=11;g.font=`700 ${ss}px system-ui`;while(g.measureText(sub).width>w-20&&ss>8){ss--;g.font=`700 ${ss}px system-ui`}sans(g,sub,x+w/2,y+h/2+13,ss,'#7a4b22','center',700)}else txt(g,label,x+w/2,y+h/2,fs,'#4a2c14');g.restore();if(cb)BTNS.push({x,y,w,h,cb})}
/** A small keyboard-key badge (e.g. "W") at (x, y). Not shown on touch screens. */
function ctrKey(g,x,y,k){if(TOUCH)return;rr(g,x,y,20,18,4);g.fillStyle='#fff8ec';g.fill();g.lineWidth=1.5;g.strokeStyle='#7a4b22';g.stroke();sans(g,k,x+10,y+9,11,'#1a1a1a','center',900)}
// bottom row: the cover button where the game's Hide / Pop out lives, then Back/Exit, Lessons, Gunsmith, Ride!
// While talking: just the cover button, plus Back (to the outlaw list, or to the topics) when a topic is open.
// Coming straight from the Gunsmith scene, Back is a glowing "Exit to the main menu".
function ctrBottom(g,t){const talk=LO.view==='talk',deep=talk&&LO.topic;
 // 1. Back: always the bottom left corner, always one step back. Talking, that's the topics list, then your weapons
 if(deep)ctrPill(g,16,470,156,54,'Back',LO.sel!=null?'to the list':'to the topics','#fff8ec',()=>{if(LO.sel!=null){LO.sel=null;ctrSay(CTR_SAY.outlaws,'smile')}else{LO.topic=null;ctrSay(CTR_SAY.more,'smile')}});
 else if(talk){ctrPill(g,16,470,156,54,'Back','to your weapons','#fff8ec',ctrPop);if(!TOUCH)ctrKey(g,146,462,'W')}
 else if(LO.from==='gs')ctrPill(g,16,470,156,54,'Back','to the main menu','#fff1b0',ctrBack,{glow:0.5+0.4*Math.sin(t*6)});
 else ctrPill(g,16,470,156,54,'Back',null,'#fff8ec',ctrBack);
 // 2. beside it: between your weapons and Smitty (the same spot both ways)
 if(!talk){ctrPill(g,188,470,300,54,'Talk to Smitty','lessons, guns & ammo','#9fd0e8',ctrPop);if(!TOUCH)ctrKey(g,462,462,'W')}
 else if(deep){ctrPill(g,188,470,200,54,'Your weapons','back to the counter','#f2c94c',ctrPop);if(!TOUCH)ctrKey(g,362,462,'W')}
 // 3. the way forward: bottom right
 if(!talk)ctrPill(g,664,470,280,54,'Ride!',LO.pick.map(k=>CTR_NAME[k]).join(' + '),'#f2c94c',ctrRide)}
/** How many lessons you've passed. */
function lessonDoneCount(){const c=SAVE.lessons||{};return LESSON_ORDER.filter(k=>c[k]&&c[k].done).length}
// the counter top with the six cards laid on it
/**
 * The counter (wood with grain lines) and the six weapon cards, each slightly tilted (alternate ways) and staggered.
 * own = you own it (the long guns also need the gun cases unlocked); on = it's picked (idx 0 = in hand, 1 = second).
 * A card lifts 4 px under the mouse; picked cards are gold-edged with a "1st · in hand" / "2nd" tag; cards you don't
 * own are faded with "Buy at the Gunsmith" or "Locked". The Gatling's picture is turned upright to fit.
 * Clicking: not owned → Smitty explains; picked → unpick it (you must keep at least one); otherwise pick it (a third
 * pick drops the oldest).
 */
function ctrCards(g){g.fillStyle='#8a5a2b';g.fillRect(0,150,W,310);for(let y=170;y<460;y+=26){g.fillStyle='rgba(60,30,10,0.18)';g.fillRect(0,y,W,2)}g.fillStyle='#6e4420';g.fillRect(0,150,W,12);g.fillStyle='#a8743f';g.fillRect(0,150,W,3);
 CTR_CARDS.forEach(([k,n,d],i)=>{const cw=140,x=36+i*148,y=186+(i%2)*6,h=250,own=wOwned(k)&&(k==='six'||wUnlocked()),idx=LO.pick.indexOf(k),on=idx>=0;g.save();g.translate(x+cw/2,y+h/2);g.rotate((i%2?1:-1)*0.025);g.translate(-x-cw/2,-y-h/2);
  const hov=!TOUCH&&mx>=x&&mx<=x+cw&&my>=y&&my<=y+h;rr(g,x+4,y+6,cw,h,12);g.fillStyle='rgba(30,15,5,0.35)';g.fill();rr(g,x,y-(hov&&own?4:0),cw,h,12);g.fillStyle=on?'#fff3c4':own?'#f6ecd2':'#d8ccb4';g.fill();g.lineWidth=on?4:3;g.strokeStyle=on?'#f2c94c':'#7a4b22';g.stroke();
  if(!own)g.globalAlpha=0.55;if(k==='gatling'){g.save();g.translate(x+cw/2,y+58);g.rotate(-Math.PI/2);wIcon(g,k,0,0,2.4);g.restore()}else wIcon(g,k,x+cw/2,y+58,k==='six'?2.6:2.8);{let fs=17;g.font=fs+'px '+RYE;while(g.measureText(n).width>cw-14&&fs>11){fs--;g.font=fs+'px '+RYE}txt(g,n,x+cw/2,y+116,fs,'#4a2c14')}let yy=y+142;for(const ln of wrapLines(d,18)){sans(g,ln,x+cw/2,yy,11,'#5a3a2a','center',600);yy+=14}g.globalAlpha=1;
  if(on){rr(g,x+24,y+h-40,cw-48,26,13);g.fillStyle='#f2c94c';g.fill();sans(g,idx?'2nd':'1st \u00b7 in hand',x+cw/2,y+h-27,11,'#4a2c14','center',800)}
  else sans(g,own?(TOUCH?'Tap to take it':'Click to take it'):!wUnlocked()?'Locked':'Buy at the Gunsmith',x+cw/2,y+h-27,11,own?'#7a4b22':'#9a5a2a','center',800);g.restore();
  BTNS.push({x,y,w:cw,h,cb:()=>{if(!own){ctrSay(wUnlocked()?CTR_SAY.notOwned:CTR_SAY.locked,'n');SFX.empty&&SFX.empty();return}const p=LO.pick;if(on){if(p.length>1)p.splice(idx,1)}else{p.push(k);if(p.length>2)p.shift()}ctrPlay('grab');SFX.click()}})})}
// popped out: Smitty big behind his counter, topics on the right
// (the wall, the shelf, Smitty at 10× size cut off at the counter, and the counter front)
function ctrBehind(g){ctrWall(g);ctrShelf(g);ctrSmitty(g,96,104,10,296);g.fillStyle='#8a5a2b';g.fillRect(0,400,W,140);g.fillStyle='#6e4420';g.fillRect(0,400,W,14);g.fillStyle='#a8743f';g.fillRect(0,400,W,3);
 }
/**
 * The four talk topics as pills: Lessons, Guns & ammo (opens the shop), About Dry Gulch, The outlaws. row = laid out in a row along the bottom
 * (when a topic's panel is open), otherwise stacked on the right. Clicking one opens it and Smitty answers.
 */
function ctrTopics(g,row){const T=[['lessons','Lessons',lessonDoneCount()+'/6 certificates'],['guns','Guns & ammo','buy weapons and bullets'],['town','About Dry Gulch'],['outlaws','The outlaws']];
 T.forEach(([k,t,s],i)=>{const x=row?476+i*111:560,y=row?400:190+i*52,w=row?106:360,h=row?44:46;ctrPill(g,x,y,w,h,t,row?null:(s||null),LO.topic===k?'#f2c94c':'#fff8ec',()=>{if(k==='guns'){openGunsmith();return}LO.topic=k;LO.sel=null;if(k==='town')ctrSay(CTR_SAY.town,'worried');else if(k==='outlaws')ctrSay(ctrMet().length?CTR_SAY.outlaws:CTR_SAY.none,'smile');else ctrSay(CTR_SAY.lessons,'smile')})})}
/** The bosses you've met: the stages you've cleared (or all of them in debug mode). JSTN = the Journal's stage list. */
function ctrMet(){const hi=SAVE.high||[],L=[];JSTN.forEach((s,i)=>{if((hi[i]||0)>0||DBG.unlocked)L.push(i)});return L}
/**
 * Smitty holds up boss i's Wanted poster: the Journal's poster drawing, shrunk to fit (k = the shrink factor), tilted,
 * with a shadow, and his two hands (shirt cuff, skin, shading) holding its left edge. Falls back to plain paper if the
 * poster can't be drawn.
 */
function ctrPosterHeld(g,i){const x=290,y=196,w=180,h=236;g.save();g.translate(x+w/2,y+h/2);g.rotate(-0.06);g.translate(-x-w/2,-y-h/2);g.fillStyle='rgba(30,15,5,0.35)';g.fillRect(x+6,y+8,w,h);try{const k=w/300;g.translate(x,y);g.scale(k,k);jPoster(g,{x:-40,y:-30,w:380,h:h/k+60},i)}catch(e){g.fillStyle='#e9d29c';g.fillRect(x,y,w,h)}g.restore();
 for(const [hx,hy] of [[x-6,y+40],[x-8,y+180]]){g.fillStyle='#f2eee4';g.fillRect(hx-26,hy-8,26,24);g.fillStyle='#f0b090';g.fillRect(hx,hy-6,22,22);g.fillStyle='#d08a6a';g.fillRect(hx+16,hy-6,6,22)}}
/**
 * "The outlaws" panel: the nine bosses in a 3 × 3 grid. Ones you've met show their name (the part of the Journal
 * entry before the colon) and can be picked: Smitty then tells you about him (the part after the colon). Ones you
 * haven't met show "???".
 */
function ctrOutlawPanel(g){const met=ctrMet();rr(g,560,182,360,206,16);g.fillStyle='rgba(255,248,236,0.95)';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 sans(g,'BOSSES',580,200,12,'#a8261e','left',900);for(let i=0;i<9;i++){const col=i%3,row=Math.floor(i/3),x=576+col*114,y=214+row*56,w=106,h=48,m=met.includes(i),nm=m?JSTN[i].b.split(':')[0]:'???';
  rr(g,x,y,w,h,10);g.fillStyle=LO.sel===i?'#f2c94c':m?'#f0e2c4':'#e4dccc';g.fill();g.lineWidth=2;g.strokeStyle='#a07a50';g.stroke();g.font='800 11px system-ui';const L_=ctrWrap(g,nm,w-12);L_.slice(0,2).forEach((l,k)=>sans(g,l,x+w/2,y+(L_.length>1?16:24)+k*14,11,m?'#4a2c14':'#9a8a70','center',800));
  if(m)BTNS.push({x,y,w,h,cb:()=>{LO.sel=i;ctrSay(JSTN[i].b.split(':').slice(1).join(':').trim()||JSTN[i].b,'wink')}})}}
/**
 * The "Lessons" panel: a row per weapon, green when passed (with a PASS stamp). On the right: Retake, Start, "Buy it
 * first", "Locked" or "Opening soon". Clicking an available lesson saves your weapons and starts it; when you leave
 * the lesson, the counter opens again where you came from.
 */
function ctrLessonPanel(g){rr(g,560,182,360,206,16);g.fillStyle='rgba(255,248,236,0.95)';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();const C=SAVE.lessons||{};
 LESSON_ORDER.forEach((k,i)=>{const y=192+i*32,own=wOwned(k)&&(k==='six'||wUnlocked()),ready=typeof lessonReady==='function'&&lessonReady(k),done=C[k]&&C[k].done;
  rr(g,572,y,336,28,14);g.fillStyle=done?'#d6ecc0':'#f0e2c4';g.fill();sans(g,CTR_NAME[k],588,y+14,13,'#4a2c14','left',800);
  if(done){rr(g,792,y+5,44,18,5);g.fillStyle='#3a8a2a';g.fill();txt(g,'PASS',814,y+15,12,'#f2ffe8','center')}const st=done?(TOUCH?'Retake':'Retake \u25b8'):!own?(wUnlocked()?'Buy it first':'Locked'):ready?(TOUCH?'Tap to start':'Start \u25b8'):'Opening soon';sans(g,st,896,y+14,12,done?'#3a6a24':ready&&own?'#a8261e':'#9a8a70','right',800);
  if(own&&(ready||done))BTNS.push({x:572,y,w:336,h:28,cb:()=>{const L=LO;SAVE.loadout=L.pick.slice();persist();startLesson(k,{back:()=>openCounter({from:L.from==='gs'?'menu':L.from,cb:L.cb})})}})})}
/**
 * The whole counter screen.
 *  In cover: the wall (no sign), Smitty's head peeking over the top, the cards, the "Choose your weapons" title, your
 *  money, and his speech bubble.
 *  Talking: Smitty big behind the counter, the poster he's holding (if an outlaw is picked), your money, his speech
 *  bubble, the topics, and the open topic's panel.
 *  Then the bottom row of buttons.
 */
function drawCounter(g){const t=(performance.now()-LO.t0)/1000;
 if(LO.view==='cover'){ctrWall(g,true);ctrSmitty(g,480-16*6,48,6,102);ctrCards(g);rr(g,40,8,500,52,14);g.fillStyle='rgba(43,29,20,0.88)';g.fill();g.lineWidth=2;g.strokeStyle='#a8743f';g.stroke();outlined(g,'Choose your weapons',290,34,30,'#f6e7c8');drawBank(g,W-206,14,192);ctrPill(g,552,12,190,46,'How to shoot',null,'#fff1b0',()=>openControls('counter',LO.pick.slice()));   // the cards for the weapons you've picked
  if(LO.say)ctrBubble(g,560,76,380,548,118,LO.say,15)}
 else{ctrBehind(g);if(LO.topic==='outlaws'&&LO.sel!=null)ctrPosterHeld(g,LO.sel);drawBank(g,W-206,14,192);ctrBubble(g,500,76,420,336,196,LO.say||'',16);ctrTopics(g,LO.topic==='outlaws'||LO.topic==='lessons');
  if(LO.topic==='outlaws')ctrOutlawPanel(g);else if(LO.topic==='lessons')ctrLessonPanel(g)}
 ctrBottom(g,t)}
SCREEN_DRAW.loadout=g=>drawCounter(g);
// the old loadout screen opens the counter instead
// (If the gun cases aren't unlocked, or you only own the six-shooters, there's nothing to choose: go straight on.)
openLoadout=function(cb){if(!wUnlocked()){cb();return}const owned=['six',...WLONG.filter(wOwned)];if(owned.length<2){cb();return}openCounter({cb})};
// Keys at the counter: W pops out / ducks; Esc steps back one level (outlaw picked → list → topics → cover → leave);
// Enter rides when choosing weapons. Every other key goes to the normal handler.
PIPES.onKey.around('140_smitty_counter#keys',14000,function(_k,code,...a){if(MODE==='loadout'&&LO){if(code==='KeyW'){ctrPop();return}if(code==='Escape'){if(LO.view==='talk'&&LO.sel!=null){LO.sel=null}else if(LO.view==='talk'&&LO.topic){LO.topic=null}else if(LO.view==='talk')ctrPop();else ctrBack();return}if(code==='Enter'&&LO.view==='cover'){ctrRide();return}}return _k(code,...a)});
if(window.__TESTMODE){Object.assign(window.__DGX,{openCounter,drawCounter,ctrPop});Object.defineProperty(window.__DGX,'LO',{get:()=>LO,configurable:true})}

/* test hooks: Smitty's mouth faces (Dec 31) */
if(window.__TESTMODE)Object.assign(window.__DGX,{smMouth:k=>GS_CAST&&GS_CAST.smFace(k),mouthFace});

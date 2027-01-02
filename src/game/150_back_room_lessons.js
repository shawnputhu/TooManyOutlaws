/* ---------- Back room lessons (approved mockup Dec 25, with the Hub notes) ----------
   Free once you own the weapon; opened from Smitty's counter. A range behind his shop: outlaw cutouts ride three rails
   while Smitty turns a crank. Shot cutouts spin edge-on and flip back up for each new task. A checklist (any order):
   Smitty walks you through the top unfinished task and asks about any you did early; click a ticked item to redo it.
   Shoot at Smitty and a steel shield springs up in front of him (real time, so Dead-eye can't beat it).
   Finishing a lesson files a certificate behind the other documents in your Journal.
   It runs on the Shooting Range's play mode, so the guns, cover, Dead-eye, reloads, power-ups and HUD are the game's own. */
/*
 * HOW TO READ THIS FILE: the back room is drawn on a small 320 × 180 canvas (the game's pixel-art size) and scaled up
 * 3× to the 960 × 540 screen. So positions in the room are in "room pixels"; a screen position is room × 3, and
 * `nx = x / 3` turns a screen position back into room pixels. S = the lesson's state (G.range.les); G = the stage
 * object the Shooting Range uses, which the lesson borrows so the game's own guns, cover and HUD work.
 */
/** The three rails the cutouts ride: the rail's height (y), its left and right ends (x0, x1), and the size of a cutout on it (s; nearer rails are bigger). */
const LES_LANES=[{y:94,x0:40,x1:194,s:1.45},{y:118,x0:28,x1:198,s:1.85},{y:146,x0:16,x1:202,s:2.35}];
/** The six outlaw cutouts: which rail (l), where on its swing it starts (ph), how fast and which way it moves (sp), and its colour (c). */
const LES_CUTS=[{l:0,ph:0.3,sp:1.0,c:'green'},{l:0,ph:3.4,sp:1.0,c:'yellow'},{l:1,ph:1.6,sp:-0.8,c:'blue'},{l:1,ph:4.6,sp:-0.8,c:'red'},{l:2,ph:0.9,sp:0.6,c:'orange'},{l:2,ph:4.0,sp:0.6,c:'purple'}];
/** The power-ups hanging over the room for this lesson (each lesson sets its own), and where they hang (screen x positions, and the height). */
let LES_TOK=['gold','deadeye','star','time','health'];const LES_TOKX=[300,370,440,510,580],LES_TOKY=150;
/**
 * A tiny 3 × 5 pixel font for the room's painted signs: each letter is 15 ones and zeros, read left to right, top to
 * bottom (1 = a pixel). E.g. 'I' = 111 / 010 / 010 / 010 / 111.
 */
const LES_F3={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',' ':'000000000000000'};
/**
 * Smitty's lines for the six-shooter lesson (other lessons override some in LES_DEF). Naming:
 *   t_<task>  explains a task when it comes up        a_<task>  asks about a task you did early ("Did you get how that works?")
 *   x_<task>  explains it if you answer "Explain it"   _pc / _tc  versions for computer (keyboard and mouse) and touch
 *   warn: shouted if you aim at him; nice: praise when a task is done in order.
 */
const LES_SAY={
 intro:'Welcome to my back room. Six-shooter lesson, on the house.',
 list:'Here\u2019s your list. Any order you like. I\u2019ll walk you through it from the top.',
 warn:['Careful!','Shoot the outlaws!','Watch your aim!'],
 hostage:'Watch the hostage!',
 redo:'Want another go at that one? Sure thing.',
 done:'That\u2019s the six-shooters. You\u2019re a natural. Here\u2019s your certificate.',
 t_flip:'First: flip every outlaw. I\u2019ll keep \u2019em moving.',
 t_rs:'Next: reload, then swap weapons. I lent you a shotgun to try.',
 t_de:'Fresh targets! Now flip \u2019em all in a single Dead-eye.',
 t_cover_pc:'Cover next. W ducks behind the wall, W again pops you out. S pops you straight out in Dead-eye.',
 t_cover_tc:'Cover next. Tap Hide to duck, Pop out to come back up. The Dead-eye button pops you out in slow motion.',
 t_pu:'Last one: shoot each power-up hanging up there and see what it does.',
 t_swap:'You carry two weapons into a fight. Swap to your six-shooters, then swap back.',a_swap:'You already swapped. Did you get how that works?',
 x_swap_pc:'Q, the mouse wheel or the swap button changes weapons. It takes a moment, so swap before you need it.',x_swap_tc:'The swap button changes weapons. It takes a moment, so swap before you need it.',
 nice:['Nice shootin\u2019!','That\u2019s the way!','Well done, partner!','Right on the money!'],
 a_flip:'You already flipped \u2019em all. Did you get how that works?',a_rs:'You already reloaded and swapped. Did you get how that works?',
 a_de:'You already did the Dead-eye. Did you get how that works?',a_cover:'You already used your cover. Did you get how that works?',a_pu:'You already shot the power-ups. Did you get what they do?',
 x_flip:'Each gun does 1 damage; fire both together for 2. Six shots in each.',
 x_rs:'Reloading puts bullets back one at a time, and both guns can reload together. Swap to carry two weapons into a fight.',
 // the same lines without Dead-eye (_nd = no Dead-eye), used while it's switched off; each has its own, shorter clip
 t_cover_pc_nd:'Cover next. W ducks behind the wall, W again pops you out.',t_cover_tc_nd:'Cover next. Tap Hide to duck, Pop out to come back up.',
 x_cover_nd:'In cover nothing can hit you, but you can\u2019t shoot.',x_pu_nd:'Golden bullets hit for 3, the star\u2019s extra score, the clock speeds reloads, the heart heals.',
 x_de:'Dead-eye slows the world down. It burns the blue bar, so line up your shots fast.',
 x_cover:'In cover nothing can hit you, but you can\u2019t shoot. Pop out in Dead-eye to get the jump on \u2019em.',
 x_pu:'Golden bullets hit for 3, Dead-eye gives you a bar, the star\u2019s extra score, the clock speeds reloads, the heart heals.'};
/** The six-shooter lesson's checklist: k = the task's code name (used to find its lines and to tick it off), t = what the checklist says. */
const LES_TASKS=[{k:'flip',t:'Flip every outlaw'},{k:'rs',t:'Reload, then swap weapons'},{k:'de',t:'Dead-eye: flip them all in one go'},{k:'cover',t:'Cover: duck, pop out, Dead-eye pop'},{k:'pu',t:'Shoot each power-up'}];
// each weapon's lesson: its checklist, facts, power-ups and Smitty's lines (lines it doesn't set come from LES_SAY)
/*
 * Each lesson's set-up, by weapon:
 *   name   the checklist's title          facts  the one-line summary under it
 *   tasks  the checklist                  tok    the power-ups hanging up
 *   slots  the weapons you're handed (the second slot is a loaner if null)
 *   say    Smitty's lines for this lesson, overriding LES_SAY (any line not set here comes from LES_SAY)
 */
const LES_DEF={
 six:{name:'Six-shooter',facts:'6 + 6 shots \u00b7 1 damage, 2 with both \u00b7 reload 1 at a time',tasks:LES_TASKS,tok:['gold','deadeye','star','time','health'],slots:['six',null],say:{}},
 shotgun:{name:'Shotgun',facts:'2 shells \u00b7 2 damage to everything in the circle \u00b7 shells come back 1 at a time',
  tasks:[{k:'two',t:'Flip two with one blast'},{k:'sgrel',t:'Reload both shells'},{k:'hostage',t:'Flip them all, but miss Daisy'},{k:'knock',t:'Knock one cutout into another'},{k:'swap',t:'Swap weapons, then swap back'},{k:'cover',t:'Cover: duck, pop out, Dead-eye pop'},{k:'pu',t:'Shoot each power-up'}],
  tok:['amS','deadeye','star','time','health'],slots:['shotgun','six'],
  say:{intro:'Shotgun lesson, on the house. Everything inside that circle gets it.',done:'That\u2019s the shotgun. Mind who\u2019s in your circle. Here\u2019s your certificate.',
   t_two:'Wait till two line up close, then flip \u2019em both with one blast.',t_sgrel:'Two shells is all she holds. Reload \u2019em, they go back in one at a time.',
   t_hostage:'That\u2019s Daisy out there, a cardboard one. Flip every outlaw and don\u2019t you touch her.',
   a_two:'You already got two with one blast. Did you get how the circle works?',a_sgrel:'You already reloaded her. Did you get how that works?',a_hostage:'You already cleared them and missed Daisy. Did you get why?',
   x_two:'Anything inside the circle takes 2 damage. Line up outlaws that stand close together.',x_sgrel:'Right-click or R puts the shells back one at a time. Empty, she reloads by herself.',
   x_hostage:'The circle hits folks too. Wait till the hostage is clear before you pull the trigger.',x_pu:'The shell box puts more shells in your bank. The rest work like with your six-shooters.',
   t_knock:'Big hits knock \u2019em flying. Flip one right next to another and it takes his neighbour down too.',a_knock:'You already knocked one into another. Did you see how?',x_knock:'When two ride close on the same rail, the one you hit swings into the other. Same with outlaws out there.'}},
 rifle:{name:'Rifle',facts:'5 rounds \u00b7 3 damage \u00b7 work the bolt after each shot \u00b7 the bullet goes through everyone in line',
  tasks:[{k:'rf3',t:'Flip three, waiting for the bolt each time'},{k:'scope',t:'Hold to scope, then flip one'},{k:'scope2',t:'Stay scoped: fire twice in one scope'},{k:'line',t:'Two in a line with one bullet'},{k:'rfrel',t:'Reload: rounds go in one by one'},{k:'swap',t:'Swap weapons, then swap back'},{k:'cover',t:'Cover: duck, pop out, Dead-eye pop'},{k:'pu',t:'Shoot each power-up'}],
  tok:['amR','deadeye','star','time','health'],slots:['rifle','six'],
  say:{intro:'Rifle lesson, on the house. One bullet, and it don\u2019t stop at the first fella.',done:'That\u2019s the rifle. Patience and a straight line. Here\u2019s your certificate.',
   t_rf3:'Flip three. After every shot you work the bolt, so wait for it.',
   t_scope_pc:'Now hold the mouse button to look down the scope, and let go to fire. The longer you hold, the more it sways.',
   t_scope_tc:'Now hold your finger down to look down the scope. Drag to aim, let go to fire. The longer you hold, the more it sways.',
   t_scope2_pc:'You don\u2019t have to lower it. Stay in the scope, wait for the bolt, and fire again. It only comes down when your arms tire, or you lower it or reload.',
   t_scope2_tc:'You don\u2019t have to lower it. Stay in the scope, wait for the bolt, then tap anywhere to fire again. Drag to nudge your aim.',
   a_scope2:'You already fired twice in one scope. Did you get how that works?',x_scope2:'The scope stays up between shots. Wait for the gold bolt ring, then fire again. Tired arms or a reload bring it down.',
   t_line:'Here\u2019s the trick. Wait till two line up, one behind the other, and put one bullet through both.',
   t_rfrel:'Reload her. The rounds go in one at a time, five of \u2019em.',
   a_rf3:'You already flipped three. Did you see the bolt work?',a_scope:'You already used the scope. Did you get how it sways?',a_line:'You already got two in a line. Did you see how?',a_rfrel:'You already reloaded her. Did you get how that works?',
   x_rf3:'Each shot does 3 damage, then you work the bolt. Fire again once the gold ring fills.',
   x_scope:'The scope zooms right in. It\u2019s steady at first, then your arms tire and it sways. Fire while the ring is green.',
   x_line:'The bullet goes right through. Everyone behind your aim gets hit, and out there each extra outlaw pays a bonus.',
   x_rfrel:'Right-click or R starts it, and the rounds go in one by one. Run her empty and she reloads by herself.',
   x_rfrel_tc:'Tap the reload corner and the rounds go in one by one. Run her empty and she reloads by herself.',
   x_pu:'The cartridge box puts more rounds in your bank. The rest work like with your six-shooters.'}},
 bow:{name:'Bow and arrows',facts:'Arrows from your bank \u00b7 hold to draw: \u00d71, \u00d72 freezes, \u00d73 pierces \u00b7 nocks the next arrow by itself',
  tasks:[{k:'b1',t:'Quick shot: flip one with a \u00d71'},{k:'b2',t:'Draw to \u00d72 and flip one'},{k:'b3',t:'Full draw \u00d73: pierce two in a line'},{k:'bcov',t:'Draw in cover, pop out, let go'},{k:'swap',t:'Swap weapons, then swap back'},{k:'pu',t:'Shoot each power-up'}],
  tok:['amA','deadeye','star','time','health'],slots:['bow','six'],
  say:{intro:'Bow lesson, on the house. Quiet as a church mouse, and it hits harder the longer you draw.',done:'That\u2019s the bow. Steady hands, full draw. Here\u2019s your certificate.',
   t_b1_pc:'Start easy. A quick click looses a \u00d71 arrow. Flip one.',t_b1_tc:'Start easy. A quick tap looses a \u00d71 arrow. Flip one.',
   t_b2_pc:'Now hold the mouse button to draw. Past the first line it\u2019s a \u00d72: double damage, and it freezes an outlaw in his boots. Let go to fire.',
   t_b2_tc:'Now hold your finger down to draw. Past the first line it\u2019s a \u00d72: double damage, and it freezes an outlaw in his boots. Lift to fire.',
   t_b3:'Draw all the way for a \u00d73. That arrow goes clean through. Wait till two line up and get \u2019em both.',
   t_bcov_pc:'Here\u2019s the bow\u2019s secret. Duck with W, start your draw behind the wall, press W to pop out still holding, then let go.',
   t_bcov_tc:'Here\u2019s the bow\u2019s secret. Tap Hide, start your draw behind the wall, tap Pop out with your other hand, then lift.',
   a_b1:'You already flipped one with a quick shot. Did you get how that works?',a_b2:'You already hit with a \u00d72. Did you get how the draw works?',a_b3:'You already pierced two. Did you see how?',a_bcov:'You already drew in cover. Did you get how that works?',
   x_b1:'A quick shot does 1 damage. The next arrow nocks by itself, so give it a moment.',
   x_b2:'The longer you draw, the harder it hits. \u00d72 is double damage, and out there it freezes the outlaw for a spell.',
   x_b3:'A full \u00d73 is triple damage. It pierces everybody lined up behind your aim, and freezes \u2019em too.',
   x_bcov:'Behind cover nothing can hit you, so draw there. Pop out with the arrow already back and let it fly.',
   x_pu:'The quiver puts more arrows in your bank. The rest work like with your six-shooters.'}},
 gatling:{name:'Gatling gun',facts:'10 rounds a second \u00b7 hold to spin up (1 s) \u00b7 overheats after 10 s of fire \u00b7 no cover while firing',
  tasks:[{k:'gspin',t:'Hold to spin up, then flip one'},{k:'gsweep',t:'Sweep: flip three in one burst'},{k:'gcool',t:'Heat past halfway, then let go to cool'},{k:'swap',t:'Swap weapons, then swap back'},{k:'cover',t:'Cover: duck, pop out, Dead-eye pop'},{k:'pu',t:'Shoot each power-up'}],
  tok:['berserk','deadeye','star','time','health'],slots:['gatling','six'],
  say:{intro:'Gatling lesson, on the house. She eats outlaws for breakfast, if you mind her temper.',done:'That\u2019s the Gatling. Short bursts, cool head. Here\u2019s your certificate.',
   t_gspin_pc:'Hold the mouse button down. She takes a couple of seconds to spin up, then she don\u2019t stop. Flip one.',
   t_gspin_tc:'Hold your finger down. She takes a couple of seconds to spin up, then she don\u2019t stop. Flip one.',
   t_gsweep:'Now keep holding and sweep across the rails. Flip three in one burst. The gold ring follows your aim, a touch behind.',
   t_gcool:'Watch the heat bar. Fire till it\u2019s past halfway, then let go and let her cool. Ten seconds straight and she locks up.',
   t_cover_pc_nd:'Cover next. She won\u2019t let you duck while she\u2019s firing, so let go first. W ducks, W pops you out.',
   t_cover_tc_nd:'Cover next. She won\u2019t let you duck while she\u2019s firing, so lift first. Tap Hide to duck, Pop out to come up.',
   t_cover_pc:'Cover next. She won\u2019t let you duck while she\u2019s firing, so let go first. W ducks, W pops you out, S pops out in Dead-eye.',
   t_cover_tc:'Cover next. She won\u2019t let you duck while she\u2019s firing, so lift first. Tap Hide to duck, Pop out to come up, Dead-eye pops you out slow.',
   over:'Overheated! Now you wait till she cools all the way. Let go sooner next time.',
   a_gspin:'You already got her spinning. Did you get how that works?',a_gsweep:'You already flipped three in one burst. Did you see how?',a_gcool:'You already cooled her down. Did you get how the heat works?',
   x_gspin:'Hold to spin up, about two seconds, then it\u2019s ten rounds a second. Let go and she spins down.',
   x_gsweep:'Each round does 1 damage. Out there a fella shot past zero gets riddled, and he only drops when your ring leaves him or you stop.',
   x_gcool:'Firing heats her up. Let go and she cools on her own. Hit the top and she\u2019s locked till she\u2019s stone cold.',
   x_pu:'Each Berserk takes a hit for you, and you can hold three. Out there the Gatling gets it instead of golden bullets and belts. The rest work like with your six-shooters.'}},
 daggers:{name:'Smoke & Daggers',facts:'5 daggers in each hand on ropes \u00b7 1 damage, pins outlaws \u00b7 Retract pulls them back \u00b7 smoke freezes time for 3 s',
  tasks:[{k:'dthrow',t:'Throw daggers: flip three'},{k:'dret',t:'Retract every dagger'},{k:'dsmoke',t:'Smoke bomb: mark three, let them fly'},{k:'dde',t:'Dead-eye: mark three, let them fly'},{k:'swap',t:'Swap weapons, then swap back'},{k:'pu',t:'Shoot each power-up'}],
  tok:['smoke','deadeye','star','time','health'],slots:['daggers','six'],
  say:{intro:'Smoke & Daggers lesson, on the house. Ten blades on ropes, and a little trick with time.',done:'That\u2019s Smoke & Daggers. Slicker than a greased weasel. Here\u2019s your certificate.',
   t_dthrow_pc:'Click to throw. Your hands take turns, five daggers each. Flip three.',t_dthrow_tc:'Tap to throw. Your hands take turns, five daggers each. Flip three.',
   t_dret_pc:'They\u2019re on ropes. Press R to pull every one back. It works from cover too.',
   t_dret_tc:'They\u2019re on ropes. Tap the corner that says Retract to pull every one back. It works from cover too.',
   t_dsmoke_pc:'Now the smoke. Press D or click the bomb button. When time freezes, click three of \u2019em to drop markers. When it ends, they all fly at once.',
   t_dsmoke_tc:'Now the smoke. Tap the bomb button. When time freezes, tap three of \u2019em to drop markers. When it ends, they all fly at once.',
   t_dde_pc:'Dead-eye works the same way. Hold Space, mark three, and they fly when it ends.',t_dde_tc:'Dead-eye works the same way. Tap Dead-eye, mark three, and they fly when it ends.',
   a_dthrow:'You already flipped three with your daggers. Did you get how that works?',a_dret:'You already pulled \u2019em back. Did you get how that works?',a_dsmoke:'You already did the smoke trick. Did you get how it works?',a_dde:'You already marked \u2019em in Dead-eye. Did you get how that works?',
   x_dthrow:'Each dagger does 1 damage and pins an outlaw. A pinned fella can\u2019t move or hide, but he can still shoot.',
   x_dret:'Out of daggers? Retract. They all come back on their ropes, and pulling \u2019em out of outlaws can shake loose a power-up.',
   x_dsmoke:'The bomb lands on a clear patch, burns two seconds, then freezes time for three. Up to ten markers, as many as the daggers in your hands.',
   x_dde:'In Dead-eye your clicks drop markers instead of throwing. When the bar runs out, every marked dagger flies.',
   x_pu:'The smoke bomb power-up gives you one more bomb. The rest work like with your six-shooters.'}}};
/** The small 320 × 180 canvas the room is drawn on (made once). imageSmoothingEnabled = false keeps it pixel-sharp when scaled up. */
const LES_LC=(()=>{const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return c})();
/** Cutout pictures already made, by colour (made once each). */
const LES_IMG={};
/** True if this weapon has a lesson. */
function lessonReady(k){return !!LES_DEF[k]}
/** Returns a pixel-block painter for a canvas: R(x, y, w, h, colour), rounding to whole pixels (and skipping a missing colour). */
function lesR(g){return(x,y,w,h,col)=>{if(!col)return;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}}
/**
 * Fills a polygon pixel-row by pixel-row, so its edges stay crisp pixel art (the canvas's own fill would blur them).
 * For each row, it finds where the polygon's edges cross the row's middle, sorts those points, and fills between each pair.
 */
function lesPoly(g,pts,col){g.fillStyle=col;const ys=pts.map(p=>p.y),y0=Math.max(0,Math.ceil(Math.min(...ys))),y1=Math.min(179,Math.floor(Math.max(...ys)));for(let y=y0;y<=y1;y++){const xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a.y<=y+0.5&&b.y>y+0.5)||(b.y<=y+0.5&&a.y>y+0.5))xs.push(a.x+(y+0.5-a.y)/(b.y-a.y)*(b.x-a.x))}xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2){const xa=Math.round(xs[i]),xb=Math.round(xs[i+1]);if(xb>xa)g.fillRect(xa,y,xb-xa,1)}}}
/** Paints text in the tiny 3 × 5 font (LES_F3), 4 pixels per letter. Unknown characters are blank. */
function lesText(R,s,x,y,col){let cx=x;for(const ch of s){const f=LES_F3[ch]||LES_F3[' '];for(let i=0;i<15;i++)if(f[i]==='1')R(cx+(i%3),y+Math.floor(i/3),1,1,col);cx+=4}}
/**
 * A plywood cutout of an outlaw: his standing picture with a wooden outline. Drawn by first stamping his shape one
 * pixel down-right in plywood colour ('source-in' paints the colour only where his picture has pixels), then the
 * picture itself on top, which leaves a 1-pixel wooden edge. Made once per colour.
 */
function lesCutImg(col){if(LES_IMG[col])return LES_IMG[col];const src=SP.enemy[col].stand,c=document.createElement('canvas');c.width=src.width+1;c.height=src.height+1;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src,1,1);g.globalCompositeOperation='source-in';g.fillStyle='#c89a5a';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';g.drawImage(src,0,0);return LES_IMG[col]=c}
/** Where cutout i is along its rail at crank angle th: it swings smoothly from end to end (a sine wave) at its own speed and starting point. */
function lesCutX(i,th){const c=LES_CUTS[i],l=LES_LANES[c.l];return l.x0+(l.x1-l.x0)*(0.5+0.5*Math.sin(th*c.sp*0.5+c.ph))}
/** Daisy (the hostage cutout in the shotgun lesson) rides the middle rail the same way. */
function lesDaisyX(th){const l=LES_LANES[1];return l.x0+(l.x1-l.x0)*(0.5+0.5*Math.sin(th*-0.8*0.5+3.1))}
/** Daisy's hit box at crank angle th, in room pixels: { x, y, w, h }. */
function lesDaisyRect(th){const l=LES_LANES[1],s=l.s,img=SP.civ[0],w=img.width*s,h=img.height*s,x=lesDaisyX(th);return{x:x-w/2,y:l.y-6*s-h+s,w,h}}
/** Cutout i's hit box at crank angle th, in room pixels. Its feet sit on its rail; it's scaled by the rail's size. */
function lesCutRect(i,th){const c=LES_CUTS[i],l=LES_LANES[c.l],s=l.s,img=lesCutImg(c.c),w=img.width*s,h=img.height*s,x=lesCutX(i,th),top=l.y-6*s-h+s;return{x:x-w/2,y:top,w,h}}
// the back room, drawn at the game's pixel size (320x180) and scaled x3
/**
 * Draws the whole back room onto the small canvas, then scales it up 3×: plank walls, the two hanging lamps with soft
 * light, the rails, the cutouts (turning edge-on as they flip: st.flip 0 = up, 1 = flat), Daisy, the crank Smitty turns,
 * Smitty behind his counter with the steel shield that springs up, the painted signs, and the confetti and bunting
 * when you finish. st = what to draw this frame (crank angle, flips, Smitty's face, shield height...).
 */
function lesRoom(L_,st){const g=LES_LC.getContext('2d'),R=lesR(g),th=st.th;g.clearRect(0,0,320,180);
 for(let x=0;x<320;x+=10){R(x,0,10,96,(x/10)%2?'#7a5230':'#734c2c');R(x,0,1,96,'#5a3a1e')}R(0,16,320,5,'#4a2e1a');R(0,21,320,1,'#8a6238');
 for(const lx of [96,222]){R(lx,0,1,24,'#2a1c12');R(lx-4,24,9,7,'#3a3f46');R(lx-3,30,7,3,'#ffe9a8');g.fillStyle='rgba(255,226,150,0.05)';for(let r=12;r<60;r+=12){g.beginPath();g.arc(lx,40,r,0,7);g.fill()}}
 // the sign: FREE LESSONS, centred on a board long enough for it
 R(126,26,68,17,'#4a2c14');R(127,27,66,15,'#8a5a2b');R(127,27,66,1,'#a8743f');R(128,41,64,1,'#6e4420');lesText(R,'FREE LESSONS',160-24+1,32,'#3a2414');lesText(R,'FREE LESSONS',160-24,31,'#f6e7c8');R(129,26,1,1,'#c9a046');R(190,26,1,1,'#c9a046');
 // a round bullseye on the left wall
 R(18,32,30,30,'#6e4420');R(19,33,28,28,'#8a5a2b');const rings=[[13,'#f6ecd6'],[11,'#d6332a'],[8,'#f6ecd6'],[5,'#d6332a'],[2,'#f6ecd6']];for(const [r,c] of rings){g.fillStyle=c;for(let y=-r;y<=r;y++){const hw=Math.round(Math.sqrt(r*r-y*y));g.fillRect(33-hw,47+y,hw*2,1)}}R(32,46,2,2,'#d6332a');R(28,40,1,1,'#3a2414');R(37,51,1,1,'#3a2414');
 for(let x=0;x<320;x+=24){g.drawImage(SP.p.hay,x,74,24,16);g.drawImage(SP.p.hay,x+12,62,24,16)}
 R(0,96,320,84,'#c8a070');for(let k=0;k<90;k++)R((k*47)%320,98+(k*31)%80,2,1,k%3?'#b8905e':'#d8b484');
 LES_LANES.forEach((l,i)=>{for(let x=l.x0-8;x<=l.x1+8;x+=9)R(x,l.y-1,3+i,3+i,'#6e4420');R(l.x0-10,l.y-1,l.x1-l.x0+20,1,'#9aa0a8');R(l.x0-10,l.y+1+i,l.x1-l.x0+20,1,'#5a5f66');
  for(const px of [l.x0-12,l.x1+12]){R(px-2-i,l.y-3-i,5+i*2,5+i*2,'#3a3f46');R(px-1,l.y-2-i,2,2,'#9aa0a8')}R(l.x0-12,l.y-3-i,l.x1-l.x0+24,1,'#c9a46a')});
 // power-ups hanging on strings from the beam
 for(let i=0;i<LES_TOK.length;i++){if(st.tok[i])continue;const tx=LES_TOKX[i]/3,ty=LES_TOKY/3+Math.sin(st.t*2+i)*1.5;R(Math.round(tx),22,1,Math.round(ty-22-8),'#c9a46a')}
 // the crank wheel, its ropes to the pulleys
 const wx=304,wy=104,wr=14;R(298,104,4,66,'#5a3a1c');R(308,104,4,66,'#5a3a1c');R(294,166,22,6,'#4a2c14');
 g.strokeStyle='#c9a46a';g.lineWidth=1;LES_LANES.forEach((l,i)=>{g.beginPath();g.moveTo(l.x1+12,l.y-3-i);g.lineTo(wx-3,wy-wr+4+i*3);g.stroke()});
 g.fillStyle='#8a5a2b';g.beginPath();g.arc(wx,wy,wr,0,7);g.fill();g.fillStyle='#c89a5a';g.beginPath();g.arc(wx,wy,wr-2,0,7);g.fill();g.fillStyle='#8a5a2b';g.beginPath();g.arc(wx,wy,wr-4,0,7);g.fill();
 for(let k=0;k<6;k++){const a=th+k*Math.PI/3,c=Math.cos(a),s=Math.sin(a);lesPoly(g,[{x:wx+c*1.5-s*1.2,y:wy+s*1.5+c*1.2},{x:wx+c*(wr-3)-s*1.2,y:wy+s*(wr-3)+c*1.2},{x:wx+c*(wr-3)+s*1.2,y:wy+s*(wr-3)-c*1.2},{x:wx+c*1.5+s*1.2,y:wy+s*1.5-c*1.2}],'#c89a5a')}
 R(wx-2,wy-2,4,4,'#3a3f46');R(Math.round(wx+Math.cos(th)*(wr-3))-2,Math.round(wy+Math.sin(th)*(wr-3))-2,4,4,'#4a2c14');
 // the cutouts, far lane first: shot ones turn edge-on
 [0,1,2,3,4,5].sort((a,b)=>LES_CUTS[a].l-LES_CUTS[b].l).forEach(i=>{const c=LES_CUTS[i],l=LES_LANES[c.l],s=l.s,x=lesCutX(i,th),f=st.flip[i];
  R(Math.round(x-4*s),l.y-3*s,8*s,3*s,'#6e4420');R(Math.round(x-4*s),l.y-3*s,8*s,1,'#8a5a2b');R(Math.round(x-0.6*s),l.y-6*s,1.2*s,3*s,'#5a3a1c');
  const img=lesCutImg(c.c),w=img.width*s,h=img.height*s,top=l.y-6*s-h+s,sx=Math.cos(f*Math.PI/2);
  if(sx>0.12)g.drawImage(img,Math.round(x-w*sx/2),Math.round(top),Math.max(1,Math.round(w*sx)),Math.round(h));else{R(Math.round(x-1),Math.round(top+h*0.08),Math.max(2,Math.round(s*1.2)),Math.round(h*0.92),'#c89a5a');R(Math.round(x-1),Math.round(top+h*0.08),1,Math.round(h*0.92),'#e0b878')}});
 if(st.daisy){const l=LES_LANES[1],s=l.s,x=lesDaisyX(th),img=SP.civ[0],w=img.width*s,h=img.height*s,top=l.y-6*s-h+s,sx=Math.cos(st.daisy.f*Math.PI/2);R(Math.round(x-4*s),l.y-3*s,8*s,3*s,'#6e4420');R(Math.round(x-0.6*s),l.y-6*s,1.2*s,3*s,'#5a3a1c');
  if(sx>0.12)g.drawImage(img,Math.round(x-w*sx/2),Math.round(top),Math.max(1,Math.round(w*sx)),Math.round(h));else R(Math.round(x-1),Math.round(top+h*0.08),2,Math.round(h*0.92),'#c89a5a');if(sx>0.12){const pw=31,px=Math.round(x-pw/2),py=Math.round(top-9);R(px,py,pw,8,'#a8743f');R(px+1,py+1,pw-2,6,'#fff8ec');lesText(R,'HOSTAGE',px+2,py+2,'#c0392b')}if(st.daisy.hurt>0){g.fillStyle=`rgba(214,51,42,${st.daisy.hurt})`;g.fillRect(Math.round(x-w/2),Math.round(top),Math.round(w),Math.round(h))}}
 // Smitty at the crank, then his shield
 const lv=st.lever||0;R(310,122,8,14,'#3a3f46');R(311,123,6,12,'#5a5f66');{const a=-0.9+lv*1.8,hx=314+Math.sin(a)*13,hy=129-Math.cos(a)*13;g.strokeStyle='#2a2e34';g.lineWidth=2;g.beginPath();g.moveTo(314,129);g.lineTo(hx,hy);g.stroke();R(Math.round(hx)-2,Math.round(hy)-2,4,4,'#c0392b')}
 const sm=GS_CAST&&GS_CAST.smFace?GS_CAST.smFace(st.face||'n',st.arms):null;if(sm)g.drawImage(sm,234,92+(st.bob||0),68,72);
 if(st.shield>0){const top=Math.round(166-st.shield*56),x0=236;R(x0,top,62,166-top,'#6b727c');R(x0,top,62,2,'#9aa0a8');R(x0,top,2,166-top,'#8a9098');R(x0+60,top,2,166-top,'#4a4f56');for(let y=top+6;y<166;y+=14)for(const rx of [x0+5,x0+55])R(rx,y,2,2,'#c4c9d0');if(166-top>20){R(x0+18,top+8,26,6,'#3a3f46');R(x0+19,top+9,24,1,'#2a2e34')}}
 // the half-wall you shoot over; it rises when you duck
 {const cpM=coverPar(clamp(G.coverT,0,1),'mid',390,'room');L_.save();L_.imageSmoothingEnabled=false;L_.drawImage(LES_LC,0,-cpM,960,540);if(cpM)L_.drawImage(LES_LC,0,177,320,3,0,540-cpM-1,960,cpM+2);L_.restore();g.clearRect(0,0,320,180)} // cover parallax: the room so far, then the wall on its own
 const top=Math.round(166-st.cover*130);R(0,top,320,180-top,'#8a5a2b');for(let x=0;x<320;x+=16)R(x,top,1,180-top,'#6e4420');R(0,top,320,3,'#b07a44');R(0,top+3,320,1,'#5a3a1c');
 if(st.cover>0.5)for(let x=24;x<320;x+=64){R(x,top+20,8,8,'#9a6838');R(x+2,top+22,4,4,'#6e4420')}
 if(st.party){const P=st.party,k=st.pk;for(const b of P.B){const y=b.y+k*b.v,x=b.x+Math.sin(k*1.3+b.ph)*4;if(y>190)continue;g.strokeStyle='#e8dcc0';g.lineWidth=1;g.beginPath();g.moveTo(x,y+7);g.lineTo(x+Math.sin(k*2+b.ph)*2,y+20);g.stroke();for(let yy=-7;yy<=7;yy++){const hw=Math.round(5*Math.sqrt(1-(yy/7.5)**2));R(Math.round(x-hw),Math.round(y+yy),hw*2,1,b.c)}R(Math.round(x-2),Math.round(y-4),2,2,'rgba(255,255,255,0.6)');R(Math.round(x-1),Math.round(y+7),2,2,b.c)}
  for(const c of P.C){const y=c.y+k*c.v,x=c.x+Math.sin(k*3+c.ph)*5;if(y>182||y<-2)continue;R(Math.round(x),Math.round(y),Math.abs(Math.sin(k*6+c.ph))>0.5?2:1,1,c.c)}}
 L_.save();L_.imageSmoothingEnabled=false;L_.drawImage(LES_LC,0,0,960,540);L_.restore()}
// ---- state ----
/** A lesson with Dead-eye taken out while it's switched off: no Dead-eye tasks, a shorter cover task, and no Dead-eye power-up. */
function lesNoDeadEye(D){if(deadEyeOn())return D;return Object.assign({},D,{tasks:D.tasks.filter(x=>x.k!=='de'&&x.k!=='dde').map(x=>x.k==='cover'?{k:'cover',t:'Cover: duck, then pop out'}:x),tok:D.tok.filter(t=>t!=='deadeye')})}
/**
 * Starts a lesson for weapon k. o.back = what to do when you leave (default: back to Smitty's counter).
 *  - Loads the counter's sounds and the range's pictures; gives you 3 Dead-eye bars; stops the music.
 *  - Makes a fresh stage object G set up like the Shooting Range (12 hearts, no outlaws, out of cover), with your
 *    guns: the lesson's weapon and a loaner (another long gun you own, or the shotgun) to practise swapping.
 *  - G.range.les = the lesson's state S: the crank angle (th), each cutout's flip (flip = how far it's turned now,
 *    ft = where it's heading), which power-ups are shot (tok), the shield, the checklist (tasks: done / ok = done in
 *    order or confirmed / sub-steps), Daisy, the checklist pointer (ptr), what Smitty's saying, his queued opening
 *    lines, and the finish state. The daggers lesson starts with 9 smoke bombs.
 */
function startLesson(k,o){o=o||{};if(typeof ctrSndLoad==='function')ctrSndLoad();rangeSprites();if(!RUN)RUN={deadeye:1,total:0,stats:[]};RUN.deadeye=3;musicStop(0.8);
 G={i:-1,st:{name:'Back room',type:'range'},range:null,enemies:[],civs:[],cows:[],pickups:[],proj:[],crows:[],fx:[],pops:[],tracers:[],props:[],
  hp:12,score:0,kills:0,shots:0,hits:0,coverT:0,coverTarget:0,L:newGun(),R:newGun(),boss:null,phase:'range',shake:0,hurtT:0,hint:'',hintT:0,t:0,forceOut:false,chase:null,slow:false,smokes:null};
 const D=lesNoDeadEye(LES_DEF[k]||LES_DEF.six);const loaner=WLONG.find(w=>w!==k&&wOwned(w)&&wUnlocked())||'shotgun';G.W=makeW([D.slots[0],D.slots[1]||loaner]);G.W.cur=0;
 G.range={mode:'lesson',bottles:[],empty:[],hands:[],cans:[],mult:0,shards:[],lesson:-1,lt:0,deT:0,lives:3,time:60,cd:0,cdn:0,over:null,spitT:0,best:0,
  les:{k,back:o.back||(()=>openCounter({from:'menu'})),th:0,t:0,flip:[0,0,0,0,0,0],ft:[0,0,0,0,0,0],tok:D.tok.map(()=>0),shield:0,shT:0,shN:0,
   def:D,tasks:D.tasks.map(x=>({k:x.k,done:false,ok:false,sub:{}})),daisy:{f:0,ft:0,ph:2.2},ptr:-1,say:null,sayAt:0,face:'n',queue:[[D.say.intro||LES_SAY.intro,'smile'],[LES_SAY.list,'talk']],ask:null,card:null,resetAt:null,deSet:null,wasCover:0,lastCover:0,swapFrom:null,complete:null,saidUntil:0}};
 if(k==='daggers')G.smokeN=9;
 MODE='play';PAUSED=false}
// cont: a label for the button in the bubble ('Continue', 'Next task'); block: Smitty waits for it before moving on
/**
 * Smitty says a line in the lesson. face = his expression; instant = show it all at once (no typing). cont = the
 * label for the small continue arrow ('Continue'); block = he waits for you to press it before moving on.
 * saidUntil = how long he "talks" (at least 2.4 s, 0.06 s per character), for his mouth and the bubble.
 */
function lesSay(t,face,instant,cont,block){const S=G.range.les;S.cont=cont?{label:cont,block:!!block}:null;S.say=t;S.sayAt=instant?S.t-60:S.t;S.face=face||'talk';S.saidUntil=S.t+Math.max(2.4,t.length*0.06);if(typeof ctrVoice==='function')ctrVoice(t)}
/** You pressed continue: clears the waiting line, stops the "talking", and plays a click. */
function lesCont(S){if(!S.cont)return;const was=S.cont;S.cont=null;S.saidUntil=S.t;if(S.waitNext)S.waitNext=false;try{ctrPlay&&ctrPlay('next')}catch(e){}SFX.click&&SFX.click()}
// a quick shout (warnings, the hostage): it never replaces a line that's waiting for Continue, it pops up over Smitty instead
function lesShout(S,t){if(S.cont||S.ask!=null){pop(t,(234+34)*3,(92-4)*3,'#fff1b0',20);if(typeof ctrVoice==='function')ctrVoice(t);return}lesSay(t,'worried',true)}
/**
 * Finds the line for a key, most specific first: this lesson's computer/touch version, this lesson's line, then the
 * general computer/touch version, then the general line.
 */
function lesLine(k){const d=G&&G.range&&G.range.les?G.range.les.def.say:{};const q=k+(TOUCH?'_tc':'_pc'),nd=!deadEyeOn(),of=o=>(nd&&(o[q+'_nd']||o[k+'_nd']))||o[q]||o[k];return of(d)||of(LES_SAY)}
/** The checklist pointer: the first task not yet finished-and-confirmed (or -1 when everything's done). */
function lesPtr(S){return S.tasks.findIndex(x=>!(x.done&&x.ok))}
/** Stands every cutout back up. Unless quiet (or none were down), it plays a two-note chime and shows "Flip back!". clean = no hostage hit since. */
function lesReset(S,quiet){const any=S.ft.some(v=>v>=1);S.clean=true;for(let i=0;i<6;i++)S.ft[i]=0;if(!quiet&&any){tone(300,0.06,'square',0.06);setTimeout(()=>tone(420,0.06,'square',0.06),80);S.flipBack=S.t}}
/** True for tasks that need cutouts moving and standing (the crank turns, and knocked-down cutouts flip back up). */
function lesNeedsTargets(k){return k==='dthrow'||k==='dret'||k==='dsmoke'||k==='dde'||k==='gspin'||k==='gsweep'||k==='gcool'||k==='b1'||k==='b2'||k==='b3'||k==='bcov'||k==='scope2'||k==='flip'||k==='de'||k==='cover'||k==='two'||k==='hostage'||k==='knock'||k==='rf3'||k==='scope'||k==='line'}
/**
 * Ticks off task k (or sub-step `sub` of it: 'rs' needs reload and swap, 'cover' needs pop and Dead-eye pop).
 * If it was the task Smitty was on (ok), it plays a rising chime and he praises you; if you did it early, he'll ask
 * about it when the pointer reaches it.
 */
function lesMark(S,k,sub){const T=S.tasks.find(x=>x.k===k);if(!T)return;if(sub)T.sub[sub]=true;const full=k==='rs'?T.sub.reload&&T.sub.swap:k==='cover'?T.sub.pop&&(T.sub.depop||!deadEyeOn()):true;if(full&&!T.done){T.done=true;const cur=S.tasks[lesPtr(S)];T.ok=cur===T||lesPtr(S)===S.tasks.indexOf(T);if(T.ok){tone(990,0.08,'square',0.06);setTimeout(()=>tone(1320,0.12,'square',0.06),90);if(lesPtr(S)>=0&&S.tasks[S.ptr]===T&&!S.complete){const N=LES_SAY.nice;S.waitNext=true;lesSay(N[(S.niceI=(S.niceI||0)+1)%N.length],'smile',false,'Next task',true)}}else tone(880,0.06,'triangle',0.05)}}
// what Smitty does when the pointer moves: explain the task, or ask about one done early
function lesWalk(S){const p=lesPtr(S);if(p===S.ptr)return;S.ptr=p;if(p<0){lesFinish(S);return}const T=S.tasks[p];S.ask=null;
 if(T.done&&!T.ok){S.ask=p;lesSay(lesLine('a_'+T.k),'smile');return}
 if(lesNeedsTargets(T.k))lesReset(S,false);lesSay(lesLine('t_'+T.k),'talk',false,'Continue')}
/**
 * Everything's done: confetti and bunting (lesParty), the lever, the fanfare and a coin sound in sequence, the lesson
 * saved as passed (with the date), and Smitty's well-done line.
 */
function lesFinish(S){if(S.complete)return;S.complete={t0:S.t};S.party=lesParty();if(typeof ctrPlay==='function'){setTimeout(()=>ctrPlay('lever'),350);setTimeout(()=>ctrPlay('fanfare'),650)}setTimeout(()=>{try{SFX.coin()}catch(e){}},1150);SAVE.lessons=SAVE.lessons||{};SAVE.lessons[S.k]={done:true,at:Date.now()};try{persist()}catch(e){}lesSay(lesLine('done'),'smile')}
/**
 * The finishing party: 12 bunting flags (B) and 110 confetti pieces (C), each with a colour, a start position above
 * the top of the room, a sway offset (ph) and a fall speed (v). The positions come from simple arithmetic on i rather
 * than random numbers, so the tests see the same picture every time.
 */
function lesParty(){const B=[],C=[],cols=['#d6332a','#3f72c0','#f2c94c','#5a9a3a','#e07ab0','#f6ecd6'];for(let i=0;i<12;i++)B.push({x:12+i*17+(i*37)%11,y:-16-(i*23)%40,c:cols[i%cols.length],ph:i*1.7,v:34+(i*5)%14});for(let i=0;i<110;i++)C.push({x:(i*53)%300+4,y:-4-(i*29)%110,c:cols[i%cols.length],ph:i*0.9,v:48+(i*13)%30});return{B,C}}
/** Your answer when Smitty asks about a task done early: "Got it" moves on; "Explain it" makes him explain it first (and wait for continue). */
function lesAnswer(S,got){const T=S.tasks[S.ask];T.ok=true;S.ask=null;if(got){ctrPlay&&ctrPlay('next');S.ptr=-2}else{lesSay(lesLine('x_'+T.k),'talk',false,'Continue',true);S.ptr=-2}}
/**
 * Every frame of a lesson. dt = game time (slowed in Dead-eye); rdt = real time (for things that shouldn't slow down).
 * It: ages and clears effects; fades the hint; refills Dead-eye slowly; plays Smitty's queued lines, then walks down
 * the checklist; turns the crank while a task needs moving targets; moves each cutout's flip towards where it's
 * heading; raises the shield if you aim at Smitty (real time, so Dead-eye can't beat it); stands the cutouts back up
 * a moment after they're all down; and watches for each task being done: reloading and swapping, a Dead-eye that
 * takes down every cutout standing when it began, ducking and popping out, the shotgun reload, knock-overs, the rifle
 * reload and scope shots, the bow's draws, the daggers' throws, retracts and smoke, and the Gatling's spin, sweep
 * and cool-down.
 */
function lesUpdate(dt,rdt){const R=G.range,S=R.les;LES_TOK=S.def.tok;
 for(const f of G.fx)f.t+=rdt;G.fx=G.fx.filter(f=>f.t<(f.k==='boom'?0.6:0.35));for(const p of G.pops)p.t+=rdt;G.pops=G.pops.filter(p=>p.t<1.3);for(const t of G.tracers)t.t+=rdt;G.tracers=G.tracers.filter(t=>t.t<0.09);
 G.shake*=Math.pow(0.02,rdt);G.hurtT=0;G.hintT=Math.max(0,G.hintT-rdt);for(const p of G.pickups)p.t+=dt;G.pickups=G.pickups.filter(p=>p.t<p.life*tune('life'));
 S.t+=rdt;const now=S.t;if(!G.slow)RUN.deadeye=Math.min(3,RUN.deadeye+0.15*rdt);
 // Smitty's queued lines (intro), then the walk down the list
 if(S.queue.length&&!S.cont){const [t,f]=S.queue.shift();lesSay(t,f,false,'Continue',true)}
 if(!S.queue.length&&!S.waitNext&&!(S.cont&&S.cont.block)&&!(S.holdUntil&&now<S.holdUntil)&&!S.complete)lesWalk(S);
 const cur=S.ptr>=0?S.tasks[S.ptr]:null;
 // the crank turns while a task needs moving targets
 if(cur&&lesNeedsTargets(cur.k)&&!S.complete)S.th+=dt*1.3;
 for(let i=0;i<6;i++){const d=S.ft[i]-S.flip[i];S.flip[i]+=Math.sign(d)*Math.min(Math.abs(d),dt*4.5)}
 // shield: real time, so Dead-eye doesn't slow it
 if(!TOUCH&&!S.complete&&mx>=732&&mx<=880&&my>=292&&my<=498){S.shT=Math.max(S.shT,1.2);lesWarn(S)}
 S.shield=S.shT>0?Math.min(1,S.shield+rdt*9):Math.max(0,S.shield-rdt*2.5);if(S.shT>0)S.shT=Math.max(0,S.shT-rdt);
 // all flipped: the flip task is done; with targets still needed, they flip back up
 const allFlipped=S.ft.every(v=>v>=1);
 if(allFlipped&&!S.roundDone){S.roundDone=true;if(S.clean)lesMark(S,'hostage')}if(!allFlipped)S.roundDone=false;
 if(allFlipped){if(S.def.slots[0]==='six')lesMark(S,'flip');if(cur&&lesNeedsTargets(cur.k)&&!S.resetAt)S.resetAt=S.t+1.3}
 if(S.resetAt&&S.t>=S.resetAt){S.resetAt=null;lesReset(S);hint('Flip back!')}
 // reload and swap
 if(G.L.reloading||G.R.reloading)lesMark(S,'rs','reload');
 if(G.W){if(G.W.cur!==0)S.swapFrom=1;else if(S.swapFrom){S.swapFrom=0;lesMark(S,'rs','swap');lesMark(S,'swap')}}
 // Dead-eye: every cutout standing when it began goes down before it ends
 if(G.slow&&!S.deSet){S.deSet=S.ft.map((v,i)=>v<1?i:-1).filter(i=>i>=0);S.deStart=S.t}
 if(S.deSet&&S.deSet.length>=4&&S.deSet.every(i=>S.ft[i]>=1)){lesMark(S,'de');S.deSet=[]}
 if(!G.slow)S.deSet=null;
 // cover: duck and pop out, then pop out in Dead-eye
 if(G.coverT>0.85)S.wasCover=S.t;if(G.coverT<0.15&&S.wasCover&&S.t-S.wasCover<4){lesMark(S,'cover','pop');if(G.slow)lesMark(S,'cover','depop')}
 if(G.slow&&S.wasCover&&S.t-S.wasCover<1.2)lesMark(S,'cover','depop');
 {const d=S.daisy,dd=d.ft-d.f;d.f+=Math.sign(dd)*Math.min(Math.abs(dd),dt*4.5);if(S.daisyBack&&S.t>=S.daisyBack){d.ft=0;S.daisyBack=null}}
 if(G.W&&G.W.sg){if(G.W.sg.rel)S.sawRel=true;else if(S.sawRel&&G.W.sg.shells>=2){S.sawRel=false;lesMark(S,'sgrel')}}
 if(S.knockQ&&S.knockQ.length){for(const q of S.knockQ.filter(q=>S.t>=q.t)){if(S.ft[q.i]<1){S.ft[q.i]=1;const r=lesCutRect(q.i,S.th);pop('Knocked over!',(r.x+r.w/2)*3,r.y*3-10,'#fff1b0',18);try{noise(0.1,600,0.12);tone(160,0.08,'square',0.06)}catch(e){}lesMark(S,'knock')}}S.knockQ=S.knockQ.filter(q=>S.t<q.t)}
 if(G.W&&G.W.rf&&S.def.slots[0]==='rifle'){if(G.W.rf.rel)S.sawRfRel=true;else if(S.sawRfRel){S.sawRfRel=false;if(G.W.rf.n>=5)lesMark(S,'rfrel')}}
 if(typeof RS!=='undefined'){if(RS.on){S.scopeT=S.t;if(!S.wasScoped)S.sessShots=0}S.wasScoped=RS.on}
 if(G.W&&G.W.bw&&curW()==='bow'){const b=G.W.bw;if(b.st==='draw'&&G.coverT>0.85)S.bcov=true;if(b.st==='loose'&&S.bPrev!=='loose'&&S.bcov)lesMark(S,'bcov');if(b.st==='nock'||(b.st==='ready'&&S.bPrev==='draw'))S.bcov=false;S.bPrev=b.st}
 if(G.W&&G.W.dg&&curW()==='daggers'){const st=G.W.dg;if(st.ret&&!S.dRetWas)lesMark(S,'dret');S.dRetWas=!!st.ret;const sm=G.smoke&&G.smoke.ph==='freeze';if(st.marks.length>=3){if(sm)S.dSm=true;else if(G.slow)S.dDe=true}if(!sm&&S.dSm){S.dSm=false;lesMark(S,'dsmoke')}if(!G.slow&&S.dDe){S.dDe=false;lesMark(S,'dde')}}
 for(const p of G.pops)if(!p.lesMv&&(p.txt==='Overheated!'||p.txt==='Cooled down')){p.lesMv=1;p.y=236}
 if(G.W&&G.W.gt&&curW()==='gatling'){const st=G.W.gt;if((st.fireT||0)>0.25||!st.held)S.burst=0;if(st.hot&&!S.gWasHot){S.gHalf=false;lesShout(S,lesLine('over'))}S.gWasHot=st.hot;if(st.heat>=0.5&&!st.hot)S.gHalf=true;if(S.gHalf&&!st.held&&!st.hot&&st.heat<=0.15){S.gHalf=false;lesMark(S,'gcool')}}
 lesDagFollow(S);
 if(S.clean==null)S.clean=true;
 if(S.tok.every(Boolean))lesMark(S,'pu');
 if(S.card&&now-S.card.t0>2.6)S.card=null}
/** Daisy was hit: she flips down for a moment, the lesson isn't "clean" any more, and Smitty shouts "Watch the hostage!". */
function lesDaisyHit(S){if(S.daisy.ft>0)return;S.daisy.ft=1;S.daisy.hurtT=S.t+0.6;S.clean=false;S.daisyBack=S.t+1.2;S.warnNext=S.t+2.6;lesShout(S,LES_SAY.hostage);try{tone(330,0.15,'square',0.08,180)}catch(e){}}
// a shotgun blast in the lesson: everything inside the circle (cutouts, power-ups, Daisy; Smitty gets his shield)
/**
 * Shotgun lesson: a cutout that's hit can knock over the next one on the same rail if they're close together. Any
 * neighbour within reach is queued to fall 0.16 s later (knockQ), so it looks like a chain reaction.
 */
function lesKnockCheck(S,i){if(S.def.slots[0]!=='shotgun')return;const c=LES_CUTS[i],xi=lesCutX(i,S.th);S.knockQ=S.knockQ||[];for(let j=0;j<6;j++){if(j===i||S.ft[j]>=1||LES_CUTS[j].l!==c.l)continue;if(Math.abs(lesCutX(j,S.th)-xi)<36*LES_LANES[c.l].s/1.8&&!S.knockQ.some(q=>q.i===j))S.knockQ.push({i:j,t:S.t+0.16,from:i})}}
/**
 * A shotgun blast at (x, y), radius R, in the lesson: hits every power-up near the centre, raises Smitty's shield if
 * he's inside the circle, hits Daisy if she is, and flips every cutout inside. Two or more cutouts in one blast ticks
 * "Flip two with one blast". Returns how many things it hit.
 */
function lesSgHit(x,y,R){const S=G.range.les;LES_TOK=S.def.tok;let n=0,cuts=0;const inC=r=>sgIn({x:r.x*3,y:r.y*3,w:r.w*3,h:r.h*3},x,y,R);
 for(let i=0;i<LES_TOK.length;i++){if(S.tok[i])continue;if(Math.hypot(x-LES_TOKX[i],y-(LES_TOKY+Math.sin(S.t*2+i)*4.5))<=R*0.55){S.tok[i]=1;applyPickup(LES_TOK[i],LES_TOKX[i],LES_TOKY-30);S.card={tp:LES_TOK[i],t0:S.t};n++}}
 if(inC({x:244,y:96,w:50,h:70})){S.shT=2.6;lesWarn(S,true)}
 if(S.def.slots[0]==='shotgun'&&inC(lesDaisyRect(S.th)))lesDaisyHit(S);
 const hitNow=[];for(let i=0;i<6;i++){if(S.ft[i]>=1)continue;if(inC(lesCutRect(i,S.th))){S.ft[i]=1;cuts++;n++;hitNow.push(i)}}for(const i of hitNow)lesKnockCheck(S,i);
 if(cuts){try{noise(0.1,900,0.12);tone(200,0.07,'square',0.06)}catch(e){}}if(cuts>=2)lesMark(S,'two');return n}
/** Smitty shouts a warning ("Careful!", "Shoot the outlaws!"...), taking turns, at most every 2.6 s unless forced. */
function lesWarn(S,force){if(!force&&S.t<(S.warnNext||0))return;S.warnNext=S.t+2.6;const L_=LES_SAY.warn;lesShout(S,L_[(S.warnI=(S.warnI||0)+1)%L_.length])}
/**
 * A single shot at (x, y) in the lesson (six-shooters, daggers, Gatling rounds, arrows). In order: a power-up; Smitty
 * (the shield springs up and the shot sparks off it); the raised shield; Daisy (shotgun lesson); then the cutouts,
 * nearest rail first (so a near cutout blocks one behind it). A hit cutout flips, and the weapon's own tasks are
 * counted (dagger hits, Gatling bursts, bow draws). Returns true if it hit something that counts.
 */
function lesHit(x,y){const R=G.range,S=R.les;LES_TOK=S.def.tok;const nx=x/3,ny=y/3;
 for(let i=0;i<LES_TOK.length;i++){if(S.tok[i])continue;if(Math.hypot(x-LES_TOKX[i],y-(LES_TOKY+Math.sin(S.t*2+i)*4.5))<30+(typeof HITPAD!=='undefined'?HITPAD:0)){S.tok[i]=1;const tp=LES_TOK[i];applyPickup(tp,LES_TOKX[i],LES_TOKY-30);S.card={tp,t0:S.t};return true}}
 // Smitty: the shield pops up at once and stays up a few seconds
 const pad=TOUCH?14:0;if(nx>=244-pad&&nx<=294+pad&&ny>=96-pad&&ny<=166){S.shT=2.6;lesWarn(S,true);try{tone(1800,0.05,'square',0.08);tone(2400,0.12,'triangle',0.06,900)}catch(e){}G.fx.push({k:'spark',x,y,t:0});return false}
 if(S.shield>0.5&&nx>=236&&nx<=298&&ny>=166-S.shield*56)return false;
 if(S.def.slots[0]==='shotgun'){const r=lesDaisyRect(S.th);if(nx>=r.x&&nx<=r.x+r.w&&ny>=r.y&&ny<=r.y+r.h&&S.daisy.ft<1){lesDaisyHit(S);return true}}
 const order=[0,1,2,3,4,5].sort((a,b)=>LES_CUTS[b].l-LES_CUTS[a].l);
 for(const i of order){if(S.ft[i]>=1)continue;const r=lesCutRect(i,S.th);if(nx>=r.x&&nx<=r.x+r.w&&ny>=r.y&&ny<=r.y+r.h){S.ft[i]=1;LES_LASTCUT={i,u:(nx-(r.x+r.w/2))/r.w,v:(ny-r.y)/r.h};lesKnockCheck(S,i);if(G.W&&curW()==='daggers'){S.dHits=(S.dHits||0)+1;if(S.dHits>=3)lesMark(S,'dthrow')}if(G.W&&curW()==='gatling'){S.burst=(S.burst||0)+1;lesMark(S,'gspin');if(S.burst>=3)lesMark(S,'gsweep')}if(G.W&&curW()==='bow'){const c=G.W.bw.charge;lesMark(S,c>=1?'b3x':c>=1/3?'b2':'b1')}try{noise(0.08,900,0.1);tone(220,0.06,'square',0.06)}catch(e){}return true}}
 return false}
// a rifle bullet in the lesson goes through every cutout under the crosshair
/** Every standing cutout under the point (x, y), for shots that go through (rifle, full-draw arrows). */
function lesUnder(x,y){const S=G.range.les,nx=x/3,ny=y/3,o=[];for(let i=0;i<6;i++){if(S.ft[i]>=1)continue;const r=lesCutRect(i,S.th);if(nx>=r.x&&nx<=r.x+r.w&&ny>=r.y&&ny<=r.y+r.h)o.push(i)}return o}
/**
 * A rifle shot (or a full-draw arrow) at (x, y): hits a power-up if there's one there, sparks off Smitty's shield,
 * otherwise flips every cutout under the crosshair. Counts towards: 3 rifle hits, a scoped shot, two in a line,
 * two scoped shots in a row, and the bow's ×3 pierce. Returns { n: how many hit, list: them, if more than one }.
 */
function lesPierce(x,y){const S=G.range.les;LES_TOK=S.def.tok;const scoped=S.scopeT!=null&&S.t-S.scopeT<0.25;
 const nx=x/3,ny=y/3,hitTok=()=>{for(let i=0;i<LES_TOK.length;i++){if(S.tok[i])continue;if(Math.hypot(x-LES_TOKX[i],y-(LES_TOKY+Math.sin(S.t*2+i)*4.5))<30){S.tok[i]=1;applyPickup(LES_TOK[i],LES_TOKX[i],LES_TOKY-30);S.card={tp:LES_TOK[i],t0:S.t};return true}}return false};
 if(scoped&&RS.on){S.sessShots=(S.sessShots||0)+1;if(S.sessShots>=2)lesMark(S,'scope2')}
 if(hitTok())return{n:1,list:[]};
 if(nx>=244&&nx<=294&&ny>=96&&ny<=166){S.shT=2.6;lesWarn(S,true);try{tone(1800,0.05,'square',0.08)}catch(e){}G.fx.push({k:'spark',x,y,t:0});return{n:0,list:[]}}
 const L_=lesUnder(x,y);for(const i of L_)S.ft[i]=1;
 if(L_.length){try{noise(0.08,900,0.1);tone(180,0.08,'square',0.07)}catch(e){}S.rfHits=(S.rfHits||0)+L_.length;if(S.rfHits>=3)lesMark(S,'rf3');if(scoped)lesMark(S,'scope');if(L_.length>=2)lesMark(S,'line');if(G.W&&curW()==='bow'&&L_.length>=2)lesMark(S,'b3')}
 return{n:L_.length,list:L_.length>1?L_:[]}}
// While a lesson is running, the game's "shot that goes through" uses the lesson's version.
{const old=pierceAt;pierceAt=function(x,y,d){if(G&&G.range&&G.range.les)return lesPierce(x,y);return old(x,y,d)}}
// ---- drawing: the room, then the game's own HUD pieces, the checklist and Smitty's bubble ----
/** Works out each checklist row: its wrapped text, its counter ("2/3"), any sub-step note, and its height. */
function lesTaskRows(g,S){const x=640,w=258;g.font='12px '+RYE;const rows=S.tasks.map((T,i)=>{const hasN=T.k==='dthrow'||T.k==='rf3'||T.k==='flip'||T.k==='hostage'||T.k==='pu';const L_=lesWrap(g,S.def.tasks[i].t,w-58-(hasN?30:0));let sub=null;if(T.k==='rs')sub=(T.sub.reload?'\u2713 Reload':'\u25cb Reload')+'   '+(T.sub.swap?'\u2713 Swap':'\u25cb Swap');if(T.k==='cover')sub=(T.sub.pop?'\u2713 Duck, pop out':'\u25cb Duck, pop out')+(deadEyeOn()?'   '+(T.sub.depop?'\u2713 Dead-eye pop':'\u25cb Dead-eye pop'):'');
  const n=T.k==='dthrow'?Math.min(3,T.done?3:(S.dHits||0))+'/3':T.k==='rf3'?Math.min(3,T.done?3:(S.rfHits||0))+'/3':T.k==='flip'||T.k==='hostage'?(T.done?6:S.ft.filter(v=>v>=1).length)+'/6':T.k==='pu'?S.tok.filter(Boolean).length+'/'+S.tok.length:null;return{T,L_,sub,n,h:6+L_.length*15+(sub?14:0)}});return{x,w,rows}}
/** Splits text into lines that fit `mw` pixels in the current font. */
function lesWrap(g,t,mw){const o=[];let c='';for(const w of String(t).split(' ')){const n=c?c+' '+w:w;if(g.measureText(n).width>mw&&c){o.push(c);c=w}else c=n}if(c)o.push(c);return o}
/**
 * The checklist panel, top right: the lesson's name and facts, then each task with its tick box (green when done),
 * the current task highlighted. Clicking a ticked task un-ticks it so you can redo it (and resets what it needs).
 * Returns the panel's bottom edge, so other things can sit below it.
 */
function lesChecklist(g,S){const {x,w,rows}=lesTaskRows(g,S),y=14,facts=(g.font='11px '+RYE,lesWrap(g,S.def.facts,w-28));let h=40+facts.length*14+rows.reduce((a,r)=>a+r.h,0)+(TOUCH?6:22);
 rr(g,x,y,w,h,12);g.fillStyle='rgba(255,248,236,0.95)';g.fill();g.lineWidth=2.5;g.strokeStyle='#7a4b22';g.stroke();txt(g,S.def.name+' lesson',x+14,y+16,15,'#4a2c14','left');g.font='11px '+RYE;facts.forEach((l,i)=>txt(g,l,x+14,y+34+i*14,11,'#9a1f18','left'));
 let yy=y+36+facts.length*14;rows.forEach((r,i)=>{const T=r.T,on=i===S.ptr;if(on){rr(g,x+6,yy-2,w-12,r.h,8);g.fillStyle='rgba(242,201,76,0.35)';g.fill()}
  rr(g,x+14,yy+3,16,16,4);g.fillStyle=T.done?'#5a9a3a':'#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle=T.done?'#3a6a24':'#a07a50';g.stroke();if(T.done){g.strokeStyle='#fff8ec';g.lineWidth=2.5;g.beginPath();g.moveTo(x+18,yy+11);g.lineTo(x+21,yy+15);g.lineTo(x+27,yy+7);g.stroke()}
  r.L_.forEach((l,k)=>txt(g,l,x+38,yy+11+k*15,12,T.done?'#6a8a5a':'#3a2414','left'));if(r.n)txt(g,r.n,x+w-12,yy+11,12,'#7a5a3a','right');if(r.sub)txt(g,r.sub,x+38,yy+10+r.L_.length*15,10,'#7a5a3a','left');
  if(T.done&&!S.complete)BTNS.push({x:x+6,y:yy-2,w:w-12,h:r.h,quiet:true,cb:()=>{T.done=false;T.ok=false;T.sub={};if(T.k==='pu')S.tok=[0,0,0,0,0];if(T.k==='flip')lesReset(S);S.ptr=-2;S.ask=null;lesSay(LES_SAY.redo,'smile');S.holdUntil=S.t+2.2}});yy+=r.h});
 if(!TOUCH)txt(g,'Click a ticked task to do it again',x+w/2,yy+8,10,'#9a8a70','center');return y+h}
/**
 * Smitty's speech bubble, pointing at him, sized to the line. When the rifle scope is up, it tries a few other spots
 * and picks the one that overlaps the scope least, so it never covers what you're aiming at. When he's asking about a
 * task, it has "Got it" / "Explain it" buttons. When a line waits for you, the small continue arrow shows and the
 * whole bubble can be pressed (or Enter) to go on.
 */
function lesBubble(g,S,ckBot){if(!S.say)return;const talking=S.t<S.saidUntil;if(!talking&&S.ask==null&&!S.complete&&!S.cont)return;const size=15,L_=speechWrap(g,S.say,400,size),ask=S.ask!=null,cont=!ask&&!S.complete&&S.cont;g.font=size+'px '+RYE;const w=Math.min(470,Math.max(200,Math.max(...L_.map(l=>g.measureText(l).width))+56)),h=26+L_.length*22+(ask?46:0)+(cont?6:0);
 const tx=(234+68*0.3)*3,ty=(92+34+(S.bob||0))*3;let bx=Math.min(700-w,tx-w-40),by=Math.min(424-h,318);
 // scoped in: move the bubble clear of the scope (its ring reaches about 180 px from the centre)
 if(typeof RS!=='undefined'&&RS.on){const sx=clamp(RS.cx,160,800),sy=clamp(RS.cy,160,380),Rr=184,over=(x,y)=>{const cx=clamp(sx,x,x+w),cy=clamp(sy,y,y+h);return Math.max(0,Rr-Math.hypot(cx-sx,cy-sy))+(x+w>636&&y<(ckBot||0)?400:0)};
  const C_=[[bx,by],[bx,128],[12,128],[12,Math.min(424-h,318)],[Math.max(12,sx+Rr+8),Math.min(424-h,318)],[Math.min(700-w,Math.max(12,sx+Rr+8)),128],[Math.max(12,sx-Rr-8-w),Math.min(424-h,318)],[Math.max(12,sx-Rr-8-w),128]];
  let best=C_[0],bo=1e9;for(const c of C_){c[0]=clamp(c[0],12,Math.max(12,700-w));const o=over(c[0],c[1]);if(o<bo){bo=o;best=c}if(o===0)break}bx=best[0];by=best[1]}
 const scoped=typeof RS!=='undefined'&&RS.on;let ptx=tx,pty=ty;if(scoped){const ex=clamp(tx,bx,bx+w),ey=clamp(ty,by,by+h),dx=tx-ex,dy=ty-ey,d=Math.hypot(dx,dy)||1;if(d>26){ptx=ex+dx/d*26;pty=ey+dy/d*26}}speechBubble(g,bx,by,w,h,ptx,pty,L_,size,{typed:Math.floor((S.t-S.sayAt)/0.022),textY:by+24,next:!!cont});
 if(ask){[['Got it',true],['Explain it',false]].forEach(([t,got],i)=>{const cw=(w-48)/2,cx=bx+16+i*(cw+16),cy=by+h-44;const hov=!TOUCH&&mx>=cx&&mx<=cx+cw&&my>=cy&&my<=cy+32;rr(g,cx,cy,cw,32,10);g.fillStyle=hov?'#f2c94c':'#fff1d6';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();txt(g,t,cx+cw/2,cy+17,14,'#3a2414','center');BTNS.push({x:cx,y:cy,w:cw,h:32,cb:()=>lesAnswer(S,got)})})}
 // the small continue arrow; press the bubble itself (or Enter) to go on
 if(cont)BTNS.push({x:bx,y:by,w,h,quiet:true,cb:()=>lesCont(S)})}
/**
 * The how-to prompt under the room: one short instruction for the current task, worded for computer or touch, and
 * changing as you go (e.g. "Press W to duck into cover" → "Duck again, then press S to pop out in Dead-eye").
 */
function lesPrompt(g,S){const cur=S.ptr>=0?S.tasks[S.ptr]:null;if(!cur||S.ask!=null||S.complete)return;let t=null;const tc=TOUCH;
 const bw=G.W&&G.W.bw,drawing=bw&&curW()==='bow'&&bw.st==='draw';
 const dgm=G.W&&G.W.dg?G.W.dg.marks.length:0,frz=G.smoke&&G.smoke.ph==='freeze';
 if(cur.k==='dsmoke')t=frz?'Time frozen: '+(tc?'tap':'click')+' three cutouts to mark them ('+dgm+'/3)':G.smoke?'The fuse is burning\u2026':tc?'Tap the bomb button, then tap three cutouts while time is frozen':'Press D or click the bomb button, then mark three cutouts while time is frozen';
 else if(cur.k==='dde')t=G.slow?'Mark three cutouts ('+dgm+'/3): they fly when Dead-eye ends':tc?'Tap Dead-eye, then tap three cutouts to mark them':'Hold Space for Dead-eye, then click three cutouts to mark them';
 else if(cur.k==='bcov')t=G.coverT<0.6&&!drawing?(tc?'Tap Hide to duck into cover':'Press W to duck into cover'):!drawing?(tc?'Hold your finger down to draw behind the wall':'Hold the mouse button to draw behind the wall'):G.coverT>0.3?(tc?'Keep holding, tap Pop out, then lift':'Keep holding, press W to pop out, then let go'):(tc?'Now lift to fire!':'Now let go to fire!');
 else if(G.coverT>0.6)t=!deadEyeOn()?(tc?'In cover \u00b7 tap Pop out':'In cover \u00b7 press W to pop out'):tc?'In cover \u00b7 tap Pop out, or Dead-eye':'In cover \u00b7 press W to pop out, or S for Dead-eye';
 else if(G.slow)t='Dead-eye! Flip them all before the bar runs out';
 else if(cur.k==='flip')t=tc?'Tap to fire (taps take turns). Two-finger tap fires both guns':'Click to fire. Hold A or D to pick a gun; both fire for double damage';
 else if(cur.k==='rs')t=!cur.sub.reload?(tc?'Tap the reload panel to reload':'Right-click to reload, one bullet at a time'):(tc?'Tap the swap button, then swap back':'Swap weapons with Q or the mouse wheel, then swap back');
 else if(cur.k==='de')t=tc?'Tap Dead-eye (top left) for slow motion':'Hold Space for Dead-eye (slow motion)';
 else if(cur.k==='cover')t=!cur.sub.pop?(tc?'Tap Hide to duck into cover':'Press W to duck into cover'):(tc?'Duck again, then tap Dead-eye to pop out':'Duck again (W), then press S to pop out in Dead-eye');
 else if(cur.k==='pu')t='Shoot each power-up';
 else if(cur.k==='two')t=tc?'Tap to fire: everything inside the circle is hit':'Click to fire: everything inside the circle is hit';
 else if(cur.k==='sgrel')t=tc?'Tap the reload corner to reload':'Right-click or R reloads, one shell at a time';
 else if(cur.k==='hostage')t='Flip every outlaw. Keep Daisy out of the circle';
 else if(cur.k==='knock')t='Hit a cutout riding right next to another: it knocks him over too';
 else if(cur.k==='rf3')t=tc?'Tap to fire. Wait for the bolt (the gold ring) before the next shot':'Click to fire. Wait for the bolt (the gold ring) before the next shot';
 else if(cur.k==='scope')t=tc?'Hold your finger down to scope, drag to aim, let go to fire':'Hold the mouse button to scope, let go to fire (D also raises it)';
 else if(cur.k==='scope2')t=tc?'Stay scoped: after the bolt ring fills, tap anywhere to fire again':'Stay scoped: after the bolt ring fills, click to fire again (D lowers it)';
 else if(cur.k==='swap')t=G.W&&G.W.cur!==0?(tc?'Now swap back with the swap button':'Now swap back (Q, wheel or the swap button)'):(tc?'Tap the swap button to change weapons':'Swap weapons: Q, the mouse wheel or the swap button');
 else if(cur.k==='dthrow')t=tc?'Tap to throw a dagger. Your hands take turns':'Click to throw a dagger. Your hands take turns';
 else if(cur.k==='dret')t=G.W&&G.W.dg&&!G.W.dg.list.length?(tc?'Throw a few, then tap the corner that says Retract':'Throw a few, then press R to retract them'):(tc?'Tap the corner that says Retract':'Press R to retract every dagger');
 else if(cur.k==='gspin')t=tc?'Hold your finger down: it spins up, then fires. Drag to steer':'Hold the mouse button: it spins up, then fires. The gold ring chases your cursor';
 else if(cur.k==='gsweep')t='Keep holding and sweep across: flip three in one burst';
 else if(cur.k==='gcool')t=G.W&&G.W.gt&&G.W.gt.hot?'Overheated: wait for it to cool all the way':S.gHalf?(tc?'Past halfway: lift to let it cool':'Past halfway: let go to let it cool'):'Fire till the heat bar is past halfway, then let go';
 else if(cur.k==='b1')t=tc?'A quick tap fires a \u00d71 arrow':'A quick click fires a \u00d71 arrow';
 else if(cur.k==='b2')t=tc?'Hold to draw past the first line (\u00d72), lift to fire':'Hold the mouse to draw past the first line (\u00d72), let go to fire';
 else if(cur.k==='b3')t='Draw all the way (\u00d73) and fire through two lined-up cutouts';
 else if(cur.k==='line')t='Wait till two cutouts line up, one behind the other, then fire through both';
 else if(cur.k==='rfrel')t=tc?'Tap the reload corner to reload':'Right-click or R to reload, one round at a time';
 if(!t)return;g.font='800 15px system-ui';const L_=lesWrap(g,t,320),w=Math.min(356,Math.max(...L_.map(l=>g.measureText(l).width))+40),h=18+L_.length*20,x=455-w/2;rr(g,x,18,w,h,16);g.fillStyle='rgba(30,18,8,0.82)';g.fill();g.lineWidth=2;g.strokeStyle='#f2c94c';g.stroke();L_.forEach((l,i)=>sans(g,l,455,37+i*20,15,'#fff1b0','center',800))}
/** The card that pops up when you shoot a power-up: its name and what it does, for each type. */
const LES_PUC=()=>({smoke:['Smoke bomb +1','One more smoke bomb.'],berserk:['Berserk','Takes a hit for you. Hold up to 3.'],amA:['Quiver','+'+(typeof ammoBox==='function'?ammoBox('bow'):5)+' arrows in your bank.'],amR:['Cartridges','+'+(typeof ammoBox==='function'?ammoBox('rifle'):5)+' rounds in your bank.'],amS:['Shell box','+'+(typeof ammoBox==='function'?ammoBox('shotgun'):10)+' shells in your bank.'],gold:['Golden bullets','Both guns fill with 6 golden rounds: 3 damage each.'],deadeye:['Dead-eye +1','One more bar of slow motion.'],star:['Star','+'+tune('starP')+'% to your stage score.'],time:['Clock','Reloads '+tune('clockR')+'% faster'+(tune('clockT')>0?', and +'+tune('clockT')+' s on the clock':'')+'.'],health:['Health','+2 health.']});
/**
 * Draws a lesson frame: screen shake; the room (scaled up 3×) with the cover rising as you duck (the room moves by the
 * 'room' parallax profile); the hanging power-ups; muzzle flashes, tracers and pop text; the smoke bomb; the blue
 * Dead-eye tint; the HUD (a "Lesson · no damage" panel instead of hearts, the Dead-eye bar, the gun HUD and swap
 * button, the smoke button for daggers); the checklist and prompt; the power-up card; a gold ring and "×2" when the rifle
 * (or a full-draw arrow) is lined up on two or more cutouts; Smitty's bubble; the PASS stamp and the "Back to Smitty's counter" button at the end; and the
 * touch buttons or pause button.
 */
function drawLesson(g){const R=G.range,S=R.les;LES_TOK=S.def.tok;g.save();if(G.shake>0.5)g.translate(rand(-G.shake,G.shake),rand(-G.shake,G.shake));
 const talking=S.t<S.saidUntil,cur=S.ptr>=0?S.tasks[S.ptr]:null;let face=S.face;if(face==='talk'){face=talking&&mouthFace(S.say,(S.t-S.sayAt)/0.022)||'n'}   /* Dec 31: the mouth matches the letter typing in his bubble */
 const ck=S.complete?S.t-S.complete.t0:-1,pull=ck>=0&&ck<0.9;S.bob=talking&&Math.floor(S.t*7)%2?-1:0;
 lesRoom(g,{daisy:S.def.slots[0]==='shotgun'?{f:S.daisy.f,hurt:Math.max(0,(S.daisy.hurtT||0)-S.t)}:null,th:S.th,flip:S.flip,tok:S.tok,t:S.t,shield:S.shield,cover:clamp(G.coverT,0,1),face:pull?'smile':face,arms:pull?'up':cur&&lesNeedsTargets(cur.k)&&!S.complete&&!talking?'dial':undefined,bob:S.bob,lever:ck<0?0:clamp((ck-0.3)/0.15,0,1),party:ck>=0.55?S.party:null,pk:ck-0.55});
 const cpL=coverPar(clamp(G.coverT,0,1),'mid',390,'room');g.translate(0,-cpL);
 for(let i=0;i<LES_TOK.length;i++){if(S.tok[i])continue;const x=LES_TOKX[i],y=LES_TOKY+Math.sin(S.t*2+i)*4.5,p=SP.p[LES_TOK[i]];g.beginPath();g.arc(x,y,26,0,7);g.fillStyle='rgba(255,248,236,0.88)';g.fill();g.lineWidth=3;g.strokeStyle='#f2c94c';g.stroke();const sc=LES_TOK[i]==='star'||LES_TOK[i]==='time'?2.6:3.6;g.imageSmoothingEnabled=false;g.drawImage(p,x-p.width*sc/2,y-p.height*sc/2,p.width*sc,p.height*sc)}
 for(const f of G.fx){const k=f.t/0.35;if(f.k==='flash'){g.fillStyle=`rgba(255,230,120,${1-k})`;g.beginPath();g.arc(f.x,f.y,16*(1-k)+4,0,7);g.fill()}else if(f.k==='spark'){g.strokeStyle=`rgba(255,248,200,${1-k})`;g.lineWidth=2;g.beginPath();for(let a=0;a<5;a++){const an=-Math.PI*(0.15+a*0.17);g.moveTo(f.x,f.y);g.lineTo(f.x+Math.cos(an)*18*k+Math.cos(an)*4,f.y+Math.sin(an)*18*k)}g.stroke()}}
 for(const t of G.tracers){g.strokeStyle=t.gold?'rgba(242,201,76,0.9)':'rgba(255,255,255,0.8)';g.lineWidth=3;g.beginPath();g.moveTo(t.x,H);g.lineTo(lerp(t.x,t.tx,0.85),lerp(H,t.ty,0.85));g.stroke()}
 for(const p of G.pops)popDraw(g,p);
 if(S.flipBack&&S.t-S.flipBack<1.1)outlined(g,'Flip back!',455,206,22,'#fff1b0');
 g.restore();
 if(G.smoke&&typeof smokeDrawCloud==='function'){smokeDrawCloud(g,G.smoke);smokeDrawBomb(g,G.smoke);g.save();g.translate(0,-34);smokeDrawFrozen(g,G.smoke);g.restore()}
 if(G.slow){g.fillStyle='rgba(63,114,192,0.14)';g.fillRect(0,0,W,H);const gr=g.createRadialGradient(480,270,180,480,270,560);gr.addColorStop(0,'rgba(36,64,110,0)');gr.addColorStop(1,'rgba(36,64,110,0.55)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
 // HUD: the same Dead-eye panel and gun HUD the range uses
 panel(g,10,10,262,58);txt(g,'Lesson',141,32,20,'#4a2c14');sans(g,'Free \u00b7 no damage here',141,52,12,'#7a5a3a','center',600);
 if(deadEyeOn()){panel(g,10,74,262,46,G.slow?'#24406e':'#3f72c0');g.beginPath();g.arc(36,97,11,0,7);g.lineWidth=2.5;g.strokeStyle='#3f72c0';g.stroke();g.beginPath();g.arc(36,97,4.5,0,7);g.fillStyle='#3f72c0';g.fill();
 txt(g,G.slow?'Dead-eye!':TOUCH?'Dead-eye \u00b7 tap':'Dead-eye',56,88,15,'#2f5a94','left');const[n,fr]=deVals(RUN.deadeye);rr(g,56,100,150,11,5.5);g.fillStyle='#c9d6ea';g.fill();if(fr>0){g.save();rr(g,56,100,150,11,5.5);g.clip();g.fillStyle='#3f72c0';g.fillRect(56,100,150*fr,11);g.restore()}rr(g,214,84,48,26,13);g.fillStyle=n>0?'#3f72c0':'#9fb8dc';g.fill();txt(g,'\u00d7'+Math.max(0,n),238,98,16,'#ffffff')}
 if(typeof wHUD==='function'&&wHUD(g)){}else if(TOUCH&&!isPortrait())drawTouchGuns(g);else{panel(g,10,434,252,96);panel(g,698,434,252,96);drawCyl(g,58,482,G.L,'A',!!keys.KeyA,-1);drawCyl(g,902,482,G.R,'D',!!keys.KeyD,1)}
 if(G.W&&G.W.slots.length>1)drawSlots(g);
 if(G.W&&curW()==='daggers'&&typeof smokeBtnDraw==='function'){smokeBtnDraw(g);const b=SMOKE_BTN;if(!G.smoke)BTNS.push({x:b.x,y:b.y,w:b.w,h:b.h,quiet:true,cb:()=>throwSmoke()})}
 const ckBot=lesChecklist(g,S);lesPrompt(g,S);
 if(S.card){const P=LES_PUC()[S.card.tp],k=S.t-S.card.t0,w=400,x=480-w/2,y=250;g.save();g.globalAlpha=Math.min(1,k*4,(2.6-k)*3);rr(g,x,y,w,64,12);g.fillStyle='rgba(30,18,8,0.88)';g.fill();g.lineWidth=2;g.strokeStyle='#f2c94c';g.stroke();sans(g,P[0],480,y+20,15,'#f2c94c','center',900);g.font='700 13px system-ui';lesWrap(g,P[1],w-30).forEach((l,i)=>sans(g,l,480,y+40+i*16,13,'#fff1b0','center',700));g.restore()}
 if(!TOUCH&&G.W&&(curW()==='rifle'||(curW()==='bow'&&G.W.bw.st==='draw'&&G.W.bw.charge>=1))&&canShoot()&&!(typeof RS!=='undefined'&&RS.on)){const n=lesUnder(mx,my).length;if(n>=2){g.save();g.strokeStyle='#f2c94c';g.lineWidth=3;g.beginPath();g.arc(mx,my,34,0,7);g.stroke();g.restore();outlined(g,'\u00d7'+n,mx+40,my-24,20,'#f2c94c','left')}}
 lesBubble(g,S,ckBot);
 if(S.complete){const k=S.t-S.complete.t0;if(k>=1.1)lesStamp(g,clamp((k-1.1)/0.25,0,1),ckBot);if(k>=2.2)button(g,330,214,250,44,'Back to Smitty\u2019s counter',()=>lesExit(),{size:15,fill:'#f2c94c',sub:'Certificate filed in your Journal'})}
 if(TOUCH)drawTouchHUD(g);else drawPauseBtn(g)}
// the pixel PASS stamp that lands across the checklist
/**
 * The PASS stamp's picture: drawn once on a 60 × 26 canvas from a tiny 5 × 7 pixel font, then a few pixels knocked
 * out ('destination-out' erases) so it looks like a worn rubber stamp.
 */
let LES_STAMP=null;function lesStampImg(){if(LES_STAMP)return LES_STAMP;const c=document.createElement('canvas');c.width=60;c.height=26;const g=c.getContext('2d'),R=lesR(g),col='#c8281e';R(2,2,56,22,'rgba(255,248,236,0.7)');R(0,0,60,2,col);R(0,24,60,2,col);R(0,0,2,26,col);R(58,0,2,26,col);
 const F={P:['11110','10001','10001','11110','10000','10000','10000'],A:['01110','10001','10001','11111','10001','10001','10001'],S:['01111','10000','10000','01110','00001','00001','11110']};let x=6;for(const ch of 'PASS'){F[ch].forEach((row,ry)=>{for(let cx=0;cx<5;cx++)if(row[cx]==='1')R(x+cx*2,5+ry*2,3,3,col)});x+=12}
 g.globalCompositeOperation='destination-out';for(const [x,y] of [[3,1],[21,0],[41,25],[59,8],[0,15],[30,24],[12,1],[50,13]])g.fillRect(x,y,1,1);return LES_STAMP=c}
/** Draws the stamp landing across the checklist: it starts big and slams down to size (k goes 0 → 1), fading in. */
function lesStamp(g,k,ckBot){const img=lesStampImg(),sc=k>=1?3:3*(1.8-0.8*k),x=769,y=Math.min(ckBot-60,150);g.save();g.globalAlpha=Math.min(1,k*2)*0.92;g.translate(Math.round(x),Math.round(y));g.imageSmoothingEnabled=false;g.drawImage(img,-img.width*sc/2,-img.height*sc/2,img.width*sc,img.height*sc);g.restore()}
/** Leaves the lesson: clears the borrowed stage, unpauses, fades the music, and goes back (to Smitty's counter, normally). */
function lesExit(){const S=G&&G.range&&G.range.les;const back=S&&S.back;G=null;PAUSED=false;musicStop(0.4);if(back)back();else MODE='menu'}
// ---- hooks into the range's play mode ----
/*
 * Hooks: each of these wraps one of the game's functions (old = the original) so that, during a lesson only, the
 * lesson's version runs instead. Outside a lesson they just call the original.
 *   throwSmoke  smoke bombs don't use up your saved stock        applyPickup  a smoke pickup adds a lesson bomb
 *   dResolve    a thrown dagger remembers which cutout it stuck in, so it can ride along with it
 *   updRange / sgRange / rangeHit  the lesson's update, shotgun blast and single shots replace the range's
 *   ammoSpend / ammoOf  lessons don't use up ammo (you always have 99)
 */
{const old=throwSmoke;throwSmoke=function(){if(G&&G.range&&G.range.les){const keep=SAVE.smoke;G.smokeN=Math.max(1,G.smokeN||0);try{return old()}finally{SAVE.smoke=keep;G.smokeN=9;try{persist()}catch(e){}}}return old()}}
{const old=applyPickup;applyPickup=function(type,x,y){if(type==='smoke'&&G&&G.range&&G.range.les){SFX.coin();G.smokeN=9;pop('Smoke bomb +1',x,y,'#fff1b0',22);return}return old(type,x,y)}}
/** The cutout the last shot hit, and where on it (u across, v down, as fractions), so a dagger can stick in that spot. */
let LES_LASTCUT=null;
{const old=dResolve;dResolve=function(ctx,st,d){if(!(G&&G.range&&G.range.les))return old(ctx,st,d);LES_LASTCUT=null;old(ctx,st,d);if(LES_LASTCUT){d.lesCut=LES_LASTCUT;LES_LASTCUT=null}else if(typeof dFall==='function'){const ly=d.y<300?306+Math.random()*24:Math.min(430,d.y+8+Math.random()*10);dFall(d,d.x,d.y,{lx:d.x+(d.x-480)*0.08,ly,T:0.45,arc:18})}}}
/** Keeps stuck daggers (and their ropes) attached to the cutouts they're in as the cutouts move and flip. */
function lesDagFollow(S){const st=G.W&&G.W.dg;if(!st)return;for(const d of st.list){if(d.st!=='stuck'||!d.lesCut)continue;const c=d.lesCut,r=lesCutRect(c.i,S.th),sx=Math.cos(S.flip[c.i]*Math.PI/2);d.x=(r.x+r.w/2+c.u*r.w*Math.max(0.08,sx))*3;d.y=(r.y+c.v*r.h)*3}}
{const old=updRange;updRange=function(dt,rdt){if(G&&G.range&&G.range.les){lesUpdate(dt,rdt);return}return old(dt,rdt)}}
{const old=sgRange;sgRange=function(x,y,R,dmg){if(G&&G.range&&G.range.les)return lesSgHit(x,y,R);return old(x,y,R,dmg)}}
{const old=ammoSpend;ammoSpend=function(k,n){if(G&&G.range&&G.range.les)return;return old(k,n)}}
{const old=ammoOf;ammoOf=function(k){if(G&&G.range&&G.range.les)return 99;return old(k)}}
{const old=rangeHit;rangeHit=function(x,y,dmg,both){if(G&&G.range&&G.range.les)return lesHit(x,y);return old(x,y,dmg,both)}}
// The range's drawing, clicks, Enter key and music become the lesson's while one is running.
PIPES.drawRange.around('150_back_room_lessons#draw',15000,function(_d,g){if(G&&G.range&&G.range.les){drawLesson(g);return}return _d(g)});
PIPES.rangeClick.around('150_back_room_lessons#click',15000,function(_c,x,y){if(G&&G.range&&G.range.les){for(const b of BTNS.slice().reverse())if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){b.cb();SFX.click();return true}return false}return _c(x,y)});
PIPES.onKey.around('150_back_room_lessons#enter',15002,function(_k,code){if((code==='Enter'||code==='NumpadEnter')&&MODE==='play'&&G&&G.range&&G.range.les&&!PAUSED){const S=G.range.les;if(S.cont){lesCont(S);return}}return _k(code)});
PIPES.screenTrack.around('150_back_room_lessons#music',15001,function(_t){if(MODE==='play'&&G&&G.range&&G.range.les)return 'range-practice';return _t()});
// ---- the certificate, filed behind the other documents in the Journal ----
/*
 * Each passed lesson files a certificate in the Journal: listed behind the other documents ('cert_<weapon>'), drawn as
 * a framed certificate, and with a "Replay this lesson" button that starts it again.
 */
{const old=jDocList;jDocList=function(){const L=old(),C=SAVE.lessons||{};for(const k of LESSON_ORDER)if(C[k]&&C[k].done)L.push('cert_'+k);return L}}
{const old=jDoc;jDoc=function(g,t,cx,cy,rot){if(typeof t!=='string'||t.indexOf('cert_')!==0)return old(g,t,cx,cy,rot);const k=t.slice(5),w=300,h=220;g.save();g.translate(cx,cy);g.rotate(rot);g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(-w/2+8,-h/2+10,w,h);g.fillStyle='#f8efd6';g.fillRect(-w/2,-h/2,w,h);
 g.strokeStyle='#a8743f';g.lineWidth=3;g.strokeRect(-w/2+10,-h/2+10,w-20,h-20);g.strokeStyle='#d8b878';g.lineWidth=1;g.strokeRect(-w/2+16,-h/2+16,w-32,h-32);
 txt(g,'Certificate',0,-h/2+42,22,'#4a2c14');sans(g,'OF MARKSMANSHIP',0,-h/2+64,11,'#9a1f18','center',900);sans(g,'This here bounty hunter has learned the',0,-h/2+92,12,'#5a3a1c','center',700);txt(g,WDEF[k].name,0,-h/2+118,18,'#3a2414');
 sans(g,'in Smitty\u2019s back room, Dry Gulch',0,-h/2+140,11,'#7a5a3a','center',700);g.font='italic 14px Georgia, serif';g.fillStyle='#2b3a6a';g.textAlign='center';g.fillText('Smitty W. Jensen',-56,h/2-34);g.fillStyle='#7a4b22';g.fillRect(-116,h/2-28,120,1);sans(g,'gunsmith',-56,h/2-18,9,'#9a8a70','center',700);
 g.fillStyle='#c9a046';g.beginPath();g.arc(84,h/2-44,24,0,7);g.fill();g.fillStyle='#e0b33a';g.beginPath();g.arc(84,h/2-44,18,0,7);g.fill();g.fillStyle='#c0392b';g.fillRect(70,h/2-24,8,22);g.fillRect(90,h/2-24,8,22);sans(g,'\u2605',84,h/2-44,18,'#8a5a14','center',900);g.restore()}}
{const old=jReplayEnding;jReplayEnding=function(t){if(typeof t==='string'&&t.indexOf('cert_')===0){startLesson(t.slice(5),{back:()=>{MODE='menu';openJournal()}});return}return old(t)}}
{const old=jBackDocs;jBackDocs=function(g){old(g);const L=jDocList();if(!L.length||!JN)return;const k=clamp(JN.docK||0,0,L.length-1);if(typeof L[k]==='string'&&L[k].indexOf('cert_')===0){const RX=688;button(g,RX-110,66,220,30,'Replay this lesson',()=>jReplayEnding(L[k]),{size:13,r:10,fill:'#f2c94c'})}}}
if(window.__TESTMODE){Object.assign(window.__DGX,{startLesson,lesExit,lesHit,lesCutRect,lesUnder,lesCont,lesGo:n=>{for(let i=0;i<(n||30);i++){const S=G&&G.range&&G.range.les;if(S&&S.cont)lesCont(S);window.__step(4)}}});Object.defineProperty(window.__DGX,'LES',{get:()=>G&&G.range&&G.range.les,configurable:true});window.__DGX.btns=()=>BTNS.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h}))}
/**
 * Lessons and Infinite ammo (debug): reloading tasks need real reloads, so walking into any lesson switches
 * Infinite ammo off, and leaving the lessons switches it back on (only if it was on when you came in).
 * LES_AMMO.held = true while it's being held off for you; LES_AMMO.was = whether you were in a lesson last frame.
 * It only acts on the change (going in / coming out), so you can still switch it back on by hand during a lesson.
 * It never saves the debug settings, so closing the game mid-lesson can't lose your saved choice.
 */
const LES_AMMO={held:false,was:false};
PIPES.update.after('lesson_ammo',7795,function(){const inL=!!(MODE==='play'&&G&&G.range&&G.range.mode==='lesson');
 if(inL&&!LES_AMMO.was){if(DBG.ammo){DBG.ammo=false;LES_AMMO.held=true}}
 else if(!inL&&LES_AMMO.was&&LES_AMMO.held){DBG.ammo=true;LES_AMMO.held=false}
 LES_AMMO.was=inL});
if(window.__TESTMODE)Object.assign(window.__DGX,{LES_AMMO,dbg:()=>DBG});

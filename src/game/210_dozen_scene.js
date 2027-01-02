/* ---------- "A Dozen 'Til You Drop": the scene that introduces Baxter Scruffs (approved Dec 31 – Jan 2) ----------
   When it plays: once you've beaten the 5th boss (the Cattle Ranch), the first time you leave the Gunsmith after buying
   something (see 225_baxter_trail.js). It can be skipped, and watched again from the map or the Journal.
   This file is only the CONTENT: its pictures, its sounds and its list of shots (DZ_SHOTS). 206_story_scene.js plays it.

   - The camera angles: the side-on street is the game's Main Street picture. Looking east (behind Baxter, towards the
     clock tower) and west (behind the challenger) are pictures drawn with a pinhole camera (DZ_CAM; sprites/dozen/
     dozen_bg.py). People are stood in them with the same numbers, so their feet sit on the street at the right size.
   - Because the clock can stop for your tap, anything that moves while a line is up (Smitty walking) is timed to finish
     before that line ends, so he's never frozen mid-step while the scene waits. */
/** dzBx / dzCh: Baxter's and the challenger's frames (big = the 64×80 detailed sprite). */
const dzBx=(n,big)=>BX_IMG(n,big),dzCh=(n,big)=>OL_IMG('challenger',n,big);
/**
 * DZ_CAM: the pinhole camera of the east / west street pictures (the same numbers as dozen_bg.py).
 * F = focal length in pixels, HY = the horizon row, EYE = camera height in metres. A man at depth Z metres has his
 * feet at row HY + EYE·F/Z and is (F/Z)/22.2 times his 32×40 sprite (22.2 sprite pixels per metre). So depth 7.2 m =
 * the small sprite at 1×, 3.6 m = the big sprite at 1×, 1.8 m = the big sprite at 2×.
 */
const DZ_CAM={F:160,HY:70,EYE:1.6};
/** dzStand: stand a sprite in the east / west street at sideways offset X (m) and depth Z (m); s = its pixel scale. */
function dzStand(L,im,X,Z,s){const k=DZ_CAM.F/Z;dzFoot(L,im,160+X*k,DZ_CAM.HY+DZ_CAM.EYE*k,s)}

/**
 * The song (an original melody, in G). Each line is [lyric, notes]; a note is [pitch name, beats, vowel to sing].
 * Only the first verse is sung, then the first line of the chorus, which fades out as he goes into the saloon.
 */
const DZ_N={D4:293.7,E4:329.6,G4:392,A4:440,B4:493.9,C5:523.3,D5:587.3,E5:659.3};
const DZ_SONG=[
 ['The clock struck one, he called my name,',[['D4',1,'ah'],['D4',1,'o'],['G4',1,'u'],['G4',2,'ah'],['A4',1,'e'],['B4',1,'ah'],['A4',1,'i'],['G4',2,'e']]],
 ['By three he wanted all the fame,',[['D4',1,'ah'],['D4',1,'i'],['G4',1,'i'],['G4',1,'ah'],['A4',1,'e'],['B4',1,'o'],['A4',1,'e'],['D5',3,'e']]],   // rev. 5: one note a syllable (By-three-he-want-ed-all-the-fame)
 ['By six his hand was itchin\' so,',[['E5',1,'ah'],['D5',1,'i'],['B4',1,'i'],['G4',2,'ah'],['A4',1,'ah'],['B4',1,'i'],['A4',2,'o']]],
 ['By nine I\'d turned, but he didn\'t know.',[['D4',1,'ah'],['D4',1,'ah'],['G4',1,'u'],['A4',2,'u'],['B4',1,'e'],['A4',1,'i'],['G4',3,'o']]],
 ['Oh, a dozen \'til you drop, partner, …',[['D5',2,'o'],['D5',1,'ah'],['B4',1,'u'],['G4',1,'e'],['A4',1,'i'],['B4',1,'u'],['A4',2,'o'],['G4',1,'ah'],['E4',1,'e'],['D4',3,'ah']]]];
const DZ_BEAT=0.32;                                       // one beat of the song, in seconds
/** dzLineLen: how long a song line lasts (its beats × the beat length, plus a breath). */
const dzLineLen=l=>l[1].reduce((a,n)=>a+n[1],0)*DZ_BEAT+0.25;

/* ---- sounds (all synthesised, so nothing to download) ---- */
/** dzStrum: a quick downstrum of a G or D chord (each string a moment after the last, like a real strum). */
function dzStrum(chord,vol){const C={G:[98,123.5,146.8,196,246.9,392],D:[146.8,220,293.7,370]}[chord||'G'];C.forEach((f,i)=>setTimeout(()=>tone(f,0.9,'triangle',(vol||0.05)*(1-i*0.08)),i*18))}
/** dzSing: Baxter sings one note on a vowel, with a little vibrato; fade = how loud (1 = full). */
/**
 * dzSing: Baxter sings one note. Rev. 3: a man's voice, not a woman's. The tune is sung an octave lower (a baritone's
 * range), and the vowel "shape" (formants) is moved down too, because a man's longer throat puts those resonances
 * lower; that, more than pitch, is what makes a voice sound male. A touch of rasp for a cowboy's gravel. fade = how loud.
 */
function dzSing(n,beats,vw,fade){voice({f0:DZ_N[n]/2,fm:0.8,dur:beats*DZ_BEAT*0.95,curve:[1,1],v:vw,vol:0.4*(fade==null?1:fade),vib:0.014,vibHz:5,rasp:0.12})}
/**
 * dzChime: one strike of the clock-tower bell. Rev. 2: the first version was a 110 Hz hum, too low for laptop and
 * phone speakers to play at all. A real bell's sound is a set of overtones over its note, so this plays the note
 * (220 Hz) with the bell's overtones (×2, ×2.4 the "minor third" that makes it sound like a bell, ×3, ×4, ×5.3)
 * plus a quieter hum an octave down and a clank for the clapper. It still sounds low and heavy, but small speakers
 * can play the overtones.
 */
function dzChime(){[[220,0.26,2.6],[440,0.16,2],[528,0.13,1.8],[660,0.08,1.4],[880,0.06,1.1],[1166,0.035,0.8],[110,0.14,2.6]].forEach(([f,v,d])=>tone(f,d,'sine',v));noise(0.06,2400,0.18)}
/** dzBang: the echoing gunshot: one crack, then three quieter repeats bouncing off the buildings. */
function dzBang(){gunshot(1,{tail:3.2})}   // rev. 5: the big layered shot, with an extra-long tail for the reveal
/** dzBlip: a talking blip for a typed letter (Smitty: higher and squarer; the challenger: low; Baxter: warm). */
function dzBlip(who){if(who==='smitty')tone(420+Math.random()*40,0.045,'square',0.025);else if(who==='chal')tone(150+Math.random()*20,0.05,'sawtooth',0.03);else if(who==='baxter')tone(230+Math.random()*30,0.05,'triangle',0.04);else tone(300,0.04,'triangle',0.02)}

/* ---- drawing helpers on the small canvas ---- */
/** dzDraw: draw picture im with its top-left at (x, y) at scale s (whole numbers keep the pixels square). */
function dzDraw(L,im,x,y,s){if(picReady(im))L.drawImage(im,Math.round(x),Math.round(y),im.naturalWidth*(s||1),im.naturalHeight*(s||1))}
/** dzFoot: draw a sprite standing with its feet at (x, foot): centred on x. */
function dzFoot(L,im,x,foot,s){if(picReady(im)){s=s||1;dzDraw(L,im,x-im.naturalWidth*s/2,foot-im.naturalHeight*s,s);
 if(DZ.keep)DZ.keep.push([x-11*s,foot-im.naturalHeight*s,22*s,26*s])}}   // his hat and face: speech bubbles keep clear of it
/** dzKeep: mark another part of the picture that speech bubbles must keep clear of (small-canvas pixels: x, y, w, h). */
function dzKeep(x,y,w,h){if(DZ.keep)DZ.keep.push([x,y,w,h])}
/**
 * dzTalk: moves a street character's mouth while he speaks (the approved mouth shapes, at gameplay size). It repaints
 * just his mouth on the sprite already drawn: the skin first (wiping the sprite's own mouth), then the shape for the
 * letter being said. who = 'baxter' / 'chal'; pose = the frame's name (its view decides where the mouth is);
 * x, foot = where the sprite was drawn (as for dzFoot). Only runs while DZ.talk is that character.
 */
const DZ_MOUTHBOX={baxter:{side_:[16,14,4,3],qL_:[12,14,6,3],q_:[14,14,6,3]},chal:{sideL_:[12,15,4,2],side_:[16,15,4,2]}};
function dzTalk(L,who,pose,x,foot){if(DZ.talk!==who||!DZ.shape)return;const T=DZ_MOUTHBOX[who];const k=Object.keys(T).find(p=>pose.startsWith(p));if(!k)return;
 const [bx,by,bw,bh]=T[k],ox=Math.round(x-16),oy=Math.round(foot-40);L.fillStyle='#f0b48a';L.fillRect(ox+bx,oy+by,bw,bh);
 mouthPaint((px,py,w,h,col)=>{L.fillStyle=col;L.fillRect(ox+px,oy+py,w,h)},DZ.shape,bx,by,bw,bh,'#cf8f66',false)}
/** dzCrop: draw part of a picture (sx, sy, sw, sh) blown up by s at (x, y): the close-ups. */
function dzCrop(L,im,sx,sy,sw,sh,x,y,s){if(picReady(im))L.drawImage(im,sx,sy,sw,sh,Math.round(x),Math.round(y),sw*s,sh*s)}
/** dzPic: one of the scene's full-screen pictures (img/scenes/dozen.png), zoomed z× around (cx, cy). */
function dzPic(L,name,z,cx,cy){const im=sceneImg('dozen',name);if(!picReady(im)){L.fillStyle='#d4ac78';L.fillRect(0,0,320,180);return}
 if(!z||z===1){L.drawImage(im,0,0);return}L.drawImage(im,cx-160/z,cy-90/z,320/z,180/z,0,0,320,180)}
const dzStreet=(L,z,cx,cy)=>dzPic(L,'street',z,cx,cy);
/**
 * dzDoorSwing: how far the saloon's swing doors are open at time t (radians: 0 shut, + swung in, − swung out).
 * tIn = when he pushes them; tOut = when he's through. They swing open with an ease-out, stay open round him, then
 * swing back past shut and settle: a spring that loses a little each swing (cos × a fading exp), like real doors.
 */
function dzDoorSwing(t,tIn,tOut){if(t<tIn)return 0;if(t<tOut){const q=Math.min(1,(t-tIn)/0.25);return 1.25*(1-(1-q)*(1-q))}const k=t-tOut;return 1.25*Math.cos(k*7)*Math.exp(-k*2.6)}
/**
 * dzDoors: draws the doors (the doorway is x 12–36, y 82–120 in the street picture) open by angle a. Each flap hangs
 * from its outer hinge and turns on it, so seen head-on it gets narrower (width × cos a); swung inwards its inside
 * face (darker) shows, swung outwards the outside face. part: 'bg' = only the dark doorway, 'flaps' = only the doors
 * (draw 'bg', then the man, then 'flaps', and he's seen between them).
 */
function dzDoors(L,a,part){if(part!=='flaps'){L.fillStyle='#2b1d14';L.fillRect(12,82,24,38)}if(part==='bg')return;
 const w=Math.max(1,Math.round(11*Math.abs(Math.cos(Math.min(1.5,Math.abs(a)))))),face=a>0.05?'#9a7848':'#b8905a';
 const flap=(x,dir)=>{L.fillStyle=face;L.fillRect(x,90,w,16);L.fillStyle='#8a6a3a';L.fillRect(x,94,w,1);L.fillRect(x,99,w,1);L.fillStyle='#5a3a1c';L.fillRect(dir>0?x:x+w-1,90,1,16)};
 flap(12,1);flap(36-w,-1)}
/**
 * dzShop / dzCounter: the shop exactly as in the Gunsmith scene's straight-on counter shot (stage 7 of
 * src/game/120_gunsmith_intro.js, exported from the game): the back wall, the floor, the back door, the safe; then
 * the glass counter and the cash register, which go IN FRONT of anyone behind the counter. Keep using these from now on.
 */
function dzShop(L,dx){const b=sceneImg('dozen','counter_bg');if(picReady(b))L.drawImage(b,dx||0,0)}
function dzCounter(L,dx){dx=dx||0;const c=sceneImg('dozen','counter'),r=sceneImg('dozen','register');if(picReady(c))L.drawImage(c,92+dx,114);if(picReady(r))L.drawImage(r,200+dx,94)}
/** dzMirrorFrame: a big standing mirror (carved frame, silvered glass with a streak of shine); glassFn draws what's in it. */
function dzMirrorFrame(L,x,y,w,h,glassFn){L.fillStyle='#5a3a1c';L.fillRect(x-4,y-4,w+8,h+8);L.fillStyle='#8a5a2b';L.fillRect(x-3,y-3,w+6,h+6);L.fillStyle='#c9a046';L.fillRect(x-1,y-1,w+2,h+2);
 L.fillStyle='#8a5a2b';L.fillRect(x+w/2-6,y-7,12,4);
 L.fillStyle='#6a7f8c';L.fillRect(x,y,w,h);L.fillStyle='#7d93a0';L.fillRect(x,y,w,h*0.55);
 if(glassFn){L.save();L.beginPath();L.rect(x,y,w,h);L.clip();glassFn(x,y,w,h);L.restore()}
 L.fillStyle='rgba(255,255,255,0.22)';for(let i=0;i<6;i++)L.fillRect(x+6+i,y+h-10-i*3,2,1);
 L.fillStyle='rgba(255,255,255,0.12)';L.fillRect(x+w-8,y+4,2,h-8)}
/**
 * dzSweat: anime sweat drops on someone whose head top is at (x, y): each drop forms at his forehead, runs down,
 * then flings off sideways and fades (k = time, s = size).
 */
function dzSweat(L,x,y,k,s){s=s||1;for(let i=0;i<3;i++){const ph=(k*0.9+i/3)%1,side=i%2?1:-1;let dx,dy;if(ph<0.55){dx=side*(6+i*2)*s;dy=(4+ph*20)*s}else{const q=(ph-0.55)/0.45;dx=side*(6+i*2+q*22)*s;dy=(15-q*10+q*q*24)*s}
  L.globalAlpha=ph<0.55?1:1-(ph-0.55)/0.45;L.fillStyle='#bfe4f4';L.fillRect(Math.round(x+dx),Math.round(y+dy),2*s,3*s);L.fillStyle='#ffffff';L.fillRect(Math.round(x+dx),Math.round(y+dy),s,s);L.globalAlpha=1}}
/** dzSm: one of Smitty's 32×40 frames: n (normal), m_open / m_closed / m_round / m_teeth (talking), walk1/2, back, backw1/2, worried. */
const dzSm=k=>sceneImg('dozen','sm_'+k);
/**
 * The 12 chimes. The first strike lands on the clock-tower shot; then each cut starts on a strike and lasts until
 * the next. The gaps between strikes get shorter (the bell speeds up). The 12th cut (their eyes) comes in the
 * silence after the last strike, just before they draw. After cut 9 Baxter's front is never shown.
 */
const DZ_TOWER=1.7;                                                         // seconds of the tower shot before the 1st strike
const DZ_GAPS=[1.35,1.2,1.05,0.95,0.85,0.75,0.65,0.55,0.5,0.45,0.4];        // strike 1→2, 2→3 … 11→12
const DZ_STRIKE=[DZ_TOWER];DZ_GAPS.forEach(g=>DZ_STRIKE.push(DZ_STRIKE[DZ_STRIKE.length-1]+g));   // when each strike lands
const DZ_CUT_AT=[...DZ_STRIKE.slice(1),DZ_STRIKE[11]+0.45];                 // cuts 1–11 on strikes 2–12; cut 12 after the last
const DZ_CHIMES_LEN=DZ_CUT_AT[11]+0.7;
// The cuts: Smitty at the window · your eyes · side-on · Baxter · the challenger · Baxter's hand · his hand · the distance ·
// behind Baxter · behind the challenger · their faces · their eyes.

/** dzTower: the clock tower shot: the minute hand clicks onto 12, the bell swings and strikes once (t = seconds). */
function dzTower(L,t){const strike=t>=DZ_TOWER,shake=strike&&t<DZ_TOWER+0.25?Math.round(Math.sin((t-DZ_TOWER)*80)*2):0;
 L.save();L.translate(shake,0);dzPic(L,'tower');
 // the bell in the belfry: swings out, then back to strike (its clapper hits as it comes back)
 const sw=t<0.7?0:t<DZ_TOWER?Math.sin((t-0.7)/(DZ_TOWER-0.7)*Math.PI)*-0.45:Math.sin((t-DZ_TOWER)*7)*0.25*Math.max(0,1-(t-DZ_TOWER)/1.2);
 L.save();L.translate(160,4);L.rotate(sw);L.fillStyle='#4a3a1c';L.fillRect(-1,0,2,6);
 L.fillStyle='#b8892a';L.fillRect(-9,6,18,4);L.fillRect(-11,10,22,12);L.fillRect(-13,22,26,4);L.fillStyle='#e0b84a';L.fillRect(-8,10,3,12);L.fillStyle='#7a5a1a';L.fillRect(8,10,3,12);L.fillRect(-13,25,26,1);L.restore();
 // the hands: hour on 12; the minute hand steps from just before the hour onto 12 at 0.6 s, with a little bounce
 const cx=160,cy=112,hand=(ang,len,w,col)=>{L.fillStyle=col;for(let r=0;r<len;r++)L.fillRect(Math.round(cx+Math.sin(ang)*r)-(w>>1),Math.round(cy-Math.cos(ang)*r)-(w>>1),w,w)};
 const m=t<0.6?-0.105:t<0.75?0.03*Math.sin((t-0.6)/0.15*Math.PI):0;
 hand(0,26,3,'#26222a');hand(m,38,2,'#26222a');L.fillStyle='#c9a046';L.fillRect(cx-2,cy-2,4,4);
 if(strike){const k=(t-DZ_TOWER);L.strokeStyle='rgba(255,240,200,'+Math.max(0,0.7-k)+')';L.lineWidth=1;for(let i=1;i<4;i++){L.beginPath();L.arc(160,20,10+k*60*i/3,0,Math.PI*2);L.stroke()}}   // the ring of the strike
 L.restore()}

/**
 * dzHatOutline: a one-pixel white outline round a sprite's hat (its top 7 rows), drawn just before the sprite: the
 * hat's shape is painted white one pixel up, down, left and right, then the sprite goes on top, leaving a white edge.
 */
function dzHatOutline(L,im,X,Z){if(!picReady(im))return;const c=dzHatOutline.c||(dzHatOutline.c=document.createElement('canvas'));c.width=32;c.height=8;const g=c.getContext('2d');
 g.globalCompositeOperation='source-over';g.clearRect(0,0,32,8);g.drawImage(im,0,0,32,8,0,0,32,8);g.globalCompositeOperation='source-in';g.fillStyle='#ffffff';g.fillRect(0,0,32,8);
 const k=DZ_CAM.F/Z,x=Math.round(160+X*k-16),y=Math.round(DZ_CAM.HY+DZ_CAM.EYE*k-40);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>L.drawImage(c,x+dx,y+dy))}
/** dzChimeShot: draw cut i (0–11) of the countdown; t = seconds into this cut. */
function dzChimeShot(L,i,t,d){d=d||1;const q=t/d;                                // q = how far through this cut (0…1)
 const B=k=>dzBx(k,true),Ch=k=>dzCh(k,true),bob=Math.sin(t*9)>0.6?1:0;          // bob: a one-pixel breath
 if(i===0){// Smitty at the shop window beside you, lit by it, sweat flying off him
  const r=sceneImg('dozen','right');if(picReady(r))L.drawImage(r,60,10,160,90,0,0,320,180);
  L.fillStyle='rgba(255,240,200,0.18)';L.fillRect(80,40,100,100);
  dzFoot(L,dzSm('worried'),240,200,4);dzSweat(L,240,52,t*2.2+0.3,2)}
 else if(i===1){// your squinting eyes (the hunter from the opening), narrowing as the bell rings
  // (rev. 5) rendered by the game itself: the sale's own angry-triangle squint (squint8v2) in front of the inside of
  // the shop, seen from the front door where he stands; 12 frames a second (img/scenes/cut2.webp), the eyes narrowing 0.3–0.8 s
  const im=scenePic('cut2.webp'),f=Math.min(31,Math.floor(t*12));if(picReady(im))L.drawImage(im,(f%4)*320,Math.floor(f/4)*180,320,180,0,0,320,180)}
 else if(i===2){dzStreet(L,1.6,170,124);dzFoot(L,dzBx('side_stand'),104,170,2);dzFoot(L,dzCh('sideL_stand'),236,170,2)}   // side-on
 else if(i===3){dzPic(L,'street_west');dzStand(L,B('front_stand'),0,3.6+bob*0.05,1)}                          // Baxter's front (camera on the challenger's side, looking west)
 else if(i===4){dzPic(L,'street_east');dzStand(L,Ch('front_stand'),0,3.6+bob*0.05,1);dzSweat(L,160,72,t*1.6,1)}   // he's sweating                         // the challenger's front (camera on Baxter's side, looking east)
 else if(i===5){dzStreet(L,3,110,140);dzCrop(L,B(q<0.45?'side_stand':'side_draw1'),12,34,40,40,80,10,4)}   // his hand creeps onto the grip                // Baxter's hand by his gun (the whole arm, so it isn't a floating hand)
 else if(i===6){dzStreet(L,3,230,140);dzCrop(L,Ch(q<0.45?'sideL_stand':'sideL_draw1'),12,34,40,40,80,10,4)}   // so does his             // the challenger's hand, and his silver star buckle
 else if(i===7){// the distance: a low camera on the ground, side-on; dirt close to the lens, both men at the edges
  const im=sceneImg('dozen','street');if(picReady(im))L.drawImage(im,0,40,320,140,0,0,320,180);
  dzFoot(L,dzBx('side_stand'),40,172,1);dzFoot(L,dzCh('sideL_stand'),280,172,1);
  L.fillStyle='#b8905e';L.fillRect(0,172,320,8);L.fillStyle='#a8804e';for(let x=0;x<320;x+=7)L.fillRect(x+(x*13)%5,170+(x*7)%4,3,2);
  const tw=((t*60)%380)-30;L.fillStyle='#a8804e';L.fillRect(tw,158,12,10);L.fillStyle='#8a6a3a';L.fillRect(tw+2,160,8,6)}        // a tumbleweed rolls through
 else if(i===8){dzPic(L,'street_east');dzHatOutline(L,dzCh('front_stand'),0.4,7.2);dzStand(L,dzCh('front_stand'),0.4,7.2,1);dzStand(L,B('back_stand'),-0.6,1.8,2)}  // behind Baxter: the man faces him (a white edge round his hat, so it stands out against the tower)
 else if(i===9){dzPic(L,'street_west');dzStand(L,dzBx('back_stand'),0,7.2,1);dzStand(L,Ch('back_stand'),0,1.8,2)}       // behind the challenger: he hides Baxter completely
 else if(i===10){// their faces (rev. 5: real sprite art, 40 × 45 pixels shown 4×, sprites/dozen/dozen_faces_px.py; no outlines,
  // on the street's sand colour): the challenger scowling and sweating on the left; Baxter from the FRONT on the right,
  // grinning (he knows how this ends)
  L.imageSmoothingEnabled=false;L.fillStyle='#d8b684';L.fillRect(0,0,160,180);L.fillStyle='#ccaa78';L.fillRect(160,0,160,180);
  const fc=sceneImg('dozen','px_face_challenger'),fb=sceneImg('dozen','px_face_baxter');
  if(picReady(fc))L.drawImage(fc,0,bob*4,160,180);dzSweat(L,116,40,t*1.6,2);   // from his right temple, clear of his eyes
  if(picReady(fb))L.drawImage(fb,160,0,160,180)}
 else if(i===11){// their eyes (rev. 5, sprite art shown 4×): his brows crashing down and the eyes narrowing to slits … and
  // Baxter's, in his little mirror: calm and confident, almost smiling (one easy blink)
  L.imageSmoothingEnabled=false;L.fillStyle='#1a120c';L.fillRect(0,0,320,180);
  const ec=sceneImg('dozen',q<0.3?'px_eyes_challenger':'px_eyes_challenger_squint');if(picReady(ec))L.drawImage(ec,0,20,320,64);
  dzMirrorFrame(L,56,106,208,60,(x,y)=>{const eb=sceneImg('dozen',q>0.55&&q<0.66?'px_eyes_baxter_blink':'px_eyes_baxter');if(picReady(eb))L.drawImage(eb,x+4,y+2,200,56);L.fillStyle='rgba(180,215,235,0.14)';L.fillRect(x,y,208,60)})}
}

/**
 * Smitty in the shop, drawn exactly as the Gunsmith scene draws him: his 32×40 frame shown 56 × 70, feet at `foot`.
 * Where he stands decides the order: BEHIND the counter he's drawn first and the counter covers him from its top edge
 * (y 114) down; once he's round the end and in front of it, he's drawn after the counter. That order is what stops him
 * ever showing through it.
 *  dzSmTop   on his stool behind the counter (feet at 136, like the Gunsmith scene's hop up).
 *  dzSmHop   hops down behind the counter, runs left along it, round the end, and off towards the window.
 *  dzSmBack  walks back from the window, round the end of the counter, behind it, and hops up onto his stool.
 * Each returns his mouth position [x, y] (small-canvas pixels) for the bubble's pointer.
 */
function dzSmImg(L,img,x,foot,sx,sy){if(!picReady(img))return;sx=sx||1;sy=sy||1;const w=56*sx,h=70*sy;L.drawImage(img,Math.round(x-w/2),Math.round(foot-h),Math.round(w),Math.round(h));   // sx/sy: squash and stretch, anchored at his feet
 dzKeep(x-22,foot-h,44,38)}   // his head and moustache: speech bubbles keep clear
/**
 * dzSmJump: Smitty's hop (down off his stool, or up onto it), with the animation principles: he crouches first
 * (anticipation: squashed), throws his arms up as he leaves the ground (the cheer frame) and stretches tall in the air,
 * then squashes on landing and settles. q = 0…1 through the hop, f0 / f1 = foot height at the start / end,
 * x0 / x1 = where he starts / lands, rise = how high he goes. Returns his mouth position for the bubble's pointer.
 */
function dzSmJump(L,q,x0,x1,f0,f1,rise){const x=x0+(x1-x0)*q;
 if(q<0.18){const c=Math.sin(q/0.18*Math.PI/2);dzSmImg(L,dzSm('n'),x0,f0,1+0.1*c,1-0.12*c);return[x0,f0-30]}                      // anticipation: crouch
 if(q>0.82){const c=Math.sin((1-q)/0.18*Math.PI/2);dzSmImg(L,dzSm(q>0.93?'n':'cheer'),x1,f1,1+0.12*c,1-0.14*c);return[x1,f1-30]}   // landing: squash, arms coming down
 const a=(q-0.18)/0.64,f=f0+(f1-f0)*a-Math.sin(a*Math.PI)*rise,st=Math.sin(a*Math.PI);                                            // in the air: arms up, stretched
 dzSmImg(L,dzSm('cheer'),x,f,1-0.08*st,1+0.1*st);return[x,f-36]}
const DZ_SMX=150;                                                           // his spot at the counter (where Cecil fell)
function dzSmTop(L,face,t,sweat){dzShop(L);dzSmImg(L,dzSm(face||'n'),DZ_SMX,136);dzCounter(L);if(sweat)dzSweat(L,DZ_SMX,68,t);return[DZ_SMX,102]}
const dzStep=k=>Math.floor(k*8)%2?'walk1':'walk2';                         // his two stepping frames, 8 steps a second
function dzSmHop(L,k,face){// k = seconds since the hop began
 if(k<0)return dzSmTop(L,face);
 dzShop(L);
 if(k<0.5){const m=dzSmJump(L,k/0.5,DZ_SMX,DZ_SMX-6,136,150,12);dzCounter(L);return m}   // the hop: crouch, arms up and off the stool, land behind the counter
 if(k<1.1){const x=144-(k-0.5)/0.6*74;dzSmImg(L,dzSm(dzStep(k)),x,150);dzCounter(L);return[x,116]}                 // running behind it (head and shoulders over it)
 if(k<1.35){const q=(k-1.1)/0.25,x=70-q*22;dzSmImg(L,dzSm(dzStep(k)),x,150+q*22);dzCounter(L);return[x,116+q*22]}   // round the end, stepping forward
 const x=48-(k-1.35)*160;dzCounter(L);dzSmImg(L,dzSm(dzStep(k)),x,172);return[Math.max(10,x),138]}              // in front now, off to the window
function dzSmBack(L,k,sweat){// k = seconds since he started back. Each move ends before its line ends, so if the
 // scene waits for your click he's standing still, not frozen mid-step: walk in (to 2.2 s; line 1 ends at 2.75 s),
 // round the end and behind the counter (3.0–5.0 s), hop up (5.0–5.5 s; line 2 ends at 5.65 s)
 dzShop(L);
 if(k<2.2){const x=-30+k/2.2*78;dzCounter(L);dzSmImg(L,dzSm(dzStep(k)),x,172);if(sweat)dzSweat(L,x,104,k);return[x,138]}
 if(k<3.0){dzCounter(L);dzSmImg(L,dzSm('worried'),48,172);if(sweat)dzSweat(L,48,104,k);return[48,138]}
 if(k<3.3){const q=(k-3.0)/0.3,x=48+q*22;dzSmImg(L,dzSm(dzStep(k)),x,172-q*22);dzCounter(L);return[x,138-q*22]}
 if(k<5.0){const x=70+(k-3.3)/1.7*74;dzSmImg(L,dzSm(dzStep(k)),x,150);dzCounter(L);return[x,116]}
 if(k<5.5){const m=dzSmJump(L,(k-5.0)/0.5,144,DZ_SMX,150,136,12);dzCounter(L);return m}   // hop up onto his stool, arms up
 return null}

/* ---- (Batch B part 2, Jan 1) the five extras: the challenger's fall and rolling hat, the silence before the shot,
   townsfolk peeking out of the windows, wind and dust, Baxter tipping his hat to your window ---- */
/**
 * dzChSplit: the challenger's side-on standing frame split in two, made once: his body without the hat (the pixels
 * the brim covered over his head become hair), and the hat on its own, so the hat can fly off when he's shot.
 * Works on the pixels by colour (the hat's four colours), so it stays right if his sprite is redrawn.
 */
function dzChSplit(){if(dzChSplit.r)return dzChSplit.r;const im=dzCh('sideL_stand');if(!picReady(im))return null;
 try{const W=im.naturalWidth,H=im.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(im,0,0);
  const d=g.getImageData(0,0,W,H),hc=document.createElement('canvas');hc.width=W;hc.height=8;const hg=hc.getContext('2d'),hd=hg.createImageData(W,8);
  const HAT=[[0x2b,0x26,0x22],[0x1a,0x17,0x14],[0x4a,0x42,0x3b],[0x8a,0x5a,0x2b]];
  for(let y=0;y<8;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!d.data[i+3])continue;const r=d.data[i],gg=d.data[i+1],bb=d.data[i+2];
   if(HAT.some(h=>h[0]===r&&h[1]===gg&&h[2]===bb)){hd.data.set([r,gg,bb,255],i);
    if(y>=5&&x>=12&&x<=19){d.data.set([0x2b,0x1d,0x14,255],i)}else d.data[i+3]=0}}   // under the brim: his hair; elsewhere: gone
  g.putImageData(d,0,0);hg.putImageData(hd,0,0);
  const mark=k=>{k.naturalWidth=k.width;k.naturalHeight=k.height;k.complete=true;return k};dzChSplit.r={body:mark(c),hat:mark(hc)}}catch(e){dzChSplit.r=null}
 return dzChSplit.r}
/**
 * dzChFall(L, k): the challenger being shot and falling, k = seconds since the shot (the animation principles):
 *   0–0.12  the hit: he jerks back and squashes for a moment;
 *   0.12–0.5  he topples backwards, slowly at first then faster (slow in), stretched a little as he goes;
 *   0.5  he hits the dirt: squash, a small bounce, and settles by 0.75 s.
 * The hat pops off at the hit, flies up in an arc spinning, lands brim-down, and rolls away along the street,
 * wobbling like a coin as it slows, then falls flat (follow-through and secondary action).
 * Before the shot (k < 0) it draws him standing (drawing), so the same function covers the whole reveal.
 */
function dzChFall(L,k,pose){const X=230,F=158,sp=dzChSplit();
 if(k<0||!sp){const im=dzCh(pose||'sideL_stand');if(k<0){dzFoot(L,im,X,F,1);return}
  L.save();L.translate(X,F);L.rotate(Math.min(1,k*2.2)*Math.PI/2);L.translate(-X,-F);dzFoot(L,im,X,F,1);L.restore();DZ.keep.pop();return}   // (no split picture: a plain tip-over)
 // rev. 7 (your note): he's BLOWN BACK by the shot (his feet slide back 14 px as he goes), ends lying FLAT (a quarter
 // turn), and BOUNCES twice on the dirt (3 px, then 1 px) with a squash each time he lands
 let a,sx=1,sy=1,dx=0,dy=0;const FLAT=Math.PI/2;
 if(k<0.12){const q=k/0.12;a=0.08*q;dx=q*4;sx=1+0.08*Math.sin(q*Math.PI);sy=1-0.08*Math.sin(q*Math.PI)}          // the hit: jerked back, squashed
 else if(k<0.48){const q=(k-0.12)/0.36;a=0.08+(FLAT-0.08)*q*q;dx=4+q*10;sy=1+0.05*Math.sin(q*Math.PI);sx=1-0.03*Math.sin(q*Math.PI)}   // toppling, faster and faster, still sliding back
 else{const q=k-0.48;a=FLAT;dx=14;
  if(q<0.22){const b=q/0.22;dy=-Math.sin(b*Math.PI)*3}else if(q<0.36){const b=(q-0.22)/0.14;dy=-Math.sin(b*Math.PI)*1}   // bounce, bounce
  const land=q<0.06||(q>0.2&&q<0.26)||(q>0.34&&q<0.4);if(land){sy=0.9;sx=1.08}}                                      // squash on each landing
 // lying down, the sprite turns about his feet, so lift it by half his body's thickness to keep him on the ground
 const lift=-Math.sin(a)*7,b=sp.body;L.save();L.translate(X+dx,F+dy+lift);L.rotate(a);L.scale(sx,sy);L.drawImage(b,-b.width/2,-b.height,b.width,b.height);L.restore();
 dzKeep(X+dx-6,F-16,48,20);   // where he lies
 // the hat: popped up at the hit, flies in an arc spinning, lands ~0.55 s, rolls away and wobbles to a stop, then lies flat
 const h=sp.hat,hw=h.width;let hx,hy,rot;
 if(k<0.55){const q=k/0.55;hx=X-2+q*36;hy=F-38-Math.sin(q*Math.PI)*16+q*q*34;rot=q*7}
 else{const r=Math.min(1,(k-0.55)/1.6),e=1-(1-r)*(1-r);hx=X+34+e*30;hy=F-4;rot=r<1?Math.sin(r*22)*(1-r)*0.6:0}
 L.save();L.translate(Math.round(hx),Math.round(hy));L.rotate(rot);L.drawImage(h,-hw/2,-4,hw,8);L.restore()}
/**
 * The townsfolk at the windows: small pixel-art heads, each a few rows of letters (one letter = one pixel).
 * h hat, S skin, s skin shade, e eye, H hair, W white (beard, moustache), G grey hair, o glasses, R red nose,
 * b bonnet, B blue bandana, O orange bandana, d shadow under a hat brim.
 */
const DZ_FOLK_COL={h:'#6e4420',S:'#f0b48a',s:'#cf8f66',e:'#2b1d14',H:'#8a5a2b',W:'#f2eee4',G:'#c9c4b8',o:'#8a9098',R:'#d8665a',b:'#5a86c8',B:'#2f6fc0',O:'#e8862a',d:'#3a2414',k:'#2b2622'};
const DZ_FOLK={
 man:['..hhh..','.hhhhh.','hhhhhhh','.SSSSs.','.SeSes.','.SSSSs.','..SSs..'],
 bonnet:['.bbbbb.','bbHHHbb','bHSSSsb','bSeSesb','bSSSSsb','.bSSsb.'],
 oldman:['..SSS..','.SSSSs.','.SeSes.','.SSSSs.','.WWWWW.','..WWW..'],
 kid:['..HHH..','.HHHHH.','.SeSes.','.SSSSs.','..SSs..'],
 smitty:['..SSS..','GSSSSsG','GoeSeoG','.SSRSs.','.WWWWW.','.SSSSs.'],
 hunter:['.kkkkk.','kkkkkkk','.ddddd.','.dedde.','.BBBBB.','.OOOOO.']};
/** The windows (small-canvas pixels: the glass inside each frame) and who's behind each; Smitty and you are in the gunsmith's. */
const DZ_WIN=[{x:16,y:52,w:16,h:12,folk:[['man',5]]},{x:51,y:52,w:16,h:12,folk:[['bonnet',5]]},{x:51,y:83,w:18,h:18,folk:[['oldman',6]]},
 {x:117,y:53,w:17,h:14,folk:[['kid',5]]},{x:185,y:53,w:18,h:14,folk:[['bonnet',6]]},{x:113,y:89,w:26,h:22,folk:[['smitty',5],['hunter',15]],you:true},{x:181,y:89,w:26,h:22,folk:[['man',9]]}];
/**
 * dzFolk(L, up, t): the faces at the windows. up = 0 (all hidden below the sills) … 1 (all peeking); each window
 * rises a little after the last, so they come up one by one; t wiggles their eyes now and then. The window's cross
 * bars are drawn again over them, so they're really behind the glass. wave = Smitty bobbing (he's excited).
 */
function dzFolk(L,up,t,wave){DZ_WIN.forEach((W,i)=>{const u=Math.max(0,Math.min(1,up*DZ_WIN.length-i*0.6));if(u<=0)return;
  L.save();L.beginPath();L.rect(W.x,W.y,W.w,W.h);L.clip();
  W.folk.forEach(([who,ox],j)=>{const rows=DZ_FOLK[who],hh=rows.length,e=u*u*(3-2*u),bob=who==='smitty'&&wave?Math.round(Math.abs(Math.sin(t*9))*2):0;
   const y0=Math.round(W.y+W.h-e*(hh-1)-bob),look=Math.floor(t*0.7+i)%3===0?1:0;
   rows.forEach((r,ry)=>[...r].forEach((ch,rx)=>{if(ch==='.')return;let c=DZ_FOLK_COL[ch];if(ch==='e'&&look&&rx<6){c=DZ_FOLK_COL.S;L.fillStyle=DZ_FOLK_COL.e;L.fillRect(W.x+ox+rx+1,y0+ry,1,1)}L.fillStyle=c;L.fillRect(W.x+ox+rx,y0+ry,1,1)}))});
  L.fillStyle='#2b1d14';L.fillRect(W.x+Math.floor(W.w/2),W.y,1,W.h);L.fillRect(W.x,W.y+Math.floor(W.h/2),W.w,1);L.restore()})}
/**
 * dzDust(L, t, strength): wind along the street: specks of sand blown right to left, low over the ground, with a
 * wobble; every few seconds a gust lifts a dithered puff of dust that rolls along and thins out. strength 0…1.
 */
function dzDust(L,t,st){if(st<=0)return;for(let i=0;i<26;i++){const sp=38+(i*13)%30,x=((330-(t*sp+i*53)%360)+360)%360-20,y=124+(i*37)%50+Math.sin(t*3+i)*2;
  L.fillStyle=i%3?'rgba(240,216,168,'+(0.55*st)+')':'rgba(255,240,208,'+(0.7*st)+')';L.fillRect(Math.round(x),Math.round(y),i%4?1:2,1)}
 const g=(t/4.5)%1,gx=320-g*380,gy=150;if(g<0.9){for(let k=0;k<5;k++){const px=gx+k*9,r=6+k*2+g*6;for(let yy=-r;yy<=r;yy+=1)for(let xx=-r;xx<=r;xx+=1){if(xx*xx+yy*yy>r*r)continue;if(((Math.round(px)+xx)+(gy+yy))%2)continue;   // a dithered (every-other-pixel) puff
   L.fillStyle='rgba(236,208,160,'+(0.28*st*(1-g))+')';L.fillRect(Math.round(px+xx),Math.round(gy+yy-k),1,1)}}}}
/** dzWind(level): the wind's sound, a soft howl of filtered noise that swells and fades; level = how loud (0 = silent). */
function dzWind(level){const a=audio();if(!a||muted)return;try{if(!dzWind.n){const len=a.sampleRate*4,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);let lp=0;for(let i=0;i<len;i++){lp+=((Math.random()*2-1)-lp)*0.05;d[i]=lp*4}
   const src=a.createBufferSource();src.buffer=b;src.loop=true;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=520;bp.Q.value=0.8;const g=a.createGain();g.gain.value=0;
   const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=0.18;lg.gain.value=180;lfo.connect(lg);lg.connect(bp.frequency);lfo.start();
   src.connect(bp);bp.connect(g);g.connect(busOut('sfx'));src.start();dzWind.n={g}}
  dzWind.n.g.gain.setTargetAtTime(level,a.currentTime,level>0?0.6:0.08)}catch(e){}}
/* ---- the shots, in order. len = seconds; lines = [start, who, text]; Smitty's and your lines wait for a click ---- */
/** DZ_END: the ending's frames from the game (img/scenes/ending.webp): frames a second, how many, how many per row, its length. */
const DZ_END={fps:12,n:123,cols:4,T:10.2};
const DZ_SONG_LEN=DZ_SONG.reduce((a,l)=>a+dzLineLen(l),0);
const DZ_HOP=12.4;                                                          // when Smitty hops down ("Watch, it's about to start.")
const DZ_SHOTS=[
 {id:'shop',bubSide:'right',name:'Smitty: "Wait"',len:14.6,lines:[[0.3,'smitty','Wait, don\'t go out yet.'],[2.5,'smitty','Someone\'s been called out for a duel.'],[5.1,'you','Anyone you know?'],[7.0,'smitty','Most likely someone wants to beat Baxter Scruffs for the title of best duelist in the county.'],[11.8,'smitty','Watch, it\'s about to start.']],
  draw:(L,t)=>{const face=DZ.mouth;const m=t<DZ_HOP?dzSmTop(L,face):dzSmHop(L,t-DZ_HOP,face);DZ.mx=m[0];DZ.my=m[1]}},
 {id:'call',name:'The call-out',len:6.5,lines:[[3.3,'chal','Baxter, I\'m calling you out.']],
  draw:(L,t)=>{dzStreet(L,1);dzFolk(L,Math.max(0,(t-0.8)/3.2),t);dzDoors(L,0);dzDoors(L,0,'flaps');const k=Math.min(1,t/3),x=340-k*110,walk=t<3,fr=walk?'sideL_walk'+(1+Math.floor(t*6)%4):'sideL_stand';dzFoot(L,dzCh(fr),x,158,1);dzTalk(L,'chal',fr,x,158);dzDust(L,t,1);DZ.wind=0.05;DZ.mx=x-3;DZ.my=126}},   // folk peek out one by one as he calls
 {id:'baxter',name:'Baxter walks out',len:11.8,lines:[[6.6,'baxter','I suppose it\'s time to write a new verse for a new versus.']],
  draw:(L,t)=>{dzStreet(L,1);dzFolk(L,t<10.6?1:Math.max(0,1-(t-10.6)/0.5),t);dzFoot(L,dzCh('sideL_stand'),230,158,1);dzDust(L,t+7,1);DZ.wind=0.05;   // the faces duck out of sight (10.6–11.1 s) just before the clock strikes
   // he pushes through the doors at 0.6 s, strolls into the street playing (0.6–5 s), swings the guitar onto his
   // back (5–5.8 s), then turns side-on to face the man
   const out=Math.min(1,Math.max(0,(t-0.6)/4.4)),x=24+out*86,foot=120+Math.min(1,out*2.2)*38;
   const op=dzDoorSwing(t,0.35,1.25);dzDoors(L,op,'bg');                  // he pushes the doors at 0.35 s; through by 1.25 s
   const fr=t<0.6?null:t<5?'q_guitarwalk'+(1+Math.floor(t*5)%4):t<5.4?'q_swing1':t<5.8?'q_swing2':'side_stand';
   dzDoors(L,op,'flaps');if(fr){dzFoot(L,dzBx(fr),x,foot,1);dzTalk(L,'baxter',fr,x,foot)}
   DZ.mx=x+2;DZ.my=foot-30;if(t>=0.6&&t<5)DZ.notes=[x+10,foot-44]}},
 {id:'chimes',name:'The tower and the 12 chimes',len:DZ_CHIMES_LEN,lines:[],
  draw:(L,t)=>{let k=-1;for(let i=0;i<12;i++)if(t>=DZ_CUT_AT[i])k=i;
   if(k<0){dzTower(L,t);return}
   dzChimeShot(L,k,t-DZ_CUT_AT[k],(k<11?DZ_CUT_AT[k+1]:DZ_CHIMES_LEN)-DZ_CUT_AT[k])}},
 {id:'reveal',name:'The draw',len:4.1,lines:[],
  draw:(L,t)=>{dzStreet(L,1);
   // rev. 6: the first half second is dead still and dead silent (no wind, no music, nobody moves): the held breath.
   // Then as before, 0.5 s later: Baxter is revealed with his BACK to the man, mirror up, gun pointed back over his
   // shoulder. The man draws; Baxter fires first; the man falls and his hat rolls away.
   const u=t-0.5;DZ.wind=u<0?0:u>0.7?0.04:0;
   dzFoot(L,dzBx(u<0.55?'qL_mirror1':u<0.8?'qL_mirror2':'qL_mirror1'),110,158,1);
   dzChFall(L,u-0.6,u<0.35?'sideL_stand':'sideL_draw'+(u<0.5?1:2));
   if(u>=0.55&&u<0.7){L.fillStyle='#fff8d8';L.fillRect(0,0,320,180)}
   if(u>0.7)dzDust(L,t,Math.min(1,(u-0.7)/0.8))}},
 {id:'drop',name:'"A dozen \'til you drop"',len:2.4+DZ_SONG_LEN+1.2,lines:[[0.3,'baxter','A dozen \'til you drop.',2.6]],
  draw:(L,t)=>{dzStreet(L,1);dzFolk(L,t<1.4?0:Math.min(1,(t-1.4)/2),t,true);dzChFall(L,9,'sideL_stand');dzDust(L,t+3,1);DZ.wind=0.04;   // the fallen man and his hat, where they came to rest; the faces come back up (Smitty bobbing)
   // he tips his hat, swings the guitar round, and strolls back into the saloon, singing
   // rev. 4: he strolls to the doors (arriving 2.2 s before the song ends), pushes them open with his shoulder, steps
   // through between the swinging flaps and fades into the dark inside; then the doors swing shut and settle behind him
   // rev. 6: on his way he stops (s 1.2–2.6) and turns to tip his hat towards the gunsmith's window, where you and
   // Smitty are watching; the walk makes up the time after, so he still reaches the doors on the same beat
   const s=t-2.4,len=DZ_SONG_LEN,arrive=len-2.2,P0=1.2,P1=2.6,sw=s<P0?s:s<P1?P0:s-(P1-P0),walkT=arrive-(P1-P0);
   const k=Math.min(1,Math.max(0,sw/walkT)),inQ=Math.min(1,Math.max(0,(s-arrive)/0.8)),tipping=s>=P0&&s<P1;
   const x=110-k*86,foot=k<1?158-Math.min(1,Math.max(0,(k-0.55)/0.45))*36:122-inQ*3;
   const fr=t<1.6?'qL_tip'+(t<0.8?1:2):s<0?'qL_guitar1':tipping?(s-P0<0.25||s-P0>1.15?'q_stand':'q_tip'+(s-P0<0.7?1:2)):'qL_guitarwalk'+(1+Math.floor(t*4)%4);
   const op=dzDoorSwing(t,2.4+arrive-0.05,2.4+arrive+0.75);
   if(k<1){dzDoors(L,op);dzFoot(L,dzBx(fr),x,foot,1);dzTalk(L,'baxter',fr,x,foot)}                       // walking up: he's in front of the doors
   else{dzDoors(L,op,'bg');if(inQ<1){L.save();L.beginPath();L.rect(12,82,24,38);L.clip();L.globalAlpha=1-inQ;dzFoot(L,dzBx(fr),24,foot,1);L.restore()}dzDoors(L,op,'flaps')}   // going in: inside the doorway, fading into the dark, the flaps in front of him
   DZ.mx=x;DZ.my=foot-30;if(s>=0&&inQ<0.6)DZ.notes=[x-10,foot-44];DZ.songT=s}},
 {id:'after',bubSide:'right',name:'Smitty: "Ask him"',len:13.6,lines:[[0.3,'smitty','I don\'t know how he does it…'],[2.9,'smitty','You should ask him, and let me know.'],[5.8,'smitty','I\'ll tell you where you can find him. Tell him Smitty will give HIM a discount if he gives you lessons on dueling.'],[11.4,'you','Thanks, old man.']],
  draw:(L,t)=>{const m=dzSmBack(L,t,true)||dzSmTop(L,DZ.mouth,t,true);DZ.mx=m[0];DZ.my=m[1]}},
 {id:'mirror',name:'The mirror and the door',len:DZ_END.T,lines:[],
  draw:(L,t)=>dzMirrorShot(L,t)}];
/**
 * dzMirrorShot: the ending (rev. 5, Jan 1). Rendered frame by frame FROM THE GAME ITSELF (dzeFrame in
 * src/game/120_gunsmith_intro.js, 12 frames a second, packed into img/scenes/ending.webp), because it uses the game's
 * real 3D shop: the camera truly turns inside the room, from Smitty at the counter round to the big mirror on the right
 * wall by the entrance, past the crates, the gun case and the barrel. The hunter (the new 8-direction walk set) walks
 * in, past the mirror, glancing at it with only a turn of his head, and out through the front door. The mirror shows
 * a true reflection (the room drawn again from the camera's mirror-image spot, flipped): it copies him exactly until
 * the last moment, as he heads out; then it stops, turns its head to look out of the glass with golden eyes, and
 * walks off on its own, late. Then the fade.
 */
function dzMirrorShot(L,t){const im=scenePic('ending.webp');if(!picReady(im)){L.fillStyle='#3a2414';L.fillRect(0,0,320,180);return}
 const f=Math.min(DZ_END.n-1,Math.floor(t*DZ_END.fps));L.drawImage(im,(f%DZ_END.cols)*320,Math.floor(f/DZ_END.cols)*180,320,180,0,0,320,180)}

/** What each shot sounds like (cue(at, fn) runs fn once when the shot's clock passes `at`, in seconds). */
const DZ_SOUNDS={
 baxter:cue=>{for(let b=0;b<6;b++)cue(0.7+b*0.72,()=>dzStrum(b%2?'D':'G',0.05));[['D4',2,'o',0.9],['G4',2,'u',1.6],['B4',3,'o',2.3]].forEach(([n,beats,v,at])=>cue(at,()=>dzSing(n,beats,v,0.6)))},   // he plays and hums as he strolls out
 chimes:cue=>DZ_STRIKE.forEach(at=>cue(at,dzChime)),
 reveal:cue=>cue(1.05,dzBang),                                                                       // after the half second of silence
 drop:cue=>{let a=2.4;DZ_SONG.forEach((l,li)=>{let b=a;l[1].forEach(([n,beats,v],ni)=>{const f=li===DZ_SONG.length-1?Math.max(0,1-ni/l[1].length):1;   // the last line fades out as he goes inside
   cue(b,()=>{dzSing(n,beats,v,f);if(ni%2===0)dzStrum(ni%4?'D':'G',0.04*f)});b+=beats*DZ_BEAT});a+=dzLineLen(l)})},
 mirror:cue=>{const step=()=>{noise(0.05,700,0.09);tone(120,0.06,'triangle',0.05)};                  // one footstep on the boards
  for(let k=0;k<6;k++)cue(2.0+k*0.41,step);for(let k=0;k<5;k++)cue(5.5+k*0.41,step);                 // up to the mirror, a stop, then on to the door
  cue(6.2,()=>{tone(300,0.5,'sawtooth',0.03,180);noise(0.4,500,0.06)});                              // the door creaks open
  cue(6.5,()=>{tone(1320,1.6,'sine',0.035);tone(1985,1.2,'sine',0.02)})}};                           // a thin ring: the golden eyes
DZ_SHOTS.forEach(s=>{s.sounds=DZ_SOUNDS[s.id]});
/** dzOver: what's drawn over the picture at full size: music notes floating up from his guitar, and the song's words. */
function dzOver(g,scene){
 if(DZ.notes)[0,1,2].forEach(i=>{const ph=(scene.clock*0.6+i/3)%1,im=BX_IMG('note'+(1+i%2));if(picReady(im)){g.globalAlpha=1-ph;g.drawImage(im,DZ.notes[0]*3+Math.sin(ph*6+i)*12,DZ.notes[1]*3-ph*60,18,22);g.globalAlpha=1}});
 if(DZ.songT==null||DZ.songT<0)return;let a=0;const li=DZ_SONG.findIndex(l=>{const n=dzLineLen(l);if(DZ.songT<a+n)return true;a+=n;return false});if(li<0)return;   // li = the line being sung, a = when it began
 const fade=li===DZ_SONG.length-1?Math.max(0,1-(DZ.songT-a)/dzLineLen(DZ_SONG[li])):1;g.globalAlpha=fade;rr(g,170,52,620,44,12);g.fillStyle='rgba(28,20,14,0.75)';g.fill();
 g.font='italic 21px '+RYE;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff1c4';g.fillText('♪ '+DZ_SONG[li][0]+' ♪',480,74);g.globalAlpha=1}
/** The whole scene, ready to play (startAt = a shot's id, to begin partway). */
const dozenScene=startAt=>new StoryScene({shots:DZ_SHOTS,waits:['smitty','you'],blip:dzBlip,over:dzOver,
 wind:v=>{if(v!==dzWind.last){dzWind.last=v;dzWind(v)}},stop:()=>{dzWind(0);dzWind.last=0}},startAt);
if(window.__TESTMODE)Object.assign(window.__DGX,{dozenScene,DZ_SHOTS});

/* ---------- The Gunsmith intro: the hold-up at Smitty's (approved Dec 25) ----------
   Plays once for new players, right after the opening (skip it from the pause menu or Settings while it plays).
   Drawn at 320x180 native pixels and scaled x3 (real pixel art), first person with the Campaign Trail HUD.
   Lean out (hold W) from cover while Smitty keeps Cecil busy; the ring above Cecil is the Campaign Trail ring.
   Sounds and voice lines are files in audio/gsi/. The art is the sprite set in sprites/cast. */
/*
 * HOW THIS FILE IS BUILT, in simple terms:
 *  - Everything is drawn on a small 320 × 180 canvas (LR) as real pixel art, then scaled up 3× to the screen.
 *  - The gun shop is a simple 3D room. The floor, ceiling and walls are drawn pixel by pixel, looking up each pixel
 *    in a wall texture (renderRoom), like old first-person games. People and props are flat pictures standing in
 *    the room ("billboards", bb), drawn far-to-near so nearer things cover farther ones.
 *  - The scene is a series of "beats", one after another: street (riding into town) → door → cover0 (first cover,
 *    lean out while Cecil's back is turned) → crawl0 / dash0 (moving between cover) → cover1 → dash1 → barrel
 *    (reaching for the ammo) → shot (pop out and shoot the gun from Cecil's hand) → gone (he runs; the back door slams) → sale (Smitty's
 *    counter and the hero shots). GS.st = the current beat, GS.t = seconds into it.
 *  - Sounds are cued by an event log (E): "at 2.5 s into this beat, play the slam". Because drawing happens every
 *    frame, E remembers the last time it checked (GSB.prev) and fires an event only when its moment is crossed, so
 *    each sound plays exactly once even if frames are uneven.
 *  - The whole file is wrapped in (function(){ ... })(), an "immediately run function": everything inside is private
 *    to this file, so its many short names (L, S, C, E...) can't clash with the rest of the game. The only things
 *    shared outside are GS_CAST (pictures and entry points other screens use) and the game hooks at the end.
 */
/** What other screens borrow from the scene (set at the end of the file): the street picture, Smitty's and Cecil's sprites, the wall art, and ways to start the scene. */
let GS_CAST=null;
(function(){
/* Hold-up at the Gunsmith · animated first-person storyboard (Dec 24). Rendered at 320x180 native pixels, shown at 3x. */
/**
 * GSB = shared per-frame scratch values: cur / prev (the event clock now and last time, for E), gauge / gaugeLab (the
 * lean-out meter), glow (the highlight on the thing to interact with).
 */
const GSB={};
/** The small canvas: LW × LH = 320 × 180; LR = the canvas, L = its drawing context. */
const LW=320,LH=180,LR=document.createElement('canvas');LR.width=LW;LR.height=LH;const L=LR.getContext('2d');L.imageSmoothingEnabled=false;
/**
 * IMG = a raw image the size of the small canvas, and BUF = the same pixels seen as one 32-bit number each. The room
 * renderer writes colours straight into BUF (much faster than drawing thousands of 1-pixel rectangles), then puts IMG
 * on the canvas in one go.
 */
const IMG=L.createImageData(LW,LH),BUF=new Uint32Array(IMG.data.buffer);
/** '#rrggbb' → [red, green, blue]. */
const rgb=h=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
/** Packs red, green, blue into one 32-bit pixel value (fully opaque) in the order the browser stores pixels. */
const pk=(r,g,b)=>(255<<24)|(Math.min(255,b|0)<<16)|(Math.min(255,g|0)<<8)|Math.min(255,r|0);
/** Makes a w × h picture by running a drawing function f(R, g) on a fresh canvas (R = paint a pixel block). Used for every sprite and texture. */
function mk(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const R=(x,y,ww,hh,col)=>{if(!col)return;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),ww,hh)};f(R,g);return c}
/** Turns a texture picture into raw pixel numbers { w, h, u }, so the renderer can look up a colour quickly. */
function texData(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,u=new Uint32Array(d.buffer.slice(0));return{w:c.width,h:c.height,u}}
// ---------- tiny pixel fonts (3x5 and 5x7) ----------
/** Tiny 3 × 5 pixel font (each letter = 15 ones and zeros, row by row), for signs and labels in the art. */
const F3={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110','%':'101001010100101','-':'000000111000000','.':'000000000000010','·':'000000010000000',' ':'000000000000000','$':'011110010011110',"'":'010010000000000','!':'010010010000010'};
/** Paints text in the tiny font; sc = pixel size. */
function txt3(R,s,x,y,col,sc){sc=sc||1;let cx=x;for(const ch of s.toUpperCase()){const g=F3[ch]||F3[' '];for(let i=0;i<15;i++)if(g[i]==='1')R(cx+(i%3)*sc,y+Math.floor(i/3)*sc,sc,sc,col);cx+=4*sc}return cx-x}
/** How wide text is in the tiny font. */
const w3=(s,sc)=>s.length*4*(sc||1)-(sc||1);
// ---------- palette ----------
/** The scene's colour palette: planks, floor, iron, brass, the lamp, and so on (one place to tweak the look). */
const C={plank:'#a8743f',plank2:'#9a6838',seam:'#6e4626',base:'#6e4420',floor:'#b07a44',floor2:'#a26e3c',fseam:'#7a4e28',ceil:'#5a3a22',beam:'#4a2e1a',
 glass:'#bfe0ea',glassD:'#8fc0cc',brass:'#e0b33a',brassD:'#a8802a',iron:'#5a5f66',ironD:'#3a3f46',green:'#2f5a44',greenL:'#3f7058',kraft:'#c9a066',kraftD:'#a8804a',red:'#c0392b',white:'#f6f0e4',blue:'#2f5fd0',blueD:'#1f3f9a',blueL:'#5a86e8',yel:'#f2c94c',yelD:'#c99a1c'};
// ---------- textures for the walls ----------
// The walls are textured at 16 texture pixels per foot of wall (the room is measured in feet).
const PXF=16; // texture pixels per foot
/** Vertical wall planks: alternating shades, with dark seams. */
function planks(R,w,h,top){for(let x=0;x<w;x+=12){R(x,0,12,h,(x/12)%2?C.plank:C.plank2);R(x,0,1,h,C.seam);for(let k=0;k<3;k++){const y=(x*7+k*41)%h;R(x+4,y,1,1,C.seam)}}R(0,h-10,w,10,C.base);R(0,h-10,w,1,'#8a5a2b')}
/** A rifle on the wall rack: barrel, receiver, lever and stock. */
function rifle(R,x,y,len){/* barrel, receiver, lever, shaped stock */R(x,y,len-16,2,C.ironD);R(x,y,len-16,1,'#8a9098');R(x+2,y+2,len-22,1,'#5a3a1c');R(x+len-18,y-1,6,4,C.iron);R(x+len-18,y-1,6,1,'#c9ced6');R(x+len-16,y+3,4,2,C.ironD);R(x+len-12,y,10,3,'#8a5a2b');R(x+len-12,y,10,1,'#b07a44');R(x+len-4,y+1,4,4,'#7a4b22');R(x+len-3,y+5,3,1,'#5a3a1c')}
/** A small revolver on the pegboard. */
function revolver(R,x,y){R(x,y,7,2,C.ironD);R(x,y,7,1,'#8a9098');R(x+6,y-1,4,4,C.iron);R(x+7,y,2,1,'#c9ced6');R(x+9,y+2,3,4,'#7a4b22');R(x+9,y+2,1,4,'#9a6a3a');R(x+7,y+3,2,2,C.ironD)}
/** A Wanted poster on the wall, with a little face. */
function poster(R,x,y,face){R(x,y,27,30,'#efe0bc');R(x,y,27,1,'#d8c49a');R(x+26,y,1,30,'#d8c49a');R(x,y+29,27,1,'#cbb488');txt3(R,'WANTED',x+2,y+2,'#6a3a1c');R(x+8,y+9,11,11,'#d8c49a');R(x+10,y+11,7,7,face||'#c98f6a');R(x+9,y+9,9,3,'#3a2414');R(x+11,y+14,1,1,'#2b1d14');R(x+15,y+14,1,1,'#2b1d14');R(x+5,y+22,17,1,'#8a6a44');R(x+7,y+25,13,1,'#8a6a44');R(x+12,y-1,3,2,'#5a5f66')}
/** The back wall's texture (20 ft × 9 ft): planks, the shop sign, gun racks, shelves of ammo, posters. Also used as the counter screen's wall. */
const BACK=mk(20*PXF,9*PXF,(R,g)=>{const W=320,H=144;planks(R,W,H);
 // painted sign board
 R(110,8,100,16,'#3a2414');R(111,9,98,14,'#4a2e1a');txt3(R,'SMITTY W. JENSEN',160-w3('SMITTY W. JENSEN')/2,11,'#f6e7c8');txt3(R,'GUNSMITH',160-w3('GUNSMITH')/2,17,C.yel);
 // rifle rack above the counter
 R(118,30,144,40,'#7a4b22');R(118,30,144,2,'#9a6a3a');R(120,32,140,36,'#6e4420');for(let k=0;k<4;k++){rifle(R,124,37+k*8,64);rifle(R,196,37+k*8,62)}for(const x of [122,190,258])R(x,32,2,36,'#5a3a1c')
 // deer head
 R(62,20,14,12,'#8a5a32');R(64,30,10,8,'#7a4a28');R(66,37,6,3,'#3a2414');R(58,14,4,8,'#e8dcc0');R(78,14,4,8,'#e8dcc0');R(56,12,4,3,'#e8dcc0');R(80,12,4,3,'#e8dcc0');R(66,24,2,2,'#1a1a1a');R(72,24,2,2,'#1a1a1a');R(60,32,18,4,'#5a3a1c');
 // back door frame (x = -8..-5 ft -> 32..80 px)
 R(28,48,56,96,'#3a2414');R(30,50,52,94,'#5a3a1c');R(30,50,52,2,'#8a5a2b');R(34,54,44,90,'#8a5a2b');for(const [px_,py_,pw,ph] of [[38,58,16,32],[58,58,16,32],[38,96,16,40],[58,96,16,40]]){R(px_,py_,pw,ph,'#6e4420');R(px_,py_,pw,1,'#5a3a1c');R(px_,py_,1,ph,'#5a3a1c');R(px_+1,py_+ph-1,pw-1,1,'#a06a38');R(px_+pw-1,py_+1,1,ph-1,'#a06a38')}R(34,62,6,3,C.ironD);R(34,124,6,3,C.ironD);R(71,96,4,5,C.brass);R(72,97,2,2,'#f6d870');R(36,92,40,2,'#6e4420');
 // posters, clock, shelf of boxes
 poster(R,92,62,'#c98f6a');poster(R,280,40,'#e0b090');R(280,80,30,3,'#6e4420');for(let k=0;k<3;k++){R(282+k*9,72,8,8,[C.red,C.blue,'#5a9a40'][k]);R(282+k*9,72,8,2,'#ffffff40')}
 
 // the safe recess shadow
 R(232,96,52,38,'#5a3a20')});
/** The left wall's texture (26 ft × 9 ft): planks, a window, racks. */
const LEFT=mk(26*PXF,9*PXF,(R,g)=>{const W=416,H=144;planks(R,W,H);
 // the loud NON-LETHAL AMMO display (z 10..18 ft -> x 160..288)
 R(156,14,136,74,'#1a2a6a');R(158,16,132,70,C.blue);R(160,18,128,66,C.blueD);R(162,20,124,62,C.blue);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;}
 txt3(R,'NON-LETHAL',224-w3('NON-LETHAL',2)/2,26,'#ffffff',2);txt3(R,'AMMO',224-w3('AMMO',3)/2,42,'#ffffff',3);
 R(214,62,20,14,'#d52b1e');R(222,64,4,10,'#ffffff');R(217,67,14,4,'#ffffff');
 const star=(cx,cy,r)=>{for(let y=-r-2;y<=r+2;y++)for(let x=-r-2;x<=r+2;x++){const d=Math.hypot(x,y),a=Math.atan2(y,x),sp=r+Math.cos(a*8)*2;if(d<=sp)R(cx+x,cy+y,1,1,d<r-2?C.yel:C.yelD)}};star(170,26,5);star(278,30,6);star(176,74,4);star(272,72,5);
 
 // shelf with stacked kraft boxes
 R(160,122,128,4,'#6e4420');R(160,126,128,8,'#5a3a20');const box=(x,y)=>{/* front, top and side faces */R(x+2,y-3,17,3,C.blueL);R(x+3,y-3,16,1,'#8ab0f4');R(x+17,y-2,3,10,'#173078');R(x+17,y-3,2,1,C.blueL);R(x,y,17,9,C.blue);R(x,y,17,1,'#4a78e0');R(x,y+8,17,1,C.blueD);txt3(R,'AMMO',x+1,y+2,'#ffffff');R(x+1,y+7,1,1,C.brass);R(x+3,y+7,1,1,C.brass);R(x+5,y+7,1,1,C.brass)};
 
 // 90% OFF tag
 R(252,92,30,16,'#fff8ec');R(252,92,30,1,C.red);txt3(R,'90%',255,95,C.red);txt3(R,'OFF',268,95,C.red);R(254,102,26,1,C.red);txt3(R,'SALE',258,103,'#8a2a1c');
 poster(R,40,50);poster(R,80,56,'#e0b090');R(330,40,40,30,'#e8dcc0');R(332,42,36,26,'#cfe0c8');txt3(R,'DRY GULCH',334,44,'#3a5a2a')});
/** The right wall's texture: planks and the back door's frame. */
const RIGHT=mk(26*PXF,9*PXF,(R,g)=>{const W=416,H=144;planks(R,W,H);
 const win=x=>{R(x,30,52,50,'#4a2e1a');R(x+3,33,46,44,'#fff1c8');R(x+3,33,46,10,'#ffe7a0');R(x+25,33,2,44,'#4a2e1a');R(x+3,54,46,2,'#4a2e1a')};win(100);win(212);
 R(352,60,56,3,'#6e4420');for(let k=0;k<4;k++){R(356+k*12,40,2,20,C.ironD);R(355+k*12,52,4,8,'#7a4b22')}poster(R,30,46);
 /* the big mirror (Jan 1): on the right wall near the entrance (u 348–396 = 2.25 ft … −0.75 ft from the front wall
    line… now u 280–344 = 6.5 … 2.5 ft from the front wall, 0.6–6.6 ft up; the rifle rack moved nearer the door). A carved
    frame and silvered glass; in the "A Dozen 'Til You Drop" ending the glass shows a real reflection (MIRROR below),
    everywhere else this plain silver. */
 R(276,34,72,104,'#5a3a1c');R(278,36,68,100,'#8a5a2b');R(280,38,64,96,'#c9a046');R(282,40,60,92,'#7d93a0');R(282,40,60,40,'#8fa5b2');
 for(let k=0;k<8;k++)R(290+k,120-k*4,2,1,'#c8d6de');R(336,44,2,84,'#a8bac4');R(300,30,24,5,'#8a5a2b');R(306,27,12,3,'#6e4420')});
/** MIRROR: the mirror's glass on the right wall (x = 10 ft), as world corners: z from 2.5 to 6.5, y from 0.6 to 6.6. */
const MIRROR={x:10,z0:2.5,z1:6.5,y0:0.6,y1:6.6};
/**
 * FRONT (Jan 1): the shop's front wall, seen from inside (it used to reuse the back wall's picture). Planks, the
 * entrance in the middle (x −2 … 2 ft, 7 ft tall: daylight when it's open, S.front = how open, drawn in scene), and
 * a window either side looking out at the street's light.
 */
const FRONT=mk(20*PXF,9*PXF,(R,g)=>{const W=320,H=144;planks(R,W,H);
 const win=x=>{R(x,30,60,48,'#4a2e1a');R(x+3,33,54,42,'#fff1c8');R(x+3,33,54,10,'#ffe7a0');R(x+29,33,2,42,'#4a2e1a');R(x+3,52,54,2,'#4a2e1a')};win(36);win(224);
 R(122,28,76,116,'#4a2e1a');R(126,32,68,112,'#5a3a1c');for(let y=40;y<140;y+=14)R(128,y,64,1,'#3a2414');R(186,84,4,4,C.brass)});
// The three wall textures as raw pixel numbers, for the renderer.
const TB=texData(BACK),TLf=texData(LEFT),TRt=texData(RIGHT),TFr=texData(FRONT);
// ---------- sprites (billboards); h = height in feet ----------
/** The props drawn as billboards in the room (counter, barrel, crates, safe, display case...), each with its height in feet. */
const SPR={};
SPR.case=mk(100,50,R=>{R(0,14,100,36,'#7a4b22');R(0,14,100,3,'#9a6a3a');R(2,1,96,14,'#5a3a1c');R(4,2,92,12,C.glass);R(4,2,92,1,'#ffffff');R(4,11,92,3,'#c95a4a');for(let k=0;k<4;k++)revolver(R,10+k*22,5);R(3,19,45,27,'#6e4420');R(52,19,45,27,'#6e4420');R(5,21,41,23,'#7a4b22');R(54,21,41,23,'#7a4b22');R(43,29,3,6,C.brass);R(54,29,3,6,C.brass);for(let y=23;y<43;y+=5){R(6,y,39,1,'#6a4020');R(55,y,39,1,'#6a4020')}[0,96].forEach(x=>{R(x,14,4,4,C.brass);R(x,46,4,4,C.brass)})});
SPR.crates=mk(80,64,R=>{const cr=(x,y,w,h,lab)=>{R(x,y,w,h,'#b88a4e');R(x,y,w,2,'#d0a466');R(x,y+h-2,w,2,'#8a5a2b');R(x,y,2,h,'#8a5a2b');R(x+w-2,y,2,h,'#8a5a2b');for(let k=1;k<4;k++)R(x,y+k*h/4,w,1,'#9a6c38');R(x+1,y+1,2,2,C.brassD);R(x+w-3,y+1,2,2,C.brassD);R(x+1,y+h-3,2,2,C.brassD);R(x+w-3,y+h-3,2,2,C.brassD);if(lab)lab(x,y,w,h)};
 cr(0,30,46,34,(x,y,w,h)=>{txt3(R,'RIFLES',x+w/2-w3('RIFLES')/2,y+8,'#5a2a14');txt3(R,'HANDLE',x+w/2-w3('HANDLE')/2,y+16,'#5a2a14');txt3(R,'WITH CARE',x+w/2-w3('WITH CARE')/2,y+22,'#5a2a14')});
 cr(44,38,36,26,(x,y,w,h)=>{txt3(R,'AMMO',x+w/2-w3('AMMO')/2,y+10,'#8a1a14');R(x-1,y+8,2,6,'#c9a46a');R(x+w-1,y+8,2,6,'#c9a46a')});
 cr(6,4,36,26,(x,y,w,h)=>{txt3(R,'COLT',x+w/2-w3('COLT')/2,y+10,'#5a2a14')})});
SPR.barrel=mk(36,46,R=>{for(let y=4;y<46;y++){const b=Math.round(Math.sin((y-4)/41*Math.PI)*3);const x0=3-b,w=30+2*b;R(x0,y,w,1,'#9a6a3a');for(let k=0;k<6;k++){const sx=x0+Math.round((k+0.5)*w/6);R(sx,y,1,1,'#7a4a28')}R(x0,y,3,1,'#6e4420');R(x0+w-3,y,3,1,'#b07a44');R(x0+Math.round(w*0.62),y,3,1,'#b8834e')}for(const y of [8,20,30,41]){const b=Math.round(Math.sin((y-4)/41*Math.PI)*3);R(3-b,y,30+2*b,2,C.ironD);R(3-b,y,30+2*b,1,'#8a9098')}R(3,1,30,4,'#7a4b22');R(4,0,28,2,'#b07a44');for(let x=8;x<30;x+=6)R(x,0,1,4,'#6e4420');R(3,4,30,1,'#5a3a1c')});
SPR.box=mk(20,15,R=>{R(2,0,17,3,C.blueL);R(3,0,15,1,'#8ab0f4');R(17,1,3,12,'#173078');R(0,3,17,12,C.blue);R(0,3,17,1,'#5a86e8');R(0,14,17,1,C.blueD);txt3(R,'AMMO',1,5,'#ffffff');for(let k=0;k<4;k++){R(2+k*4,11,1,2,C.red);R(2+k*4,10,1,1,C.brass)}R(13,10,3,3,'#d52b1e');R(14,10,1,3,'#fff');R(13,11,3,1,'#fff')});
SPR.bullet=mk(3,6,R=>{R(0,2,3,4,C.brass);R(1,0,1,2,'#c9a040');R(0,2,1,4,'#f0c860')});
SPR.safeOpen=mk(60,52,R=>{R(0,0,44,52,'#1e3a2c');R(1,1,42,49,C.green);R(4,4,36,42,'#1a1410');R(4,4,36,2,'#0e0a08');R(6,24,32,2,'#5a5f66');R(8,10,12,13,'#e0b33a');R(8,10,12,2,'#f6d870');R(22,14,14,9,'#c9a46a');R(26,12,6,3,'#a8804a');R(8,30,10,16,'#c9a46a');R(10,28,6,3,'#a8804a');R(20,36,16,10,'#e0b33a');R(20,36,16,2,'#f6d870');R(0,48,44,4,'#1e3a2c');/* door swung out */R(44,0,10,52,'#2a4a3a');R(45,2,8,48,C.greenL);R(46,22,6,10,C.brass);R(44,0,1,52,'#1e3a2c')});
SPR.counter=mk(160,58,R=>{R(0,0,160,6,'#8a5a2b');R(0,0,160,2,'#b07a44');R(0,6,160,52,'#7a4b22');R(4,10,152,20,C.glassD);R(5,11,150,18,C.glass);R(5,24,150,5,'#c95a4a');R(5,24,150,1,'#e07a6a');for(let k=0;k<6;k++)revolver(R,14+k*24,18);R(5,11,150,1,'#ffffff');R(8,12,30,1,'#e8f6fa');for(let k=0;k<5;k++)R(8+k*31,34,24,20,'#6e4420');
 // cash register and bell on top
 R(110,-0,0,0,null)});
SPR.register=mk(28,24,R=>{R(2,9,24,13,C.brass);R(2,9,24,1,'#f6d870');R(24,10,2,12,C.brassD);for(let k=0;k<3;k++)for(let j=0;j<4;j++){R(5+j*4,14+k*3,3,2,'#f6f0e4');R(5+j*4,15+k*3,3,1,'#c9b48a')}R(6,1,16,8,C.brass);R(7,2,14,5,'#2b1d14');txt3(R,'$0',9,2,'#9fd06a');R(6,1,16,1,'#f6d870');R(0,21,28,3,C.brassD);R(0,21,28,1,'#e0b33a');R(25,12,3,2,C.ironD);R(27,8,1,5,C.ironD)});
SPR.safe=mk(44,52,R=>{R(0,0,44,52,'#1e3a2c');R(1,1,42,49,C.green);R(1,1,42,1,'#5a8a70');R(4,4,36,42,C.greenL);R(4,4,36,1,'#6a9a80');R(39,5,1,41,'#2a4a3a');R(4,45,36,1,'#2a4a3a');R(6,6,32,7,'#2a4a3a');txt3(R,'SAFE',22-w3('SAFE')/2,7,C.brass);for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){const d=Math.hypot(x,y);if(d<=7)R(16+x,29+y,1,1,d>5.6?C.brass:d>4.5?'#2b1d14':d>1.5?'#c9ced6':'#2b1d14')}for(let k=0;k<8;k++){const a=k/8*Math.PI*2;R(Math.round(16+Math.cos(a)*5),Math.round(29+Math.sin(a)*5),1,1,'#5a5f66')}R(28,25,10,3,'#c9ced6');R(28,25,10,1,'#f0f2f6');R(33,22,3,12,'#c9ced6');R(2,4,2,3,C.brass);R(2,42,2,3,C.brass);R(0,48,44,4,'#14281e');R(3,50,4,2,'#2b1d14');R(37,50,4,2,'#2b1d14')});
SPR.bench=mk(70,44,R=>{R(0,14,70,6,'#8a5a2b');R(4,20,4,24,'#6e4420');R(62,20,4,24,'#6e4420');rifle(R,6,10,52);R(52,4,10,10,C.iron);R(54,2,6,3,C.ironD);R(14,8,3,6,C.iron);R(22,9,8,2,'#c9ced6')});
SPR.lamp=mk(14,26,R=>{R(6,0,2,10,'#3a3f46');R(3,10,8,3,'#5a5f66');R(2,13,10,9,'#fff1b0');R(3,14,8,7,'#ffe080');R(2,22,10,3,'#5a5f66')});
SPR.post=mk(10,150,R=>{R(0,0,10,150,'#7a4b22');R(0,0,3,150,'#8a5a2b');R(8,0,2,150,'#5a3a1c')});
// ---------- characters ----------
/** Cecil's colours (the first sprite version; the boss-style set below, CEC2, replaced most uses). */
const CE={hat:'#1e1a1e',hatD:'#121014',band:'#5e2a72',coat:'#5e2a72',coatD:'#3e1a4e',coatL:'#7e449a',hair:'#2a1c12',skin:'#d89a6a',skinD:'#b87a52',vest:'#2a1a2e',pants:'#2b2b30',boot:'#141010',nec:'#2a1a2e',gun:'#5a5f66',patch:'#141010',scar:'#d0302a',scarD:'#8a1a14'};
/** The first-version Cecil sprite: front or back view, gun arm raised or not, walking step, sway. */
function cecil(view,arm,step,sway){return mk(28,50,R=>{const s=step||0,sw=sway||0;
 R(8,40,4,8-(s>0?2:0),CE.pants);R(15,40,4,8-(s<0?2:0),CE.pants);R(7,47-(s>0?2:0),6,3,CE.boot);R(14,47-(s<0?2:0),6,3,CE.boot);
 R(6,17,15,25,CE.coat);R(6,17,3,25,CE.coatD);R(18,17,3,25,CE.coatL);R(5,38,17,4,CE.coatD);
 if(view!=='back'){R(10,17,7,20,CE.vest);for(let k=0;k<6;k++)R(10+k,19+k*2,2,2,'#4a2a12');R(12,36,4,2,C.brass)}else{R(13,18,1,22,CE.coatD)}
 R(10,15,7,3,view==='back'?CE.hair:CE.nec);
 // head
 R(9,6,9,10,view==='back'?CE.hair:CE.skin);if(view==='back'){R(9,13,9,3,CE.skinD)}
 if(view==='front'||view==='squint'||view==='three'){R(9,6,2,10,CE.skinD);R(10,8,4,3,CE.patch);R(8,8,10,1,CE.patch);// patch + strap
  const ex=view==='three'?14:15;R(ex,9,3,2,view==='squint'?CE.skinD:'#f6f0e4');R(ex+1,9,1,2,'#1a1a1a');R(ex+1,7,1,5,CE.scar);R(ex-1,10,5,1,CE.scar);// crosshair scar
  R(11,13,6,1,'#7a4a30');for(let k=0;k<4;k++)R(10+k*2,14,1,1,CE.skinD)}
 // hat
 R(8,1,11,5,CE.hat);R(9,0,9,2,CE.hat);R(8,4,11,1,CE.band);R(3,5,21,2,CE.hatD);R(4,5,8,1,CE.hat);
 // arms: right arm waves the gun up high (arm 0..1)
 R(4,18,3,12,CE.coatD);R(3,30,3,3,CE.skin);
 const a=arm==null?0.5:arm;if(view==='back'){const hy=Math.round(2+(1-a)*8),hx=15+Math.round(sw*6);for(let y=hy+4;y<22;y++){const k=(y-hy-4)/Math.max(1,18-hy);R(Math.round(hx+(21-hx)*k),y,3,1,CE.coatL)}R(hx,hy,3,4,CE.skin);if(sw>0.35){R(hx+2,hy-2,7,2,CE.gun);R(hx+7,hy-3,2,1,CE.gun);R(hx+2,hy,2,3,'#7a4b22')}else if(sw<-0.35){R(hx-6,hy-2,7,2,CE.gun);R(hx-6,hy-3,2,1,CE.gun);R(hx+1,hy,2,3,'#7a4b22')}else{R(hx+1,hy-6,2,7,CE.gun);R(hx,hy-6,4,2,CE.gun)}}else{R(21,18,3,12,CE.coatL);R(21,30,3,3,CE.skin);R(22,32,2,6,CE.gun)}})}
/** Smitty's colours (first version). */
const SM={skin:'#f0b090',skinD:'#d08a6a',hair:'#d8d4c8',hairD:'#a8a498',shirt:'#f2eee4',shirtD:'#cfc8b8',ap:'#3e804a',apL:'#8ac08a',pants:'#242226',shoe:'#141214',nose:'#d6604a',gl:'#6a6256'};
/** The first-version Smitty sprite: front or back, arm pose, walking step. */
function smitty(view,arms,step){return mk(28,44,R=>{const s=step||0;
 R(10,34,2,7-(s>0?2:0),SM.pants);R(16,34,2,7-(s<0?2:0),SM.pants);R(8,40-(s>0?2:0),5,2,SM.shoe);R(15,40-(s<0?2:0),5,2,SM.shoe);
 for(let y=0;y<16;y++){const w=Math.round(Math.sin((y+1)/17*Math.PI)*7)+4;R(14-w,19+y,w*2,1,SM.shirt)}
 R(8,22,12,13,SM.ap);for(let x=9;x<20;x+=2)R(x,22,1,13,SM.apL);R(8,20,1,3,SM.ap);R(19,20,1,3,SM.ap);
 // head
 R(9,6,10,12,SM.skin);R(9,6,2,12,SM.skinD);R(11,6,5,1,'#fbd0b0');R(7,10,2,5,SM.hair);R(19,10,2,5,SM.hair);R(7,14,1,2,SM.hairD);R(20,14,1,2,SM.hairD);
 if(view==='right'){R(15,10,3,2,'#fbfaf4');R(16,10,1,2,'#3a8a8a');R(15,9,3,1,'#8a8070');R(17,12,3,3,SM.nose);R(13,15,7,2,SM.hair);R(18,16,2,2,SM.hair)}
 else if(view==='back'){R(9,6,10,12,SM.skin);R(9,14,10,3,SM.hair)}
 else{R(10,10,3,2,'#fbfaf4');R(15,10,3,2,'#fbfaf4');R(11,10,1,2,'#3a8a8a');R(16,10,1,2,'#3a8a8a');R(10,9,3,1,'#8a8070');R(15,9,3,1,'#8a8070');R(13,10,2,1,'#8a8070');R(13,12,3,3,SM.nose);R(9,15,10,2,SM.hair);R(8,16,2,2,SM.hair);R(18,16,2,2,SM.hair)}
 // skinny arms
 if(arms==='up'){R(6,8,1,12,SM.shirt);R(21,8,1,12,SM.shirt);R(6,6,1,2,SM.skin);R(21,6,1,2,SM.skin)}
 else if(arms==='dial'){R(20,20,6,1,SM.shirt);R(25,19,2,2,SM.skin);R(6,20,1,9,SM.shirtD);R(6,29,1,1,SM.skin)}
 else if(arms==='yank'){R(20,22,7,1,SM.shirt);R(26,20,2,3,SM.skin);R(6,22,1,8,SM.shirtD)}
 else{R(5,20,1,10,SM.shirtD);R(22,20,1,10,SM.shirt);R(5,30,1,1,SM.skin);R(22,30,1,1,SM.skin)}})}
// gloved first-person hand (hunter's glove colours)
/**
 * Your own arm reaching out from the bottom right of the screen to the point (hx, hy): the sleeve runs from off-screen
 * to the hand. open = how open the hand is; holdBox = holding the ammo box.
 */
function armReach(hx,hy,open,holdBox){const sx=hx+26,sy=212,dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,w=6;
 polyFill([{x:sx+nx*w*1.4,y:sy+ny*w*1.4},{x:hx+nx*w,y:hy+ny*w+4},{x:hx-nx*w,y:hy-ny*w+4},{x:sx-nx*w*1.4,y:sy-ny*w*1.4}],'#36455a');polyFill([{x:sx+nx*w*1.4,y:sy+ny*w*1.4},{x:hx+nx*w,y:hy+ny*w+4},{x:hx+nx*w*0.4,y:hy+ny*w*0.4+4},{x:sx+nx*w*0.5,y:sy+ny*w*0.5}],'#4a5c74');
 const R=mkR(L),g1='#34363c',g2='#4a4d55',g3='#1e1f23';R(hx-7,hy+2,14,5,'#2a3446');R(hx-7,hy+2,14,1,'#5a6c84');// cuff
 R(hx-6,hy-6,12,9,g1);R(hx-6,hy-6,12,2,g2);R(hx+5,hy-5,1,8,g3);
 if(open){for(let k=0;k<4;k++){const fx=hx-6+k*3+(k-1.5)*0.6,fl=k===1||k===2?9:7;R(Math.round(fx),hy-6-fl,3,fl,g1);R(Math.round(fx),hy-6-fl,3,1,g2);R(Math.round(fx)+2,hy-6-fl+1,1,fl-1,g3)}R(hx-10,hy-6,4,3,g1);R(hx-12,hy-9,3,4,g1);R(hx-12,hy-9,3,1,g2)}
 else{R(hx-6,hy-10,12,5,g1);R(hx-6,hy-10,12,1,g2);for(let k=1;k<4;k++)R(hx-6+k*3,hy-10,1,4,g3);R(hx-9,hy-7,4,4,g1)}}
/** Your gloved hand in first person (reach = how far forward; flip = the left hand). */
function hand(R,x,y,reach,flip){const g='#34363c',gL='#4a4d55',sl='#36455a',slL='#4a5c74';const f=flip?-1:1;
 for(let k=0;k<40;k++)R(x+f*(k*0.15)-6,y+k,14,1,sl);R(x-6,y,14,40,null);R(x-5,y+2,3,30,slL);
 R(x-7,y-10,16,11,g);R(x-7,y-10,16,2,gL);for(let k=0;k<4;k++){R(x-6+k*4,y-14-(reach?2:0),3,5+(reach?2:0),g);R(x-6+k*4,y-14-(reach?2:0),3,1,gL)}R(x+(flip?-10:8),y-8,4,6,g)}
// ---------- the room renderer ----------
/** The room's size in feet: 20 wide, 24 deep, 9 high. */
const ROOM={W:20,D:24,H:9};
/** The camera (your eyes): x, z = where you are on the floor; e = eye height; yaw = turning left/right; roll = tilt; bob = up/down bounce. */
const CAM={x:0,z:0.5,e:2.4,yaw:0,roll:0,bob:0};
/** FOC = the lens (how much is in view; bigger = more zoomed); HOR0 = the horizon's height on the small canvas. */
const FOC=160,HOR0=90;
/** How bright a spot in the room is (warm daylight, a pool of light under the counter lamp, sun shafts from the window). Multiplies the texture colour. */
function lightAt(x,z,y){let l=0.92;// warm daylight; lamp pool over the counter; window shafts on the floor
 const lp=Math.hypot(x-2,z-19);l+=Math.max(0,1-lp/7)*0.18;
 if(y===0){for(const [wz0,wz1] of [[6.2,9.4],[13.2,16.4]]){const zz=z-(x-10)*0.45*-1;if(zz>wz0&&zz<wz1&&x>-6&&x<10)l+=0.22}
  if(GSB.glow){const d=Math.hypot(x-GSB.glow[0],z-GSB.glow[1]);l+=Math.max(0,1-d/GSB.glow[2])*0.28}}
 return l}
/** One pixel from a texture at (u, v), wrapping round sideways (so walls tile). */
function sample(T,u,v){const x=((u%T.w)+T.w)%T.w|0,y=Math.max(0,Math.min(T.h-1,v|0));return T.u[y*T.w+x]}
/**
 * Draws the floor, ceiling and three walls into BUF, pixel by pixel, for the camera's position and direction. For every
 * pixel it sends out an imaginary line of sight ("ray casting"), finds the nearest wall, floor or ceiling it hits,
 * takes the texture colour at that spot, and shades it with lightAt. Then IMG goes onto the small canvas.
 * (320 × 180 = 57,600 rays a frame; that's why it works on the small canvas and writes raw pixel numbers.)
 */
function renderRoom(){const cy=Math.cos(CAM.yaw),sy=Math.sin(CAM.yaw),hor=HOR0+CAM.bob;
 for(let py=0;py<LH;py++){for(let px=0;px<LW;px++){
  const rx=(px-160)/FOC,ry=-(py-hor)/FOC; // ray in camera space (z forward = 1)
  const dx=rx*cy+sy,dz=-rx*sy+cy;let tBest=1e9,col=0,lx=0,lz=0,isFloor=0,yy=0;
  // walls
  const tryWall=(t,u,v,T)=>{if(t>0&&t<tBest){tBest=t;col=sample(T,u*PXF,(ROOM.H-v)*PXF);lx=CAM.x+dx*t;lz=CAM.z+dz*t;isFloor=0;yy=v}};
  if(dz>0){const t=(ROOM.D-CAM.z)/dz,x=CAM.x+dx*t,v=CAM.e+ry*t;if(x>=-10&&x<=10&&v>=0&&v<=ROOM.H)tryWall(t,x+10,v,TB)}
  if(dx<0){const t=(-10-CAM.x)/dx,z=CAM.z+dz*t,v=CAM.e+ry*t;if(z>=-2&&z<=ROOM.D&&v>=0&&v<=ROOM.H)tryWall(t,z,v,TLf)}
  if(dx>0){const t=(10-CAM.x)/dx,z=CAM.z+dz*t,v=CAM.e+ry*t;if(z>=-2&&z<=ROOM.D&&v>=0&&v<=ROOM.H)tryWall(t,ROOM.D-z,v,TRt)}
  if(dz<0){const t=(-2-CAM.z)/dz,x=CAM.x+dx*t,v=CAM.e+ry*t;if(v>=0&&v<=ROOM.H)tryWall(t,x+10,v,TFr)}   // the front wall (its own picture since Jan 1)
  if(ry<0){const t=CAM.e/(-ry);if(t<tBest){tBest=t;lx=CAM.x+dx*t;lz=CAM.z+dz*t;isFloor=1;const pl=Math.floor((lx+20)/0.75),sm=Math.abs(((lx+20)/0.75)%1)<0.06||Math.abs(((lz+(pl%3)*2.3)/5)%1)<0.012;col=sm?FS:((pl%2)?FA:FB)}}
  if(ry>0){const t=(ROOM.H-CAM.e)/ry;if(t<tBest){tBest=t;const x=CAM.x+dx*t,z=CAM.z+dz*t;col=(Math.abs((z/3)%1)<0.08)?BM:CL;lx=x;lz=z;isFloor=2}}
  let r=col&255,g=(col>>8)&255,b=(col>>16)&255;const l=isFloor===2?0.9:lightAt(lx,lz,isFloor?0:yy);
  const fog=Math.min(0.18,tBest*0.006);r=r*l*(1-fog)+40*fog;g=g*l*(1-fog)+26*fog;b=b*l*(1-fog)+16*fog;BUF[py*LW+px]=pk(r,g,b)}}
 L.putImageData(IMG,0,0)}
// Pre-packed floor, seam and ceiling colours (so the renderer doesn't convert them for every pixel).
const FA=pk(...rgb(C.floor)),FB=pk(...rgb(C.floor2)),FS=pk(...rgb(C.fseam)),CL=pk(...rgb(C.ceil)),BM=pk(...rgb(C.beam));
// crisp pixel polygon fill (no anti-aliased edges)
/** Fills a polygon on the small canvas row by row with hard pixel edges (no blurry anti-aliasing). Skips it if any corner is behind the camera. */
function polyFill(pts,col){if(pts.some(p=>!p))return;L.fillStyle=col;const ys=pts.map(p=>p.y),y0=Math.max(0,Math.ceil(Math.min(...ys))),y1=Math.min(LH-1,Math.floor(Math.max(...ys)));for(let y=y0;y<=y1;y++){const xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a.y<=y+0.5&&b.y>y+0.5)||(b.y<=y+0.5&&a.y>y+0.5)){xs.push(a.x+(y+0.5-a.y)/(b.y-a.y)*(b.x-a.x))}}xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2){const xa=Math.round(xs[i]),xb=Math.round(xs[i+1]);if(xb>xa)L.fillRect(xa,y,xb-xa,1)}}}
// an axis-aligned box: front faces the room (+x), plus the top and whichever end faces the camera
/** A box in the room (the counter, crates): its front face, top, and whichever end faces the camera, each in its own shade. */
function cuboid(x0,x1,y0,y1,z0,z1,cF,cT,cS){const P=(x,y,z)=>proj(x,y,z);const fr=[P(x1,y0,z0),P(x1,y0,z1),P(x1,y1,z1),P(x1,y1,z0)];if(fr.some(p=>!p))return null;
 if(CAM.z<z0)polyFill([P(x0,y0,z0),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0)],cS);if(CAM.z>z1)polyFill([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],cS);
 polyFill(fr,cF);if(CAM.e>y1)polyFill([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],cT);
 const xs=fr.map(p=>p.x),ys=fr.map(p=>p.y);return{cx:(Math.min(...xs)+Math.max(...xs))/2,cy:(Math.min(...ys)+Math.max(...ys))/2,w:Math.max(...xs)-Math.min(...xs)}}
// project a world point to the low-res screen
/**
 * Projects a point in the room (feet) to the small canvas: moves it relative to the camera, turns it by the camera's
 * yaw, then divides by distance (things twice as far look half as big). Returns { x, y, k = size scale, d = distance },
 * or null if the point is behind or right at the camera.
 */
function proj(x,y,z){const dx=x-CAM.x,dz=z-CAM.z,cy=Math.cos(CAM.yaw),sy=Math.sin(CAM.yaw);const cx=dx*cy-dz*sy,cz=dx*sy+dz*cy;if(cz<0.15)return null;const k=FOC/cz;return{x:160+cx*k,y:HOR0+CAM.bob-(y-CAM.e)*k,k,d:cz}}
// billboard: anchor bottom-centre at (x,z) on the floor, height h feet
/** Draws a billboard picture standing on the floor at (x, z), h feet tall, facing the camera. opt.flip mirrors it; opt.lift raises it. */
function bb(img,x,z,h,opt){const p=proj(x,0,z);if(!p)return;opt=opt||{};const ht=h*p.k,wd=img.width/img.height*ht;L.save();L.imageSmoothingEnabled=false;if(opt.flip){L.translate(Math.round(p.x),0);L.scale(-1,1);L.drawImage(img,Math.round(-wd/2),Math.round(p.y-ht-(opt.lift||0)*p.k),Math.round(wd),Math.round(ht))}else L.drawImage(img,Math.round(p.x-wd/2),Math.round(p.y-ht-(opt.lift||0)*p.k),Math.round(wd),Math.round(ht));L.restore();return{x:p.x,y:p.y-ht-(opt.lift||0)*p.k,k:p.k,w:wd,h:ht}}
// the scene contents; S holds per-frame state of the people and props
/** S = per-frame state of the people and props (where Cecil and Smitty stand, their pictures, Cecil's screen box ceR for the ring...). */
let S={};
/** Draws one frame of the shop: the room, then every prop and person sorted far to near (items), so nearer ones are drawn on top. */
function scene(){renderRoom();if(S.afterRoom)S.afterRoom();   // S.afterRoom: drawn straight after the walls (the ending's mirror and doorway)
 const items=[];const add=(d,f)=>items.push({d,f});const dist=(x,z)=>{const p=proj(x,0,z);return p?p.d:-1};
 if(S.extra)for(const e of S.extra)add(dist(e.x,e.z),e.draw||(()=>{if(e.clip){L.save();e.clip();}if(e.alpha!=null)L.globalAlpha=e.alpha;bb(e.img,e.x,e.z,e.h,{flip:e.flip,lift:e.lift||0});L.globalAlpha=1;if(e.clip)L.restore()}));   // S.extra: more billboards {x,z,img,h}, or anything with its own draw()
 if(!S.ending){   // S.ending: the Dozen ending draws its own solid 3D props instead of these flat ones
 add(dist(2,23.2),()=>{S.safeR=S.safeOpen?bb(SPR.safeOpen,4.8,23.6,3.6):bb(SPR.safe,4.3,23.6,3.6)});
 if(S.smitty)add(dist(S.smitty.x,S.smitty.z),()=>{S.smR=bb(S.smitty.img,S.smitty.x,S.smitty.z,S.smitty.img.height===40?5.0:5.2,{flip:S.smitty.flip,lift:S.smitty.lift||0})});
 if(S.cecil&&!S.cecil.gone)add(dist(S.cecil.x,S.cecil.z),()=>{S.ceR=bb(S.cecil.img,S.cecil.x,S.cecil.z,5.9,{lift:S.cecil.lift||0,flip:S.cecil.flip});if(S.ceR)S.ceR.x-=S.ceR.w/2});   // (bb gives his middle; his box needs his left edge)

 add(dist(3,19.6),()=>{bb(SPR.counter,3,19.6,3.7);bb(SPR.register,5.6,19.7,1.1,{lift:3.7})});
 add(dist(8.6,19),()=>bb(SPR.bench,8.4,19.5,2.9));
 add(dist(2,18),()=>{const p=proj(2,8.8,18.6);if(p){const w=Math.max(3,0.9*p.k),h=w*26/14;L.drawImage(SPR.lamp,Math.round(p.x-w/2),Math.round(p.y),Math.round(w),Math.round(h))}});
 if(S.door>0)add(dist(-6.5,23.9),()=>{const p0=proj(-8,0,23.9),p1=proj(-5,5.1,23.9);if(p0&&p1){const o=S.door;L.fillStyle='#fff1c8';L.fillRect(Math.round(p0.x),Math.round(p1.y),Math.round(p1.x-p0.x),Math.round(p0.y-p1.y));L.fillStyle='#e8c070';L.fillRect(Math.round(p0.x),Math.round(p0.y-(p0.y-p1.y)*0.3),Math.round(p1.x-p0.x),Math.round((p0.y-p1.y)*0.3));const leaf=(p1.x-p0.x)*(1-o);L.fillStyle='#7a4b22';L.fillRect(Math.round(p0.x),Math.round(p1.y),Math.round(leaf),Math.round(p0.y-p1.y));if(o>0.05){L.fillStyle='#6e4420';L.fillRect(Math.round(p0.x-o*12*p0.k/8),Math.round(p1.y-2),Math.round(o*12*p0.k/8),Math.round(p0.y-p1.y+4))}}});
 if(S.flyGun)add(0.5,()=>{const g=S.flyGun,p=proj(g.x,g.y,g.z);if(p){L.save();L.translate(Math.round(p.x),Math.round(p.y));L.rotate(g.r);L.fillStyle=CE.gun;const s=Math.max(2,p.k*0.35);L.fillRect(Math.round(-s*2),Math.round(-s/2),Math.round(s*4),Math.round(s));L.fillStyle='#7a4b22';L.fillRect(Math.round(s),0,Math.round(s),Math.round(s*1.6));L.restore()}});
 if(!S.hideBox)add(dist(BX,BZ)-0.01,()=>{S.boxR=bb(SPR.box,BX,BZ,0.62,{lift:3.0});const p=proj(BX+0.55,3.0,BZ-0.1);if(p){const w=Math.max(1,Math.round(p.k*0.12)),h=w*2;L.fillStyle=C.brass;for(let k=0;k<3;k++)L.fillRect(Math.round(p.x+k*w*1.8),Math.round(p.y-h),w,h)}});
 add(dist(BX,BZ),()=>bb(SPR.barrel,BX,BZ,3.0));
 add(dist(-2.6,11),()=>bb(SPR.crates,-2.6,11,4.4));
 add(dist(-6.3,5),()=>bb(SPR.case,-6.3,5,3.5));
 if(S.boxes3d){const shelfY=1.375;add(dist(-9.6,14)+0.5,()=>cuboid(-10,-9.0,shelfY-0.15,shelfY,9.8,18.2,'#8a5a2b','#6e4420','#5a3a1c'));
  const B=[];for(let i=0;i<6;i++)B.push([10.3+i*1.25,0]);for(let i=0;i<4;i++)B.push([10.9+i*1.25,1]);for(let i=0;i<2;i++)B.push([11.5+i*1.25,2]);
  for(const [z0,row] of B){const y0=shelfY+row*0.56,x0=-9.95,x1=-9.3;add(dist((x0+x1)/2,z0+0.5),()=>{const f=cuboid(x0,x1,y0,y0+0.55,z0,z0+1.05,C.blue,C.blueL,'#173078');if(f&&f.w>=17)txt3(mkR(L),'AMMO',Math.round(f.cx-7),Math.round(f.cy-2),'#ffffff')})}}
 }   // end of the usual props (skipped for S.ending)
 items.sort((a,b)=>b.d-a.d);for(const it of items)if(it.d>0)it.f();
 if(S.boxes3d){const pulse=Math.round(Math.sin(GSB.T*6)*1.5);const arc=(p0,p1,bul)=>{if(!p0||!p1)return;const mx=(p0.x+p1.x)/2+bul,my=Math.min(p0.y,p1.y)-14;let last=null;for(let i=0;i<=40;i++){const u=i/40,x=(1-u)*(1-u)*p0.x+2*u*(1-u)*mx+u*u*p1.x,y=(1-u)*(1-u)*p0.y+2*u*(1-u)*my+u*u*p1.y+pulse*u;L.fillStyle='#8a1010';L.fillRect(Math.round(x)-2,Math.round(y)-2,5,5);last=[x,y]}for(let i=0;i<=40;i++){const u=i/40,x=(1-u)*(1-u)*p0.x+2*u*(1-u)*mx+u*u*p1.x,y=(1-u)*(1-u)*p0.y+2*u*(1-u)*my+u*u*p1.y+pulse*u;L.fillStyle='#ff2a1a';L.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}
   const u=0.97,dx=p1.x-((1-u)*(1-u)*p0.x+2*u*(1-u)*mx+u*u*p1.x),dy=p1.y+pulse-((1-u)*(1-u)*p0.y+2*u*(1-u)*my+u*u*p1.y+pulse*u),d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;const hx=p1.x,hy=p1.y+pulse;polyFill([{x:hx+ux*6,y:hy+uy*6},{x:hx-ux*6-uy*7,y:hy-uy*6+ux*7},{x:hx-ux*6+uy*7,y:hy-uy*6-ux*7}],'#8a1010');polyFill([{x:hx+ux*4,y:hy+uy*4},{x:hx-ux*4-uy*5,y:hy-uy*4+ux*5},{x:hx-ux*4+uy*5,y:hy-uy*4-ux*5}],'#ff2a1a')};
}
 if(S.hands)S.hands();
 if(CAM.roll){const c=document.createElement('canvas');c.width=LW;c.height=LH;const g=c.getContext('2d');g.drawImage(LR,0,0);L.save();L.fillStyle='#3a2414';L.fillRect(0,0,LW,LH);L.translate(160,180);L.rotate(CAM.roll);L.drawImage(c,-160,-180);L.restore()}}
// ---------- full-res overlays (game UI) ----------
// (OG: kept from an earlier version.)
let OG=null;
/** Scales the small canvas up 3× onto the real screen, keeping pixels sharp. */
function up(g){g.save();g.imageSmoothingEnabled=false;g.drawImage(LR,0,0,960,540);g.restore()}
/** A speech bubble (the game's shared bubble), with the continue arrow if `next`. */
function bubble(g,x,y,w,h,tx,ty,lines,size,next){speechBubble(g,x,y,w,h,tx,ty,lines,size,{next})}
/** Splits text into lines that fit `mw` pixels in the current font. */
function wrapPx(g,t,mw){const o=[];let c='';for(const w of t.split(' ')){const n=c?c+' '+w:w;if(g.measureText(n).width>mw&&c){o.push(c);c=w}else c=n}if(c)o.push(c);return o}
/** The how-to prompt at the bottom of the screen (e.g. "Hold W to lean out"), with the lean-out meter when there is one. */
function prompt(g,t,col){g.font='800 15px system-ui';const L_=wrapPx(g,t,350);const gg=GSB.gauge;const w=Math.min(396,Math.max(gg!=null?300:220,...L_.map(l=>g.measureText(l).width))+48),h=18+L_.length*20+(gg!=null?20:0);rr(g,480-w/2,18,w,h,16);g.fillStyle='rgba(30,18,8,0.82)';g.fill();g.lineWidth=2;g.strokeStyle=col||'#f2c94c';g.stroke();L_.forEach((l,i)=>sans(g,l,480,18+9+10+i*20,15,col||'#fff1b0','center',800));
 if(gg!=null){const bx=480-w/2+22,bw=w-44,by=18+h-22;rr(g,bx,by,bw,12,6);g.fillStyle='rgba(255,248,236,0.18)';g.fill();const f=Math.max(0,Math.min(1,gg));if(f>0){rr(g,bx,by,Math.max(12,bw*f),12,6);g.fillStyle=f>=1?'#9fd06a':'#e08a2b';g.fill();rr(g,bx,by,Math.max(12,bw*f),4,2);g.fillStyle='rgba(255,255,255,0.28)';g.fill()}for(let k=1;k<4;k++){g.fillStyle='rgba(30,18,8,0.5)';g.fillRect(bx+bw*k/4,by+2,1,8)}sans(g,GSB.gaugeLab||'',bx+bw/2,by+6,9,'#2b1d14','center',900)}GSB.gauge=null}
/** Sets the lean-out meter shown in the prompt: v = how far out you're leaning (0–1); "Out!" at 1. */
function leanMeter(g,v){GSB.gauge=v;GSB.gaugeLab=v>=1?'Out!':'Lean out'}
/** ease: smooth in-and-out curve (0 → 1). cl: keep a value between a and b. */
const ease=f=>f<0.5?2*f*f:1-Math.pow(-2*f+2,2)/2,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/** The cover spots you move between: where you crouch (x, z), your eye height (e) and how far you lean out sideways (lean). */
const COVER=[{x:-5.0,z:3.3,e:2.2,lean:2.5},{x:-3.8,z:9.2,e:2.4,lean:2.6},{x:-1.8,z:12.6,e:2.4,lean:1.5}];const BX=-0.9,BZ=16.2;
/** Puts the camera at cover spot i, leaning out by `lean` (0 = hidden, 1 = fully out). */
function atCover(i,lean){const c=COVER[i];CAM.x=c.x+lean*c.lean;CAM.z=c.z;CAM.e=c.e+lean*0.35;CAM.yaw=0.12-lean*0.05;CAM.roll=-lean*0.09;CAM.bob=0}
/** The camera during a quick crawl from cover i to i+1 (f = progress 0–1): low, bobbing, hands pushing along the floor. */
function dash(i,f){// quick crawl from cover i to i+1: camera low, bobbing, hands pushing
 const a=COVER[i],b=COVER[i+1],e=ease(f);CAM.x=a.x+a.lean+(b.x-a.x-a.lean)*e;CAM.z=a.z+(b.z-a.z)*e;CAM.e=1.6+Math.sin(f*Math.PI)*0.2;CAM.bob=Math.sin(f*Math.PI*6)*3;CAM.roll=Math.sin(f*Math.PI*3)*0.05;CAM.yaw=0.1;
 S.hands=null}
/** A pixel-block painter for a canvas: R(x, y, w, h, colour), rounded to whole pixels. */
function mkR(g){return(x,y,w,h,col)=>{if(!col)return;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}}
// ---------- event log (drives the sound track) ----------
GSB.prev=null;GSB.cur=0;
/**
 * The event log: fire event `type` (a sound cue) once, at `at` seconds into the current beat. It fires when the clock
 * crosses `at` between the last check (GSB.prev) and now (GSB.cur). Returns whether that moment has passed (handy for
 * "after the slam, do this").
 */
function E(at,type,arg){if(GSB.cur>=at&&(GSB.prev==null?at<=GSB.cur&&at>=GSB.cur-0.04:GSB.prev<at))gsCue(type,arg);return GSB.cur>=at}
/** Fires a sound cue right now. */
function EX(type,arg){gsCue(type,arg)}
// ---------- Main Street, with the Campaign Trail buildings ----------
/** The opening street picture (Main Street with the Campaign Trail's buildings and Smitty's shop), drawn once. */
const STREET=mk(320,180,(R,g)=>{for(let y=0;y<120;y++){const f=y/120;R(0,y,320,1,`rgb(${Math.round(246-26*f)},${Math.round(214-50*f)},${Math.round(160-50*f)})`)}
 for(let x=0;x<320;x+=2){const h=Math.round(20+Math.sin(x*0.04)*9+Math.sin(x*0.11)*4);R(x,104-h,2,h,'#c98a5a');R(x,104-h,2,1,'#d9a070')}
 for(let x=0;x<320;x+=2){const h=Math.round(10+Math.sin(x*0.07+2)*5);R(x,112-h,2,h,'#b8784a')}
 R(0,112,320,68,'#e2b886');for(let y=0;y<68;y+=6)R(0,112+y,320,1,'#dcae7c');for(let k=0;k<70;k++)R((k*53)%320,116+(k*29)%62,2,1,'#c89a68');
 // wagon ruts toward you
 for(let y=130;y<180;y++){const sp=(y-130)*1.6;R(120-sp,y,2,1,'#cf9f6c');R(200+sp,y,2,1,'#cf9f6c')}
 // boardwalk
 R(0,126,320,6,'#8a5a2b');R(0,126,320,1,'#b07a44');for(let x=0;x<320;x+=10)R(x,127,1,5,'#6e4420');
 const put=(k,x,sc)=>{const b=SP.bld[k];g.drawImage(b,x,128-b.height*sc,b.width*sc,b.height*sc)};
 put('saloon',-40,2);put('bank',232,2);put('store',96,2);
 const board=(x,y,w,h,t1,c1,t2,c2)=>{R(x,y,w,h,'#3a2414');R(x+1,y+1,w-2,h-2,'#4a2e1a');txt3(R,t1,x+w/2-w3(t1)/2,y+2,c1);if(t2)txt3(R,t2,x+w/2-w3(t2)/2,y+8,c2)};
 board(112,31,96,15,'SMITTY W. JENSEN','#f6e7c8','GUNSMITH',C.yel);
 board(-6,28,60,10,'SALOON','#f6e7c8');board(268,41,56,10,'BANK',C.yel);
 // a small rifle under the GUNSMITH word sign
 R(141,47,38,6,'#3a2414');R(142,48,36,4,'#4a2e1a');rifle(R,144,49,32)});
/** The shop's front door, open a crack (gap) on the latch side. */
function storeDoor(gap){// door frame (150..170 x 86..120) with a small gap on the latch side and a CLOSED sign
 const R=mkR(L);R(149,85,22,36,'#3a2414');R(150,86,20,34,'#ffe7b0');R(150,86,20,34,'#f0c880');
 const lw=Math.round(20-gap);R(150,86,20,34,'#1e1410');R(150,86,lw,34,'#6e4420');R(151,87,lw-2,14,'#7a4b22');R(151,103,lw-2,15,'#7a4b22');R(152,89,lw-4,6,'#2b3a4a');R(150+lw-1,86,1,34,'#4a2e1a');R(150+lw-3,104,1,2,C.brass);
 if(gap>0.5){R(150+lw,86,Math.ceil(gap),34,'#1a120c')}
 R(157,88,1,4,'#2b1d14');R(163,88,1,4,'#2b1d14');R(146,92,28,9,'#efe2c0');R(146,92,28,1,'#fff6dc');R(146,100,28,1,'#c9b48a');txt3(R,'CLOSED',148,94,'#a8261e')}
/** The tumbleweed's 8 rotation frames. */
const TW=[0,1,2,3,4,5,6,7].map(k=>mk(16,16,R=>{const a0=k/8*Math.PI/2;for(let i=0;i<9;i++){const a=a0+i*0.7,r=6.5;for(let s_=-1;s_<=1;s_+=0.08){const x=8+Math.cos(a)*r*s_+Math.cos(a+1.6)*Math.sin(s_*3+i)*1.5,y=8+Math.sin(a)*r*s_+Math.sin(a+1.6)*Math.sin(s_*3+i)*1.5;if(Math.hypot(x-8,y-8)<7.5)R(Math.floor(x),Math.floor(y),1,1,i%3?'#b08a50':'#8a6a3a')}}R(7,7,2,2,'#7a5a30')}));
/** The sun and its glow in the street sky. */
function sunSky(t){const R=mkR(L),cx=272,cy=24;for(let r=22;r>10;r-=3){L.fillStyle=`rgba(255,240,190,${0.10+(22-r)*0.01})`;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y));L.fillRect(cx-w,cy+y,w*2,1)}}
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2+t*0.15,len=k%2?12:18;for(let d=13;d<13+len;d+=2){if((d+k)%4===0)continue;R(Math.round(cx+Math.cos(a)*d),Math.round(cy+Math.sin(a)*d),1,1,'#fff6cc')}}
 for(let y=-9;y<=9;y++){const w=Math.floor(Math.sqrt(81-y*y));R(cx-w,cy+y,w*2,1,'#fff4c0')}for(let y=-7;y<=7;y++){const w=Math.floor(Math.sqrt(49-y*y));R(cx-w,cy+y,w*2,1,'#fffbe6')}}
/** Drifting dust specks along the street. */
function dust(t){for(let i=0;i<5;i++){const sp=14+i*5,x=((t*sp+i*90)%420)-60,y=118+i*12+Math.sin(t*1.3+i)*2,r=6+i*2;L.fillStyle=`rgba(226,196,150,${0.32-i*0.03})`;for(let k=0;k<4;k++){const ox=x+k*r*0.8,oy=y-Math.sin(k*1.4+t)*2,rr_=r-k;for(let yy=-rr_;yy<=rr_;yy++){const w=Math.floor(Math.sqrt(rr_*rr_-yy*yy)*1.6);L.fillRect(Math.round(ox-w),Math.round(oy+yy*0.6),w*2,1)}}}}
/** The tumbleweed rolling and hopping across the street (t = seconds; null before it starts). */
function tumble(t){if(t<0.3)return null;const k=(t-0.3)/6.2,x=-20+k*360,ph=(t-0.3)*2.6,hop=Math.abs(Math.sin(ph*Math.PI)),y=158-hop*16;const fl=Math.floor(Math.floor(ph)),pf=GSB.prev!=null?Math.floor((GSB.prev-0.3)*2.6):fl;if(fl!==pf&&GSB.prev>0.3)EX('tw',0.5);return{x,y,img:TW[Math.floor(t*14)%8]}}
/** One frame of the opening street shot: the street, wind sound, the door, sun, dust, tumbleweed and the walk up to the door. */
function streetFrame(g,t){L.drawImage(STREET,0,0);E(0,'wind');storeDoor(t>4.9?2.2:1.6);

 // the hunter walks up, slows, and plants his feet in front of the door
 const u=Math.min(1,t/4.2),p=1-Math.pow(1-u,3),fy=178-p*47,sc=1.0-p*0.56,x=160+Math.sin(p*3)*5*(1-p);
 const W2=document.createElement('canvas');W2.width=48;W2.height=70;const g2=W2.getContext('2d');const walking=u<1;const ph=10*Math.PI*p;
 hero2(g2,walking?{t,walk:ph,back:true,windK:1}:{t,back:true,windK:0.6});
 const si=Math.floor(ph/Math.PI),sp=GSB.prev!=null?Math.floor(10*Math.PI*(1-Math.pow(1-Math.min(1,GSB.prev/4.2),3))/Math.PI):si;if(si!==sp)EX('step',walking?0.9-p*0.4:0.7);
 E(4.2,'plant');
 const tw=tumble(t);const drawTw=()=>{if(tw){L.fillStyle='rgba(120,80,40,0.25)';L.fillRect(Math.round(tw.x-6),160,12,2);L.drawImage(tw.img,Math.round(tw.x-8),Math.round(tw.y-16))}};if(tw&&tw.y<fy)drawTw();
 L.save();L.imageSmoothingEnabled=false;L.drawImage(W2,Math.round(x-24*sc),Math.round(fy-70*sc),Math.round(48*sc),Math.round(70*sc));L.restore();if(tw&&tw.y>=fy)drawTw();dust(t);
 if(t>4.2&&t<4.7){const k=(t-4.2)/0.5;L.fillStyle=`rgba(214,180,130,${0.8*(1-k)})`;L.fillRect(Math.round(x-8-k*6),Math.round(fy-2),3,2);L.fillRect(Math.round(x+5+k*6),Math.round(fy-2),3,2)}
 E(4.9,'crash');let sx=0;if(t>4.9&&t<5.2)sx=Math.round(Math.sin(t*90)*2);
 g.save();g.translate(sx*3,0);up(g);g.restore();openingSun(g,880,24);if(t>4.9&&t<6.6)outlined(g,'CRASH!',330,300,40,'#fff1b0')}
/** A warm sun flare over the opening shot. */
function openingSun(g,x,y){const r=g.createRadialGradient(x,y,6,x,y,130);r.addColorStop(0,'rgba(255,250,225,1)');r.addColorStop(0.12,'rgba(255,240,190,0.9)');r.addColorStop(0.4,'rgba(255,230,170,0.25)');r.addColorStop(1,'rgba(255,230,170,0)');g.fillStyle=r;g.fillRect(x-130,y-130,260,260)}

// ---------- the close-up of Cecil's eye ----------
/** The close-up of Cecil's eye when he spots you: his face in the bosses' flat style, the scarred "crosshair" eye squinting. */
function closeUp(t){// flat boss-style face, matching the sprite: black hat + purple band, patch with strap, red crosshair ticks
 const R=mkR(L),C2=CEC2;L.fillStyle='#9a7048';L.fillRect(0,0,LW,LH);for(let x=0;x<LW;x+=12){R(x,0,1,LH,'#7e5a38')}
 const sq=t<0.75?0.25:Math.max(0.25,Math.min(1,0.25+(t-0.85)*2.4)),dart=t<0.8?0:Math.min(1,(t-0.8)*5);
 R(60,44,200,136,C2.skin);R(60,44,14,136,C2.skinD);R(246,44,14,136,C2.skinD);R(60,150,200,30,C2.skinS);R(44,84,16,34,C2.skin);R(260,84,16,34,C2.skinD); // face, ears
 R(30,0,260,30,C2.hat);R(40,4,240,4,C2.hatL);R(30,22,260,10,C2.band);R(30,22,260,2,C2.bandL);R(0,32,320,12,C2.hat);R(0,32,320,2,C2.hatL); // hat, band, brim
 R(70,44,180,8,C2.skinS); // brim shadow
 // the patch on his right eye (screen left), strap up into the hat
 R(84,62,64,48,C2.patch);R(88,66,24,8,'#3a2a2a');for(let i=0;i<40;i++)R(80-Math.round(i*0.5),60-i,8,3,C2.patch);for(let i=0;i<34;i++)R(148+i*3,60-Math.round(i*0.4),4,4,C2.patch);
 // the good eye
 const ex=196,ey=84,oh=Math.max(4,Math.round(24*sq));R(ex-24,ey-oh/2,48,oh,'#f6f0e4');R(ex-26,ey-oh/2-4,52,4,C2.skinD);R(ex-26,ey+oh/2,52,4,C2.skinD);
 const px=ex-4+Math.round(dart*14),ih=Math.min(18,oh-2);if(ih>1){R(px-8,ey-ih/2,16,ih,'#1a1a1a');if(ih>6)R(px-5,ey-ih/2+2,4,3,'#f6f0e4')}
 R(ex-28,ey-30,56,8,'#3a2414'); // brow
 // crosshair scars: four sharp red ticks around the eye, like the sprite
 R(ex-2,ey-56,4,20,C2.scar);R(ex-2,ey+oh/2+8,4,20,C2.scar);R(ex-58,ey-2,22,4,C2.scar);R(ex+36,ey-2,22,4,C2.scar);
 // nose, stubble, scowl
 R(150,96,22,40,C2.skinS);R(146,132,30,8,C2.skinD);for(let k=0;k<70;k++){const x=84+(k*37)%150,y=146+(k*13)%26;R(x,y,3,3,'#a87a52')}R(124,160,72,5,'#7a4a30')}
// ---------- bigger sprites for the staged counter shot (16 px per foot, like the walls) ----------
/** A bigger Smitty (16 px per foot, like the walls) for the counter shots: walking step, face, arm pose, front or back view. */
function smittyBig(step,face,arms,view){return mk(32,66,R=>{const s=step||0,back=view==='back',bob=s!==0?1:0,Y=bob;
 // legs + shoes (stepping)
 const lA=s>0?-3:0,lB=s<0?-3:0;R(10,50+Y,5,12+lA,SM.pants);R(17,50+Y,5,12+lB,SM.pants);R(8,61+Y+lA,8,4,SM.shoe);R(16,61+Y+lB,8,4,SM.shoe);R(8,61+Y+lA,8,1,'#3a3438');R(16,61+Y+lB,8,1,'#3a3438');
 // the round body
 for(let y=0;y<34;y++){const w=Math.round(Math.sin((y+3)/38*Math.PI)*13)+2;R(16-w,17+y+Y,w*2,1,SM.shirt);R(16+w-3,17+y+Y,3,1,SM.shirtD);R(16-w,17+y+Y,1,1,'#bdb6a6')}
 if(back){R(9,17+Y,3,30,SM.ap);R(20,17+Y,3,30,SM.ap);R(8,38+Y,16,2,SM.ap);R(13,40+Y,2,4,SM.ap);R(17,40+Y,2,4,SM.ap)}
 else{for(let y=0;y<30;y++){const w=Math.round(Math.sin((y+5)/38*Math.PI)*10)+1;R(16-w,20+y+Y,w*2,1,SM.ap);for(let x=16-w+1;x<16+w;x+=3)R(x,20+y+Y,1,1,SM.apL);R(16+w-2,20+y+Y,2,1,'#2f6a3a')}R(10,17+Y,2,4,SM.ap);R(20,17+Y,2,4,SM.ap);R(10,20+Y,2,1,C.brass);R(20,20+Y,2,1,C.brass)}
 // arms: shirt sleeves (4 px) with a shadow seam, hands 3x3
 const sw=s*2,arm=(x,y0,len,handUp)=>{R(x,y0,4,len,SM.shirt);R(x+3,y0,1,len,SM.shirtD);if(handUp)R(x,y0-3,4,3,SM.skin);else R(x,y0+len,4,3,SM.skin)};
 if(arms==='up'){arm(0,4+Y,16,true);arm(28,4+Y,16,true);R(4,18+Y,3,3,SM.shirt);R(25,18+Y,3,3,SM.shirtD)}
 else if(arms==='dial'){arm(0,20+Y,16,false);R(26,20+Y,6,4,SM.shirtD);R(29,17+Y,3,3,SM.skin)}
 else if(arms==='yank'){arm(0,20+Y,16,false);R(26,22+Y,6,4,SM.shirtD);R(29,21+Y,3,4,SM.skin)}
 else{arm(0,20+Y+sw,16,false);arm(28,20+Y-sw,16,false)}
 // head (smaller)
 if(back){R(11,4+Y,10,14,SM.skin);R(12,3+Y,8,1,SM.skin);R(11,4+Y,2,14,SM.skinD);R(13,4+Y,3,2,'#fde0cc');R(8,9+Y,16,7,SM.hair);R(9,15+Y,14,3,SM.hairD);R(8,9+Y,16,1,'#e8e4d8');return}
 R(11,4+Y,10,13,SM.skin);R(12,3+Y,8,1,SM.skin);R(11,4+Y,2,13,SM.skinD);R(18,5+Y,2,10,'#f8c0a0');R(13,4+Y,3,1,'#fde0cc');R(13,6+Y,6,1,'#e09a7a');
 R(8,8+Y,3,7,SM.hair);R(21,8+Y,3,7,SM.hair);R(7,10+Y,2,4,SM.hairD);R(23,10+Y,2,4,SM.hairD);
 const rim='#7a7064';R(11,9+Y,4,1,rim);R(11,12+Y,4,1,rim);R(17,9+Y,4,1,rim);R(17,12+Y,4,1,rim);R(15,10+Y,2,1,rim);R(12,10+Y,2,2,'#fbfaf4');R(18,10+Y,2,2,'#fbfaf4');
 if(face==='smile'){R(12,11+Y,2,1,'#5a4a3a');R(18,11+Y,2,1,'#5a4a3a')}else{R(13,10+Y,1,2,'#3a8a8a');R(19,10+Y,1,2,'#3a8a8a')}
 R(14,11+Y,4,4,SM.nose);R(15,12+Y,1,1,'#f09080');R(11,13+Y,2,2,'#f09a80');R(19,13+Y,2,2,'#f09a80');
 R(10,15+Y,12,3,'#efeee8');R(9,16+Y,2,3,'#efeee8');R(21,16+Y,2,3,'#efeee8');for(let x=11;x<21;x+=2)R(x,15+Y,1,2,'#cfcdc4');if(face==='smile')R(14,17+Y,4,1,'#8a3a2a')})}
/** Smitty's big sprites from behind (working the safe's dial, hands up, down). */
const SMB={back:{up:smittyBig(0,'n','up','back'),dial:smittyBig(0,'n','dial','back'),down:smittyBig(0,'n','down','back')},front:smittyBig(0,'n'),smile:smittyBig(0,'smile'),frontUp:smittyBig(0,'smile','up')};
/** Smitty's big sprites from the front for the sale scene (standing, smiling, walking frames...). */
const SMB7={stand:smittyBig(0,'n'),smile:smittyBig(0,'smile'),w:[smittyBig(1,'n'),smittyBig(0,'n'),smittyBig(-1,'n'),smittyBig(0,'n')]};const SMSTEP=6;

SPR.gunFloor=mk(14,6,R=>{R(0,1,9,2,CE.gun);R(0,1,9,1,'#8a9098');R(8,1,3,4,'#5a5f66');R(10,2,4,4,'#7a4b22');R(10,2,4,1,'#9a6a3a')});
// the counter, seen straight on: everything drawn 1:1 at native pixels
/** The floor strip for the straight-on counter shot. */
const FLOOR7=mk(320,36,R=>{R(0,0,320,36,C.floor);const rows=[0,4,9,15,22,30];rows.forEach((y,i)=>{R(0,y,320,1,C.fseam);const n=8+i*2;for(let k=0;k<n;k++){const x=Math.round((k+(i%2)*0.5)*320/n);R(x,y,1,(rows[i+1]||36)-y,C.fseam)}});for(let k=0;k<40;k++)R((k*61)%320,(k*17)%36,2,1,C.floor2)});
/** The back door in the straight-on shot, swung open by o (0 shut … 1 wide open). */
function door7(o){const R=mkR(L);R(28,50,56,94,'#4a2e1a');R(30,52,52,92,'#3a2414');
 const ox=32,ow=48,oy=54,oh=90;// opening
 R(ox,oy,ow,oh,'#4a2e1a');
 if(o>0.02){for(let y=0;y<oh;y++){const f=y/oh;R(ox,oy+y,ow,1,y<oh*0.55?`rgb(${Math.round(244-14*f)},${Math.round(214-30*f)},${Math.round(160-40*f)})`:(y%5?'#e2b886':'#dcae7c'))}for(let x=0;x<ow;x+=2){const hh=Math.round(8+Math.sin(x*0.3)*4);R(ox+x,oy+Math.round(oh*0.55)-hh,2,hh,'#c98a5a')}
  R(ox+26,oy+14,22,36,'#9a6a3a');for(let x=ox+26;x<ox+48;x+=4)R(x,oy+14,1,36,'#7a4b22');R(ox+24,oy+10,24,5,'#6e4420');R(ox+30,oy+30,8,20,'#3a2414');R(ox+31,oy+18,6,6,'#2b3a4a');R(ox+2,oy+44,24,2,'#8a6a44');R(ox+2,oy+38,24,1,'#8a6a44');for(let x=ox+3;x<ox+26;x+=6)R(x,oy+36,2,14,'#7a5a34');R(ox+10,oy+70,2,1,'#c89a68');R(ox+30,oy+80,2,1,'#c89a68')}
 const lw=Math.round(ow*(1-o)),sw=Math.round(o*14);// leaf closing the gap, and its swung edge on the hinge side
 if(lw>0){const lx=ox+ow-lw,k=lw/ow;R(lx,oy,lw,oh,'#8a5a2b');R(lx,oy,lw,2,'#a06a38');const pw=Math.max(1,Math.round(16*k)),g1=Math.round(4*k),g2=Math.round(24*k);for(const [px_,py_,ph] of [[lx+g1,oy+4,32],[lx+g2,oy+4,32],[lx+g1,oy+42,40],[lx+g2,oy+42,40]]){if(px_+pw>lx+lw)continue;R(px_,py_,pw,ph,'#6e4420');R(px_,py_,pw,1,'#5a3a1c');R(px_,py_,1,ph,'#5a3a1c');R(px_+1,py_+ph-1,Math.max(1,pw-1),1,'#a06a38');R(px_+pw-1,py_+1,1,ph-1,'#a06a38')}R(lx,oy+38,lw,2,'#6e4420');if(lw>8){R(ox+ow-6,oy+8,6,3,C.ironD);R(ox+ow-6,oy+70,6,3,C.ironD)}if(lw>14){R(lx+3,oy+42,4,5,C.brass);R(lx+4,oy+43,2,2,'#f6d870')}}
 if(sw>0){R(ox+ow,oy-4,sw,oh+6,'#7a4b22');R(ox+ow,oy-4,2,oh+6,'#5a3a1c');R(ox+ow+sw-2,oy-4,2,oh+6,'#9a6a3a')}}
/** When the back door slams shut after Cecil runs off: 2.5 s into the 'gone' beat. */
const SLAM7=2.5;
/**
 * How open the back door is at time t: shut until Cecil kicks it (0.95 s), flung open, held while he runs out, then it
 * swings shut, slamming at SLAM7 with a little bounce.
 */
function gsDoorO(t){if(t<0.95)return 0;if(t<2.22)return Math.min(1,(t-0.95)/0.1);if(t<SLAM7){const k=(t-2.22)/(SLAM7-2.22);return 1-k*k}if(t<SLAM7+0.11){const k=(t-SLAM7)/0.11;return 0.16*Math.sin(k*Math.PI/2)}if(t<SLAM7+0.22){const k=(t-SLAM7-0.11)/0.11;return 0.16*Math.cos(k*Math.PI/2)}return 0}
// dust from the slam: puffs at the foot of the door and specks shaken off the top of the frame (native px)
/** Dust from the slam: puffs at the foot of the door and specks shaken off the top of the frame, for 0.9 s. */
function slamDust(t){const k=t-SLAM7;if(k<0||k>0.9)return;const R=mkR(L);for(let i=0;i<9;i++){const a=(i/9)*Math.PI,sp=10+((i*37)%9),r=Math.round(2+k*6),x=Math.round(56+Math.cos(a)*(sp*k*2.2)*1.4),y=Math.round(143-Math.sin(a)*sp*k*1.6+k*k*6);L.globalAlpha=Math.max(0,0.75*(1-k/0.9));R(x-r,y-r,r*2,r*2,i%2?'#d9bb8c':'#c9a476')}
 for(let i=0;i<7;i++){const x=34+((i*13)%46),y=Math.round(50+k*k*120+((i*7)%5)*k*8);L.globalAlpha=Math.max(0,1-k/0.9);R(x,y,1+(i%2),1+(i%2),'#8a6a44')}L.globalAlpha=1}
/** The straight-on view of the counter and back door (used in the 'gone' beat): wall, floor, door, Cecil running, dust. */
function stage7(t){const R=mkR(L);L.drawImage(TB_IMG,0,0);L.drawImage(FLOOR7,0,144);
 // Cecil: pops up behind the counter, runs left, kicks the back door, and he's gone (gun in hand)
 let cx=150,cy=150,img=null,clip=false;
 door7(gsDoorO(t));
 L.drawImage(SPR.safeOpen,238,92);
 // Smitty walks from the safe to where Cecil fell
 let sx=262,simg=SMS.front,lift=0;if(t>2.4){const steps=Math.floor((t-2.4)*6),dist_=Math.min(112,steps*SMSTEP);sx=262-dist_;if(dist_<112){simg=SMS.walk[steps%4];const sp=GSB.prev!=null?Math.floor((GSB.prev-2.4)*6):steps;if(steps!==sp&&steps%2===0)EX('step',0.35)}}
 if(t>5.7){const k=Math.min(1,(t-5.7)/0.3);lift=Math.round(14*k+Math.sin(k*Math.PI)*10);simg=k<1?SMS.cheer:SMS.talk;E(5.7,'hop');E(6.0,'stool')}
 {const k=t-SLAM7;if(k>=0&&k<0.35){lift+=Math.round(Math.sin(k/0.35*Math.PI)*5);if(t<2.4)simg=SMS.cheer||simg}}
 L.imageSmoothingEnabled=false;L.drawImage(simg,sx-28,150-70-lift,56,70);S.smR7={x:sx,y:84-lift};
 let sc_=2;if(t<0.2){img=CECB.run[1];cy=150+Math.round((1-t/0.2)*40)}else if(t<0.75){const k=(t-0.2)/0.55;cx=Math.round(150-k*88);cy=148;img=CECB.run[Math.floor(t*14)%4];const si=Math.floor(t*14/2),sp=Math.floor((GSB.prev||0)*14/2);if(si!==sp)EX('step',0.8)}else if(t<1.0){cx=60;cy=146;img=CECB.kick}else if(t<1.15){cx=57;cy=145;img=CECB.run[Math.floor(t*14)%4]}else if(t<2.2){const k=(t-1.15)/1.05;cx=Math.round(57+k*8);cy=Math.round(144-k*38);sc_=1.7-k*1.3;img=CECB.run[Math.floor(t*12)%4];clip=true;const si=Math.floor(t*12/2),sp=Math.floor((GSB.prev||0)*12/2);if(si!==sp)EX('step',Math.max(0.1,0.6-k*0.5))}
 if(GSB.noCecil)img=null;
 if(img){L.save();if(clip){L.beginPath();L.rect(32,54,48,90);L.clip()}else if(cx>=86){L.beginPath();L.rect(0,0,320,150);L.clip()}L.imageSmoothingEnabled=false;L.drawImage(img,Math.round(cx-img.width*sc_/2),Math.round(cy-img.height*sc_),Math.round(img.width*sc_),Math.round(img.height*sc_));L.restore()}
 // the counter in front
 L.drawImage(SPR.counter,92,114);L.drawImage(SPR.register,200,94);L.drawImage(SPR.gunFloor,128,170);slamDust(t)}
/** The back wall as a ready picture for the straight-on shot (made when first needed). */
let TB_IMG=null;
// Cecil's lines: bubble beside him, tail to his head
/** Finds a spot for a speech bubble of size w × h near (tx, ty) that doesn't overlap the HUD's corners and panels. */
function freeSpot(w,h,tx,ty){const bad=[[0,0,282,128],[0,420,282,120],[680,420,280,120],[268,10,424,96],[0,488,960,52]];if(S.ceR)bad.push([(S.ceR.x+S.ceR.w/2)*3-24,Math.max(150,S.ceR.y*3-24)-24,48,48]);if(S.boxR&&!S.hideBox)bad.push([S.boxR.x*3-10,S.boxR.y*3-10,S.boxR.w*3+20,S.boxR.h*3+20]);
 const hit=(x,y)=>x<12||y<12||x+w>948||y+h>484||bad.some(([bx,by,bw,bh])=>x<bx+bw&&x+w>bx&&y<by+bh&&y+h>by);const C_=[[tx-w-50,ty-h-40],[tx+50,ty-h-40],[tx-w-80,ty-h/2],[tx+80,ty-h/2],[tx-w/2,ty-h-60],[tx-w-40,ty+30],[tx+40,ty+30],[300,130],[640,130],[300,330],[620,330]];for(const [x,y] of C_)if(!hit(x,y))return[x,y];return[Math.max(12,Math.min(948-w,tx-w/2)),140]}
/** Cecil's lines on a schedule [time, text]: each shows for 2 s in a bubble beside his head, with its voice clip. */
function ceSay(g,t,sched){for(const [t0,txt_] of sched){E(t0,'vc',txt_);if(t>=t0&&t<t0+2.0&&S.ceR){g.font='15px '+RYE;const w=Math.ceil(g.measureText(txt_).width)+40,cx=S.ceR.x*3,cy=S.ceR.y*3+6;const [bx,by]=freeSpot(w,48,cx,cy);bubble(g,bx,by,w,48,cx,cy+10,[txt_],15)}}}
/** One of Smitty's tries at the safe: the dial spins, he says the first line, the lock clunks, he says the second. */
function smAttempt(g,t,t0,l1,l2){E(t0,'dialspin',1.0);E(t0+1.0,'vs',l1);E(t0+1.3,'locked');E(t0+1.85,'vs',l2);const show=(a,b,txt_)=>{if(t>=a&&t<b){g.font='15px '+RYE;const w=g.measureText(txt_).width+44,tx=S.smR?S.smR.x*3+S.smR.w*1.5:700,ty=S.smR?S.smR.y*3+8:150;const [x,y]=freeSpot(w,48,tx,ty);bubble(g,x,y,w,48,tx,ty,[txt_],15)}};show(t0+1.0,t0+1.8,l1);show(t0+1.85,t0+3.2,l2);if(t>=t0+1.3&&t<t0+1.7)outlined(g,'CLUNK',S.smR?S.smR.x*3+40:820,S.smR?S.smR.y*3+40:200,15,'#c9ced6')}
/** Smitty's pose during a try: spinning the dial, then hands up, then back to normal. */
function smPose(t,t0){return (t>=t0&&t<t0+1.0)?SMS.backDial:(t>=t0+1.0&&t<t0+1.8)?SMS.backUp:SMS.backDial}
/** Cecil's idle sway (two slow wobbles). */
const ceSway=t=>[Math.sin(t*2.3)*1.0,0.5+0.5*Math.sin(t*3.7)];
/** Cecil's picture at time t (his taunting animation). */
function ceImg(t){return ceTaunt(t)}
/** Smitty says lines in a bubble for `dur` seconds from t0, with his voice clip. */
function smSay(g,t,t0,dur,lines,ox,oy){E(t0,'vs',lines.join(' '));if(t>=t0&&t<t0+dur){g.font='15px '+RYE;const w=Math.max(...lines.map(l=>g.measureText(l).width))+44;const tx=S.smR?S.smR.x*3+S.smR.w*1.5:null,ty=S.smR?S.smR.y*3+8:null,bh=30+lines.length*20;let [x,y]=tx!=null?freeSpot(w,bh,tx,ty):[660,140];if(ox!=null){x=ox;y=oy}bubble(g,x,y,w,30+lines.length*20,tx,ty,lines,15)}}

// ===== Cecil "the Crosshair" Sullivan: boss style (same shapes/colours as the other bosses), 2x detail =====
/** Cecil's colours in the bosses' style (matching the campaign bosses). */
const CEC2={hat:'#1a1a1a',hatL:'#2e2a2e',band:'#5e2a72',bandL:'#7e449a',skin:'#d89a6a',skinD:'#b87a52',skinS:'#c08458',hair:'#2a1c12',coat:'#5e2a72',coatD:'#3e1a4e',coatL:'#7e449a',shirt:'#2a1a2e',pants:'#2b2b30',boot:'#111',patch:'#141010',scar:'#d0302a',gun:'#5a5f66',gunL:'#9aa0a8',grip:'#7a4b22',buckle:'#e0b33a'};
/** The base drawing options for Cecil in a pose, front or back. */
function cecBase(pose,back){const o={hat:CEC2.hat,band:CEC2.band,shirt:CEC2.shirt,coat:CEC2.coat,pants:CEC2.pants,boots:CEC2.boot,brow:0,skin:back?CEC2.hair:CEC2.skin,gun:false};if(back){o.mask=null}return mkS(16,20,R=>ch(R,o,pose,2,2))}
// front: f={sq:squint, gun:holding upright, lookL:eye toward his left}
/** Cecil from the front (32 × 40): squinting, gun held upright, or eye turned to his left. */
function cecFront(f){f=f||{};const c=document.createElement('canvas');c.width=32;c.height=40;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(cecBase(f.pose||'stand'),0,0,32,40);const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 R(12,10,10,8,CEC2.skin);R(12,16,10,2,CEC2.skinS);R(21,10,1,8,CEC2.skinD);R(12,10,5,4,CEC2.patch);R(13,11,2,1,'#3a2a2a');R(10,8,2,2,CEC2.patch);R(17,9,5,1,CEC2.patch);R(22,10,1,2,CEC2.patch);
 if(f.sq){R(18,12,3,1,'#5a2a1a');R(18,13,3,1,CEC2.skinD)}else{R(18,12,2,2,'#f6f0e4');R(f.lookL?18:19,12,1,2,'#1a1a1a')}
 R(19,8,1,3,CEC2.scar);R(19,15,1,2,CEC2.scar);R(16,13,1,1,CEC2.scar);R(21,13,1,1,CEC2.scar);if(!f.sq)R(18,11,3,1,'#5a2a1a');
 R(14,17,6,1,'#7a4a30');for(let x=13;x<21;x+=2)R(x,18,1,1,'#a87a52');R(10,22,1,10,CEC2.coatL);R(21,22,1,10,CEC2.coatD);R(15,22,1,1,CEC2.buckle);R(15,25,1,1,CEC2.buckle);R(13,5,8,1,CEC2.bandL);
 if(f.gun){R(24,18,3,4,CEC2.skin);R(25,10,2,8,CEC2.gun);R(25,10,1,8,CEC2.gunL);R(24,21,2,4,CEC2.grip)}return c}
// back: arm = 0..1 how high his gun hand is (swinging beside his head, on the right); walk: 0/1/2 legs; kick: one leg up; empty: no gun
/** Cecil from behind: how high his gun hand is (arm 0–1, swinging beside his head), and walking frames. */
function cecBack(o){o=o||{};const pose=o.walk===1?'walk1':o.walk===2?'walk2':'stand';const c=document.createElement('canvas');c.width=36;c.height=40;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(cecBase(pose,true),0,0,32,40);const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 R(12,10,10,8,CEC2.hair);R(12,15,10,3,CEC2.skinD);R(13,10,8,1,'#3a2a1c');R(17,10,5,1,CEC2.patch);R(11,9,2,2,CEC2.patch);/* strap tied at the back */R(16,11,2,2,CEC2.patch);
 R(14,18,6,2,CEC2.shirt);R(15,20,1,8,CEC2.coatD);R(10,22,1,12,CEC2.coatL);R(21,22,1,12,CEC2.coatD);R(13,5,8,1,CEC2.bandL);
 if(o.kick){R(18,30,6,4,'#0000');g.clearRect(17,30,8,10);R(17,30,5,4,CEC2.coat);R(18,32,4,3,CEC2.pants);R(18,34,5,2,CEC2.boot)}
 if(o.arm!=null){const a=o.arm,hx=24+Math.round(a*1),hy=Math.round(18-a*10);g.clearRect(22,20,4,10);R(21,20,3,9,CEC2.coatD);/* upper arm + forearm to the raised hand */for(let i=0;i<=8;i++){const k=i/8;R(Math.round(22+(hx-22)*k),Math.round(21+(hy+2-21)*k),3,2,CEC2.coat)}R(hx,hy,3,3,CEC2.skin);if(!o.empty){R(hx+1,hy-7,2,7,CEC2.gun);R(hx+1,hy-7,1,7,CEC2.gunL);R(hx,hy+2,2,3,CEC2.grip)}}
 else if(o.pump!=null){const p=o.pump;R(22,22+p*2,3,6,CEC2.coat);R(22,28+p*2,3,2,CEC2.hair);R(7,22-p*2,3,6,CEC2.coat);R(7,28-p*2,3,2,CEC2.hair)}
 return c}
/** Cecil's ready-made pictures: taunting (4 arm heights), running, squinting... */
const CECB={taunt:[0,0.33,0.66,1].map(a=>cecBack({arm:a})),run:[1,0,2,0].map((w,i)=>cecBack({walk:w,pump:i%2?0:(i===0?1:-1),empty:true})),kick:cecBack({kick:true,pump:1,empty:true}),squint:cecFront({sq:true,gun:true}),turn:cecFront({gun:true,lookL:true}),front:cecFront({gun:true})};
// ===== Smitty W. Jensen: boss style, matching Cecil (16x20 shapes at 2x, 1-px details) =====
/** Smitty's colours in the bosses' style, matching Cecil. */
const SM2={skin:'#f0b090',skinD:'#d08a6a',skinL:'#fbd0b0',hair:'#ecebe4',hairD:'#bdb8ac',shirt:'#f2eee4',shirtD:'#cfc8b8',ap:'#3e804a',apD:'#2f6a3a',apL:'#8ac08a',pants:'#242226',shoe:'#141214',nose:'#d6604a',noseL:'#f09080',rim:'#6a6256',eye:'#3a8a8a',cheek:'#f09a80',brass:'#e0b33a'};
/** Smitty in the bosses' style: front or back, arm pose, walking step, face (smile, talk, worried...). */
function smBoss(o){o=o||{};const view=o.view||'front',arms=o.arms||'down',st=o.step||0,face=o.face||'n';const c=document.createElement('canvas');c.width=32;c.height=40;const g=c.getContext('2d');const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},B=(x,y,w,h,col)=>R(x*2,y*2,w*2,h*2,col);const Y=st?-1:0,bk=view==='back';
 // legs + shoes (stepping)
 const la=st>0?-1:0,lb=st<0?-1:0;B(5,17+la,2,2,SM2.pants);B(9,17+lb,2,2,SM2.pants);B(4,19+la,3,1,SM2.shoe);B(9,19+lb,3,1,SM2.shoe);R(8,38+la*2,6,1,'#3a3438');R(18,38+lb*2,6,1,'#3a3438');
 // round body (an ellipse, so the shoulders slope)
 for(let y=19;y<36;y++){const v=(y-27.5)/8.6,hw=Math.round(13.2*Math.sqrt(Math.max(0,1-v*v))*(y<23?0.86+0.035*(y-19):1));if(hw<1)continue;R(16-hw,y,hw*2,1,SM2.shirt);R(16+hw-3,y,3,1,SM2.shirtD);R(16-hw,y,1,1,'#bdb6a6')}
 if(bk){R(10,20,3,13,SM2.ap);R(19,20,3,13,SM2.ap);R(9,29,14,2,SM2.ap);R(14,31,2,4,SM2.ap);R(16,31,2,3,SM2.apD);R(6,33,20,2,SM2.ap)}
 else{for(let y=21;y<36;y++){const v=(y-28.5)/8,hw=Math.round(9.5*Math.sqrt(Math.max(0,1-v*v)));if(hw<1)continue;R(16-hw,y,hw*2,1,SM2.ap);for(let x=16-hw+2;x<16+hw;x+=3)R(x,y,1,1,SM2.apL);R(16+hw-2,y,2,1,SM2.apD)}R(10,19,2,3,SM2.ap);R(20,19,2,3,SM2.ap);R(10,20,2,1,SM2.brass);R(20,20,2,1,SM2.brass);R(13,28,6,3,SM2.apD);R(13,28,6,1,SM2.apL)}
 // arms: 3-px sleeves joined to the shoulder, hands 3x3
 const sleeve=(pts,hand)=>{for(const [x,y] of pts){R(x,y,3,2,SM2.shirt);R(x+2,y,1,2,SM2.shirtD)}R(hand[0],hand[1],3,3,SM2.skin);R(hand[0]+2,hand[1],1,3,SM2.skinD)};
 const L_=(x0,y0,x1,y1)=>{const p=[];for(let i=0;i<=5;i++){const k=i/5;p.push([Math.round(x0+(x1-x0)*k),Math.round(y0+(y1-y0)*k)])}return p};
 const sw=st*2;
 if(arms==='up'){sleeve(L_(3,21,1,8),[1,5]);sleeve(L_(26,21,28,8),[28,5])}
 else if(arms==='dial'){sleeve(L_(3,21,2,31),[2,32]);sleeve(L_(26,21,29,25),[29,24])}
 else if(arms==='wave'){sleeve(L_(3,21,2,31),[2,32]);sleeve(L_(26,21,29,10),[29,7])}
 else{sleeve(L_(3,21,2,30+sw),[2,31+sw]);sleeve(L_(26,21,27,30-sw),[27,31-sw])}
 // head: a round bald dome with a white fringe round the back
 for(let y=4;y<20;y++){const v=(y-11.5)/7.6,hw=Math.round(6.4*Math.sqrt(Math.max(0,1-v*v)));if(hw<1)continue;R(16-hw,y,hw*2,1,SM2.skin);R(16+hw-2,y,2,1,SM2.skinD)}R(13,5,4,2,SM2.skinL);
 if(bk){for(let y=12;y<18;y++){const v=(y-11.5)/7.6,hw=Math.round(6.6*Math.sqrt(Math.max(0,1-v*v)));R(16-hw,y,hw*2,1,y===12?'#fff':SM2.hair);R(16-hw,y,1,1,SM2.hairD)}R(10,18,12,1,SM2.skinD);R(9,12,2,4,SM2.hair);R(21,12,2,4,SM2.hair);return c}
 R(12,9,7,1,'#e09a7a');R(8,11,3,5,SM2.hair);R(21,11,3,5,SM2.hair);R(7,12,2,3,SM2.hairD);R(23,12,2,3,SM2.hairD);
 // thin glasses, light eyes
 R(11,13,4,1,SM2.rim);R(11,16,4,1,SM2.rim);R(11,13,1,4,SM2.rim);R(14,13,1,4,SM2.rim);R(17,13,4,1,SM2.rim);R(17,16,4,1,SM2.rim);R(17,13,1,4,SM2.rim);R(20,13,1,4,SM2.rim);R(15,14,2,1,SM2.rim);R(12,14,2,2,'#fbfaf4');R(18,14,2,2,'#fbfaf4');
 if(face==='smile'){R(12,15,2,1,'#5a4a3a');R(18,15,2,1,'#5a4a3a')}else if(face==='wink'){R(11,15,1,1,'#5a4a3a');R(12,14,2,1,'#5a4a3a');R(14,15,1,1,'#5a4a3a');R(12,15,2,1,SM2.skin);R(19,14,1,2,SM2.eye);R(18,11,3,1,SM2.hairD);R(17,12,1,1,SM2.hairD);R(10,16,3,1,SM2.cheek)}else if(face==='worried'){R(13,15,1,1,SM2.eye);R(19,15,1,1,SM2.eye);R(11,11,1,1,SM2.hairD);R(12,10,2,1,SM2.hairD);R(20,11,1,1,SM2.hairD);R(18,10,2,1,SM2.hairD)}else{R(13,14,1,2,SM2.eye);R(19,14,1,2,SM2.eye)}
 R(14,16,4,3,SM2.nose);R(15,15,2,1,SM2.nose);R(15,16,1,1,SM2.noseL);R(10,17,2,2,SM2.cheek);R(20,17,2,2,SM2.cheek);
 // white curly moustache
 R(9,18,14,2,SM2.hair);R(8,19,2,2,SM2.hair);R(22,19,2,2,SM2.hair);R(7,20,2,1,SM2.hair);R(23,20,2,1,SM2.hair);for(let x=10;x<22;x+=2)R(x,18,1,1,SM2.hairD);
 if(face&&face.slice(0,2)==='m_'){mouthPaint(R,face.slice(2),13,19,6,2,'#cfc8b8',false)}   /* a mouth shape from speech (Dec 31): his box sits just under the moustache, 6 wide and 2 tall */
 else if(face==='talk')R(14,20,4,1,'#8a3a2a');else if(face==='smile'||face==='wink')R(13,20,6,1,'#8a3a2a');else if(face==='worried'){R(15,20,2,1,'#8a3a2a');R(14,21,1,1,'#8a3a2a');R(17,21,1,1,'#8a3a2a')}return c}
/** Smitty's ready-made pictures: front, smiling, talking, cheering, from behind at the safe, and so on. */
/** Smitty saying line `cur` ([start time, speaker, text]) at scene time t: the mouth for the letter he's on (18 a second), else his talking face. */
function smSay(cur,t){const f=cur&&mouthFace(cur[2],(t-cur[0])*18);return f?GS_CAST.smFace(f):SMS.talk}
const SMS={front:smBoss({}),smile:smBoss({face:'smile'}),talk:smBoss({face:'talk'}),cheer:smBoss({arms:'up',face:'smile'}),wave:smBoss({arms:'wave',face:'talk'}),
 backUp:smBoss({view:'back',arms:'up'}),backDial:smBoss({view:'back',arms:'dial'}),back:smBoss({view:'back'}),walk:[smBoss({step:1}),smBoss({}),smBoss({step:-1}),smBoss({})]};


// ====================== the playable scene ======================
/** Cecil's and Smitty's lines → their voice clip files (vc = Cecil, vs = Smitty). */
const VIDX={"Hurry up!": "vc0", "Open that safe or you\u2019ll get it!": "vc1", "There better be a lot inside!": "vc2", "Remember the code or you get another one!": "vc3", "FASTER!": "vc4", "Heh heh!": "vc5", "Hrrgh!": "vc6", "Got it!": "vs0", "\u2026 Oops. Let me try again.": "vs1", "There!": "vs2", "Hmm. Nope.": "vs3", "\u2026 Oops.": "vs4","It\u2019s open!": "vs18","Wait\u2026 that locks it.": "vs19", "WAIT! I remember now\u2026": "vs5", "Three\u2026 no, eight\u2026": "vs6", "Got it! It\u2019s open!": "vs7", "Whoa!": "vs8", "He got out fast.": "vs9", "Thanks for the help.": "vs10", "Outlaws don\u2019t like peaceful solutions.": "vs11", "Free. Long as you clear out outlaws.": "vs12", "I got weapons and ammo for sale. And lessons for each.": "vs13", "I\u2019ll take them.": "vh0", "Bounties pay for live ones. And they don\u2019t deserve easy justice.": "vh1", "What\u2019s with these bullets? He survived?": "vh2", "Non-lethal bullets, imported and premium. They can knock you out and hurt a lot.": "vs14", "But my only customers are outlaws and they don\u2019t like peaceful solutions.": "vs15", "I\u2019ll take them. Bounties pay better when they\u2019re alive and they deserve some hurtin\u2019.": "vh3", "They\u2019re all yours as long as you use them on the outlaws in this town.": "vs16", "I can\u2019t sell them anyway and they have been taking storage space.": "vs17", "Much obliged, old man.": "vh4", "It\u2019s time to hunt.": "vh5"};
/** The scene's sounds: decoded sounds by name, and whether loading has started. */
const GSND={buf:{},loading:false};
/** Loads every sound and voice clip for the scene (from audio/gsi/), once. */
function gsLoad(){if(GSND.loading)return;GSND.loading=true;const a=audio();if(!a)return;const names=['step','plant','crash','creak','dash','bump','tick','spotted','dart','turn','dialspin','dialshort','locked','snap','grab','ropen','load','rclose','safe','prompt','pop','dein','heart','deout','shot','miss','clatter','kick','hop','stool','next','tw','wind','sting','sting125','slam'].concat(Object.values(VIDX));
 for(const n of names)fetch('audio/gsi/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(d=>{GSND.buf[n]=d}).catch(()=>{})}
/** Plays a loaded sound (gain = volume; voice = through the voice volume, cutting off the line before). */
function gsPlay(n,gain,voice){const a=audio();if(!a||muted||!GSND.buf[n])return;try{const src=a.createBufferSource();src.buffer=GSND.buf[n];const gn=a.createGain();gn.gain.value=gain==null?1:gain;src.connect(gn);gn.connect(voice?BUS.voice:BUS.sfx);src.start()}catch(e){}}
/** What each event-log cue plays: 'bang' (two layered gunshots), 'slam', 'step', voice lines ('vc' / 'vs'), and so on. */
function gsCue(type,arg){if(!GS)return;if(type==='bang'){gsPlay('shot',1.9);gsPlay('shot',1.2);return}if(type==='sting125'){gsPlay('sting125',0.9);return}if(type==='slam'){gsPlay('slam',1.6);return}if(type==='vc'||type==='vs'||type==='vh'){const n=VIDX[arg];if(n)gsPlay(n,1,true);return}
 if(type==='dialspin'){gsPlay((arg||1)>=0.8?'dialspin':'dialshort',0.9);return}if(type==='clunk')type='locked';if(type==='step'){gsPlay('step',arg==null?0.7:arg);return}
 if(type==='dein'){gsPlay('dein');gsPlay('heart',0.9);return}gsPlay(type,1)}
/**
 * GS = the scene's state while it plays (null otherwise): st (the beat), t (seconds into it), clock (seconds since the
 * start), lean (how far out you're leaning), h (the reaching hand), L / R (your two guns), holes (bullet holes),
 * paused, sub (the beat's own sub-state: its phase ph and time), ptr (a finger is down, on touch), trail (started from
 * the Campaign Trail map, so it rides straight on to stage 1).
 */
let GS=null;
/** A fresh, empty six-shooter (you reload during the scene). */
const GUN=()=>({mag:[],reloading:false,rt:0,jam:false,clearing:false});
/** Starts the scene from the beginning: loads sounds, stops the music, and opens the street beat. */
function startGsIntro(){gsLoad();try{musicStop(0.6)}catch(e){}GS={st:'street',t:0,clock:0,lean:0,h:0,L:GUN(),R:GUN(),holes:[],paused:false,lastDrawT:null,lastSt:null,ptr:false};MODE='gsintro';try{audio()}catch(e){}}
/** Moves to the next beat. */
function gsGo(st){GS.st=st;GS.t=0;GS.sub=null;GS.lastDrawT=null}
/**
 * Ends the scene: records it as played, and then either rides straight on to stage 1 (if started from the Campaign
 * Trail: choose weapons, then the stage), opens Smitty's counter (toCounter), or returns to the menu.
 */
function gsFinish(toCounter){if(!GS)return;const fromTrail=!!GS.trail;GS=null;SAVE.gsDone=true;try{persist()}catch(e){}PAUSED=false;MODE='menu';
 if(fromTrail){openLoadout(()=>startStage(0,true,true));return} // started from the Campaign Trail's shop: ride straight on to 1 · Main Street
 if(toCounter&&typeof openCounter==='function')openCounter({from:'gs'})}
/** True while you're holding "lean out": the W key, or a finger down on touch. */
function gsHold(){return !!(keys.KeyW||(GS&&GS.ptr))}
// Smitty's tries at the safe, in turn (each one is what keeps Cecil's back to you)
/** Smitty's tries at the safe, taken in turn: [what he says first, what he says when it fails]. Each try keeps Cecil watching him instead of you. */
const SM_PAIRS=[['Got it!','\u2026 Oops. Let me try again.'],['There!','Hmm. Nope.'],['It\u2019s open!','Wait\u2026 that locks it.']];
/** The next try's pair of lines. */
function smPair(S_){return SM_PAIRS[(S_.smN||0)%SM_PAIRS.length]}
/** CYC = how long one round of Cecil's taunting lasts (4.6 s); CL_LINES = his lines, in turn. */
const CYC=4.6,CL_LINES=['Hurry up!','Open that safe or you\u2019ll get it!','There better be a lot inside!','Remember the code or you get another one!','FASTER!'];
// ---- update ----
/**
 * Every frame of the scene: advances the clock and runs the current beat's rules. In the cover beats, holding lean-out
 * moves you out (the meter fills); if you're out while Cecil turns round, you're spotted (the close-up, then Smitty
 * distracts him and you try again). Beats move on when their goal is met (reached the next cover, got the ammo, shot
 * Cecil...). Paused or in Settings: nothing moves.
 */
function gsUpdateRest(dt){const S_=GS;S_.t+=dt;S_.clock+=dt;
 if(S_.st==='street'){if(S_.t>=7)gsGo('door')}
 else if(S_.st==='crawl0'){if(S_.t>=0.6)gsGo('cover0')}
 else if(S_.st==='dash0'||S_.st==='dash1'){if(S_.t>=0.6)gsGo(S_.st==='dash0'?'close1':'barrel')}
 else if(S_.st==='barrel'){if(!S_.sub)S_.sub={ph:'reach',t:0};const sb=S_.sub;sb.t+=dt;
  if(sb.ph==='got'){S_.h=Math.max(0,1-sb.t/0.35);if(sb.t>=0.4){sb.ph='reload';sb.t=0}}
  else if(sb.ph==='reloading'){const per=1.6/6;for(const gun of [S_.L,S_.R]){if(!gun.reloading)continue;gun.rt+=dt;while(gun.rt>=per&&gun.mag.length<6){gun.rt-=per;gun.mag.push('silver');if(gun===S_.L)gsCue('load')}if(gun.mag.length>=6){gun.reloading=false;gun.rt=0}}if(!S_.L.reloading&&!S_.R.reloading){gsCue('rclose');sb.ph='ready';sb.t=0}}
  else if(sb.ph==='ready'){if(sb.t>=1.0)gsGo('shot')}}
 else if(S_.st==='shot'){if(!S_.sub)S_.sub={ph:'open',t:0};const sb=S_.sub;sb.t+=dt;
  if(sb.ph==='open'&&sb.t>=1.9){if(sb.early)gsPopOut();else{sb.ph='await';sb.t=0;gsCue('prompt')}}
  else if(sb.ph==='hit'&&sb.t>=2.6)gsGo('gone')}
 else if(S_.st==='gone'){if(S_.t>=10.5)gsGo('sale')}
 else if(S_.st==='sale'){if(!S_.sub)S_.sub={li:0,lt:0,T:0,pT:null};const sb=S_.sub,hold=sb.li<D8.length?s8Hold(sb.li):(sb.li-1===6?D8[7][0]-0.12:T8.end-0.05);sb.pT=sb.T;if(sb.T<hold)sb.T=Math.min(hold,sb.T+dt);if(sb.li<D8.length&&sb.T>=D8[sb.li][0])sb.lt+=dt}}
// ---- input ----
/** In the sale beat, a click/tap/Enter moves the conversation on to the next line (if it's waiting). */
function gsAdvance(){const sb=GS&&GS.sub;if(!GS||GS.st!=='sale'||!sb||sb.lt<2)return false;gsCue('next');if(sb.li>=D8.length-1){gsFinish(true);return true}sb.li++;sb.lt=0;return true}
/** Reloading in the barrel beat (after you've grabbed the ammo): both guns start loading. */
function gsReload(){const sb=GS.sub;if(GS.st==='barrel'&&sb&&sb.ph==='reload'){GS.L.reloading=GS.R.reloading=true;GS.L.rt=GS.R.rt=0;sb.ph='reloading';sb.t=0;gsCue('ropen')}}
/** True if the click is on the pause button. */
function gsPauseClick(){const p=pausePos();return Math.hypot(mx-p.x,my-p.y)<26}
/** You come out from behind the barrel to shoot. */
function gsPopOut(){GS.sub.ph='pop';GS.sub.t=0;gsCue('pop')}
/** You pressed Pop out. In the last 0.6 s before its prompt the press counts too: it clicks at once and you pop out the moment you can. */
function gsPopPress(){const sb=GS.sub;if(GS.st!=='shot'||!sb)return;if(sb.ph==='await')gsPopOut();else if(sb.ph==='open'&&sb.t>=1.3&&!sb.early){sb.early=true;SFX.click()}}
// Hooks into the game while the scene is the screen ('gsintro'): its update, keys, clicks, right-clicks and finger tracking.
PIPES.update.around('120_gunsmith_intro#1',12001,function(_u,rdt){if(MODE==='gsintro'){if(GS)gsUpdate(Math.min(0.05,rdt||0.016));return}return _u(rdt)});
PIPES.onKey.around('120_gunsmith_intro#2',12002,function(_k,code){if(MODE!=='gsintro'||!GS)return _k(code);if(SETT)return _k(code);
 if(code==='KeyP'||code==='Escape'){GS.paused=!GS.paused;SFX.click();return}if(code==='KeyM'){muted=!muted;return}if(GS.paused)return;
 if(gsAdvance())return;if(code==='KeyR')gsReload();if(code==='KeyW')gsPopPress()});
PIPES.onLeft.around('120_gunsmith_intro#3',12003,function(_l){if(MODE!=='gsintro'||!GS)return _l();if(SETT||GS.paused)return _l();if(gsPauseClick()){GS.paused=true;SFX.click();return}
 if(gsAdvance())return;if(GS.st==='shot'&&GS.sub&&(GS.sub.ph==='await'||GS.sub.ph==='open')){if(gsPopHit())gsPopPress();return}if(TOUCH){if(GS.st==='barrel'&&GS.sub&&GS.sub.ph==='reload'){gsReload();return}}gsFire()});
PIPES.onRight.around('120_gunsmith_intro#4',12004,function(_r){if(MODE!=='gsintro'||!GS)return _r();if(!GS.paused&&!SETT){if(!gsAdvance())gsReload()}});
addEventListener('pointerdown',e=>{if(GS&&MODE==='gsintro'&&TOUCH)GS.ptr=true});addEventListener('pointerup',()=>{if(GS)GS.ptr=false});addEventListener('pointercancel',()=>{if(GS)GS.ptr=false});
// the skip row in Settings, only while the scene is playing
// (Settings opened during the scene get a "Skip the Gunsmith scene" row.)
PIPES.drawSettings.around('120_gunsmith_intro#5',12005,function(_d,g){_d(g);if(MODE!=='gsintro'||!GS||!SETT||SETT.page===2||SETT.page===3)return;const y=392;sans(g,'Gunsmith scene',516,y-8,15,'#4a2c14','left',800);sans(g,'Replay it any time in the Journal.',516,y+12,11,'#7a5a3a','left',700);button(g,716,y-20,104,38,'Skip it \u25b8',()=>{SETT=null;gsFinish()},{size:14,fill:'#e08a2b'})});
// play it once, right after the opening, for new players (anyone with progress already counts as done)
if(SAVE.gsDone==null&&((SAVE.high||[]).some(v=>v>0)||SAVE.won))SAVE.gsDone=true;
// (Anyone who already has progress counts as having seen it.)
PIPES.introEnd.after('120_gunsmith_intro#6',12006,function(){if(!SAVE.gsDone)startGsIntro()});
// ---- drawing ----
/** Sets the event clock for this frame (GSB.cur = now, GSB.prev = last frame's time in the same beat, or none on a beat's first frame). */
function gsTiming(){GSB.prev=(GS.lastSt===GS.st&&GS.lastDrawT!=null&&GS.lastDrawT<=GS.t)?GS.lastDrawT:null;GSB.cur=GS.t;GSB.T=GS.clock;GSB.gauge=null}
/** The same for events that repeat in a cycle (Cecil's taunts): c = time within the cycle. */
function gsCycleTiming(c,prevC){GSB.prev=(prevC!=null&&prevC<=c)?prevC:-0.001;GSB.cur=c}
/**
 * Draws a frame of the scene: picks the current beat and draws it (the street, the shop from your cover with Cecil and
 * Smitty, the reach for the ammo, the shot, the door slam, the sale), then the HUD, prompts, bubbles and the
 * pause overlay. (drawGsIntro handles the sneaking beats and the close-up, and hands the others here.)
 */
function drawGsRest(g){if(!GS){MODE='menu';return}const S_=GS;g.save();g.setTransform(K,0,0,K,0,0);g.textAlign='left';gsTiming();const st=S_.st;
 if(st==='street'){streetFrame(g,S_.t)}
 else if(st==='crawl0'){const cyc=S_.clock%CYC,pc=S_.lastCyc;const n=Math.floor(S_.clock/CYC);
  S={smitty:{x:3.8,z:22.6,img:smPose(cyc,0.8)},cecil:{x:2.6,z:21.2,img:ceTaunt(S_.clock)},door:0,hands:null};GSB.glow=[-6.3,5,3];
  const sinceReset=((cyc-1.8)%CYC+CYC)%CYC,rfrac=cl(1-sinceReset/5,0,1);
  {const f=cl(S_.t/0.6,0,1);if(S_.t<0.02)gsCue('dash');CAM.x=COVER[0].x*ease(f);CAM.z=-1.2+(COVER[0].z+1.2)*ease(f);CAM.e=1.6;CAM.bob=Math.sin(f*Math.PI*6)*3;CAM.roll=Math.sin(f*Math.PI*3)*0.05;scene();up(g);hudGuns(g)}
  gsCycleTiming(cyc,pc);const P=SM_PAIRS[n%SM_PAIRS.length];smAttempt(g,cyc,0.8,P[0],P[1]);ceSay(g,cyc,[[3.4,CL_LINES[n%3]]]);S_.lastCyc=cyc}
 else if(st==='dash0'||st==='dash1'){const k=st==='dash1'?1:0;S={cecil:{x:2.6,z:21.2,img:ceTaunt(S_.clock)},smitty:{x:3.8,z:22.6,img:(S_.clock%2.4)<1.2?SMS.backUp:SMS.backDial},door:0};SB_glow(k);
  const f=cl(S_.t/0.6,0,1);if(S_.t<0.02)gsCue('dash');if(S_.t<0.3)S_.bumped=false;if(f>=0.97&&!S_.bumped){S_.bumped=true;gsCue('bump')}dash(k,f);scene();up(g);hudGuns(g)}
 else if(st==='barrel'){const sb=S_.sub;   // (the reach itself is a sneaking beat: see drawGsIntro)
  S={cecil:{x:2.6,z:21.2,img:ceTaunt(S_.clock)},smitty:{x:3.8,z:22.6,img:(S_.clock%2.4)<1.2?SMS.backUp:SMS.backDial},door:0,hideBox:true};GSB.glow=null;atCover(2,0);CAM.e=2.4;CAM.yaw=0.04;
  const h=S_.h;S.hands=()=>{const B=GSB.lastBox||{x:120,y:60,w:16,h:12},tx=B.x+B.w*0.5,ty=B.y+B.h+10,hx=Math.round(tx),hy=Math.round(200+(ty-200)*h);if(h>0.01||sb.ph==='got')armReach(hx,hy,false,true);if(sb.ph==='got')L.drawImage(SPR.box,Math.round(hx-B.w/2),Math.round(hy-8-B.h),Math.round(B.w),Math.round(B.h))};
  scene();up(g);hudGuns(g);
  if(sb.ph==='got'||sb.ph==='reload')prompt(g,TOUCH?'Got the box! Tap to reload both guns':'Got the box! Right-click or R to reload both guns');else if(sb.ph==='reloading'){GSB.gauge=(S_.L.mag.length+S_.L.rt/(1.6/6))/6;GSB.gaugeLab='Reloading';prompt(g,'Reloading both guns\u2026')}else prompt(g,'Loaded. Six and six');
  const cc=S_.clock%6;gsCycleTiming(cc,S_.lastCc);ceSay(g,cc,[[1.0,'FASTER!']]);S_.lastCc=cc}
 else if(st==='shot'){drawShot(g)}
 else if(st==='gone'){if(!TB_IMG)TB_IMG=BACK;S={};stage7(S_.t);E(0.05,'vc','Hrrgh!');E(0.95,'kick');E(SLAM7,'slam');E(SLAM7+0.22,'step',0.5);const ks=SLAM7,sh=S_.t>0.95&&S_.t<1.25?Math.sin(S_.t*90)*(1-(S_.t-0.95)/0.3)*3:0,sl=S_.t>ks&&S_.t<ks+0.4?(1-(S_.t-ks)/0.4):0,shx=sh+Math.sin(S_.t*110)*sl*5,shy=Math.cos(S_.t*97)*sl*4;g.save();g.translate(Math.round(shx*3)/3*3,Math.round(shy*3)/3*3);up(g);g.restore();
  if(sl>0.6){g.fillStyle=`rgba(255,241,208,${(sl-0.6)*0.5})`;g.fillRect(0,0,W,H)}hudGuns(g);if(S_.t>0.95&&S_.t<1.6)outlined(g,'BANG!',190,170,30,'#fff1b0');
  if(S_.t>ks&&S_.t<ks+0.75){const k=S_.t-ks,sc=k<0.08?0.6+k/0.08*0.7:k<0.16?1.3-(k-0.08)/0.08*0.3:1;g.save();g.translate(170,250);g.rotate(-0.08);g.scale(sc,sc);g.globalAlpha=k>0.55?Math.max(0,1-(k-0.55)/0.2):1;outlined(g,'SLAM!',0,0,34,'#fff1b0');g.restore()}
  E(6.3,'vs','He got out fast.');E(8.4,'vs','Thanks for the help.');const L2=S_.t>=8.4?'Thanks for the help.':S_.t>=6.3?'He got out fast.':null;if(L2){g.font='15px '+RYE;const w=g.measureText(L2).width+44;bubble(g,500,96,w,48,S.smR7.x*3,S.smR7.y*3+24,[L2],15)}}
 else if(st==='sale'){const sb=S_.sub||{li:0,lt:0,T:0,pT:null};GSB.cur=sb.T;GSB.prev=sb.pT;GSB.T=S_.t;SAY8_NEXT=sb.lt>=2;SAY8_LI=sb.li;g.save();gsSale7(g,sb.T);g.restore()}
 // pause button, top right, like the Campaign Trail
 drawPauseBtn(g);
 if(S_.paused)drawGsPause(g);
 S_.lastDrawT=S_.t;S_.lastSt=st;g.restore()}
// ===== beat 8 v7: the new sale script (approved Dec 25) =====
/** The sale's conversation: SAY8_NEXT = the player asked to go on; SAY8_LI = the line it's on. */
let SAY8_NEXT=false,SAY8_LI=0;
// each line waits for input just before the next starts, but never while Smitty is in the air (his hop down at the start, his hop back onto the stool)
/** Whether line i should wait for input now: just before the next line starts, but never while Smitty is mid-hop (he lands first). */
function s8Hold(i){let h=i===6?T8.twirl-0.05:i+1<D8.length?D8[i+1][0]-0.12:T8.end-0.05;const tE=T8.walk2+SMLEN/SMV;if(h>T8.hop1&&h<T8.walk1)h=T8.walk1+0.02;if(h>tE-0.02&&h<tE+0.32)h=tE+0.32;return h}
// ===== Beat 8 v7 art: the hero up close (pose v2, squint, twirl, revolvers held up) =====
/** The hero's colours for the close-up shots (hat, poncho, blankets, bandoliers, brass...). */
const HC8={hat:'#6e4420',hatD:'#4a2c14',hatL:'#8a5a2b',band:'#2a1a10',stud:'#c9a046',shade:'#140e0b',eye:'#f6f0e0',
 org:'#e8862a',orgD:'#b8641a',orgL:'#f2a44a',blu:'#2f5fa8',bluD:'#1f4078',bluL:'#4a7cc4',
 red:'#b8261e',redD:'#8a1a14',redL:'#d8442e',redDD:'#5e100c',yel:'#f2c94c',yelD:'#c9a02a',stitch:'#fff1b0',
 sl:'#36455a',slD:'#283444',slL:'#4a5c74',glove:'#34363c',gloveD:'#24252a',gloveL:'#4a4d55',
 shirt:'#2a3a34',shirtL:'#3a4c44',belt:'#4a2c14',beltL:'#6e4420',gold:'#c9a046',goldL:'#f2d27a',strap:'#5a3416',strapL:'#7a4a22',bul:'#e0b33a',bulL:'#f6dc8a',bulD:'#a87e20',
 gun:'#5a5f66',gunD:'#3a3f46',gunL:'#9aa0a8',gunLL:'#c4c9d0',bore:'#1c1616',grip:'#7a4b22',gripL:'#9a6a3a',gripD:'#5a3416',smoke:'#efe9de',smokeD:'#cfc7ba'};
// a crisp polygon with a transform (scale k about the origin, then offset)
/** The current transform for the close-up shapes: scale k, offset ox/oy, rotation r about (cx, cy). */
let X8={k:1,ox:0,oy:0,r:0,cx:160,cy:120};
/** A crisp polygon in the close-up, after the X8 transform. */
function q8(pts,col){const c=Math.cos(X8.r||0),sn=Math.sin(X8.r||0),cx=X8.cx||0,cy=X8.cy||0;polyFill(pts.map(p=>{const x=p[0]-cx,y=p[1]-cy,rx=x*c-y*sn+cx,ry=x*sn+y*c+cy;return{x:X8.ox+rx*X8.k,y:X8.oy+ry*X8.k}}),col)}
/** A crisp circle (as a many-sided polygon). */
function c8(cx,cy,r,col,n){const P=[];n=n||Math.max(10,Math.round(r*4));for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}q8(P,col)}
/** A crisp ellipse, optionally rotated. */
function e8(cx,cy,rx,ry,col,rot){const P=[];const n=Math.max(12,Math.round((rx+ry)*2)),c=Math.cos(rot||0),s=Math.sin(rot||0);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*rx,y=Math.sin(a)*ry;P.push([cx+x*c-y*s,cy+x*s+y*c])}q8(P,col)}
// a thick segment (a band) from a to b, widths wa..wb
/** A thick segment from a to b, width wa at a and wb at b (arms, straps). */
function b8(a,b,wa,wb,col){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;q8([[a[0]+nx*wa/2,a[1]+ny*wa/2],[b[0]+nx*wb/2,b[1]+ny*wb/2],[b[0]-nx*wb/2,b[1]-ny*wb/2],[a[0]-nx*wa/2,a[1]-ny*wa/2]],col)}
// a revolver seen from the side, barrel along +x; placed at (x,y), turned by a, scale s, f=-1 mirrors it
/** A revolver from the side at (x, y), turned by a, scale s (f = -1 mirrors), with optional muzzle smoke. */
function gunSide(x,y,a,s,f,smoke){const c=Math.cos(a),sn=Math.sin(a);f=f||1;const T=pts=>pts.map(([u,v])=>{u*=f;return[x+(u*c-v*sn)*s,y+(u*sn+v*c)*s]});const G=(pts,col)=>q8(T(pts),col);const H=HC8;
 G([[-15,3],[-6,3],[-3,15],[-6,19],[-13,19],[-17,13]],H.grip);G([[-13,5],[-9,5],[-8,15],[-11,17]],H.gripL);G([[-17,3],[-14,3],[-16,14],[-18,12]],H.gunD);
 G([[-8,-5],[5,-5],[5,5],[-8,5]],H.gunD);G([[-6,-6],[4,-6],[4,4],[-6,4]],H.gun);G([[-6,-6],[4,-6],[4,-5],[-6,-5]],H.gunL);G([[-6,-2.6],[4,-2.6],[4,-1.6],[-6,-1.6]],H.gunD);G([[-6,1],[4,1],[4,2],[-6,2]],H.gunD);
 G([[-12,-8],[-8,-8],[-6,-4],[-9,-3]],H.gunD);G([[-12,-8],[-9,-8],[-9,-7],[-12,-7]],H.gunL);
 G([[4,-5],[28,-5],[28,-1],[4,-1]],H.gun);G([[4,-5],[28,-5],[28,-4],[4,-4]],H.gunL);G([[5,-1],[21,-1],[21,1.6],[5,1.6]],H.gunD);G([[5,-1],[21,-1],[21,-0.4],[5,-0.4]],H.gun);G([[25,-7],[27,-7],[27,-5],[25,-5]],H.gunD);G([[27,-5],[28.6,-5],[28.6,-1],[27,-1]],H.gunD);
 G([[-7,5],[1,5],[2,7],[0,11],[-5,11],[-8,8]],H.gunD);G([[-5,6],[0,6],[0,9],[-4,9]],H.gun);G([[-3,5],[-2,5],[-2,9],[-3,9]],H.gunD);
 return T([[29,-3]])[0]}
// a gloved fist round a revolver grip (same frame as gunSide)
/** A gloved fist round a revolver grip (thumbUp = thumb on the hammer). */
function fistSide(x,y,a,s,f,thumbUp){const c=Math.cos(a),sn=Math.sin(a);f=f||1;const T=pts=>pts.map(([u,v])=>{u*=f;return[x+(u*c-v*sn)*s,y+(u*sn+v*c)*s]});const G=(pts,col)=>q8(T(pts),col);const H=HC8;
 G([[-16,5],[-5,4],[-2,9],[-3,16],[-7,19],[-14,19],[-18,12]],H.glove);G([[-16,5],[-5,4],[-5,5.5],[-16,6.5]],H.gloveL);
 for(const v of [10,13,16])G([[-17,v],[-3,v],[-3,v+0.8],[-17,v+0.8]],H.gloveD);G([[-6,6],[1,7],[1,9],[-6,9.5]],H.glove);G([[-6,6],[1,7],[1,7.6],[-6,6.8]],H.gloveL);
 if(thumbUp)G([[-14,-2],[-9,-3],[-7,1],[-13,2]],H.glove)}
// the poncho thrown back by the wind: one big billow to the right and a smaller one left; w = the flutter phase
/** The poncho billowing in the wind (amp = how much it flutters). */
function poncho8(t,amp){const w=k=>Math.sin(t*5.2+k)*amp,H=HC8;
 // right: off the near shoulder, rising in an S to a curled tip top-right, the dark lining showing inside, rippled lower edge
 const top=[[184,80],[206,70],[226,64+w(0)],[246,52+w(0.5)],[268,34+w(1)],[290,20+w(1.5)],[306,14+w(1.9)],[318,18+w(2.2)]];
 const out=[[312,30+w(2.1)],[304,46+w(1.8)],[310,64+w(1.5)],[300,80+w(1.2)],[306,98+w(0.9)],[292,112+w(0.6)],[296,130+w(0.3)],[280,142],[282,160],[262,170],[252,182],[214,182],[206,140],[200,108]];
 q8(top.concat(out),H.red);
 const inner=[[212,78],[236,66+w(0.3)],[258,50+w(0.8)],[280,32+w(1.3)],[300,24+w(1.8)],[298,40+w(1.8)],[292,60+w(1.5)],[296,80+w(1.2)],[288,98+w(0.9)],[280,116+w(0.5)],[268,134],[254,152],[236,162],[222,138],[214,104]];q8(inner,H.redD);
 q8([[238,76+w(0.4)],[262,58+w(0.9)],[286,38+w(1.4)],[284,56+w(1.4)],[276,80+w(1.1)],[270,102+w(0.7)],[258,124],[248,106],[244,90]],H.redDD);
 // folds streaming back along the cloth
 for(const [a,b,c] of [[[206,96],[250,70+w(0.6)],[296,44+w(1.6)]],[[210,120],[256,98+w(0.7)],[300,88+w(1.2)]],[[214,148],[250,134+w(0.4)],[284,124+w(0.5)]]]){for(let i=0;i<14;i++){const u=i/14,v=(i+1)/14,P=x=>[(1-x)*(1-x)*a[0]+2*x*(1-x)*b[0]+x*x*c[0],(1-x)*(1-x)*a[1]+2*x*(1-x)*b[1]+x*x*c[1]];b8(P(u),P(v),2,2,H.redD)}}
 q8(top.concat(top.slice().reverse().map(([x,y])=>[x-1,y+3])),H.redL);
 fringe8(out.slice(0,11),1);
 // left: a smaller flap lifting off the far shoulder behind the raised arm
 const Lt=[[124,82],[104,76],[84,74+w(0.8)],[62,70+w(1.3)],[42,60+w(1.8)],[28,56+w(2.1)]];
 const Lo=[[34,70+w(2)],[30,86+w(1.7)],[40,102+w(1.3)],[36,120+w(0.9)],[48,138+w(0.5)],[50,158],[66,174],[72,182],[116,182],[110,124]];
 q8(Lt.concat(Lo),H.red);
 q8([[98,82],[80,80+w(0.8)],[60,78+w(1.3)],[46,74+w(1.8)],[48,92+w(1.5)],[56,112+w(1)],[56,132+w(0.6)],[70,150],[86,140],[96,112]],H.redD);
 q8([[78,88+w(0.9)],[60,86+w(1.4)],[64,106+w(1.1)],[66,126+w(0.7)],[78,118],[80,100]],H.redDD);
 q8(Lt.concat(Lt.slice().reverse().map(([x,y])=>[x+1,y+3])),H.redL);
 fringe8(Lo.slice(0,7),-1)}
/** The poncho's fringe along an edge. */
function fringe8(edge,side){for(let i=0;i+1<edge.length;i++){const [x0,y0]=edge[i],[x1,y1]=edge[i+1],n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/3));for(let k=0;k<n;k++){const u=k/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u,l=3+((k+i)%3);q8([[x,y],[x+side*l,y+1],[x+side*l,y+2],[x,y+2]],k%2?HC8.redD:HC8.red)}}}
// shoulders, jacket, shirt, crossed bandoliers and belt (body turned a little away: the far shoulder is the left one)
/** The hero's shoulders, jacket, shirt, crossed bandoliers and belt. */
function torso8(){const H=HC8;
 q8([[112,92],[136,82],[168,82],[204,94],[210,116],[202,182],[116,182],[106,116]],H.sl);
 q8([[204,94],[210,116],[202,182],[190,182],[196,116]],H.slD);q8([[112,92],[122,88],[112,120],[106,116]],H.slL);
 q8([[134,82],[158,84],[156,182],[122,182]],H.shirt);q8([[134,82],[139,82],[127,182],[122,182]],H.shirtL);
 q8([[134,82],[127,106],[124,182],[120,182],[125,106]],H.slD);q8([[158,84],[166,110],[164,182],[160,182],[162,110]],H.slD);
 const band=(a,b)=>{b8(a,b,9,9,H.strap);b8([a[0],a[1]-3],[b[0],b[1]-3],2,2,H.strapL);const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,nx=-uy,ny=ux;for(let s=6;s<d-4;s+=4){const cx=a[0]+ux*s,cy=a[1]+uy*s;q8([[cx-nx*4-ux*1,cy-ny*4-uy*1],[cx+nx*2-ux*1,cy+ny*2-uy*1],[cx+nx*2+ux*1,cy+ny*2+uy*1],[cx-nx*4+ux*1,cy-ny*4+uy*1]],H.bul);q8([[cx-nx*4-ux*1,cy-ny*4-uy*1],[cx-nx*2-ux*1,cy-ny*2-uy*1],[cx-nx*2+ux*1,cy-ny*2+uy*1],[cx-nx*4+ux*1,cy-ny*4+uy*1]],H.bulL);q8([[cx+nx*1-ux*1,cy+ny*1-uy*1],[cx+nx*2-ux*1,cy+ny*2-uy*1],[cx+nx*2+ux*1,cy+ny*2+uy*1],[cx+nx*1+ux*1,cy+ny*1+uy*1]],H.bulD)}};
 band([196,98],[126,176]);band([118,94],[190,174]);
 q8([[116,166],[202,166],[202,176],[116,176]],H.belt);q8([[116,166],[202,166],[202,167],[116,167]],H.beltL);q8([[136,164],[150,164],[150,178],[136,178]],H.gold);q8([[139,167],[147,167],[147,175],[139,175]],H.belt);q8([[136,164],[150,164],[150,165],[136,165]],H.goldL)}
// head: the hat, the shadow under the brim with the eyes, the orange blanket over the face, the blue one at the neck. sq: 0 open .. 1 squint
/** The hero's head: hat, the shadow under the brim with the eyes (sq = squint), the face blankets. tilt = head tilt. */
function head8(sq,tilt){const H=HC8;
 q8([[130,70],[170,70],[176,80],[150,104],[126,80]],H.blu);q8([[130,70],[170,70],[170,72],[130,72]],H.bluL);q8([[160,70],[170,70],[176,80],[150,104],[156,84]],H.bluD);for(let k=0;k<3;k++)q8([[136+k*8,80+k*4],[142+k*8,80+k*4],[142+k*8,81+k*4],[136+k*8,81+k*4]],H.bluD);
 q8([[131,48],[169,48],[169,66],[150,76],[131,66]],H.org);for(let y=53;y<68;y+=4)q8([[131,y],[169,y],[169,y+1],[131,y+1]],H.orgD);q8([[162,48],[169,48],[169,66],[160,70]],H.orgD);q8([[131,48],[137,48],[137,66],[131,66]],H.orgL);
 q8([[130,38],[170,38],[170,50],[130,50]],H.shade);
 const ey=45,o=1-sq;for(const [ex,f] of [[137,1],[156,-1]]){if(o>0.15){q8([[ex,ey-1.2*o],[ex+7,ey-1.2*o],[ex+7,ey+1.2*o],[ex,ey+1.2*o]],H.eye)}else{if(f>0)q8([[ex,ey-1.6],[ex+7,ey+1.4],[ex+1,ey+1.4]],H.eye);else q8([[ex+7,ey-1.6],[ex,ey+1.4],[ex+6,ey+1.4]],H.eye)}}
 const tl=tilt||0;q8([[126,8+tl],[174,8-tl],[178,32],[122,32]],H.hat);q8([[146,6],[154,6],[154,12],[146,12]],H.hatD);q8([[126,8+tl],[134,8],[130,32],[122,32]],H.hatL);q8([[166,8],[174,8-tl],[178,32],[170,32]],H.hatD);
 q8([[123,26],[177,26],[178,32],[122,32]],H.band);for(let k=0;k<6;k++)q8([[128+k*9,28],[130+k*9,28],[130+k*9,30],[128+k*9,30]],H.stud);
 q8([[80,38+tl],[110,31],[190,31],[220,35-tl],[212,41-tl],[150,43],[88,43+tl]],H.hat);q8([[88,42+tl],[150,42],[212,40-tl],[212,41-tl],[150,44],[88,44+tl]],H.hatD);q8([[84,37+tl],[110,31],[150,31],[150,32],[110,33],[86,38+tl]],H.hatL)}
// smoke from a muzzle: puffs that rise and drift right; tt = time since the shot
/** Muzzle smoke: puffs that rise and drift right (tt = time since the shot). */
function smoke8(x,y,tt){for(let k=0;k<6;k++){const a=tt*1.4+k*0.45,rise=k*8+tt*6,r=2.5+k*0.9+Math.sin(a)*0.6;const sx=x+Math.sin(a*1.7+k)*3+k*2.2+tt*3,sy=y-rise;if(sy<-10)continue;c8(sx+1,sy+1,r,HC8.smokeD);c8(sx,sy,r,HC8.smoke)}}
// the backdrop for the close shots: dusk sky, mesas, a hot glare behind his head; freeze adds speed lines and a warm tint
/** The close-ups' backdrop: dusk sky, mesas, a hot glare behind the head; frz adds speed lines. */
function bg8(t,frz){const R=mkR(L);for(let y=0;y<180;y++){const f=y/180;R(0,y,320,1,`rgb(${Math.round(252-28*f)},${Math.round(222-70*f)},${Math.round(130-80*f)})`)}
 for(let x=0;x<320;x+=2){const h=Math.round(26+10*Math.sin(x*0.03)+6*Math.sin(x*0.09));R(x,128-h,2,h,'#a8743a');R(x,128-h,2,2,'#c8924a')}
 R(0,128,320,52,'#d8a85a');for(let k=0;k<40;k++)R((k*61)%320,132+(k*23)%46,3,1,'#c8964a');
 for(let r=60;r>0;r-=6){X8={k:1,ox:0,oy:0};c8(150,40,r,`rgba(255,246,200,${0.05+0.02*(60-r)/6})`)}
 if(frz){for(let k=0;k<32;k++){const a=k/32*Math.PI*2+0.05;const x0=150+Math.cos(a)*90,y0=60+Math.sin(a)*90,x1=150+Math.cos(a)*330,y1=60+Math.sin(a)*330;X8={k:1,ox:0,oy:0};b8([x0,y0],[x1,y1],1,k%2?6:3,k%2?'rgba(255,240,200,0.55)':'rgba(255,214,140,0.45)')}}}
// pose v2: raised gun beside the head (side profile), the other pointed down the camera and smoking, poncho flying behind
/** The hero's pose: one gun raised beside the head, the other pointed at the camera and smoking, poncho flying. */
function pose8(t,frz,smokeT){const H=HC8;X8={k:1,ox:0,oy:0};bg8(t,frz);const tt=frz?frz:t;X8={k:1.1,ox:-14,oy:-4,r:-0.06,cx:160,cy:130};
 poncho8(tt,frz?0:4.5);poncho8x(tt,frz?0:4.5);
 // far (raised) arm: upper arm out to the elbow, forearm up to the gun hand
 b8([114,98],[80,134],16,13,H.slD);b8([80,134],[78,112],13,13,H.sl);b8([78,112],[86,98],13,12,H.sl);b8([76,130],[80,104],4,4,H.slL);c8(80,134,7,H.slD);
 torso8();torso8x();band8x([196,98],[126,176]);band8x([118,94],[190,174]);
 // near shoulder drape: the poncho's collar bunched over the shoulders
 q8([[118,76],[136,70],[166,72],[188,80],[200,94],[190,90],[166,80],[136,78],[120,84]],H.red);
 q8([[136,70],[166,72],[168,76],[136,74]],H.redL);
 for(let i=0;i<10;i++){const u=i/9;q8([[140+u*24,72+Math.abs(u-0.5)*-4+6],[142+u*24,72+Math.abs(u-0.5)*-4+6],[142+u*24,74+Math.abs(u-0.5)*-4+6],[140+u*24,74+Math.abs(u-0.5)*-4+6]],i%2?H.yel:H.yelD)}
 head8(frz?1:Math.min(1,t*2),2);face8x();eyes8x(frz?1:Math.min(1,t*2));hat8x(2);
 // raised gun: barrel straight up, its side to the camera
 gunSide(60,78,-Math.PI/2,2.1,1);fistSide(60,78,-Math.PI/2,2.1,1,false);
 // near arm: shoulder forward, forearm foreshortened toward the camera
 b8([194,98],[214,110],18,20,H.slD);b8([212,110],[236,122],20,26,H.sl);b8([214,104],[234,114],4,6,H.slL);q8([[224,112],[250,112],[250,130],[222,130]],H.slD);
 // the pointed revolver: grip and fist under the cylinder, the barrel coming straight at you
 q8([[226,106],[256,104],[262,122],[250,134],[230,134],[222,120]],H.glove);q8([[226,106],[256,104],[256,107],[226,109]],H.gloveL);for(const y of [114,120,126])q8([[226,y],[258,y-1],[258,y],[226,y+1]],H.gloveD);
 c8(244,98,14,H.gunD);c8(244,97,13,H.gun);for(let k=0;k<6;k++){const a=k/6*Math.PI*2+0.3;c8(244+Math.cos(a)*8.5,97+Math.sin(a)*8.5,2.6,H.gunD)}
 b8([244,97],[240,90],15,16,H.gunD);c8(240,88,9.5,H.gunL);c8(240,88,8.3,H.gun);c8(240,88,4.6,H.bore);q8([[237,76],[243,76],[243,80],[237,80]],H.gunD);q8([[233,82],[236,80],[237,84],[234,86]],H.gunLL);
 q8([[246,104],[254,98],[258,102],[250,110]],H.glove);
 // smoke from both muzzles (the raised one stops at the freeze)
 guns8x();smoke8(241,74,smokeT!=null?smokeT:tt);smoke8(58,12,(smokeT!=null?smokeT:tt)+0.7)}

// ===== spritework pass v2: texture, folds, rim light, detail =====
/** Extra colours for the detailed art pass: rim light, jacket shades, brass. */
const HCX={rim:'#ffb060',rimS:'#f29a4a',jackL:'#5a6e8a',jackD:'#222c3c',brass:'#e0b33a',brassD:'#9a7418',brassL:'#fff0a8',lead:'#8a8e96',grain:'#a6702e',stitch:'#f6dc8a',cloth:'#c8341e'};
/** The detailed hat (tl = tilt). */
function hat8x(tl){const H=HC8;tl=tl||0;
 // crown pinch and creases, band shine, brim curl and a lit top edge
 q8([[147,6],[153,6],[152,12],[148,12]],'#3a2410');q8([[141,10],[143,10],[145,20],[143,20]],'#5a3818');q8([[159,10],[157,10],[155,20],[157,20]],'#5a3818');
 q8([[128,12],[132,12],[129,26],[125,26]],'#9a6a38');q8([[170,12],[173,12],[176,26],[172,26]],'#3a2410');
 for(let x=124;x<178;x+=3)q8([[x,26],[x+1,26],[x+1,27],[x,27]],'#4a3020');
 q8([[80,38+tl],[84,35+tl],[92,36+tl],[86,40+tl]],H.hatL);q8([[212,37-tl],[220,33-tl],[222,35-tl],[214,40-tl]],'#9a6a38');
 q8([[96,33],[130,30],[130,31],[96,35]],'#b08048');q8([[90,43+tl],[150,44],[150,45],[90,45+tl]],'#2a1a0c')}
/** The detailed face. */
function face8x(sq){const H=HC8;
 // the orange blanket: woven rows, a crease, lit edge, shadow under the brim
 for(let y=50;y<68;y+=2)for(let x=131+((y/2)%2)*2;x<169;x+=4)q8([[x,y],[x+2,y],[x+2,y+1],[x,y+1]],'#d8782a');
 q8([[137,58],[160,52],[161,54],[138,60]],H.orgD);q8([[131,48],[169,48],[169,50],[131,50]],'#7a3e14');
 q8([[164,52],[169,50],[169,66],[163,70]],'#a85a1a');
 // blue bandana: knot at the side, folds
 q8([[168,72],[176,74],[180,82],[174,84],[170,78]],H.bluD);q8([[172,76],[178,80],[176,82],[172,80]],H.blu);
 for(const [a,b] of [[[134,74],[150,92]],[[146,74],[152,88]],[[160,74],[154,90]]])b8(a,b,1,1,H.bluL)}
/** The detailed eyes under the brim (sq = squint). */
function eyes8x(sq){const H=HC8,ey=45,o=1-sq;
 // cold glints; the squint gets a lower lid and a furrow
 for(const [ex,f] of [[137,1],[156,-1]]){if(o>0.15){q8([[ex,ey-1.4*o],[ex+7,ey-1.4*o],[ex+7,ey+1.4*o],[ex,ey+1.4*o]],'#dff0ff');q8([[ex+(f>0?5:1),ey-1*o],[ex+(f>0?7:3),ey-1*o],[ex+(f>0?7:3),ey+0.6*o],[ex+(f>0?5:1),ey+0.6*o]],'#ffffff')}
  else{if(f>0)q8([[ex,ey-1.6],[ex+7,ey+1.4],[ex+1,ey+1.4]],'#e8f4ff');else q8([[ex+7,ey-1.6],[ex,ey+1.4],[ex+6,ey+1.4]],'#e8f4ff')}}}
/** The detailed torso with folds and rim light. */
function torso8x(){const H=HC8;
 // jacket: lit collar edges, creases, buttons; rim light down the right side
 q8([[136,82],[140,82],[129,106],[126,106]],HCX.jackL);q8([[158,84],[162,84],[168,108],[165,108]],HCX.jackL);
 for(const [a,b] of [[[112,130],[122,150]],[[198,128],[192,156]],[[118,160],[128,170]],[[196,140],[200,160]]])b8(a,b,1.5,1,HCX.jackD);
 for(const y of [118,134,150])q8([[163,y],[166,y],[166,y+3],[163,y+3]],'#c9a046');
 q8([[204,94],[207,96],[212,118],[204,182],[202,182],[209,118]],HCX.rim);
 // shirt weave
 for(let y=88;y<164;y+=4)q8([[130,y],[156,y],[156,y+1],[130,y+1]],'#24322c');
 // belt: stitching, holster loops, buckle shine
 for(let x=118;x<200;x+=4)q8([[x,168],[x+2,168],[x+2,169],[x,169]],'#8a5a2b');q8([[122,165],[127,165],[127,178],[122,178]],'#3a200c');q8([[184,165],[189,165],[189,178],[184,178]],'#3a200c');
 q8([[137,165],[140,165],[140,168],[137,168]],'#fff0a8')}
/** A detailed bandolier strap from a to b with brass cartridges. */
function band8x(a,b){// better cartridges: brass case, dark rim, lead tip, a stitched strap
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
 for(let s=4;s<d-2;s+=3){const cx=a[0]+ux*s,cy=a[1]+uy*s;b8([cx+nx*3.5,cy+ny*3.5],[cx+nx*4.4,cy+ny*4.4],1,1,'#7a4a22')}
 for(let s=6;s<d-4;s+=4){const cx=a[0]+ux*s,cy=a[1]+uy*s,P=(o,w)=>[[cx-nx*o-ux*w,cy-ny*o-uy*w],[cx-nx*(o-1.6)-ux*w,cy-ny*(o-1.6)-uy*w],[cx-nx*(o-1.6)+ux*w,cy-ny*(o-1.6)+uy*w],[cx-nx*o+ux*w,cy-ny*o+uy*w]];
  q8(P(5.2,1.2),HCX.lead);q8(P(4.2,1.1),HCX.brassL);q8(P(2.6,1.1),HCX.brass);q8(P(0.6,1.2),HCX.brassD)}}
/** The detailed poncho. */
function poncho8x(t,amp){const w=k=>Math.sin(t*5.2+k)*amp,H=HC8;
 // the blanket's woven border: a yellow stripe and a dark stripe running inside the outer edge, and lit fold ridges
 const edge=[[312,30+w(2.1)],[304,46+w(1.8)],[310,64+w(1.5)],[300,80+w(1.2)],[306,98+w(0.9)],[292,112+w(0.6)],[296,130+w(0.3)],[280,142],[282,160],[262,170],[252,182]];
 for(let i=0;i+1<edge.length;i++){const [x0,y0]=edge[i],[x1,y1]=edge[i+1];b8([x0-7,y0+1],[x1-7,y1+1],2,2,HC8.yelD);b8([x0-11,y0+1],[x1-11,y1+1],1.5,1.5,HC8.redDD)}
 const top=[[206,70],[226,64+w(0)],[246,52+w(0.5)],[268,34+w(1)],[290,20+w(1.5)],[306,14+w(1.9)]];
 for(let i=0;i+1<top.length;i++){const [x0,y0]=top[i],[x1,y1]=top[i+1];b8([x0,y0+6],[x1,y1+6],2,2,HC8.yel);for(let k=0;k<3;k++){const u=k/3;q8([[x0+(x1-x0)*u,y0+(y1-y0)*u+9],[x0+(x1-x0)*u+1,y0+(y1-y0)*u+9],[x0+(x1-x0)*u+1,y0+(y1-y0)*u+10],[x0+(x1-x0)*u,y0+(y1-y0)*u+10]],HCX.stitch)}}
 for(const [a,b,c] of [[[210,108],[252,82+w(0.6)],[298,58+w(1.4)]],[[214,134],[256,116+w(0.6)],[294,104+w(1)]]]){for(let i=0;i<14;i++){const u=i/14,v=(i+1)/14,P=x=>[(1-x)*(1-x)*a[0]+2*x*(1-x)*b[0]+x*x*c[0],(1-x)*(1-x)*a[1]+2*x*(1-x)*b[1]+x*x*c[1]];b8(P(u),P(v),1.5,1.5,HC8.redL)}}
 // left flap border
 const Lo=[[34,70+w(2)],[30,86+w(1.7)],[40,102+w(1.3)],[36,120+w(0.9)],[48,138+w(0.5)],[50,158],[66,174]];
 for(let i=0;i+1<Lo.length;i++){const [x0,y0]=Lo[i],[x1,y1]=Lo[i+1];b8([x0+6,y0],[x1+6,y1],2,2,HC8.yelD)}}
/** The detailed revolvers. */
function guns8x(){const H=HC8;
 // pointed revolver: cylinder rim light, flute shadows, barrel ring; the raised one gets grip checkering
 for(let k=0;k<6;k++){const a=k/6*Math.PI*2+0.3+Math.PI/6;b8([244+Math.cos(a)*6,97+Math.sin(a)*6],[244+Math.cos(a)*12,97+Math.sin(a)*12],1,1,'#4a4f56')}
 for(let k=0;k<8;k++){const a=-2.4+k*0.18;q8([[244+Math.cos(a)*12.5,97+Math.sin(a)*12.5],[244+Math.cos(a)*13.5,97+Math.sin(a)*13.5],[244+Math.cos(a+0.18)*13.5,97+Math.sin(a+0.18)*13.5],[244+Math.cos(a+0.18)*12.5,97+Math.sin(a+0.18)*12.5]],HCX.rim)}
 c8(240,88,9.9,'#c4c9d0',24);c8(240,88,8.3,H.gun);c8(240,88,6.2,'#4a4f56');c8(240,88,4.6,H.bore);q8([[236,84],[238,83],[238,85],[236,86]],'#8a8e96');
 for(let y=0;y<4;y++)for(let x=0;x<2;x++)q8([[60+x*3+y%2,92+y*3],[61+x*3+y%2,92+y*3],[61+x*3+y%2,93+y*3],[60+x*3+y%2,93+y*3]],'#5a3416')}

// the squint close-up, drawn at full pixel detail (not scaled up)
/** The squint close-up at full pixel detail (sq = how squinted). bg: optional function that draws a different background (else the golden gradient). */
function squint8v2(t,sq,bg){X8={k:1,ox:0,oy:0,r:0,cx:0,cy:0};if(bg)bg();else bg8(t,0);const H=HC8,w=k=>Math.sin(t*5.2+k)*1.5;
 // poncho on the shoulders with its yellow V border, the jacket collar between
 q8([[0,150+w(0)],[60,138],[120,132],[200,132],[262,138],[320,148+w(1)],[320,180],[0,180]],H.red);q8([[0,150+w(0)],[60,138],[120,132],[120,134],[60,141],[0,153+w(0)]],H.redL);
 q8([[0,166],[70,152],[118,146],[118,149],[70,156],[0,170]],H.yel);q8([[320,164],[250,150],[202,146],[202,149],[250,154],[320,168]],H.yel);
 for(let x=4;x<118;x+=5){const y=166-(x/118)*20;q8([[x,y-3],[x+1,y-3],[x+1,y-2],[x,y-2]],HCX.stitch)}for(let x=206;x<316;x+=5){const y=146+((x-202)/118)*20;q8([[x,y-3],[x+1,y-3],[x+1,y-2],[x,y-2]],HCX.stitch)}
 q8([[0,172],[320,172],[320,173],[0,173]],H.redD);for(let x=0;x<320;x+=6)q8([[x,176],[x+3,176],[x+3,180],[x,180]],H.redDD);
 q8([[124,134],[146,134],[150,180],[118,180]],H.sl);q8([[174,134],[196,134],[202,180],[170,180]],H.sl);q8([[124,134],[127,134],[121,180],[118,180]],HCX.jackL);q8([[196,134],[199,134],[205,180],[202,180]],HCX.rim);
 // blue bandana with folds and a knot
 q8([[104,112],[216,112],[222,124],[160,160],[98,124]],H.blu);q8([[104,112],[216,112],[216,115],[104,115]],H.bluL);q8([[188,112],[216,112],[222,124],[160,160],[176,128]],H.bluD);
 for(const [a,b] of [[[118,118],[158,152]],[[140,118],[160,148]],[[182,118],[162,150]],[[204,118],[166,152]]])b8(a,b,1,1.5,'#24508e');
 q8([[214,116],[230,112],[238,124],[226,130],[218,124]],H.bluD);q8([[222,118],[232,118],[232,124],[222,124]],H.blu);q8([[228,128],[236,140],[230,142],[224,130]],H.bluD);
 // the orange blanket over his face: woven rows, a fold, light from the left, shade on the right
 q8([[108,70],[212,70],[212,110],[160,124],[108,110]],H.org);
 for(let y=72;y<118;y+=2)for(let x=108+((y/2)%2)*2;x<212;x+=4)q8([[x,y],[x+2,y],[x+2,y+1],[x,y+1]],'#d8782a');
 for(let y=76;y<118;y+=6)q8([[108,y],[212,y],[212,y+1],[108,y+1]],'#c0661e');
 q8([[108,70],[122,70],[120,112],[108,110]],H.orgL);q8([[192,70],[212,70],[212,110],[186,118]],'#b8641a');q8([[202,70],[212,70],[212,110],[200,112]],'#9a4e14');
 q8([[124,104],[170,88],[172,91],[126,107]],'#b8641a');q8([[126,103],[170,87],[170,88],[126,104]],'#f6b45a');
 // shadow under the brim, fading into the cloth
 q8([[104,40],[216,40],[216,72],[104,72]],H.shade);for(let x=104;x<216;x+=2)q8([[x,72+(x%4?1:0)],[x+1,72+(x%4?1:0)],[x+1,74],[x,74]],H.shade);
 // the eyes: glints that narrow to slits; brows come down in a furrow
 const o=1-sq,ey=60;for(const [ex,f] of [[124,1],[172,-1]]){const W=24;
  if(o>0.12){q8([[ex,ey],[ex+6,ey-3*o],[ex+W-6,ey-3*o],[ex+W,ey],[ex+W-6,ey+3*o],[ex+6,ey+3*o]],'#cfe6ff');q8([[ex+(f>0?W-9:4),ey-2*o],[ex+(f>0?W-4:9),ey-2*o],[ex+(f>0?W-4:9),ey+1*o],[ex+(f>0?W-9:4),ey+1*o]],'#ffffff')}
  else{if(f>0)q8([[ex,ey-5],[ex+W,ey+3],[ex+2,ey+3]],'#e8f4ff');else q8([[ex+W,ey-5],[ex,ey+3],[ex+W-2,ey+3]],'#e8f4ff')}}
 // the hat: crown, band and studs, then the curved brim with a lit edge and stitching
 q8([[96,-6],[224,-6],[230,30],[90,30]],H.hat);q8([[96,-6],[110,-6],[104,30],[90,30]],H.hatL);q8([[208,-6],[224,-6],[230,30],[214,30]],H.hatD);q8([[152,-6],[168,-6],[166,8],[154,8]],'#3a2410');
 q8([[90,18],[230,18],[232,30],[88,30]],H.band);for(let k=0;k<9;k++)q8([[98+k*16,22],[102+k*16,22],[102+k*16,26],[98+k*16,26]],H.stud),q8([[98+k*16,22],[100+k*16,22],[100+k*16,23],[98+k*16,23]],'#fff0a8');
 const B=x=>30+Math.pow((x-160)/170,2)*-14+12;q8([[-10,B(-10)-14],[330,B(330)-14],[330,B(330)],[160,B(160)+2],[-10,B(-10)]],H.hat);
 q8([[-10,B(-10)-14],[160,B(160)-12],[330,B(330)-14],[330,B(330)-12],[160,B(160)-10],[-10,B(-10)-12]],'#b08048');
 q8([[-10,B(-10)-2],[160,B(160)],[330,B(330)-2],[330,B(330)],[160,B(160)+2],[-10,B(-10)]],H.hatD);
 for(let x=-4;x<330;x+=6){const y=B(x)-5;q8([[x,y],[x+3,y],[x+3,y+1],[x,y+1]],'#5a3a1c')}}

// ===== Beat 8 v7: the new sale script =====
// the squint close-up
/** The squint close-up, scaled up from the pose drawing. */
function squint8(t,sq){X8={k:1,ox:0,oy:0};bg8(t,0);X8={k:2.5,ox:160-150*2.5,oy:96-58*2.5,r:0,cx:0,cy:0};poncho8(t,1.5);torso8();
 q8([[118,76],[136,70],[166,72],[188,80],[200,94],[190,90],[166,80],[136,78],[120,84]],HC8.red);torso8x();head8(sq,2);face8x();eyes8x(sq);hat8x(2)}
// the twirl: arms down, a revolver spinning on each trigger finger
/** The twirl: arms down, a revolver spinning on each trigger finger (a0 = spin angle). */
function twirl8(t,a0){X8={k:1,ox:0,oy:0};bg8(t,0);X8={k:0.96,ox:6,oy:8,r:0,cx:0,cy:0};const H=HC8;poncho8(t,3);poncho8x(t,3);
 b8([114,98],[92,128],15,13,H.slD);b8([92,128],[84,140],13,12,H.sl);b8([202,98],[224,128],15,13,H.slD);b8([224,128],[234,140],13,12,H.sl);
 torso8();torso8x();band8x([196,98],[126,176]);band8x([118,94],[190,174]);q8([[118,76],[136,70],[166,72],[188,80],[200,94],[190,90],[166,80],[136,78],[120,84]],H.red);head8(0.4,2);face8x();eyes8x(0.4);hat8x(2);
 for(const [hx,hy,f] of [[82,142,1],[236,142,-1]]){const a=a0*f,s=1.7,px=-3*f,py=8;const c=Math.cos(a),sn=Math.sin(a);
  for(let k=0;k<3;k++){const aa=a-f*(k+1)*0.35;X8.k=0.96;const R=34;const P=[];for(let i=0;i<6;i++){const u=aa-f*i*0.06;P.push([hx+Math.cos(u)*R,hy+Math.sin(u)*R])}for(let i=0;i+1<P.length;i++)b8(P[i],P[i+1],2,2,`rgba(255,248,230,${0.35-k*0.1})`)}
  gunSide(hx-(px*c-py*sn)*s,hy-(px*sn+py*c)*s,a,s,f);c8(hx,hy,6,H.glove);q8([[hx-6,hy-2],[hx+6,hy-2],[hx+6,hy-1],[hx-6,hy-1]],H.gloveL)}}
// first person: both revolvers held up to show them (k: 0 down .. 1 up)
/** First person: both your revolvers held up to show them (k: 0 lowered … 1 raised). */
function fpGuns8(k,t){X8={k:1,ox:0,oy:0,r:0,cx:0,cy:0};const H=HC8,bob=Math.sin(t*2.2)*1.2;
 for(const [x,f] of [[62,1],[258,-1]]){const y=Math.round(214-k*104+bob);const a=f>0?-Math.PI/2-0.16:Math.PI/2+0.16;
  b8([x+f*22,y+36],[x+f*44,y+110],18,26,H.sl);b8([x+f*18,y+36],[x+f*38,y+110],4,6,H.slL);q8([[x+f*20-12,y+30],[x+f*20+12,y+30],[x+f*20+14,y+40],[x+f*20-14,y+40]],H.slD);
  gunSide(x,y,a,2.3,f);fistSide(x,y,a,2.3,f,false)}}
// where Smitty walks: stool behind the counter -> round the counter end -> beside the display
/** Smitty's walking path in the sale (stool → round the counter end → beside the display), and his walking speed (feet a second). */
const SMP=[[2.4,20.8],[-2.4,20.9],[-8.2,18.6]],SMV=2.4;
/** Where Smitty is after walking d feet along his path (back = the return walk). */
function smPath(d,back){const P=back?SMP.slice().reverse():SMP;let left=d;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],L2=Math.hypot(b[0]-a[0],b[1]-a[1]);if(left<=L2){const u=left/L2;return{x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,done:false}}left-=L2}const e=P[P.length-1];return{x:e[0],z:e[1],done:true}}
/** The path's total length. */
const SMLEN=(()=>{let l=0;for(let i=0;i+1<SMP.length;i++)l+=Math.hypot(SMP[i+1][0]-SMP[i][0],SMP[i+1][1]-SMP[i][1]);return l})();
/** The sale's script: [start time, who speaks ('Y' = you, 'S' = Smitty), the line]. */
const D8=[[0.4,'Y','What\u2019s with these bullets? He survived?'],[3.7,'S','Non-lethal bullets, imported and premium. They can knock you out and hurt a lot.'],
 [8.9,'S','But my only customers are outlaws and they don\u2019t like peaceful solutions.'],[13.6,'Y','I\u2019ll take them. Bounties pay better when they\u2019re alive and they deserve some hurtin\u2019.'],
 [19.2,'S','They\u2019re all yours as long as you use them on the outlaws in this town.'],[24.3,'S','I can\u2019t sell them anyway and they have been taking storage space.'],
 [28.6,'Y','Much obliged, old man.'],[34.2,'Y','It\u2019s time to hunt.']];
/** The sale's timeline: when each part starts (walks, hops, camera pan, raising the guns, the squint, the twirl...). */
const T8={walk1:0.6,hop1:0.25,pan0:2.0,pan1:4.6,raise:13.5,lower:19.0,walk2:19.2,squint:28.55,twirl:30.9,pose:32.4,freeze:34.0,end:37.4};
/** The camera angle that looks at (x, z). */
function camAim(x,z){return Math.atan2(x-CAM.x,z-CAM.z)}
/** Draws the sale's current line in a bubble (yours at the bottom, Smitty's beside him), with the continue arrow when it waits. */
function say8(g,t,cur,face,at){const me=cur[1]==='Y';g.font='15px '+RYE;const L_=wrapPx(g,cur[2],me?560:380),w=Math.min(620,Math.max(...L_.map(l=>g.measureText(l).width))+76),h=34+L_.length*20;
 let bx,by,tx,ty;if(me&&at){bx=at[0];by=at[1];tx=at[2];ty=at[3]}else if(me){if(face){bx=Math.max(18,Math.min(942-w,face[0]-w/2));by=face[2]?face[1]+40:Math.max(14,face[1]-h-70);tx=face[0];ty=face[1]}else{bx=480-w/2;by=330;tx=480;ty=560}}
 else{const R=S.smR;tx=R?R.x*3+R.w*1.5:480;ty=R?R.y*3+30:200;bx=Math.max(18,Math.min(896-w,tx-w*0.25));by=Math.max(14,Math.min(300,ty-h-70))}
 bubble(g,bx,by,w,h,tx,ty,L_,15,!!SAY8_NEXT)}

/** Draws the sale: Smitty walks round the counter, the camera pans, the hero close-ups (squint, twirl), and the conversation. */
function gsSale7(g,t,nextOk){const cap=()=>{};
GSB.glow=null;CAM.roll=0;
 let cur=null;for(let i=0;i<D8.length;i++){E(D8[i][0],D8[i][1]==='Y'?'vh':'vs',D8[i][2])}E(D8[1][0]+1.2,'sting125');if(SAY8_LI>=0&&SAY8_LI<D8.length&&t>=D8[SAY8_LI][0])cur=D8[SAY8_LI];
 if(t<T8.squint){
  // Smitty: hop down, walk to the display, wait; walk back, hop up on the stool
  let sm={x:SMP[0][0],z:SMP[0][1],img:SMS.front,lift:1.4};
  if(t<T8.hop1){sm.img=SMS.talk}else if(t<T8.walk1){const k=(t-T8.hop1)/(T8.walk1-T8.hop1);sm.lift=1.4*(1-k)+Math.sin(k*Math.PI)*0.5;sm.img=SMS.cheer;E(T8.hop1,'hop');E(T8.walk1-0.05,'bump')}
  else if(t<T8.walk2){const d=(t-T8.walk1)*SMV,p=smPath(d,false);sm.x=p.x;sm.z=p.z;sm.lift=0;if(!p.done){const st=Math.floor((t-T8.walk1)*6);sm.img=SMS.walk[st%4];const sp=GSB.prev!=null?Math.floor((GSB.prev-T8.walk1)*6):st;if(st!==sp&&st%2===0)EX('step',0.5)}else sm.img=(t<6.6&&t>T8.pan1)?SMS.wave:(cur&&cur[1]==='S'&&t-cur[0]<3.4?smSay(cur,t):SMS.front)}
  else{const d=(t-T8.walk2)*SMV,p=smPath(d,true);sm.x=p.x;sm.z=p.z;sm.lift=0;const tEnd=T8.walk2+SMLEN/SMV;if(!p.done){const st=Math.floor((t-T8.walk2)*6);sm.img=SMS.walk[st%4];const sp=GSB.prev!=null?Math.floor((GSB.prev-T8.walk2)*6):st;if(st!==sp&&st%2===0)EX('step',0.5)}
   else{const k=cl((t-tEnd)/0.3,0,1);sm.lift=1.4*k+Math.sin(k*Math.PI)*0.6;sm.img=k<1?SMS.cheer:(cur&&cur[1]==='S'&&t-cur[0]<3.6?smSay(cur,t):SMS.front);E(tEnd,'hop');E(tEnd+0.3,'stool')}}
  S={smitty:sm,door:0,boxes3d:true};
  // the camera: down at the box, pan to the display (during lines 1-2), hold; follow Smitty back to the counter
  CAM.x=-1.5;CAM.e=5.2;CAM.z=12.4;
  if(t<T8.pan0){CAM.yaw=-0.2;CAM.bob=-70+t*3}
  else if(t<T8.pan1){const k=ease((t-T8.pan0)/(T8.pan1-T8.pan0));CAM.yaw=-0.2+(-1.05+0.2)*k;CAM.bob=(-70+T8.pan0*3)*(1-k)+(-4)*k;CAM.x=-1.5+0.5*k;CAM.z=12.4-0.8*k}
  else if(t<T8.walk2){CAM.yaw=-1.05;CAM.bob=-4;CAM.x=-1.0;CAM.z=11.6+Math.min(1,(t-T8.pan1)/8)*0.4}
  else{const z0=12.0;CAM.x=-1.0;CAM.z=z0;const k=ease(cl((t-T8.walk2)/1.0,0,1));const aim=camAim(sm.x,sm.z)+0.18;CAM.yaw=-1.05*(1-k)+aim*k;CAM.bob=-4;if(t>T8.walk2+SMLEN/SMV+0.4){const k2=cl((t-(T8.walk2+SMLEN/SMV+0.4))/4,0,1);CAM.z=z0+k2*0.8}}
  scene();up(g);
  if(t>=T8.raise&&t<T8.lower+0.5){const k=t<T8.lower?ease(cl((t-T8.raise)/0.6,0,1)):1-ease(cl((t-T8.lower)/0.45,0,1));E(T8.raise,'grab');E(T8.raise+0.35,'tw');fpGuns8(k,t);up(g)}
  if(cur)say8(g,t,cur,null,(t>=T8.raise&&t<T8.walk2&&cur[1]==='Y')?[200,40,480,170]:null);
  cap(g,'8 · The sale',t<T8.pan1?'Looking at the blue box. Smitty hops down and walks to the display while the camera pans (lines 1–2 play during the pans).':t<T8.raise?'At the display: Smitty presents the non-lethal ammo.':t<T8.walk2?'You hold up both revolvers.':'Smitty walks back while he talks (line 5), hops up on his stool, then line 6.')}
 else if(t<T8.twirl){const sq=ease(cl((t-T8.squint-0.15)/0.6,0,1));squint8v2(t,sq);up(g);if(cur)say8(g,t,cur,null,[60,404,330,330]);cap(g,'8 · The sale','Cut to you, eyes narrowing: “Much obliged, old man.”')}
 else if(t<T8.pose){const k=(t-T8.twirl)/(T8.pose-T8.twirl);const a=k*k*0+(t-T8.twirl)*19;E(T8.twirl,'tw');E(T8.twirl+0.45,'tw');E(T8.twirl+0.9,'tw');twirl8(t,a);up(g);if(t>T8.pose-0.12){g.fillStyle=`rgba(255,248,230,${(t-(T8.pose-0.12))/0.12})`;g.fillRect(0,0,960,540)}cap(g,'8 · The sale','He twirls both revolvers…')}
 else{const frz=t>=T8.freeze;E(T8.pose,'snap');E(T8.pose+0.02,'pop');E(T8.freeze,'bang');
  pose8(t-T8.pose,frz?T8.freeze-T8.pose:0,frz?T8.freeze-T8.pose:t-T8.pose);up(g);
  if(t<T8.pose+0.1){g.fillStyle=`rgba(255,248,230,${1-(t-T8.pose)/0.1})`;g.fillRect(0,0,960,540)}
  if(frz){const k=cl((t-T8.freeze)/0.2,0,1);g.fillStyle=`rgba(255,196,110,${0.16*k})`;g.fillRect(0,0,960,540);const vg=g.createRadialGradient(480,250,200,480,270,620);vg.addColorStop(0,'rgba(40,16,6,0)');vg.addColorStop(1,`rgba(40,16,6,${0.55*k})`);g.fillStyle=vg;g.fillRect(0,0,960,540);
   if(t<T8.freeze+0.08){g.fillStyle=`rgba(255,255,255,${0.7*(1-(t-T8.freeze)/0.08)})`;g.fillRect(0,0,960,540)}}
  if(cur&&cur[0]>=T8.pose)say8(g,t,cur,null,[40,300,330,190]);
  cap(g,'8 · The sale',frz?'Freeze frame, Sting A. Then it cuts to Smitty’s counter.':'…snaps into the pose; the poncho flies.')}}

// the spotted close-up (Cecil's squint), then Smitty's save: shared by the door, the cover beats and the reach
/** Being spotted: Cecil's eye close-up, then Smitty's save (shared by the door, the cover beats and the barrel). */
function gsSpotCloseUp(g,S_,t){closeUp(t-0.6);up(g);GSB.prev=S_.lastSpT!=null&&S_.lastSpT<=t?S_.lastSpT:null;GSB.cur=t;E(1.3,'vs','WAIT! I remember now\u2026');E(1.42,'dart');if(t>1.3)bubble(g,640,380,300,60,null,null,['WAIT!','I remember now\u2026'],16);S_.lastSpT=t}
/** Draws Smitty's try at the safe during the attempt phase. */
function gsSmAttempt(g,S_,ph,t){const at=ph==='attempt'?t:99;GSB.prev=S_.lastAt!=null&&S_.lastAt<=at?S_.lastAt:null;GSB.cur=at;const P=smPair(S_);smAttempt(g,at,0,P[0],P[1]);S_.lastAt=at}
/** Moves the soft highlight onto the ammo barrel (k true) or elsewhere. */
function SB_glow(k){GSB.glow=k?[BX,BZ,3]:[-2.6,11,3.2]}
/** The scene's pause menu (Resume, Settings, Skip the scene...). */
function drawGsPause(g){g.fillStyle='rgba(30,18,10,0.6)';g.fillRect(0,0,W,H);rr(g,322,28,316,486,24);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();txt(g,'Paused',480,70,34,'#4a2c14');
 const it=[['Resume','#f2c94c',null,()=>{GS.paused=false}],['Skip the Gunsmith scene','#e08a2b','Replay it any time in the Journal',()=>gsFinish()]];if(typeof FSOK!=='undefined'&&FSOK)it.push([fsLabel(),null,null,fsToggle]);it.push(['How to shoot','#ffe9c2',null,()=>openControls('pause',['six'])],['Settings',null,null,()=>openSettings()],[muted?'Sound: Off':'Sound: On',null,null,()=>{muted=!muted}],['Quit to main menu',null,null,()=>{GS=null;MODE='menu'}]);
 let y=104;for(const [l,f,sub,cb] of it){const h=sub?54:40;button(g,360,y,240,h,l,cb,{size:16,fill:f||'#fff8ec',sub});y+=h+10}}
/* ======================================== version 2 (approved Jan 1, 2027): sneaking, the wave, the shot ======================================== */
/* ---------------------------------------------- the revolver, pixel by pixel ---------------------------------------------- */
/** Its colours: k black, g→G→s→S→T steel from dark to light, b→w→W walnut from dark to light. */
const GUN_PAL={k:'#14110f',g:'#33383f',G:'#59616b',s:'#7f8893',S:'#b4bcc6',T:'#e4e9ee',b:'#4a2a16',w:'#7a4b22',W:'#a06a35'};
/** Two hand-placed views: barrel level to the right, and raised at 45 degrees. The other six are exact quarter turns and mirrors. */
const GUN_ART={
 level:['...gg.........T','..gGGSSSSSSSSST','..GsGsGGGGGGGGG','..GkSkSgggggggg','.bGsGsGGk......','.wWGkskg.......','bwW.ggk.k......','bwWb.k..k......','bwb...kk.......','.bb............'],
 diag:['..........TT.','.........SGG.','........SGg..','.......SGg...','..gg..SGg....','..gGsSGg.....','...GkSsG.....','..bGSkSg.....','.bwWGsG.k....','bwWb.gk.k....','bwb...kk.....','.b...........']};
/** gunSprite(dir): the revolver pointing one of 8 ways: 0 right, 1 up-right, 2 up, 3 up-left, 4 left ... 7 down-right. */
const GUN_SPR=[];
function gunSprite(dir){dir=((dir%8)+8)%8;if(GUN_SPR[dir])return GUN_SPR[dir];
 const art=GUN_ART[dir%2?'diag':'level'],w0=Math.max(...art.map(r=>r.length)),h0=art.length,q=dir>>1,px=[];
 art.forEach((r,y)=>[...r].forEach((c,x)=>{if(GUN_PAL[c])px.push([x,y,GUN_PAL[c]])}));
 // q quarter turns to the left: each pixel moves to an exact new cell, so nothing is ever smeared
 let w=w0,h=h0,P=px;for(let i=0;i<q;i++){P=P.map(([x,y,c])=>[y,w-1-x,c]);[w,h]=[h,w]}
 // pointing left, she'd be upside down after two turns: mirror the right-pointing one instead
 if(dir===4||dir===3){const s=gunSprite(dir===4?0:1),c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');g.translate(s.width,0);g.scale(-1,1);g.drawImage(s,0,0);return GUN_SPR[dir]=c}
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');P.forEach(([x,y,col])=>{g.fillStyle=col;g.fillRect(x,y,1,1)});return GUN_SPR[dir]=c}
/** Where the grip (the hand) and the muzzle are on each view he uses: [grip x, grip y, muzzle x, muzzle y]. */
const GUN_AT={0:[1,7,14,1],1:[2,9,11,0],2:[7,13,1,0],3:[10,9,1,0]};

/* ------------------------------------------------ Cecil, with that gun ------------------------------------------------ */
/** His pictures are 64 wide now (32 before), with him in the middle, so the gun has room to swing. CEC_X = his left edge. */
const CEC_X=16;
/** Starts a 64 x 40 picture with `img` (one of his old 32 or 36-wide pictures) in the middle; returns [canvas, pen]. */
function cecWide(img){const c=document.createElement('canvas');c.width=64;c.height=40;const g=c.getContext('2d');g.imageSmoothingEnabled=false;if(img)g.drawImage(img,CEC_X,0);return[c,(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(CEC_X+x,y,w,h)},g]}
/** Puts the gun in his fist at (hx, hy), pointing dir; notes where the muzzle and the gun's box are (c.gun) for aiming and the glint. */
function cecGun(c,g,hx,hy,dir){const s=gunSprite(dir),A=GUN_AT[dir],x=CEC_X+hx-A[0],y=hy-A[1];g.drawImage(s,x,y);g.fillStyle=CEC2.skin;g.fillRect(CEC_X+hx-1,hy-1,4,3);g.fillStyle=CEC2.skinD;g.fillRect(CEC_X+hx+2,hy-1,1,3);c.gun={x,y,w:s.width,h:s.height,mx:x+A[2],my:y+A[3]}}
/** His right arm from the shoulder to the fist: a thick purple sleeve with a lit top and a dark underside. */
function cecArm(R,hx,hy){const n=12;for(let i=0;i<=n;i++){const k=i/n,x=Math.round(21+(hx-21)*k),y=Math.round(22+(hy+1-22)*k-Math.sin(k*Math.PI)*1.5);R(x,y,4,4,CEC2.coatD);R(x,y,4,3,CEC2.coat);R(x,y,3,1,CEC2.coatL)}}
/**
 * The wave, from behind: 5 poses. up (gun at the ceiling) → tilt → out (arm flung wide) and back; `jab` shakes it up high,
 * and `smear` is the fast middle of the swing, drawn as streaks.
 */
function cecWave(p){const base=cecBack({}),[c,R,g]=cecWide(base);g.clearRect(CEC_X+22,20,4,13);R(21,20,3,9,CEC2.coatD);
 const H={up:[34,16,2],jab:[35,13,2],tilt:[34,15,1],out:[36,16,0],low:[35,18,0]}[p==='smear'?'tilt':p];cecArm(R,H[0],H[1]);
 if(p==='smear')for(let i=0;i<5;i++){g.globalAlpha=0.55-i*0.09;g.fillStyle=i%2?CEC2.gunL:CEC2.gun;g.fillRect(CEC_X+38-i*3,3+i,7-i,2);g.fillRect(CEC_X+42-i*2,8+i,5,1)}g.globalAlpha=1;
 cecGun(c,g,H[0],H[1],H[2]);return c}
/** Facing us, gun held up by his shoulder (the turn, the look and the squint). */
function cecFrontGun(o){const [c,R,g]=cecWide(cecFront(Object.assign({},o,{gun:false})));g.clearRect(CEC_X+22,20,4,13);R(21,20,3,8,CEC2.coatD);cecArm(R,34,17);cecGun(c,g,34,17,2);return c}
/** The half-turn glance: still facing the safe, but his head turns until his good eye shows over his shoulder. */
function cecGlance(){const c=cecWave('up'),g=c.getContext('2d'),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(CEC_X+x,y,w,h)};
 R(10,10,12,8,CEC2.hair);R(9,10,8,8,CEC2.skin);R(9,16,8,2,CEC2.skinS);R(8,13,1,2,CEC2.skin);R(16,10,1,8,CEC2.skinD);R(8,8,14,2,CEC2.hat);R(6,8,3,2,CEC2.hat);
 R(10,11,4,1,'#3a2414');R(10,12,3,2,'#f6f0e4');R(10,12,1,2,'#1a1a1a');R(11,10,1,1,CEC2.scar);R(11,15,1,2,CEC2.scar);R(13,13,2,1,CEC2.scar);R(9,17,4,1,'#7a4a30');return c}
/** Shot in the back of the coat by a rubber-nosed bullet: he arches, arms flung out, hat jumping (he keeps hold of the gun). */
function cecFlinch(k){const src=cecWave('low'),[c,,g]=cecWide(null);for(let y=39;y>=0;y--){const l=Math.round((1-y/40)*(k?4:7)*-1);g.drawImage(src,0,y,64,1,l,y-(y<10?(k?1:3):0),64,1)}c.gun=Object.assign({},src.gun,{x:src.gun.x-3});return c}
const CEC_W={up:cecWave('up'),jab:cecWave('jab'),tilt:cecWave('tilt'),out:cecWave('out'),low:cecWave('low'),smear:cecWave('smear'),glance:cecGlance(),flinch:[cecFlinch(0),cecFlinch(1)],empty:cecWide(cecBack({arm:0,empty:true}))[0]};
/**
 * Disarmed: he turns to face you with an empty, stinging hand. look = 'shock' (eye wide, mouth open, hand still up where
 * the gun was), 'hand' (he looks at it, shaking it: `k` swaps its two positions) or 'mad' (he glares at you, fist clenched).
 * sx = how squashed he is partway through the spin (1 = not at all): whole pixel columns are dropped, so nothing blurs.
 */
function cecDisarmed(look,k,sx=1){const [c,R,g]=cecWide(cecFront({sq:look==='mad',lookL:look==='hand'}));g.clearRect(CEC_X+22,20,4,13);R(21,20,3,8,CEC2.coatD);
 const [hx,hy]=look==='mad'?[28,25]:[29+(k?1:0),12+(k?2:0)];cecArm(R,hx,hy);R(hx,hy-1,4,4,CEC2.skin);R(hx+3,hy-1,1,4,CEC2.skinD);
 if(look!=='mad'){R(hx,hy-3,1,2,CEC2.skin);R(hx+2,hy-4,1,3,CEC2.skin);R(hx+4,hy-2,1,2,CEC2.skin);R(hx-2,hy-4,1,2,'#fff1b0');R(hx+6,hy-4,1,2,'#fff1b0');R(hx+2,hy-7,1,2,'#fff1b0')}   // spread fingers, and the sting
 if(look==='shock'){R(17,11,4,4,'#f6f0e4');R(18,12,2,2,'#1a1a1a');R(17,9,4,1,'#3a2414');R(15,16,4,3,'#5a1f1a');R(15,16,4,1,'#3a1410')}
 if(sx>=1)return c;const [o,,q]=cecWide(null),w=Math.round(64*sx);for(let x=0;x<w;x++)q.drawImage(c,Math.floor(x/sx),0,1,40,Math.round(32-w/2)+x,0,1,40);return o}
/** The spin after the gun's knocked away: [picture, until (s)]. Jolt, a fast turn (over the shoulder, edge-on, round), shock, his hand, then you. */
const DISARM=(()=>{const back=cecWide(cecBack({arm:1,empty:true}))[0];return[[back,0.1],[cecGlanceEmpty(),0.17],[cecDisarmed('shock',0,0.45),0.23],[cecDisarmed('shock',0,0.8),0.28],[cecDisarmed('shock',0),0.95],...[0,1,0,1,0,1].map((k,i)=>[cecDisarmed('hand',k),0.95+(i+1)*0.1]),[cecDisarmed('mad',0),9]]})();
function cecGlanceEmpty(){const a=cecGlance(),[c,R,g]=cecWide(null);g.drawImage(a,0,0);g.clearRect(CEC_X+24,0,24,24);cecArm(R,32,15);R(32,14,4,4,CEC2.skin);return c}
CECB.squint=cecFrontGun({sq:true});CECB.turn=cecFrontGun({lookL:true});CECB.front=cecFrontGun({});
/** The wave's timing: [pose, until (s)]. He winds up, flings the gun out, shakes it, and swings it back: holds and snaps, not a pendulum. */
const WAVE=[['up',0.3],['jab',0.38],['up',0.46],['jab',0.54],['up',0.66],['smear',0.72],['out',0.86],['low',0.96],['out',1.3],['tilt',1.38],['smear',1.43]];
function waveAt(t){const u=((t%1.43)+1.43)%1.43;return CEC_W[WAVE.find(w=>u<w[1])[0]]}
CECB.taunt=[CEC_W.up,CEC_W.jab,CEC_W.tilt,CEC_W.out];
/** Cecil's taunt at time t (every beat uses it). */
function ceTaunt(t){return waveAt(t)}

/** The quick zoom onto his face before the close-up, kept inside the picture (it used to run off the edge and draw him twice). */
function gsSpotZoom(t){if(!(t>=0.3&&t<0.6&&S.ceR))return;const z=1+((t-0.3)/0.3)*5,w=320/z,h=180/z,fx=S.ceR.x+S.ceR.w/2,fy=S.ceR.y+S.ceR.h*0.3,c=document.createElement('canvas');c.width=LW;c.height=LH;c.getContext('2d').drawImage(LR,0,0);L.imageSmoothingEnabled=false;L.drawImage(c,cl(fx-w/2,0,LW-w),cl(fy-h/2,0,LH-h),w,h,0,0,LW,LH)};

/* ------------------------------------------------ Cecil's look cycle ------------------------------------------------ */
/**
 * The sneaking and aiming settings: seconds to sneak each stretch, Cecil's ring, how often he glances.
 * His ring is always 5 s (Shawn, Jan 1). Every stretch takes longer than busy + ring (5.9 s), so you can never just hold all the way.
 */
const GS2={sneak:{door:6.5,cover0:6.5,cover1:6.5,barrel:6.5},busy:0.9,ring:5,look:[1,1.6],grace:0.2,glance:0.4,glanceT:0.75,glanceWarn:0.35,tug:150,tugK:0.45};
/**
 * GuardWatch: a guard who looks round now and then. It knows nothing about this scene, so other stealth scenes can use it.
 *   ph     'busy' (somebody has his full attention), 'ring' (counting down to a look), 'look' (facing you)
 *   t, len seconds into the phase, and how long it lasts (ring: one number = always that long; [a, b] = anywhere between, never the same twice running)
 *   glance null, or {at, t}: partway through some rings he half turns. Move then and his ring is cut short
 * step(dt, moving) returns what just happened: 'ring', 'glance', 'hurry', 'look', 'caught', 'busy' or null.
 */
class GuardWatch{
 constructor(o,rnd=Math.random){this.o=o;this.rnd=rnd;this.round=0;this.last=0;this.go('busy')}
 between([a,b]){return a+(b-a)*this.rnd()}
 go(ph){this.ph=ph;this.t=0;this.glance=null;if(ph==='busy')this.len=this.o.busy;
  if(ph==='look')this.len=this.between(this.o.look);
  if(ph==='ring'){if(Array.isArray(this.o.ring))do this.len=this.between(this.o.ring);while(Math.abs(this.len-this.last)<0.35);else this.len=this.o.ring;this.last=this.len;
   if(this.round++>0&&this.len>2.2&&this.rnd()<this.o.glance)this.glance={at:this.len*(0.3+this.rnd()*0.25),t:-1}}}
 get left(){return this.len-this.t}
 /** Is he half turned now? warn = it's only the start of it (his shoulder twitches): time to let go. */
 get glancing(){const G=this.glance;return !!G&&G.t>=0&&G.t<this.o.glanceT}
 get glanceSees(){return this.glancing&&this.glance.t>=this.o.glanceWarn}
 step(dt,moving){this.t+=dt;const G=this.glance;let ev=null;
  if(this.ph==='ring'&&G){if(G.t<0&&this.t>=G.at){G.t=0;ev='glance'}else if(G.t>=0)G.t+=dt;if(this.glanceSees&&moving&&!G.cut){G.cut=true;this.t=Math.max(this.t,this.len-0.5);ev='hurry'}}
  if(this.ph==='look'&&moving&&this.t>this.o.grace)return 'caught';
  if(this.t>=this.len){const n={busy:'ring',ring:'look',look:'busy'}[this.ph];this.go(n);ev=n}return ev}}

/* ------------------------------------------------ the rules of each beat ------------------------------------------------ */
/** The beats where you sneak, and what comes next. */
const SNEAK_NEXT={door:'crawl0',cover0:'dash0',cover1:'dash1'};
/** Caught: Cecil's close-up and Smitty's save, then you carry on from exactly where you were: getting caught never costs you any progress. */
function gsCaught(S_){S_.spot=1e-6;gsCue('spotted')}
/** One step of sneaking (shared by the door, both hiding spots and the reach). Returns true once you've made it. */
function sneakStep(S_,dt,hold,secs){const W_=S_.watch||(S_.watch=new GuardWatch(GS2));
 if(S_.spot){S_.spot+=dt;S_.exp=Math.max(0,S_.exp-dt*4);if(S_.spot>=3){S_.spot=0;W_.go('busy');S_.smN=(S_.smN||0)+1}return false}
 // you come out on the very frame you press, and duck just as fast
 const was=S_.moving;S_.moving=hold;if(hold){S_.prog=Math.min(1,S_.prog+dt/secs);S_.stepT=(S_.stepT||0)+dt;if(!was||S_.stepT>0.42){S_.stepT=0;gsCue('step',0.28)}}else if(was)gsCue('snap');
 const want=hold?0.72+0.28*S_.prog:0;S_.exp+=(want-S_.exp)*Math.min(1,dt*(hold?16:20));
 const ev=W_.step(dt,hold);if(ev==='look'){gsCue('turn')}else if(ev==='glance')gsCue('dart');else if(ev==='busy')S_.smN=(S_.smN||0)+1;else if(ev==='caught')gsCaught(S_);
 if(W_.ph==='ring'&&Math.ceil(W_.left)!==Math.ceil(W_.left+dt))gsCue('tick');
 return S_.prog>=1&&!S_.spot}
/**
 * Every frame of the scene. The sneaking beats, the close-up, the reach and the aim have their rules here; the other beats are
 * in gsUpdateRest. Paused or in Settings: nothing moves.
 */
function gsUpdate(dt){const S_=GS;if(!S_||S_.paused||SETT)return;const hold=gsHold(),st=S_.st;if(S_.beat!==st){S_.beat=st;S_.prog=0;S_.exp=0;S_.watch=null;S_.spot=0;S_.moving=false}
 const tick=()=>{S_.t+=dt;S_.clock+=dt};
 if(SNEAK_NEXT[st]){tick();if(sneakStep(S_,dt,hold,GS2.sneak[st])){S_.lean=0;gsGo(SNEAK_NEXT[st])}return}
 // reaching the second hiding spot: you bump it, he swings round, his close-up, and Smitty pulls him back (Shawn's call)
 if(st==='close1'){tick();S_.exp=0.8;   // (caught halfway into hiding, so you see him swing round)
  if(S_.t>=3.0){gsGo('cover1');S_.smN=1}return}
 if(st==='barrel'){if(!S_.sub)S_.sub={ph:'reach',t:0};if(S_.sub.ph==='reach'){tick();S_.sub.t+=dt;const done=sneakStep(S_,dt,hold,GS2.sneak.barrel);S_.h=S_.prog;if(done){S_.sub.ph='got';S_.sub.t=0;gsCue('grab')}return}}
 if(st==='shot'){if(!S_.sub)S_.sub={ph:'open',t:0};const sb=S_.sub;if(S_.flinch>0)S_.flinch-=dt;if(sb.ph==='aim'||sb.ph==='pop'){tick();sb.t+=dt;if(sb.ph==='pop'&&sb.t>=0.3){sb.ph='aim';sb.t=0}S_.wave=(S_.wave||0)+(S_.flinch>0?0:dt);
   // the glint: a sparkle and a tiny chime every 1.3 s, sooner right after you pop out
   if(sb.ph==='aim'){S_.gl=(S_.gl==null?1.0:S_.gl)+dt;if(S_.gl>=1.3){S_.gl=0;tone(2400,0.12,'sine',0.05,3100)}}return}}
 gsUpdateRest(dt)};

/* ------------------------------------------------ the shot ------------------------------------------------ */
/** The gun's box and middle on the small canvas this frame (from Cecil's picture), and his body's. */
function shotBoxes(){const R=S.ceR,img=S.cecil&&S.cecil.img;if(!R||!img||!img.gun)return null;const k=R.w/64,q=img.gun;return{k,gun:{x:R.x+q.x*k,y:R.y+q.y*k,w:q.w*k,h:q.h*k},mx:R.x+q.mx*k,my:R.y+q.my*k,cx:R.x+(q.x+q.w/2)*k,cy:R.y+(q.y+q.h/2)*k,body:{x:R.x+(CEC_X+7)*k,y:R.y+3*k,w:18*k,h:36*k}}}
/** Where your aim really is: near the gun it's drawn in gently (stronger the closer you are), so a near miss becomes a hit. */
function tugAim(){const B=GS&&GS.boxes;if(!B||!GS.sub||GS.sub.ph!=='aim')return[mx,my];const gx=B.cx*3,gy=B.cy*3,d=Math.hypot(gx-mx,gy-my),f=Math.max(0,1-d/GS2.tug)*GS2.tugK;return[mx+(gx-mx)*f,my+(gy-my)*f]}
/** Firing in the shot beat: a hit on the gun (a generous one) moves the story on, a hit on Cecil makes him flinch. */
function gsFire(){const S_=GS,sb=S_.sub;if(S_.st!=='shot'||!sb||sb.ph!=='aim'||!S_.boxes)return;const L_=S_.L,R_=S_.R;let gun=keys.KeyA&&L_.mag.length?L_:keys.KeyD&&R_.mag.length?R_:(L_.mag.length>=R_.mag.length?L_:R_);if(!gun.mag.length)return;gun.mag.pop();gsCue('shot');S_.kick=1;
 const B=S_.boxes,last=!L_.mag.length&&!R_.mag.length,[ax,ay]=tugAim(),px=last?B.cx:ax/3,py=last?B.cy:ay/3,pad=TOUCH?16:9,inB=(r,p)=>px>=r.x-p&&px<=r.x+r.w+p&&py>=r.y-p&&py<=r.y+r.h+p;S_.flash=0.1;
 if(last||inB(B.gun,pad)){sb.ph='hit';sb.t=0;gsCue('deout');S_.spark={x:B.cx,y:B.cy,t:0};return}
 if(inB(B.body,2)){S_.flinch=0.7;S_.hitMan=2.2;gsCue('vc','Hrrgh!');gsCue('bump');return}
 S_.holes.push({x:px,y:py,t:0});S_.missT=1.2;gsCue('miss')};
// the crosshair shows the tugged aim, so you can feel it being drawn to the gun
PIPES.drawCrosshair.around('120_gunsmith_intro#tug',12020,function(_c,g){if(MODE!=='gsintro'||!GS||GS.st!=='shot'||!GS.sub||GS.sub.ph!=='aim')return _c(g);const a=mx,b=my;[mx,my]=tugAim();try{return _c(g)}finally{mx=a;my=b}});

/* ------------------------------------------------ the HUD and buttons ------------------------------------------------ */
/** Hearts and guns only: no Dead-eye bar. On touch the guns share the right corner and the left corner is your button, as in the game. */
function hudGuns(g){const S_=GS;try{const v={hp:12,slow:false,touch:TOUCH,deadEyeBars:[0,0]};for(const w of GAME_HUD.widgets)if(w instanceof HealthBar)w.draw(g,v,UI_KIT)}catch(e){}
 if(TOUCH){const G0=G;G={L:S_.L,R:S_.R};try{drawTouchGuns(g)}catch(e){}finally{G=G0}gsActBtn(g)}
 else{panel(g,10,434,252,96);panel(g,698,434,252,96);drawCyl__core(g,58,482,S_.L,'A',!!keys.KeyA,-1);drawCyl__core(g,902,482,S_.R,'D',!!keys.KeyD,1)}};
/** The action button: Sneak while you're hiding (hold it, or anywhere), Pop out when it's time. Same look and corner as the game's. */
const gsActRect=()=>{const l=SAVE.settings&&SAVE.settings.lefty;return TOUCH?{x:l?698:10,y:434,w:252,h:96}:{x:354,y:452,w:252,h:72}};
function gsActBtn(g){const S_=GS,st=S_.st,pop=st==='shot'&&S_.sub&&S_.sub.ph==='await',sneak=SNEAK_NEXT[st]||(st==='barrel'&&(!S_.sub||S_.sub.ph==='reach')),load=st==='barrel'&&S_.sub&&S_.sub.ph==='reload';if(!pop&&!(TOUCH&&(sneak||load)))return;
 const r=gsActRect(),on=sneak&&gsHold(),k=pop?0.5+0.5*Math.sin(S_.clock*7):0,d=on?3:0;if(pop){g.save();g.shadowColor='rgba(242,201,76,'+(0.6+0.4*k)+')';g.shadowBlur=14+12*k;rr(g,r.x-3,r.y-3,r.w+6,r.h+6,24);g.lineWidth=4;g.strokeStyle='#f2c94c';g.stroke();g.restore()}
 rr(g,r.x,r.y+d,r.w,r.h-d,22);g.fillStyle=pop||on||load?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,pop?'Pop out':load?'Reload':st==='barrel'?'Reach':'Sneak',r.x+r.w/2,r.y+r.h/2-9+d,26,'#4a2c14');sans(g,pop?(TOUCH?'Shoot from cover':'Press W or click'):load?'Tap to load both guns':on?'Let go to hide':'Hold to move, let go to hide',r.x+r.w/2,r.y+r.h/2+19+d,13,'#7a5a3a','center',700)}
/** True if a click is on the Pop out button. */
function gsPopHit(){const b=gsActRect();return mx>=b.x-6&&mx<=b.x+b.w+6&&my>=b.y-6&&my<=b.y+b.h+6}
/** Cecil's ring: big, right above his hat, heating up like the Campaign Trail's. */
function cecRing(g,W_){if(W_.ph!=='ring'||!S.ceR)return;const r=27,x=(S.ceR.x+S.ceR.w/2)*3,y=Math.max(r+10,(S.ceR.y+S.ceR.h*0.08)*3-r-20);heatRing(g,W_,x,y,r,W_.left,W_.len,()=>ring(g,x,y,r,W_.left/W_.len,Math.max(1,Math.ceil(W_.left)),false));
 if(W_.glancing){const k=Math.min(1,W_.glance.t/0.12);outlined(g,'?',x+r+16,y-4-8*k,Math.round(20+14*k),'#f2c94c')}}
/** The prompt for a sneaking beat, and its progress bar. */
function sneakPrompt(g,S_,go){const W_=S_.watch,key=TOUCH?'Hold Sneak':'Hold W';GSB.gauge=S_.prog;GSB.gaugeLab=S_.moving?'Moving':S_.prog>0?'Hidden (kept)':'Hidden';
 const bad=S_.spot||W_&&(W_.ph==='look'||W_.glanceSees),t=S_.spot?'He saw you!':W_&&W_.ph==='look'?'He’s looking! Stay still':W_&&W_.glancing?'He’s glancing round… let go!':S_.moving?(W_&&W_.ph==='ring'&&W_.left<0.9?'Let go! He’s about to turn':go):key+' to '+go.toLowerCase();prompt(g,t,bad||(W_&&W_.ph==='ring'&&W_.left<0.9&&S_.moving)?'#ff7a5a':null)}

/* ------------------------------------------------ drawing each beat ------------------------------------------------ */
/** Cecil's picture for the look cycle: waving, glancing over his shoulder, turning, or looking straight at you. */
function cecLook(S_){const W_=S_.watch;if(S_.spot)return S_.spot>0.25?CECB.squint:CECB.turn;if(!W_)return waveAt(S_.clock);if(W_.ph==='look')return W_.t<0.14?CEC_W.glance:W_.t<0.28||W_.left<0.15?CECB.turn:CECB.squint;return W_.glancing?CEC_W.glance:waveAt(S_.clock)}
/** Smitty at the safe: at the dial, or hands up while Cecil shouts. */
const smAtSafe=S_=>!S_.watch||(S_.watch.ph==='busy'&&S_.watch.t<0.8)?SMS.backDial:((S_.clock%2.4)<1.2?SMS.backUp:SMS.backDial);
/** The pixel sparkle at the gun's muzzle: it opens, holds and closes in five steps. */
function gunGlint(S_,B){const t=S_.gl;if(t==null||t>0.3||!B)return;const n=[2,5,7,5,2][Math.min(4,Math.floor(t/0.06))],R=mkR(L),x=Math.round(B.mx),y=Math.round(B.my);R(x-n,y,n*2+1,1,'#fff8d8');R(x,y-n,1,n*2+1,'#fff8d8');R(x-1,y-1,3,3,'#ffffff');if(n>4){R(x-2,y-2,1,1,'#ffe9a0');R(x+2,y-2,1,1,'#ffe9a0');R(x-2,y+2,1,1,'#ffe9a0');R(x+2,y+2,1,1,'#ffe9a0')}}
/** Four gold corners round the gun: this is the target. They breathe, and close in when your aim is near. */
function gunMark(g,S_,B){const p=1+Math.sin(S_.clock*6)*0.5,near=Math.hypot(B.cx*3-mx,B.cy*3-my)<GS2.tug*0.6&&!TOUCH?-4:0,x0=B.gun.x*3-12-p*4-near,y0=B.gun.y*3-12-p*4-near,x1=(B.gun.x+B.gun.w)*3+12+p*4+near,y1=(B.gun.y+B.gun.h)*3+12+p*4+near;
 for(const [col,lw] of [['#2b1d14',8],['#f2c94c',4]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(const [x,y,a,b] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){g.moveTo(x+a*18,y);g.lineTo(x,y);g.lineTo(x,y+b*18)}g.stroke()}}
/** The shot: he waves the gun at Smitty; pop out, aim, fire. Real time, nothing slowed down. */
function drawShot(g){const S_=GS,sb=S_.sub||{ph:'open',t:0},t=sb.t,ph=sb.ph,open=ph!=='open'||t>1.0,hit=ph==='hit';
 const fl=S_.flinch>0?CEC_W.flinch[S_.flinch>0.5?0:1]:null;// once the safe opens he steps back to gloat, clear of the cash register, so the whole swing of the gun can be seen
 const cxm=2.6-2.1*(ph==='open'?ease(cl((t-1.0)/0.6,0,1)):1);S={cecil:{x:cxm,z:21.2,img:hit?DISARM.find(d=>t<d[1])[0]:fl||waveAt(ph==='aim'||ph==='pop'?S_.wave||0:S_.clock)},smitty:{x:4.9,z:22.6,img:open?SMS.cheer:SMS.backDial},door:0,safeOpen:open,hideBox:true,extra:[]};
 const pop=ph==='open'||ph==='await'?0:ph==='pop'?hcBack(t/0.3):1;atCover(2,0);CAM.e=2.4+pop*2.8;CAM.x=COVER[2].x+pop*2.4;CAM.z=COVER[2].z+pop*1.6;CAM.yaw=0.04+pop*0.03;
 if(S_.kick>0)S_.kick=Math.max(0,S_.kick-0.08);let sh=hit&&t<0.5?Math.sin(t*80)*(1-t/0.5)*3:(S_.kick||0)*Math.sin(S_.clock*90)*2;CAM.roll=sh*0.01;
 // the gun knocked out of his hand: it spins through the air in clean eighth-turns, clatters, and lies on the floor
 if(hit&&t>0.06){const k=t-0.06,dn=k>=1.45,q=dn?{x:1.6,y:0.3,z:18.2}:{x:2.8-k*0.8,y:5.2+k*4.6-k*k*5.4,z:21-k*1.95},d=dn?4:Math.floor(k*15)%8,im=gunSprite(d);S.cecil.lift=k<0.22?Math.sin(k/0.22*Math.PI)*0.5+0.35*(k/0.22):t<0.95?0.35:Math.max(0,0.35-(t-0.95)*2);   // a hop as he spins, up on his toes in shock, then he sinks back down
  S.extra.push({x:q.x,z:q.z,draw:()=>{const p=proj(q.x,Math.max(0.05,q.y),q.z);if(!p)return;const s=p.k*5.9/40;L.imageSmoothingEnabled=false;L.drawImage(im,Math.round(p.x-im.width*s/2),Math.round(p.y-im.height*s/2),Math.round(im.width*s),Math.round(im.height*s))}});if(dn&&!S_.clat){S_.clat=true;gsCue('clatter')}}
 scene();const B=S_.boxes=shotBoxes();if(ph==='aim'&&!fl)gunGlint(S_,B);
 if(S_.spark){const q=S_.spark,k=hit?t:1;if(k<0.25){const R=mkR(L);for(let i=0;i<10;i++){const a=i*0.63,r=3+k*80;R(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,i%2?2:3,2,i%3?'#ffe08a':'#fff8d8')}}}
 g.save();g.translate(Math.round(sh*3),0);up(g);g.restore();
 for(const hl of S_.holes){const hx=hl.x*3,hy=hl.y*3;g.fillStyle='#5a3a1c';g.fillRect(hx-6,hy-6,12,12);g.fillStyle='#1a120c';g.fillRect(hx-3,hy-3,6,6)}
 if(S_.flash>0){S_.flash-=1/60;g.fillStyle='rgba(255,241,176,0.35)';g.fillRect(0,0,W,H)}
 hudGuns(g);GSB.prev=S_.lastShT!=null&&S_.lastShT<=t&&S_.lastShPh===ph?S_.lastShT:null;GSB.cur=t;const cx=S.ceR?(S.ceR.x+S.ceR.w/2)*3:480,cy=S.ceR?S.ceR.y*3:200;
 if(ph==='open'){E(0,'dialspin',0.45);E(0.5,'vs','Got it! It’s open!');E(1.0,'safe');E(1.4,'vc','Heh heh!');smSay(g,t,0.5,1.1,['Got it! It’s open!']);if(t>1.4){const [x,y]=freeSpot(150,48,cx,cy);bubble(g,x,y,150,48,cx,cy+10,['Heh heh!'],15)}}
 if(ph==='await'){if(!TOUCH)gsActBtn(g);prompt(g,TOUCH?'He’s busy with the safe. Tap Pop out!':'He’s busy with the safe. Press W to pop out!')}
 if(ph==='aim'){if(S_.missT>0)S_.missT-=1/60;if(S_.hitMan>0)S_.hitMan-=1/60;if(B&&!fl)gunMark(g,S_,B);const left=S_.L.mag.length+S_.R.mag.length;
  prompt(g,S_.hitMan>0?'That only made him mad. Shoot the gun!':S_.missT>0?'Missed! Shoot the gun in his hand':left<=1?'Last bullet: it can’t miss. Fire!':TOUCH?'Tap the gun in his hand!':'Shoot the gun out of his hand!',S_.hitMan>0||S_.missT>0?'#ff7a5a':null)}
 if(hit){if(t<0.1){g.fillStyle='rgba(255,241,176,0.55)';g.fillRect(0,0,960,540)}smSay(g,t,0.8,1.4,['Whoa!'])}S_.lastShT=t;S_.lastShPh=ph};
/** The sneaking beats and the close-up; every other beat is drawn as before. */
function drawGsIntro(g){const S_=GS,st=S_&&S_.st;if(!S_||!(SNEAK_NEXT[st]||st==='close1'||(st==='barrel'&&(!S_.sub||S_.sub.ph==='reach'))))return drawGsRest(g);
 g.save();g.setTransform(K,0,0,K,0,0);g.textAlign='left';gsTiming();const spot=st==='close1'?S_.t:S_.spot,k=st==='door'?-1:st==='cover0'?0:1;
 if(spot>=0.6&&spot<2.9)gsSpotCloseUp(g,S_,spot);
 else{if(!(spot>0))S_.lastSpT=null;
  S={cecil:{x:2.6,z:21.2,img:st==='close1'?(spot<0.15?CEC_W.glance:CECB.squint):cecLook(S_)},smitty:{x:3.8,z:22.6,img:smAtSafe(S_)},door:0,hands:null};
  if(st==='door'){GSB.glow=[-6.3,5,3];CAM.x=0;CAM.z=-1.2;CAM.e=2.4;CAM.yaw=0.05;CAM.roll=0;CAM.bob=S_.moving?Math.sin(S_.clock*11)*0.7:0}
  else if(st==='barrel'){GSB.glow=null;atCover(2,0);CAM.e=2.4;CAM.yaw=0.04;const h=S_.h||0;S.hands=()=>{const B=S.boxR||{x:120,y:60,w:16,h:12},tx=B.x+B.w*0.5,ty=B.y+B.h+10,sk=S_.moving?0:0;if(h>0.005)armReach(Math.round(tx)+sk,Math.round(200+(ty-200)*h),true,false)};if(S.boxR)GSB.lastBox=Object.assign({},S.boxR)}
  else{SB_glow(k);atCover(k,S_.exp);CAM.bob=S_.moving?Math.sin(S_.clock*11)*0.8:0}
  scene();if(st==='barrel'&&S.boxR)GSB.lastBox=Object.assign({},S.boxR);
  if(spot>=0.3)gsSpotZoom(spot);else if(st==='door'){const gap=Math.round(14+S_.exp*236);L.fillStyle='#2b1d14';L.fillRect(0,0,160-gap/2,LH);L.fillRect(160+gap/2,0,LW,LH);L.fillStyle='#7a4b22';L.fillRect(160+gap/2,0,10,LH);L.fillRect(160-gap/2-10,0,10,LH)}
  up(g);hudGuns(g);if(st==='door'&&S_.moving&&S_.exp<0.1)gsCue('creak');
  if(!(spot>=0.3)){if(st!=='close1'){sneakPrompt(g,S_,st==='barrel'?'Reach for the box':st==='door'?'Sneak inside':st==='cover0'?'Creep to the crates':'Creep to the barrel');if(S_.watch&&!S_.spot&&(st!=='door'||S_.exp>0.05||S.ceR&&Math.abs(S.ceR.x+S.ceR.w/2-160)<8))cecRing(g,S_.watch)}else prompt(g,'He heard that!','#ff7a5a')}
  if(st!=='close1'){const W_=S_.watch;gsSmAttempt(g,S_,W_&&W_.ph==='busy'&&!S_.spot?'attempt':'x',W_?W_.t:0);const cc=S_.clock%7;gsCycleTiming(cc,S_.lastCc);if(!S_.spot&&!(W_&&(W_.ph==='look'||W_.glancing)))ceSay(g,cc,[[4.2,CL_LINES[(Math.floor(S_.clock/7)+(k+1)*2)%5]]]);S_.lastCc=cc}}
 drawPauseBtn(g);if(S_.paused)drawGsPause(g);S_.lastDrawT=S_.t;S_.lastSt=st;g.restore()};


// The 'gsintro' screen draws the scene.
SCREEN_DRAW.gsintro=g=>drawGsIntro(g);
// no music during the scene for now (its own track comes later)
PIPES.screenTrack.around('120_gunsmith_intro#8',12008,function(_t){if(MODE==='gsintro')return null;return _t()});
// sprites other screens use (Journal, credits): Smitty, and Cecil at the bosses' 16x20 size with his new face
/** Shares the scene's pictures and entry points with the rest of the game (see the note at the top). */
GS_CAST={resume:()=>{if(GS)GS.paused=false},street:()=>STREET,startTrail:()=>{startGsIntro();if(GS)GS.trail=true},wall:()=>BACK,smitty:()=>SMS.front,smFace:(f,arms)=>{const k=(f||'n')+(arms||'');GS_CAST._f=GS_CAST._f||{};return GS_CAST._f[k]||(GS_CAST._f[k]=smBoss({face:f,arms}))},cecilBig:()=>CECB.front,cecil:()=>{if(!GS_CAST._c)GS_CAST._c=mkS(16,20,R=>{ch(R,{hat:'#1a1a1a',band:'#5e2a72',shirt:'#2a1a2e',coat:'#5e2a72',pants:'#2b2b30',boots:'#111',brow:0,skin:'#d89a6a',gun:false},'stand',2,2);R(6,5,5,4,'#d89a6a');R(6,8,5,1,'#b87a52');R(6,5,2,2,'#141010');R(5,4,1,1,'#141010');R(8,4,3,1,'#141010');R(9,6,1,1,'#1a1a1a');R(9,5,1,1,'#d0302a');R(9,7,1,1,'#d0302a');R(10,6,1,1,'#d0302a');R(8,6,1,1,'#e8a888');R(7,8,3,1,'#8a5a3a')});return GS_CAST._c},start:()=>startGsIntro()};
// the crosshair only shows while you aim
// (Hides the crosshair the rest of the time; the scene is driven by holding W and the prompts.)
PIPES.drawCrosshair.around('120_gunsmith_intro#7',12007,function(_c,g){if(MODE==='gsintro'&&GS&&!GS.paused&&!SETT&&!(GS.st==='shot'&&GS.sub&&GS.sub.ph==='aim'))return;return _c(g)});
/* =====================================================================================================================
 * "A DOZEN 'TIL YOU DROP": THE ENDING (Jan 1, test mode only for now: the Review Hub draft is rendered from here)
 * A real camera turn inside this 3D shop, from Smitty at the counter round to the big mirror by the entrance. The
 * hunter (the 8-direction walk set, sprites/hunter) walks into view, past the mirror (glancing at it by turning only his
 * head), and out of the front door. The mirror shows a true reflection: the room drawn a second time from the
 * camera's mirror-image position (reflected through the wall the mirror hangs on), flipped left-right, and shown only
 * inside the glass. The reflection copies him exactly until he has looked away; then it lingers, its eyes turn
 * golden, and it walks off on its own, late (the Mirror Man, planted).
 * dzeFrame(t, H) draws the frame at t seconds; H(dir, pose, frame) gives his sprite (dir N NE E SE S SW W NW).
 * ==================================================================================================================== */
// The camera stands in the front half of the shop (x −4.5, z 8.5) and turns from Smitty at the counter (yaw 0.50)
// round to the right wall, the mirror on the left of the picture and the entrance on the right (yaw 2.29): a 103° turn.
// He walks in from just behind the camera (out of shot on the left), so he isn't suddenly there.
const DZE={T:10.2,cam:{x:-4.5,z:8.5,e:5.0},yaw0:0.50,yaw1:2.29,
 // his route: [x, z, time he reaches it]. Two points the same = standing still there (the stop at the mirror).
 path:[[0,15,1.9],[7.0,4.6,4.4],[7.0,4.6,5.4],[0,-1.6,7.0],[0,-3.6,7.5]],
 glance:[4.55,5.2],   // while he stands at the mirror, only his head turns to it (start, end)
 doorAt:6.2,          // the front door starts to swing open
 RL:6.0,RG:6.5,RW:7.6,// the reflection: stops copying him (6.0), golden eyes (6.5), walks on, late (7.6)
 fade:8.9};           // fade to black from here (1 s)
const dzeSm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};   // smooth start and stop (0…1 → 0…1)
/** dzeWalker(t): where he is and which way he faces at t: {x, z, a (body angle), h (head angle), dist walked, walking}. */
function dzeWalker(t){const P=DZE.path;if(t<P[0][2])return null;let i=0;while(i<P.length-2&&t>P[i+1][2])i++;
 const A=P[i],B=P[i+1],q=Math.max(0,Math.min(1,(t-A[2])/(B[2]-A[2])));const x=A[0]+(B[0]-A[0])*q,z=A[1]+(B[1]-A[1])*q;
 const len=k=>Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1]);
 // distance walked so far (it picks the step frame)
 let dist=0;for(let k=0;k<i;k++)dist+=len(k);dist+=Math.hypot(x-A[0],z-A[1]);
 // heading of leg k; a standing-still leg (length 0) keeps the heading of the leg before it
 const ang=k=>{while(k>0&&len(k)<1e-6)k--;return Math.atan2(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1])};
 const still=len(i)<1e-6;let a=ang(i);
 // turning onto a new leg: ease from the old heading to the new one over 0.35 s
 if(i>0&&!still&&t-A[2]<0.35){const a0=ang(i-1);let d=a-a0;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;a=a0+d*dzeSm((t-A[2])/0.35)}
 // the glance at the mirror while he stands there: only his head turns, then turns back
 let h=a;const G=DZE.glance;if(t>G[0]&&t<G[1]){const am=Math.atan2(MIRROR.x-x,(MIRROR.z0+MIRROR.z1)/2-z);let d=am-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;h=a+Math.max(-1.75,Math.min(1.75,d*1.6))*Math.min(1,Math.min(t-G[0],G[1]-t)/0.15)}   // turned a little past the mirror (×1.6) so it reads as a clear profile from behind, not a barely-changed back of the head
 return{x,z,a,h,dist,walking:!still&&t<P[P.length-1][2]}}
/** dzeDir: which of the 8 sprite directions an angle is, seen from a camera turned yaw (0 = walking away from it). */
function dzeDir(ang,yaw){let r=ang-yaw;while(r>Math.PI)r-=2*Math.PI;while(r<-Math.PI)r+=2*Math.PI;return['N','NE','E','SE','S','SW','W','NW'][((Math.round(r/(Math.PI/4))%8)+8)%8]}
/**
 * dzeSprite: his picture for one camera: the body from its direction, and if his head faces another way (the glance),
 * the head (rows 0–24) taken from that direction's frame and laid over the body's. gold = golden eyes (the reflection).
 */
function dzeSprite(H,w,yaw,gold){const bd=dzeDir(w.a,yaw),hd=dzeDir(w.h,yaw),fr=w.walking?'walk'+(1+Math.floor(w.dist/1.1)%6):'stand';
 const body=H(bd,fr);if(!body)return null;const c=document.createElement('canvas');c.width=48;c.height=70;const g=c.getContext('2d');g.drawImage(body,0,0);
 if(hd!==bd){const hi=H(hd,fr);if(hi){g.clearRect(0,0,48,21);g.drawImage(hi,0,0,48,25,0,0,48,25)}}
 if(gold){const d=g.getImageData(0,0,48,70);for(let i=0;i<d.data.length;i+=4)if(d.data[i]===246&&d.data[i+1]===240&&d.data[i+2]===224){d.data[i]=255;d.data[i+1]=206;d.data[i+2]=40}g.putImageData(d,0,0)}
 return c}
/* ---------- solid 3D props for the ending ----------
   The shop's usual props are flat pictures that always face the camera (billboards). That's fine while the camera
   only sways, but in the ending it turns over 100°, and flat pictures would seem to swing round with it. So here
   the counter, safe, workbench, display case, crates and the door are real boxes with pictures on their faces.
   Round things (the barrel, the hanging lamp) and people stay billboards: from any side they look the same. */
/** dzeRnd: a fixed "random" number 0…1 for a pixel (same every frame, so wood grain doesn't flicker). */
const dzeRnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
/** DZT: the ending's face pictures, made once and kept. */
const DZT={};
/** dzeWood(w, h): a w × h ft picture of dark shop planks (upright boards, seams, grain) at 16 pixels a foot. */
function dzeWood(w,h,base){const k='w'+w+'x'+h+(base||'');return DZT[k]||(DZT[k]=mk(Math.round(w*PXF),Math.round(h*PXF),R=>{const W=Math.round(w*PXF),H=Math.round(h*PXF),b=base||'#7a4b22';R(0,0,W,H,b);
 for(let x=0;x<W;x++)for(let y=0;y<H;y++){const r=dzeRnd(x,y);if(r<0.06)R(x,y,1,1,'#6a4020');else if(r>0.96)R(x,y,1,1,'#8a5a2b')}
 for(let x=0;x<W;x+=10){R(x,0,1,H,'#4a2e1a');R(x+1,0,1,H,'#8a5a2b')}R(0,0,W,1,'#9a6a3a');R(0,H-1,W,1,'#4a2e1a')}))}
/** dzeCrate(w, h, word): a crate side: pale boards, a dark frame, a diagonal brace, brass nails and a stencilled word. */
function dzeCrate(w,h,word){const k='c'+w+'x'+h+(word||'');return DZT[k]||(DZT[k]=mk(Math.round(w*PXF),Math.round(h*PXF),R=>{const W=Math.round(w*PXF),H=Math.round(h*PXF);R(0,0,W,H,'#b88a4e');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=dzeRnd(x+w,y+h);if(r<0.05)R(x,y,1,1,'#a87a40');else if(r>0.97)R(x,y,1,1,'#c89a5c')}
 for(let y=7;y<H;y+=7)R(0,y,W,1,'#9a6c38');                                              // the boards
 for(let t=0;t<Math.max(W,H);t++){const x=Math.round(3+t*(W-6)/H),y=H-3-t;if(y<3)break;R(x-2,y,5,1,'#c89a5c');R(x+3,y,1,1,'#7a4f24')}   // the diagonal brace
 R(0,0,W,3,'#8a5a2b');R(0,H-3,W,3,'#8a5a2b');R(0,0,3,H,'#8a5a2b');R(W-3,0,3,H,'#8a5a2b');R(0,0,W,1,'#d0a466');   // the frame
 [[1,1],[W-2,1],[1,H-2],[W-2,H-2]].forEach(([x,y])=>R(x,y,1,1,C.brass));
 if(word&&W>=28)txt3(R,word,Math.round(W/2-w3(word)/2),Math.round(H/2-2),'#6a3a1a')}))}
/** dzeFlat(col): a 1-pixel picture of one colour (for plain box sides). */
function dzeFlat(col){const k='f'+col;return DZT[k]||(DZT[k]=mk(1,1,R=>R(0,0,1,1,col)))}
/** dzeCrop(img, x, y, w, h): part of a picture, as its own picture. */
function dzeCrop(img,x,y,w,h){const k='k'+x+','+y+','+w+','+h+img.width;return DZT[k]||(DZT[k]=mk(w,h,(R,g)=>g.drawImage(img,x,y,w,h,0,0,w,h)))}
/**
 * tface: paints picture tex onto an upright rectangle in the room, from floor corner A (ax, az) to B (bx, bz), y0…y1
 * feet high. It goes in thin upright strips, one per picture column: an upright edge in the room stays upright on the
 * screen, so each strip is placed exactly in perspective (the picture narrows properly as the face turns away).
 * shade 0…1 darkens the face (box sides are a bit darker than their fronts, as if lit from the windows).
 */
function tface(tex,ax,az,bx,bz,y0,y1,shade){const n=tex.width;L.save();L.imageSmoothingEnabled=false;
 for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,xA=ax+(bx-ax)*u0,zA=az+(bz-az)*u0,xB=ax+(bx-ax)*u1,zB=az+(bz-az)*u1;
  const t0=proj(xA,y1,zA),b0=proj(xA,y0,zA),t1=proj(xB,y1,zB),b1=proj(xB,y0,zB);if(!t0||!b0||!t1||!b1)continue;
  const xa=Math.round(Math.min(t0.x,t1.x)),xb=Math.round(Math.max(t0.x,t1.x));if(xb<=xa)continue;   // narrower than a pixel: the next strip covers it
  const yt=Math.round((t0.y+t1.y)/2),yb=Math.round((b0.y+b1.y)/2);if(yb>yt)L.drawImage(tex,i,0,1,tex.height,xa,yt,xb-xa,yb-yt)}
 L.restore();if(shade)polyFill([proj(ax,y0,az),proj(bx,y0,bz),proj(bx,y1,bz),proj(ax,y1,az)],'rgba(20,10,4,'+shade+')')}
/**
 * tbox: a solid box in the room, x0…x1 × y0…y1 × z0…z1 feet. Only the faces turned towards the camera are drawn (a box
 * can't show more than three), so no face hides another wrongly. o.zn / zp / xn / xp = the picture for the face looking
 * towards −z / +z / −x / +x (default: planks), o.top = the lid's colour, o.front = which face is lit (others shaded).
 */
function tbox(o){const W=(w,h)=>o.side?o.side:dzeWood(w,h,o.wood),sh=f=>f===o.front?0:0.28,dx=o.x1-o.x0,dz=o.z1-o.z0,dy=o.y1-o.y0;
 if(CAM.z<o.z0)tface(o.zn||W(dx,dy),o.x0,o.z0,o.x1,o.z0,o.y0,o.y1,sh('zn'));
 if(CAM.z>o.z1)tface(o.zp||W(dx,dy),o.x1,o.z1,o.x0,o.z1,o.y0,o.y1,sh('zp'));
 if(CAM.x<o.x0)tface(o.xn||W(dz,dy),o.x0,o.z1,o.x0,o.z0,o.y0,o.y1,sh('xn'));
 if(CAM.x>o.x1)tface(o.xp||W(dz,dy),o.x1,o.z0,o.x1,o.z1,o.y0,o.y1,sh('xp'));
 if(CAM.e>o.y1)polyFill([proj(o.x0,o.y1,o.z0),proj(o.x1,o.y1,o.z0),proj(o.x1,o.y1,o.z1),proj(o.x0,o.y1,o.z1)],o.top||'#8a5a2b')}
/** dzeBoxes: the ending's solid props (room coordinates in feet; the right wall is x = 10, the entrance wall z = −2). */
function dzeBoxes(){const cr=(x0,z0,s,y0,word,top)=>({x0,x1:x0+s,z0,z1:z0+s,y0,y1:y0+s,zn:dzeCrate(s,s,word),xn:dzeCrate(s,s),xp:dzeCrate(s,s),zp:dzeCrate(s,s),side:dzeCrate(s,s),top:top||'#c49454',front:'zn'});
 return[
  // the counter: its picture (glass, revolvers, panels) on the front, planks on the ends, a wooden top
  {x0:-2,x1:7,z0:19.6,z1:22,y0:0,y1:3.7,zn:SPR.counter,top:'#8a5a2b',front:'zn'},
  // the cash register on the counter: a brass base with its keys, and the little price window on top
  {x0:4.6,x1:6.3,z0:20.0,z1:21.1,y0:3.7,y1:4.45,zn:dzeCrop(SPR.register,2,9,24,13),side:dzeFlat(C.brassD),top:C.brass,front:'zn'},
  {x0:5.0,x1:5.9,z0:20.3,z1:20.8,y0:4.45,y1:5.0,zn:dzeCrop(SPR.register,6,1,16,8),side:dzeFlat(C.brassD),top:'#f6d870',front:'zn'},
  // the safe against the back wall
  {x0:2.8,x1:5.8,z0:22.2,z1:23.95,y0:0,y1:3.6,zn:SPR.safe,side:dzeFlat('#1e3a2c'),top:'#2a4a3a',front:'zn'},
  // the workbench by the right wall: a thick top on four legs, a vise on it
  {x0:7.8,x1:9.95,z0:16.4,z1:20.8,y0:2.4,y1:2.85,top:'#8a5a2b',front:'xn'},
  ...[[7.9,16.5],[9.6,16.5],[7.9,20.4],[9.6,20.4]].map(([x,z])=>({x0:x,x1:x+0.3,z0:z,z1:z+0.3,y0:0,y1:2.4,wood:'#6e4420',front:'xn'})),
  {x0:8.3,x1:8.9,z0:17.0,z1:17.7,y0:2.85,y1:3.4,side:dzeFlat(C.iron),top:'#8a9098',front:'xn'},
  // the glass-topped gun case along the right wall (its picture faces into the room), clear of the mirror
  {x0:8.4,x1:10,z0:9.3,z1:15.5,y0:0,y1:3.5,xn:SPR.case,top:'#9fc8d8',front:'xn'},
  // crates: a stack in the middle of the floor (clear of his walk), another by the left wall near the counter
  cr(3.8,13.0,2.4,0,'COLT'),cr(4.1,13.3,1.8,2.4),
  cr(-7.5,14.5,2.4,0,'AMMO'),cr(-4.9,15.0,1.6,0),cr(-7.2,14.8,1.9,2.4,'RIFLES')]}
/**
 * dzeCut2(t, sq): "A Dozen 'Til You Drop" cut 2: the hunter's squint close-up (the sale's own angry-triangle squint,
 * squint8v2) with the inside of the shop behind him, seen from the front door (he stands just inside it, looking
 * out at the street; Smitty is at the window, out of shot). The shop is dimmed a touch so his face stands out.
 */
function dzeCut2(t,sq){squint8v2(t,sq,()=>{Object.assign(CAM,{x:0.4,z:-1.2,e:5.4,yaw:0.05,roll:0,bob:0});
 S={ending:true,extra:dzeBoxes().map(b=>({x:Math.max(b.x0,Math.min(b.x1,CAM.x)),z:Math.max(b.z0,Math.min(b.z1,CAM.z)),draw:()=>tbox(b)})).concat([{x:8.9,z:8.1,img:SPR.barrel,h:3.0},{x:-2.8,z:17.6,img:SPR.barrel,h:3.0}]),door:0};
 scene();L.fillStyle='rgba(30,16,8,0.28)';L.fillRect(0,0,LW,LH)})}
/** dzeFrame(t, H): draws the ending at t seconds onto the small canvas. */
function dzeFrame(t,H){const yaw=DZE.yaw0+(DZE.yaw1-DZE.yaw0)*dzeSm((t-0.6)/2.2);
 const real=dzeWalker(t);
 // the reflection's own timeline: exactly his until the last moment (RL: his back to the mirror, heading out, still
 // in the glass); then it stops and turns its head to look out of the mirror, golden-eyed from RG; at RW it walks on,
 // late, and out of the glass
 const RL=DZE.RL,lag=DZE.RW-DZE.RL,tr=t<RL?t:t<DZE.RW?RL:t-lag,refl=dzeWalker(tr);if(refl&&t>=RL&&t<DZE.RW){refl.walking=false;refl.h=Math.atan2(MIRROR.x-refl.x,(MIRROR.z0+MIRROR.z1)/2-refl.z)}
 // the front door: 4.25 ft wide in the entrance (x −2.125 … 2.125, 7 ft high), hinged at x −2.125 (the knob is on the
 // other side), swinging OUT onto the street as he reaches it, so it never blocks the camera's view or his way out;
 // being outside, it's only ever seen through the doorway
 const D={x0:-2.125,x1:2.125,z:-2,h:7},open=t<DZE.doorAt?0:dzeSm((t-DZE.doorAt)/0.6),an=open*1.35;
 const lx=D.x0+4.25*Math.cos(an),lz=D.z-4.25*Math.sin(an);   // the door's free edge, as it swings out
 const leafTex=dzeCrop(FRONT,126,32,68,112);
 const quad=(y0,y1)=>[proj(D.x0,y0,D.z),proj(D.x1,y0,D.z),proj(D.x1,y1,D.z),proj(D.x0,y1,D.z)];
 const clipDoorway=()=>{const q=quad(0,D.h);if(q.some(p=>!p))return false;L.beginPath();q.forEach((p,i)=>i?L.lineTo(p.x,p.y):L.moveTo(p.x,p.y));L.closePath();L.clip();return true};
 const doorway=()=>{if(open<=0)return;polyFill(quad(0,D.h),'#fff1c8');polyFill(quad(0,1.3),'#e8c070');   // daylight in the doorway, the sunny street at the bottom
  L.save();if(clipDoorway())tface(leafTex,D.x0,D.z,lx,lz,0,D.h,0.2);L.restore();                         // the door itself, swung out, seen through the doorway
  L.save();L.globalAlpha=0.22*open;polyFill([proj(D.x0,0,-1.95),proj(D.x1,0,-1.95),proj(D.x1+1.2,0,2.4),proj(D.x0+0.4,0,2.4)],'#fff1c8');L.restore()};   // light spilling in across the floor
 const smitty={x:2.4,z:21.0,img:SMS.front,h:5.2,lift:1.0};
 const person=(w,yw,gold)=>{if(!w)return null;const img=dzeSprite(H,w,yw,gold);if(!img)return null;const e={x:w.x,z:w.z,img,h:6.0};
  if(w.z<-1.9){e.alpha=Math.max(0,1-(-1.9-w.z)/1.4);e.clip=clipDoorway}   // stepping out: seen only through the doorway, fading into the daylight
  return e};
 const near=(v,a,b)=>Math.max(a,Math.min(b,v));   // a box is sorted by its point nearest the camera, not its middle
 const props=()=>[...dzeBoxes().map(b=>({x:near(CAM.x,b.x0,b.x1),z:near(CAM.z,b.z0,b.z1),draw:()=>tbox(b)})),
  {x:8.9,z:8.1,img:SPR.barrel,h:3.0},{x:-2.8,z:17.6,img:SPR.barrel,h:3.0},smitty,
  {x:2,z:18.6,draw:()=>{const p=proj(2,8.8,18.6);if(p){const w=Math.max(3,0.9*p.k),h=w*26/14;L.drawImage(SPR.lamp,Math.round(p.x-w/2),Math.round(p.y),Math.round(w),Math.round(h))}}}];   // the hanging lamp
 // 1) the reflection: the camera moved to its mirror image behind the right wall (x → 20 − x) and turned the mirror
 //    way; that picture, flipped left to right, is exactly what the mirror shows from the real camera
 const cam={x:DZE.cam.x,z:DZE.cam.z,e:DZE.cam.e,yaw};
 Object.assign(CAM,{x:20-cam.x,z:cam.z,e:cam.e,yaw:-cam.yaw,roll:0,bob:0});
 S={ending:true,extra:[...props(),person(refl,-cam.yaw,t>=DZE.RG)].filter(Boolean),afterRoom:doorway,door:0};scene();
 const rc=dzeFrame.rc||(dzeFrame.rc=document.createElement('canvas'));rc.width=LW;rc.height=LH;const rg=rc.getContext('2d');rg.clearRect(0,0,LW,LH);rg.save();rg.translate(LW,0);rg.scale(-1,1);rg.drawImage(LR,0,0);rg.restore();
 // 2) the real view; the reflection goes into the glass straight after the walls, so anything in front of the mirror covers it
 Object.assign(CAM,{x:cam.x,z:cam.z,e:cam.e,yaw:cam.yaw,roll:0,bob:0});
 const glass=()=>{doorway();const M=MIRROR,q=[proj(M.x,M.y0,M.z0),proj(M.x,M.y1,M.z0),proj(M.x,M.y1,M.z1),proj(M.x,M.y0,M.z1)];if(q.some(p=>!p))return;
  L.save();L.beginPath();q.forEach((p,i)=>i?L.lineTo(p.x,p.y):L.moveTo(p.x,p.y));L.closePath();L.clip();L.drawImage(rc,0,0);
  L.fillStyle='rgba(200,222,235,0.12)';L.fillRect(0,0,LW,LH);L.restore()};   // a faint silver tint over it, so it reads as glass
 S={ending:true,extra:[...props(),person(real,cam.yaw,false)].filter(Boolean),afterRoom:glass,door:0};scene();
 if(t>DZE.fade){L.fillStyle='rgba(0,0,0,'+Math.min(1,(t-DZE.fade)/1.0)+')';L.fillRect(0,0,LW,LH)}}
if(window.__TESTMODE)Object.assign(window.__DGX,{startGsIntro,gsState:()=>GS,gsGo:st=>{gsGo(st)},gsFinish,
 /* gsArt: the scene's pictures, so the Review Hub's cutscene drafts can borrow the real shop art */
 dzeFrame,dzeCut2,DZE,gsLR:()=>LR,gsArt:()=>({street:STREET,wall:BACK,right:RIGHT,left:LEFT,floor:FLOOR7,smFace:GS_CAST.smFace,smBoss,spr:SPR,
  /* the straight-on counter shot (stage 7) with nobody in it: back wall, floor, the back door shut, the safe; the
     counter and register go in front of whoever stands behind them, so they come separately in spr */
  counterBg:()=>{if(!TB_IMG)TB_IMG=BACK;L.clearRect(0,0,LW,LH);L.drawImage(TB_IMG,0,0);L.drawImage(FLOOR7,0,144);door7(0);L.drawImage(SPR.safe,238,92);const c=document.createElement('canvas');c.width=LW;c.height=LH;c.getContext('2d').drawImage(LR,0,0);return c}})});

if(window.__TESTMODE)window.__GS2={start:b=>{startGsIntro();if(b){GS.clock=2;gsGo(b);if(b==='shot')for(const q of[GS.L,GS.R])q.mag=Array(6).fill('silver')}},get GS(){return GS},GuardWatch,gunSprite,CEC_W,CECB,DISARM,waveAt,tugAim,GS2,reload:()=>gsReload(),pop:()=>{GS.sub.ph='pop';GS.sub.t=0},next:()=>gsAdvance(),fire:()=>gsFire()};
})();

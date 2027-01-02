/* ======================================================================================================================
   PILE: HOW-TO CARDS (Jan 1, 2027) — one instruction card per weapon, up to 6 little animations each.
   A "pile" is a system that can be copied into another game as it is. Nothing in here knows about Too Many Outlaws
   directly: everything it needs from the game comes in through ONE small adapter object (see HowToCards below).

   The parts ("cards" in the pile):
     HC_PAL, HC_ART   the colours and the hand-placed pixel art (every sprite is a grid of letters: one letter = 1 pixel)
     HcStage          a tiny 120 × 56 pixel stage one animation is drawn on, then shown exactly 2× bigger, so every pixel
                      is the same size and nothing is ever blurred. Words and key names go on top at full size.
     HC_PANELS        the animations. Each is a function (s, t, o): s = the stage, t = seconds into its loop, o = options
     HC_CARDS         which panels each weapon shows, with its words for keyboard + mouse (pc) and touch (mb)
     HowToCards       the whole screen: picks panels for the weapons you carry, draws tabs, panels and the sign, takes input
   C#/Unity: HC_CARDS = ScriptableObjects, HC_PANELS = small Timeline/animation clips, HowToCards = one MonoBehaviour.
   ====================================================================================================================== */

/** The colours, by letter. Steel runs g→G→s→S (dark to light), wood b→w→W→L, brass y→Y, red r→R, sleeve m→n→N, glove o→h→H, skin q→p→P. */
const HC_PAL={k:'#1a1714',d:'#2b2622',g:'#3a3f46',G:'#555c66',s:'#7a828c',S:'#a9b2bb',T:'#d5dbe0',b:'#4e2f18',w:'#6e4420',W:'#8a5a2b',L:'#a8733c',
 y:'#b8862a',Y:'#e8c04a',Z:'#fff1b0',r:'#a02c20',R:'#d8483a',m:'#182338',n:'#24344f',N:'#35507a',o:'#38241a',h:'#553826',H:'#74503a',
 q:'#a86a48',p:'#e0a078',P:'#f4c8a0',x:'#fff8ec',c:'#cfc2a8',e:'#7f9f4a',E:'#56702f',f:'#9a9488',u:'#6a4c30',F:'#c9c3b6'};
/** The sprites. '.' = see-through. All guns point RIGHT. */
const HC_ART={
 // six-shooter: barrel with a front sight, round cylinder with its chambers, hammer, trigger guard, curved wooden grip
 rev:['....................S.','...g..gGGg............','..gG.GsSSsGSSSSSSSSSSS','.gGGGsgkkgsGGGGGGGGGGG','.gGGGSGGGGSggggggggggg','..wGGsgkkgsGGGGGgg....','.wWLGgGssGgg..........','.wWLWgggggk...........','wWLWb.k..k............','wWLb...kk.............','wWWb..................','.bb...................'],
 // double-barrel shotgun, in two parts so the barrels can drop open: the stock and action…
 sgStock:['.............gG..','............GsSGG','wwWWww......GSSsG','WLLLLLWWWWwwGsssG','WLLLLLLLLLLWwGGsG','WWLLLLLLLLWWwgGGg','WWWWWWWWwwwbgggg.','wWWWwwwb....k..k.','bwwb.........kk..'],
 // …and the two barrels with the wooden fore-end
 sgBarrel:['....................Y','SSSSSSSSSSSSSSSSSSSSS','GGGGGGGGGGGGGGGGGGGGG','ssssssssssssssssssssS','gggggggggggggggggggg.','wLLLLLLLLw...........','.wWWWWWWw............'],
 shell:['yRRRR','YRRRr','yrrrr'],                                                    // a shotgun shell
 // bolt-action rifle (the bolt handle is its own little sprite so it can work back and forth)
 rifle:['......................................S.','..............GGGGGGG.................G.','wwWWww.......GsSSSSSSGSSSSSSSSSSSSSSSSSS','WLLLLLWWWWwwwGGGGGGGGGGGGGGGGGGGGGGGGGGG','WLLLLLLLLLLLLWWWWWWWWLLLLLLLLLLLW.......','WWLLLLLLLWWwwbggggbwWWWWWWWWWWWw........','WWWWWWwwwb...k..k.......................','wWWWwb........kk........................','bwwb....................................'],
 bolt:['.T','TS','S.'],
 round:['yYYs','yyYS'],                                                            // a rifle round
 // the Gatling gun: six barrels (three rows show; their shading cycles as they turn), a brass housing, a crank, a tripod
 gatBody:['....yYYYYy..','...yYZZZYYy.','gg.yYZYYYYy.','gGGyYYYYYYyG','gsGyYYYYYyyG','gg.yyYYyyyy.','....yyyyyy..','.....wWWw...','......gg....','.....gGGg...'],
 tripod:['.....GG.....','....gGGg....','....gGGg....','...gG.GGg...','...gG..Gg...','..gG.GG.Gg..','..gG.gG.Gg..','.gG..gG..Gg.','.gG..gG..Gg.','gG...gG...Gg','gG...gG...Gg','ggg.ggg..ggg'],
 crank:['gg.','.G.','.Gw'],
 // a throwing dagger, and a smoke bomb with its fuse
 dagger:['........sST..','hHhkGSSSSSSST','ohokGssssssS.','........gs...'],
 bomb:['....yY..','...y....','..ggg...','.gGsGg..','gGsSGGg.','gGsGGgg.','gGGGggg.','.gggg...'],
 // your gloved fist at the end of a blue sleeve (holds every weapon), and an open hand
 fist:['nNNNnoHHh.','nNNNnhHHHh','mnNNnhHHHh','mnnnnhHhHo','mmnnmohhho','.mmm..ooo.'],
 // the pointing finger for touch
 finger:['..qP......','..qP......','..qP......','..qPq.....','..qPPqq...','q.qPPPPq..','qPqPPPPPq.','.qPPPPPPq.','.qPPPPPPq.','..qPPPPP..','..nNNNNn..','..nNNNNn..'],
 // the computer mouse (its buttons are lit separately)
 mouse:['....uu.....','...uuuuu...','..uxxuxxu..','.uxxxuxxxu.','.uxxxuxxxu.','.uxxxuxxxu.','.uuuuuuuuu.','.uxxxxxxxu.','.uxxxxxxxu.','.ucxxxxxcu.','..uccccu...','...uuuu....'],
 heart:['.RR.RR.','RZRRRRR','RRRRRRR','.RRRRR.','..RRR..','...R...'],heartX:['.ww.ww.','wbwwbbw','wbbbbbw','.wbbbw.','..wbw..','...w...'],
 flash:['....Z.....','.Y..Z..Y..','..YZxZY...','ZZZxxxxxZY','..YZxZY...','.Y..Z..Y..','....Z.....'],
 berserk:['.RRRRRRR.','RRRRRRRRR','RRkRRRkRR','RRxkRkxRR','RRRRRRRRR','RRRkkkRRR','rRkxxxkRr','.rrrrrrr.','..rrrrr..']};
/** HC_SPR: every sprite drawn once onto its own small canvas. hcSpr(name) gives it back. */
const HC_SPR={};
function hcSpr(n){if(HC_SPR[n])return HC_SPR[n];const a=HC_ART[n],w=Math.max(...a.map(r=>r.length)),c=document.createElement('canvas');c.width=w;c.height=a.length;const g=c.getContext('2d');
 a.forEach((r,y)=>[...r].forEach((ch,x)=>{if(HC_PAL[ch]){g.fillStyle=HC_PAL[ch];g.fillRect(x,y,1,1)}}));return HC_SPR[n]=c}
/** hcTint(canvas, colour): the sprite's shape in one flat colour (the white flash when somebody is hit). Kept so it's made once. */
function hcTint(c,col){const k='__t'+col;if(c[k])return c[k];const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const g=o.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);return c[k]=o}
/** Easing curves (0…1 in, 0…1 out): smooth both ends · fast then slow · slow then fast · overshoots a little then settles. */
const hcSm=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)},hcOut=f=>{f=Math.max(0,Math.min(1,f));return 1-(1-f)*(1-f)*(1-f)},hcIn=f=>{f=Math.max(0,Math.min(1,f));return f*f},hcBack=f=>{f=Math.max(0,Math.min(1,f));const c=1.7;return 1+(c+1)*Math.pow(f-1,3)+c*Math.pow(f-1,2)};

/** HcStage: the 120 × 56 stage one animation is drawn on. `words` collects text to write on top at full size. */
class HcStage{
 /** art = the adapter's sprites: {outlaw(tier, pose) → 12 × 18 canvas, hostage() → 12 × 18 canvas} */
 constructor(art){this.art=art;this.c=document.createElement('canvas');this.c.width=120;this.c.height=56;this.g=this.c.getContext('2d');this.g.imageSmoothingEnabled=false;this.words=[];this.overs=[];this.sx=0;this.sy=0}
 /** px: a filled rectangle of whole pixels. */
 px(x,y,w,h,col){this.g.fillStyle=col;this.g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 /** spr: a sprite by name (or a canvas) at whole pixels. flip = mirrored; tint = drawn in one flat colour. */
 spr(n,x,y,o={}){let c=typeof n==='string'?hcSpr(n):n;if(o.tint)c=hcTint(c,o.tint);const g=this.g;x=Math.round(x);y=Math.round(y);if(o.flip){g.save();g.translate(x+c.width,y);g.scale(-1,1);g.drawImage(c,0,0);g.restore()}else g.drawImage(c,x,y)}
 /** lean: a sprite with every row (or column) shifted a little more than the last: a pixel-perfect tilt, no blur. */
 leanRows(c,x,y,k){for(let r=0;r<c.height;r++)this.g.drawImage(c,0,r,c.width,1,Math.round(x+(c.height-1-r)*k),Math.round(y+r),c.width,1)}
 leanCols(c,x,y,k){for(let q=0;q<c.width;q++)this.g.drawImage(c,q,0,1,c.height,Math.round(x+q),Math.round(y+q*k),1,c.height)}
 /** line: a one-pixel line (thick = 2 for two), stepped like hand-drawn pixels. */
 line(x0,y0,x1,y1,col,thick=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)this.px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,thick,thick,col)}
 /** ring: a one-pixel circle, dashed if dash > 0; from/to (0…1) draw only part of it (the red countdown ring). */
 ring(cx,cy,r,col,o={}){const n=Math.ceil(r*6.3);for(let i=0;i<n;i++){const f=i/n;if(f<(o.from||0)||f>(o.to==null?1:o.to))continue;if(o.dash&&Math.floor(i/o.dash)%2)continue;const a=f*Math.PI*2-Math.PI/2;this.px(cx+Math.cos(a)*r,cy+Math.sin(a)*r,1,1,col)}}
 /** word: text at full size. x, y in stage pixels; size in screen pixels; big = the Western font. */
 word(t,x,y,size,col,o={}){this.words.push({t,x:x*2,y:y*2,size,col,big:o.big,al:o.al||'center',pop:o.pop||1})}
 /** over: something the game itself draws on top at full size (High Noon's real rings): fn(g), in screen pixels, where 1 stage pixel = 2. */
 over(fn){this.overs.push(fn)}
 /** shake: nudges the whole picture (a gun's kick). */
 shake(dx,dy){this.sx=Math.round(dx);this.sy=Math.round(dy)}
 /** The street: a banded sky, mesas with a lit side, dithered where the ground begins, scattered stones. */
 street(){const s=this;s.px(0,0,120,8,'#f6e0b0');s.px(0,8,120,8,'#f2d29c');s.px(0,16,120,6,'#edc68c');for(let x=0;x<120;x+=2){s.px(x,8,1,1,'#f6e0b0');s.px(x+1,16,1,1,'#f2d29c')}
  [[2,13,30],[66,11,34],[104,15,16]].forEach(([x,y,w])=>{s.px(x+2,y,w-4,2,'#c97a4a');s.px(x+1,y+2,w-2,3,'#c0703f');s.px(x,y+5,w,22-y-5,'#b8683a');s.px(x+w-5,y+2,4,20-y,'#a45a32');s.px(x+4,y+2,2,18-y,'#d68a58')});
  s.px(0,21,120,35,'#dcb47c');for(let x=0;x<120;x+=2)s.px(x,22,1,1,'#c99c64');s.px(0,40,120,16,'#d3a86e');for(let x=1;x<120;x+=2)s.px(x,40,1,1,'#dcb47c');
  [[9,27],[31,33],[52,25],[71,46],[88,30],[109,36],[20,48],[97,50],[44,43],[63,35]].forEach(([x,y])=>{s.px(x,y,3,1,'#c0935c');s.px(x+1,y-1,1,1,'#e8c690')})}
 /**
  * outlaw: a man with his feet at (x, y). o.hit = seconds since he was shot (undefined = he's fine). When he's hit he
  * flashes white and squashes, tips back faster and faster, then lands flat with one small bounce. o.pose, o.tier,
  * o.ring (0…1 = his red countdown ring), o.dy (sunk behind something), o.clipY (hidden below this line).
  */
 outlaw(x,y,o={}){const s=this,c=o.hostage?s.art.hostage():s.art.outlaw(o.tier||'red',o.pose||'aim'),g=s.g,h=o.hit;g.save();if(o.clipY!=null){g.beginPath();g.rect(0,0,120,o.clipY);g.clip()}
  const dy=o.dy||0;if(h==null||h<0){s.px(x-5,y,11,1,'rgba(90,50,20,0.35)');s.spr(c,x-6,y-18+dy)}
  else if(h<0.09){const w=14,hh=16;g.drawImage(hcTint(c,'#fff8ec'),Math.round(x-w/2),y-hh,w,hh)}                     // the hit: a white flash, squashed
  else if(h<0.3)s.leanRows(c,x-6,y-18,0.25+hcIn((h-0.09)/0.21)*0.9);                                                   // tipping back
  else{const b=h<0.42?Math.round(Math.sin((h-0.3)/0.12*Math.PI)*2):0,a=h>1.5?Math.max(0,1-(h-1.5)/0.3):1;g.globalAlpha=a;g.translate(Math.round(x-2),y-b);g.rotate(Math.PI/2);g.drawImage(c,-12,-18);g.globalAlpha=1}   // flat on his back (a quarter turn keeps pixels whole), then he fades
  g.restore();
  if(o.ring!=null&&(h==null||h<0)){const ry=y-18+dy-6;s.px(x-4,ry-4,8,8,'#fff8ec');s.px(x-5,ry-3,10,6,'#fff8ec');s.ring(x-0.5,ry-0.5,5,'#e7c9a0');s.ring(x-0.5,ry-0.5,5,o.ring>0.75?'#d6332a':'#e08a2b',{to:o.ring})}}
 /** shot: muzzle flash at (x, y), a streak to (tx, ty) and a puff there; k = seconds since the trigger. */
 shot(x,y,tx,ty,k,o={}){const s=this;if(k<0||k>0.45)return;if(k<0.08)s.spr('flash',o.flip?x-9:x,y-3,{flip:o.flip});
  if(k<0.1){const a=k/0.1;s.line(x+(tx-x)*a*0.5,y+(ty-y)*a*0.5,x+(tx-x)*Math.min(1,a+0.4),y+(ty-y)*Math.min(1,a+0.4),'#fff1b0',o.thick||1)}
  if(k>0.06){const r=1+(k-0.06)*12;for(let i=0;i<5;i++){const an=i*1.26;if((i+Math.floor(k*20))%2)s.px(tx+Math.cos(an)*r,ty+Math.sin(an)*r,1,1,'#fff1b0')}}
  if(k>0.08){for(let i=0;i<4;i++)s.px(x+(o.flip?-1:1)*(2+i*2+k*10),y-1-k*10-i%2,2,1,'rgba(240,232,214,'+(0.7-k*1.5)+')')}}
 /** aim: the crosshair: four ticks round the target, with the middle left open so you can see him. */
 aim(x,y,col='#fff8ec'){const s=this;[['#2b1d14',1],[col,0]].forEach(([c,o])=>{s.px(x-10,y+o,3,1,c);s.px(x+8,y+o,3,1,c);s.px(x+o,y-12,1,3,c);s.px(x+o,y+11,1,3,c)})}
 /** held: a weapon sprite held out from the left edge by your gloved hand. gx, gy = the grip; kick = recoil (0…1). */
 held(draw,gx,gy,kick=0,low=0){const k=Math.round(kick*4),l=Math.round(low);draw(-k,l-Math.round(kick*2));this.spr('fist',gx-7-k,gy-1+l-Math.round(kick*2));this.px(gx-16-k,gy+l-Math.round(kick*2),9,5,HC_PAL.n);this.px(gx-16-k,gy+l-Math.round(kick*2),9,1,HC_PAL.N);this.px(gx-16-k,gy+4+l-Math.round(kick*2),9,1,HC_PAL.m)}
 /** wall: the cover in front of you; up = 0 (down, you're out) … 1 (up, you're hidden). */
 wall(up){const s=this,y=Math.round(50-up*24);s.px(0,y,120,56-y,'#a06a35');s.px(0,y,120,1,'#c08a4e');s.px(0,y+1,120,1,'#7a4b22');for(let x=3;x<120;x+=15){s.px(x,y+2,1,54,'#7a4b22');s.px(x+1,y+2,1,54,'#b07a42')}for(let i=0;i<8;i++)s.px(6+i*15,y+7+(i%3)*5,6,1,'#8a5626');[1,61,118].forEach(x=>s.px(x,y+4,1,1,'#e0c080'))}
 /* ---- what your hands do: the key, the mouse or the finger ---- */
 /** key: a keyboard key with its letter; down = pressed (it sinks and lights up). */
 key(lab,x,y,down,w=13){const s=this,d=down?2:0;s.px(x,y+3,w,11,'#5a3a20');s.px(x,y+d,w,11,'#4a2c14');s.px(x+1,y+1+d,w-2,9,down?'#f2c94c':'#fff8ec');s.px(x+1,y+1+d,w-2,1,down?'#fff1b0':'#ffffff');s.px(x+1,y+9+d,w-2,1,down?'#d8a830':'#d8ccb4');s.word(lab,x+w/2,y+5.8+d,lab.length>1?12:14,'#2b1d14')}
 /** mouse: btn 'L' or 'R' lit while down. */
 mouse(x,y,btn,down){const s=this;s.spr('mouse',x,y+(down?1:0));if(down){s.px(x+(btn==='R'?6:2),y+3,3,4,btn==='R'?'#3f8fc8':'#f2b92c');s.px(x+(btn==='R'?6:2),y+3,3,1,btn==='R'?'#a8d8f0':'#ffe08a')}}
 /** tap: the pointing finger with its tip at (x, y); down = touching (with a ripple; k = seconds since it touched). */
 tap(x,y,down,k){const s=this;if(k!=null&&!down&&(k>0.45||k<-0.9))return;   // he lifts his finger away once he's tapped, so it never hides what happens next
  if(k!=null&&k>=0&&k<0.4)s.ring(x,y,2+k*18,'#fff8ec');s.spr('finger',x-3,y+(down?0:3))}
 /** btn: one of the game's round on-screen buttons; lit when pressed. */
 btn(lab,x,y,w,down){const s=this,h=12,d=down?1:0;s.px(x+2,y+d,w-4,h,'#7a4b22');s.px(x+1,y+1+d,w-2,h-2,'#7a4b22');s.px(x,y+3+d,w,h-6,'#7a4b22');const c=down?'#f2c94c':'#fff8ec';s.px(x+3,y+1+d,w-6,h-2,c);s.px(x+2,y+2+d,w-4,h-4,c);s.px(x+1,y+4+d,w-2,h-8,c);s.word(lab,x+w/2,y+6.3+d,12.5,'#4a2c14',{big:1})}
 /**
  * fireBtn: the Gatling's round FIRE button on a touch screen, in the bottom right corner, with a finger on it while held.
  * w (0-1) = how far the barrels have spun up: the ring round it fills clockwise, orange, then gold when the bullets start.
  */
 fireBtn(down,k,w=down?1:0){const s=this,x=105,y=42;for(let q=-8;q<=8;q++){const e=Math.round(Math.sqrt(66-q*q)||0);s.px(x-e,y+q,e*2+1,1,down?'#f2c94c':'#2b1d14')}s.ring(x,y,10,'#2b1d14');s.ring(x,y,11,'#8a7458');s.ring(x,y,12,'#8a7458');
  if(w>0.02){const c=w>=1?'#ffd84a':'#f08a2a';s.ring(x,y,11,c,{to:w});s.ring(x,y,12,c,{to:w})}if(w>=1&&Math.floor(k*14)%2)s.ring(x,y,13,'#fff1b0');s.word('FIRE',x,y+0.5,10,down?'#2b1d14':'#fff8ec');if(down)s.tap(x+3,y+5,true,k)}
 /** stars: three yellow stars circling a stunned man's hat, as in the game. x, y = his hat; t = seconds. */
 stars(x,y,t){for(let i=0;i<3;i++){const a=t*5+i*2.1,sx=x+Math.cos(a)*8,sy=y+Math.sin(a)*2.4;this.px(sx-1,sy,3,1,'#f2c94c');this.px(sx,sy-1,1,3,'#f2c94c');this.px(sx,sy,1,1,'#fff1b0')}}
 /** gatRing: the Gatling's gold ring at (x, y); its little arrow points to your crosshair at (ax, ay) until it gets there. */
 gatRing(x,y,ax,ay){this.ring(x,y,6,'#3a2414');this.ring(x,y,5,'#e8c977');this.px(x,y,1,1,'#e8c977');const d=Math.hypot(ax-x,ay-y);if(d>6){const ux=(ax-x)/d,uy=(ay-y)/d;for(let q=0;q<3;q++)this.px(x+ux*(8+q)-(q<2&&Math.abs(uy)>Math.abs(ux)?1:0),y+uy*(8+q)-(q<2&&Math.abs(ux)>=Math.abs(uy)?1-q*0.5:0),q<2&&Math.abs(uy)>Math.abs(ux)?3:1,q<2&&Math.abs(ux)>=Math.abs(uy)?3-q:1,'#f2c94c')}}
 /** note: a small caption on a dark strip, always in the same place (top right), so it never covers the action. */
 note(t,col='#fff8ec',pop=1){if(!t)return;const s=this,w=Math.ceil(t.length*3.05)+6,b=pop>1?1:0;s.px(118-w-b,2-b,w+b,9+b*2,'rgba(43,29,20,0.85)');s.px(117-w-b,3-b,w+2+b,7+b*2,'rgba(43,29,20,0.85)');s.word(t,118-w/2,6.8,12,col,{pop:b?1.06:1})}
 /** pips: a row of little ammo marks, n lit out of max. art = a sprite name or a colour. */
 pips(x,y,n,max,o={}){for(let i=0;i<max;i++){const on=i<n,w=o.w||2,h=o.h||5,gx=x+i*(w+1);this.px(gx,y,w,h,on?(o.col||'#e8c04a'):'rgba(43,29,20,0.45)');if(on)this.px(gx,y,w,1,o.tip||'#fff1b0')}}
}

/** hcEnd(t, T): 1 while a loop is playing, fading to 0 in its last 0.2 s (so loops don't jump). */
const hcEnd=(t,T)=>Math.min(1,Math.max(0,(T-t)/0.18));
/** hcBar: a gauge. marks = where its lines go (0…1). */
function hcBar(s,x,y,w,f,col,marks=[]){s.px(x-1,y-1,w+2,7,'#2b1d14');s.px(x,y,w,5,'#efdcb8');s.px(x,y,Math.round(w*Math.max(0,Math.min(1,f))),5,col);if(f>0.03)s.px(x,y,Math.round(w*Math.max(0,Math.min(1,f))),1,'rgba(255,255,255,0.45)');marks.forEach(m=>s.px(x+w*m,y,1,5,'#2b1d14'))}
/** HC_GUN: how each weapon is drawn in your hand: (stage, recoil 0…1, lowered px, extra state) and where its muzzle is. */
const HC_GUN={
 six:{mx:36,my:35,draw(s,k,low){s.held((dx,dy)=>s.spr('rev',14+dx,32+dy),17,39,k,low)}},
 shotgun:{mx:46,my:36,draw(s,k,low,st={}){const op=st.open||0;s.held((dx,dy)=>{s.spr('sgStock',8+dx,34+dy);s.leanCols(hcSpr('sgBarrel'),25+dx,34+dy+(op>0.1?1:0),op*0.42)},19,38,k,low)}},
 rifle:{mx:49,my:36,draw(s,k,low,st={}){s.held((dx,dy)=>{s.spr('rifle',9+dx,34+dy);s.spr('bolt',25+dx-(st.bx||0),33+dy-(st.by||0))},20,38,k,low)}},
 bow:{mx:40,my:36,draw(s,k,low,st={}){const pull=st.pull||0,x=32,y=36+Math.round(low),H=14;
   for(let q=0;q<x-1;q++){const yy=y+9-Math.round(q/(x-1)*8);s.px(q,yy,1,5,HC_PAL.n);s.px(q,yy,1,1,HC_PAL.N);s.px(q,yy+4,1,1,HC_PAL.m)}   // your front arm
   // the limbs: one pixel per row, bending back further as the string is pulled; lit side and dark side
   let px=null;for(let r=-H;r<=H;r++){const f=Math.abs(r)/H,cx=Math.round(x+4-f*f*(7+pull*4)),yy=y+Math.round(r*(1-pull*0.1));s.px(cx,yy,2,1,f>0.9?HC_PAL.b:HC_PAL.W);s.px(cx+2,yy,1,1,f>0.9?HC_PAL.w:HC_PAL.L);if(px!=null&&Math.abs(px-cx)>1)s.px(Math.min(px,cx),yy,2,1,HC_PAL.W);px=cx}
   s.px(x+3,y-3,4,6,HC_PAL.b);s.px(x+4,y-3,1,6,HC_PAL.w);
   const tx=x-3-pull*4,ty=Math.round(H*(1-pull*0.1)),nx=x-3-pull*13;s.line(tx,y-ty,nx,y,'#f6efe0');s.line(tx,y+ty,nx,y,'#f6efe0');
   if(st.arrow!==false){s.px(nx,y,22,1,HC_PAL.W);s.px(nx,y+1,22,1,HC_PAL.b);s.px(nx+22,y-1,2,4,HC_PAL.S);s.px(nx+24,y,2,2,HC_PAL.T);s.px(nx-1,y-1,3,1,HC_PAL.R);s.px(nx-1,y+2,3,1,HC_PAL.r)}
   s.g.drawImage(hcSpr('fist'),4,0,6,6,x+1,y-3,6,6);s.spr('fist',nx-9,y-2);s.px(nx-17,y-1,8,5,HC_PAL.n);s.px(nx-17,y-1,8,1,HC_PAL.N)}},
 gatling:{mx:50,my:34,draw(s,k,low,st={}){const a=Math.floor((st.ang||0))%3,l=Math.round(low),kx=-Math.round(k*2),jig=st.hot?Math.round(Math.sin((st.ang||0)*9)):0;
   s.spr('tripod',13,39+l);const hot=st.heat||0;
   // three rows of barrels: which row catches the light moves down as they turn; heat turns the muzzle end red
   for(let r=0;r<4;r++){const c=['S','s','G'][(r+3-a)%3];s.px(25+kx,31+r*2+l+jig,24,1,HC_PAL[c]);s.px(25+kx,32+r*2+l+jig,24,1,HC_PAL.g);if(hot>0.35){const n=Math.round((hot-0.35)*22);s.px(49-n+kx,31+r*2+l+jig,n,1,hot>0.8?'#ff8a4a':'#d8583a')}}
   s.px(33+kx,30+l+jig,2,10,HC_PAL.G);s.px(46+kx,30+l+jig,3,10,HC_PAL.s);s.px(46+kx,30+l+jig,3,1,HC_PAL.S);
   s.spr('gatBody',13+kx,30+l+jig);const cy=[0,3,1][a];s.px(11+kx,33+l+cy,2,2,HC_PAL.G);s.px(9+kx,34+l+cy,3,2,HC_PAL.W);s.spr('fist',2+kx,32+l+cy);s.px(0,33+l+cy,3,5,HC_PAL.n)}},
 daggers:{mx:34,my:36,draw(s,k,low,st={}){const n=st.n==null?5:st.n,l=Math.round(low),f=Math.round(k*10);   // a fan of daggers in the fist; k = the throwing swipe
   for(let i=0;i<n;i++)s.leanCols(hcSpr('dagger'),15+f-(Math.abs(i-2)>1?1:0),37+l-Math.round(k*3),n===1?0:(i-(n-1)/2)*0.42);s.spr('fist',9+f,36+l-Math.round(k*3));s.px(0,37+l-Math.round(k*3),9+f,5,HC_PAL.n);s.px(0,37+l-Math.round(k*3),9+f,1,HC_PAL.N)}}};
/** hcGun: draws weapon w; out = how far it's up (0 lowered … 1 ready). */
function hcGun(s,w,k=0,out=1,st){HC_GUN[w].draw(s,Math.max(0,k),(1-hcBack(out))*24,st)}
/** hcFire(k): the kick after a shot, k seconds ago: jumps to full, settles in 0.25 s. */
const hcFire=k=>k<0?0:k<0.03?1:Math.max(0,1-(k-0.03)/0.24);

/* ---------------------------------------------------- THE ANIMATIONS ---------------------------------------------------- */
/** HC_PANELS: each {T: loop length in seconds, draw(s, t, o)}. o = {w: weapon, other: the other weapon, touch, names}. */
const HC_PANELS={
 /** Pop out, shoot, duck back before his ring closes: the whole rhythm of the game in one loop. */
 pop:{T:5.2,draw(s,t,o){const P=0.7,F=1.7,D=3.2,E=3.9,out=t<P?0:t<D?hcBack((t-P)/0.25):1-hcSm((t-D)/0.18),G=HC_GUN[o.w];
  s.street();s.outlaw(76,42,{tier:'green',hit:t-F-0.06});s.outlaw(100,40,{tier:'red',ring:t>1.2&&t<E?(t-1.2)/(E-1.2):null});
  if(t>=E&&t<E+0.08)s.spr('flash',86,29,{flip:true});
  if(o.w==='bow')hcGun(s,o.w,0,out,{pull:t<P?0:t<F?hcSm((t-P-0.1)/0.7):0,arrow:t<F||t>F+0.5});else if(o.w==='gatling')hcGun(s,o.w,t>F-0.1&&t<F+0.4?0.5:0,out,{ang:t>P&&t<F+0.6?t*40:0});else hcGun(s,o.w,o.w==='daggers'?Math.max(0,1-Math.abs(t-F)/0.12):hcFire(t-F),out);
  if(o.w==='bow'||o.w==='daggers'){const k=(t-F)/0.07;if(k>=0&&k<1)o.w==='bow'?s.px(G.mx+k*32,33,10,1,HC_PAL.W):s.spr('dagger',G.mx+k*30,32)}else s.shot(G.mx,G.my,76,32,t-F);
  s.wall(1-out);if(t>E&&t<E+0.3){const k=(t-E)*3;for(let i=0;i<4;i++)s.px(62+i*3-k*6+i%2*8,25-k*(6+i*3),2,1,'#ffe08a')}   // his bullet sparks off your cover
  const dn=(t>P-0.1&&t<P+0.15)||(t>D-0.1&&t<D+0.15);if(o.touch){const hid=t<P||t>D;s.btn(hid?'Pop out':'Hide',3,3,38,dn);s.tap(24,12,dn,t>D?t-D+0.1:t-P+0.1)}else s.key('W',4,3,dn);
  s.note(t<P?'In cover':t<D?'Out: shoot!':t<E+0.05?'Duck!':'Safe!',t>E?'#9fe08a':t>P&&t<D?'#f2c94c':'#fff8ec',t>E&&t<E+0.15?1.3:1)}},
 /** Pop out, and why you can't stay out: his shot costs a heart. */
 out:{T:4.2,draw(s,t,o){const P=0.8,E=2.6,out=t<P?0:hcBack((t-P)/0.25),hurt=t>E&&t<E+0.35;s.street();s.outlaw(92,42,{tier:'red',ring:t>1.1&&t<E?(t-1.1)/(E-1.1):null});if(t>=E&&t<E+0.08)s.spr('flash',78,31,{flip:true});
  hcGun(s,o.w,0,out);s.wall(1-out);if(hurt){s.g.globalAlpha=0.35*(1-(t-E)/0.35);s.px(0,0,120,56,'#d6332a');s.g.globalAlpha=1;s.shake(Math.sin(t*90)*2,0)}
  const dn=t>P-0.1&&t<P+0.15;if(o.touch){s.btn(t<P?'Pop out':'Hide',3,3,38,dn);s.tap(24,12,dn,t-P+0.1)}else s.key('W',4,3,dn);
  [0,1,2].forEach(i=>s.spr(i===2&&t>E?'heartX':'heart',94+i*8,45-(i===2&&hurt?2:0)));s.note(t<P?'In cover':hurt?'Ouch!':'Out of cover',hurt?'#ff9a8a':'#fff8ec')}},
 duck:{T:4,draw(s,t,o){const D=0.9,E=2.1,out=1-hcSm((t-D)/0.18);s.street();s.outlaw(92,42,{tier:'red',ring:t<E?t/E:null});if(t>=E&&t<E+0.08)s.spr('flash',78,31,{flip:true});hcGun(s,o.w,0,out);s.wall(1-out);
  if(t>E&&t<E+0.35){const k=(t-E)*3;for(let i=0;i<5;i++)s.px(58+i*4-k*5+i%2*6,25-k*(5+i*3),2,1,'#ffe08a')}const dn=t>D-0.1&&t<D+0.15;if(o.touch){s.btn(t<D?'Hide':'Pop out',3,3,38,dn);s.tap(24,12,dn,t-D+0.1)}else s.key('W',4,3,dn);
  [0,1,2].forEach(i=>s.spr('heart',94+i*8,45));s.note(t<D?'Ring closing…':t<E?'In cover':'Safe!',t>E?'#9fe08a':'#fff8ec',t>E&&t<E+0.15?1.3:1)}},
 /* ---- six-shooters ---- */
 aim:{T:4.4,draw(s,t,o){const A=[72,31],B=[98,33],k=hcSm((t-0.3)/0.7),j=hcSm((t-2.2)/0.7),x=50+(A[0]-50)*k+(B[0]-A[0])*j,y=18+(A[1]-18)*k+(B[1]-A[1])*j;s.street();s.outlaw(72,42,{tier:'green',hit:t-1.4});s.outlaw(98,44,{tier:'blue',hit:t-3.3});
  const f=t<2.4?t-1.3:t-3.2;hcGun(s,'six',hcFire(f));s.shot(36,35,t<2.4?A[0]:B[0],t<2.4?A[1]:B[1],f);if(o.touch){const d=f>0&&f<0.15;s.tap(x,y,d,f)}else{s.mouse(5,4,'L',f>0&&f<0.15);s.aim(x,y)}}},
 one:{T:5,draw(s,t,o){const i=Math.floor(t/0.8),f=t-i*0.8-0.25,n=Math.min(6,i+(f>0?1:0)),left=i%2===0,pcL=t<2.4,L=o.touch?left:pcL;s.street();s.outlaw(60,42,{tier:'red',pose:'stand'});if(f>0&&f<0.1&&i<6)s.outlaw(60,42,{tier:'red',hit:f*0.8});
  const kL=i<6&&L?hcFire(f):0,kR=i<6&&!L?hcFire(f):0;s.held((dx,dy)=>s.spr('rev',10+dx,32+dy),13,39,kL);const q=Math.round(kR*4);s.spr('rev',88+q,32-Math.round(kR*2),{flip:true});s.spr('fist',104+q,38-Math.round(kR*2),{flip:true});s.px(113+q,39,8,5,HC_PAL.n);
  if(i<6)L?s.shot(32,35,58,31,f):s.shot(87,35,62,31,f,{flip:true});const nl=o.touch?Math.ceil(n/2):Math.min(3,n),nr=o.touch?Math.floor(n/2):Math.max(0,n-3);s.pips(5,48,6-nl,6);s.pips(98,48,6-nr,6);
  const d=f>0&&f<0.15&&i<6;if(o.touch){s.tap(60,31,d,f)}else{s.key(pcL?'A':'D',3,3,true);s.word('+',19.5,9,16,'#4a2c14');s.mouse(23,3,'L',d)}s.note(L?'Left gun':'Right gun')}},
 both:{T:4.4,draw(s,t,o){const i=Math.floor(t/1.1),f=t-i*1.1-0.4,n=Math.min(3,i+(f>0?1:0)),on=i<3,k=on?hcFire(f):0,hp=i===2&&f>0;s.street();if(hp||i>2)s.outlaw(60,42,{tier:'red',hit:t-2.6});else s.outlaw(60,42,{tier:'red',hit:f>0&&f<0.09?f:undefined});
  s.held((dx,dy)=>s.spr('rev',10+dx,32+dy),13,39,k);const q=Math.round(k*4);s.spr('rev',88+q,32-Math.round(k*2),{flip:true});s.spr('fist',104+q,38-Math.round(k*2),{flip:true});s.px(113+q,39,8,5,HC_PAL.n);if(on){s.shot(32,35,58,31,f);s.shot(87,35,62,31,f,{flip:true})}
  s.pips(5,48,6-n,6);s.pips(98,48,6-n,6);const d=on&&f>-0.05&&f<0.15;if(on&&f>0&&f<0.5)s.word('×2',60,18-f*8,20,'#c0392b',{big:1,pop:1+0.5*Math.max(0,1-f*6)});
  if(o.touch){s.tap(54,30,d,f);s.tap(66,32,d,f)}else{s.key('A',3,3,true);s.key('D',17,3,true);s.word('+',33.5,9,16,'#4a2c14');s.mouse(37,3,'L',d)}}},
 rel6:{T:5,draw(s,t,o){const R0=0.7,per=0.5,n=Math.max(0,Math.min(6,Math.floor((t-R0)/per))),d=t>R0-0.05&&t<R0+0.2,u=((t-R0)%per)/per,busy=t>R0&&n<6;s.street();
  // two big cylinders; a round drops into each, they squash as it seats, then turn to the next chamber
  for(const sd of[0,1]){const cx=sd?86:34,cy=35,sq=busy&&u<0.18&&n>0?1:0;for(let y=-10;y<=10;y++){const w=Math.round(Math.sqrt(110-y*y));s.px(cx-w-sq,cy+y+sq,w*2+1+sq*2,1,y<-6?HC_PAL.s:y>6?HC_PAL.g:HC_PAL.G)}s.px(cx-6,cy-9,12,1,HC_PAL.S);
   [[0,-6],[5,-3],[5,3],[0,6],[-5,3],[-5,-3]].forEach(([a,b],i)=>{const on=i<n;s.px(cx+a-1,cy+b-2+sq,3,5,on?'#e8c04a':'#1a1714');s.px(cx+a-2,cy+b-1+sq,5,3,on?'#e8c04a':'#1a1714');if(on){s.px(cx+a-1,cy+b-1+sq,1,1,'#fff1b0');s.px(cx+a,cy+b+sq,1,1,'#b8862a')}});s.px(cx-1,cy-1,3,3,HC_PAL.g);
   if(busy&&u>0.35){const [a,b]=[[0,-6],[5,-3],[5,3],[0,6],[-5,3],[-5,-3]][n],f=hcIn((u-0.35)/0.65);s.px(cx+a-1,cy+b-2-(1-f)*16,3,5,'#e8c04a');s.px(cx+a-1,cy+b-2-(1-f)*16,3,1,'#c9ced4')}}
  if(o.touch)s.tap(36,36,d,t-R0);else{s.key('R',4,3,d)}s.note(t<R0?'Empty':n<6?'Reloading':'Full!',n>=6?'#9fe08a':'#fff8ec',n>=6&&t<R0+6*per+0.15?1.3:1)}},
 /* ---- shotgun ---- */
 sgFire:{T:4.6,draw(s,t,o){const S=[1,2.3],f=t<2?t-S[0]:t-S[1],n=(t<S[0]?2:t<S[1]?1:0),x=t<1.7?76:98;s.street();s.outlaw(76,42,{tier:'blue',hit:t-1.03});s.outlaw(98,42,{tier:'red',hit:t-2.33});
  hcGun(s,'shotgun',hcFire(f)*1.3);if(f>0&&f<0.1)s.shake(-2,1);s.shot(46,36,x,32,f,{thick:2});[0,1].forEach(i=>{if(i<n)s.spr('shell',98+i*9,48);else{s.px(98+i*9,48,5,3,'rgba(43,29,20,0.45)')}});
  const mv=hcSm((t-1.5)/0.6),ax=76+22*mv;if(o.touch)s.tap(ax,32,f>0&&f<0.15,f);else{s.mouse(5,4,'L',f>0&&f<0.15);s.ring(ax,32,9,'#fff8ec',{dash:3})}s.note(f>0&&f<0.9?'2 damage':n?n+(n>1?' shells':' shell'):'Empty',f>0&&f<0.9?'#f2c94c':'#fff8ec')}},
 sgSpread:{T:4.2,draw(s,t,o){const F=1.9,k=hcSm(t/1.2),x=62+26*k,f=t-F;s.street();s.outlaw(80,42,{tier:'green',hit:f-0.02});s.outlaw(94,42,{tier:'blue',hit:f-0.05});
  const pul=t>1.2&&t<F?Math.sin(t*14)*0.8:0;if(f<0.3)s.ring(x,33,14+pul+(f>0?f*20:0),f>0?'#f2c94c':'#fff8ec',{dash:4});hcGun(s,'shotgun',hcFire(f)*1.3);if(f>0&&f<0.1)s.shake(-2,1);
  if(f>0&&f<0.12)for(let i=0;i<9;i++){const a=f/0.12;s.px(46+(x-46)*a+((i*7)%11-5)*a,36+(33-36)*a+((i*5)%13-6)*1.7*a,2,1,'#fff1b0')}if(f>0&&f<0.08)s.spr('flash',46,33);
  if(f>0.1&&f<1.2)s.word('2 at once!',88,14-f*3,17,'#c0392b',{big:1,pop:1+0.5*Math.max(0,1-(f-0.1)*6)});if(o.touch)s.tap(x,33,f>-0.05&&f<0.15,f);else s.mouse(5,4,'L',f>-0.05&&f<0.15)}},
 sgReload:{T:4.8,draw(s,t,o){const R0=0.6,op=t<R0?0:t<R0+0.35?hcBack((t-R0)/0.35):t<3?1:1-hcIn((t-3)/0.15),d=t>R0-0.05&&t<R0+0.2;s.street();hcGun(s,'shotgun',t>3.1&&t<3.3?0.3:0,1,{open:op});
  if(t>R0+0.2&&t<R0+0.9)for(const i of[0,1]){const k=(t-R0-0.2)/0.7;s.spr('shell',22-k*14-i*5,32-Math.sin(k*Math.PI)*(14+i*4)+k*16)}   // the spent shells hop out
  for(const i of[0,1]){const a=1.6+i*0.7,k=(t-a)/0.35;if(k>0&&k<1){const e=hcIn(k);s.spr('shell',52-e*26,16+e*19+i)}}const n=t<R0+0.2?0:t<1.95?0:t<2.65?1:2;[0,1].forEach(i=>{const on=i<n;on?s.spr('shell',98+i*9,48):s.px(98+i*9,48,5,3,'rgba(43,29,20,0.45)')});
  if(o.touch){s.btn('Reload',78,30,36,d);s.tap(96,38,d,t-R0)}else{s.key('R',4,3,d);s.word('or',21.5,9,12,'#4a2c14');s.mouse(27,3,'R',d)}s.note(t>3.05?'Loaded!':t>R0?(n+1>2?2:n+1)+' of 2':'Empty',t>3.05?'#9fe08a':'#fff8ec')}},
 sgHostage:{T:5,draw(s,t,o){const F=3.2,w=t<1.4?0:hcSm((t-1.4)/1.5),hx=90-0*w,ox=90+0,bx=78-w*0,f=t-F;const x=78+w*22,hostX=86-w*18;s.street();s.outlaw(hostX,43,{hostage:true});s.outlaw(x,42,{tier:'red',pose:Math.floor(t*6)%2&&w>0&&w<1?'walk1':w>0&&w<1?'walk2':'aim',hit:f-0.02});
  const ok=w>0.85,ax=Math.max(82,x);if(f<0.25)s.ring(ax,33,12,ok?'#9fe08a':'#ff6a5a',{dash:4});hcGun(s,'shotgun',hcFire(f)*1.3);if(f>0&&f<0.08)s.spr('flash',46,33);if(f>0&&f<0.12)for(let i=0;i<8;i++){const a=f/0.12;s.px(46+(ax-46)*a,36-3*a+((i*5)%13-6)*1.5*a,2,1,'#fff1b0')}
  const d=f>-0.05&&f<0.15;if(o.touch){if(t>F-0.7)s.tap(ax,33,d,f)}else s.mouse(5,4,'L',d);s.note(!ok?'Wait…':f<0?'Clear!':'Hostage safe',ok?'#9fe08a':'#ff9a8a')}},
 /* ---- rifle ---- */
 rfBolt:{T:5,draw(s,t,o){const A=0.7,B=2.9,f=t<B?t-A:t-B,bt=f-0.25,on=bt>0&&bt<1.25,u=bt/1.25;let bx=0,by=0;if(on){if(u<0.2)by=u/0.2*2;else if(u<0.5){by=2;bx=(u-0.2)/0.3*5}else if(u<0.8){by=2;bx=5-(u-0.5)/0.3*5}else by=2-(u-0.8)/0.2*2}
  s.street();s.outlaw(78,42,{tier:'red',hit:t-A-0.03});s.outlaw(98,43,{tier:'red',hit:t-B-0.03});hcGun(s,'rifle',hcFire(f),1,{bx,by});s.shot(49,36,t<B?78:98,32,f);if(on&&u>0.35){const k=(u-0.35)*1.9;s.px(24-k*12,30-Math.sin(Math.min(1,k)*3)*10+k*10,2,1,'#e8c04a')}
  const ax=78+20*hcSm((t-1.7)/0.6),rd=f<0?1:Math.max(0,Math.min(1,bt/1.25)),d=f>0&&f<0.15;s.ring(ax,32,7,'rgba(43,29,20,0.5)');s.ring(ax,32,7,rd>=1?'#f2c94c':'#fff8ec',{to:rd});if(!o.touch){s.mouse(5,4,'L',d);s.aim(ax,32)}else s.tap(ax,32,d,f);s.note(rd<1?'Working the bolt':'Ready',rd<1?'#fff8ec':'#f2c94c')}},
 /* (Jan 2, Shawn's note) the scope, in three beats: hold and fire on green · it stays up and your arms tire (the ring goes
    yellow, then red, and the view sways) · the way out: D, or the Lower button */
 rfScope:{T:8,draw(s,t,o){const H0=0.5,U=0.8,F=2.4,TIRE=3.4,OUT=6.2,f=t-F,up=t<U?0:t<OUT+0.1?hcBack((t-U)/0.22):1-hcSm((t-OUT-0.1)/0.2),hold=t>H0&&t<F,tire=Math.max(0,Math.min(1,(t-TIRE)/(OUT-TIRE))),out=t>OUT-0.05&&t<OUT+0.2;s.street();s.outlaw(98,38,{tier:'red',hit:f-0.02});if(up<0.5)hcGun(s,'rifle',hcFire(f));
  if(up>0.05){const g=s.g,r=Math.round(22*up),cx=62,cy=26,sw=Math.sin(t*2.2)*0.8+Math.sin(t*5)*tire*6,sx=98+(1-hcSm((t-U)/1.2))*-9+sw,sy=30+Math.sin(t*3.7)*tire*4;const src=document.createElement('canvas');src.width=26;src.height=26;const q=src.getContext('2d');q.drawImage(s.c,Math.round(sx-13),Math.round(sy-13),26,26,0,0,26,26);
   s.px(0,0,120,56,'#140e0a');g.save();g.beginPath();for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(r*r-y*y));g.rect(cx-w,cy+y,w*2,1)}g.clip();g.drawImage(src,cx-26,cy-26,52,52);g.restore();s.ring(cx,cy,r,'#3a3f46');s.px(cx-r,cy,r*2,1,'rgba(20,14,10,0.75)');s.px(cx,cy-r,1,r*2,'rgba(20,14,10,0.75)');
   const steady=t>1.5&&!tire;s.ring(cx,cy,r+2,'rgba(255,248,236,0.25)');s.ring(cx,cy,r+2,tire>0.55?'#e0563a':tire?'#f2c94c':'#7ad06a',{to:tire?1-tire*0.85:1});if(f>0&&f<0.08)s.px(0,0,120,56,'rgba(255,241,176,0.6)');if(f>0&&f<0.15)s.shake(0,-2)}
  if(t<TIRE){if(o.touch){s.tap(20,22,hold,hold?t-H0:t-F);s.word(hold?'hold':f>0&&f<0.9?'lift!':'',18,46,13,'#fff8ec')}else{s.mouse(5,4,'L',hold);s.word(hold?'hold':f>0&&f<0.9?'let go!':'',10.5,22,12,up>0.5?'#fff8ec':'#4a2c14')}}
  else if(t<OUT+0.5){if(o.touch){s.btn('Lower',78,40,38,out);if(t>OUT-0.6)s.tap(96,47,out,t-OUT)}else{s.key('D',4,20,out);if(tire>0.3)s.word('lower',10.5,42,12,'#fff8ec')}}
  s.note(t<U?'':t<1.5?'Steady…':f<0?'Green: fire!':f<0.9?'Hit!':t<OUT?(tire>0.55?'Arms tired!':'Arms tiring…'):'Rested',tire&&t<OUT?(tire>0.55?'#ff9a8a':'#f2c94c'):'#9fe08a',tire>0.55&&t<OUT?1+0.06*Math.sin(t*20):1)}},
 rfLine:{T:4.4,draw(s,t,o){const F=2.1,w=hcSm((t-0.3)/1.3),f=t-F;s.street();s.outlaw(104-w*8,38,{tier:'blue',pose:w>0&&w<1?(Math.floor(t*7)%2?'walk1':'walk2'):'aim',hit:f-0.08});s.outlaw(84,43,{tier:'red',hit:f-0.02});hcGun(s,'rifle',hcFire(f));
  if(f>0&&f<0.16){const a=Math.min(1,f/0.1);s.line(49,36,49+70*a,36-6*a,'#fff1b0',2)}if(f>0&&f<0.08)s.spr('flash',49,33);const d=f>-0.05&&f<0.15;if(w>0.95&&f<0)for(let x=52;x<118;x+=5)s.px(x,Math.round(36-(x-49)*0.086),2,1,'#f2c94c');
  if(o.touch){if(t>1.2)s.tap(88,32,d,f)}else{s.mouse(5,4,'L',d);if(f<0.1)s.aim(88,32)}if(f>0.1&&f<1.4)s.word('2 in a line!',86,13-f*2,17,'#c0392b',{big:1,pop:1+0.5*Math.max(0,1-(f-0.1)*6)});if(f<0)s.note(w<0.95?'Wait for it…':'Lined up!',w<0.95?'#fff8ec':'#f2c94c')}},
 rfReload:{T:5,draw(s,t,o){const R0=0.5,per=0.48,n=Math.max(0,Math.min(5,Math.floor((t-1.1)/per+0.0))),d=t>R0-0.05&&t<R0+0.2,open=t>R0&&t<1.1+5*per+0.1,u=((t-1.1)%per)/per;s.street();hcGun(s,'rifle',t>1.1&&u<0.15&&n<6&&open?0.15:0,1,open?{bx:5,by:2}:{});
  if(t>1.1&&n<5){const k=hcIn(u);s.spr('round',38-k*12,14+k*19);s.px(37-k*12,11+k*19,5,3,HC_PAL.H)}s.pips(96,46,n,5,{w:3,h:7});if(o.touch){s.btn('Reload',78,28,36,d);s.tap(96,36,d,t-R0)}else{s.key('R',4,3,d);s.word('or',21.5,9,12,'#4a2c14');s.mouse(27,3,'R',d)}s.note(n>=5?'Loaded!':t>1.1?(n+1)+' of 5':t>R0?'Bolt open':'Empty',n>=5?'#9fe08a':'#fff8ec')}},
 /* ---- bow ---- */
 bwDraw:{T:4.6,draw(s,t,o){const H0=0.6,c=Math.max(0,Math.min(1,(t-H0)/2)),L=c>=1?3:c>=1/3?2:1,hold=t>H0;s.street();s.outlaw(98,42,{tier:'red'});if(c>=1)s.shake(Math.round(Math.sin(t*40)*0.6),0);hcGun(s,'bow',0,1,{pull:c});
  const col=['#d6332a','#e8862a','#f2c94c'][L-1];hcBar(s,70,47,44,c,col,[1/3]);const since=L===1?9:L===2?t-H0-0.667:t-H0-2;s.word('×'+L,64,49.5,18,col,{big:1,pop:1+0.7*Math.max(0,1-since*5)});
  if(o.touch){s.tap(66,20,hold,t-H0);s.word('hold',66,40,13,'#4a2c14')}else{s.mouse(5,4,'L',hold);if(hold)s.word('hold',10.5,22,12,'#4a2c14')}s.note(L===1?'1 damage':L===2?'×2: stuns him':'×3: goes through!',L===3?'#f2c94c':'#fff8ec')}},
 bwLoose:{T:6,draw(s,t,o){const A=0.7,B=3.1,q=t<2?t-A:t-B,c=t<A?hcSm((t-0.45)/0.25)*0.2:t<1.3?0:t<B?Math.max(0,Math.min(0.75,(t-1.7)/1.3)):0,f=q,hit=t-B-0.08;s.street();s.outlaw(80,42,{tier:'green',hit:t-A-0.08});
  // the x2 arrow: he flashes, is jolted back and wobbles to a stop, then stands there seeing stars (he isn't frozen or iced)
  const jx=hit>0&&hit<0.5?Math.sin(hit*34)*3*(1-hit/0.5)+1:0;if(hit>0&&hit<0.08)s.spr(s.art.outlaw('red','aim'),98,24,{tint:'#fff8ec'});else if(hit>0&&hit<0.5)s.leanRows(s.art.outlaw('red','stand'),96,24,jx*0.12);else s.outlaw(102,42,{tier:'red',pose:hit>0?'stand':'aim',ring:hit<0&&t>1.4?0.35+(t-1.4)*0.1:null});
  if(hit>0.1)s.stars(101.5,23,t);
  hcGun(s,'bow',0,1,{pull:c,arrow:f<0||f>0.5});if(f>=0&&f<0.09){const tx=t<2?80:102,k=f/0.09;s.px(44+(tx-54)*k,35,12,1,HC_PAL.W);s.px(36+(tx-54)*k,35,8,1,'rgba(255,248,236,0.7)')}
  const d=(t>0.45&&t<A)||(t>1.7&&t<B);if(o.touch)s.tap(66,20,d,t<1.5?t-0.45:t-1.7);else s.mouse(5,4,'L',d);if(f>0&&f<0.9)s.word(t<2?'×1':'×2',t<2?80:78,t<2?17-f*3:30-f*3,18,t<2?'#c0392b':'#e8862a',{big:1,pop:1+0.5*Math.max(0,1-f*6)});s.note(t<1.3?'Quick shot':t<B?'Draw…':'Stunned!',hit>0?'#f2c94c':'#fff8ec',hit>0&&hit<0.15?1.3:1)}},
 bwLine:{T:4.6,draw(s,t,o){const F=2.6,f=t-F,c=f<0?Math.max(0,Math.min(1,(t-0.4)/1.6)):0;s.street();s.outlaw(98,39,{tier:'blue',hit:f-0.1});s.outlaw(82,43,{tier:'red',hit:f-0.05});hcGun(s,'bow',0,1,{pull:c,arrow:f<0||f>0.9});
  if(f>=0&&f<0.18){const k=f/0.18;s.px(40+80*k,35-4*k,14,1,HC_PAL.W);s.px(54+80*k,35-4*k,2,1,HC_PAL.T);s.px(20+80*k,35-4*k,20,1,'rgba(242,201,76,0.8)')}const d=t>0.4&&f<0;if(o.touch)s.tap(66,20,d,t-0.4);else s.mouse(5,4,'L',d);
  if(f<0){hcBar(s,70,48,44,c,c>=1?'#f2c94c':c>=1/3?'#e8862a':'#d6332a',[1/3]);s.note(c>=1?'Full draw':'Keep holding',c>=1?'#f2c94c':'#fff8ec')}else if(f>0.1&&f<1.5)s.word('2 pierced!',88,13-f*2,17,'#c0392b',{big:1,pop:1+0.5*Math.max(0,1-(f-0.1)*6)})}},
 bwCover:{T:5.2,draw(s,t,o){const H0=0.6,P=2.6,F=3.3,f=t-F,c=f<0?Math.max(0,Math.min(1,(t-H0)/1.6)):0,out=t<P?0:hcBack((t-P)/0.25);s.street();s.outlaw(96,42,{tier:'red',hit:f-0.07,ring:t>P&&f<0?0.25*(t-P)/0.7:null});
  // behind cover: you see the bow over the top of the wall, drawing while nothing can hit you
  s.wall(1-out);hcGun(s,'bow',0,1,{pull:c,arrow:f<0||f>0.8});if(f>=0&&f<0.09){const k=f/0.09;s.px(44+46*k,35,12,1,HC_PAL.W)}
  const hold=t>H0&&f<0,dn=t>P-0.1&&t<P+0.15;if(o.touch){s.btn(t<P?'Pop out':'Hide',3,3,38,dn);if(hold)s.tap(72,16,true,t-H0);if(t>1.9&&t<P+0.4)s.tap(24,12,dn,t-P+0.1)}else{s.key('W',4,3,dn);s.mouse(21,3,'L',hold)}
  s.note(t<H0?'In cover':t<P?'1. Draw':f<0?'2. Pop out':'3. Let go!',f>0?'#f2c94c':'#fff8ec')}},
 /* ---- Gatling gun ---- */
 gtPop:{T:5.4,draw(s,t,o){const X=o.touch?-16:0,P=0.6,L=2.6,D=3.3,out=t<P?0:t<D?hcBack((t-P)/0.25):1-hcSm((t-D)/0.18),fire=t>1&&t<L,E=4.2;s.street();s.outlaw(96+X,42,{tier:'red',ring:t>1.4&&t<E?(t-1.4)/(E-1.4):null});if(t>=E&&t<E+0.08)s.spr('flash',82+X,31,{flip:true});hcGun(s,'gatling',fire?0.4+0.4*(Math.floor(t*20)%2):0,out,{ang:fire?t*40:t*6*(t<D?1:0)});
  if(fire&&Math.floor(t*20)%2)s.spr('flash',50,32);if(fire){const k=(t*12)%1;s.px(54+k*30,33+Math.floor(t*12)%3-1,8,1,'#fff1b0')}s.wall(1-out);if(t>E&&t<E+0.3){const k=(t-E)*3;for(let i=0;i<4;i++)s.px(62+i*3,25-k*(6+i*3),2,1,'#ffe08a')}
  // the crossed-out cover sign while she fires
  if(fire){s.px(54,13,16,9,'#a06a35');s.px(54,13,16,1,'#c08a4e');s.px(59,14,1,8,'#7a4b22');s.px(64,14,1,8,'#7a4b22');s.line(53,23,70,12,'#d6332a',2)}
  const d1=t>P-0.1&&t<P+0.15,d2=t>D-0.1&&t<D+0.15;if(o.touch){s.btn(t<P||t>D?'Pop out':'Hide',3,3,38,d1||d2);if(!fire)s.tap(24,12,d1||d2,t<2?t-P+0.1:t-D+0.1);if(out>0.9)s.fireBtn(fire,t-1,fire?Math.min(1,(t-1)/0.5+0.3):Math.max(0,1-(t-L)))}else{s.key('W',4,3,d1||d2);s.mouse(21,3,'L',fire)}
  s.note(t<P?'In cover':fire?'Can\'t duck now':t<D&&t>L?'Let go first':t>D?'Safe!':'Out',fire?'#ff9a8a':t>D?'#9fe08a':'#fff8ec')}},
 gtSpin:{T:4.4,draw(s,t,o){const X=o.touch?-18:0,H0=0.6,F=1.6,w=Math.max(0,Math.min(1,(t-H0)/(F-H0))),fire=t>F&&t<3.9,a=t<H0?0:t<F?(t-H0)*(t-H0)*20:t*42;s.street();s.outlaw(94+X,42,{tier:'red',hit:t-F-0.5});if(fire&&t<F+0.5&&Math.floor(t*20)%2)s.spr(s.art.outlaw('red','aim'),88+X,24,{tint:'#fff8ec'});
  hcGun(s,'gatling',fire?0.4+0.5*(Math.floor(t*20)%2):0,1,{ang:a});if(fire){if(Math.floor(t*20)%2)s.spr('flash',50,32);const k=(t*12)%1;s.px(54+k*(36+X),33+Math.floor(t*12)%3-1,8,1,'#fff1b0');for(let i=0;i<3;i++){const b=(t*4+i/3)%1;s.px(20-b*8,40-Math.sin(b*3)*9+b*12,2,1,'#e8c04a')}}
  const hold=t>H0&&t<3.9;if(o.touch)s.fireBtn(hold,t-H0,w);else{hcBar(s,78,48,38,w,w>=1?'#f2c94c':'#e8862a');s.mouse(5,4,'L',hold);if(hold)s.word('hold',10.5,22,12,'#4a2c14')}s.note(t<H0?'':w<1?'Spinning up…':fire?'10 a second!':'',w>=1?'#f2c94c':'#fff8ec')}},
 /** The crosshair is where YOU point, at once. The gold ring chases it (fast when far, easing in) and that's where the rounds land. */
 gtSweep:{T:6.4,draw(s,t,o){const J=[1.5,3.7],P=o.touch?[[59,33],[85,31],[72,26]]:[[62,33],[102,31],[80,26]],i=t<J[0]?0:t<J[1]?1:2,K=3.2,at=q=>{let x=P[0][0],y=P[0][1];   // where the ring is at second q: the same chase rule as the game, a little slower so you can follow it
   for(let n=0;n<2;n++)if(q>J[n]){const e=Math.exp(-K*((n===0?Math.min(q,J[1]):q)-J[n]));x=P[n+1][0]+(x-P[n+1][0])*e;y=P[n+1][1]+(y-P[n+1][1])*e}return[x,y]};
  const [rx,ry]=at(t),[ax,ay]=P[i],fire=t>0.3&&t<5.6,far=Math.hypot(ax-rx,ay-ry)>4;s.street();s.outlaw(P[0][0],42,{tier:'green',hit:t-0.9});s.outlaw(P[1][0],42,{tier:'blue',hit:t-J[0]-0.95});if(t>2.9)s.outlaw(P[2][0],37,{tier:'red',pose:t<3.5?(Math.floor(t*6)%2?'walk1':'walk2'):'aim',hit:t-J[1]-1});
  hcGun(s,'gatling',fire?0.4+0.5*(Math.floor(t*20)%2):0,1,{ang:t*42});
  if(fire){if(Math.floor(t*20)%2)s.spr('flash',50,32);const q=(t*12)%1,e=Math.min(1,q+0.25);s.line(54+(rx-54)*q,34+(ry-34)*q,54+(rx-54)*e,34+(ry-34)*e,'#fff1b0')}
  s.gatRing(rx,ry,ax,ay);s.aim(ax,ay);
  if(o.touch){const k=i?t-J[i-1]:t;s.fireBtn(fire,t-0.3);if(k<0.5)s.tap(ax,ay,true,k)}else{const k=i?hcOut((t-J[i-1])/0.15):1,mx=[6,14,10];s.mouse(i?mx[i-1]+(mx[i]-mx[i-1])*k:6,4,'L',fire)}
  s.note(far?'The ring chases it':i?'Caught up!':'Crosshair: your aim',far?'#f2c94c':'#fff8ec')}},
 gtHeat:{T:6,draw(s,t,o){const L=2.6,h=t<0.3?0:t<L?(t-0.3)/(L-0.3)*0.78:Math.max(0,0.78-(t-L)/2.6*0.78),fire=t>0.3&&t<L;s.street();hcGun(s,'gatling',fire?0.4+0.5*(Math.floor(t*20)%2):0,1,{ang:fire?t*42:L*42+(1-Math.exp(-(t-L)*3))*8,heat:h,hot:h>0.6});
  if(fire&&Math.floor(t*20)%2)s.spr('flash',50,32);if(h>0.3)for(let i=0;i<4;i++){const b=(t*1.4+i/4)%1;s.px(44+Math.sin(b*6+i)*3,28-b*18,2+b*2,1,'rgba(244,244,238,'+(0.8*(1-b)*h)+')')}   // steam curls off the barrels
  const col=h>0.6?'#d6332a':h>0.35?'#e8862a':'#6fb0d8';const hy=o.touch?21:34;hcBar(s,68,hy,46,h,col,[0.5]);s.px(114,hy-1,1,7,'#d6332a');s.word('Heat',o.touch?59:91,o.touch?23.5:29,13,'#4a2c14',{big:1});if(o.touch)s.fireBtn(fire,t-0.3);else s.mouse(5,4,'L',fire);
  s.note(fire?(h>0.5?'Let go!':'Heating up'):t<0.3?'':h>0.05?'Cooling…':'Cool again',fire&&h>0.5?'#ff9a8a':!fire&&h<0.06?'#9fe08a':'#fff8ec',fire&&h>0.5?1+0.1*Math.sin(t*20):1)}},
 gtBerserk:{T:5,draw(s,t,o){const X=o.touch?-15:0,F=1.1,E=3,got=t>F+0.3,f=t-F,hit=t>E&&t<E+0.45;s.street();s.outlaw(98+X,42,{tier:'red',ring:t>1.6&&t<E?(t-1.6)/(E-1.6):null});if(t>=E&&t<E+0.08)s.spr('flash',84+X,31,{flip:true});
  if(t<F){s.spr('berserk',72+X/2,24+Math.round(Math.sin(t*5)))}else if(f<0.3){const k=hcIn(f/0.3);s.spr('berserk',72+X/2-k*(40+X/2),24+k*6)}hcGun(s,'gatling',t>F-0.3&&t<F?0.5*(Math.floor(t*20)%2):0,1,{ang:t>F-0.6&&t<F?t*40:0});if(t>F-0.3&&t<F&&Math.floor(t*20)%2)s.spr('flash',50,32);
  if(got&&t<E){const b=Math.round(Math.sin(t*6));s.px(28,17+b,13,13,'rgba(216,72,58,0.35)');s.spr('berserk',30,19+b);for(let i=0;i<4;i++){const q=(t*1.6+i/4)%1;s.px(24+i*8,30-q*10,1,2,'rgba(232,96,74,'+(1-q)+')')}}   // small red flames lick up
  if(hit)for(let i=0;i<12;i++){const a=i/12*6.283,q=(t-E)/0.45;s.px(34+Math.cos(a)*(4+q*18),23+Math.sin(a)*(4+q*14),2,2,i%2?'#ffe08a':'#d8483a')}
  [0,1,2].forEach(i=>s.spr('heart',(o.touch?60:94)+i*8,45));if(o.touch)s.fireBtn(t>F-0.3&&t<F+0.1,t-F+0.3);if(t<F){if(o.touch){if(t>0.3&&t<0.75)s.tap(76+X/2,28,true,t-0.3);s.aim(76+X/2,28)}else{s.mouse(5,4,'L',t>F-0.3);s.aim(76+X/2,28)}}s.note(t<F?'Shoot it':t<E?'Berserk!':'No damage!',t>E?'#9fe08a':t>F?'#ff9a7a':'#fff8ec',hit?1.2:1)}},
 /* ---- Smoke & Daggers ---- */
 dgThrow:{T:4.8,draw(s,t,o){const X=[66,82,98],i=Math.min(3,Math.floor((t-0.5)/0.9)),f=t-0.5-i*0.9,n=5-Math.max(0,Math.min(3,t>0.5?i+1:0));s.street();X.forEach((x,j)=>{const h=t-0.5-j*0.9-0.1;s.outlaw(x,42+j%2,{tier:['green','blue','green'][j],hit:h>0.25?h-0.25:undefined})});
  X.forEach((x,j)=>{const k=(t-0.5-j*0.9)/0.1;if(k>0){const e=Math.min(1,k),dx=32+(x-38)*e,sag=k>1?Math.min(5,(k-1)*2):0;for(let q=0;q<=14;q++){const u=q/14;s.px(28+(dx-28)*u,37-4*u*e+Math.sin(u*Math.PI)*sag*(1+j*0.4),1,1,'#c9a46a')}if(k<1.1||k<6)s.spr('dagger',dx,31)}});
  const sw=i<3&&t>0.35?Math.max(0,1-Math.abs(f-0.02)/0.13):0;hcGun(s,'daggers',sw,1,{n});const d=i<3&&f>0&&f<0.15;const ax=X[Math.max(0,Math.min(2,i+(f>0.45?1:0)))];if(o.touch)s.tap(ax,32,d,f);else{s.mouse(5,4,'L',d);if(t<2.9)s.aim(ax,32)}s.note((t<0.5?10:10-Math.min(3,i+1))+' daggers left')}},
 dgRetract:{T:5,draw(s,t,o){const R0=1.3,f=t-R0,B=0.35,X=[66,84,104],back=f>0?hcIn(f/B):0;s.street();s.outlaw(84,42,{tier:'blue',hit:f>0.05?f-0.05:undefined});
  // the power-ups on the street: they hop, then all fly to your hands one after another. Dead-eye's is only there if Dead-eye is switched on
  const PU=[['health',62,21],['time',77,13],['star',95,17],['smoke',110,20]];if(o.deadeye)PU[3]=['deadeye',110,20];
  PU.forEach(([kind,x,y],j)=>{const c=(s.art.powerup&&s.art.powerup(kind))||hcSpr('bomb');const u=(f-0.22-j*0.1)/0.5,hop=u>-0.3&&u<0?Math.sin((u+0.3)/0.3*Math.PI)*3:0;if(u>=1)return;const e=u>0?hcIn(u):0,px=x+(28-x)*e,py=y+Math.sin(t*3+j)*1.2*(1-e)-hop+(33-y)*e-Math.sin(e*Math.PI)*6;
   if(u>0)for(let q=1;q<4;q++)s.px(px+q*4,py-q*0.8,2,1,'rgba(255,241,176,'+(0.8-q*0.2)+')');s.spr(c,px-c.width/2,py-c.height/2)});
  s.wall(1);   // you're in cover the whole time
  X.forEach((x,j)=>{if(back<1){const y=j===1?31:28,dx=x-(x-30)*back,dy=y-(y-34)*back,tug=f>-0.15&&f<0?-2:0;for(let q=0;q<=16;q++){const u=q/16;s.px(28+(dx-28)*u,36+(dy-36)*u+Math.sin(u*Math.PI)*2*(1-back),1,1,'#c9a46a')}if(j===1||back>0)s.spr('dagger',dx+tug,dy-1,{flip:back>0})}});
  const got=f>0.7&&f<1.15;hcGun(s,'daggers',(f>0.3&&f<0.5)||got?0.25:0,1,{n:f>B?5:2});if(got)for(let i=0;i<8;i++){const a=i/8*6.283,r=5+(f-0.7)*22;s.px(30+Math.cos(a)*r,34+Math.sin(a)*r*0.8,1,1,'#fff1b0')}
  const d=f>-0.08&&f<0.18;if(o.touch){s.btn('Retract',3,3,38,d);s.tap(24,12,d,f)}else s.key('R',4,3,d);s.note(f<0?'In cover':f>0.9?'Got it all!':'',f>0.9?'#9fe08a':'#fff8ec',f>0.9&&f<1.05?1.3:1)}},
 dgSmoke:{T:5,draw(s,t,o){const A=0.6,B=1.1,C=3,f=t-C,d=t>A-0.05&&t<A+0.2;s.street();s.outlaw(82,42,{tier:'red',pose:t<C?(Math.floor(t*5)%2?'walk1':'walk2'):'aim'});s.outlaw(104,43,{tier:'green',pose:t<C?(Math.floor(t*5+1)%2?'walk1':'walk2'):'aim'});
  if(t>A&&t<C){const k=Math.min(1,(t-A)/(B-A)),x=28+36*k,y=36+7*k-Math.sin(k*Math.PI)*16;s.spr('bomb',x-3,y-7+(t>B&&t<B+0.1?1:0));if(t>B&&Math.floor(t*12)%2){s.px(x+2,y-8,1,1,'#fff1b0');s.px(x+4,y-7,1,1,'#ff9a4a')}}
  if(f>0){const r=Math.min(1,f/0.25);for(let y=0;y<56;y++)for(let x=(y%2);x<120;x+=2)if(Math.hypot(x-64,y-40)<r*130)s.px(x,y,1,1,'rgba(214,207,194,0.8)');s.px(0,0,120,56,'rgba(205,198,186,0.28)');[82,104].forEach((x,i)=>s.spr(s.art.outlaw('red','aim'),x-6,24+i,{tint:'#4a443e'}));if(f<0.12)s.px(0,0,120,56,'rgba(255,255,255,0.6)')}
  hcGun(s,'daggers',t>A&&t<A+0.15?0.8:0,1);if(o.touch){const q=d?1:0;s.px(4,3+q,16,15,'#7a4b22');s.px(5,4+q,14,13,d?'#f2c94c':'#fff8ec');s.spr('bomb',8,6+q);s.tap(13,14,d,t-A)}else s.key('D',4,3,d);s.note(t<A?'':t<B?'Throw':t<C?'Fuse: '+Math.ceil(C-t)+'…':'Time stops!',f>0?'#bfe6f8':'#fff8ec',f>0&&f<0.15?1.3:1)}},
 dgMark:{T:5,draw(s,t,o){const X=[64,82,100],M=[0.6,1.3,2],V=3,f=t-V,fz=t<V;s.street();X.forEach((x,j)=>s.outlaw(x,42+j%2,{tier:['red','green','blue'][j],hit:f>0?f-0.1-j*0.04:undefined}));
  if(fz||f<0.25){const a=fz?1:1-f/0.25;s.g.globalAlpha=a;for(let y=0;y<56;y++)for(let x=(y%2);x<120;x+=2)s.px(x,y,1,1,'rgba(214,207,194,0.75)');s.px(0,0,120,56,'rgba(205,198,186,0.25)');X.forEach((x,i)=>s.spr(s.art.outlaw('red','aim'),x-6,24+i%2,{tint:'#4a443e'}));s.g.globalAlpha=1}
  X.forEach((x,j)=>{const k=t-M[j];if(k>0&&f<0.1){const p=k<0.15?2-k/0.15*2:0,y=32;s.line(x-3-p,y-3-p,x+3+p,y+3+p,'#d6332a',2);s.line(x+3+p,y-3-p,x-3-p,y+3+p,'#d6332a',2)}});
  if(f>=0&&f<0.16)X.forEach((x,j)=>{const k=Math.min(1,f/(0.1+j*0.03));s.spr('dagger',30+(x-36)*k,32);s.px(20+(x-36)*k,33,10,1,'rgba(255,248,236,0.8)')});hcGun(s,'daggers',f>-0.05&&f<0.2?1-Math.abs(f-0.05)*6:0,1,{n:f>0?2:5});
  const j=t<0.95?0:t<1.65?1:2,d=t>M[j]&&t<M[j]+0.15&&t<2.3;if(t<2.5){if(o.touch)s.tap(X[j],32,d,t-M[j]);else s.aim(X[j],32)}if(!o.touch)s.mouse(5,4,'L',d);s.note(fz?(t<M[0]?'Shadows in the smoke':'Marked '+M.filter(m=>t>m).length):'All at once!',fz?'#fff8ec':'#f2c94c',f>0&&f<0.15?1.3:1)}},
 /* ---- swapping ---- */
 swap:{T:4.4,draw(s,t,o){const A=1,B=3.1,d=(t>A-0.05&&t<A+0.18)||(t>B-0.05&&t<B+0.18),sec=t>A+0.14&&t<B+0.14,w=sec?o.other:o.w,k=t>=B?t-B:t-A,out=k<0?1:k<0.14?1-hcIn(k/0.14):(k-0.14)/0.28,nm=o.names[w];s.street();
  // with daggers, one is stuck in him the whole time: his legs go, but he gets nowhere, whichever weapon is in your hands
  if(o.w==='daggers'){s.outlaw(98,42,{tier:'red',pose:Math.floor(t*6)%2?'walk1':'walk2'});for(let q=0;q<=16;q++){const u=q/16;s.px(28+66*u,(sec?56:37)+((33-(sec?56:37))*u)+Math.sin(u*Math.PI)*3,1,1,'#c9a46a')}s.spr('dagger',86,31)}else s.outlaw(98,42,{tier:'red',pose:'stand'});
  if(k>0.08&&k<0.22)for(let i=0;i<4;i++)s.px(18+i*7,28+i%2*5,1,20,'rgba(255,248,236,0.55)');   // speed lines as one goes down and the other comes up
  hcGun(s,w,0,Math.min(1,out),w==='gatling'?{ang:0}:w==='daggers'?{n:4}:{});if(o.touch){const lab=o.names[sec?o.w:o.other];s.btn('⇄ '+lab,62,3,56,d);s.tap(90,12,d,t<2?t-A:t-B)}else{s.key('Q',4,3,d);s.note(nm,'#fff8ec',k>0.14&&k<0.3?1.25:1)}if(o.touch)s.word(nm,32,12,16,'#4a2c14',{big:1,pop:k>0.14&&k<0.3?1.25:1})}}
};

/* ------------------------------------------------------ THE CARDS ------------------------------------------------------ */
/**
 * HC_CARDS: each weapon's panels, in order: [panel, title, words for keyboard + mouse, words for touch]. Two lines at most.
 * `solo` (six-shooters) replaces the last panel when you carry only one weapon, since there's nothing to swap to.
 */
const HC_SWAP=['swap','Swap weapons','Press Q, 1 or 2, or roll the wheel.\nYour other weapon keeps its ammo.','Tap the swap button by your ammo.\nYour other weapon keeps its ammo.'];
const HC_CARDS={
 six:{name:'Six-shooters',solo:['aim','Aim','Move the mouse to aim\nwhere you want to shoot.','Tap right on an outlaw.\nYour shot lands where you tap.'],panels:[
  ['out','Pop out to shoot','Press W. You can only shoot out of cover,\nbut outlaws can hit you too.','Tap Pop out. You can only shoot out of\ncover, but outlaws can hit you too.'],
  ['one','Fire one gun','Hold A (left gun) or D (right gun) and click.\nEach shot uses a bullet.','Tap an outlaw. Your guns take turns:\nleft, right, left.'],
  ['both','Fire both guns','Hold A + D and click.\nBoth guns fire for double damage.','Tap with two fingers.\nBoth guns fire for double damage.'],
  ['rel6','Reload','Press R for both guns. For just one,\nhold A or D and right-click.','Tap either cylinder.\nBoth guns reload together.'],
  ['duck','Duck into cover','Press W again before his ring closes.\nBehind cover, shots can\'t hurt you.','Tap Hide before his ring closes.\nBehind cover, shots can\'t hurt you.'],HC_SWAP]},
 shotgun:{name:'Shotgun',panels:[
  ['pop','Pop out, duck back','Press W to pop out and shoot. Press it\nagain before his ring closes.','Tap Pop out to shoot. Tap Hide\nbefore his ring closes.'],
  ['sgFire','Fire a shell','Click to fire. You get 2 shells,\nand each blast does 2 damage.','Tap to fire. You get 2 shells,\nand each blast does 2 damage.'],
  ['sgSpread','Catch a crowd','The blast hits everyone inside the circle.\nWait until two stand close.','The blast hits everyone around your tap.\nWait until two stand close.'],
  ['sgHostage','Mind the hostages','The circle hits them too.\nWait until they\'re clear of it.','The blast hits them too.\nTap well clear of them.'],
  ['sgReload','Reload two shells','Press R or right-click. They go in one at a\ntime. When she\'s empty, it\'s automatic.','Tap Reload. They go in one at a time.\nWhen she\'s empty, it\'s automatic.'],HC_SWAP]},
 rifle:{name:'Rifle',panels:[
  ['pop','Pop out, duck back','Press W to pop out and shoot. Press it\nagain before his ring closes.','Tap Pop out to shoot. Tap Hide\nbefore his ring closes.'],
  ['rfBolt','Wait for the bolt','Click to fire: 3 damage. Then wait for the\ngold ring before you fire again.','Tap to fire: 3 damage. Then wait for the\ngold ring before you fire again.'],
  ['rfScope','Use the scope','Hold to look down it, let go to fire on green.\nYour arms tire: press D to lower it.','Hold and drag to aim, lift to fire on green.\nYour arms tire: tap Lower scope to rest.'],
  ['rfLine','Two with one bullet','The bullet goes right through.\nWait until they line up.','The bullet goes right through.\nWait until they line up.'],
  ['rfReload','Reload five rounds','Press R or right-click. They go in one by\none. When she\'s empty, it\'s automatic.','Tap Reload. They go in one by one.\nWhen she\'s empty, it\'s automatic.'],HC_SWAP]},
 bow:{name:'Bow',panels:[
  ['pop','Pop out, duck back','Press W to pop out and shoot. Press it\nagain before his ring closes.','Tap Pop out to shoot. Tap Hide\nbefore his ring closes.'],
  ['bwDraw','Hold to draw','Hold the mouse button. The longer you\nhold, the harder it hits: ×1, ×2, ×3.','Hold your finger down. The longer you\nhold, the harder it hits: ×1, ×2, ×3.'],
  ['bwLoose','Let go to fire','A quick click is a ×1 shot. ×2 stuns him:\nfor 3 seconds he can\'t move or shoot.','A quick tap is a ×1 shot. ×2 stuns him:\nfor 3 seconds he can\'t move or shoot.'],
  ['bwLine','Full draw goes through','A ×3 arrow pierces everyone in a line,\nand stuns whoever\'s still standing.','A ×3 arrow pierces everyone in a line,\nand stuns whoever\'s still standing.'],
  ['bwCover','Draw behind cover','Hold to draw in cover, press W to pop out\nstill holding, then let go.','Hold to draw in cover, tap Pop out with\nyour other hand, then lift.'],HC_SWAP]},
 gatling:{name:'Gatling gun',panels:[
  ['gtPop','No cover while firing','Firing pulls you out of cover. To duck,\nlet go of the button first, then press W.','Firing pulls you out of cover. To duck,\nlift off FIRE first, then tap Hide.'],
  ['gtSpin','Hold to spin up','Hold the mouse button. After a second of\nspinning she fires 10 rounds a second.','Hold FIRE. Its ring fills as she spins up.\nWhen it turns gold, the bullets start.'],
  ['gtSweep','The ring follows your aim','Put the crosshair anywhere. The gold ring\nchases it, and your bullets hit the ring.','Tap or drag to put the crosshair anywhere.\nThe gold ring chases it. Bullets hit the ring.'],
  ['gtHeat','Watch the heat','Let go past halfway so she can cool. At the\ntop she locks until she\'s stone cold.','Lift past halfway so she can cool. At the\ntop she locks until she\'s stone cold.'],
  ['gtBerserk','Berserk','Shoot the red face. Each one takes a hit\nfor you, and you can hold up to three.','Shoot the red face. Each one takes a hit\nfor you, and you can hold up to three.'],HC_SWAP]},
 daggers:{name:'Smoke & Daggers',short:'Daggers',tip:'Daggers show shadows\nin Dirty Dan\'s smoke.',panels:[
  ['pop','Pop out, duck back','Press W to pop out and throw. Press it\nagain before his ring closes.','Tap Pop out to throw. Tap Hide\nbefore his ring closes.'],
  ['dgThrow','Throw daggers','Click to throw. You have 10, each on a\nrope. A hit pins him in place.','Tap to throw. You have 10, each on a\nrope. A hit pins him in place.'],
  ['dgRetract','Pull it all back','Press R, even in cover. Your daggers and\nevery power-up on screen fly to you.','Tap Retract, even in cover. Your daggers\nand every power-up on screen fly to you.'],
  ['dgSmoke','Throw a smoke bomb','Press D or click the bomb button. Two\nseconds later, time stops for 3 seconds.','Tap the bomb button. Two seconds later,\ntime stops for 3 seconds.'],
  ['dgMark','Mark them in the smoke','While the smoke is out, click the shadows to\nmark them. Then the daggers all fly at once.','While the smoke is out, tap the shadows to\nmark them. Then the daggers all fly at once.'],
  ['swap','Swap weapons','Daggers stay stuck after you swap. Pinned\noutlaws can\'t move, and bosses stay slow.','Daggers stay stuck after you swap. Pinned\noutlaws can\'t move, and bosses stay slow.']]}};
const HC_NAMES=Object.fromEntries(Object.entries(HC_CARDS).map(([k,c])=>[k,c.short||c.name]));

/**
 * HowToCards: the screen itself (960 × 540).
 * The adapter it's given: {art: {outlaw(tier, pose), hostage(), powerup(kind)}, font: the Western font's name}.
 *   open(weapons, {touch, deadeye, cur})  weapons = the one or two you carry; deadeye = is Dead-eye switched on; cur = the card to start on
 *   draw(g)          draws one frame              press(x, y)   a click or tap: 'tab', 'back', 'close' or null
 *   swap(i)          turns to card i (or the other one): Q, 1, 2, a swipe or a tap on a tab
 *   panel(g, weapon, i, t, touch, other)  draws one animation on its own (240 × 112), for the Review Hub or a pause menu
 */
class HowToCards{
 constructor(ad){this.ad=ad;this.stage=new HcStage(ad.art);this.clock=()=>performance.now()/1000}
 open(weapons,o={}){Object.assign(this,{ws:weapons.slice(0,2),cur:0,touch:!!o.touch,deadeye:!!o.deadeye,t0:this.clock(),turnT:-9,dir:1,shotT:-9,closed:false,puffs:[],sign:o.sign||'Shoot to ride!',title:o.title||'How to Shoot',flip:o.flip||['Swipe to see your other weapon','Q, 1 or 2: your other weapon'],one:!!o.one,at:0,back:{x:60,y:477,w:104,h:38},backT:-9});this.cur=Math.max(0,Math.min(this.ws.length-1,o.cur||0))}
 /** The panels weapon w shows now (the six-shooters swap their last one for "Aim" if they're all you carry). */
 panels(w,solo){const c=HC_CARDS[w],P=c.panels.slice();if(solo){if(c.solo){P.pop();P.splice(1,0,c.solo)}else if(!c.keep)P.pop()}return P}   // (keep: a card whose last panel isn't about swapping weapons)
 swap(i){if(this.ws.length<2)return;i=i==null?1-this.cur:i;if(i===this.cur||!this.ws[i])return;this.at=0;this.dir=i>this.cur?1:-1;this.cur=i;this.turnT=this.clock()}
 /** One animation at (0, 0), 240 × 112, its words on top. */
 panel(g,w,id,t,touch,other){const P=HC_PANELS[id],s=this.stage,tt=((t%P.T)+P.T)%P.T;s.words=[];s.overs=[];s.sx=s.sy=0;s.g.clearRect(0,0,120,56);P.draw(s,tt,{w,other:other||(w==='six'?'shotgun':'six'),touch,names:HC_NAMES,deadeye:this.deadeye});
  g.save();g.beginPath();g.rect(0,0,240,112);g.clip();g.imageSmoothingEnabled=false;g.fillStyle='#d3a86e';g.fillRect(0,0,240,112);g.drawImage(s.c,s.sx*2,s.sy*2,240,112);for(const f of s.overs)f(g);
  for(const q of s.words){g.save();g.translate(q.x,q.y);g.scale(q.pop,q.pop);g.font=q.big?q.size+'px '+this.ad.font:'800 '+q.size+'px system-ui,-apple-system,sans-serif';g.textAlign=q.al;g.textBaseline='middle';if(q.big&&q.col!=='#4a2c14'){g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#fff8ec';g.strokeText(q.t,0,0)}g.fillStyle=q.col;g.fillText(q.t,0,0);g.restore()}
  const fade=Math.max(0,1-tt/0.15,1-(P.T-tt)/0.15);if(fade>0){g.fillStyle='rgba(246,236,210,'+fade+')';g.fillRect(0,0,240,112)}g.restore()}
 /* --- drawing helpers: a rounded box path, Western text, plain text --- */
 rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
 T(g,t,x,y,s,c,al){g.font=s+'px '+this.ad.font;g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)}
 S(g,t,x,y,s,c,al,w){g.font=(w||600)+' '+s+'px system-ui,-apple-system,sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)}
 tabs(){return this.ws.length<2?[]:this.ws.map((w,i)=>({w,i,x:264+i*220,y:66,ww:212,h:34}))}
 /** The screen: the paper, title, your weapons' tabs, six panels (they slide and settle when you turn a card), the sign. */
 draw(g){if(this.one){this.drawOne(g);return}const t=this.clock(),k=Math.min(1,(t-this.turnT)/0.32),w=this.ws[this.cur],two=this.ws.length>1;g.save();g.fillStyle='rgba(20,10,4,0.62)';g.fillRect(0,0,960,540);
  this.rr(g,40,14,880,512,24);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();this.T(g,two||this.title!=='How to Shoot'?this.title:this.title+': '+HC_CARDS[w].name,480,two?43:56,two?28:32,'#4a2c14');
  for(const q of this.tabs()){const on=q.i===this.cur,sq=on&&k<1?Math.sin(k*Math.PI)*4:0,y=q.y-(on?3:0)-sq;this.rr(g,q.x-sq/2,y,q.ww+sq,q.h+(on?3:0)+sq,10);g.fillStyle=on?'#7a4b22':'#e9d6ac';g.fill();g.lineWidth=2.5;g.strokeStyle=on?'#4a2c14':'#c9a46a';g.stroke();
   if(!this.touch){this.rr(g,q.x+9,y+8,20,19,4);g.fillStyle=on?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=1.5;g.strokeStyle='#4a2c14';g.stroke();this.S(g,String(q.i+1),q.x+19,y+18,12,'#2b1d14','center',900)}this.T(g,HC_CARDS[q.w].name,q.x+q.ww/2+(this.touch?0:10),y+19,17,on?'#fff1b0':'#7a4b22')}
  const P=this.panels(w,!two),slide=(1-hcBack(k))*this.dir*60;g.save();g.beginPath();g.rect(44,104,872,370);g.clip();g.globalAlpha=Math.min(1,k*2);
  P.forEach(([id,ti,pc,mb],i)=>{const d=Math.max(0,1-Math.min(1,(t-this.turnT-i*0.03)/0.3)),x=62+(i%3)*282+d*d*this.dir*50,y=106+Math.floor(i/3)*184;this.rr(g,x,y,272,178,14);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#c9a46a';g.stroke();
   g.save();g.translate(Math.round(x+16),y+9);this.panel(g,w,id,t-this.t0+i*0.6,this.touch,this.ws[1-this.cur]);g.restore();this.T(g,ti,x+136,y+133,16,'#4a2c14');(this.touch?mb:pc).split('\n').forEach((l,j)=>this.S(g,l,x+136,y+151+j*14,12,'#7a5a3a'))});g.restore();
  // along the bottom: Back (always the bottom left corner) and the weapon's tip, the sign (middle), and the other keys (right)
  const bk=this.back,bp=t-(this.backT||-9)<0.12?2:0;this.rr(g,bk.x,bk.y+bp,bk.w,bk.h,18);g.fillStyle=bp?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();this.T(g,'Back',bk.x+bk.w/2,bk.y+bp+19,18,'#4a2c14');
  this.S(g,this.touch?'Pause: top right':'Pause: P or Esc',894,two?500:492,12,'#9a5a2a','right',700);(HC_CARDS[w].tip||'').split('\n').forEach((l,i)=>this.S(g,l,176,487+i*15,12,'#7a5a3a','left',700));if(this.deadeye)this.S(g,this.touch?'Dead-eye: tap the blue bar':'Dead-eye: hold Space',894,two?515:508,12,'#2f5a94','right',800);
  if(two)this.S(g,this.touch?this.flip[0]:this.flip[1],894,485,12,'#9a5a2a','right',700);
  const h=t-this.shotT,hit=h<1.2,ang=(hit?Math.sin(h*14)*0.2*Math.exp(-h*2.5):Math.sin(t*2.4)*0.02),drop=hit&&h>0.7?Math.min(90,(h-0.7)*320):0;g.save();g.translate(480,476+drop);g.rotate(ang);g.fillStyle='#4a2c14';g.fillRect(-80,-6,3,10);g.fillRect(77,-6,3,10);this.rr(g,-118,3,236,32,6);g.fillStyle='#a06a35';g.fill();g.lineWidth=3;g.strokeStyle='#4a2c14';g.stroke();g.fillStyle='#7a4b22';g.fillRect(-114,12,228,2);g.fillRect(-114,25,228,2);
  for(const bx of[-98,98])for(const[c,r]of[['#fff8ec',11],['#d6332a',8],['#fff8ec',5],['#d6332a',2.2]]){g.fillStyle=c;g.beginPath();g.arc(bx,19,r,0,7);g.fill()}this.T(g,this.sign||'Shoot to ride!',0,20,16,'#fff1b0');if(hit){g.fillStyle='#2b1d14';g.beginPath();g.arc(this.holeX||0,19,3.5,0,7);g.fill()}g.restore();
  this.puffs=(this.puffs||[]).filter(p=>t-p.t<0.4);for(const p of this.puffs){const a=(t-p.t)/0.4;g.globalAlpha=1-a;if(a<0.2){g.fillStyle='#fff1b0';g.beginPath();g.arc(p.x,p.y,10,0,7);g.fill()}g.fillStyle='#9a7850';for(let i=0;i<5;i++){const an=i*1.26;g.fillRect(Math.round(p.x+Math.cos(an)*(4+a*14))-2,Math.round(p.y+Math.sin(an)*(4+a*14)-a*8)-2,5,5)}g.globalAlpha=1}
  if(hit&&h>1.05)this.closed=true;g.restore()}
 /* --- one at a time: for a phone held upright, where six panels would be far too small to read --- */
 /** Every panel of every card in one row: [{w: card, i: which panel, p: its words}]. */
 get row(){return this.ws.flatMap((w,c)=>this.panels(w,this.ws.length<2).map((p,i)=>({w,c,i,p})))}
 /** Where you are in that row, and a step along it (d = 1 or -1). Returns false at either end. */
 get where(){return Math.max(0,this.row.findIndex(q=>q.c===this.cur&&q.i===this.at))}
 step(d){const q=this.row[this.where+d];if(!q)return false;this.cur=q.c;this.at=q.i;this.dir=d;this.turnT=this.clock();return true}
 /** The panel you're on, filling the picture, with its title and a dot for each one. Its words go underneath, in the game's big buttons. */
 drawOne(g){const t=this.clock(),R=this.row,n=this.where,q=R[n],k=Math.min(1,(t-this.turnT)/0.28);g.save();g.fillStyle='#f6ecd2';g.fillRect(0,0,960,540);g.save();g.translate((1-hcBack(k))*this.dir*120,0);g.globalAlpha=Math.min(1,k*2);g.save();g.translate(36,14);g.scale(3.7,3.7);this.panel(g,q.w,q.p[0],t-this.t0,this.touch);g.restore();g.lineWidth=5;g.strokeStyle='#7a4b22';g.strokeRect(36,14,888,414);this.T(g,q.p[1],480,466,46,'#4a2c14');g.restore();
  R.forEach((_,i)=>{const on=i===n;g.fillStyle=on?'#c23b22':'#c9a46a';g.fillRect(480+(i-(R.length-1)/2)*34-(on?9:6),on?508:511,on?18:12,on?18:12)});g.restore()}
 press(x,y){if(this.one){if(!this.step(1))this.closed=true;return 'tab'}const b=this.back;if(x>=b.x-6&&x<=b.x+b.w+6&&y>=b.y-6&&y<=b.y+b.h+10){this.backT=this.clock();return 'back'}const q=this.tabs().find(q=>x>=q.x&&x<=q.x+q.ww&&y>=q.y-4&&y<=q.y+q.h+4);if(q){this.swap(q.i);return 'tab'}if(x>360&&x<600&&y>474&&y<516&&this.clock()-this.shotT>1.2){this.shotT=this.clock();this.holeX=Math.max(-80,Math.min(80,x-480));return 'close'}(this.puffs=this.puffs||[]).push({x,y,t:this.clock()});return null}
}

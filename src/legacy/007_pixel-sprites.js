/* ---------- pixel sprites ---------- */
/**
 * PIXEL SPRITES — every character, building and prop is drawn here from code, once at start-up, as tiny pixel art
 * (an outlaw is 12 × 18 pixels), then scaled up when drawn. No image files.
 * mkS(w, h, fn): makes a w × h picture; fn gets R(x, y, w, h, colour) to fill blocks of pixels (and g, the canvas).
 */
function mkS(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');const R=(x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(x,y,ww,hh)};fn(R,g);return c}
/**
 * Draws a person (12 × 18 pixels) with R, at offset (ox, oy), from a description o (colours and extras) and a pose:
 * 'stand', 'walk1' / 'walk2' (legs apart), 'aim' (arms raised with guns), 'hands' (hands up).
 * Built in layers: legs and boots (or a dress), coat, shirt and vest, armour, apron, badge, belt and buckle, arms (and
 * guns) for the pose, the face (eyes, or closed eyes), anything held (a ticket, a bottle), bandana / beard / moustache,
 * hair, then the hat (cap, bonnet, or a hat with a band and brim; o.wide = a ten-gallon).
 * Any part whose colour isn't given is simply not drawn, so one function makes everyone.
 */
function ch(R,o,pose,ox,oy){const P=(x,y,w,h,c)=>{if(c)R(ox+x,oy+y,w,h,c)};const sk=o.skin||'#e8b48a',dk='#2b1d14',sl=o.sleeve||o.shirt;
if(o.dress){P(3,12,6,1,o.pants);P(2,13,8,2,o.pants);P(2,15,8,2,o.pants2||o.pants);P(3,17,2,1,o.boots);P(7,17,2,1,o.boots)}
else{const L={walk1:[2,8,1,8],walk2:[4,6,3,6]}[pose]||[3,7,2,7];P(L[0],12,2,4,o.pants);P(L[1],12,2,4,o.pants);P(L[2],16,3,2,o.boots);P(L[3],16,3,2,o.boots)}
if(o.coat){P(2,6,1,8,o.coat);P(9,6,1,8,o.coat)}
P(3,6,6,5,o.shirt);if(o.vest){P(3,6,1,5,o.vest);P(8,6,1,5,o.vest)}if(o.coat){P(3,6,1,6,o.coat);P(8,6,1,6,o.coat)}
if(o.armor){P(4,6,4,4,o.armor);P(4,7,1,1,'#c9ced6');P(7,7,1,1,'#c9ced6')}
if(o.apron)P(4,8,4,7,'#efe9dc');if(o.badge)P(4,7,1,1,'#f2c94c');if(o.buttons){P(5,7,1,1,'#f2c94c');P(5,9,1,1,'#f2c94c')}
if(!o.dress){P(3,11,6,1,o.belt||dk);P(5,11,2,1,o.buckle||'#e0b33a')}else P(3,11,6,1,o.shirt);
if(pose==='hands'){P(2,2,1,4,sl);P(9,2,1,4,sl);P(2,1,1,1,sk);P(9,1,1,1,sk)}
else{const up=pose==='aim';if(up){P(2,6,1,2,sl);P(9,6,1,2,sl);P(1,7,1,1,sl);P(10,7,1,1,sl);P(1,8,1,1,sk);P(10,8,1,1,sk);if(o.gun!==false){P(0,8,1,1,'#6b727c');P(11,8,1,1,'#6b727c')}}
 else{P(2,6,1,4,sl);P(9,6,1,4,sl);P(2,10,1,1,sk);P(9,10,1,1,sk);if(o.gun!==false){P(0,10,2,1,'#6b727c');P(2,11,1,1,'#6e4420');P(10,10,2,1,'#6b727c');P(9,11,1,1,'#6e4420')}}}
P(3,3,6,3,sk);if(o.closed){P(3,4,2,1,'#c98a5a');P(7,4,2,1,'#c98a5a')}else{P(4,4,1,1,dk);P(7,4,1,1,dk)}if(o.ticket)P(10,9,2,2,'#ffffff');if(o.bottle){P(10,7,1,4,'#3a8a3a');P(10,6,1,1,'#c9e8c0')}if(o.brow){P(4,3,1,1,dk);P(7,3,1,1,dk)}
if(o.mask){P(3,5,6,1,o.mask);P(5,6,2,1,o.mask)}if(o.beard){P(3,5,6,1,o.beard);P(4,6,4,2,o.beard)}if(o.stache)P(4,5,4,1,o.stache);
if(o.hair){P(3,3,1,3,o.hair);P(8,3,1,3,o.hair)}if(o.hairTop&&!o.hat&&!o.cap&&!o.bonnet){P(3,2,6,1,o.hairTop);P(2,3,1,2,o.hairTop);P(9,3,1,2,o.hairTop);P(3,3,1,1,o.hairTop);P(8,3,1,1,o.hairTop);P(4,1,4,1,o.hairTop)}
if(o.cap){P(4,1,4,2,o.hat);P(3,2,6,1,o.band||o.hat)}else if(o.bonnet){P(3,1,6,2,o.hat);P(2,2,1,3,o.hat);P(9,2,1,3,o.hat)}
else if(o.hat){P(4,0,4,2,o.hat);P(4,1,4,1,o.band||o.hat);P(o.wide?0:1,2,o.wide?12:10,1,o.brim||o.hat)}}
/** Small pixel-art pieces used inside bigger pictures: a crate, a heart, a star. */
function crate(R,x,y){R(x,y,8,8,'#a06a35');R(x,y,8,1,'#7a4b22');R(x,y+7,8,1,'#7a4b22');R(x,y,1,8,'#7a4b22');R(x+7,y,1,8,'#7a4b22');for(let i=1;i<7;i++)R(x+i,y+i,1,1,'#7a4b22')}
function heart(R,x,y,c){[[1,0,2,1],[4,0,2,1],[0,1,7,2],[1,3,5,1],[2,4,3,1],[3,5,1,1]].forEach(r=>R(x+r[0],y+r[1],r[2],r[3],c))}
function star(R,x,y){[[3,0,1,1],[2,1,3,1],[0,2,7,1],[1,3,5,1],[1,4,2,1],[4,4,2,1],[0,5,1,1],[6,5,1,1]].forEach(r=>R(x+r[0],y+r[1],r[2],r[3],'#e0b33a'))}
/** Building materials: wooden planks with lines (b = base colour, l = line colour, st = spacing), a window, bricks, stone. */
function planks(R,x,y,w,h,b,l,st){R(x,y,w,h,b);for(let yy=y+(st||3)-1;yy<y+h;yy+=(st||3))R(x,yy,w,1,l)}
function win(R,x,y,w,h){R(x,y,w,h,'#3a2414');R(x+1,y+1,w-2,h-2,'#2b3a4a');R(x+1,y+1,2,1,'#8fb0d0');R(x+(w>>1),y+1,1,h-2,'#3a2414');R(x+1,y+(h>>1),w-2,1,'#3a2414')}
function bricks(R,x,y,w,h,b,m){R(x,y,w,h,b);for(let r=0;r*3<h;r++){const yy=y+r*3;if(yy+2<y+h)R(x,yy+2,w,1,m);for(let xx=x+(r%2?2:0);xx<x+w;xx+=5)R(xx,yy,1,Math.min(2,y+h-yy),m)}}
function stone(R,x,y,w,h){R(x,y,w,h,'#9a948a');for(let r=0;r*4<h;r++){const yy=y+r*4;if(yy+3<y+h)R(x,yy+3,w,1,'#7a756c');for(let xx=x+(r%2?3:0);xx<x+w;xx+=6)R(xx,yy,1,Math.min(3,y+h-yy),'#7a756c');R(x,yy,w,1,'#aaa498')}}
/** A filled pixel circle at (cx, cy), radius r (with an optional ring colour). */
function circ(R,cx,cy,r,f,ring){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const d=dx*dx+dy*dy;if(d<=r*r+r*0.6)R(cx+dx,cy+dy,1,1,d>(r-1)*(r-1)?ring:f)}}

/** Each outlaw colour's outfit (hat, band, shirt, vest, trousers, boots, bandana...), for ch(). */
const TIERS={yellow:{hat:'#7a4b22',band:'#c23b22',shirt:'#f2c94c',vest:'#c98a1c',pants:'#4a3b30',boots:'#2b1d14',mask:'#d6332a',brow:1},green:{hat:'#3a5a2a',band:'#2b1d14',shirt:'#5a9a40',vest:'#3d6a2c',pants:'#4a3b30',boots:'#2b1d14',mask:'#2f4a22'},blue:{hat:'#24406e',band:'#c9a46a',shirt:'#3f72c0',vest:'#24406e',pants:'#3a3330',boots:'#1a1a1a',mask:'#1f3358',brow:1},red:{hat:'#2b2b2b',band:'#b83a30',shirt:'#c0392b',vest:'#3a3a3a',pants:'#3a2a24',boots:'#1a1a1a',mask:'#7a1c16',brow:1},orange:{hat:'#6e4420',band:'#2b1d14',shirt:'#e8862a',vest:'#8a5a2b',pants:'#4a3b30',boots:'#2b1d14',mask:'#a0521c'},purple:{hat:'#3a1f52',band:'#d4af37',shirt:'#8e44ad',vest:'#5b2c6f',pants:'#3a2a3a',boots:'#1a1a1a',mask:'#4a235a',brow:1}};
/** The townspeople's outfits (the bonneted lady, the shopkeeper...). */
const CIVS=[{bonnet:1,hat:'#d98aa8',shirt:'#f0c0d0',dress:1,pants:'#d98aa8',pants2:'#c97898',boots:'#4a2c14',hair:'#7a4b22',gun:false},{hat:'#4a3a2a',shirt:'#e8dcc0',apron:1,pants:'#5a4a3a',boots:'#2b1d14',stache:'#5a3a1c',gun:false},{hat:'#8a7a5a',shirt:'#b5653f',beard:'#e8e8e8',pants:'#4a5a7a',boots:'#3a2414',gun:false}];
/** THE BOSS TABLE — for each of the nine bosses: name, bounty, crimes (for the Wanted poster and Journal), outfit (o), and any extra pixels (ex). */
const BOSSDEF=[
{name:'Mad Dog McCrae',bounty:500,crimes:'Bank robbery, horse theft and shooting up the saloon piano.',o:{hat:'#1a1a1a',band:'#b83a30',shirt:'#5a1a16',coat:'#1f1f1f',pants:'#2b2b2b',boots:'#111',mask:'#b83a30',brow:1}},
{name:'Long Rifle Lou',bounty:750,crimes:'Ambushing stagecoaches from a mile away.',o:{hat:'#c9a46a',band:'#5a3a1c',shirt:'#6b7a3a',vest:'#5a3a1c',pants:'#4a3b30',boots:'#2b1d14',stache:'#5a3a1c',gun:false},ex:R=>{R(1,12,4,1,'#6e4420');R(5,12,11,1,'#555c66')}},
{name:'Silas Crow',bounty:1000,crimes:'Holding the bell tower and terrorizing the town square.',o:{hat:'#1a1a1a',band:'#6a3a8a',shirt:'#3a2a4a',coat:'#1a1a1a',pants:'#2b2b2b',boots:'#111',skin:'#e8d0b8',brow:1},ex:R=>R(10,0,1,3,'#ffffff')},
{name:'Deputy Dunn',bounty:1250,crimes:'Taking bribes and selling out the sheriff.',o:{hat:'#7a5a3a',band:'#3a2414',shirt:'#d9c7a0',vest:'#6e4420',pants:'#4a5a7a',boots:'#3a2414',badge:1,stache:'#4a2c14',brow:1}},
{name:'Cattle Baron Hoss',bounty:1500,crimes:'Rustling every head of cattle in the county.',o:{hat:'#efe9dc',band:'#8a5a2b',wide:1,shirt:'#8a3a2a',vest:'#3a2414',pants:'#5a4a3a',boots:'#4a2c14',stache:'#d0c8b8',buckle:'#f2c94c'},ex:R=>{R(12,12,4,1,'#d9b77e');R(12,16,4,1,'#d9b77e');R(12,12,1,5,'#d9b77e');R(15,12,1,5,'#d9b77e')}},
{name:'The Conductor',bounty:2000,crimes:'Hijacking the Gold Line and its whole payroll.',o:{cap:1,hat:'#1f2f4f',band:'#111',shirt:'#24365e',coat:'#1f2f4f',buttons:1,pants:'#1f2f4f',boots:'#111',stache:'#3a3a3a',gun:false},ex:R=>{R(0,12,4,1,'#6e4420');R(4,12,12,1,'#555c66');R(6,13,10,1,'#3a3f46')}},
{name:'Lily the Card Sharp',bounty:2500,crimes:'Cheating at cards and robbing the passengers blind.',o:{hat:'#5a2a6a',band:'#d9a0e0',shirt:'#8a3aa0',dress:1,pants:'#6a2a80',pants2:'#5a2070',boots:'#1a1a1a',hair:'#3a2414'},ex:R=>{R(10,0,1,3,'#d9a0e0');R(13,8,2,3,'#ffffff');R(13,9,1,1,'#c0392b')}},
{name:'Pinhead Larry',bounty:3000,crimes:'Blowing up three bridges and a gold mine.',o:{hat:'#7a5a3a',band:'#3a2414',shirt:'#b5653f',vest:'#4a2c14',pants:'#4a3b30',boots:'#2b1d14',beard:'#7a3a1a',gun:false},ex:R=>{R(6,3,4,1,'#7fc8e0');R(12,9,1,3,'#d6332a');R(13,9,1,3,'#c0392b');R(13,8,1,1,'#555');R(14,7,1,1,'#f2c94c')}},
{name:'Dirty Dan',bounty:5000,crimes:'Leader of the whole outlaw gang. Wanted in four territories.',o:{hat:'#2b2b2b',band:'#f2c94c',shirt:'#5a1a16',armor:'#8a9099',coat:'#9a2a22',pants:'#2b2b2b',boots:'#111',mask:'#2b2b2b',brow:1,buckle:'#f2c94c'}}];

/* buildings: draw functions + metadata (pixel units) */
/** THE BUILDINGS — for each: size in pixels (w, h), its sign (position, size, text, colour), windows and doors (positions and sizes; these become spawn points). */
const BLD={
saloon:{w:64,h:56,sign:[17,6,30,7,'Saloon','#f6e7c8'],win:[[10,17,9,8],[27,17,10,8],[45,17,9,8],[9,33,10,10],[45,33,10,10]],door:[[26,33,12,19]],d:R=>{planks(R,4,14,56,38,'#a8743f','#96652f');planks(R,14,4,36,10,'#a8743f','#96652f');R(14,4,36,1,'#6e4420');R(4,14,10,1,'#6e4420');R(50,14,10,1,'#6e4420');R(17,6,30,7,'#5a3a1c');R(18,7,28,5,'#6e4420');win(R,10,17,9,8);win(R,27,17,10,8);win(R,45,17,9,8);R(2,24,60,1,'#7a4b22');for(let x=2;x<62;x+=3)R(x,25,1,2,'#7a4b22');R(2,27,60,2,'#6e4420');R(6,29,52,2,'#7a4b22');R(4,29,2,23,'#6e4420');R(58,29,2,23,'#6e4420');win(R,9,33,10,10);win(R,45,33,10,10);R(26,33,12,19,'#2b1d14');R(26,37,5,8,'#c49a5e');R(33,37,5,8,'#c49a5e');[39,42].forEach(y=>{R(26,y,5,1,'#8a5a2b');R(33,y,5,1,'#8a5a2b')});R(22,34,2,3,'#f2c94c');R(40,34,2,3,'#f2c94c');R(0,52,64,4,'#7a4b22');R(0,53,64,1,'#6e4420');for(let x=0;x<64;x+=6)R(x,52,1,4,'#5a3a1c')}},
bank:{w:64,h:56,sign:[18,13,28,6,'Bank','#f2c94c'],win:[[14,22,10,14],[40,22,10,14]],door:[[28,30,8,20]],d:R=>{R(24,0,16,2,'#d9c7a0');R(20,2,24,4,'#d9c7a0');R(2,6,60,4,'#d9c7a0');R(2,10,60,1,'#a8946a');bricks(R,4,11,56,41,'#b5653f','#8a4a2f');R(18,13,28,6,'#2b2b2b');R(19,14,26,4,'#3a3a3a');[8,53].forEach(x=>{R(x,21,3,28,'#ece2c8');R(x+2,21,1,28,'#c9b89a');R(x-1,20,5,1,'#d9c7a0');R(x-1,49,5,2,'#d9c7a0')});[14,40].forEach(x=>{R(x,22,10,14,'#3a2414');R(x+1,23,8,12,'#2b3a4a');for(let xx=x+2;xx<x+9;xx+=2)R(xx,23,1,12,'#1a1a1a')});R(28,30,8,20,'#4a2c14');R(29,29,6,1,'#4a2c14');R(30,28,4,1,'#4a2c14');R(32,30,1,20,'#2b1d14');R(31,40,1,1,'#f2c94c');R(33,40,1,1,'#f2c94c');R(24,50,16,2,'#c9c0b0');R(22,52,20,2,'#b0a898');R(0,54,64,2,'#9a9488')}},
store:{w:64,h:56,sign:[8,8,48,7,'General Store','#4a2c14'],win:[[10,18,10,8],[44,18,10,8],[8,36,14,12],[42,36,14,12]],door:[[27,35,10,17]],d:R=>{planks(R,4,6,56,46,'#9ab58a','#86a076');R(4,6,56,1,'#4a5a3a');R(8,8,48,7,'#efe2c0');R(8,14,48,1,'#c9b48a');win(R,10,18,10,8);win(R,44,18,10,8);for(let i=0;i<14;i++){const c=i%2?'#efe9dc':'#c0392b';R(4+i*4,28,4,5,c);R(5+i*4,33,2,1,c)}win(R,8,36,14,12);win(R,42,36,14,12);R(10,44,3,3,'#e0b33a');R(14,45,3,2,'#c0392b');R(44,44,4,3,'#8a5a2b');R(27,35,10,17,'#6e4420');R(29,37,6,6,'#2b3a4a');R(35,44,1,1,'#f2c94c');R(0,52,64,4,'#7a4b22');R(0,53,64,1,'#6e4420');crate(R,56,44)}},
tower:{w:64,h:64,sign:[18,15,28,6,'Dry Gulch','#f6e7c8'],win:[],door:[],d:R=>{R(0,62,64,2,'#c49a5e');for(let i=0;i<6;i++){const w=34+i*4;R(32-w/2,4+i,w,1,'#5a4a3a')}R(31,2,2,2,'#5a4a3a');R(14,10,36,22,'#8a5a2b');for(let x=16;x<50;x+=4)R(x,10,1,22,'#6e4420');[13,21,29].forEach(y=>R(13,y,38,1,'#555c66'));R(14,32,36,2,'#6e4420');[16,26,36,46].forEach(x=>R(x,34,2,28,'#6e4420'));[[18,36],[38,36],[18,48],[38,48],[28,36],[28,48]].forEach(([x,y])=>{for(let i=0;i<8;i++){R(x+i,y+i,1,1,'#7a4b22');R(x+7-i,y+i,1,1,'#7a4b22')}});R(16,46,32,1,'#7a4b22');R(52,14,1,48,'#3a2414');R(55,14,1,48,'#3a2414');for(let y=16;y<62;y+=3)R(52,y,4,1,'#3a2414');R(10,24,4,2,'#555c66');R(10,26,2,8,'#555c66');R(10,35,2,2,'#6fb0d8')}},
church:{w:64,h:64,sign:null,win:[[12,38,6,12],[46,38,6,12],[29,16,6,7]],door:[[27,42,10,18]],d:R=>{planks(R,6,30,52,30,'#ece6da','#d9d0c0');for(let i=0;i<8;i++){const w=8+i*7;R(32-(w>>1),23+i,w,1,'#5a4a3a')}R(26,13,12,18,'#ece6da');R(26,13,12,1,'#d9d0c0');for(let i=0;i<8;i++){const w=2+Math.round(i*12/7);R(32-(w>>1),5+i,w,1,'#5a4a3a')}R(31,0,1,5,'#5a3a1c');R(30,1,3,1,'#5a3a1c');R(29,16,6,7,'#3a2414');R(30,18,4,4,'#e0b33a');R(31,17,2,1,'#e0b33a');R(31,22,2,1,'#b5871f');R(30,33,4,1,'#3a2414');R(29,34,6,3,'#3a2414');R(30,37,4,1,'#3a2414');R(30,34,4,3,'#7fb0d8');R(31,35,1,1,'#e0b33a');R(27,42,10,18,'#6e4420');R(28,41,8,1,'#6e4420');R(29,40,6,1,'#6e4420');R(32,42,1,18,'#4a2c14');win(R,12,38,6,12);win(R,46,38,6,12);R(13,37,4,1,'#3a2414');R(47,37,4,1,'#3a2414');R(24,60,16,2,'#c9c0b0');R(22,62,20,2,'#b0a898')}},
jail:{w:64,h:56,sign:[14,13,36,7,'Sheriff','#f2c94c'],win:[[8,26,12,10],[44,26,12,12]],door:[[26,31,12,21]],d:R=>{R(2,8,60,4,'#7a756c');R(2,8,60,1,'#5a564f');stone(R,4,12,56,40);R(14,13,36,7,'#3a2414');win(R,8,26,12,10);star(R,29,23);R(26,31,12,21,'#6e4420');[29,32,35].forEach(x=>R(x,31,1,21,'#5a3a1c'));R(36,42,1,1,'#f2c94c');R(44,26,12,12,'#2b2b2b');R(45,27,10,10,'#1a1a1a');for(let x=45;x<55;x+=2)R(x,27,1,10,'#6b727c');R(10,40,6,8,'#efe2c0');R(12,42,2,2,'#8a5a2b');R(11,45,4,1,'#8a5a2b');R(11,47,4,1,'#8a5a2b');R(0,52,64,4,'#7a4b22');R(0,53,64,1,'#6e4420')}},
barn:{w:64,h:56,sign:null,win:[[27,18,10,7],[9,34,6,6],[49,34,6,6]],door:[[18,30,28,22]],d:R=>{const rows=[24,28,32,36,40,44,46,48,50,52,54];rows.forEach((w,i)=>R(32-w/2,4+i,w,1,i%3?'#5a3a2a':'#4a2e22'));R(6,15,52,37,'#a8322a');for(let x=8;x<58;x+=4)R(x,15,1,37,'#8a2620');R(6,15,52,1,'#efe9dc');R(6,15,1,37,'#efe9dc');R(57,15,1,37,'#efe9dc');R(26,17,12,9,'#efe9dc');R(27,18,10,7,'#5a2a20');R(27,22,10,3,'#e0c060');R(31,13,2,4,'#3a2414');R(18,30,28,22,'#8a2620');R(18,30,28,1,'#efe9dc');R(18,30,1,22,'#efe9dc');R(45,30,1,22,'#efe9dc');R(31,30,2,22,'#efe9dc');for(let i=0;i<21;i++){const d=Math.round(i*11/20);R(19+d,31+i,1,1,'#efe9dc');R(30-d,31+i,1,1,'#efe9dc');R(33+d,31+i,1,1,'#efe9dc');R(44-d,31+i,1,1,'#efe9dc')}win(R,9,34,6,6);win(R,49,34,6,6);R(0,52,64,4,'#c49a5e')}},
hideout:{w:64,h:56,sign:[36,24,22,6,'Keep out','#3a2414'],win:[[22,36,4,4],[38,36,4,4]],door:[[28,38,8,14]],d:R=>{for(let x=0;x<64;x++){const t=6+Math.round(4*Math.sin(x/5));R(x,t,1,52-t,'#8a6a5a')}[16,30,42].forEach(y=>R(0,y,64,1,'#6e5244'));for(let y=18;y<52;y++){const h=Math.round(15*Math.sqrt(1-Math.pow((52-y)/34,2)));R(32-h,y,h*2,1,'#1a1210')}planks(R,20,32,24,20,'#7a5a3a','#5a4232');R(17,29,30,3,'#4a3a2a');R(28,38,8,14,'#2b1d14');R(22,36,4,4,'#f2c94c');R(38,36,4,4,'#f2c94c');R(46,34,2,3,'#f2c94c');R(36,24,22,6,'#a8743f');R(36,29,22,1,'#7a4b22');R(0,52,64,4,'#a88a6a')}}
};

/** SP — every finished sprite, by kind: enemy[colour][pose], civ, boss, bld (buildings), p (props and pickups)... Filled by buildSprites. */
let SP=null;
/**
 * Builds every sprite once at start-up: each outlaw colour in every pose (with and without hat and bandana variants),
 * the townspeople, the bosses (standing, aiming, walking, without hat), the buildings, and the props, pickups and
 * effects (crates, hay, barrels, wagon, cactus, fence, crows, cows, horses, bullets, tickets, the shield...).
 */
function buildSprites(){
 SP={enemy:{},civ:[],boss:[],bossAim:[],bld:{},p:{}};
 for(const t in TIERS){SP.enemy[t]={};['stand','walk1','walk2','aim'].forEach(p=>SP.enemy[t][p]=mkS(12,18,R=>ch(R,TIERS[t],p,0,0)))}
 CIVS.forEach(o=>SP.civ.push(mkS(12,18,R=>ch(R,o,'hands',0,0))));
 BOSSDEF.forEach(b=>{SP.boss.push(mkS(16,20,R=>{ch(R,b.o,'stand',2,2);if(b.ex)b.ex(R)}));SP.bossAim.push(mkS(16,20,R=>{ch(R,b.o,'aim',2,2);if(b.ex)b.ex(R)}))});
 const TK={cap:1,hat:'#2f3f5f',band:'#111',shirt:'#e8e0d0',vest:'#2f3f5f',pants:'#2f3f5f',boots:'#111',stache:'#8a6a4a',gun:false,closed:1,ticket:1};SP.gTicket=(()=>{// all-red arcade ticket, option 6: bold white TKT, shine stripes, notched ends
  const Wd=46,Ht=16,c=document.createElement('canvas');c.width=Wd;c.height=Ht;const g=c.getContext('2d'),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const F={T:['111','010','010','010','010'],K:['1001','1010','1100','1010','1001']},word=(x,y,col)=>{let cx=x;for(const ch of 'TKT'){F[ch].forEach((row,ry)=>[...row].forEach((b,rx)=>{if(b==='1')R(cx+rx*2,y+ry*2,2,2,col)}));cx+=(F[ch][0].length+1)*2}};
  R(0,0,Wd,Ht,'#8a1a14');R(1,1,Wd-2,Ht-2,'#d6332a');for(let i=0;i<Ht-2;i++){R(3+i,1+i,2,1,'#e8584c');R(Wd-16+i,1+i,1,1,'#e8584c')}
  const x0=Math.round((Wd-24)/2);word(x0+1,4,'#8a1a14');word(x0,3,'#fff8ec');R(1,1,Wd-2,1,'#fff8ec');for(let y=3;y<Ht-3;y+=2){R(2,y,1,1,'#fff8ec');R(Wd-3,y,1,1,'#fff8ec')}
  for(const x of[0,Wd-2]){g.clearRect(x,6,2,4);g.clearRect(x===0?0:Wd-1,5,1,6)}
  {const d=g.getImageData(0,0,Wd,Ht),A=(x,y)=>x<0||y<0||x>=Wd||y>=Ht?0:d.data[(y*Wd+x)*4+3];for(let y=0;y<Ht;y++)for(let x=0;x<Wd;x++)if(A(x,y)>0&&(!A(x-1,y)||!A(x+1,y)||!A(x,y-1)||!A(x,y+1))){const k=(y*Wd+x)*4;d.data[k]=255;d.data[k+1]=248;d.data[k+2]=236}g.putImageData(d,0,0)} // thin white border, follows the notches
  return c})();
 SP.ticket=[mkS(12,18,R=>ch(R,TK,'walk1',0,0)),mkS(12,18,R=>ch(R,TK,'walk2',0,0))];
 const mkBul=(lt,md,dk,cs)=>mkS(9,18,R=>{const O='#2b1d14';R(3,0,3,1,O);R(2,1,5,1,O);R(1,2,7,6,O);R(3,1,3,1,lt);R(2,2,5,1,lt);R(2,3,2,4,lt);R(4,2,3,6,md);R(6,3,1,5,dk);R(2,7,5,1,dk);
  R(1,8,7,8,O);R(2,8,5,8,cs[0]);R(2,8,1,8,cs[1]);R(3,9,1,6,cs[2]);R(6,8,1,8,cs[3]);R(2,12,5,1,cs[4]);R(0,15,9,3,O);R(1,15,7,2,cs[5]);R(1,15,7,1,cs[6]);R(7,15,1,2,cs[7])});
 SP.bul={gold:mkBul('#fff1b0','#f2c94c','#b8862a',['#d9b04a','#f2d27a','#f6e2a0','#9a7a2a','#b8902a','#c9a43a','#e8c860','#8a6a1c']),
  silver:mkBul('#ffffff','#c9ced6','#7d838c',['#b8bec8','#dde1e8','#f2f4f7','#7d838c','#9aa0a8','#a8aeb8','#d0d4db','#6b7078'])};
 SP.enemyB={};for(const t in TIERS){SP.enemyB[t]={};['stand','walk1','walk2','aim'].forEach(p=>SP.enemyB[t][p]=mkS(12,18,R=>ch(R,Object.assign({},TIERS[t],{gun:false,bottle:1}),p,0,0)))}
 const EHAIR={yellow:'#5a3a1c',green:'#5a3a1c',blue:'#2b1d14',red:'#7a3a1a',orange:'#3a2414'};SP.enemyNH={};SP.enemyBNH={};for(const t in TIERS){SP.enemyNH[t]={};SP.enemyBNH[t]={};['stand','walk1','walk2','aim'].forEach(p=>{SP.enemyNH[t][p]=mkS(12,18,R=>ch(R,Object.assign({},TIERS[t],{hat:null,hairTop:EHAIR[t]}),p,0,0));SP.enemyBNH[t][p]=mkS(12,18,R=>ch(R,Object.assign({},TIERS[t],{hat:null,hairTop:EHAIR[t],gun:false,bottle:1}),p,0,0))})}
 const HAIR=['#2b1d14','#7a4b22','#1a1a1a','#5a3a1c','#d0c8b8','#3a3a3a','#3a2414','#7a3a1a','#2b2b2b'];SP.bossNoHat=BOSSDEF.map((b,bi)=>mkS(16,20,R=>{ch(R,Object.assign({},b.o,{hat:null,cap:0,bonnet:0,hairTop:HAIR[bi]}),'stand',2,2);if(b.ex)b.ex(R)}));
 SP.lilyDecoy=[['#c0392b','#a02a20'],['#3a8a3a','#2a6a2a'],['#2f6fb0','#24508a'],['#d07a20','#a85a10']].map(([a,c])=>mkS(16,20,R=>{ch(R,Object.assign({},BOSSDEF[6].o,{shirt:a,pants:a,pants2:c,hat:c,band:'#fff8ec'}),'stand',2,2);BOSSDEF[6].ex(R)}));
 SP.shield=mkS(20,22,R=>{R(1,0,18,22,'#6b727c');R(0,1,20,20,'#6b727c');R(1,1,18,1,'#9aa3ad');R(1,1,1,20,'#8a9099');R(18,1,1,20,'#4a5058');R(1,20,18,1,'#4a5058');R(2,2,16,2,'#8a9099');R(6,8,8,2,'#2b2b2b');R(7,8,6,1,'#1a1a1a');[[3,3],[16,3],[3,18],[16,18],[3,11],[16,11]].forEach(([x,y])=>R(x,y,1,1,'#c9ced6'));R(12,14,2,1,'#5a6068');R(5,15,1,2,'#5a6068');R(14,5,1,1,'#5a6068')});
 SP.bossWalk=[mkS(16,20,R=>ch(R,BOSSDEF[0].o,'walk1',2,2)),mkS(16,20,R=>ch(R,BOSSDEF[0].o,'walk2',2,2))];
 for(const k in BLD)SP.bld[k]=mkS(BLD[k].w,BLD[k].h,BLD[k].d);
 const P=SP.p;
 P.crate=mkS(8,8,R=>crate(R,0,0));
 P.crateStack=mkS(16,16,R=>{crate(R,0,8);crate(R,8,8);crate(R,4,0)});
 P.barrel=mkS(8,10,R=>{R(1,0,6,10,'#8a5a2b');R(0,1,8,8,'#8a5a2b');R(2,0,1,10,'#6e4420');R(5,0,1,10,'#6e4420');R(0,2,8,1,'#555c66');R(0,7,8,1,'#555c66');R(1,0,6,1,'#a8743f')});
 P.sandbags=mkS(12,7,R=>{[[0,4],[4,4],[8,4],[2,1],[6,1]].forEach(([x,y])=>{R(x,y,4,3,'#c9b48a');R(x,y+2,4,1,'#a8946a');R(x+3,y,1,3,'#b8a47a')})});
 P.sandbag=mkS(6,4,R=>{R(0,0,6,4,'#c9b48a');R(0,3,6,1,'#a8946a');R(5,0,1,4,'#b8a47a');R(1,0,4,1,'#d9c8a0')});
 P.hay=mkS(12,8,R=>{R(0,1,12,7,'#d9b44a');R(1,0,10,1,'#e8c860');R(3,0,1,8,'#a07a2a');R(8,0,1,8,'#a07a2a');[[1,3],[5,2],[10,5],[6,6],[2,6]].forEach(([x,y])=>R(x,y,1,1,'#b8922f'))});
 P.trough=mkS(14,6,R=>{R(0,1,14,4,'#8a5a2b');R(1,1,12,1,'#6fb0d8');R(0,3,14,1,'#6e4420');R(0,5,2,1,'#6e4420');R(12,5,2,1,'#6e4420')});
 P.wagon=mkS(26,14,R=>{R(2,3,22,6,'#a8743f');R(2,5,22,1,'#8a5a2b');R(2,7,22,1,'#8a5a2b');R(2,3,22,1,'#6e4420');R(0,8,3,1,'#6e4420');[7,19].forEach(cx=>{const cy=10;circ(R,cx,cy,3,'#c49a5e','#3a2414');R(cx,cy-2,1,5,'#6e4420');R(cx-2,cy,5,1,'#6e4420');R(cx,cy,1,1,'#2b1d14')})});
 P.cactus=mkS(9,14,R=>{R(3,0,3,14,'#4f8a3a');R(4,0,1,14,'#6aa84f');R(0,4,1,5,'#4f8a3a');R(1,8,2,1,'#4f8a3a');R(8,2,1,5,'#4f8a3a');R(6,6,2,1,'#4f8a3a')});
 P.rock=mkS(12,7,R=>{R(2,1,8,6,'#8a8a8a');R(0,3,12,4,'#8a8a8a');R(3,1,4,1,'#a8a8a8');R(1,3,3,1,'#a8a8a8');R(0,6,12,1,'#6a6a6a')});
 P.fence=mkS(16,8,R=>{[0,7,14].forEach(x=>R(x,0,2,8,'#8a5a2b'));R(0,2,16,1,'#a8743f');R(0,5,16,1,'#a8743f')});
 P.cow=mkS(16,10,R=>{R(1,2,1,4,'#2b2b2b');R(2,2,11,5,'#f2efe8');R(4,3,3,2,'#2b2b2b');R(9,2,2,3,'#2b2b2b');R(12,1,4,4,'#f2efe8');R(13,0,1,1,'#d9c7a0');R(15,0,1,1,'#d9c7a0');R(14,2,1,1,'#2b2b2b');R(14,4,2,1,'#e8a0a0');[3,5,10,12].forEach(x=>{R(x,7,1,2,'#f2efe8');R(x,9,1,1,'#2b2b2b')})});
 P.cow2=mkS(16,10,R=>{R(1,2,1,4,'#2b2b2b');R(2,2,11,5,'#f2efe8');R(4,3,3,2,'#2b2b2b');R(9,2,2,3,'#2b2b2b');R(12,1,4,4,'#f2efe8');R(13,0,1,1,'#d9c7a0');R(15,0,1,1,'#d9c7a0');R(14,2,1,1,'#2b2b2b');R(14,4,2,1,'#e8a0a0');[[2,0],[6,0],[9,0],[13,0]].forEach(([x])=>{R(x,7,1,2,'#f2efe8');R(x,9,1,1,'#2b2b2b')})});
 P.tumble=mkS(8,8,R=>{[[2,0,4,1],[1,1,1,1],[6,1,1,1],[0,2,1,4],[7,2,1,4],[1,6,1,1],[6,6,1,1],[2,7,4,1],[2,2,1,1],[4,3,2,1],[3,5,1,1],[5,5,1,1]].forEach(r=>R(r[0],r[1],r[2],r[3],'#b8945a'))});
 P.horseFg=mkS(18,12,R=>{R(5,4,8,8,'#8a5a2b');R(5,4,1,8,'#6e4420');R(12,4,1,8,'#6e4420');R(6,1,6,5,'#8a5a2b');R(6,0,1,2,'#8a5a2b');R(11,0,1,2,'#8a5a2b');R(8,1,2,11,'#2b1d14');R(6,4,6,1,'#3a2414');R(2,7,4,1,'#3a2414');R(12,7,4,1,'#3a2414')});
 P.horseSide=mkS(22,14,R=>{R(4,4,13,6,'#8a5a2b');R(4,8,13,1,'#6e4420');R(15,1,3,5,'#8a5a2b');R(16,0,5,3,'#8a5a2b');R(19,2,3,2,'#8a5a2b');R(14,1,2,4,'#2b1d14');R(17,0,1,1,'#2b1d14');R(1,4,3,1,'#2b1d14');R(0,5,2,4,'#2b1d14');[5,8,13,15].forEach(x=>{R(x,10,2,3,'#6e4420');R(x,13,2,1,'#2b1d14')});R(8,3,5,2,'#5a2a20');R(18,1,1,1,'#111')});
 P.dyn=mkS(6,7,R=>{R(1,2,2,5,'#d6332a');R(3,2,2,5,'#c0392b');R(1,4,4,1,'#8a1c1c');R(3,1,1,1,'#555');R(4,0,1,1,'#f2c94c');R(5,1,1,1,'#f29a2b')});
 P.crowA=mkS(8,5,R=>{R(0,0,2,1,'#111');R(6,0,2,1,'#111');R(1,1,2,1,'#111');R(5,1,2,1,'#111');R(2,2,4,2,'#111');R(6,2,1,1,'#e0b33a')});
 P.crowB=mkS(8,5,R=>{R(2,1,4,2,'#111');R(0,3,2,1,'#111');R(6,3,2,1,'#111');R(1,2,1,1,'#111');R(6,2,1,1,'#111');R(6,1,1,1,'#e0b33a')});
 P.health=mkS(9,8,R=>{heart(R,1,1,'#4a0f0c');heart(R,0,1,'#4a0f0c');heart(R,2,1,'#4a0f0c');heart(R,1,0,'#4a0f0c');heart(R,1,2,'#4a0f0c');heart(R,1,1,'#d6332a')}); // current heart, outlined in hub icon 1's dark red
 P.gold=mkS(9,7,R=>{R(0,1,9,6,'#8a5a2b');R(0,0,9,1,'#6e4420');[2,4,6].forEach(x=>{R(x,2,1,3,'#f2c94c');R(x,1,1,1,'#fff1b0')})});
 P.deadeye=mkS(9,7,R=>{[[2,0,5,1],[1,1,1,1],[7,1,1,1],[0,2,1,3],[8,2,1,3],[1,5,1,1],[7,5,1,1],[2,6,5,1]].forEach(r=>R(r[0],r[1],r[2],r[3],'#24406e'));R(2,1,5,1,'#fff');R(1,2,7,3,'#fff');R(2,5,5,1,'#fff');R(3,2,3,3,'#3f72c0');R(4,3,1,1,'#111')});
 P.star=(()=>{const N=14,c=document.createElement('canvas');c.width=N;c.height=N;const g=c.getContext('2d'),Pt=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)}; // sheriff star (hub icon 1)
  const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?2.9:6.6;pts.push([7+Math.cos(a)*rr,7.4+Math.sin(a)*rr])}
  const In=(x,y)=>{if(x<0||y<0||x>=N||y>=N)return false;x+=0.5;y+=0.5;let ins=false;for(let i=0,j=9;i<10;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)ins=!ins}return ins};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!In(x,y))continue;const edge=!In(x-1,y)||!In(x+1,y)||!In(x,y-1)||!In(x,y+1);Pt(x,y,edge?'#5a3a0c':(x+y>N*1.15?'#c98a1c':'#f2c94c'))}
  [[7,0],[0,5],[13,5],[2,13],[12,13]].forEach(([x,y])=>Pt(x,y,'#fff1b0'));Pt(7,7,'#c98a1c');Pt(6,6,'#fff1b0');return c})();
 P.timeF=[0,1,2,3,4,5,6,7].map(f=>mkS(14,15,R=>{const disc=(cx,cy,r,c)=>{for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++)if(Math.hypot(x+0.5-cx,y+0.5-cy)<=r)R(x,y,1,1,c)};
  R(6,0,2,1,'#6b7078');R(5,1,4,1,'#9aa0a8');R(6,2,2,1,'#c9ced6');R(10,2,2,2,'#9aa0a8');R(2,2,2,2,'#9aa0a8');
  disc(7,8.5,6,'#6b7078');disc(7,8.5,5.2,'#c9ced6');disc(7,8.5,4.3,'#ffffff');[0,1,2,3].forEach(i=>{const a=i*Math.PI/2;R(Math.floor(7+Math.sin(a)*3.6),Math.floor(8.5-Math.cos(a)*3.6),1,1,'#2b2b2b')});
  const a=f*Math.PI/4;for(let k=0;k<=3.4;k+=0.5)R(Math.floor(7+Math.sin(a)*k),Math.floor(8.5-Math.cos(a)*k),1,1,'#d6332a');R(6,8,1,1,'#2b2b2b');R(5,4,1,1,'#ffffff')}));
 P.time=P.timeF[1];
 P.engine=mkS(80,44,R=>{R(2,34,66,3,'#3a3a3a');R(4,10,18,24,'#8c2f2f');R(2,8,22,3,'#2b2b2b');R(8,14,10,8,'#3a2414');R(9,15,8,6,'#5a7a9a');R(22,16,44,16,'#2b2b2b');R(22,18,44,2,'#4a4a4a');R(32,16,2,16,'#b5871f');R(48,16,2,16,'#b5871f');R(64,15,3,18,'#555c66');R(56,6,6,10,'#2b2b2b');R(54,3,10,4,'#2b2b2b');R(54,3,10,1,'#555c66');R(40,12,8,4,'#b5871f');R(41,11,6,1,'#b5871f');R(66,10,6,6,'#3a3a3a');R(67,11,4,4,'#f2c94c');for(let i=0;i<7;i++)R(66,34+i,4+i,1,i%2?'#8c2f2f':'#a8322a');circ(R,30,36,6,'#c0392b','#2b2b2b');circ(R,46,36,6,'#c0392b','#2b2b2b');circ(R,12,38,4,'#c0392b','#2b2b2b');circ(R,60,38,4,'#c0392b','#2b2b2b');[30,46].forEach(cx=>{R(cx,31,1,11,'#7a1c16');R(cx-5,36,11,1,'#7a1c16')});R(30,36,17,1,'#c9ced6')});
 P.car=mkS(80,40,R=>{R(4,3,72,1,'#3a3a3a');R(2,4,76,3,'#3a3a3a');R(2,7,76,22,'#3a6a4a');R(2,10,76,1,'#e0b33a');R(2,26,76,1,'#e0b33a');for(let x=10;x<70;x+=10){R(x,13,6,9,'#3a2414');R(x+1,14,4,7,'#f2d48a')}R(2,9,4,20,'#2f5a3c');R(74,9,4,20,'#2f5a3c');R(4,29,72,3,'#2b2b2b');[14,22,58,66].forEach(cx=>circ(R,cx,35,3,'#3a3a3a','#1a1a1a'))});
 P.interior=mkS(80,44,R=>{R(0,0,80,40,'#8a5a2b');for(let x=0;x<80;x+=5)R(x,0,1,40,'#7a4b22');R(0,0,80,2,'#5a3a1c');R(0,8,80,1,'#c9a46a');R(10,5,6,3,'#6e4420');R(50,4,8,4,'#4a5a7a');[6,26,46,66].forEach(x=>{R(x,10,12,1,'#3a2414');R(x,21,12,1,'#3a2414');R(x,10,1,12,'#3a2414');R(x+11,10,1,12,'#3a2414')});[2,22,42,62].forEach(x=>{R(x,26,14,10,'#a8322a');R(x,26,14,1,'#c0392b');R(x+1,36,1,4,'#3a2414');R(x+12,36,1,4,'#3a2414')});[20,40,60].forEach(x=>R(x,9,2,2,'#f2c94c'));R(0,40,80,4,'#5a3a1c');R(10,40,60,4,'#7a1c16')});
 P.backdrop=mkS(96,30,R=>{['#f8e4bc','#f4d9a6','#f0cc90'].forEach((c,i)=>R(0,i*6,96,6,c));R(0,18,96,12,'#f0cc90');circ(R,74,8,4,'#fff1b0','#f2c94c');R(0,16,22,14,'#c0703a');R(4,13,12,3,'#c0703a');R(30,18,30,12,'#b8603a');R(36,15,14,3,'#b8603a');R(66,20,30,10,'#c0703a');R(0,26,96,4,'#d9b77e')});
}

// smoother, more natural mountain range for every stage backdrop (approved in the Review Hub, Dec 8)
/** Draws the far backdrop (sky gradient, sun, distant mesas and hills) at a given size. */
function mkBackdrop(w,h,opt){opt=opt||{};const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 const sky=g.createLinearGradient(0,0,0,h*0.8);sky.addColorStop(0,'#f8e4bc');sky.addColorStop(0.55,'#f4d9a6');sky.addColorStop(1,'#f0cc90');g.fillStyle=sky;g.fillRect(0,0,w,h);
 if(!opt.noSun){/* the opening intro's sun glare (approved Dec 25 for the Campaign Trail) */const sx=w*0.77,sy=h*0.27,k=w/960,r0=6*k,r1=130*k;const r=g.createRadialGradient(sx,sy,r0,sx,sy,r1);r.addColorStop(0,'rgba(255,250,225,1)');r.addColorStop(0.12,'rgba(255,240,190,0.9)');r.addColorStop(0.4,'rgba(255,230,170,0.25)');r.addColorStop(1,'rgba(255,230,170,0)');g.fillStyle=r;g.fillRect(sx-r1,sy-r1,r1*2,r1*2)}
 const col=(x,top,bot,fill)=>{g.fillStyle=fill;g.fillRect(x,Math.round(top),1,Math.round(bot-top)+1)};
 const N=(u,s)=>Math.sin(u*s[0]+1.3)*s[1]+Math.sin(u*s[2]+0.4)*s[3]+Math.sin(u*s[4]+2.1)*s[5];
 // far range: jagged, hazy lavender peaks
 for(let x=0;x<w;x++){const u=x/w,y=h*(0.52-N(u,[11,0.07,29,0.035,83,0.012])-Math.abs(Math.sin(u*7.5))*0.06);col(x,y,h,'#cfa8a0');const sh=Math.sin(u*7.5)>0?'#bf9894':'#d8b4a8';col(x,y+2,y+h*0.08,sh)}
 // mesas / buttes: flat tops, curved talus slopes, rock bands, shaded right side
 const B=[{c:0.13,w:0.2,t:0.36},{c:0.5,w:0.3,t:0.42},{c:0.87,w:0.22,t:0.32},{c:0.33,w:0.12,t:0.5},{c:0.7,w:0.1,t:0.55}];
 B.forEach((b,bi)=>{const top=h*b.t,bot=h*0.9;for(let x=Math.floor((b.c-b.w)*w);x<=Math.ceil((b.c+b.w)*w);x++){if(x<0||x>=w)continue;const u=x/w,d=Math.abs(u-b.c)/b.w;if(d>1)continue;
  const flat=0.45,y=d<flat?top+Math.sin(u*90+bi)*h*0.008:top+Math.pow((d-flat)/(1-flat),1.6)*(bot-top)*0.9;const right=u>b.c;
  col(x,y,bot,right?'#a8583a':'#c26e40');for(let k=1;k<6;k++){const sy=top+k*(bot-top)/6.5+Math.sin(u*40+k)*1.2;if(sy>y+1)col(x,sy,sy+Math.max(1,h*0.008),right?'#94502f':'#b0623a')}
  col(x,y,y+Math.max(1,h*0.012),right?'#b8623e':'#de9060');if(d>flat&&!right&&(x%3===0))col(x,y+h*0.02,y+h*0.05,'#d4834e')}});
 // near foothills
 for(let x=0;x<w;x++){const u=x/w,y=h*(0.8-N(u,[5,0.03,17,0.015,41,0.006]));col(x,y,h,'#d2a066');col(x,y,y+Math.max(1,h*0.01),'#e0b47a')}
 if(!opt.noGround){g.fillStyle='#d9b77e';g.fillRect(0,Math.round(h*0.87),w,h)}
 return c}
/** The 960 × 300 backdrop, made the first time it's needed and then reused (kept on the function itself as BACKDROP2.c). */
function BACKDROP2(){return BACKDROP2.c||(BACKDROP2.c=mkBackdrop(960,300))}


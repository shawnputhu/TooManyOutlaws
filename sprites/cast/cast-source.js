/* Smitty & Cecil sprite set (boss style, 2x detail), Dec 25. Draw functions as used in the intro storyboard.
   Cecil builds on the game's ch() boss sprite; each PNG in this folder is one frame (32x40 or 36x40). */
// ===== Smitty W. Jensen: boss style, matching Cecil (16x20 shapes at 2x, 1-px details) =====
const SM2={skin:'#f0b090',skinD:'#d08a6a',skinL:'#fbd0b0',hair:'#ecebe4',hairD:'#bdb8ac',shirt:'#f2eee4',shirtD:'#cfc8b8',ap:'#3e804a',apD:'#2f6a3a',apL:'#8ac08a',pants:'#242226',shoe:'#141214',nose:'#d6604a',noseL:'#f09080',rim:'#6a6256',eye:'#3a8a8a',cheek:'#f09a80',brass:'#e0b33a'};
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
 if(face==='smile'){R(12,15,2,1,'#5a4a3a');R(18,15,2,1,'#5a4a3a')}else{R(13,14,1,2,SM2.eye);R(19,14,1,2,SM2.eye)}
 R(14,16,4,3,SM2.nose);R(15,15,2,1,SM2.nose);R(15,16,1,1,SM2.noseL);R(10,17,2,2,SM2.cheek);R(20,17,2,2,SM2.cheek);
 // white curly moustache
 R(9,18,14,2,SM2.hair);R(8,19,2,2,SM2.hair);R(22,19,2,2,SM2.hair);R(7,20,2,1,SM2.hair);R(23,20,2,1,SM2.hair);for(let x=10;x<22;x+=2)R(x,18,1,1,SM2.hairD);
 if(face==='talk')R(14,20,4,1,'#8a3a2a');else if(face==='smile')R(13,20,6,1,'#8a3a2a');return c}
const SMS={front:smBoss({}),smile:smBoss({face:'smile'}),talk:smBoss({face:'talk'}),cheer:smBoss({arms:'up',face:'smile'}),wave:smBoss({arms:'wave',face:'talk'}),
 backUp:smBoss({view:'back',arms:'up'}),backDial:smBoss({view:'back',arms:'dial'}),back:smBoss({view:'back'}),walk:[smBoss({step:1}),smBoss({}),smBoss({step:-1}),smBoss({})]};

// ===== Cecil "the Crosshair" Sullivan: boss style (same shapes/colours as the other bosses), 2x detail =====
const CEC2={hat:'#1a1a1a',hatL:'#2e2a2e',band:'#5e2a72',bandL:'#7e449a',skin:'#d89a6a',skinD:'#b87a52',skinS:'#c08458',hair:'#2a1c12',coat:'#5e2a72',coatD:'#3e1a4e',coatL:'#7e449a',shirt:'#2a1a2e',pants:'#2b2b30',boot:'#111',patch:'#141010',scar:'#d0302a',gun:'#5a5f66',gunL:'#9aa0a8',grip:'#7a4b22',buckle:'#e0b33a'};
function cecBase(pose,back){const o={hat:CEC2.hat,band:CEC2.band,shirt:CEC2.shirt,coat:CEC2.coat,pants:CEC2.pants,boots:CEC2.boot,brow:0,skin:back?CEC2.hair:CEC2.skin,gun:false};if(back){o.mask=null}return mkS(16,20,R=>ch(R,o,pose,2,2))}
// front: f={sq:squint, gun:holding upright, lookL:eye toward his left}
function cecFront(f){f=f||{};const c=document.createElement('canvas');c.width=32;c.height=40;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(cecBase(f.pose||'stand'),0,0,32,40);const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 R(12,10,10,8,CEC2.skin);R(12,16,10,2,CEC2.skinS);R(21,10,1,8,CEC2.skinD);R(12,10,5,4,CEC2.patch);R(13,11,2,1,'#3a2a2a');R(10,8,2,2,CEC2.patch);R(17,9,5,1,CEC2.patch);R(22,10,1,2,CEC2.patch);
 if(f.sq){R(18,12,3,1,'#5a2a1a');R(18,13,3,1,CEC2.skinD)}else{R(18,12,2,2,'#f6f0e4');R(f.lookL?18:19,12,1,2,'#1a1a1a')}
 R(19,8,1,3,CEC2.scar);R(19,15,1,2,CEC2.scar);R(16,13,1,1,CEC2.scar);R(21,13,1,1,CEC2.scar);if(!f.sq)R(18,11,3,1,'#5a2a1a');
 R(14,17,6,1,'#7a4a30');for(let x=13;x<21;x+=2)R(x,18,1,1,'#a87a52');R(10,22,1,10,CEC2.coatL);R(21,22,1,10,CEC2.coatD);R(15,22,1,1,CEC2.buckle);R(15,25,1,1,CEC2.buckle);R(13,5,8,1,CEC2.bandL);
 if(f.gun){R(24,18,3,4,CEC2.skin);R(25,10,2,8,CEC2.gun);R(25,10,1,8,CEC2.gunL);R(24,21,2,4,CEC2.grip)}return c}
// back: arm = 0..1 how high his gun hand is (swinging beside his head, on the right); walk: 0/1/2 legs; kick: one leg up; empty: no gun
function cecBack(o){o=o||{};const pose=o.walk===1?'walk1':o.walk===2?'walk2':'stand';const c=document.createElement('canvas');c.width=36;c.height=40;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(cecBase(pose,true),0,0,32,40);const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 R(12,10,10,8,CEC2.hair);R(12,15,10,3,CEC2.skinD);R(13,10,8,1,'#3a2a1c');R(17,10,5,1,CEC2.patch);R(11,9,2,2,CEC2.patch);/* strap tied at the back */R(16,11,2,2,CEC2.patch);
 R(14,18,6,2,CEC2.shirt);R(15,20,1,14,CEC2.coatD);R(10,22,1,12,CEC2.coatL);R(21,22,1,12,CEC2.coatD);R(13,5,8,1,CEC2.bandL);
 if(o.kick){R(18,30,6,4,'#0000');g.clearRect(17,30,8,10);R(17,30,5,4,CEC2.coat);R(18,32,4,3,CEC2.pants);R(18,34,5,2,CEC2.boot)}
 if(o.arm!=null){const a=o.arm,hx=24+Math.round(a*1),hy=Math.round(18-a*10);g.clearRect(22,20,4,10);R(21,20,3,9,CEC2.coatD);/* upper arm + forearm to the raised hand */for(let i=0;i<=8;i++){const k=i/8;R(Math.round(22+(hx-22)*k),Math.round(21+(hy+2-21)*k),3,2,CEC2.coat)}R(hx,hy,3,3,CEC2.skin);if(!o.empty){R(hx+1,hy-7,2,7,CEC2.gun);R(hx+1,hy-7,1,7,CEC2.gunL);R(hx,hy+2,2,3,CEC2.grip)}}
 else if(o.pump!=null){const p=o.pump;R(22,22+p*2,3,6,CEC2.coat);R(22,28+p*2,3,2,CEC2.hair);R(7,22-p*2,3,6,CEC2.coat);R(7,28-p*2,3,2,CEC2.hair)}
 return c}
const CECB={taunt:[0,0.33,0.66,1].map(a=>cecBack({arm:a})),run:[1,0,2,0].map((w,i)=>cecBack({walk:w,pump:i%2?0:(i===0?1:-1),empty:true})),kick:cecBack({kick:true,pump:1,empty:true}),squint:cecFront({sq:true,gun:true}),turn:cecFront({gun:true,lookL:true}),front:cecFront({gun:true})};

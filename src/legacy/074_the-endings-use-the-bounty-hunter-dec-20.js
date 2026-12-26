/* ---------- The endings use the bounty hunter (Dec 20) ----------
   The old blue-shirted sheriff sprite is gone from the endings and the train-chase journal page. The hunter from the
   opening stands in instead, drawn live each frame so the opening's touches carry over: the red blanket moves in the
   wind, he breathes, blinks now and then, and his eyes do the narrowing from the opening.
   Riding (horse or donkey), he's drawn from the waist up on the saddle with the cape streaming behind. */
const EHC=(()=>{const c=document.createElement('canvas');c.width=48;c.height=70;return c})();
/** He blinks now and then: about every 3.6 s, for 0.13 s. */
function ehBlink(T){const p=(T+0.7)%3.6;return p<0.13?1.05:0}
// standing hunter. o: cheer (seconds since he started cheering: little hops), laugh (seconds since he started laughing), lean, wind
function endHero(g,x,footY,sc,t,o){o=o||{};const T=performance.now()/1000;let bob=Math.sin(T*2.2)*0.6,sx=1,sy=1,hop=0,nar=ehBlink(T);
 if(o.cheer>0){// hops: crouch (anticipation), spring up stretched, land squashed (squash and stretch, slow in/out)
  const p=(o.cheer%0.8)/0.8;if(p<0.2){const f=p/0.2;sy=1-0.1*Math.sin(f*Math.PI/2);sx=1+0.06*Math.sin(f*Math.PI/2)}else if(p<0.75){const f=(p-0.2)/0.55;hop=Math.sin(f*Math.PI)*22*sc/2;sy=1+0.06*Math.cos(f*Math.PI);sx=1-0.03*Math.cos(f*Math.PI)}else{const f=(p-0.75)/0.25;sy=1-0.08*Math.sin(f*Math.PI);sx=1+0.05*Math.sin(f*Math.PI)}nar=Math.max(nar,0.55)}
 if(o.laugh>0){bob+=Math.abs(Math.sin(o.laugh*16))*-1.2;sy*=1+Math.sin(o.laugh*16)*0.02;nar=0.75}
 g.save();g.translate(x,footY);g.scale(sx,sy);if(o.lean)g.rotate(o.lean*0.03*(o.laugh>0?1+Math.sin(o.laugh*8)*0.3:1));g.translate(-x,-footY);
 if(hop>0){g.fillStyle='rgba(60,30,10,0.28)';g.beginPath();g.ellipse(x,footY,17*sc*(1-hop/(60*sc)),3.2*sc,0,0,7);g.fill()}
 g.translate(0,-hop);i6hero(g,{t:T,bob,windK:o.wind!=null?o.wind:1},x,footY,sc,nar);g.restore()}
// the hunter in the saddle: hips at (x, seatY); s is the old sprite's scale (a person 18 rows tall)
function heroRider(g,x,seatY,s,noHat,sil){const T=performance.now()/1000,k=s/4,f=EHC.getContext('2d');f.clearRect(0,0,48,70);f.save();f.translate(0,2+Math.sin(T*2.2)*0.4);hero2(f,{t:T*1.6,windK:2.2,noHat,noEyes:true,noHands:true});f.restore();
 if(sil){f.globalCompositeOperation='source-in';f.fillStyle='#2b2422';f.fillRect(0,0,48,70);f.globalCompositeOperation='source-over'}
 g.imageSmoothingEnabled=false;g.drawImage(EHC,0,0,48,48,x-24*k,seatY-47*k,48*k,48*k);if(!sil)i6eyes(g,x,seatY+20*k,k,0,ehBlink(T))}
// The riders in the endings use the hunter instead of the old sprite.
PIPES.riderUpper.around('074_the-endings-use-the-bounty-hunter-dec-20#169',7469,function(_ru,g,spr,x,y,s){const P=SP.player,N=SP.playerNoHat;if(!P||!spr)return _ru(g,spr,x,y,s);
 const isP=spr===P||spr===P._b,isN=N&&(spr===N||spr===N._b);if(!isP&&!isN)return _ru(g,spr,x,y,s);heroRider(g,x,y,s,!!isN,spr===P._b||(N&&spr===N._b))});
// the tiny hat sits on his hair, which is a touch taller than the old sprite's head
PIPES.drawMount.around('074_the-endings-use-the-bounty-hunter-dec-20#170',7470,function(_dm,...a){const r=_dm(...a);if(r&&r.rs&&r.headTop!=null)r.headTop-=1.5*r.rs;return r});


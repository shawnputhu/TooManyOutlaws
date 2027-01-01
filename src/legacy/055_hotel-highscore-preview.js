/* ---------- Hotel Highscore (preview) ----------
   6 x 4 hotel, every window in play behind a closed curtain. Shoot a curtain to draw it open.
   Outlaws (red, green, blue, orange; some with big hats; some carrying power-ups) open their own curtains too, at most 5 at a time.
   Each revealed outlaw gets a red ring of at least 4 s. Defeated outlaws' curtains stay open.
   Hampton Foster, the Landlord, hides behind one closed curtain. Open his room, or open a room with a hostage, and he pops out
   (in an empty window for a hostage), shoots after 2 s, says "Swap rooms!", and every room still behind a closed curtain is shuffled.
   He also pops out of open empty rooms on his own, quicker as his tenants fall. Defeat every outlaw, then beat him. 90 seconds. */
const HTL={W:6,F:4,X0:168,DX:108,Y0:96,DY:96,WW:78,WH:66};
/** The hotel's colours: wall, trim, sign, curtains, and the gold of a room's value. */
const HTST={wall:['#b0703c','#a0643a'],trim:'#6e4420',sign:'#3a2414',signTxt:'#f2c94c',cur:'#9a1f18',curD:'#6e1410',val:'#c9a04a'};
/** HT = the Hotel game while playing (rooms, the Landlord, guns, score, time...); null otherwise. */
let HT=null;
// Hampton Foster, full body (14 x 30 grid): black top hat with a red band, monocle on a gold chain, curly mustache,
// black frock coat, red cravat, grey waistcoat, striped trousers, and a pistol held up and pointed at you (muzzle toward the viewer)
function hamptonFull(g,x,y,S,o){o=o||{};const P=(a,b,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x+a*S,y+b*S,w*S,h*S)};
 P(4,0,'#14100c',6,5);P(5,0,'#2a2430',1,5);P(4,4,'#7a1f18',6,1);P(2,5,'#14100c',10,1); // top hat
 P(4,6,'#e0b48a',6,5);P(4,6,'#c99a6e',6,1);P(5,7,'#2a2018');P(8,7,'#2a2018'); // face, eyes
 g.strokeStyle='#d8c070';g.lineWidth=Math.max(1,S*0.4);g.beginPath();g.arc(x+8.5*S,y+7.5*S,S*1.1,0,7);g.stroke();P(9,8,'#d8c070',1,4); // monocle + chain
 P(4,9,'#2a2018',6,1);P(3,8,'#2a2018');P(10,8,'#2a2018');P(2,7,'#2a2018');P(11,7,'#2a2018'); // curly mustache
 if(o.talk)P(6,10,'#7a1f18',2,1);
 P(3,11,'#1e1a24',8,9);P(5,11,'#8a8a94',4,7);P(6,11,'#fff8ec',2,2);P(6,12,'#c0392b',2,1);P(7,14,'#d8c070');P(7,16,'#d8c070');P(3,11,'#2a2430',1,12);P(10,11,'#2a2430',1,12); // coat, waistcoat, shirt, cravat
 P(3,19,'#1e1a24',8,4);P(2,20,'#1e1a24',1,4);P(11,20,'#1e1a24',1,4); // coat tails
 for(let k=0;k<4;k++){P(4,23+k,'#3a3640',2,1);P(8,23+k,'#3a3640',2,1)}P(4,23,'#5a5660',2,4);P(8,23,'#5a5660',2,4);P(5,23,'#3a3640',1,4);P(9,23,'#3a3640',1,4); // striped trousers
 P(3,27,'#14100c',3,2);P(8,27,'#14100c',3,2); // boots
 // left arm at his side; right arm raised, pistol pointed at you: we see the grip, cylinder and the dark muzzle
 P(1,12,'#1e1a24',2,7);P(1,18,'#e0b48a',2,2);
 const up=o.aim?1:0;P(11,12-up*2,'#1e1a24',2,5);P(11,10-up*2,'#e0b48a',2,2);P(11,8-up*2,'#5a5f66',3,3);P(12,9-up*2,'#14100c',1,1);P(11,11-up*2,'#6e4420',1,2);
 if(o.flash){g.fillStyle='#f2c94c';g.beginPath();g.arc(x+12.5*S,y+(9.5-up*2)*S,S*2.4,0,7);g.fill()}}
/** The window box of room i (rooms are numbered left to right, top floor first). */
function htRect(i){const c=i%HTL.W,f=Math.floor(i/HTL.W);return{x:HTL.X0+c*HTL.DX,y:HTL.Y0+f*HTL.DY,w:HTL.WW,h:HTL.WH}}
// the weapon picker first (as Jailbreak and the Range), then the run
function startHotel(){if(GAME_MODES.get('hotel').uses.includes('weapons')){openLoadout(()=>startHotelRun(wLoadout()));if(LO)LO.from='hotel'}else startHotelRun(['six'])}
/**
 * Starts a Hotel run with the chosen weapons: fills the 24 rooms with outlaws (mixed colours, some with big hats or
 * power-ups), a few hostages, empties, and the Landlord's room — all behind closed curtains — and starts the intro.
 */
function startHotelRun(slots){const N=HTL.W*HTL.F,rooms=[];const tiers=['red','green','blue','orange','yellow'];let oid=0;
 // 14 outlaws, 4 hostages, the rest empty; Hampton goes behind one empty closed room
 const kinds=[];for(let k=0;k<14;k++)kinds.push('outlaw');for(let k=0;k<4;k++)kinds.push('hostage');while(kinds.length<N)kinds.push('empty');
 for(let k=kinds.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[kinds[k],kinds[j]]=[kinds[j],kinds[k]]}
 const pw=['health','time','gold',...(deadEyeOn()?['deadeye']:[]),'star'];let pwi=0; // the campaign's power-ups through the shared power-up system
 for(let i=0;i<N;i++){const who=kinds[i],r={i,who,open:0,tgt:0,ring:0,rmax:0,dead:false,hit:0,holes:[]};
  if(who==='outlaw'){r.tier=tiers[i%5];r.oid=++oid;r.look=htRandLook(r.tier);r.hp=1;if(Math.random()<0.3)r.power=pw[pwi++%pw.length]} // one hit each in the Hotel; hats and bandoliers are only looks
  if(who==='hostage'){r.pal=['#c0392b','#3f72c0','#e8862a','#f2c94c'][i%4];r.civ=i%SP.civ.length}
  rooms.push(r)}
 const empties=rooms.filter(r=>r.who==='empty');
 HT={t:0,time:90,rooms,boss:{room:empties[Math.floor(Math.random()*empties.length)].i,hp:12,max:12,state:'hidden',t:0,ring:0},hp:12,maxHp:12,score:0,cover:1,coverTgt:1,wasCover:true,outs:0,
  next:0,rel:0,openCD:1,popCD:4,pickups:[],pops:[],fx:[],shake:0,hurtT:0,over:null,intro:true,total:14,say:null,lastShot:0,W:makeW(slots&&slots.length?slots:['six']),deadeye:1,deRun:0,stars:0,clocks:0,slow:false};htSixGuns(HT);HT.boss.update=hamptonBrain(HT.boss);htWantedStart();PAUSED=false;if(typeof FX!=='undefined')FX.stop=0;Object.defineProperty(HT,'paused',{get:()=>PAUSED}); // the campaign's pause overlay
 MODE='hotel';try{musicPlay('stage1-main-street')}catch(e){}}
/** How many outlaws are still standing. */
function htOutlawsLeft(){return HT.rooms.filter(r=>r.who==='outlaw'&&!r.dead).length}
/** Draws a room's curtain open (by your shot or by an outlaw): what's inside is revealed; a hostage or the Landlord's room makes him pop out. */
function htOpen(r,byPlayer){if(r.tgt)return;r.tgt=1;noise(0.25,1800,0.08);
 if(r.who==='outlaw'&&!r.dead){r.rmax=r.ring=byPlayer?rand(6,7.8):rand(6,6.9)} // 50% longer at the window (Dec 25)
 if(r.i===HT.boss.room&&HT.boss.state==='hidden')htBossPop(r,0.3);
 else if(r.who==='hostage'&&byPlayer){htPop(HT.rooms[r.i].i,'Help! The Landlord!',r);const e=HT.rooms.filter(q=>q.tgt&&q.i!==r.i&&(q.who==='empty'||q.dead)&&q.i!==HT.boss.room);
  const pick=e.length?e[Math.floor(Math.random()*e.length)]:HT.rooms.filter(q=>!q.tgt&&q.who==='empty'&&q.i!==HT.boss.room)[0];if(pick){if(!pick.tgt){pick.tgt=1;noise(0.25,1800,0.08)}htBossPop(pick,0.4)}}}
/** A floating message above a room. */
function htPop(i,txt,r,col){const R=htRect(r?r.i:i);HT.pops.push({txt,x:R.x+R.w/2,y:R.y-8,t:0,col:col||'#fff8ec'})}
/** The Landlord pops out in room r (after a delay) with his red ring (shorter in the final fight). */
function htBossPop(r,delay){const B=HT.boss;B.room=r.i;B.state='pop';B.t=-delay;B.ring=B.rmax=HT.final?1.6:2;B.hitT=0}
/** "Swap rooms!": every room still behind a closed curtain is shuffled, so what you remembered is no longer true. */
function htSwap(){const B=HT.boss;const R=HT.rooms[B.room];
 // his curtain closes (unless an outlaw or a guest is still standing there), then every closed room is shuffled
 if(R.who==='empty'||R.dead){R.tgt=0;R.dead=false;R.who='empty';R.deadT=null}
 const closed=HT.rooms.filter(q=>!q.tgt);const contents=closed.map(q=>({who:q.who,tier:q.tier,look:q.look,oid:q.oid,imp:q.imp,alike:q.alike,alikeOf:q.alikeOf,hp:q.hp,power:q.power,pal:q.pal,dead:q.dead}));
 for(let k=contents.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[contents[k],contents[j]]=[contents[j],contents[k]]}
 closed.forEach((q,k)=>Object.assign(q,contents[k],{ring:0,holes:[],leaving:0,stay:0,extra:false}));
 const hide=closed.filter(q=>q.who==='empty');B.room=(hide.length?hide:closed.length?closed:HT.rooms)[Math.floor(Math.random()*(hide.length||closed.length||HT.rooms.length))].i;B.state='hidden';B.t=0;
 HT.say={txt:'"Swap rooms!"',t:0};HT.swapFx=0.7;SFX.bell()}
/** You're hit: runs the shared hurt rules (with the Hotel standing in as the game, see withHost). */
function htHurt(){if(!HT||HT.over)return;withHost(()=>hurt(1,'hotel'))}
/** Ends the run: a win adds 100 per heart left and the stars bonus; saves a new best (not in debug); shows the result. */
function htEnd(win,why){HT.over={win,why,t:0};if(win){HT.score+=HT.hp*100;if(HT.stars>0){const b=Math.round(HT.score*HT.stars*tune('starP')/100);HT.score+=b;htPopXY('Stars +'+b,480,300,'#f2c94c')}SFX.bell()}const best=SAVE.hotelBest||0;HT.best=HT.score>best;if(HT.best&&!DBG.unlocked){SAVE.hotelBest=HT.score;persist()}}
// Hampton Foster as a boss: popped out (ring, shot, "Swap rooms!") or lurking (pops out of open empty rooms, quicker as
// his tenants fall; 'gone' after the last call). His rules stay the Hotel's own.
function hamptonBrain(B){const H_=HT;return BOSS_AI.brain(B,{phases:{
 pop:dt=>{B.t+=dt;if(B.t>0){B.ring-=dt;if(B.ring<=0&&!B.fired){B.fired=true;SFX.eshot();B.flash=0.15;if(H_.cover<0.5)htHurt();B.after=0} // not shot in time: he fires as he goes, then "Swap rooms!"
   if(B.fired){B.after+=dt;if(B.flash>0)B.flash-=dt;if(B.after>0.9){B.fired=false;if(H_.final){B.state='gone';B.t=0}else htSwap()}}}},
 '*':dt=>{if(H_.reveal)return;H_.popCD-=dt;const killed=H_.total-htOutlawsLeft(),gap=H_.final?1.4:Math.max(2.5,5.5-killed*0.25);
  if(B.state==='gone'){B.t+=dt}
  if(H_.popCD<=0){H_.popCD=gap;if(H_.final||B.state==='hidden'){let e=H_.rooms.filter(q=>q.tgt&&q.open>0.8&&(q.who==='empty'||q.dead));let d=0.3;
   if(!e.length){e=H_.rooms.filter(q=>!q.tgt&&q.who==='empty');d=0.6;if(e.length){const q=e[Math.floor(Math.random()*e.length)];q.tgt=1;noise(0.25,1800,0.08);e=[q]}} // no open empty room: he throws one open
   if(e.length)htBossPop(e[Math.floor(Math.random()*e.length)],d)}}}}})}
/**
 * Each frame of the Hotel: the 90-second clock, curtains opening, outlaws' red rings (they shoot when one closes),
 * outlaws opening their own curtains (at most 5 open at once), the Landlord's brain, power-ups, combo and effects.
 */
function hotelUpdate(dt){const H_=HT;if(!H_)return;if(H_.intro||H_.over){if(H_.over)H_.over.t+=dt;return}
 H_.t+=dt;H_.time-=dt;if(H_.time<=0){H_.time=0;htEnd(false,'Checkout time!');return}
 H_.cover+=(H_.coverTgt-H_.cover)*Math.min(1,dt*14);if(H_.shake>0)H_.shake=Math.max(0,H_.shake-dt*30);if(H_.hurtT>0)H_.hurtT-=dt;if(H_.hintT>0)H_.hintT-=dt;if(H_.swapFx>0)H_.swapFx-=dt;
 SIX.update(HT_SIX,H_.gL,H_.gR,dt);
 for(const r of H_.rooms){r.open+=(r.tgt-r.open)*Math.min(1,dt*9);if(r.flinch>0)r.flinch-=dt;if(r.deadT!=null)r.deadT+=dt;
  if(r.prov>0&&r.who==='outlaw'&&!r.dead){const p0=r.prov;r.prov-=dt;if(Math.ceil(r.prov)!==Math.ceil(p0)&&r.prov>0)try{tone(1100,0.04,'square',0.05)}catch(e){}if(r.prov<=0){r.prov=0;SFX.eshot();r.shotT=0.15;if(H_.cover<0.5)htHurt();r.leaving=0.45}} // a wrong shot's 2 s red ring (htProvoke)
  if(r.who==='outlaw'&&!r.dead&&r.tgt&&r.open>0.6&&!H_.reveal&&!(r.prov>0)){r.ring-=dt;if(r.ring<=0){r.rmax=r.ring=rand(6,7.5);if(htWanted(r)>=0){SFX.eshot();r.shotT=0.15;if(H_.cover<0.5)htHurt();r.leaving=0.3}else r.leaving=0.01}} // only the Wanted man fires as he leaves (or anyone provoked: htProvoke)
  if(r.leaving>0){if(r.who!=='outlaw'||r.dead)r.leaving=0;else{r.leaving-=dt;if(r.leaving<=0)htMoveOutlaw(r)}}
  if(r.shotT>0)r.shotT-=dt}
 // curtains: htDirector (three tenants showing, two random curtains)
 // the Landlord: hamptonBrain below (shared boss parts)
 const B=H_.boss;B.update(dt);
 if(!H_.final&&htOutlawsLeft()===0){H_.final=true;H_.say={txt:'"Last call! I\'ll collect the rent myself."',t:0};H_.popCD=1;B.state='gone'}
 if(H_.say){H_.say.t+=dt;if(H_.say.t>2.2)H_.say=null}
 for(const p of H_.pops)p.t+=dt;H_.pops=H_.pops.filter(p=>p.t<1.3);for(const f of H_.fx)f.t+=dt;H_.fx=H_.fx.filter(f=>f.t<0.6);
 for(const p of H_.pickups){p.t+=dt}H_.pickups=H_.pickups.filter(p=>p.t<8&&!p.got)}
// shooting
function htShoot(both){const H_=HT;if(H_.over||H_.intro)return;if(H_.coverTgt){H_.coverTgt=0;return}if(htEarly(both))return;if(htLong()){htFireLong();return}
 // which gun: A or D held picks it, both fire together, otherwise they take turns (the one with rounds left)
 const L=H_.gL,R=H_.gR;let guns;if(both||(keys.KeyA&&keys.KeyD))guns=[L,R];else{const first=keys.KeyA?L:keys.KeyD?R:((H_.next=1-H_.next)===0?L:R),other=first===L?R:L;guns=[first.mag.length||!other.mag.length?first:other]}
 if(dbgOn('ammo'))for(const q of guns){q.jam=false;if(!q.mag.length)q.mag.push('silver')}
 const r=SIX.pull(HT_SIX,guns);
 if(!r.n){if(!guns.some(q=>q.reloading))htHint(TOUCH?'Out of bullets! Tap the guns to reload':'Out of bullets! Press R, or hold A or D and right-click');return}
 if(dbgOn('ammo'))for(const q of guns){while(q.mag.length<6)q.mag.unshift('silver')}
 SFX.shot();H_.shake=Math.max(H_.shake,3);H_.fx.push({k:'flash',x:mx,y:my,t:0});
 htShotStart();htComboShot(htHitAt(mx,my,r.dmg))}
// what a shot at (x, y) hits: pick-ups first, then the Landlord, curtains, outlaws, guests. Returns true when it hit someone.
function htHitAt(x,y,dmg){const H_=HT;if(!H_||H_.over)return false;
 for(const p of H_.pickups)if(!p.got&&Math.hypot(x-p.x,y-p.y)<22){p.got=true;htPowerUp(p.k,p.x,p.y);return true}
 for(const r of H_.rooms){const R=htRect(r.i);if(x<R.x-4||x>R.x+R.w+4||y<R.y-4||y>R.y+R.h+4)continue;
  // the Landlord in this window
  const B=H_.boss;if(B.state==='pop'&&B.room===r.i&&B.t>0&&r.open>0.5&&!B.fired){const bx=R.x+R.w/2,by=R.y+10;if(x>bx-22&&x<bx+22&&y>by-4&&y<R.y+R.h){
    B.hp-=dmg;SFX.hit();const pts=Math.round(200*htCm());H_.score+=pts;htPopXY('+'+pts,x,y-20,'#f2c94c');
    if(B.hp<=0){H_.score+=Math.round(2000*htCm());hitStop(fV('hsKO'));htEnd(true,'The Landlord is evicted!');return true}hitStop(fV('hsHit'));
    B.ring=0.01;B.fired=true;B.after=0.4;htRevealStart();return true}}
  if(!r.tgt||r.open<0.5){htOpen(r,true);r.holes.push([x-R.x,y-R.y]);H_.cneut=true;return false}
  if(r.who==='outlaw'&&!r.dead){const cx=R.x+R.w/2,top=R.y+16;if(x>cx-24&&x<cx+24&&y>top-10){
    r.hp-=dmg;r.flinch=0.15;SFX.hit();hitStop(fV(r.hp>0?'hsHit':'hsKO'));if(r.hp<=0){r.dead=true;r.deadT=0;htOutlawDown(r,cx,top);
     if(r.power){H_.pickups.push({k:r.power,x:cx,y:R.y+R.h/2,t:0})}}return true}}
  if(r.who==='hostage'){const cx=R.x+R.w/2;if(x>cx-20&&x<cx+20&&y>R.y+14){H_.score=Math.max(0,H_.score-300);htPopXY('-300 Not the guests!',cx,R.y,'#ff8a7a');SFX.hurt();H_.cbk=true;H_.cneut=true;withHost(()=>comboBreak());return false}}
  r.holes.push([x-R.x,y-R.y]);return false}
 H_.fx.push({k:'dust',x:x,y:y,t:0});return false}
/** A floating message at any point. */
function htPopXY(txt,x,y,col){HT.pops.push({txt,x,y,t:0,col:col||'#fff8ec'})}
// reloading works like the Campaign Trail: R (or the Reload button) reloads both guns; hold A or D and right-click for that gun; tap a cylinder on touch. In cover too.
function htReload(held){const H_=HT;if(H_.over||H_.intro)return;if(htLong()){htReloadLong();return}const g=[];if(held){if(keys.KeyA)g.push(H_.gL);if(keys.KeyD)g.push(H_.gR)}if(g.length)SIX.startReload(HT_SIX,g);else SIX.reloadAll(HT_SIX,H_.gL,H_.gR)}
// drawing
function htCurtain(g,x,y,o,seed){const w=HTL.WW,h=HTL.WH,pw=(w/2)*(1-o*0.82),sway=Math.sin(performance.now()/600+seed)*1.2*(1-o);
 for(const side of[0,1]){const px=side?x+w-pw:x;for(let k=0;k<pw;k+=6){const fold=Math.floor((k+(side?3:0))/6)%2;g.fillStyle=fold?HTST.curD:HTST.cur;g.fillRect(px+k+(side?-sway:sway)*(k/pw),y,Math.min(6,pw-k),h)}
  if(o>0.4){g.fillStyle=HTST.val;g.fillRect(side?x+w-pw:x+pw-6,y+h*0.5,6,4)}}
 g.fillStyle=HTST.val;g.fillRect(x-4,y-6,w+8,8);for(let k=0;k<w+8;k+=10){g.beginPath();g.arc(x-4+k+5,y+2,5,0,Math.PI);g.fill()}}
/** Draws the hotel: sky, street, the building and its sign, each room (inside, its occupant, the curtain), the Landlord, and the effects. */
function drawHotelScene(g){const H_=HT;const sk=g.createLinearGradient(0,0,0,470);sk.addColorStop(0,'#8fc6e8');sk.addColorStop(1,'#f3d9a8');g.fillStyle=sk;g.fillRect(0,0,W,H);g.fillStyle='#d9a868';g.fillRect(0,470,W,70);g.fillStyle='#c8975a';for(let k=0;k<20;k++)g.fillRect((k*97)%W,484+(k*31)%50,8,2);
 const BX=132,BW=696,BY=58,BH=420;for(let y=BY;y<BY+BH;y+=8){g.fillStyle=HTST.wall[(y/8)%2|0];g.fillRect(BX,y,BW,8)}
 g.fillStyle=HTST.trim;g.fillRect(BX-14,BY-12,BW+28,14);g.fillRect(BX,BY+BH-6,BW,6);for(let f=1;f<HTL.F;f++)g.fillRect(BX,HTL.Y0+f*HTL.DY-16,BW,5);
 g.fillStyle=HTST.sign;g.fillRect(380,8,200,44);g.strokeStyle=HTST.signTxt;g.lineWidth=2;g.strokeRect(384,12,192,36);txt(g,'HOTEL',480,31,28,HTST.signTxt);
 for(const r of H_.rooms){const R=htRect(r.i),x=R.x,y=R.y;g.fillStyle=HTST.trim;g.fillRect(x-6,y-6,R.w+12,R.h+12);g.fillStyle='#2a1a10';g.fillRect(x,y,R.w,R.h);g.fillStyle='rgba(255,220,150,0.3)';g.fillRect(x,y,R.w,R.h);
  g.save();g.beginPath();g.rect(x,y,R.w,R.h);g.clip();g.imageSmoothingEnabled=false;
  // occupants stand a little low in the window so the hats show; outlaws hold their guns up
  if(r.open>0.25){const cx=x+R.w/2,s=3.4,top=y+16+(r.flinch>0?3:0);
   if(r.who==='outlaw'){let a=1,dy=0;if(r.dead){dy=Math.min(40,r.deadT*90);a=Math.max(0,1-r.deadT/0.6)}g.globalAlpha=a;
    if(r.imp)htImposter(g,cx-7*3.2,y+6+dy,3.2,r.imp,!r.dead);else{const spr=htLookSpr(r.look,r.dead?'stand':'aim');g.drawImage(spr,cx-6*s,top+6+dy-HT_OY*s,12*s,(18+HT_OY)*s)} // 6 px lower so tall hats clear the valanceg.globalAlpha=1;
    if(r.shotT>0){g.fillStyle='#f2c94c';g.beginPath();g.arc(cx+5*s,top+7*s,9,0,7);g.fill()}
    if(r.prov>0&&!r.dead){g.globalAlpha=1;htRedRing(g,cx+R.w/2-20,y+22,16,r.prov/2,Math.ceil(r.prov))}}
   if(r.who==='hostage'){const sp=SP.civ[r.civ||0],wv=Math.sin(H_.t*10)*1.5;g.drawImage(sp,cx-6*s,top+wv,12*s,18*s)}
   const B=H_.boss;if(B.state==='pop'&&B.room===r.i&&B.t>0)hamptonFull(g,cx-7*3.2,y+6,3.2,{aim:true,talk:B.ring<0.8,flash:B.flash>0})}
  for(const[hx,hy]of r.holes){g.fillStyle='#14100c';g.beginPath();g.arc(x+hx,y+hy,2.6,0,7);g.fill()}
  g.restore();
  htCurtain(g,x,y,Math.min(1,r.open+htTwitch(r)),r.i);
  // rings
  g.fillStyle=HTST.trim;g.fillRect(x-8,y+R.h+4,R.w+16,6)}
 for(const p of H_.pickups){pickupSpot(g,p);if(p.air)continue;const bob=Math.sin(p.t*4)*6,type=({heart:'health',clock:'time'})[p.k]||p.k;g.beginPath();g.arc(p.x,p.y+bob,26,0,7);g.fillStyle='rgba(255,248,236,0.85)';g.fill();g.lineWidth=3;g.strokeStyle='#f2c94c';g.stroke();const sp=type==='time'&&SP.p.timeF?SP.p.timeF[Math.floor(p.t*2)%8]:SP.p[type],z=sp.width>10?3:5;g.imageSmoothingEnabled=false;g.drawImage(sp,p.x-sp.width*z/2,p.y+bob-sp.height*z/2,sp.width*z,sp.height*z)}
 if(H_.swapFx>0){g.fillStyle=`rgba(255,248,236,${H_.swapFx*0.5})`;g.fillRect(BX,BY,BW,BH)}
 for(const f of H_.fx){const a=1-f.t/0.6;if(f.k==='flash'){g.fillStyle=`rgba(255,230,140,${a})`;g.beginPath();g.arc(f.x,f.y,10*a+3,0,7);g.fill()}if(f.k==='dust'){g.fillStyle=`rgba(200,160,110,${a})`;g.beginPath();g.arc(f.x,f.y-f.t*20,6+f.t*16,0,7);g.fill()}if(f.k==='hat'){g.fillStyle=f.c;g.fillRect(f.x-16+f.t*60,f.y-f.t*120+f.t*f.t*300,32,10)}if(f.k==='ding')sans(g,'Missed you!',f.x,f.y-f.t*30,16,`rgba(255,248,236,${a})`,'center',800)}}
/** Draws the whole Hotel screen: the scene (shaking when hit, shifting when you duck), cover, the HUD, the intro and the result. */
function drawHotel(g){const H_=HT;if(!H_){MODE='menu';return}g.save();if(H_.shake>0)g.translate(rand(-1,1)*H_.shake,rand(-1,1)*H_.shake);{const cpM=coverPar(H_.cover,'mid',290,'street');g.save();g.translate(0,-cpM);drawHotelScene(g);if(cpM){g.fillStyle='#d9a868';g.fillRect(0,H,W,cpM+2)}g.restore()} // cover parallax
 // cover: a stack of luggage trunks and crates rises in front of you
 if(H_.cover>0.01){const top=H-H_.cover*290;g.fillStyle='#6e4420';g.fillRect(40,top,880,H-top);g.fillStyle='#8a5a2b';for(let y=top;y<H;y+=26){g.fillRect(40,y,880,3)}g.fillStyle='#4a2c14';for(const x of[120,360,600,840]){g.fillRect(x,top,8,H-top)}g.fillStyle='#c9a046';for(const x of[200,480,760])g.fillRect(x-14,top+30,28,12);
  htCoverPosters(g,top)}
 g.restore();
 drawHurtVignette(g,H_.hurtT);
 hotelHUD(g,H_);
 for(const p of H_.pops)popDraw(g,p);
 if(H_.say){rr(g,240,90,480,36,14);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#5a3518';g.stroke();txt(g,H_.say.txt,480,108,18,'#3a2414')} // under the timer row, clear of the gun HUD
 if(PAUSED){withHost(()=>drawPauseMenu(g));drawDebugPause(g)} // the campaign's pause menu, over everything
 if(H_.intro){g.fillStyle='rgba(20,10,4,0.72)';g.fillRect(0,0,W,H);rr(g,130,50,700,440,22);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();
  txt(g,'Hotel Highscore',480,92,32,'#4a2c14');sans(g,'PREVIEW · scores here are for trying it out',480,122,12,'#9a1f18','center',800);
  g.imageSmoothingEnabled=false;hamptonFull(g,170,150,6,{aim:true});
  // the rules in bullets, under three headings
  const L=[{h:'Goal'},'• Collect bounties from the Wanted posters, then beat Hampton Foster for his $2,000 bounty.',
   {h:'The game ends when'},'• You beat Hampton, or the 90 seconds run out (no $2,000 for him), or you lose all 12 hearts.',
   {h:'How it works'},'• You start in cover. Hampton\'s poster and two Wanted outlaws are nailed to it. Each Wanted man pays $600, and $100 less each time you duck.',
   '• Shoot only the Wanted men. Anyone else pays $0, and the Wanted men (and Hampton, if out) fire at you.',
   '• A Wanted man or Hampton fires as he leaves if you are too slow. Cover blocks it.',
   '• Hit Hampton and every curtain opens for 7 s (his shuts): grab both Wanted men. Shooting a curtain opens it; a guest\'s room calls Hampton out. Guests cost $300.',
   TOUCH?'• Tap to shoot · Duck and Reload buttons'+(deadEyeOn()?' · tap the Dead-eye panel':''):'• Click: shoot · R: reload · W: duck / pop out'+(deadEyeOn()?' · hold Space: Dead-eye':'')+' · Q: weapon'];
  let y=150;for(const l of L){if(l.h){sans(g,l.h,290,y+8,14,'#9a1f18','left',800);y+=20}else y=para(g,l,290,y,510,12,'#3a2414')+3}
  button(g,380,428,200,46,'Check in',()=>{HT.intro=false},{size:20,fill:'#f2c94c'});button(g,600,434,120,34,'Back',()=>{HT=null;MODE='menu'},{size:14})}
 if(H_.over){g.fillStyle='rgba(20,10,4,0.7)';g.fillRect(0,0,W,H);rr(g,250,120,460,300,22);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();
  txt(g,H_.over.why,480,170,28,H_.over.win?'#2e6b2e':'#9a1f18');sans(g,'Score',480,220,13,'#7a5a3a','center',800);txt(g,String(H_.score),480,252,34,'#3a2414');
  sans(g,H_.best&&H_.over.win?'New best!':'Best: '+(SAVE.hotelBest||0),480,292,14,'#7a5a3a','center',800);sans(g,'Tenants evicted: '+(H_.total-htOutlawsLeft())+' / '+H_.total,480,316,13,'#3a2414','center',700);
  button(g,290,350,180,48,'Play again',startHotel,{size:18,fill:'#f2c94c'});button(g,490,350,180,48,'Menu',()=>{HT=null;MODE='menu';try{musicPlay('screen-menu')}catch(e){}},{size:18})}}
// hooks into the game loop and input
PIPES.update.around('055_hotel-highscore-preview#69',5569,function(_u,rdt){if(MODE==='hotel'){if(PAUSED||SETT)return;let dt=Math.min(0.05,rdt||0.016);if(typeof FX!=='undefined'&&FX.stop>0){FX.stop-=dt;dt*=0.04}hotelUpdate(dt);return}return _u(rdt)});
// Hotel input: click to shoot (or press pause / pause-menu buttons), right-click to reload, and keys (P / Escape pause, M mute...).
PIPES.onLeft.around('055_hotel-highscore-preview#70',5570,function(_l){if(MODE==='hotel'&&HT&&!HT.intro&&!HT.over&&!SETT){if(PAUSED){if(clickUI())return;PAUSED=false;return}if(!TOUCH&&Math.hypot(mx-pausePos().x,my-pausePos().y)<24){PAUSED=true;PAUSEVIEW='main';return}if(HT.W&&HT.W.slots.length>1&&mx>=SWAPR.x&&mx<=SWAPR.x+SWAPR.w&&my>=SWAPR.y&&my<=SWAPR.y+SWAPR.h){htSwitch();return}if(TOUCH){const bt=htTouchAt(mx,my);if(bt){if(bt.id==='pause'){PAUSED=true;PAUSEVIEW='main'}else if(bt.id==='act')HT.coverTgt=HT.coverTgt>0.5?0:1;else if(bt.id==='rel')htReload();else if(bt.id==='de'&&GAME_MODES.uses('deadEye'))htDeadEyeGo();return}}htShoot(false);return}return _l()});
PIPES.onRight.around('055_hotel-highscore-preview#71',5571,function(_r){if(MODE==='hotel'&&HT){if(!PAUSED)htReload(true);return}return _r()});
PIPES.onKey.around('055_hotel-highscore-preview#72',5572,function(_k,code){if(MODE==='hotel'&&HT&&!HT.intro&&!HT.over){if(SETT){if(code==='Escape'||code==='Enter')closeSettings();return}if(code==='KeyP'||code==='Escape'){PAUSED=!PAUSED;PAUSEVIEW='main';return}if(code==='KeyM'){muted=!muted;return}if(PAUSED)return;if(code==='KeyR')htReload();if(code==='KeyW'){HT.coverTgt=HT.coverTgt?0:1}if(code==='KeyS')htDeadEyePop();if(code==='KeyQ')htSwitch();if(code==='Digit1')htSwitch(0);if(code==='Digit2')htSwitch(1);return}return _k(code)});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{startHotel,htGet:()=>HT,htShoot,htHurt,hotelUpdate,update,onLeft,onKey});

// the Campaign trail HUD, reused: hearts panel, timer, money, boss bar for Hampton, the two revolver cylinders, the pause button
function hotelHUD(g,H_){if(H_.slow)htSlowTint(g);if(H_.reveal)htRevealHUD(g);
 drawHotelHUD(g); // the campaign's widgets (085_hotel_hud.js)
 htSlots(g)}


/* ---------- Jumper outlaw (yellow shirt, red bandana) + Stage 3 power-up crows ---------- */
/**
 * THE JUMPER (yellow shirt): leaps from side to side across the street, dodging your shots while he's on his feet.
 * Shoot him in mid-air to bring him down. Appears on stages 4, 5, 8 and 9 (indices 3, 4, 7, 8).
 */
const JUMP_STAGES=[3,4,7,8];
/** True if Jumpers can appear here: those stages only, not on the train chase or inside the train, not at the range. */
function jumperOK(){return !!G&&!G.range&&JUMP_STAGES.includes(G.i)&&G.st.type!=='chase'&&G.st.type!=='interior'}
/** A random roll for a Jumper (more likely with a higher 'jumpF' tuning). */
function jumperRoll(){return jumperOK()&&Math.random()<tune('jumpF')/6}
/** Creates a Jumper on a ground strip: standing, kept 40 px from the ends; noJumpIn = he's already there rather than leaping in. */
function makeJumper(sp,noJumpIn){const lo=sp.path[0]+40,hi=sp.path[1]-40,x=rand(lo,hi),e=makeEnemy(sp,'yellow',{stand:true,x});
 Object.assign(e,{tier:'yellow',jumper:true,hp:1,patrol:false,stand:true,bottle:false,tall:false,hatOn:false});
 if(G.phase==='boss'&&e.x<100+6*e.s)e.x=100+6*e.s+rand(0,120);
 e.tmax=e.timer=4*tune('ring');if(!G.jHint){G.jHint=1;hint('Jumper! He rolls away from the first shot. One more hit drops him.')}
 G.jumpN=(G.jumpN||0)+1;e.jNo=G.jumpN;if(!noJumpIn&&G.st.type!=='bridge'&&Math.random()<0.4){const d=Math.random()<.5?1:-1;e.dir=d;jumpTo(e,d>0?-70:W+70,e.x,true)}
 return e}
// bridge deck edges at a given height (the deck is a trapezoid)
/** The bridge deck's left and right edges at height y (it widens towards the camera). */
function deckEdges(y){const f=clamp((y-330)/210,0,1);return[380-340*f,580+340*f]}
/** Starts a leap from x0 to x1 (longer and higher when jumping in from off-screen), with a "hup!" from his voice. */
function jumpTo(e,x0,x1,fromOff){Object.assign(e,{state:'jump',jx0:x0,jx1:x1,jt:0,jd:fromOff?0.95:0.75,jy:0,jumped:true,rise:1,held:false});e.dir=x1>=x0?1:-1;
 voice({f0:e.vf*1.15,fm:e.vfm,dur:0.16,curve:[0.95,1.35],v:'u',vol:0.32,rasp:0.25});SFX.hup()}
// first hit on a standing Jumper: he tuck-and-rolls to one side instead (counts as a hit)
/** Hit while on his feet: instead of taking damage he leaps 170–250 px to one side (away from the strip's ends). */
function jumperDodge(e){const p=e.sp.path,lo=p[0]+30,hi=p[1]-30;let d=Math.random()<.5?1:-1,dist=rand(170,250);
 if(e.x+d*dist>hi||e.x+d*dist<lo)d=-d;let tx=clamp(e.x+d*dist,lo,hi);e.offEdge=false;
 if(G.st.type==='bridge'){const[L,R]=deckEdges(e.footY);if(e.opener||(!G.jFell&&e.jNo>=3)||Math.random()<0.4){d=e.x<480?-1:1;tx=d<0?L-70:R+70;e.offEdge=true}else tx=clamp(tx,L+40,R-40)}
 stat('jumperDodges');pop('Dodged!',e.x,eTop(e)-16,'#fff8ec',20);jumpTo(e,e.x,tx,false)}
/** Each frame of a leap: moves across, rising and falling in an arc (sin), then lands with a squash. */
function updJump(e,dt){e.jt+=dt*tune('jump');const f=Math.min(1,e.jt/e.jd);e.x=e.jx0+(e.jx1-e.jx0)*f;e.jy=Math.sin(f*Math.PI)*(e.jd>0.9?170:130);
 if(f<1)return;e.jy=0;if(e.offEdge){jumperFall(e);return}
 e.state='active';e.prone=true;e.tmax=e.timer=3*tune('ring');SFX.thud();for(let k=0;k<4;k++)G.fx.push({k:'dust',x:e.x+rand(-60,60),y:e.footY-4,t:rand(0,0.1)})}
// off the Canyon Bridge: keeps falling, screaming, quieter and quieter
/** Shot down on the canyon bridge: he falls off the bridge (counts as a knock-out, with his money and a scream). */
function jumperFall(e){G.jFell=(G.jFell||0)+1;stat('jumpersFell');e.state='fall';e.t=0;e.vy=-240;e.jy=0;if(e.sp.busy===e)e.sp.busy=null;
 G.kills++;const kp=Math.round(PTS.yellow*cm()*tune('ptsK'));G.score+=kp;G.time+=2;pop('Fell off! +$'+kp,e.x,e.footY-60,'#f2c94c',22);
 // "hup" when he rolled, now a surprised "whoops!" as the deck runs out, then the long scream
 const vf=e.vf||150,fm=e.vfm||1;voice({f0:vf*1.25,fm,dur:0.13,curve:[1,1.35],v:'u',vol:0.34,rasp:0.15});setTimeout(()=>voice({f0:vf*1.3,fm,dur:0.24,curve:[1.4,1.1,0.85],v:'o',vol:0.36,rasp:0.15}),140);
 setTimeout(()=>screamSyn({f0:330*rand(0.93,1.05),pitch:[1,1.08,1,0.9,0.78,0.66],vib:0.04,vibHz:6,v:'ah'}),520);G.fallThud=3.6}
// 3-second falling wail (hub option 1): slides down, fades and muffles with distance, then a thud
/** The falling scream, made with the sound system: a harsh tone sliding down in pitch over 3 seconds. */
function screamSyn(o){const a=audio();if(!a)return;const t=a.currentTime,D=3;
 const osc=a.createOscillator();osc.type='sawtooth';const f=new Float32Array(o.pitch.map(m=>o.f0*m));osc.frequency.setValueCurveAtTime(f,t,D);
 const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=o.vibHz;lg.gain.value=o.f0*o.vib;lfo.connect(lg);lg.connect(osc.frequency);
 const out=a.createGain(),gate=a.createGain();out.gain.setValueAtTime(0.0001,t);out.gain.exponentialRampToValueAtTime(0.5,t+0.06);out.gain.exponentialRampToValueAtTime(0.18,t+D*0.5);out.gain.exponentialRampToValueAtTime(0.0008,t+D);
 // syllables: gate the sound and change vowels (gibberish)
 gate.gain.setValueAtTime(1,t);const syl=o.syl||[];let tt=t;for(const[vw,d]of syl){gate.gain.setValueAtTime(0.15,tt);gate.gain.linearRampToValueAtTime(1,tt+0.03);tt+=d}
 const F=[0,1,2].map(i=>{const bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=[8,10,12][i];const g=a.createGain();g.gain.value=[3,1.7,0.8][i];osc.connect(bp);bp.connect(g);g.connect(gate);return bp});
 let ts=t;const seq=syl.length?syl:[[o.v||'ah',D]];for(const[vw,d]of seq){const V=VOW[vw];F.forEach((bp,i)=>bp.frequency.setValueAtTime(V[i]*(o.fm||1.1),ts));ts+=d}
 gate.connect(out);
 // a little distance as he falls: low-pass closes over the 3 seconds
 const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(6000,t);lp.frequency.exponentialRampToValueAtTime(1100,t+D);out.connect(lp);lp.connect(busOut('voice'));
 osc.start(t);lfo.start(t);osc.stop(t+D+0.05);lfo.stop(t+D+0.05);
 setTimeout(()=>{tone(70,0.35,'sine',0.5,38);noise(0.18,500,0.35);setTimeout(()=>noise(0.12,300,0.15),90)},D*1000+40)}
/** Each frame of a fall: gravity pulls him down until he's well off the bottom of the screen. */
function updFall(e,dt){e.jt+=dt;e.vy+=620*dt;e.jy-=e.vy*dt;if(e.t>2.2&&e.footY-e.jy-10*e.s>H+40)e.dead=true} // falls all the way down off the screen
/** The Jumper's skin colour (for the lying-down drawing). */
const JSKIN='#e8b48a';
/** Draws a Jumper lying on the ground (knocked out), at see-through amount a. */
function drawProne(g,e,a){const s=e.s,o=TIERS.yellow;g.save();g.globalAlpha=a;g.translate(e.x,e.footY);g.scale(e.dir,1);
 g.save();g.translate(0,-3.7*s);g.rotate(Math.PI/2);g.scale(0.62,1);g.drawImage(SP.enemy.yellow.stand,-6*s,-9*s,12*s,18*s);g.restore();
 // on his side, both arms stacked one above the other, reaching straight at you; each widens toward the hand and you look down a small barrel
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*s,y*s,w*s,h*s)},Q=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s));g.closePath();g.fill()};
 for(const[sx,sy,hx,hy]of[[3.4,-3.4,3.6,-2.0],[3.4,-6.2,3.4,-6.4]]){Q([[sx-0.7,sy-0.6],[sx+0.7,sy-0.6],[hx+1.2,hy],[hx-1.2,hy]],o.shirt);Q([[sx-0.7,sy-0.6],[sx-0.2,sy-0.6],[hx-0.5,hy],[hx-1.2,hy]],'#d8a83a');R(hx-1.2,hy-0.2,2.4,1.2,JSKIN);
  const gw=2.4,gh=2,cy=hy+0.5;R(hx-gw/2,cy-gh/2,gw,gh,'#3a3a3a');R(hx-gw/2,cy-gh/2,gw,0.35,'#5a5f66');R(hx-0.75,cy-0.75,1.5,1.5,'#555c66');R(hx-0.45,cy-0.45,0.9,0.9,'#22262c');R(hx-0.25,cy-0.25,0.5,0.5,'#000')}
 g.restore()}
/** Draws a Jumper tucked into a spinning ball in mid-air. */
function drawTuck(g,e,y,a){const s=e.s;g.save();g.globalAlpha=a;g.translate(e.x,y);g.rotate(e.dir*e.jt*14);g.scale(0.9,0.62);g.drawImage(SP.enemy.yellow.stand,-6*s,-9*s,12*s,18*s);g.restore()}
/** Draws a Jumper in whatever state he's in: tucked in a leap or fall, lying down, or standing. */
function drawJumper__core(g,e){if(e.state==='jump'||e.state==='airdie'){drawTuck(g,e,e.footY-5.6*e.s-e.jy,1);return}
 if(e.state==='fall'){drawTuck(g,e,e.footY-5.6*e.s-e.jy,1);if(G.st.type==='bridge'&&G.bg)bridgeFront(g,e.footY);return}
 drawProne(g,e,e.state==='dying'?Math.max(0,1-e.t/0.7):1)}
/** The hit box of a Jumper lying down (wide and low). */
function proneRect(e){const s=e.s;return e.dir>0?{x:e.x-9*s,y:e.footY-7.5*s,w:24*s,h:7.5*s}:{x:e.x-15*s,y:e.footY-7.5*s,w:24*s,h:7.5*s}}

/* Stage 3: a crow swoops in for every power-up */
/**
 * Stage 3's crow thieves: a crow swoops down for any power-up lying around and flies off with it. Shoot the crow
 * and you get the power-up it was carrying, plus $50.
 */
function updThieves(dt){if(G.i!==2||G.range)return;G.thieves=G.thieves||[];const V=230*tune('crow');
 for(const p of G.pickups){if(p.crow)continue;const side=p.x<480?-1:1,c={x:side<0?-40:W+40,y:rand(80,140),p,state:'in',fr:0,far:-side};p.crow=c;G.thieves.push(c);caw()}
 for(const c of G.thieves){c.fr+=dt;const live=c.p&&G.pickups.includes(c.p);
  if(c.state==='in'){if(!live){c.state='out';c.p=null}else{const tx=c.p.x,ty=c.p.y-24,dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy);c.vx=dx/d*V;c.vy=dy/d*V;if(d<=V*dt+2){c.x=tx;c.y=ty;c.p.held=true;c.state='out'}else{c.x+=c.vx*dt;c.y+=c.vy*dt}}}
  if(c.state==='out'){if(c.p&&!live)c.p=null;const tx=c.far>0?W+60:-60,ty=70,dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy)||1;c.vx=dx/d*V;c.vy=dy/d*V;c.x+=c.vx*dt;c.y+=c.vy*dt;if(c.p){c.p.x=c.x;c.p.y=c.y+24}
   if(c.x<-50||c.x>W+50){if(c.p){G.pickups=G.pickups.filter(q=>q!==c.p);stat('puStolen');pop('The crow got it!',c.far>0?W-110:110,110,'#d6332a',18)}c.dead=true}}
  if(c.state==='scatter'){c.vy-=600*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;if(c.y<-40)c.dead=true}}
 G.thieves=G.thieves.filter(c=>!c.dead)}
/** True (and the crow is shot) if a shot at (x, y) hits a thieving crow. */
function thiefHit(x,y){if(!G.thieves)return false;for(const c of G.thieves){if(c.state!=='scatter'&&Math.abs(x-c.x)<30&&Math.abs(y-c.y)<22){thiefShot(c);return true}}return false}
/** A thieving crow is shot: it caws and scatters; if it was carrying a power-up, you collect it and +$50 (otherwise just "Caw!"). */
function thiefShot(c){caw();stat('crowsShot');const p=c.p;c.state='scatter';c.vy=-200;c.vx=(c.vx||0)*0.4;c.p=null;
 if(p&&G.pickups.includes(p)){G.pickups=G.pickups.filter(q=>q!==p);G.score+=50;applyPickup(p.type,c.x,c.y-20);pop('+$50',c.x,c.y+16,'#fff1b0',18)}else pop('Caw!',c.x,c.y-14,'#fff8ec',16)}
/** Draws the thieving crows (flapping, facing their way). */
function drawThieves(g){if(!G.thieves)return;for(const c of G.thieves){const s=(c.fr*8%2<1)?SP.p.crowA:SP.p.crowB;g.save();if((c.vx||0)<0){g.translate(c.x*2,0);g.scale(-1,1)}g.drawImage(s,c.x-22,c.y-14,44,28);g.restore()}}

// air shot: hit a Jumper mid-roll and he drops in one shot, with a bonus
/** A shot at a Jumper in mid-air: if it hits, he drops out of the air (airdie) and lands knocked out. */
function airShot(x,y){for(const e of G.enemies){if(!e.jumper||e.state!=='jump'||e.dead)continue;const s=e.s,cy=e.footY-5.6*s-e.jy;if(Math.abs(x-e.x)<8*s+HITPAD&&Math.abs(y-cy)<7*s+HITPAD){
  if(e.offEdge){jumperFall(e);const b=Math.round(250*cm()*tune('ptsK'));G.score+=b;stat('airShots');pop('Air shot! +$'+b,e.x,cy-70,'#f2c94c',22);return true}
  e.state='airdie';e.vy=0;e.offEdge=false;if(e.sp.busy===e)e.sp.busy=null;G.kills++;stat('airShots');const kp=Math.round((PTS.yellow+250)*cm()*tune('ptsK'));G.score+=kp;G.time+=2;SFX.hit();deathCry(e.vf,e.vfm);pop('Air shot! +'+kp,e.x,cy-40,'#f2c94c',24);return true}}return false}
/** Each frame of a mid-air knock-out: falls, then hits the ground with a thud and a puff of dust. */
function updAirDie(e,dt){e.vy+=900*dt;e.jy-=e.vy*dt;e.jt+=dt*0.4;if(e.jy<=0){e.jy=0;e.prone=true;e.state='dying';e.t=0;SFX.thud();G.fx.push({k:'dust',x:e.x,y:e.footY-4,t:0})}}

// the part of the bridge deck nearer the camera than a falling outlaw is drawn back over him, so he drops behind it
/** The front edge of the canyon bridge, drawn over anything below the deck (so fallers disappear behind it). */
function bridgeFront(g,y){y=Math.max(330,y);const[L,R]=deckEdges(y),[L2,R2]=deckEdges(540),rl=v=>374-(v-322)*340/188,rr=v=>586+(v-322)*340/188,t=y-36;g.save();g.beginPath();
 g.moveTo(L-2,y);g.lineTo(R+2,y);g.lineTo(R2+2,540);g.lineTo(L2-2,540);g.closePath(); // deck nearer than him
 g.moveTo(rl(t)-10,t);g.lineTo(L,t);g.lineTo(L2,540);g.lineTo(rl(540)-10,540);g.closePath(); // left railing and posts
 g.moveTo(R,t);g.lineTo(rr(t)+10,t);g.lineTo(rr(540)+10,540);g.lineTo(R2,540);g.closePath(); // right railing and posts
 g.clip();g.drawImage(G.bg,0,0,W,H);g.restore()}


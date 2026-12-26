/* ---------- Dec 20 (2) ----------
   1 s of invincibility after a hit · heat haze only on the far landscape · weapons in more modes */
/* ---------- Invincibility after a hit (every mode that uses the campaign's damage rules) ----------
   What it does: after you lose a heart you can't be hurt again for 1 second, and the heart blinks while that lasts.
   Why: without it, two outlaws firing at the same moment can take two hearts at once, which feels unfair.

   How it works, in simple terms:
   - Each player is an "entity" (a bundle of data pieces called components). One of those pieces is Invulnerable,
     which holds `time` = seconds of invincibility left, and `duration` = how many seconds a hit gives (1).
   - The campaign's player entity is ENGINE.player. Other modes (the Hotel) have their own and hand it over through
     their stand-in stage object as G.playerBinding.
   - We wrap the shared hurt() function: before the damage happens we ask canBeHurt(); if the timer is still running
     the hit is ignored. If the hit did take a heart (and you're still alive) we start the timer with startInvulnerable().
   - The timer counts down in InvulnerabilitySystem (shooter/systems/InvulnerabilitySystem.js). */

/** The player binding (the link between a mode's state and its player entity) for the mode being played, or null. */
function damagePlayer() {
  if (MODE === 'play') { ENGINE.player.sync(G, RUN); return ENGINE.player; } // campaign: make sure it's linked to this stage
  return (G && G.playerBinding) || null;                                     // another mode's own player, if it has one
}

// Order 7801: runs outside (before and after) the core damage code, so it can block a hit or react to one.
PIPES.hurt.around('078_invulnerable', 7801, function (realHurt, n, src) {
  if (!G || G.phase === 'done') return realHurt(n, src);  // stage over: nothing to protect
  const P = damagePlayer();
  if (!P) return realHurt(n, src);                         // a mode without a player entity: plain damage
  if (!canBeHurt(ENGINE.world, P.player)) return;          // still invincible from the last hit: ignore this one
  const hpBefore = G.hp;
  realHurt(n, src);                                        // the normal damage (combo break, warnings, -1 pop...)
  if (G && G.hp < hpBefore && G.hp > 0) startInvulnerable(ENGINE.world, P.player); // lost a heart: start the 1 s
});

// Counts the campaign's timers down every frame (the ECS systems: invincibility, outlaw reaction times).
// The Hotel counts its own player's timer in 080_hotel.js, so it doesn't tick the campaign's outlaws.
PIPES.update.after('078_world_systems', 7884, function (rdt) { if (G && MODE === 'play' && !PAUSED) ENGINE.world.update(rdt); });

/** The blink: a pale circle flashes over the heart (top left, at 42,40) 5 times a second while invincible.
 *  @param g the canvas to draw on  @param t seconds of invincibility left */
function drawInvBlink(g, t) {
  if (!(t > 0) || Math.floor(t * 10) % 2 !== 0) return;  // off on odd tenths of a second, so it flickers
  g.save(); if (typeof K !== 'undefined') g.setTransform(K, 0, 0, K, 0, 0); // K = the screen's scale factor
  g.globalAlpha = 0.55; g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(42, 40, 24, 0, 7); g.fill(); g.restore();
}
// Drawn after everything else. Not while paused, so it never shows on top of the pause menu.
PIPES.render.after('078_dec-20-2#185', 7885, function () {
  if (PAUSED) return;
  if (MODE === 'play' && G) drawInvBlink(ctx, G.invT);        // campaign: G.invT is the Invulnerable timer
  else if (MODE === 'hotel' && HT) drawInvBlink(ctx, HT.invT); // Hotel: same timer on its own player
});

// heat haze: only the far landscape (sky and mountains) shimmers, near the ground line; buildings, props, outlaws and townsfolk stay sharp
function hzOn(){return G&&MODE==='play'&&qOn('light',true)&&!qOn('batt',false)&&G.st&&(G.st.type==='town'||G.st.type==='bridge'||G.st.type==='chase')&&!G.range}
/** Builds the far landscape layer (sky and mesas only) that the heat haze ripples. */
function hzBuild(){const far=document.createElement('canvas');far.width=W;far.height=H;const f=far.getContext('2d');f.imageSmoothingEnabled=false;f.fillStyle='#f8e4bc';f.fillRect(0,0,W,H);f.drawImage(BACKDROP2(),0,60,960,300);
 const near=document.createElement('canvas');near.width=W;near.height=H;const n=near.getContext('2d');n.drawImage(G.bg,0,0);const yb=362,A=n.getImageData(0,0,W,yb),B=f.getImageData(0,0,W,yb),a=A.data,b=B.data;
 for(let i=0;i<a.length;i+=4){if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])<8)a[i+3]=0}n.putImageData(A,0,0);G.hz={far,near,bg:G.bg}}
/** Heat haze: redraws a band of the picture in 3-pixel strips, each nudged sideways by a wave — stronger lower down, near the hot ground. */
function hzStrips(g,src,y0,y1,sy0){const t=performance.now()/1000;for(let y=y0;y<y1;y+=3){const k=Math.min(1,Math.max(0,(y-y0)/(y1-y0))),amp=2.2*k*k,dx=Math.sin(y*0.45+t*5)*amp;if(Math.abs(dx)<0.2)continue;g.drawImage(src,0,(sy0==null?y:y-y0+sy0),src.width===W?W:src.width,3,dx,y,W,3)}}
// Apply the haze to the far landscape in the town and bridge stages (not while a building is jolting).
PIPES.drawStageBg.around('078_dec-20-2#186',7886,function(_d,g){if(!hzOn()||G.st.type==='chase'||!G.bg||(G.st.bld&&G.st.bld.length&&stageBlds().some(b=>b.jolt>0||b.wob>0)))return _d(g);
 if(!G.hz||G.hz.bg!==G.bg){try{hzBuild()}catch(e){return _d(g)}}g.drawImage(G.hz.far,0,0);hzStrips(g,G.hz.far,210,362);g.drawImage(G.hz.near,0,0)});
// train chase: the mountains are drawn fresh each frame, so their band is copied once and redrawn in shimmering strips
const HZT=document.createElement('canvas');
// The chase stage gets the haze on its far scenery too.
PIPES.chaseSky.around('078_dec-20-2#187',7887,function(_cs,g,sc,t){const r=_cs(g,sc,t);if(!hzOn())return r;try{const m=g.getTransform(),y0=250,y1=328,dy0=Math.round(m.d*y0+m.f),dh=Math.round(m.d*(y1-y0));if(HZT.width!==g.canvas.width||HZT.height!==dh){HZT.width=g.canvas.width;HZT.height=dh}
 const h=HZT.getContext('2d');h.clearRect(0,0,HZT.width,dh);h.drawImage(g.canvas,0,dy0,g.canvas.width,dh,0,0,g.canvas.width,dh);g.save();g.setTransform(1,0,0,1,0,0);const tt=performance.now()/1000;
 for(let y=0;y<dh;y+=3){const k=y/dh,dx=Math.sin((y0+y/m.d)*0.45+tt*5)*1.7*k*k*m.a;if(Math.abs(dx)<0.3)continue;g.drawImage(HZT,0,y,HZT.width,3,dx,dy0+y,HZT.width,3)}g.restore()}catch(e){}return r});
// tests only: hand out the final, fully wrapped versions (this file is concatenated last)
if(window.__TESTMODE)Object.assign(window.__DGX,{hurt,drawStageBg,hzOn,update,render,onKey,onLeft,fireTouch,drawCrosshair,bottled,bottledTap,touchBtn,dbgEnding,throwBottle,getEnding:()=>ENDING,getMode:()=>MODE,getPaused:()=>PAUSED,RH,RS,rsRaise,i3sign,throwSpr,SPx:()=>SP});


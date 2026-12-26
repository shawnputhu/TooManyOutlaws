/* ---------- Outlaw roles (approved Dec 13/14) ----------
   green: 1 hit · orange: 2 hits, bandolier, throws bottles · blue: 2 hits, patrols or stands, the only hostage-taker
   red: 3 hits, the tough guy: walks to your cover (7 s at least), staggers back when shot, waits there and hits you when you pop out
   windows and high spots: green and orange only · blue and red: ground only */
// smooth scaling for anything that changes size: a crisp 8x copy, scaled down with high-quality smoothing
const SM8=new Map();
/**
 * SMOOTH DEPTH, in simple terms: the tough red outlaw grows smoothly as he walks toward you. Pixel art scaled by odd
 * amounts looks jagged, so each sprite is first blown up 8× with sharp pixels (sm8, kept in SM8), then drawn with
 * smoothing on — big pixels that still glide smoothly in size. drawSpr picks smooth or plain drawing.
 */
function sm8(spr){let c=SM8.get(spr);if(!c){c=document.createElement('canvas');c.width=spr.width*8;c.height=spr.height*8;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(spr,0,0,c.width,c.height);SM8.set(spr,c)}return c}
function drawSpr(g,spr,x,y,w,h,smooth){if(!smooth||!fOn('smoothDepth')){g.drawImage(spr,x,y,w,h);return}const o=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(sm8(spr),x,y,w,h);g.imageSmoothingEnabled=o}
/** Sets an outlaw's colour and what comes with it: health (one more with the Tough Hides twist), bottles (orange), ammo belts (blue / orange 1, red 2). */
function setTier(e,t){e.tier=t;e.hp=HP[t]+(dmod('tough')?1:0);e.bottle=t==='orange';e.band=(t==='blue'||t==='orange')?1:t==='red'?2:0}
// When an outlaw is made: give him his role (who may stand where; reds walk toward you).
PIPES.makeEnemy.around('057_outlaw-roles-approved-dec-13-14#75',5775,function(_mk,sp,tier,opt){const e=_mk(sp,tier,opt);if(!G||G.range||e.jumper)return e;
 const ground=sp.kind==='ground';
 const low=sp.kind==='door'||sp.kind==='pop';// street level, behind a prop or in a doorway: blue may stand there, red only walks the street
 if(low&&e.tier==='red')setTier(e,'blue');
 else if(!ground&&!low&&(e.tier==='blue'||e.tier==='red'))setTier(e,G.i>=2&&!G.chase&&Math.random()<fV('orWinP')?'orange':'green');
 if(e.bottle||e.tier==='orange')setTier(e,'orange');
 if(e.tier==='red'&&ground&&!(opt&&opt.force)&&fOn('redTough')&&!G.chase){e.tough=true;e.patrol=false;e.stand=true;e.rt='walk';e.x0=e.x;e.y0=e.footY;e.stride=0;e.k=1;e.cd=0;
  e.tx=clamp(lerp(e.x,480,0.35),240,720);e.ty=fV('redNear');e.spd=Math.hypot(e.tx-e.x,e.ty-e.footY)/Math.max(7,fV('redWalk'))}
 return e});
/** A red outlaw's size: normal for his distance, plus extra "loom" as he gets close. */
function redScale(e){e.k=1+fV('redLoom')*SS01((e.footY-470)/90);e.s=gs(e.footY)*e.k}
/** A red outlaw each frame: staggers back when shot, walks toward your cover (at least 7 s), waits there, and hits you when you pop out. */
function redUpd(e,dt){e.smooth=true;
 if(e.stag>0){e.stag-=dt;const f=Math.max(0,e.stag)/fV('redStagT');e.lean=-Math.sin(f*Math.PI)*0.18*(e.x<480?1:-1);if(e.back>0){const m=Math.min(e.back,dt*110),ux=e.tx-e.x,uy=e.ty-e.footY,L=Math.hypot(ux,uy)||1;e.back-=m;e.x-=ux/L*m;e.footY-=uy/L*m;redScale(e)}return}
 e.lean=0;
 if(e.rt==='walk'){const ux=e.tx-e.x,uy=e.ty-e.footY,L=Math.hypot(ux,uy);if(L<2){e.rt='wait';e.walking=false;e.cd=0.4;e.t=0;pop('He\'s at your cover!',e.x,eTop(e)-16,'#ff8a6a',20);return}
  const v=Math.min(L,e.spd*dt*Math.min(1,0.4+e.t));e.x+=ux/L*v;e.footY+=uy/L*v;e.stride+=v/gs(e.footY)*1.6;e.fr=Math.floor(e.stride)%2;e.dir=ux>=0?1:-1;e.walking=true;redScale(e)}
 else if(e.rt==='wait'){e.cd-=dt;if(playerExposed()&&e.cd<=0&&G.phase!=='done'){e.rt='swing';e.sw=0;SFX.eshot&&noise(0.12,700,0.3);tone(95,0.2,'sine',0.35,45);hurt(1,'tough');G.shake=16}}
 else if(e.rt==='swing'){e.sw+=dt;e.lean=Math.sin(Math.min(1,e.sw/0.18)*Math.PI)*0.16*(e.x<480?-1:1);if(e.sw>0.35){e.rt='wait';e.cd=fV('redWind')}}}
// (This file used to change how some outlaws behave here; that code moved to game/systems/OutlawBehaviours.js, OUTLAW_OVERRIDES.)

PIPES.damageEnemy.around('057_outlaw-roles-approved-dec-13-14#77',5777,function(_dm,e,dmg,x,y){const was=e.hp;_dm(e,dmg,x,y);if(e.tough&&e.hp>0&&e.hp<was&&e.state==='active'){e.stag=fV('redStagT');e.back=fV('redPush');grunt(e.vf*0.8,e.vfm)}});
// no aim ring for the tough guy; a warning over your cover while he waits behind it
PIPES.drawEnemyRing.around('057_outlaw-roles-approved-dec-13-14#78',5778,function(_r,g,e){if(!e.tough)return _r(g,e);if(e.state!=='active'||e.dead)return;
 if((e.rt==='wait'||e.rt==='swing')&&G.coverT>0.5){const x=e.x,y=468-G.coverT*250-34,p=1+Math.sin(performance.now()/125)*0.08;g.save();g.translate(x,y);g.scale(p,p);g.fillStyle='#d6332a';g.beginPath();g.arc(0,0,22,0,7);g.fill();g.lineWidth=3;g.strokeStyle='#fff8ec';g.stroke();sans(g,'!',0,1,28,'#fff8ec','center',900);g.restore();outlined(g,T('He\'s waiting at your cover'),x,y-36,16,'#fff8ec')}});


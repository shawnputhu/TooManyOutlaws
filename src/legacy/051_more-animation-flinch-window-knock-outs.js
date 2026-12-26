/* ---------- more animation: flinch, window knock-outs, arrows, pinned hats ---------- */
PIPES.fireGuns.around('051_more-animation-flinch-window-knock-outs#55',5155,function(_fg,guns){LASTW='six';return _fg(guns)});
// flinch: an outlaw who takes a hit but stays up rocks back for a moment
PIPES.damageEnemy.around('051_more-animation-flinch-window-knock-outs#56',5156,function(_dm,e,dmg,x,y){const hp0=e.hp;_dm(e,dmg,x,y);if(e.hp<hp0&&e.hp>0&&fOn('flinch')){e.flinch=fV('flDur');e.flinch0=e.flinch;e.flDir=x<e.x?1:-1}});
// window knock-outs and the bow's pinned hat
PIPES.killEnemy.around('051_more-animation-flinch-window-knock-outs#57',5157,function(_k,e){const w=LASTW;_k(e);if(e.state!=='dying')return;
 if(e.sp&&e.sp.kind==='window'&&!e.sp.dyn&&e.clip&&!e.d8&&fOn('winKO')){e.winKO=Math.random()<0.5?'slump':'back';e.winTop=eTop(e);e.winT=0}
 if(w==='bow'&&!e.hatGone&&!e.hatOn&&fOn('arrows')&&!G.chase){e.d8hatless=true;const T=TIERS[e.tier],top=eTop(e);ARROWS.push({pin:true,x:e.x+rand(-14,14),y:top-6*e.s,s:e.s*0.8,col:T.hat,band:T.band,t:0.12,stick:fV('arrowT')+1})}});
// (This file used to change how some outlaws behave here; that code moved to game/systems/OutlawBehaviours.js, OUTLAW_OVERRIDES.)

PIPES.drawEnemy.around('051_more-animation-flinch-window-knock-outs#59',5159,function(_d,g,e){
 if(e.state==='dying'&&e.winKO){drawWinKO(g,e);return}
 if(e.flinch>0&&e.state!=='dying'){const k=e.flinch/(e.flinch0||0.2),a=Math.sin((1-k)*Math.PI)*fV('flAng')*e.flDir;g.save();g.translate(e.x,e.footY);g.rotate(a);g.translate(-e.x,-e.footY-Math.sin((1-k)*Math.PI)*e.s*1.2);_d(g,e);g.restore();return}
 return _d(g,e)});
/** An outlaw knocked out in a window, one of two ways: he jerks back then folds forward over the sill, or he falls backward into the dark room; then he fades. */
function drawWinKO__core(g,e){const t=e.winT,s=e.s,c=e.clip,spr=(e.tall?SP.enemyNH:SP.enemy)[e.tier].stand,top=e.winTop,sill=c.y+c.h,fade=t>1.1?Math.max(0,1-(t-1.1)/0.35):1;g.save();g.globalAlpha=fade;
 if(e.winKO==='slump'){// jerks back, then folds forward over the sill, head and arms hanging over the edge
  g.beginPath();g.rect(c.x-4*s,c.y,c.w+8*s,c.h+5*s);g.clip();const f=SS01((t-0.3)/0.45),jerk=t<0.3?Math.sin(t/0.3*Math.PI)*2*s:0,ang=f*0.5*(e.x<480?1:-1);
  g.translate(e.x,sill);g.rotate(ang);g.translate(0,-(sill-top)+f*(sill-top-6*s)-jerk);g.scale(1,1-f*0.25);g.drawImage(spr,-6*s,0,12*s,18*s)}
 else{// knocked backwards into the dark room
  g.beginPath();g.rect(c.x,c.y,c.w,c.h);g.clip();const f=SS01((t-0.15)/0.7),sc=1-f*0.25;g.translate(e.x,top+f*10*s);g.scale(sc,sc);g.drawImage(spr,-6*s,0,12*s,18*s);g.globalAlpha=fade*f*0.75;g.fillStyle='#14100c';g.fillRect(-6*s,0,12*s,18*s)}
 g.restore()}
// arrows in flight and stuck, and hats pinned to the wall
PIPES.update.after('051_more-animation-flinch-window-knock-outs#60',5160,function(rdt){const d=Math.min(0.05,rdt);for(const a of ARROWS)a.t+=d;for(let i=ARROWS.length-1;i>=0;i--){const a=ARROWS[i];if(a.t>0.12+(a.far?a.far.T:0)+a.stick)ARROWS.splice(i,1)}if(MODE!=='play'&&ARROWS.length)ARROWS.length=0});
// Draw the arrows: flying in, then stuck where they hit for a while.
PIPES.renderPlay.around('051_more-animation-flinch-window-knock-outs#4',5101,function(_rp,g){_rp(g);if(!G)return;for(const a of ARROWS){const fly=Math.min(1,a.t/0.12);g.save();
 if(a.pin){const fade=Math.min(1,(0.12+a.stick-a.t)/0.5),s=a.s;g.globalAlpha=fade;g.translate(a.x,a.y);g.fillStyle=a.col;g.fillRect(-4*s,0,8*s,1*s);g.fillRect(-2*s,-2*s,4*s,2*s);g.fillStyle=a.band;g.fillRect(-2*s,-0.6*s,4*s,0.6*s);g.fillStyle='#8a5a2b';g.fillRect(-1*s,-1.4*s,6*s,0.5*s);g.fillStyle='#c0392b';g.fillRect(4*s,-1.8*s,1.6*s,1.3*s);g.restore();continue}
 if(a.far&&a.t>0.12){const F=a.far,u=Math.min(1,(a.t-0.12)/F.T),px=lerp(a.x,F.lx,u),py=lerp(a.y,F.ly,u)-F.arc*Math.sin(u*Math.PI),sc=lerp(0.62,0.42,u),
  dx=F.lx-a.x,dy=F.ly-a.y-F.arc*Math.PI*Math.cos(u*Math.PI),ang=Math.atan2(dy,dx);
  // flying away: shrinking with distance, then stuck in the ground far off (or gone behind a building)
  if(u>=1&&F.hidden){g.restore();continue}const fade=u<1?(F.hidden?Math.min(1,(1-u)*6):1):Math.min(1,(0.12+F.T+a.stick-a.t)/0.5);g.globalAlpha=fade;
  if(u<1){g.translate(px,py);g.rotate(ang);g.scale(sc,sc);g.fillStyle='#8a5a2b';g.fillRect(-34,-1.5,34,3);g.fillStyle='#c0392b';g.fillRect(-34,-4,7,3);g.fillRect(-34,1,7,3);g.fillStyle='#9aa2aa';g.fillRect(0,-2.5,6,5)}
  else{g.translate(F.lx,F.ly);g.rotate(ang);g.fillStyle='rgba(60,40,20,0.35)';g.fillRect(-1,2,4,1);g.scale(0.42,0.42);g.fillStyle='#8a5a2b';g.fillRect(-26,-2,26,4);g.fillStyle='#c0392b';g.fillRect(-26,-5,8,4);g.fillRect(-26,1,8,4)}
  g.restore();continue}
 const x=a.x0+(a.x-a.x0)*fly,y=a.y0+(a.y-a.y0)*fly,ang=Math.atan2(a.y-a.y0,a.x-a.x0);if(fly>=1&&a.hit){g.restore();continue}const fade=fly<1?1:Math.min(1,(0.12+a.stick-a.t)/0.5);g.globalAlpha=fade;g.translate(x,y);g.rotate(ang);const L=fly<1?34:22;
 g.fillStyle='#8a5a2b';g.fillRect(-L,-1.5,L,3);g.fillStyle='#c0392b';g.fillRect(-L,-4,7,3);g.fillRect(-L,1,7,3);if(fly<1){g.fillStyle='#9aa2aa';g.fillRect(0,-2.5,6,5)}g.restore()}});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{ARROWS:()=>ARROWS,damageEnemy,killEnemy,update,startStage});

// came to the debug menu from a level? a button takes you straight back to it, paused where you left off
PIPES.drawDebug.around('051_more-animation-flinch-window-knock-outs#61',5161,function(_dd,g){_dd(g);if(DBG.level&&G&&G.phase!=='done'){button(g,14,14,220,44,'◀ Back to the level',()=>{DBG.level=false;MODE='play';PAUSED=true;PAUSEVIEW='main'},{size:15,fill:'#f2c94c',sub:STAGES[G.i]?STAGES[G.i].name:''})}});
// Starting a stage clears the debug "Back to the level" button.
PIPES.startStage.around('051_more-animation-flinch-window-knock-outs#62',5162,function(_ss,...a){DBG.level=false;return _ss.apply(this,a)});


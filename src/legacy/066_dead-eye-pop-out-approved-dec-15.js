/* ---------- Dead-eye pop-out (approved Dec 15) ----------
   PC: W pops you out or ducks you back into cover. S pops you out with Dead-eye switched on.
   Mobile: a "Dead-eye" button appears just above Pop out while you're in cover.
   Not enough Dead-eye? You still pop out, but the meter shakes and you hear a "not ready" click.
   On the horse (train stages) S still dodges and W still speeds up. */
const DEP={shake:0};
/** Pops out with dead-eye on (or, when a boss already has you out in the open, just turns dead-eye on). */
function deadeyePop(){if(!G||G.phase==='done')return;if(G.forceOut&&G.coverTarget<0.5){deadeyeGo();return}
 G.coverTarget=0;if(deadEyeOn())deadeyeGo()}
/** Turns dead-eye on if you have a charge (and the No Dead-eye twist isn't on); otherwise the meter shakes (DEP.shake) with a "not ready" click. */
function deadeyeGo(){if(!deadEyeOn())return;if(RUN.deadeye>0.02&&!(typeof dmod==='function'&&dmod('nodeadeye'))){if(!(G.deRun>0)){const fr=RUN.deadeye-Math.floor(RUN.deadeye);G.deRun=(fr>0.02?fr:1)*4/Math.max(0.05,tune('deDrain'));G.deT0=performance.now();SFX.click()}}
 else{DEP.shake=0.55;try{tone(140,0.09,'square',0.12);setTimeout(()=>tone(110,0.1,'square',0.1),90)}catch(e){}}}
// S (your Dead-eye pop-out key) pops out with dead-eye; in the chase it's the dodge.
PIPES.onKey.around('066_dead-eye-pop-out-approved-dec-15#131',6631,function(_k,code){if(MODE==='play'&&G&&!PAUSED&&!G.chase&&!G.range&&!CTRL&&!TCONF&&(code==='KeyS'||code==='KeyW')){
  if(code==='KeyS'){deadeyePop();return}
  if(G.coverTarget>0.5)G.coverTarget=0;else if(G.forceOut)hint('No hiding. Face him!');else G.coverTarget=1;return}
 return _k(code)});
// the range keeps its lessons: W pops out / ducks, S pops out with Dead-eye
PIPES.onKey.around('066_dead-eye-pop-out-approved-dec-15#132',6632,function(_k,code){if(MODE==='play'&&G&&G.range&&!PAUSED&&!CTRL&&!TCONF&&(code==='KeyS'||code==='KeyW')){if(code==='KeyS'){deadeyePop();return}G.coverTarget=G.coverTarget>0.5?0:1;return}return _k(code)});
// mobile button, only while you're in cover
function depShow(){return TOUCH&&deadEyeOn()&&G&&MODE==='play'&&!G.chase&&G.phase!=='done'&&G.coverTarget>0.5&&!isPortrait()}
// Touch: the Dead-eye button appears above Pop out while you're in cover; pressing it does the same; draw it.
PIPES.touchBtns.around('066_dead-eye-pop-out-approved-dec-15#133',6633,function(_tb){const L=_tb();if(depShow()){const a=L.find(q=>q.id==='act');if(a)L.push({id:'dep',x:a.x,y:a.y-58,w:a.w,h:50})}return L});
PIPES.touchBtn.around('066_dead-eye-pop-out-approved-dec-15#134',6634,function(_t,id,ident){if(id==='dep'){if(depShow())deadeyePop();return}return _t(id,ident)});
PIPES.drawTouchHUD.around('066_dead-eye-pop-out-approved-dec-15#135',6635,function(_d,g){_d(g);if(!depShow())return;const a=touchBtns().find(q=>q.id==='dep');if(!a)return;const ready=RUN.deadeye>0.02;
 rr(g,a.x,a.y,a.w,a.h,18);g.fillStyle=ready?'#9fd0e8':'#e7dcc8';g.fill();g.lineWidth=3;g.strokeStyle='#24406e';g.stroke();
 g.beginPath();g.arc(a.x+28,a.y+a.h/2,11,0,7);g.strokeStyle='#24406e';g.lineWidth=2.5;g.stroke();g.beginPath();g.arc(a.x+28,a.y+a.h/2,3.5,0,7);g.fillStyle='#24406e';g.fill();
 txt(g,'Dead-eye',a.x+a.w/2+10,a.y+a.h/2-6,20,'#24406e');sans(g,ready?'Pop out in slow motion':'Not ready yet',a.x+a.w/2+10,a.y+a.h/2+14,11,'#24406e','center',700)});
// "not ready": the Dead-eye meter shakes with a red edge
PIPES.render.after('066_dead-eye-pop-out-approved-dec-15#136',6636,function(){if(DEP.shake>0&&MODE==='play'&&G){const g=ctx,k=DEP.shake,dx=Math.sin(performance.now()/22)*6*k/0.55;g.save();rr(g,10+dx,74,262,46,23);g.lineWidth=4;g.strokeStyle=`rgba(214,51,42,${Math.min(1,k*2)})`;g.stroke();
  outlined(g,'Dead-eye not ready',141+dx,134,14,'#d6332a');g.restore()}});
// The meter shake fades out.
PIPES.update.after('066_dead-eye-pop-out-approved-dec-15#137',6637,function(rdt){if(DEP.shake>0)DEP.shake=Math.max(0,DEP.shake-rdt)});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{deadeyePop,DEP,onKey,setDE:v=>{RUN.deadeye=v}});


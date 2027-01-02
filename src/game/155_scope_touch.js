/* ---------- Rifle scope on touch, once it's up (Dec 25) ----------
   The scope stays up after a shot. While it's up, a tap anywhere fires at the scope's crosshair once the bolt is back,
   and a drag nudges the aim instead of firing. The game's buttons (reload corner, swap, pause, Dead-eye) work as usual;
   the reload corner lowers the scope.

   How a tap and a drag are told apart: we follow one finger from when it touches (touchstart) to when it lifts
   (touchend), adding up how far it moved. Under 14 pixels in total counts as a tap (fire); more is a drag (aim).
   "capture: true" makes these listeners run before the game's normal touch handling, and stopImmediatePropagation()
   then stops the normal handling, so a scope tap isn't also treated as an ordinary tap. */
/**
 * The finger being followed: id (the browser's number for that finger; null = none), x/y where it started,
 * lx/ly where it was last, t0 when it started (ms), moved = total distance moved in pixels.
 */
const RST={id:null,x:0,y:0,lx:0,ly:0,t0:0,moved:0};
/** True if (x, y) is on one of the game's buttons (the rifle HUD's buttons, or the range's buttons), which keep working normally. */
function rstBtnAt(x,y){if(rhInBtn(x,y))return true;if(typeof BTNS!=='undefined'&&G&&G.range)return BTNS.some(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);return false}
// Finger down: only while the scope is up with the rifle out on a touch screen, during play, not paused, not on a button.
// preventDefault() stops the browser from scrolling or zooming.
cv.addEventListener('touchstart',e=>{if(!TOUCH||RST.id!=null||!RS.on||!G||MODE!=='play'||PAUSED||!G.W||curW()!=='rifle')return;const t=e.changedTouches[0],[x,y]=tPos(t);if(rstBtnAt(x,y))return;
 RST.id=t.identifier;RST.x=RST.lx=x;RST.y=RST.ly=y;RST.t0=performance.now();RST.moved=0;e.preventDefault();e.stopImmediatePropagation()},{capture:true,passive:false});
// Finger moving: add up the distance, and move the scope's aim (RS.cx, RS.cy) 1.6× as far as the finger moved
// (so small finger movements cover the screen), kept 10 px inside the edges.
cv.addEventListener('touchmove',e=>{if(RST.id==null)return;for(const t of e.changedTouches)if(t.identifier===RST.id){const[x,y]=tPos(t);RST.moved+=Math.hypot(x-RST.lx,y-RST.ly);if(RS.on){RS.cx=clamp(RS.cx+(x-RST.lx)*1.6,10,W-10);RS.cy=clamp(RS.cy+(y-RST.ly)*1.6,10,H-10)}RST.lx=x;RST.ly=y}},{capture:true,passive:true});
// Finger up: if it was a tap, fire if the rifle's ready; otherwise show "Wait for the bolt" above the crosshair.
addEventListener('touchend',e=>{if(RST.id==null)return;for(const t of e.changedTouches)if(t.identifier===RST.id){RST.id=null;if(RST.moved<14&&RS.on&&G&&G.W&&curW()==='rifle'){if(rsReady())wFire();else{const r=G.W.rf;wFire();/* a little early: remembered (190_early_press.js) */if(r&&r.bolt>0&&!EARLY.kept)pop(T('Wait for the bolt'),RS.cx,RS.cy-60,'#f2c94c',16)}}e.stopImmediatePropagation()}},true);
// The system cancelled the touch (e.g. a notification came up): stop following it.
addEventListener('touchcancel',e=>{for(const t of e.changedTouches)if(t.identifier===RST.id)RST.id=null},true);
// ---- a button to come out of the scope (Jan 2, Shawn's note) ----
// Before, touch had no way out but Reload, and nothing said that D does it on a keyboard. On touch a "Lower scope" button
// sits above the Reload corner while the scope is up; on a computer the same spot shows the key. It turns red and pulses
// once your arms are tiring, because that's when you want it.
/** Where the button goes: above the Reload corner (on the left for left-handed play; bigger on an upright phone). */
function scopeOutAt(){const up=isPortrait(),w=up?230:176,h=up?78:48,left=!!(SAVE.settings&&SAVE.settings.lefty)&&!up;return{id:'scopeout',x:left?14:946-w,y:up?330:374,w,h}}
const scopeOutOn=()=>RS.on&&MODE==='play'&&!PAUSED&&G&&G.W&&curW()==='rifle';
PIPES.touchBtns.around('155_scope_out#btn',9170,function(next){const r=next();if(scopeOutOn())r.unshift(scopeOutAt());return r});
PIPES.touchBtn.around('155_scope_out#tap',9171,function(next,id,...a){if(id==='scopeout'){SFX.click();rsLower();return}return next(id,...a)});
PIPES.drawHUD.after('155_scope_out#draw',9172,function(g){if(!scopeOutOn())return;const b=scopeOutAt(),tired=!fOn('rfNoLimit')&&RS.t>fV('rfCalm'),k=tired?1+0.04*Math.sin(performance.now()/90):1;g.save();g.translate(b.x+b.w/2,b.y+b.h/2);g.scale(k,k);
 rr(g,-b.w/2,-b.h/2,b.w,b.h,16);g.fillStyle=tired?'#ffd9cc':'rgba(255,248,236,0.95)';g.fill();g.lineWidth=3;g.strokeStyle=tired?'#c23b22':'#7a4b22';g.stroke();txt(g,TOUCH?'Lower scope':'D  Lower scope',0,1,isPortrait()?28:18,tired?'#9a1f18':'#4a2c14');g.restore()});
if(window.__TESTMODE)Object.assign(window.__DGX,{scopeOutAt,RS,rsRaise,rsLower,setTouch:v=>setTouch(v)});

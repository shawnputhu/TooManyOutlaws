/* ---------- Rifle scope on touch, once it's up (Dec 25) ----------
   The scope stays up after a shot. While it's up, a tap anywhere fires at the scope's crosshair once the bolt is back,
   and a drag nudges the aim instead of firing. The game's buttons (reload corner, swap, pause, Dead-eye) work as usual;
   the reload corner lowers the scope. */
const RST={id:null,x:0,y:0,lx:0,ly:0,t0:0,moved:0};
function rstBtnAt(x,y){if(rhInBtn(x,y))return true;if(typeof BTNS!=='undefined'&&G&&G.range)return BTNS.some(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);return false}
cv.addEventListener('touchstart',e=>{if(!TOUCH||RST.id!=null||!RS.on||!G||MODE!=='play'||PAUSED||!G.W||curW()!=='rifle')return;const t=e.changedTouches[0],[x,y]=tPos(t);if(rstBtnAt(x,y))return;
 RST.id=t.identifier;RST.x=RST.lx=x;RST.y=RST.ly=y;RST.t0=performance.now();RST.moved=0;e.preventDefault();e.stopImmediatePropagation()},{capture:true,passive:false});
cv.addEventListener('touchmove',e=>{if(RST.id==null)return;for(const t of e.changedTouches)if(t.identifier===RST.id){const[x,y]=tPos(t);RST.moved+=Math.hypot(x-RST.lx,y-RST.ly);if(RS.on){RS.cx=clamp(RS.cx+(x-RST.lx)*1.6,10,W-10);RS.cy=clamp(RS.cy+(y-RST.ly)*1.6,10,H-10)}RST.lx=x;RST.ly=y}},{capture:true,passive:true});
addEventListener('touchend',e=>{if(RST.id==null)return;for(const t of e.changedTouches)if(t.identifier===RST.id){RST.id=null;if(RST.moved<14&&RS.on&&G&&G.W&&curW()==='rifle'){if(rsReady())wFire();else{const r=G.W.rf;if(r&&r.bolt>0)pop(T('Wait for the bolt'),RS.cx,RS.cy-60,'#f2c94c',16)}}e.stopImmediatePropagation()}},true);
addEventListener('touchcancel',e=>{for(const t of e.changedTouches)if(t.identifier===RST.id)RST.id=null},true);
if(window.__TESTMODE)Object.assign(window.__DGX,{RS,rsRaise,rsLower,setTouch:v=>setTouch(v)});

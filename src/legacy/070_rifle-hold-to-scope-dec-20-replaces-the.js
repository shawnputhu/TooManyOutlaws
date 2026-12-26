/* ---------- Rifle: hold to scope (Dec 20, replaces the Scope button) ----------
   A quick tap or click fires straight away. Hold your finger (or the mouse button) down for a moment and the scope
   comes up where you're pointing; drag to correct your aim, let go to fire. If the rifle can't fire when you let go
   (the bolt, the sway giving out), the scope just lowers. PC: D still raises or lowers the scope too. */
const RH={id:null,x:0,y:0,lx:0,ly:0,t0:0,raised:false,mouse:false,down:0};
/** How long (seconds) you must hold before the scope comes up — shorter is a normal shot. */
const RHOLD=0.2;
/** Can the scope come up now? (Rifle in hand, out of cover, not bottled, ready to fire.) rhInBtn: is (x, y) on a touch button (those don't scope). */
function rhOK(){return G&&MODE==='play'&&!PAUSED&&G.W&&curW()==='rifle'&&G.phase!=='done'&&!(G.coverTarget>=0.5)&&!G.bottled&&fOn('rfSteady')&&!RS.on&&rsReady()}
function rhInBtn(x,y){return touchBtns().some(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)||(x>680&&y>420)}
/** You let go: a short press fires normally; after scoping, it fires at the scope (or the scope just lowers if the rifle can't fire). */
function rhRelease(fire){const was=RH.raised;RH.id=null;RH.mouse=false;RH.raised=false;if(!was){fire();return}if(RS.on&&MODE==='play'&&!PAUSED&&G&&G.W&&curW()==='rifle'){if(rsReady())wFire();else rsLower()}}
// Touch: a finger down starts the hold; moving it moves the aim (and the scope once up); lifting it fires; a cancelled touch lowers the scope.
cv.addEventListener('touchstart',e=>{if(RH.id!=null||!TOUCH||!rhOK())return;const t=e.changedTouches[0],[x,y]=tPos(t);if(rhInBtn(x,y))return;
 RH.id=t.identifier;RH.x=RH.lx=x;RH.y=RH.ly=y;RH.t0=performance.now();RH.raised=false;mx=x;my=y;e.preventDefault();e.stopImmediatePropagation()},{capture:true,passive:false});
cv.addEventListener('touchmove',e=>{if(RH.id==null)return;for(const t of e.changedTouches)if(t.identifier===RH.id){const[x,y]=tPos(t);
 if(RH.raised&&RS.on){RS.cx=clamp(RS.cx+(x-RH.lx)*1.6,10,W-10);RS.cy=clamp(RS.cy+(y-RH.ly)*1.6,10,H-10)}else{RH.x=x;RH.y=y;mx=x;my=y}RH.lx=x;RH.ly=y}},{capture:true,passive:true});
addEventListener('touchend',e=>{if(RH.id==null)return;for(const t of e.changedTouches)if(t.identifier===RH.id){const x=RH.x,y=RH.y;rhRelease(()=>fireTouch(x,y))}},true);
addEventListener('touchcancel',e=>{if(RH.id==null)return;for(const t of e.changedTouches)if(t.identifier===RH.id){RH.id=null;RH.raised=false;rsLower()}},true);
// mouse: only a real button press starts a hold (code calling onLeft fires at once, as before)
cv.addEventListener('mousedown',e=>{if(e.button===0)RH.down=performance.now()},true);
// Mouse: a click is held back for a moment to see if it becomes a hold; letting go fires.
PIPES.onLeft.around('070_rifle-hold-to-scope-dec-20-replaces-the#156',7056,function(_ol,...a){if(!TOUCH&&performance.now()-RH.down<60&&!RH.mouse&&rhOK()){RH.mouse=true;RH.t0=performance.now();RH.raised=false;RH.fire=()=>_ol.apply(this,a);return}return _ol.apply(this,a)});
addEventListener('mouseup',e=>{if(e.button!==0||!RH.mouse)return;rhRelease(RH.fire||(()=>{}))},true);
// Each frame while held: once held long enough, the scope comes up where you're pointing.
PIPES.update.after('070_rifle-hold-to-scope-dec-20-replaces-the#157',7057,function(rdt){if((RH.id==null&&!RH.mouse)||RH.raised)return;if(!G||MODE!=='play'||PAUSED)return;
 if(performance.now()-RH.t0>=RHOLD*1000){if(rsRaise(RH.mouse?mx:RH.x,RH.mouse?my:RH.y))RH.raised=true;else{RH.id=null;RH.mouse=false}}});
// while a hold is building, a small ring fills round the finger or cursor
PIPES.drawTouchHUD.around('070_rifle-hold-to-scope-dec-20-replaces-the#158',7058,function(_d,g){_d(g);if(RH.id==null||RH.raised)return;const f=Math.min(1,(performance.now()-RH.t0)/(RHOLD*1000));if(f<0.25)return;
 g.strokeStyle='rgba(17,17,17,0.7)';g.lineWidth=3;g.beginPath();g.arc(RH.x,RH.y,22,-Math.PI/2,-Math.PI/2+f*Math.PI*2);g.stroke()});


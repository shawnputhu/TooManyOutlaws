/* ---------- Down the sights (approved Dec 14) ----------
   Shotgun and rifle: while you aim, you look down the barrel, foreshortened toward the crosshair, front sight under it,
   left hand on the fore-end, right hand on the grip. Reloads (and swaps, and cover) show the side view as before. */
/** ADS = aiming down the sights: f = how far raised (0–1), last = last frame time. ADC / ADG = the small canvas (240 × 135) the view is drawn on, then scaled up. */
const ADS={f:0,last:0,M:null};
const ADC=document.createElement('canvas');
ADC.width=240;
ADC.height=135;
const ADG=ADC.getContext('2d');
/** Should the sights view show? Not while swapping, scoped, working the rifle's bolt or reloading the shotgun. */
function adsWanted(k){const W=G.W;if(!fOn('ads')||W.swap>0||RS.on)return false;if(k==='rifle'&&W.rf.bolt>0)return false;if(k==='shotgun'&&W.sg.rel)return false;if(k==='rifle'&&W.rf.rel)return false;return (G.coverT||0)<0.3}
// Replaces the first-person side view with the down-the-sights view while aiming (raising and lowering smoothly).
PIPES.fpView.around('061_down-the-sights-approved-dec-14#106',6106,function(_fv,g){const k=curW();if((k!=='shotgun'&&k!=='rifle')||!fOn('ads')||RS.on){ADS.f=0;ADS.M=null;return _fv(g)}
 const now=performance.now(),dt=Math.min(0.05,(now-(ADS.last||now))/1000);ADS.last=now;ADS.f+=((adsWanted(k)?1:0)-ADS.f)*Math.min(1,dt*fV('adsBlend'));const f=ADS.f*ADS.f*(3-2*ADS.f);
 if(f<0.99){g.save();g.translate(0,f*260);_fv(g);g.restore()}
 if(f>0.01)adsDraw(g,k,f,G.W);else ADS.M=null});
/** Draws the down-the-sights view: the barrel narrowing toward the crosshair (foreshortened), the front sight, both hands; it rises into place and kicks when fired. */
function adsDraw(g,k,f,Wp){const q=ADG;q.clearRect(0,0,240,135);const kick=Wp.kick||0,rise=(1-f)*60;
 const C={x:mx/4,y:my/4},B={x:C.x*0.5+90+kick*4,y:150+rise+kick*6},M={x:B.x+(C.x-B.x)*0.56,y:B.y+(C.y-B.y)*0.56+kick*3};const dx=M.x-B.x,dy=M.y-B.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
 const P=(t,side,w)=>[B.x+dx*t+nx*side*w/2,B.y+dy*t+ny*side*w/2];
 const W0=k==='shotgun'?46:40,W1=k==='shotgun'?12:8,wAt=t=>W0+(W1-W0)*Math.pow(t,0.7);
 const strip=(t0,t1,s0,s1,col)=>{q.fillStyle=col;q.beginPath();const a=P(t0,s0,wAt(t0)),b=P(t1,s0,wAt(t1)),c=P(t1,s1,wAt(t1)),d=P(t0,s1,wAt(t0));q.moveTo(...a);q.lineTo(...b);q.lineTo(...c);q.lineTo(...d);q.closePath();q.fill()};
 strip(0,0.2,-1,1,'#7a4a24');strip(0,0.2,-0.2,0.5,'#9a6234');strip(0.18,0.34,-0.8,0.8,'#3a3a40');strip(0.18,0.34,-0.2,0.3,'#5a5e66');
 if(k==='shotgun'){strip(0.32,1,-1,-0.06,'#2e3036');strip(0.32,1,0.06,1,'#2e3036');strip(0.32,1,-0.06,0.06,'#7a7e86');strip(0.42,0.64,-1.5,1.5,'#7a4a24');strip(0.42,0.64,-0.06,0.06,'#7a7e86')}
 else{strip(0.32,1,-0.7,0.7,'#2e3036');strip(0.32,1,-0.12,0.12,'#5a5e66');strip(0.42,0.7,-1.6,1.6,'#7a4a24');const r=P(0.36,0,0);q.fillStyle='#1c1c20';q.fillRect(r[0]-3,r[1]-2,2,2);q.fillRect(r[0]+1,r[1]-2,2,2)}
 const fb=P(0.985,0,0);q.fillStyle='#efe6c8';q.fillRect(Math.round(fb[0]-0.5),Math.round(fb[1]-1.5),1.5,1.5);
 const lh=P(0.53,0,0),rh=P(0.2,1.1,wAt(0.2));q.fillStyle='#1f2d4a';q.beginPath();q.moveTo(lh[0]-5,lh[1]+3);q.lineTo(lh[0]+4,lh[1]+3);q.lineTo(lh[0]-18,150);q.lineTo(lh[0]-34,150);q.closePath();q.fill();
 q.beginPath();q.moveTo(rh[0]-3,rh[1]+4);q.lineTo(rh[0]+8,rh[1]+2);q.lineTo(rh[0]+30,150);q.lineTo(rh[0]+8,150);q.closePath();q.fill();
 q.fillStyle='#2b2018';q.fillRect(lh[0]-5,lh[1]-1,10,5);q.fillRect(lh[0]-6,lh[1]-3,2,4);q.fillRect(lh[0]+4,lh[1]-3,2,4);q.fillStyle='#3e2e22';q.fillRect(lh[0]-5,lh[1]-1,10,1);
 q.fillStyle='#2b2018';q.fillRect(rh[0]-4,rh[1]-2,9,7);q.fillStyle='#3e2e22';q.fillRect(rh[0]-4,rh[1]-2,9,1);
 if(kick>0.3){q.fillStyle='rgba(255,220,120,0.9)';q.beginPath();q.arc(M.x,M.y-1,4+kick*5,0,7);q.fill();q.fillStyle='#fffbe8';q.beginPath();q.arc(M.x,M.y-1,2+kick*2,0,7);q.fill()}
 g.save();g.imageSmoothingEnabled=false;g.globalAlpha=Math.min(1,f*1.6);g.drawImage(ADC,0,0,W,H);g.restore();ADS.M={x:M.x*4,y:(M.y-1)*4}}
// shot lines start at the muzzle while you're looking down the barrel
PIPES.wShotFx.around('061_down-the-sights-approved-dec-14#107',6107,function(_fx,hit,kick,shake){const n0=G.tracers.length;_fx(hit,kick,shake);if(ADS.f>0.5&&ADS.M)for(let i=n0;i<G.tracers.length;i++){const t=G.tracers[i];if(t&&t.t===0){t.x=ADS.M.x;t.y0=ADS.M.y}}if(ADS.f>0.5&&ADS.M)for(const t of G.tracers)if(t.t===0&&t.y0==null){t.x=ADS.M.x;t.y0=ADS.M.y}});


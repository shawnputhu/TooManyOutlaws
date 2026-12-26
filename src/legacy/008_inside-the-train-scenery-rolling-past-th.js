/* ---------- Inside the Train: scenery rolling past the windows, tunnels, track sounds ---------- */
/** The four carriage windows on stage 7 (x, y, width, height). The scenery outside is drawn only inside these. */
const TV_WIN=[6,26,46,66].map(wx=>({x:(wx+1)*12,y:132,w:120,h:120}));
// looping ridge heights (period in px), built once from a fixed seed so it never changes between visits
/**
 * Makes a looping line of hill heights for the scenery: alternating peaks and dips with random heights, made with a
 * fixed "seed" (a simple random-number formula started from the same number), so the hills are the same every visit.
 * period = how many pixels before it repeats; step = gap between points; pk / sd = peak and dip height ranges.
 */
function tvRidge(period,step,pk,sd,seed){let s=seed;const r=()=>{s=(s*16807)%2147483647;return s/2147483647},n=Math.ceil(period/step),a=[];for(let i=0;i<n;i++)a.push(i%2?sd[0]+(sd[1]-sd[0])*r():pk[0]+(pk[1]-pk[0])*r());return{a,step,period}}
/** The two hill lines: far (bigger, slower) and middle (smaller, faster). */
const TVR={far:tvRidge(1920,44,[56,82],[26,44],7),mid:tvRidge(1440,30,[24,44],[6,18],23)};
/** A hill line's height at position x (between two points it takes the in-between value, so the hills are smooth). */
function tvH(R,x){const p=((x%R.period)+R.period)%R.period,i=Math.floor(p/R.step),f=p/R.step-i,a=R.a[i%R.a.length],b=R.a[(i+1)%R.a.length];return a+(b-a)*f}
/**
 * Draws the view out of the windows at time t: the sky, the far hills, the middle hills and the near ground moving at
 * different speeds (faster when closer, which gives depth), telegraph poles flicking past, and in a tunnel
 * (dark = 0–1) it all goes dark.
 */
function drawTrainView(g,t,dark){g.save();g.beginPath();TV_WIN.forEach(w=>g.rect(w.x,w.y,w.w,w.h));g.clip();
 const top=132,hor=222;// horizon line inside the window band
 const sky=g.createLinearGradient(0,top,0,hor);sky.addColorStop(0,'#7fb8e0');sky.addColorStop(1,'#f3d9a8');g.fillStyle=sky;g.fillRect(0,top,W,hor-top+2);
 // sun + a couple of clouds (very slow)
 g.fillStyle='#fff1c4';g.beginPath();g.arc(700,160,14,0,7);g.fill();g.fillStyle='rgba(255,255,255,0.85)';for(let k=0;k<4;k++){const cx=((k*300-t*8)%1200+1200)%1200-120;g.fillRect(cx,146+(k%2)*12,46,6);g.fillRect(cx+10,140+(k%2)*12,26,6)}
 // far snow-capped range
 const fo=t*28;g.fillStyle='#8a93b8';g.beginPath();g.moveTo(0,hor);for(let x=0;x<=W;x+=3)g.lineTo(x,hor-tvH(TVR.far,x+fo));g.lineTo(W,hor);g.closePath();g.fill();
 {const hs=[];for(let x=0;x<=W+3;x+=3)hs.push(tvH(TVR.far,x+fo));g.fillStyle='#eef0f6';g.beginPath();for(let i=0,x=0;x<=W;x+=3,i++){const h=hs[i];if(h>60)g.rect(x,hor-h,3,(h-60)*0.9)}g.fill();g.fillStyle='rgba(70,78,120,0.35)';g.beginPath();for(let i=0,x=0;x<=W;x+=3,i++){const h=hs[i];if(hs[i+1]<h)g.rect(x,hor-h,3,h)}g.fill()}
 // mid red-rock range
 const mo=t*90;g.fillStyle='#b8693c';g.beginPath();g.moveTo(0,hor);for(let x=0;x<=W;x+=4)g.lineTo(x,hor-tvH(TVR.mid,x+mo));g.lineTo(W,hor);g.closePath();g.fill();
 g.fillStyle='rgba(122,58,30,0.55)';g.beginPath();for(let x=0;x<=W;x+=4){const h=tvH(TVR.mid,x+mo);g.rect(x,hor-h*0.45,4,h*0.45)}g.fill();
 // flat-topped mesas (some stretches only)
 const so=t*160;for(let k=0;k<3;k++){const base=k*800,x=((base-so)%2400+2400)%2400-300;if(x>-260&&x<W+20){g.fillStyle='#a2552e';g.fillRect(x,hor-40,150,40);g.fillRect(x-14,hor-24,178,24);g.fillStyle='#c97a45';g.fillRect(x,hor-40,150,5)}}
 // desert floor + fast foreground (cacti, rocks, telegraph poles)
 g.fillStyle='#d9b77e';g.fillRect(0,hor,W,252-hor+2);g.fillStyle='#c49a5e';for(let k=0;k<10;k++){const x=((k*137-t*520)%1100+1100)%1100-80;g.fillRect(x,hor+8+(k%4)*9,60,3)}
 const no=t*760;for(let k=0;k<6;k++){const x=((k*260-no)%1560+1560)%1560-120;if(k%3===0){g.fillStyle='#4f7a3a';g.fillRect(x,hor+2,10,34);g.fillRect(x-10,hor+10,10,6);g.fillRect(x-10,hor+2,6,10);g.fillRect(x+10,hor+14,10,6);g.fillRect(x+14,hor+6,6,10)}else if(k%3===1){g.fillStyle='#8a6a4a';g.fillRect(x,hor+24,30,14);g.fillStyle='#a88a62';g.fillRect(x+4,hor+22,18,4)}}
 const po=t*900;for(let k=0;k<3;k++){const x=((k*520-po)%1560+1560)%1560-60;g.fillStyle='#5a3a1c';g.fillRect(x,top,8,252-top);g.fillRect(x-16,top+14,40,5)}
 g.strokeStyle='#3a2414';g.lineWidth=1.5;g.beginPath();for(let x=0;x<=W;x+=20){const y=top+18+Math.sin(((x+po)%520)/520*Math.PI)*10;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
 // tunnel: rock face sweeps in, then darkness
 if(dark>0){g.fillStyle=`rgba(18,12,8,${Math.min(1,dark*1.15)})`;g.fillRect(0,top,W,252-top)}
 // glass glare
 g.fillStyle='rgba(255,255,255,0.10)';TV_WIN.forEach(w=>{g.beginPath();g.moveTo(w.x+10,w.y);g.lineTo(w.x+40,w.y);g.lineTo(w.x+4,w.y+60);g.lineTo(w.x,w.y+30);g.fill()});
 g.restore()}
// tunnel timing + track rhythm; runs while the interior stage is being played
/** Starts the train view for the stage: no tunnel yet; the first one comes in 16–24 s. */
function tvInit(){G.tv={t:0,tunnel:-1,next:rand(16,24),clack:0}}
/** How dark it is in a tunnel: fades in over 0.5 s, stays dark, fades out over the last 0.6 s (the tunnel lasts 4.2 s). */
function tvDark(){const v=G.tv;if(!v||v.tunnel<0)return 0;const d=4.2,x=v.tunnel;return x<0.5?x/0.5:x>d-0.6?Math.max(0,(d-x)/0.6):1}
/** Each frame: moves the scenery, runs a tunnel (with its rumble) every 20–32 s, and plays the clack of the track. */
function tvUpdate(dt){const v=G.tv;if(!v)return;v.t+=dt;
 if(v.tunnel>=0){v.tunnel+=dt;if(v.tunnel>4.2){v.tunnel=-1;v.next=rand(20,32)}}else{v.next-=dt;if(v.next<=0){v.tunnel=0;noise(4,180,0.05);tone(70,1.2,'sine',0.05,50)}}
 v.clack-=dt;if(v.clack<=0){v.clack=0.62;const loud=v.tunnel>=0?1.6:1;noise(0.04,2200,0.05*loud);tone(95,0.05,'square',0.025*loud);setTimeout(()=>{if(MODE==='play'&&!PAUSED){noise(0.04,1900,0.045*loud);tone(85,0.05,'square',0.022*loud)}},130)}}


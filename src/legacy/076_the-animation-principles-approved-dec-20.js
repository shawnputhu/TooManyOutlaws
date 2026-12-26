/* ---------- The animation principles approved Dec 20 ----------
   Squash and stretch · anticipation · slow in and slow out · secondary action · timing. */
const AE={out:t=>1-Math.pow(1-t,3),inOut:t=>t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2,back:(t,c)=>{const c3=c+1;return 1+c3*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
// TIMING: each outlaw type rises at its own pace. Greenhorns snap up, Redeyes heave themselves up, Jumpers spring.
const RISEK={green:0.6,red:1.45,yellow:0.85,blue:1,orange:1,purple:1};
// SLOW IN / SLOW OUT: rising and ducking are eased (a small overshoot on the way up) instead of moving at one speed
function riseCurve(e){const r=Math.max(0,Math.min(1,e.rise));if(e.state==='hide')return r*r*(3-2*r);
 if(e.tier==='red')return AE.inOut(r);if(e.tier==='green')return AE.out(r);if(e.tier==='yellow')return AE.back(r,2.2);return AE.back(r,1.1)}
// Outlaws rising and ducking use that eased curve.
PIPES.eTop.around('076_the-animation-principles-approved-dec-20#172',7672,function(_t,e){if(e.prone||!(e.state==='appear'||e.state==='hide')||!e.hideDist)return _t(e);const r=e.rise;e.rise=riseCurve(e);try{return _t(e)}finally{e.rise=r}});
// floating score text pops in with a little overshoot, glides up and slows, then fades
function popDraw(g,p){const t=p.t,a=t<1?1:Math.max(0,1-(t-1)/0.3),sc=t<0.18?AE.back(t/0.18,2.4):1,dy=AE.out(Math.min(1,t/1.3))*46;
 g.globalAlpha=a;g.save();g.translate(p.x,p.y-dy);g.scale(sc,sc);outlined(g,p.txt,0,0,p.size,p.col);g.restore();g.globalAlpha=1}
// ANTICIPATION: the Bottle Slinger raises the bottle over his head and leans back before he throws, with a glint
const THSPR=new Map();
/** ANTICIPATION: a "winding up to throw" sprite (made once per outlaw sprite: arm raised with the bottle). WIND_E = how long the wind-up shows. */
function throwSpr(base){let c=THSPR.get(base);if(c)return c;c=document.createElement('canvas');c.width=12;c.height=18;const g=c.getContext('2d');g.drawImage(base,0,0);
 const px=(x,y)=>{const d=g.getImageData(x,y,1,1).data;return d[3]?`rgb(${d[0]},${d[1]},${d[2]})`:null};const sl=px(9,7)||'#6e4420',sk=px(9,10)||'#e8b48a';
 g.clearRect(9,6,3,5);g.fillStyle=sl;g.fillRect(9,2,1,4);g.fillStyle=sk;g.fillRect(9,1,1,1);g.fillStyle='#3a8a3a';g.fillRect(10,0,1,3);g.fillStyle='#c9e8c0';g.fillRect(10,0,1,1);THSPR.set(base,c);return c}
const WIND_E=0.45;
// Draw the wind-up before a throw (arm raised, leaning back), the lean after it, a bottle glint, and outlaws standing their ground gently breathing.
PIPES.drawEnemy.around('076_the-animation-principles-approved-dec-20#173',7673,function(_de,g,e){
 if(e.jumper&&(e.prone||e.state==='jump'||e.state==='fall'))return _de(g,e);
 const lean0=e.lean;let swap=null,glint=false;
 const winding=e.bottle&&e.state==='active'&&!e.held&&!e.patrol&&!e.walking&&e.timer>0&&e.timer<WIND_E&&!(e.stun>0);
 if(winding){const f=1-e.timer/WIND_E,tbl=(e.tall?SP.enemyBNH:SP.enemyB)[e.tier];if(tbl&&tbl.aim){swap=[tbl,tbl.aim];tbl.aim=throwSpr(tbl.aim)}e.lean=(lean0||0)-0.13*AE.out(f)*(e.dir<0?-1:1);glint=e.timer<0.22}
 if(e.thrT>0)e.lean=(lean0||0)+0.12*(e.thrT/0.25)*(e.dir<0?-1:1);
 // SECONDARY ACTION: outlaws standing their ground breathe
 const idle=e.state==='active'&&!e.patrol&&!e.walking&&!e.prone,br=idle?Math.sin(performance.now()/1000*2.4+(e.x||0)*0.05)*0.018:0;
 try{if(br){g.save();g.translate(e.x,e.footY);g.scale(1-br*0.4,1+br);g.translate(-e.x,-e.footY);_de(g,e);g.restore()}else _de(g,e)}finally{e.lean=lean0;if(swap)swap[0].aim=swap[1]}
 if(glint){const bx=e.x+(e.dir<0?-4.5:4.5)*e.s,by=eTop(e)+0.5*e.s,k=0.6+0.4*Math.sin(performance.now()/40);g.fillStyle='#fffbe8';g.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4,r=(q%2?2:7)*k;g.lineTo(bx+Math.cos(a)*r,by+Math.sin(a)*r)}g.closePath();g.fill()}});
// Throwing a bottle starts the 0.25 s wind-up.
PIPES.throwBottle.around('076_the-animation-principles-approved-dec-20#174',7674,function(_tb,e){if(e)e.thrT=0.25;return _tb(e)});
// bosses wind up too: anything a boss throws is held for a beat (he stretches up, a glint flashes), then let fly
const BOSSPK=new Set(['lasso','card','danBundle','danDyn','larryDyn','ticket','crate']),BWIND=0.35;
// Bosses lean back before throwing (anticipation) and their props lag behind (follow-through).
PIPES.drawBoss.around('076_the-animation-principles-approved-dec-20#175',7675,function(_db,g,b,spr,o){const w=G&&G.bossWind||0,fl=G&&G.bossFollow||0;if(!(w>0||fl>0)||!b)return _db(g,b,spr,o);
 const fy=b.footY+(b.dy||0);let sx=1,sy=1;if(w>0){const f=1-w/BWIND;sy=1+0.07*AE.out(f);sx=1-0.035*AE.out(f)}else{const k=Math.sin((1-fl/0.2)*Math.PI);sy=1-0.07*k;sx=1+0.05*k}
 g.save();g.translate(b.x,fy);g.scale(sx,sy);g.translate(-b.x,-fy);const r=_db(g,b,spr,o);g.restore();
 if(w>0&&w<BWIND*0.6){const hx=b.x+7*b.s,hy=b.footY-21*b.s+(b.dy||0);g.fillStyle='#fffbe8';g.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4,rr2=(q%2?2.5:9);g.lineTo(hx+Math.cos(a)*rr2,hy+Math.sin(a)*rr2)}g.closePath();g.fill()}return r});
// SECONDARY ACTION: townsfolk flinch when you fire
function civFlinch(){if(!G||!G.civs)return;for(const c of G.civs)if(!c.cow&&(c.state==='walk'||c.state==='free'||c.state==='idle'||c.state==='stand'||!c.state)&&!(c.flinch>0.15))c.flinch=0.4}
// Every shot makes nearby townsfolk flinch.
PIPES.fireGuns.around('076_the-animation-principles-approved-dec-20#176',7676,function(_f,guns){const r=_f(guns);civFlinch();return r});
PIPES.wFire.around('076_the-animation-principles-approved-dec-20#177',7677,function(_w,...a){const r=_w.apply(this,a);civFlinch();return r});
// Draw a flinching townsperson (a quick squash).
PIPES.drawCiv.around('076_the-animation-principles-approved-dec-20#178',7678,function(_dc,g,c){if(!(c.flinch>0))return _dc(g,c);const k=Math.sin((0.4-c.flinch)/0.4*Math.PI);g.save();g.translate(c.x,c.footY);g.scale(1+0.06*k,1-0.08*k);g.translate(-c.x,-c.footY-k*3*c.s);_dc(g,c);g.restore();
 if(k>0.3){g.globalAlpha=Math.min(1,k*1.5);outlined(g,'!',c.x,c.footY-20*c.s-k*3*c.s,22,'#d6332a');g.globalAlpha=1}});
// SQUASH AND STRETCH: the Jumper stretches through his leap and squashes flat when he lands
PIPES.drawJumper.around('076_the-animation-principles-approved-dec-20#179',7679,function(_dj,g,e){let sx=1,sy=1,py=e.footY;
 if(e.state==='jump'){const f=Math.min(1,e.jt/e.jd),v=Math.cos(f*Math.PI);sy=1+0.17*v*v;sx=1/Math.sqrt(sy);py=e.footY-5.6*e.s-e.jy}
 else if(e.landT>0){const k=Math.sin((1-e.landT/0.22)*Math.PI);sy=1-0.28*k;sx=1+0.18*k}
 if(sx===1&&sy===1)return _dj(g,e);g.save();g.translate(e.x,py);g.scale(sx,sy);g.translate(-e.x,-py);_dj(g,e);g.restore()});
// Each frame: start the Jumper's landing squash when he lands, and count down the wind-ups, flinches and squashes.
PIPES.update.after('076_the-animation-principles-approved-dec-20#180',7680,function(rdt){if(!G||MODE!=='play'||PAUSED)return;const dt=rdt;
 for(const e of G.enemies){if(e.jumper){if(e.state==='jump')e._jmp=1;else if(e._jmp&&e.prone){e._jmp=0;e.landT=0.22}}}
 if(G.civs)for(const c of G.civs)if(c.flinch>0)c.flinch-=dt;
 let w=0;for(const p of G.proj){if(!p._bw&&BOSSPK.has(p.kind)){p._bw=1;p.wind=BWIND;const u=p.update;p.update=function(d){if(this.wind>0){this.wind-=d;if(this.wind<=0)G.bossFollow=0.2;return}return u.call(this,d)}}if(p.wind>0)w=Math.max(w,p.wind)}
 G.bossWind=w;if(G.bossFollow>0)G.bossFollow-=dt});


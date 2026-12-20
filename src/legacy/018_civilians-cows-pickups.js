/* ---------- civilians, cows, pickups ---------- */
function pickReward(){const opts=[['gold',2],['deadeye',2],['star',1.2],['time',1.2]];if(G.hp<12)opts.push(['health',G.hp<7?4:2.5]);let tot=opts.reduce((a,o)=>a+o[1],0),r=Math.random()*tot;for(const o of opts){r-=o[1];if(r<=0)return o[0]}return'star'}
function civTop(c){return c.cow?c.footY-10*c.s:c.footY-18*c.s}
function hostageHit(c){comboBreak();G.cbk=true;if(c.captor)c.captor.captive=null;c.captor=null;G.score-=300;c.t=0;if(c.cow){c.state='bolt';c.dir=c.x<480?-1:1;mooSad();pop('You hit the cow! -300',c.x,civTop(c)-16,'#d6332a',20)}else{c.state='ko';tone(110,0.25,'sine',0.4,60);stat('hostagesHit');pop('Hostage knocked out! -300',c.x,civTop(c)-16,'#d6332a',20)}}
function rescue(c){c.state='free';c.dir=c.x<480?-1:1;setTimeout(()=>c.cow?mooHappy():thankYou(c.k,c.x,c.footY-18*c.s-62),350);G.saved++;stat('hostagesSaved');const rp=500*cm();G.score+=rp;G.time+=5;pop('Rescued! +$'+rp,c.x,c.footY-18*c.s-20,'#f2c94c',22);applyPickup(pickReward(),c.x,c.footY-18*c.s-50)}
function applyPickup(type,x,y){SFX.coin();stat('pu_'+type);const lab={health:'+2 health',gold:'Golden bullets!',deadeye:'Dead-eye +1 bar',star:'Star! +'+tune('starP')+'% stage score',time:'Reload +'+tune('clockR')+'%'+(tune('clockT')>0?' · +'+tune('clockT')+'s':'')}[type];
 if(type==='health')G.hp=Math.min(12,G.hp+2);else if(type==='gold'){[G.L,G.R].forEach(g=>{g.mag=['gold','gold','gold','gold','gold','gold'];g.reloading=false;g.rt=0;g.jam=false;g.clearing=false})}else if(type==='deadeye')RUN.deadeye=Math.min(DE_MAX,RUN.deadeye+1);else if(type==='star'){G.stars=(G.stars||0)+1}else if(type==='time'){G.clocks=(G.clocks||0)+1;G.time+=tune('clockT');comboUp()}
 pop(lab,x,y,'#fff1b0',22)}
function spawnFlock(){for(let k=0;k<7;k++)G.crows.push({x:-40-k*42,y:rand(130,330),vx:rand(230,290),ph:rand(0,6),vy:0,state:'fly',fr:0})}


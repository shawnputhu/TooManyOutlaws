/* ---------- stats overlay ---------- */
/**
 * Wraps the main draw to measure it: frame times (last 90 frames) and how long drawing took, for the Performance stats.
 * After the game is drawn, it adds the stats window (when switched on in debug) and the Test Lab panel.
 */
PIPES.render.around('042_stats-overlay#17',4217,function(_render){const t0=now_();_render();const dt=t0-(ST.lastR||t0);ST.lastR=t0;ST.fr.push(dt);if(ST.fr.length>90)ST.fr.shift();ST.ren.push(now_()-t0);if(ST.ren.length>90)ST.ren.shift();
 OVB=null;if(DBG.unlocked&&(DBG.ovPerf||DBG.ovDmg||DBG.ovAnim)&&G&&(MODE==='play'||MODE==='countdown'))drawOverlay(ctx);if(DBG.unlocked&&LAB.on&&G&&MODE==='play'&&!PAUSED)drawLab(ctx)});
/** The average of a list of numbers (0 for an empty list). */
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
/**
 * The debug stats window (top right, during play). Performance: frames per second, frame time (and the worst),
 * update and draw times. Damage: shots, hits, accuracy, damage dealt (total and last 10 s), knock-outs, combo,
 * damage taken by cause. Animation: how many outlaws are in each state, time speed, gun states. It can be hidden to a bar.
 */
function drawOverlay(g){const lines=[];
 if(DBG.ovPerf){const fa=avg(ST.fr),fmax=Math.max(0,...ST.fr);lines.push(['PERFORMANCE','#9fd0e8'],[`FPS ${fa?Math.round(1000/fa):0}  ·  frame ${fa.toFixed(1)}ms (worst ${fmax.toFixed(0)})`],[`update ${avg(ST.upd).toFixed(2)}ms  ·  draw ${avg(ST.ren).toFixed(2)}ms`],[`outlaws ${G.enemies.length}  fx ${G.fx.length}  proj ${G.proj.length}  bits ${FX.parts.length}`]);if(performance.memory)lines.push([`memory ${(performance.memory.usedJSHeapSize/1048576).toFixed(0)} MB`])}
 if(DBG.ovDmg){const t=now_(),last10=ST.hitsLog.filter(h=>t-h.t<10000).reduce((s,h)=>s+h.d,0),acc=G.shots?Math.round(G.hits/G.shots*100):0,taken=Object.entries(G.dmg||{}).map(([k,v])=>k+' '+v).join(', ')||'none';
  lines.push(['DAMAGE','#f2c94c'],[`shots ${G.shots}  hits ${G.hits}  accuracy ${acc}%`],[`dealt ${ST.dmgOut}  ·  last 10s ${last10} (${(last10/10).toFixed(1)}/s)`],[`knocked out ${G.kills}/${G.total}  ·  combo ${G.combo||0} (×${cm()})`],[`taken: ${taken}`])}
 if(DBG.ovAnim){const st={};for(const e of G.enemies)st[e.state]=(st[e.state]||0)+1;const gun=q=>q.reloading?`reloading ${Math.round((q.mag.length+Math.max(0,q.rt)/rPer())/6*100)}%`:q.jam?'jammed':`${q.mag.length}/6`;
  lines.push(['ANIMATION','#e08a2b'],['outlaws: '+(Object.entries(st).map(([k,v])=>k+' '+v).join(', ')||'none')],[`time ${G.slow?'dead-eye 0.35×':'1×'}${FX.stop>0?'  HIT-STOP':''}${FX.slowT>0?'  SLOW-MO':''}${LAB.speed!==1?'  lab '+LAB.speed+'×':''}`],[`hit-stops ${FX.hsCount}  ·  cover ${G.coverT.toFixed(2)}`],[`left ${gun(G.L)}  ·  right ${gun(G.R)}`],[`active reload: ${FX.ar.perfect} perfect, ${FX.ar.fumble} fumbled`])}
 OVB=null;if(!lines.length)return;const x=W-292,y0=G.boss?150:128;g.save();
 // header bar with Hide / Show so the stats window can be collapsed
 const bt=(bx,lab,cb)=>{rr(g,bx,y0+3,56,22,8);g.fillStyle='rgba(255,248,236,0.92)';g.fill();sans(g,lab,bx+28,y0+14,11,'#1f2a36','center',800);OVB={x:bx,y:y0+3,w:56,h:22,cb}};
 if(!OVOPEN){rr(g,x,y0,282,28,10);g.fillStyle='rgba(20,26,34,0.82)';g.fill();sans(g,'STATS',x+10,y0+14,11,'#9fd0e8','left',800);sans(g,lines.filter(l=>l[1]).map(l=>l[0].toLowerCase()).join(' · '),x+56,y0+14,10,'#c8d4de','left',600);bt(x+282-62,'Show',()=>{OVOPEN=true});g.restore();return}
 const h=lines.length*15+12+24;rr(g,x,y0,282,h,10);g.fillStyle='rgba(20,26,34,0.82)';g.fill();sans(g,'STATS',x+10,y0+14,11,'#9fd0e8','left',800);bt(x+282-62,'Hide',()=>{OVOPEN=false});lines.forEach(([s,c],i)=>sans(g,s,x+10,y0+38+i*15,11,c||'#f6e7c8','left',c?800:600));g.restore()}
/** OVOPEN = is the stats window open (or collapsed); OVB = its Hide / Show button this frame. */
let OVOPEN=true,OVB=null;


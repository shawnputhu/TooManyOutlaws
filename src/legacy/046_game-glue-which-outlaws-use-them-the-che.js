/* ---------- game glue: which outlaws use them, the checks, speeds ---------- */
const DKIND={blow:'Blown back',spin:'Spin',up:'Hands up',cr:'Crumple',gun:'Gun flying'};
/** The last knock-out animation used (so the next outlaw gets a different one). */
const DLAST={k:null};
/** An animation's speed: the overall knock-out speed × that kind's speed (both tunable). */
function dSpeed(k){const kind=k.replace(/[ABC]$/,'');return tune('dthAll')*tune('dth_'+kind)}
// is anything in this box (world coords)?
function dBlocked(e,x0,x1,yc,hy){if(x0<20||x1>W-20)return'edge';if(yc+hy>420&&(x0<270||x1>690))return'hud';
 for(const o of G.enemies){if(o===e||o.dead||o.jumper)continue;const oy=o.footY;if(o.sp&&o.sp.kind!=='ground'&&o.state!=='dying')continue;if(oy>yc-hy-6*o.s&&oy<yc+hy+6*o.s&&o.x+5*o.s>x0&&o.x-5*o.s<x1)return'outlaw'}
 for(const c of G.civs||[]){if(c.footY>yc-hy&&c.footY<yc+hy+6*c.s&&c.x+6*c.s>x0&&c.x-6*c.s<x1)return'townsfolk'}
 if(G.tk&&G.tk.footY>yc-hy&&G.tk.footY<yc+hy&&G.tk.x>x0&&G.tk.x<x1)return'inspector';
 for(const p of G.props||[]){const r=propRect(p);if(r.x<x1&&r.x+r.w>x0&&r.y+r.h>yc-hy&&r.y+r.h<yc+hy+30)return'prop'}return null}
/** Does animation k fit for this outlaw (flipped or not)? Checks where his body will end up against dBlocked. */
function dFits(e,k,flip){const E=DEATHS8.ends()[k],sc=e.s/6,f=flip?-1:1;const cx=e.x+E.cx*sc*f,half=(E.lying?58:22)*sc,yc=e.footY+E.gy*sc;return!dBlocked(e,cx-half,cx+half,yc,10*sc)}
/**
 * Picks a knock-out that fits: blown-back ones only for outlaws on the ground, not the same as last time, and
 * (often) one that suits the weapon — the shotgun blows him back, the rifle spins him.
 * (The `&&false` in the first check switches that check off: every kind is always allowed.)
 */
function dChoose(e){const pool=[];const blowOK=e.sp&&e.sp.kind==='ground';for(const k of DEATHS8.KEYS){if(!tune('dthUse_'+k.replace(/[ABC]$/,''))&&false)continue;if(DEATHS8.BLOW.includes(k)&&!blowOK)continue;for(const flip of[false,true])if(dFits(e,k,flip))pool.push([k,flip])}
 let opts=pool.filter(([k])=>k!==DLAST.k);
 // knock-out matches the weapon: shotgun blows him back, rifle spins him
 if(typeof LASTW!=='undefined'&&typeof fOn==='function'&&fOn('wKO')&&Math.random()<fV('wKOp')){const pre=LASTW==='shotgun'?'blow':LASTW==='rifle'?'spin':null;if(pre){const m=opts.filter(([k])=>k.startsWith(pre));if(m.length)opts=m}}if(!opts.length)opts=pool;if(!opts.length)return null;const[k,flip]=opts[Math.floor(Math.random()*opts.length)];DLAST.k=k;return{k,flip}}
/** Which outlaws use these animations: on the ground or in a door, in a normal stage (not the range, the chase, inside the train, or clipped in a window). */
function d8Ok(e){return !G.range&&!G.chase&&!e.jumper&&e.sp&&!e.sp.dyn&&!e.clip&&(e.sp.kind==='ground'||e.sp.kind==='door')&&G.st&&G.st.type!=='interior'}
// When an outlaw is knocked out: choose his animation (outlaws in doors only crumple), and free his spot if he was on the ground.
PIPES.killEnemy.around('046_game-glue-which-outlaws-use-them-the-che#24',4624,function(_k,e){_k(e);if(e.state!=='dying'||!d8Ok(e))return;let c=null;
 if(e.sp.kind==='door'){c={k:Math.random()<0.5?'crA':'crC',flip:Math.random()<0.5,kneelOnly:true}}else c=dChoose(e);
 if(!c){c={k:Math.random()<0.5?'crA':'crC',flip:false,kneelOnly:true}}
 e.d8=c.k;e.d8flip=c.flip;e.d8kneel=!!c.kneelOnly;e.d8t=0.5;e.d8end=c.kneelOnly?(c.k==='crA'?1.5:1.75):2.75;stat&&stat('dth_'+c.k);if(e.sp.busy===e&&e.sp.kind==='ground')e.sp.busy=null});
// (This file used to change how some outlaws behave here; that code moved to game/systems/OutlawBehaviours.js, OUTLAW_OVERRIDES.)

PIPES.drawEnemy.around('046_game-glue-which-outlaws-use-them-the-che#26',4626,function(_d,g,e){if(!(e.state==='dying'&&e.d8))return _d(g,e);const life=e.d8end+(e.d8kneel?0:tune('dthLie'));const fade=e.d8t>life?Math.max(0,1-(e.d8t-life)/0.45):1;const t=Math.min(e.d8t,e.d8end);
 g.save();g.globalAlpha=fade;if(e.clip){g.beginPath();g.rect(e.clip.x,e.clip.y,e.clip.w,e.clip.h);g.clip()}g.translate(e.x,e.footY);const sc=e.s/6;g.scale(sc*(e.d8flip?-1:1),sc);g.imageSmoothingEnabled=false;
 DEATHS8.setHatless(!!(e.hatGone||e.d8hatless));try{DEATHS8.withShadow(g,gg=>DEATHS8.D8[e.d8](gg,t,e.tier,0,0,6))}catch(err){}DEATHS8.setHatless(false);g.restore()});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{DEATHS8,dChoose,dFits,d8Ok});


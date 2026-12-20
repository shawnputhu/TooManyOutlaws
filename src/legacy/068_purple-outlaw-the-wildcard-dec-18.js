/* ---------- Purple outlaw, the Wildcard (Dec 18) ----------
   Shows up in stage 7 (Inside the Train), never in the Lily fight. Each one secretly takes the behaviour of one of the
   other outlaws that could use his spot: a Greenhorn, a Bluecoat, a Bottle Slinger or a Redeye (on the floor).
   He looks purple whatever he is, so you only find out what he does when he does it. He takes that type's hits,
   wears its belts, and pays that type's bounty plus 100. */
const PURP={p:0.3};
function purpleRoles(sp){const k=sp.kind;if(k==='ground')return['green','blue','orange','red'];if(k==='door'||k==='pop')return['green','blue','orange'];return['green','orange']}
{const _mk=makeEnemy;makeEnemy=function(sp,tier,opt){let want=false;
 if(tier==='purple'){want=true;const R=purpleRoles(sp);tier=R[Math.floor(Math.random()*R.length)]}
 else if(G&&!G.range&&!G.test&&G.i===6&&G.phase!=='boss'&&G.phase!=='done'&&!(opt&&opt.force)&&!G.hotel&&tier!=='yellow'&&Math.random()<PURP.p){want=true;const R=purpleRoles(sp);tier=R[Math.floor(Math.random()*R.length)];if(tier==='red'&&!(sp.kind==='ground'))tier='green'}
 const e=_mk(sp,tier,opt);if(want&&!e.jumper){e.look='purple';e.wild=true}return e}}
// draw him purple: the sprite colour comes from the look, the behaviour from his real type
function withLook(e,f){if(!e||!e.look)return f();const t=e.tier;e.tier=e.look;try{return f()}finally{e.tier=t}}
{const _d=drawEnemy;drawEnemy=function(g,e){return withLook(e,()=>_d(g,e))}}
{const _w=drawWinKO;drawWinKO=function(g,e){return withLook(e,()=>_w(g,e))}}
// +100 for each Wildcard
{const _k=killEnemy;killEnemy=function(e,...a){const was=e&&e.wild&&!e.dead&&e.state!=='dying';const r=_k(e,...a);if(was&&G&&(e.state==='dying'||e.dead)){G.score+=100;try{pop('+100 Wildcard',e.x,(e.footY||300)-120,'#c39bd3',14)}catch(x){}}return r}}
if(window.__TESTMODE)Object.assign(window.__DGX,{PURP,purpleRoles});


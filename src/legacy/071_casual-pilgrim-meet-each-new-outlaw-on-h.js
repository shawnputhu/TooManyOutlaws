/* ---------- Casual Pilgrim: meet each new outlaw on his own (Dec 18) ----------
   On Casual, a stage that brings in a new kind of outlaw opens with just that one. Nobody else shows up
   until he's down, and a hint names him. Uses the same "opener" hold as the Canyon Bridge jumper. */
/** For each stage that brings a new kind of outlaw: [colour, name, a tip] — e.g. stage 1 the Greenhorn ("1 hit"). */
const MEET={0:['green','Greenhorn','1 hit'],1:['blue','Bluecoat','2 hits: his belt takes the first'],2:['orange','Bottle Slinger','2 hits; shoot his bottles out of the air'],3:['yellow','Jumper','he rolls away from your first shot'],4:['red','Redeye','3 hits; he walks right up to your cover'],5:['rider','Rider','he rides alongside the train'],6:['purple','Wildcard','he acts like one of the others']};
/** Should this stage open with the new outlaw alone? (Casual, normal campaign play, at the very start.) */
function meetOn(){return G&&!G.range&&!G.test&&!G.daily&&!G.hotel&&!G.rush&&typeof curMode==='function'&&curMode()==='ca'&&MEET[G.i]&&G.phase==='clear'&&G.spawned===0}
// The first spawn on such a stage is that outlaw alone, with a hint naming him; nobody else comes until he's down.
PIPES.spawnNext.around('071_casual-pilgrim-meet-each-new-outlaw-on-h#159',7159,function(_sn){if(!meetOn())return _sn();const[t,name,tip]=MEET[G.i];const pool=G.spawns.filter(sp=>!sp.busy&&!sp.bossOnly&&(!sp.dyn||onScreen(sp)));if(!pool.length)return _sn();
 let e=null;const gp=pool.filter(sp=>sp.kind==='ground'),hi=pool.filter(sp=>sp.kind==='window'||sp.kind==='stand');
 if(t==='yellow'&&gp.length)e=makeJumper(pick(gp),false);
 else if(t==='orange'&&(hi.length||gp.length))e=makeEnemy(pick(hi.length?hi:gp),'orange',{});
 else if((t==='blue'||t==='red'||t==='purple')&&gp.length)e=makeEnemy(pick(gp),t,{stand:false});
 else if(t==='green')e=makeEnemy(pick(gp.length?gp:pool),'green',{});
 else{const ok=_sn();const last=G.enemies[G.enemies.length-1];if(ok&&last){last.opener=true;G.openHold=true;hint('New outlaw: '+name+'. '+tip[0].toUpperCase()+tip.slice(1)+'.')}return ok}
 if(!e)return _sn();e.opener=true;G.openHold=true;G.enemies.push(e);G.spawned++;hint('New outlaw: '+name+'. '+tip[0].toUpperCase()+tip.slice(1)+'.');return true});
// Give the automated tests access to this.
if(window.__TESTMODE)Object.assign(window.__DGX,{MEET});

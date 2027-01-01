/* ---------- daily challenge: same for everyone each day, built from the date (no server) ---------- */
function dayKey(d){return(d||new Date()).toISOString().slice(0,10)} // UTC day so every player shares it
/** The day before day key k (to check streaks). */
function prevKey(k){const d=new Date(k+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-1);return dayKey(d)}
/**
 * HOW THE DAILY CHALLENGE IS THE SAME FOR EVERYONE WITHOUT A SERVER, in simple terms: the date is turned into a number
 * (hashStr, a standard text-to-number formula called FNV-1a), and that number starts a "seeded" random-number maker
 * (seeded, a small formula called mulberry32). The same seed always gives the same "random" numbers in the same order,
 * so every player's game picks the same mode, stage and twists on the same day.
 */
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// add new modes and modifiers here: the generator picks from whatever is listed
const DMODES=[{id:'stage',name:'Stage run',w:4},{id:'range',name:'Range time trial',w:1}];
/** The twists (modifiers) a Daily can have, and which modes each suits: Quick Draw, Glass Jaw, gold bullets, bonus bounty... */
const DMODS=[
 {id:'quick',name:'Quick Draw',desc:'Outlaw aim rings are 25% shorter.',on:['stage']},
 {id:'glass',name:'Glass Jaw',desc:'You start with half your hearts.',on:['stage']},
 {id:'gold',name:'Gold Rush',desc:'Both guns start loaded with golden bullets.',on:['stage','range']},
 {id:'nodeadeye',name:'No Dead-eye',desc:'Dead-eye is switched off.',on:['stage']},
 {id:'bounty',name:'Big Bounty',desc:'Your final score is worth 1.5x.',on:['stage','range']},
 {id:'hotstart',name:'Hot Start',desc:'Your combo starts at x2.',on:['stage','range']},
 {id:'rusty',name:'Rusty Cylinders',desc:'Reloading takes twice as long.',on:['stage','range']},
 {id:'tick',name:'Ticking Clock',desc:'Every miss costs 1 second.',on:['stage','range']},
 {id:'tough',name:'Tough Hides',desc:'Outlaws take one extra hit.',on:['stage']}];
/** Works out the day's challenge from its key: the mode (stage run 4 times as likely as the range), the stage, and 2 twists (shuffled with the same seeded numbers). */
function dailyFor__core(key){const r=seeded(hashStr('drygulch-'+key)),tot=DMODES.reduce((a,m)=>a+m.w,0);let x=r()*tot,mode=DMODES[0];for(const m of DMODES){if((x-=m.w)<0){mode=m;break}}
 const stage=Math.floor(r()*9),pool=DMODS.filter(m=>m.on.includes(mode.id)&&(m.id!=='nodeadeye'||tune('deOn')>0));for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 return{key,mode:mode.id,stage,mods:pool.slice(0,2).map(m=>m.id)}}
/** Is twist id on in this Daily? */
function dmod(id){return !!(G&&G.daily&&G.daily.mods.includes(id))}
/** Your scored run for a day (if any); your current streak (counts only if you played today or yesterday). */
function dailyRun(key){return SAVE.daily.runs[key||dayKey()]}
function dailyStreak(){const d=SAVE.daily,k=dayKey();return d.last===k||d.last===prevKey(k)?d.streak:0}
/** DAILYV = the Daily screen while open; DAILYPREV = your campaign run, put aside while the Daily is played and given back after. */
let DAILYV=null,DAILYPREV=null;
/** Opens the Daily screen (giving back your campaign run if you were in a Daily). */
function openDaily(){if(G&&G.daily&&DAILYPREV!==undefined){RUN=DAILYPREV;DAILYPREV=undefined}G=null;MODE='daily';DAILYV={t:0,d:dailyFor(dayKey())}}
/** Starts today's Daily with its twists. Only your first run each day counts (and not with tuned settings); later runs are practice. */
function startDaily__core(){const d=dailyFor(dayKey()),scored=!dailyRun(d.key)&&!tuned();if(DAILYPREV===undefined||DAILYPREV===null)DAILYPREV=RUN;
 if(d.mode==='range'){startRange();G.range.lesson=-1;rangeTrial()}else startStage(d.stage,true,true);
 G.daily={key:d.key,mode:d.mode,mods:d.mods,scored,done:false};
 if(dmod('glass'))G.hp=6;if(dmod('gold'))[G.L,G.R].forEach(q=>q.mag=['gold','gold','gold','gold','gold','gold']);if(dmod('hotstart'))G.combo=5;if(dmod('nodeadeye'))RUN.deadeye=0;
 hint(scored?'Daily Challenge: your first run today counts!':'Daily Challenge practice (not scored)')}
// called once when a scored daily run ends (win, loss or giving up)
function dailyRecord(score,won){const D=G&&G.daily;if(!D||D.done)return null;D.done=true;const final=Math.round(Math.max(0,score)*(dmod('bounty')?1.5:1));
 if(!D.scored)return{final,practice:true};const S=SAVE.daily;S.runs[D.key]={score:final,won,at:Date.now()};
 S.streak=S.last===prevKey(D.key)?S.streak+1:S.last===D.key?S.streak:1;S.last=D.key;persist();Plat.submitScore('daily-'+D.key,final);return{final,practice:false,streak:S.streak}}
/** Quitting a scored Daily part-way still uses up the day's run. */
function dailyAbandon(){if(G&&G.daily&&!G.daily.done)dailyRecord(G.score,false)}
/**
 * The Daily's date written out ("Saturday, December 26"). It reads the day at noon UTC, so it's the same calendar day
 * everywhere in the world (midnight UTC would be the evening before in the Americas).
 * Named dailyDate, not fmtDay: file 039 has its own fmtDay, and in one script the last function with a name replaces
 * any earlier one — sharing the name made the Daily screen show the trail map's short date, a day early here.
 */
function dailyDate(k){const d=new Date(k+'T12:00:00Z');return d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}
/** The Daily screen: the date, the mode and stage, the twists, your run today (or Start), and your streak. */
function drawDaily(g){DAILYV.t+=1/60;const d=DAILYV.d,run=dailyRun(d.key),st=dailyStreak();
 g.fillStyle='#3b2416';g.fillRect(0,0,W,H);g.fillStyle='#4a2e1c';for(let y=0;y<H;y+=36)g.fillRect(0,y,W,2);
 rr(g,150,26,660,488,24);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,'Daily Challenge',480,68,34,'#4a2c14');const ms=Date.UTC(...d.key.split('-').map((v,i)=>i===1?v-1:+v))+864e5-Date.now(),hh=Math.max(0,Math.floor(ms/36e5)),mm=Math.max(0,Math.floor(ms%36e5/6e4));
 sans(g,`${dailyDate(d.key)}  ·  new challenge in ${hh}h ${mm}m`,480,100,14,'#7a5a3a','center',700);
 rr(g,200,122,560,74,14);g.fillStyle='#efdcb8';g.fill();
 txt(g,d.mode==='range'?'Shooting Range · 60-second trial':`Stage ${d.stage+1} · ${STAGES[d.stage].name}`,480,150,22,'#4a2c14');sans(g,d.mode==='range'?'Break bottles, juggle the spittoon, dodge the hands':'Clear the stage and beat the boss  ·  Weapons: '+(d.weapons||['six']).map(k=>WDEF[k].short).join(' + '),480,178,13,'#7a5a3a','center',700);
 d.mods.forEach((id,k)=>{const m=DMODS.find(q=>q.id===id),x=200+k*288;rr(g,x,210,272,84,14);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#c9a46a';g.stroke();
  sans(g,'MODIFIER',x+16,230,10,'#9a5a2a','left',900);txt(g,m.name,x+16,254,19,'#9a1f18','left');sans(g,m.desc,x+16,280,12.5,'#4a2c14','left',600)});
 if(run){txt(g,`Today: ${money(run.score)}`,480,328,24,'#4a2c14');sans(g,run.won?'Cleared! Come back tomorrow for a new challenge.':'Your one scored run is done. Practice runs don\'t count.',480,356,13,'#7a5a3a','center',700)}
 else{txt(g,'Your first run today counts',480,328,22,'#4a2c14');sans(g,'Give it your best shot. Giving up or quitting still uses your run.',480,356,13,'#7a5a3a','center',700)}
 rr(g,380,374,200,34,17);g.fillStyle=st?'#f2c94c':'#efdcb8';g.fill();sans(g,st?`Streak: ${st} day${st>1?'s':''}`:'No streak yet',480,391,14,'#4a2c14','center',800);
 button(g,270,430,200,52,run?'Practice':'Ride!',()=>{musicStop(0.5);startDaily()},{fill:'#f2c94c',size:20,sub:run?'Not scored':'Scored run'});
 button(g,490,430,200,52,'Back',()=>{MODE='menu';DAILYV=null},{size:18})}
/** The small line under the Daily button: today's score and streak, or "New challenge today!". */
function dailyMenuSub(){const r=dailyRun(),st=dailyStreak();return r?`Today ${money(r.score)}${st?' · '+st+'-day streak':''}`:(st?`New! · ${st}-day streak`:'New challenge today!')}


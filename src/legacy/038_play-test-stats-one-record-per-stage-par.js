/* ---------- play-test stats: one record per stage part (outlaws) and per boss, with the tuner settings ---------- */
// Recorded only while debug is unlocked, so ordinary players are never logged.
const STATS_KEY='dryGulch_stats',STATS_MAX=3000;
/** STATDB = the online database when running on claude.ai (null otherwise); STATV = the stats page's filter, page and "clear all" confirm. */
let STATDB=null,STATV={filter:'all',page:0,clear:0};
/** Adds n (default 1) to counter k for this part of the stage; statMax keeps the highest value seen instead. */
function stat(k,n){if(G&&G.stat&&!G.range)G.stat[k]=(G.stat[k]||0)+(n==null?1:n)}
function statMax(k,v){if(G&&G.stat&&!G.range)G.stat[k]=Math.max(G.stat[k]||0,v)}
/** Loads / saves all records on this device (keeping the newest 3000). */
function statLoad(){try{return JSON.parse(localStorage.getItem(STATS_KEY)||'[]')}catch(e){return[]}}
function statSave(a){try{localStorage.setItem(STATS_KEY,JSON.stringify(a.slice(-STATS_MAX)))}catch(e){}}
/** Notes the starting numbers (time, score, shots, hits, knock-outs, damage) so the record shows only this part's share. */
function statBase(){if(!G)return;G.stat={};G.statB={t:G.t||0,score:G.score||0,shots:G.shots||0,hits:G.hits||0,kills:G.kills||0,dmg:Object.assign({},G.dmg||{})}}
/** Saves one record for a part (outlaws or boss): result, reason, time, score, accuracy, damage taken by cause, counters, and the tuning in use. */
function statRecord(part,result,reason){if(!DBG.unlocked||!G||G.range)return;if(!G.statB)statBase();const B=G.statB,dmgBy={};let dmg=0;
 for(const k in(G.dmg||{})){const d=(G.dmg[k]||0)-(B.dmg[k]||0);if(d>0){dmgBy[k]=d;dmg+=d}}
 const shots=(G.shots||0)-B.shots,hits=(G.hits||0)-B.hits,tn={};TROWS.forEach(r=>tn[r[0]]=TUNE[r[0]]);
 const rec={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:new Date().toISOString(),ver:SAVE_VERSION,dev:TOUCH?'touch':'pc',
  mode:G.daily?'daily':G.rush?'rush':'stage',stage:G.i+1,stageName:STAGES[G.i].name,part,result,reason:reason||'',
  secs:+((G.t||0)-B.t).toFixed(1),timeLeft:Math.max(0,Math.round(G.time||0)),score:(G.score||0)-B.score,shots,hits,acc:shots?+(hits/shots).toFixed(3):0,
  hp:Math.max(0,G.hp||0),dmg,dmgBy,kills:(G.kills||0)-B.kills,stars:G.stars||0,clocks:G.clocks||0,deadeyeLeft:+(RUN.deadeye||0).toFixed(2),
  counts:Object.assign({},G.stat),tuned:tuned(),tune:tn,mods:G.daily&&G.daily.mods?G.daily.mods.slice():[],synced:false};
 const all=statLoad();all.push(rec);statSave(all);statSync();statBase()}
// copy records to the artifact's database when the page runs on claude.ai (owner only)
function statSync(){if(!STATDB)return;const all=statLoad(),todo=all.filter(r=>!r.synced).slice(0,40);if(!todo.length)return;
 (async()=>{for(const r of todo){try{const o=Object.assign({},r);delete o.synced;await STATDB.collection('stats').doc(r.id).set(o);r.synced=true}catch(e){break}}statSave(all)})()}
// When running on claude.ai, connect to the artifact's database and send any records not yet sent.
try{if(window.claude&&window.claude.use)window.claude.use('db').then(db=>{STATDB=db;if(db)statSync()}).catch(()=>{})}catch(e){}
/** All records as a CSV spreadsheet text (one row each, with every counter and tuning setting as columns). */
function statCSV(){const all=statLoad();if(!all.length)return'';const keys=new Set();all.forEach(r=>Object.keys(r.counts||{}).forEach(k=>keys.add(k)));const ck=[...keys].sort(),tk=TROWS.map(r=>r[0]),dk=['outlaw','boss','dyn','card','bottle'];
 const head=['at','dev','mode','stage','stageName','part','result','reason','secs','timeLeft','score','shots','hits','acc','hp','dmg',...dk.map(k=>'dmg_'+k),'kills','stars','clocks','tuned',...ck,...tk.map(k=>'tune_'+k)];
 const esc=v=>{const s=String(v==null?'':v);return/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 return[head.join(','),...all.map(r=>[r.at,r.dev,r.mode,r.stage,r.stageName,r.part,r.result,r.reason,r.secs,r.timeLeft,r.score,r.shots,r.hits,r.acc,r.hp,r.dmg,...dk.map(k=>(r.dmgBy||{})[k]||0),r.kills,r.stars,r.clocks,r.tuned?1:0,...ck.map(k=>(r.counts||{})[k]||0),...tk.map(k=>r.tune?r.tune[k]:'')].map(esc).join(','))].join('\n')}
/** Averages for each stage part: how many tries, how often cleared, average score, damage, time and accuracy. */
function statSummary(rows){const by={};for(const r of rows){const k=r.stage+'|'+r.part;(by[k]=by[k]||[]).push(r)}
 return Object.keys(by).sort((a,b)=>{const[x,p]=a.split('|'),[y,q]=b.split('|');return x-y||(p<q?1:-1)}).map(k=>{const L=by[k],n=L.length,av=f=>L.reduce((a,r)=>a+f(r),0)/n;
  return{stage:L[0].stage,name:L[0].stageName,part:L[0].part,n,clear:L.filter(r=>r.result==='clear').length/n,score:av(r=>r.score),dmg:av(r=>r.dmg),secs:av(r=>r.secs),acc:av(r=>r.acc)}})}
/** The stats page: the averages table, filtered to all records, only untuned ones, or only ones with the current tuning; plus export and clear. */
function drawStats(g){const all=statLoad(),cur=JSON.stringify(TROWS.map(r=>TUNE[r[0]])),F=STATV.filter;
 const rows=all.filter(r=>F==='all'||(F==='default'?!r.tuned:JSON.stringify(TROWS.map(q=>r.tune?r.tune[q[0]]:q[5]))===cur));
 txt(g,'Play-test stats',480,74,28,'#f6e7c8');sans(g,`${all.length} records saved on this device${STATDB?' · synced to your database':''}. Recorded while debug is unlocked.`,480,100,12,'#9fd0e8','center',700);
 [['all','All runs'],['default','Default settings'],['current','Current settings']].forEach(([k,l],i)=>button(g,250+i*156,114,148,30,l,()=>{STATV.filter=k;STATV.page=0},{size:13,r:12,fill:F===k?'#f2c94c':'#fff8ec'}));
 const S=statSummary(rows),cols=[['Stage',40,'left'],['Part',230,'left'],['Runs',330,'right'],['Clear',410,'right'],['Avg score',520,'right'],['Avg damage',630,'right'],['Avg time',730,'right'],['Accuracy',830,'right']];
 rr(g,30,152,900,300,12);g.fillStyle='rgba(255,248,236,0.95)';g.fill();cols.forEach(([l,x,a])=>sans(g,l,x+10,170,12,'#7a5a3a',a,800));
 const per=11,pages=Math.max(1,Math.ceil(S.length/per));STATV.page=Math.min(STATV.page,pages-1);
 if(!S.length)sans(g,'No records yet. Finish or fail a stage or boss with debug unlocked and it shows up here.',480,300,14,'#7a5a3a','center',700);
 S.slice(STATV.page*per,STATV.page*per+per).forEach((s,i)=>{const y=196+i*23;if(i%2){g.fillStyle='rgba(122,75,34,0.08)';g.fillRect(36,y-12,888,23)}
  const v=[`${s.stage} · ${s.name}`,s.part==='boss'?'Boss':'Outlaws',s.n,Math.round(s.clear*100)+'%',Math.round(s.score),s.dmg.toFixed(1),Math.round(s.secs)+'s',Math.round(s.acc*100)+'%'];
  cols.forEach(([l,x,a],c)=>sans(g,String(v[c]),x+10,y,13,c===3?(s.clear>=0.7?'#2f7a3a':s.clear>=0.4?'#b8862a':'#9a1f18'):'#4a2c14',a,c<2?700:600))});
 if(pages>1){button(g,820,458,50,28,'◀',()=>{STATV.page=Math.max(0,STATV.page-1)},{size:13,r:10});button(g,876,458,50,28,'▶',()=>{STATV.page=Math.min(pages-1,STATV.page+1)},{size:13,r:10});sans(g,`Page ${STATV.page+1}/${pages}`,812,472,12,'#9fd0e8','right',700)}
 button(g,30,494,200,40,'Copy as CSV',()=>{const c=statCSV();try{navigator.clipboard.writeText(c).then(()=>pop('Copied '+all.length+' records',480,470,'#7fe09a',20),()=>pop('Copy blocked here',480,470,'#d6332a',20))}catch(e){pop('Copy blocked here',480,470,'#d6332a',20)}},{size:15});
 button(g,240,494,200,40,STATV.clear?'Tap again to clear':'Clear records',()=>{if(STATV.clear&&performance.now()-STATV.clear<3000){statSave([]);STATV.clear=0}else STATV.clear=performance.now()},{size:15,fill:STATV.clear?'#d6332a':'#fff8ec'});
 button(g,520,494,200,40,'Tuning',()=>{DBG.page='tune'},{size:15,fill:'#9fd0e8'});button(g,730,494,200,40,'Back',()=>{DBG.page='main'},{size:15})}


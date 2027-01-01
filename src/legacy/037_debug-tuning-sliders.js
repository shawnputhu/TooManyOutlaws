/* ---------- debug tuning sliders ---------- */
// each row: key, label, min, max, step, default, base (shows seconds when set), unit
const TROWS=[
 ['jump','Jumper jump speed',0.3,3,0.05,1],
 ['crow','Crow speed',0.3,3,0.05,1],
 ['boss','All bosses speed',0.3,3,0.05,1],
 ['proj','Projectile speed',0.3,3,0.05,1],
 ['projHit','Projectile hit box',0.3,3,0.05,1],
 ['can','Tin can hit box',0.3,3,0.05,1],
 ['ring','Aim ring length',0.3,3,0.05,1],
 ['maxOn','Outlaws on screen',-3,6,1,0,null,'+'],
 ['spawn','Spawn rate',0.3,3,0.05,1],
 ['doorS','Door outlaws: head height (share of the door)',0.5,1,0.01,0.75],
 ['jumpF','Jumper frequency',0,6,0.25,1,6,'1in'],
 ['reload','Reload speed',0.3,3,0.05,1],
 ['dmg','Damage taken',0,3,0.25,1],
 ['deOn','Dead-eye: on or off (everywhere)',0,1,1,0,0,'on'],['deDrain','Dead-eye drain',0,3,0.05,1],
 ['deRech','Dead-eye recharge',0,3,0.05,1],
 ['dustCD','Kickup Dust cooldown',0,3,0.05,1,3,'s'],
 ['dodge','Dodge window',0.3,3,0.05,1,0.55,'s'],
 ['drop','Power-up drop rate',0,4,0.1,1],
 ['p3','Stage 3 power-ups',0,4,0.1,1],
 ['hat','Big hat frequency',0,4,0.1,1],
 ['cHits','Combo hits per tier',1,8,1,3,null,'n'],
 ['clockT','Clock time bonus',0,15,1,5,null,'sec'],
 ['clockR','Clock reload boost',0,50,5,10,null,'%'],
 ['starP','Star score bonus',0,50,5,10,null,'%'],
 ['life','Power-up lifetime',0.3,4,0.1,1,7,'s'],
 ['insp','Inspector timer',0.3,3,0.05,1,9,'s'],
 ['ps_crate','Conductor crate speed',0.3,3,0.05,1],
 ['pa_crate','Conductor crate arc',0,2.5,0.05,1],
 ['ps_lasso','Hoss lasso speed',0.3,3,0.05,1],
 ['pa_lasso','Hoss lasso arc',0,2.5,0.05,1],
 ['ps_card','Lily card speed',0.3,3,0.05,1],
 ['pa_card','Lily card arc',0,2.5,0.05,1],
 ['ps_larryDyn','Larry dynamite speed',0.3,3,0.05,1],
 ['pa_larryDyn','Larry dynamite arc',0,2.5,0.05,1],
 ['ps_danDyn','Dan dynamite speed',0.3,3,0.05,1],
 ['pa_danDyn','Dan dynamite arc',0,2.5,0.05,1],
 ['ps_danBundle','Dan bundle speed',0.3,3,0.05,1],
 ['pa_danBundle','Dan bundle arc',0,2.5,0.05,1],
 ['ps_ticket','Ticket speed',0.3,3,0.05,1],
 ['pa_ticket','Ticket arc',0,2.5,0.05,1],
 ['ps_bottle','Outlaw bottle speed',0.3,3,0.05,1],
 ['pa_bottle','Outlaw bottle arc',0,2.5,0.05,1],
 ['speed','Overall game speed',0.3,2,0.05,1],
 ['dthAll','Knock-out anims: all speed',0.4,2.5,0.05,1],['dth_blow','  1 · Blown back speed',0.4,2.5,0.05,1],['dth_spin','  2 · Spin speed',0.4,2.5,0.05,1],['dth_up','  3 · Hands up speed',0.4,2.5,0.05,1],['dth_cr','  4 · Crumple speed',0.4,2.5,0.05,1],['dth_gun','  5 · Gun flying speed',0.4,2.5,0.05,1],['dthLie','Knocked-out body stays',0,4,0.1,1,1,'s'],
 ['wSwap','Weapons: swap time',0.1,1,0.05,0.35,1,'s'],['wStack','Weapons: reload speed-up per reload power-up',0,50,1,15,0,'%'],['wPrice','Gunsmith: price per weapon',0,1000,10,100,0,'$'],['bankKeep','Money kept when you lose a stage',0,100,5,0,0,'pc'],['amStartS','Ammo: starting shells',0,300,1,40,0,''],['amStartR','Ammo: starting rifle rounds',0,300,1,60,0,''],['amStartA','Ammo: starting arrows',0,300,1,100,0,''],['amBoxS','Ammo: shells per box',1,60,1,8,0,''],['amBoxR','Ammo: rounds per box',1,60,1,10,0,''],['amBoxA','Ammo: arrows per quiver',1,60,1,15,0,''],['amPriceS','Gunsmith: shell box price',0,500,5,40,0,'$'],['amPriceR','Gunsmith: cartridge box price',0,500,5,50,0,'$'],['amPriceA','Gunsmith: quiver price',0,500,5,60,0,'$'],['amFee','Shootout fee on automatic ammo buys',0,200,5,50,0,'pc'],
 ['sgDmg','Shotgun: damage per outlaw',1,6,1,2,0,'v'],['sgR','Shotgun: spread radius',20,140,2,72,0,'px'],['sgCd','Shotgun: time between shots',0.1,1,0.05,0.3,1,'s'],['sgRel','Shotgun: reload anim speed',0.4,2.5,0.05,1],['sgSnd','Shotgun: sound set',1,3,1,1,0,'set'],
 ['rfDmg','Rifle: damage',1,8,1,3,0,'v'],['rfBolt','Rifle: bolt cycle speed',0.4,3,0.05,1.5],['rfRel','Rifle: reload anim speed',0.4,2.5,0.05,1],['rfSnd','Rifle: sound set',1,3,1,1,0,'set'],
 ['bwDmg','Bow: damage of a ×1 shot',1,4,1,1,0,'v'],['bwDraw','Bow: charge speed',0.4,2.5,0.05,1],['bwStack','Bow: charge speed-up per reload power-up',0,50,1,20,0,'%'],['bwNock','Bow: nock (reload) anim speed',0.4,2.5,0.05,1],['bwNockP','Bow: nock speed ± % (tap the number to type)',-90,500,5,0,0,'pin'],['bwSnd','Bow: sound set',1,3,1,1,0,'set'],['bwStun2','Bow ×2: freeze time',0,8,0.5,3,1,'s'],['bwStun3','Bow ×3: freeze time',0,10,0.5,5,1,'s'],
 ['ptsK','Score: outlaw and hat points ×',0.2,2,0.05,0.6],['deFrz','Dead-eye: freeze time (1) or slow it (0)',0,1,1,1,0,'on'],['deSlow','Dead-eye: slow-motion speed',0.05,1,0.05,0.35],
 ['gtRate','Gatling: rounds per second',2,20,1,10,0,'v'],['gtSpin','Gatling: spin-up time',0.2,5,0.1,1,1,'s'],['gtDown','Gatling: spin-down time',0.2,6,0.1,3,1,'s'],['gtHeat','Gatling: seconds of fire to overheat',2,30,0.5,10,1,'s'],['gtCool','Gatling: cool-down from near max',1,20,0.5,5,1,'s'],['gtLock','Gatling: locked after overheating',1,20,0.5,10,1,'s'],
 ['gtCur','Gatling: cursor chase speed',1,15,0.5,5,0,'v'],['gtCurMax','Gatling: cursor top speed (px/s)',200,2000,50,900,0,'v'],['gtKick','Gatling: kick per round',0,3,0.1,1,0,'v'],['gtShake','Gatling: screen shake',0,3,0.1,1],['gtFlash','Gatling: muzzle flash size',0,2,0.1,1],['gtCasings','Gatling: casings shown',0,100,5,100,0,'pc'],
 ['gtBoss','Gatling: damage to bosses per round',0,1,0.05,0.2,0,'v'],['gtOverPts','Gatling: points per round past zero',0,50,1,5,0,'v'],['gtOverMax','Gatling: paid rounds past zero per outlaw',0,200,5,30,0,'v'],['gtPerCombo','Gatling: hits in a row per combo hit',1,100,1,30,0,'v'],
 ['amStartG','Ammo: starting Gatling rounds',0,10000,100,3000,0,''],['amBoxG','Ammo: rounds per Gatling belt',50,2000,50,500,0,''],['amPriceG','Gunsmith: Gatling belt price',0,500,5,100,0,'$'],
 ['dgRate','Daggers: throws per second',1,15,0.5,6,0,'v'],['dgFly','Daggers: flight time',0.04,0.5,0.01,0.12,1,'s'],['dgDmg','Daggers: damage',1,5,1,1,0,'v'],['dgPU','Daggers: power-up chance on retract',0,100,5,10,0,'pc'],['dgBossSlow','Daggers: boss slow per dagger',0,20,1,8,0,'pc'],['dgBossMax','Daggers: boss slow cap',0,80,5,40,0,'pc'],
 ['smFuse','Smoke: fuse',0.5,5,0.1,2,1,'s'],['smFreeze','Smoke: frozen time',1,8,0.5,3,1,'s'],['smShAcc','Smoke: shadow accuracy',50,100,5,80,0,'pc'],['smShDrift','Smoke: shadow drift',0,3,0.1,1],['smStart','Smoke: bombs you start with',0,20,1,5,0,'v'],['smMax','Smoke: most bombs into a level',1,20,1,10,0,'v'],['smPrice','Gunsmith: smoke bomb price',0,300,5,50,0,'$'],
 ['caRing','Casual: aim rings longer by',1,2,0.05,1.3],['caPay','Casual: bounty kept',0,100,5,50,0,'pc']];
/** TDEF = each setting's built-in value; TUNE = the values in use now (start equal to the built-in ones). */
const TDEF={};
TROWS.forEach(r=>TDEF[r[0]]=r[5]);
let TUNE=Object.assign({},TDEF);
// your saved defaults (this device): the reset point and what 'changed' is measured against
let TUDEF=Object.assign({},TDEF);
// Load your saved defaults, then your current tuning (ignoring settings that no longer exist).
try{const t=JSON.parse(localStorage.getItem('dryGulch_tdef')||'null');if(t)for(const k in t)if(k in TDEF)TUDEF[k]=t[k]}catch(e){}
try{const t=JSON.parse(localStorage.getItem('dryGulch_tune')||'null');if(t)for(const k in t)if(k in TDEF)TUNE[k]=t[k]}catch(e){}
/** Saves the current tuning on this device. */
function tuneSave(){try{localStorage.setItem('dryGulch_tune',JSON.stringify(TUNE))}catch(e){}}
/** Reads a setting: your tuned value when debug is unlocked, otherwise always the built-in value (so players never get tuned numbers). */
function tune__core(k){return DBG.unlocked?TUNE[k]:TDEF[k]}
/** Is anything tuned away from the built-in values? (Scores aren't recorded while it is.) */
function tuned(){return DBG.unlocked&&TROWS.some(r=>Math.abs(TUNE[r[0]]-r[5])>1e-6)}
/** Resets one setting (or all) to your saved defaults. */
function tuneReset(k){if(k)TUNE[k]=TUDEF[k];else TUNE=Object.assign({},TUDEF);tuneSave()}
/** Saves the current values as your new defaults. */
function tuneSaveDefaults(){TUDEF=Object.assign({},TUNE);try{localStorage.setItem('dryGulch_tdef',JSON.stringify(TUDEF))}catch(e){}}
/** Is setting k different from your defaults? (Shown highlighted.) */
function tuneOff(k){return Math.abs(TUNE[k]-TUDEF[k])>1e-6}
/** The text shown for a slider's value (e.g. "1.5x", "40%", "Freeze"), by its unit; tuneLabelV gives it for any value v. */
function tuneLabelV(r,v){const o=TUNE[r[0]];TUNE[r[0]]=v;const s=tuneLabel(r);TUNE[r[0]]=o;return s}
function tuneLabel(r){const v=TUNE[r[0]];if(r[7]==='v'||r[7]==='')return String(v);if(r[7]==='on')return v?'Freeze':'Slow';if(r[7]==='px')return v+' px';if(r[7]==='set')return'Set '+'ABC'[Math.round(v)-1];if(r[7]==='pc')return v+'%';if(r[7]==='$')return'$'+v;if(r[7]==='+')return(v>0?'+':'')+v;if(r[7]==='n')return v+' hits';if(r[7]==='sec')return'+'+v+'s';if(r[7]==='%')return'+'+v+'%';if(r[7]==='pin')return(v>0?'+':'')+v+'% ✎';if(r[7]==='1in')return v<=0?'Never':'1 in '+(r[6]/v).toFixed(1).replace(/\.0$/,'');if(r[7]==='s')return(r[6]*v).toFixed(2).replace(/0$/,'')+'s';return'×'+v.toFixed(2)}
// ---- sections: the sidebar on the left; each row belongs to exactly one (rows not listed land in 'Other')
const TSECT=[
 {id:'game',n:'Game',k:'speed dmg maxOn spawn doorS ring proj projHit can'},
 {id:'player',n:'Player',k:'reload deOn deDrain deRech deFrz deSlow dustCD dodge'},
 {id:'score',n:'Combo, score & money',k:'cHits ptsK clockT clockR starP bankKeep'},
 {id:'pow',n:'Power-ups',k:'drop life p3 hat'},
 {id:'wpn',n:'Weapons',k:'wSwap wStack wPrice amFee'},
 {id:'sg',n:'Shotgun',sub:1,k:'sgDmg sgR sgCd sgRel sgSnd amStartS amBoxS amPriceS'},
 {id:'rf',n:'Rifle',sub:1,k:'rfDmg rfBolt rfRel rfSnd amStartR amBoxR amPriceR'},
 {id:'bw',n:'Bow',sub:1,k:'bwDmg bwDraw bwStack bwNock bwNockP bwSnd bwStun2 bwStun3 amStartA amBoxA amPriceA'},
 {id:'gt',n:'Gatling',sub:1,k:'gtRate gtSpin gtDown gtHeat gtCool gtLock gtCur gtCurMax gtKick gtShake gtFlash gtCasings gtBoss gtOverPts gtOverMax gtPerCombo amStartG amBoxG amPriceG'},
 {id:'dg',n:'Smoke & Daggers',sub:1,k:'dgRate dgFly dgDmg dgPU dgBossSlow dgBossMax smFuse smFreeze smShAcc smShDrift smStart smMax smPrice'},
 {id:'out',n:'Outlaws',k:'jump jumpF crow insp ps_bottle pa_bottle ps_ticket pa_ticket'},
 {id:'boss',n:'Bosses',k:'boss ps_crate pa_crate ps_lasso pa_lasso ps_card pa_card ps_larryDyn pa_larryDyn ps_danDyn pa_danDyn ps_danBundle pa_danBundle'},
 {id:'ko',n:'Knock-outs',k:'dthAll dth_blow dth_spin dth_up dth_cr dth_gun dthLie'},
 {id:'modes',n:'Modes',k:'caRing caPay'}];
// Fill in each section's settings; any setting not in a section goes into an extra "Other" section, so none can go missing.
(function(){const seen=new Set();TSECT.forEach(s=>{s.keys=s.k.split(' ').filter(k=>TDEF[k]!==undefined);s.keys.forEach(k=>seen.add(k))});const rest=TROWS.filter(r=>!seen.has(r[0])).map(r=>r[0]);if(rest.length)TSECT.push({id:'other',n:'Other',keys:rest})})();
// short names inside a section (the full name still shows in search results and the type-in box)
const TSHORT={wStack:'Reload boost per power-up',wPrice:'Gunsmith price per weapon',bankKeep:'Money kept on a loss',amFee:'Shootout fee on auto-buys',
 amStartS:'Starting shells',amStartR:'Starting rounds',amStartA:'Starting arrows',amBoxS:'Shells per box',amBoxR:'Rounds per box',amBoxA:'Arrows per quiver',amPriceS:'Box price',amPriceR:'Box price',amPriceA:'Quiver price',amStartG:'Starting rounds',amBoxG:'Rounds per belt',amPriceG:'Belt price',deOn:'Dead-eye: on / off',deFrz:'Dead-eye: freeze or slow',deSlow:'Dead-eye slow speed',ptsK:'Outlaw & hat points ×',gtHeat:'Fire time to overheat',gtCool:'Cool-down near max',gtLock:'Locked after overheat',gtCurMax:'Cursor top speed',gtOverPts:'Points per round past 0',gtOverMax:'Paid rounds past 0',gtPerCombo:'Hits per combo hit',gtBoss:'Damage to bosses',dgPU:'Power-up on retract',dgBossSlow:'Boss slow per dagger',smStart:'Bombs you start with',smMax:'Most bombs per level',smPrice:'Smoke bomb price',
 bwStack:'Charge boost per power-up',bwNock:'Nock anim speed',bwNockP:'Nock speed ± % (tap)',bwDmg:'Damage of a ×1 shot',bwStun2:'×2 shot freeze time',bwStun3:'×3 shot freeze time',
 dthAll:'All knock-outs speed',caRing:'Aim rings longer by',jumpF:'Jumper frequency'};
/** A setting's name: the short one when it has one, else its label (with "Shotgun:" etc. removed when its section already says so). */
function tName(r,full){if(!full&&TSHORT[r[0]])return TSHORT[r[0]];return full?r[1].trim():r[1].trim().replace(/^(Shotgun|Rifle|Bow|Weapons|Casual|Ammo|Gunsmith|Gatling|Daggers|Smoke|Score|Dead-eye): /,'').replace(/^./,c=>c.toUpperCase())}
/**
 * The tuning page: TV = which section is shown and the search text; TPOS = where each slider was drawn (for dragging);
 * TL = the slider bar's offset and width in a row; TDRAG = the slider being dragged; TPAGE / TPER = page, 20 sliders a page.
 */
const TV={sec:'game',q:''};
let TPOS={};
const TL={tx:156,tw:110},TDRAG={k:null};
let TPAGE=0;
const TPER=20;
/** Where row i sits on the page (two columns of 10). */
function tRow(i){i=i%TPER;const col=i<10?0:1;return{x:col?592:226,y:116+(i%10)*36}}
/** How many settings in a section are changed. */
function tSecOff(s){return s.keys.filter(k=>tuneOff(k)).length}
/** The settings to show: matching the search text (name, short name or section), or the current section's. */
/** The sections this tuning page shows: High Noon's own submenu (TV.hn) or everything else. */
function tSecs(){return TSECT.filter(s=>!!s.hn===!!TV.hn)}
function tVisible(){if(TV.q){const q=TV.q.toLowerCase(),mine=new Set(tSecs().flatMap(s=>s.keys));return TROWS.filter(r=>mine.has(r[0])&&(r[1].toLowerCase().includes(q)||(TSHORT[r[0]]||'').toLowerCase().includes(q)||(TSECT.find(s=>s.keys.includes(r[0]))||{n:''}).n.toLowerCase().includes(q)))}
 const S=tSecs(),s=S.find(s=>s.id===TV.sec)||S[0];return s.keys.map(k=>TROWS.find(r=>r[0]===k))}
/** Opens a search box (a web page text field over the game). */
function tSearch(){let d=document.getElementById('tbox');if(d)d.remove();d=document.createElement('div');d.id='tbox';d.style.cssText='position:fixed;inset:0;z-index:70;background:rgba(20,26,34,0.55);display:flex;align-items:flex-start;justify-content:center;padding-top:12vh';
 d.innerHTML='<div style="background:#1f2a36;border:2px solid #9fd0e8;border-radius:14px;padding:14px 16px;color:#f6e7c8;font:600 14px system-ui;display:flex;gap:8px;min-width:300px"><input id="tboxi" type="search" placeholder="Search tuning (e.g. lily, ammo, reload)" style="flex:1;font:700 17px system-ui;padding:6px 8px;border-radius:8px;border:0"><button id="tboxo" style="font:700 15px system-ui;padding:6px 12px;border-radius:8px;border:0;background:#9fd0e8">Done</button></div>';
 document.body.appendChild(d);const i=d.querySelector('#tboxi');i.value=TV.q;setTimeout(()=>{i.focus();i.select()},30);
 const done=()=>d.remove();i.oninput=()=>{TV.q=i.value.trim();TPAGE=0};d.querySelector('#tboxo').onclick=done;d.onclick=e=>{if(e.target===d)done()};i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape')done()}}
/** Sets slider k from the pointer's x: within its range and rounded to its step; saves. */
function tuneSet(k,px){const r=TROWS.find(q=>q[0]===k),P=TPOS[k];if(!P)return;const f=clamp((px-(P.x+TL.tx))/TL.tw,0,1);TUNE[k]=Math.round((r[2]+f*(r[3]-r[2]))/r[4])*r[4];TUNE[k]=+TUNE[k].toFixed(3);tuneSave()}
/** The section list on the left side of the tuning page (with how many are changed in each). */
function drawTuneSide(g){
 // search box
 const q=TV.q;rr(g,16,58,190,28,14);g.fillStyle=q?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();
 sans(g,q?'“'+(q.length>16?q.slice(0,15)+'…':q)+'”':'⌕  Search',28,72,13,'#4a2c14','left',800);BTNS.push({x:16,y:58,w:q?160:190,h:28,cb:()=>{tSearch();SFX.click()}});
 if(q){sans(g,'✕',192,72,14,'#4a2c14','center',900);BTNS.push({x:176,y:58,w:30,h:28,cb:()=>{TV.q='';TPAGE=0;SFX.click()}})}
 let y=96;tSecs().forEach(s=>{const sel=!q&&TV.sec===s.id,n=tSecOff(s),x=s.sub?30:16,w=206-x;
  rr(g,x,y,w,23,8);g.fillStyle=sel?'#9fd0e8':(s.sub?'rgba(159,208,232,0.08)':'rgba(159,208,232,0.16)');g.fill();
  sans(g,(s.sub?'› ':'')+s.n,x+9,y+12,s.sub?12:13,sel?'#1f2a36':'#f6e7c8','left',800);
  if(n){rr(g,x+w-30,y+4,24,15,7);g.fillStyle='#e08a2b';g.fill();sans(g,String(n),x+w-18,y+12,10,'#fff8ec','center',900)}
  BTNS.push({x,y,w,h:23,cb:()=>{TV.sec=s.id;TV.q='';TPAGE=0;SFX.click()},quiet:true});y+=s.sub?25:27})}
/** Draws the tuning page: sections, search, the sliders (name, bar, value; changed ones highlighted), pages, and the buttons at the bottom. */
function drawTuning__core(g){const vis=tVisible(),pages=Math.max(1,Math.ceil(vis.length/TPER));TPAGE=Math.min(TPAGE,pages-1);TPOS={};
 drawTuneSide(g);
 // section header + reset this section
 const sec=tSecs().find(s=>s.id===TV.sec)||tSecs()[0],keys=vis.map(r=>r[0]),nSec=keys.filter(k=>tuneOff(k)).length;
 outlined(g,TV.q?'Search: '+vis.length+' found':sec.n,226,76,20,'#f6e7c8','left');
 g.globalAlpha=nSec?1:0.4;button(g,774,60,170,30,'↺ Reset '+(TV.q?'these':'this section'),()=>{if(!nSec)return;keys.forEach(k=>{TUNE[k]=TUDEF[k]});tuneSave();SFX.click()},{size:12,fill:nSec?'#e08a2b':'#fff8ec'});g.globalAlpha=1;
 if(!vis.length)sans(g,'Nothing matches. Tap ✕ to clear the search.',585,200,14,'#9fd0e8','center',700);
 vis.forEach((r,i)=>{if(Math.floor(i/TPER)!==TPAGE)return;const{x,y}=tRow(i),v=TUNE[r[0]],f=(v-r[2])/(r[3]-r[2]),off=tuneOff(r[0]),fd=(TUDEF[r[0]]-r[2])/(r[3]-r[2]),mine=Math.abs(TUDEF[r[0]]-r[5])>1e-6;TPOS[r[0]]={x,y};
  if(off){rr(g,x-6,y-15,358,33,8);g.fillStyle='rgba(224,138,43,0.16)';g.fill();sans(g,'default '+tuneLabelV(r,TUDEF[r[0]])+' → now '+tuneLabel(r),x,y+12,10,'#f2c94c','left',700)}else if(mine)sans(g,'★ your default (built-in '+tuneLabelV(r,r[5])+')',x,y+12,10,'#9fd0e8','left',600);
  let nm=(off?'● ':'')+tName(r,!!TV.q);while(nm.length>4&&g.measureText&&(g.font='700 12px system-ui',g.measureText(nm).width>150))nm=nm.slice(0,-2)+'…';
  sans(g,nm,x,y-(off||mine?4:0),12,off?'#f2c94c':'#f6e7c8','left',700);
  const X=x+TL.tx;rr(g,X,y-4,TL.tw,8,4);g.fillStyle='#3a4a5a';g.fill();g.fillStyle='rgba(159,208,232,0.5)';g.fillRect(X+TL.tw*fd-1,y-8,2,16);
  if(f>0.01){rr(g,X,y-4,Math.max(8,TL.tw*f),8,4);g.fillStyle=off?'#e08a2b':'#9fd0e8';g.fill()}
  g.beginPath();g.arc(X+TL.tw*f,y,8,0,7);g.fillStyle=TDRAG.k===r[0]?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();
  sans(g,tuneLabel(r),X+TL.tw+10,y,12,off?'#f2c94c':'#9fd0e8','left',800);
  BTNS.push({x:X-10,y:y-16,w:TL.tw+20,h:32,cb:()=>{TDRAG.k=r[0];tuneSet(r[0],mx)},quiet:true});if(r[7]==='pin')BTNS.push({x:X+TL.tw+4,y:y-14,w:54,h:28,cb:()=>tuneType(r)});
  const bx=x+338;g.globalAlpha=off?1:0.35;rr(g,bx-14,y-12,28,24,12);g.fillStyle='#fff8ec';g.fill();sans(g,'↺',bx,y+1,14,'#4a2c14','center',800);g.globalAlpha=1;
  if(off)BTNS.push({x:bx-14,y:y-12,w:28,h:24,cb:()=>{tuneReset(r[0]);SFX.click()}})});
 const any=tuned(),nOff=TROWS.filter(r=>tuneOff(r[0])).length;sans(g,(nOff?nOff+' changed from your defaults (orange). ':'Everything at your defaults. ')+(any?'Tuned runs don’t save high scores or count as the daily run.':''),585,478,12,nOff||any?'#f2c94c':'#9fd0e8','center',700);
 tunerBar(g,()=>{tuneReset();SFX.click()},()=>{tuneSaveDefaults();toastT('Saved as your defaults');SFX.click()},nOff>0,pages,()=>{TPAGE=(TPAGE+pages-1)%pages},()=>{TPAGE=(TPAGE+1)%pages},TPAGE);button(g,800,494,140,40,PAUSED&&PAUSEVIEW==='tune'?'Back to game':'Back',()=>{if(PAUSED&&PAUSEVIEW==='tune'){PAUSEVIEW='main';PAUSED=false}else if(TV.hn){TV.hn=false;TV.sec=TSECT[0].id;DBG.page='noon'}else DBG.page='main'},{size:15})}
// shared bottom bar for the Tuning and Game feel pages
function tunerBar(g,reset,save,changed,pages,prev,next,page){button(g,20,494,140,40,'Reset to defaults',reset,{size:13,fill:changed?'#e08a2b':'#fff8ec'});button(g,170,494,170,40,'Save as defaults',save,{size:14,fill:changed?'#9fd0e8':'#fff8ec'});button(g,350,494,150,40,'Copy for Claude',copyDefaults,{size:14});if(pages>1){button(g,510,494,135,40,'◀ Page',prev,{size:14});button(g,655,494,135,40,'Page '+((page+1)%pages+1)+' of '+pages+' ▶',next,{size:13})}}
/** A short message on the tuning page that fades over 2.2 s. */
let TTOAST=null;
function toastT(s){TTOAST={s,t:performance.now()}}
function drawToastT(g){if(!TTOAST)return;const a=1-(performance.now()-TTOAST.t)/2200;if(a<=0){TTOAST=null;return}g.globalAlpha=Math.min(1,a*3);rr(g,330,436,300,30,15);g.fillStyle='#9fd0e8';g.fill();sans(g,TTOAST.s,480,451,13,'#1f2a36','center',800);g.globalAlpha=1}
// everything that differs from the built-in values, ready to paste to Claude so players get it too
function copyDefaults(){const t={},f={on:{},v:{}};TROWS.forEach(r=>{if(Math.abs(TUNE[r[0]]-r[5])>1e-6)t[r[0]]=TUNE[r[0]]});if(typeof FEEL!=='undefined'){for(const k in FDEF.on)if(FEEL.on[k]!==FDEF.on[k])f.on[k]=FEEL.on[k];for(const k in FDEF.v)if(Math.abs(FEEL.v[k]-FDEF.v[k])>1e-6)f.v[k]=FEEL.v[k]}
 const txt='Too Many Outlaws: make these the built-in defaults\n'+JSON.stringify({tuning:t,feel:f});const done=()=>toastT('Copied: paste it to Claude');
 try{navigator.clipboard.writeText(txt).then(done,()=>copyBox(txt))}catch(e){copyBox(txt)}}
/** Shows text in a box to copy (with a Copy button). */
function copyBox(txt){let d=document.getElementById('cpbox');if(d)d.remove();d=document.createElement('div');d.id='cpbox';d.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(20,26,34,.85);display:flex;align-items:center;justify-content:center';d.innerHTML='<div style="background:#fff8ec;border-radius:16px;padding:16px;width:min(560px,92vw);font:14px system-ui"><b>Copy this and paste it to Claude</b><textarea style="width:100%;height:160px;margin:10px 0"></textarea><button style="padding:8px 18px;border-radius:10px;border:2px solid #7a4b22;background:#f2c94c;font-weight:700">Close</button></div>';d.querySelector('textarea').value=txt;d.querySelector('button').onclick=()=>d.remove();document.body.appendChild(d);const ta=d.querySelector('textarea');ta.focus();ta.select()}
/** The orange "TUNING" tag at the bottom of the screen while any setting is tuned. */
function drawTuneTag(g){if(!tuned())return;rr(g,438,516,84,20,10);g.fillStyle='rgba(224,138,43,0.9)';g.fill();sans(g,'TUNING',480,526,11,'#fff8ec','center',800)}
// Dragging a slider with the mouse or a finger; letting go stops.
cv.addEventListener('mousemove',()=>{if(TDRAG.k){if((MODE==='debug'&&DBG.page==='tune')||(PAUSED&&PAUSEVIEW==='tune'))tuneSet(TDRAG.k,mx);else TDRAG.k=null}});
addEventListener('mouseup',()=>{TDRAG.k=null});
cv.addEventListener('touchmove',e=>{if(!TDRAG.k||typeof tPos!=='function')return;e.preventDefault();const[x]=tPos(e.changedTouches[0]);tuneSet(TDRAG.k,x)},{passive:false});
addEventListener('touchend',()=>{TDRAG.k=null});
// Give the automated tests access to many internal functions and values (only in test mode).
if(window.__TESTMODE)window.__DGX={chicoStart,get MLIVE(){return MLIVE},openTrail,acctOpen,histFor,get TRAIL(){return TRAIL},renderBg,STAGES,fsDone(){FSDONE=true},openJournal,jGo,get JN(){return JN},makeJumper,jumperDodge,jumperFall,thiefHit,deckEdges,tune,tuned,tuneReset,get TUNE(){return TUNE},get DBG(){return DBG},get G(){return G},get MODE(){return MODE},set MODE(v){MODE=v},get SAVE(){return SAVE}};

// type a value straight in (used by the ± % rows): a small box over the game; Enter or Done applies, the number is clamped to the row's range
function tuneType(r){let d=document.getElementById('tbox');if(d)d.remove();d=document.createElement('div');d.id='tbox';d.style.cssText='position:fixed;inset:0;z-index:70;background:rgba(20,26,34,0.55);display:flex;align-items:center;justify-content:center';
 d.innerHTML=`<div style="background:#1f2a36;border:2px solid #9fd0e8;border-radius:14px;padding:16px 18px;color:#f6e7c8;font:600 14px system-ui;display:flex;flex-direction:column;gap:10px;min-width:260px"><div>${r[1].replace(/ \(.*\)/,'')}</div><div style="display:flex;align-items:center;gap:8px"><input id="tboxi" type="number" inputmode="decimal" step="1" style="flex:1;font:700 20px system-ui;padding:6px 8px;border-radius:8px;border:0" value="${TUNE[r[0]]}"><span style="font:700 18px system-ui">%</span></div><div style="font-size:12px;color:#9fd0e8">+75 = 75% faster · −50 = half speed · range ${r[2]} to ${r[3]}</div><div style="display:flex;gap:8px;justify-content:flex-end"><button id="tboxc" style="padding:6px 14px;border-radius:8px;border:0">Cancel</button><button id="tboxo" style="padding:6px 14px;border-radius:8px;border:0;background:#f2c94c;font-weight:800">Done</button></div></div>`;
 document.body.appendChild(d);const i=d.querySelector('#tboxi');setTimeout(()=>{i.focus();i.select()},30);
 const ok=()=>{const v=parseFloat(i.value);if(isFinite(v)){TUNE[r[0]]=+clamp(v,r[2],r[3]).toFixed(1);tuneSave()}d.remove()};d.querySelector('#tboxo').onclick=ok;d.querySelector('#tboxc').onclick=()=>d.remove();i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok();if(e.key==='Escape')d.remove()}}
if(window.__TESTMODE){window.__DGX.tuneType=tuneType;window.__DGX.TROWS=TROWS;window.__DGX.TV=TV;window.__DGX.TSECT=TSECT}


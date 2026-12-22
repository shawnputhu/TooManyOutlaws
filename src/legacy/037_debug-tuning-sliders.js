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
 ['jumpF','Jumper frequency',0,6,0.25,1,6,'1in'],
 ['reload','Reload speed',0.3,3,0.05,1],
 ['dmg','Damage taken',0,3,0.25,1],
 ['deDrain','Dead-eye drain',0,3,0.05,1],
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
 ['caRing','Casual: aim rings longer by',1,2,0.05,1.3],['caPay','Casual: bounty kept',0,100,5,50,0,'pc']];
const TDEF={};TROWS.forEach(r=>TDEF[r[0]]=r[5]);
let TUNE=Object.assign({},TDEF);
// your saved defaults (this device): the reset point and what 'changed' is measured against
let TUDEF=Object.assign({},TDEF);try{const t=JSON.parse(localStorage.getItem('dryGulch_tdef')||'null');if(t)for(const k in t)if(k in TDEF)TUDEF[k]=t[k]}catch(e){}
try{const t=JSON.parse(localStorage.getItem('dryGulch_tune')||'null');if(t)for(const k in t)if(k in TDEF)TUNE[k]=t[k]}catch(e){}
function tuneSave(){try{localStorage.setItem('dryGulch_tune',JSON.stringify(TUNE))}catch(e){}}
function tune__core(k){return DBG.unlocked?TUNE[k]:TDEF[k]}
function tuned(){return DBG.unlocked&&TROWS.some(r=>Math.abs(TUNE[r[0]]-r[5])>1e-6)}
function tuneReset(k){if(k)TUNE[k]=TUDEF[k];else TUNE=Object.assign({},TUDEF);tuneSave()}
function tuneSaveDefaults(){TUDEF=Object.assign({},TUNE);try{localStorage.setItem('dryGulch_tdef',JSON.stringify(TUDEF))}catch(e){}}
function tuneOff(k){return Math.abs(TUNE[k]-TUDEF[k])>1e-6}
function tuneLabelV(r,v){const o=TUNE[r[0]];TUNE[r[0]]=v;const s=tuneLabel(r);TUNE[r[0]]=o;return s}
function tuneLabel(r){const v=TUNE[r[0]];if(r[7]==='v')return String(v);if(r[7]==='px')return v+' px';if(r[7]==='set')return'Set '+'ABC'[Math.round(v)-1];if(r[7]==='pc')return v+'%';if(r[7]==='$')return'$'+v;if(r[7]==='+')return(v>0?'+':'')+v;if(r[7]==='n')return v+' hits';if(r[7]==='sec')return'+'+v+'s';if(r[7]==='%')return'+'+v+'%';if(r[7]==='pin')return(v>0?'+':'')+v+'% ✎';if(r[7]==='1in')return v<=0?'Never':'1 in '+(r[6]/v).toFixed(1).replace(/\.0$/,'');if(r[7]==='s')return(r[6]*v).toFixed(2).replace(/0$/,'')+'s';return'×'+v.toFixed(2)}
const TL={tx:168,tw:170},TDRAG={k:null};let TPAGE=0;const TPER=22;
function tRow(i){i=i%TPER;const col=i<11?0:1;return{x:col?492:28,y:84+(i%11)*36}}
function tuneSet(k,px){const r=TROWS.find(q=>q[0]===k),{x}=tRow(TROWS.indexOf(r)),f=clamp((px-(x+TL.tx))/TL.tw,0,1);TUNE[k]=Math.round((r[2]+f*(r[3]-r[2]))/r[4])*r[4];TUNE[k]=+TUNE[k].toFixed(3);tuneSave()}
function drawTuning__core(g){const pages=Math.ceil(TROWS.length/TPER);TPAGE=Math.min(TPAGE,pages-1);TROWS.forEach((r,i)=>{if(Math.floor(i/TPER)!==TPAGE)return;const{x,y}=tRow(i),v=TUNE[r[0]],f=(v-r[2])/(r[3]-r[2]),off=tuneOff(r[0]),fd=(TUDEF[r[0]]-r[2])/(r[3]-r[2]),mine=Math.abs(TUDEF[r[0]]-r[5])>1e-6;
  if(off){rr(g,x-8,y-15,442,33,8);g.fillStyle='rgba(224,138,43,0.16)';g.fill();sans(g,'default '+tuneLabelV(r,TUDEF[r[0]])+'  →  now '+tuneLabel(r),x+TL.tx,y+13,10,'#f2c94c','left',700)}else if(mine)sans(g,'★ your default (built-in '+tuneLabelV(r,r[5])+')',x+TL.tx,y+13,10,'#9fd0e8','left',600);
  sans(g,(off?'● ':'')+r[1],x,y-(off||mine?3:0),13,off?'#f2c94c':'#f6e7c8','left',700);
  const X=x+TL.tx;rr(g,X,y-4,TL.tw,8,4);g.fillStyle='#3a4a5a';g.fill();g.fillStyle='rgba(159,208,232,0.5)';g.fillRect(X+TL.tw*fd-1,y-8,2,16);
  if(f>0.01){rr(g,X,y-4,Math.max(8,TL.tw*f),8,4);g.fillStyle=off?'#e08a2b':'#9fd0e8';g.fill()}
  g.beginPath();g.arc(X+TL.tw*f,y,9,0,7);g.fillStyle=TDRAG.k===r[0]?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();
  sans(g,tuneLabel(r),X+TL.tw+12,y,13,off?'#f2c94c':'#9fd0e8','left',800);
  BTNS.push({x:X-12,y:y-16,w:TL.tw+24,h:32,cb:()=>{TDRAG.k=r[0];tuneSet(r[0],mx)},quiet:true});if(r[7]==='pin')BTNS.push({x:X+TL.tw+6,y:y-14,w:84,h:28,cb:()=>tuneType(r)});
  const bx=x+412;g.globalAlpha=off?1:0.35;rr(g,bx-16,y-13,32,26,13);g.fillStyle='#fff8ec';g.fill();sans(g,'↺',bx,y+1,15,'#4a2c14','center',800);g.globalAlpha=1;
  if(off)BTNS.push({x:bx-16,y:y-13,w:32,h:26,cb:()=>{tuneReset(r[0]);SFX.click()}})});
 const any=tuned(),nOff=TROWS.filter(r=>tuneOff(r[0])).length;sans(g,(nOff?nOff+' changed from your defaults (orange). ':'Everything at your defaults. ')+(any?'Tuned runs don’t save high scores or count as the daily run.':''),480,476,12,nOff||any?'#f2c94c':'#9fd0e8','center',700);
 tunerBar(g,()=>{tuneReset();SFX.click()},()=>{tuneSaveDefaults();toastT('Saved as your defaults');SFX.click()},nOff>0,pages,()=>{TPAGE=(TPAGE+pages-1)%pages},()=>{TPAGE=(TPAGE+1)%pages},TPAGE);button(g,800,494,140,40,PAUSED&&PAUSEVIEW==='tune'?'Back to game':'Back',()=>{if(PAUSED&&PAUSEVIEW==='tune'){PAUSEVIEW='main';PAUSED=false}else DBG.page='main'},{size:15})}
// shared bottom bar for the Tuning and Game feel pages
function tunerBar(g,reset,save,changed,pages,prev,next,page){button(g,20,494,140,40,'Reset to defaults',reset,{size:13,fill:changed?'#e08a2b':'#fff8ec'});button(g,170,494,170,40,'Save as defaults',save,{size:14,fill:changed?'#9fd0e8':'#fff8ec'});button(g,350,494,150,40,'Copy for Claude',copyDefaults,{size:14});if(pages>1){button(g,510,494,135,40,'◀ Page',prev,{size:14});button(g,655,494,135,40,'Page '+((page+1)%pages+1)+' of '+pages+' ▶',next,{size:13})}}
let TTOAST=null;function toastT(s){TTOAST={s,t:performance.now()}}
function drawToastT(g){if(!TTOAST)return;const a=1-(performance.now()-TTOAST.t)/2200;if(a<=0){TTOAST=null;return}g.globalAlpha=Math.min(1,a*3);rr(g,330,436,300,30,15);g.fillStyle='#9fd0e8';g.fill();sans(g,TTOAST.s,480,451,13,'#1f2a36','center',800);g.globalAlpha=1}
// everything that differs from the built-in values, ready to paste to Claude so players get it too
function copyDefaults(){const t={},f={on:{},v:{}};TROWS.forEach(r=>{if(Math.abs(TUNE[r[0]]-r[5])>1e-6)t[r[0]]=TUNE[r[0]]});if(typeof FEEL!=='undefined'){for(const k in FDEF.on)if(FEEL.on[k]!==FDEF.on[k])f.on[k]=FEEL.on[k];for(const k in FDEF.v)if(Math.abs(FEEL.v[k]-FDEF.v[k])>1e-6)f.v[k]=FEEL.v[k]}
 const txt='Too Many Outlaws: make these the built-in defaults\n'+JSON.stringify({tuning:t,feel:f});const done=()=>toastT('Copied: paste it to Claude');
 try{navigator.clipboard.writeText(txt).then(done,()=>copyBox(txt))}catch(e){copyBox(txt)}}
function copyBox(txt){let d=document.getElementById('cpbox');if(d)d.remove();d=document.createElement('div');d.id='cpbox';d.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(20,26,34,.85);display:flex;align-items:center;justify-content:center';d.innerHTML='<div style="background:#fff8ec;border-radius:16px;padding:16px;width:min(560px,92vw);font:14px system-ui"><b>Copy this and paste it to Claude</b><textarea style="width:100%;height:160px;margin:10px 0"></textarea><button style="padding:8px 18px;border-radius:10px;border:2px solid #7a4b22;background:#f2c94c;font-weight:700">Close</button></div>';d.querySelector('textarea').value=txt;d.querySelector('button').onclick=()=>d.remove();document.body.appendChild(d);const ta=d.querySelector('textarea');ta.focus();ta.select()}
function drawTuneTag(g){if(!tuned())return;rr(g,438,516,84,20,10);g.fillStyle='rgba(224,138,43,0.9)';g.fill();sans(g,'TUNING',480,526,11,'#fff8ec','center',800)}
cv.addEventListener('mousemove',()=>{if(TDRAG.k){if((MODE==='debug'&&DBG.page==='tune')||(PAUSED&&PAUSEVIEW==='tune'))tuneSet(TDRAG.k,mx);else TDRAG.k=null}});
addEventListener('mouseup',()=>{TDRAG.k=null});
cv.addEventListener('touchmove',e=>{if(!TDRAG.k||typeof tPos!=='function')return;e.preventDefault();const[x]=tPos(e.changedTouches[0]);tuneSet(TDRAG.k,x)},{passive:false});
addEventListener('touchend',()=>{TDRAG.k=null});
if(window.__TESTMODE)window.__DGX={chicoStart,get MLIVE(){return MLIVE},openTrail,acctOpen,histFor,get TRAIL(){return TRAIL},renderBg,STAGES,fsDone(){FSDONE=true},openJournal,jGo,get JN(){return JN},makeJumper,jumperDodge,jumperFall,thiefHit,deckEdges,tune,tuned,tuneReset,get TUNE(){return TUNE},get DBG(){return DBG},get G(){return G},get MODE(){return MODE},set MODE(v){MODE=v},get SAVE(){return SAVE}};

// type a value straight in (used by the ± % rows): a small box over the game; Enter or Done applies, the number is clamped to the row's range
function tuneType(r){let d=document.getElementById('tbox');if(d)d.remove();d=document.createElement('div');d.id='tbox';d.style.cssText='position:fixed;inset:0;z-index:70;background:rgba(20,26,34,0.55);display:flex;align-items:center;justify-content:center';
 d.innerHTML=`<div style="background:#1f2a36;border:2px solid #9fd0e8;border-radius:14px;padding:16px 18px;color:#f6e7c8;font:600 14px system-ui;display:flex;flex-direction:column;gap:10px;min-width:260px"><div>${r[1].replace(/ \(.*\)/,'')}</div><div style="display:flex;align-items:center;gap:8px"><input id="tboxi" type="number" inputmode="decimal" step="1" style="flex:1;font:700 20px system-ui;padding:6px 8px;border-radius:8px;border:0" value="${TUNE[r[0]]}"><span style="font:700 18px system-ui">%</span></div><div style="font-size:12px;color:#9fd0e8">+75 = 75% faster · −50 = half speed · range ${r[2]} to ${r[3]}</div><div style="display:flex;gap:8px;justify-content:flex-end"><button id="tboxc" style="padding:6px 14px;border-radius:8px;border:0">Cancel</button><button id="tboxo" style="padding:6px 14px;border-radius:8px;border:0;background:#f2c94c;font-weight:800">Done</button></div></div>`;
 document.body.appendChild(d);const i=d.querySelector('#tboxi');setTimeout(()=>{i.focus();i.select()},30);
 const ok=()=>{const v=parseFloat(i.value);if(isFinite(v)){TUNE[r[0]]=+clamp(v,r[2],r[3]).toFixed(1);tuneSave()}d.remove()};d.querySelector('#tboxo').onclick=ok;d.querySelector('#tboxc').onclick=()=>d.remove();i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok();if(e.key==='Escape')d.remove()}}
if(window.__TESTMODE){window.__DGX.tuneType=tuneType;window.__DGX.TROWS=TROWS}


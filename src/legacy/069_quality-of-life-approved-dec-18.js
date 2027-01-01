/* ---------- Quality of life (approved Dec 18) ----------
   Settings › More settings: countdown after pause, screen shake, flashes, auto-reload, outlaw badges,
   battery saver, larger text, PC keys, save backup. Plus "Are you sure?" on restart and quit. */
const QS=()=>SAVE.settings;
/** Reads quality-of-life setting k (d = its default when never set). */
function qOn(k,d){const v=QS()[k];return v===undefined?d:v}
// 1 · countdown when you resume
const RCD={t:0,last:false};
// After unpausing: a 1.5-second "3, 2, 1" countdown (beeping each half second) while the game stays frozen, so you're not shot the instant you unpause.
PIPES.update.around('069_quality-of-life-approved-dec-18#145',6945,function(_u,rdt){const was=RCD.last;RCD.last=PAUSED;
 if(was&&!PAUSED&&MODE==='play'&&G&&!G.test&&qOn('rcd',true))RCD.t=1.5;
 if(RCD.t>0&&!PAUSED&&MODE==='play'&&G){const t0=RCD.t;RCD.t=Math.max(0,RCD.t-rdt);if(Math.ceil(t0/0.5)!==Math.ceil(RCD.t/0.5))try{tone(RCD.t>0?660:990,0.07,'triangle',0.08)}catch(e){}_u(0);return}
 if(RCD.t>0&&MODE!=='play')RCD.t=0;_u(rdt)});
// Draw the countdown; while it runs, clicks, taps and most keys are ignored.
PIPES.render.after('069_quality-of-life-approved-dec-18#146',6946,function(){if(RCD.t>0&&MODE==='play'&&!PAUSED){const g=ctx,n=Math.ceil(RCD.t/0.5),f=(RCD.t%0.5)/0.5;g.save();g.fillStyle='rgba(20,12,6,0.35)';g.fillRect(0,0,W,H);g.globalAlpha=Math.min(1,f*2.5);outlined(g,String(n),480,250,110+30*f,'#f2c94c');sans(g,'Get ready',480,330,16,'#fff8ec','center',800);g.restore()}});
PIPES.onLeft.around('069_quality-of-life-approved-dec-18#147',6947,function(_l){if(RCD.t>0&&MODE==='play'&&!PAUSED)return;return _l()});
PIPES.fireTouch.around('069_quality-of-life-approved-dec-18#148',6948,function(_f,...a){if(RCD.t>0&&MODE==='play'&&!PAUSED)return;return _f(...a)});
PIPES.onKey.around('069_quality-of-life-approved-dec-18#149',6949,function(_k,code){if(RCD.t>0&&MODE==='play'&&!PAUSED&&code!=='KeyP'&&code!=='Escape'&&code!=='KeyM')return;return _k(code)});
// 2 · "Are you sure?" for restart, give up and quit
let PCONF=null;
/** Wraps a pause-menu action in "Are you sure?": pressing it shows a confirm page (question, detail, Yes / No) instead of doing it at once. */
function pconf(q,sub,cb){return()=>{PCONF={q,sub,cb};PAUSEVIEW='confirm'}}
// Draws the confirm page.
PIPES.drawPauseMenu.around('069_quality-of-life-approved-dec-18#150',6950,function(_pm,g){if(PAUSEVIEW!=='confirm'||!PCONF)return _pm(g);g.fillStyle='rgba(30,18,10,0.6)';g.fillRect(0,0,W,H);rr(g,280,170,400,200,24);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,PCONF.q,480,214,26,'#4a2c14');sans(g,PCONF.sub,480,250,14,'#7a5a3a','center',700);
 button(g,300,296,170,50,'Yes',()=>{const c=PCONF.cb;PCONF=null;PAUSEVIEW='main';c()},{fill:'#e8a090',size:18});button(g,490,296,170,50,'No, go back',()=>{PCONF=null;PAUSEVIEW='main'},{fill:'#f2c94c',size:17})});
// 4 · rebindable keys (PC)
const KACT=[['pop','Pop out / duck','KeyW'],['depop','Dead-eye pop out / dodge','KeyS'],['left','Left gun (hold)','KeyA'],['right','Right gun (hold) / rifle scope','KeyD'],['reload','Reload','KeyR'],['deadeye','Dead-eye (hold)','Space'],['swap','Switch weapon','KeyQ'],['pause','Pause','KeyP'],['mute','Mute','KeyM']];
/**
 * KEY REMAPPING, in simple terms: the game was written for W, A, D... Rather than change every place that reads
 * those keys, the real key press is caught first and a pretend press of the original key is sent instead (KBSYN marks
 * the pretend ones so they aren't caught again). KWAIT = the action waiting for its new key in the Keys page.
 */
const KBSYN=new WeakSet();
let KWAIT=null;
/** The key for action a (yours if remapped, else the default); kName = a key's short name for display ("W", "Space"). */
function kOf(a){const m=QS().keys||{};return m[a]||KACT.find(r=>r[0]===a)[2]}
function kName(c){return c==='Space'?'Space':c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Arrow/,'↑→↓←'.includes(c)?'':'Arrow ')}
/** Catches each key press: while choosing a key it records it; otherwise it swaps a remapped key for the key the game expects, and blocks default keys now used for something else. */
function kRemap(e){if(KBSYN.has(e))return;const m=QS().keys||{};if(!Object.keys(m).length&&!KWAIT)return;
 if(KWAIT&&e.type==='keydown'){e.preventDefault();e.stopImmediatePropagation();if(e.code!=='Escape'){const keys=Object.assign({},m);for(const a in keys)if(keys[a]===e.code)delete keys[a];for(const[a,,d]of KACT)if(a!==KWAIT&&kOf(a)===e.code)keys[a]=d===e.code?'':d;keys[KWAIT]=e.code;QS().keys=keys;persist()}KWAIT=null;return}
 const phys=e.code;let def=null;for(const[a,,d]of KACT)if(kOf(a)===phys)def=d;
 const isDefault=KACT.some(r=>r[2]===phys);
 if(def&&def!==phys){e.preventDefault();e.stopImmediatePropagation();const ev=new KeyboardEvent(e.type,{code:def,key:def,repeat:e.repeat,bubbles:true,cancelable:true});KBSYN.add(ev);document.dispatchEvent(ev);return}
 if(!def&&isDefault){e.preventDefault();e.stopImmediatePropagation()}}
// Catch key presses before anything else sees them.
addEventListener('keydown',kRemap,true);
addEventListener('keyup',kRemap,true);
// 5 · outlaw badges: a shape per type, so you don't need colour to tell them apart
const BADGE={green:'circle',blue:'diamond',orange:'triangle',red:'star',yellow:'square',purple:'q'};
/** Draws an outlaw badge shape (circle, diamond, triangle, star, square, ?) — for players who find the colours hard to tell apart. */
function drawBadge(g,kind,x,y,r){g.save();g.lineWidth=2.5;g.strokeStyle='#1a120a';g.fillStyle='#fff8ec';g.beginPath();
 if(kind==='circle')g.arc(x,y,r,0,7);else if(kind==='diamond'){g.moveTo(x,y-r*1.2);g.lineTo(x+r,y);g.lineTo(x,y+r*1.2);g.lineTo(x-r,y);g.closePath()}
 else if(kind==='triangle'){g.moveTo(x,y-r*1.1);g.lineTo(x+r*1.1,y+r*0.9);g.lineTo(x-r*1.1,y+r*0.9);g.closePath()}else if(kind==='square')g.rect(x-r*0.85,y-r*0.85,r*1.7,r*1.7);
 else if(kind==='star'){for(let q=0;q<10;q++){const an=q*Math.PI/5-Math.PI/2,rr_=q%2?r*0.5:r*1.2;g.lineTo(x+Math.cos(an)*rr_,y+Math.sin(an)*rr_)}g.closePath()}else g.arc(x,y,r,0,7);
 g.fill();g.stroke();if(kind==='q'){g.font=`900 ${r*1.5}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#5b2c6f';g.fillText('?',x,y+0.5)}g.restore()}
// Show the badge above each active outlaw when switched on.
PIPES.drawEnemyRing.around('069_quality-of-life-approved-dec-18#151',6951,function(_dr,g,e){_dr(g,e);if(!qOn('badges',false)||e.state!=='active'&&!(e.state==='appear'&&e.rise>0.6))return;
 let y=eTop(e)-14-(e.hatOn?4.5*e.s:0);if(e.clip&&e.clip.y-14>=24)y=Math.min(y,e.clip.y-14);y=Math.max(24,y);const k=e.look?BADGE[e.look]:e.jumper?'square':BADGE[e.tier];if(k)drawBadge(g,k,e.x-26,y,6)});
/** The Journal's "Telling them apart" page: each colour with its badge. */
function jBadgeLegend(g,P){const x=P.x+24,w=P.w-48;let y=P.y+40;txt(g,'Telling them apart',x,y,24,'#4a2c14','left');y+=34;
 para(g,'Turn on Outlaw badges in Settings › More settings and each outlaw shows a shape next to his ring, so you don\'t need colours to tell them apart.',x,y,w,14,'#5a3a1c');y+=86;
 [['circle','Greenhorn','green'],['diamond','Bluecoat','blue'],['triangle','Bottle Slinger','orange'],['star','Redeye','red'],['square','Jumper','yellow'],['q','Wildcard','purple']].forEach(([k,n,t],i)=>{const yy=y+i*44;drawBadge(g,k,x+16,yy,9);g.imageSmoothingEnabled=false;g.drawImage(SP.enemy[t].stand,x+40,yy-20,24,36);sans(g,n,x+76,yy,15,'#4a2c14','left',800)})}
// 6 · comfort: screen shake and flashes
function shakeK(){return[1,0.35,0][qOn('shake',0)]}
/** How strong flashes are (1 or 0.35 with reduced flashes); comfortWrap runs a drawing with shake and flashes scaled down, then puts them back. */
function FLASHK(){return qOn('flash',0)===1?0.35:1}
function comfortWrap(f){return function(g){if(!G)return f(g);const s=G.shake,h=G.hurtT;G.shake=s*shakeK();G.hurtT=h*FLASHK();try{return f(g)}finally{G.shake=s;G.hurtT=h}}}
// screen shake and hit flashes scaled by the comfort settings, around the whole play and range drawing
function comfortStage(next,g){if(!G)return next(g);const s=G.shake,h=G.hurtT;G.shake=s*shakeK();G.hurtT=h*FLASHK();try{return next(g)}finally{G.shake=s;G.hurtT=h}}
// Apply the comfort settings to stage and range drawing.
PIPES.renderPlay.around('069_comfort',6950,comfortStage);
PIPES.drawRange.around('069_comfort',6950,comfortStage);
// 7 · auto-reload when a gun runs dry
PIPES.update.after('069_quality-of-life-approved-dec-18#152',6952,function(rdt){if(!qOn('autorl',false)||MODE!=='play'||PAUSED||!G||G.phase==='done'||G.chase||RCD.t>0)return;
 if(G.W&&typeof curW==='function'&&wLong&&wLong()){const k=curW();if(k==='shotgun'&&!G.W.sg.shells&&!G.W.sg.rel)wReload();else if(k==='rifle'&&!G.W.rf.n&&!G.W.rf.rel&&!(G.W.rf.bolt>0))wReload();return}
 const dry=[G.L,G.R].filter(gun=>gun&&!gun.mag.length&&!gun.reloading&&!gun.jam&&!(gun.empty>0.3));if(dry.length&&!(G.autoT>0)){G.autoT=0.25;startReload(dry)}if(G.autoT>0)G.autoT-=rdt});
// 9 · battery saver: 30 frames a second and a lighter screen
let BATT_F=0;
/** Battery saver: a smaller maximum scale, and the game draws every other frame (half the work). */
function battApply(){window.__kcap=qOn('batt',false)?1.25:(TOUCH?1.75:2.5);resize()}
// The frame scheduler is wrapped so battery saver can skip every other frame (not during the opening).
{const _raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(cb){if(!qOn('batt',false)||MODE==='intro')return _raf(cb);return _raf(t=>{BATT_F^=1;if(BATT_F)return _raf(t2=>cb(t2));cb(t)})}}
// Apply the battery setting once at start-up.
setTimeout(battApply,0);
// 10 · larger text for small screens
PIPES.sans.around('069_quality-of-life-approved-dec-18#153',6953,function(_s,g,s,x,y,size,col,align,weight){if(qOn('big',false)&&size<=16&&MODE!=='journal'&&!(typeof JN!=='undefined'&&JN&&MODE==='journal'))size=Math.round(size*1.18*10)/10;return _s(g,s,x,y,size,col,align,weight)});
// 8 · save backup: download the save as a file, or load one back in
function saveExport(){try{const data=JSON.stringify({game:'Too Many Outlaws',v:1,at:new Date().toISOString(),save:SAVE,stats:(()=>{try{return JSON.parse(localStorage.getItem(STATS_KEY)||'null')}catch(e){return null}})()});
 const d=new Date(),fn=`too-many-outlaws-save-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;
 const viaLink=()=>{const bl=new Blob([data],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);QMSG={t:'Save backed up to your downloads',at:performance.now()}};
 // inside Claude's page viewer a plain download link is blocked, so ask the viewer to save it instead
 if(window.claude&&typeof window.claude.use==='function'){window.claude.use('downloads').then(dl=>{if(!dl){QMSG={t:'Backups work in the installed game and on the game\'s website',at:performance.now()};return}return dl.save({filename:fn,data}).then(()=>{QMSG={t:'Save backed up',at:performance.now()}})}).catch(()=>{QMSG={t:'Backup cancelled',at:performance.now()}});return}
 viaLink()}catch(e){QMSG={t:'Couldn\'t back up: '+e.message,at:performance.now()}}}
/** Load a backup file; saveReplace swaps it in for your save (after you confirm) and restarts. QMSG / QIMP = the message shown and the backup waiting to be confirmed. */
function saveImport(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!o||o.game!=='Too Many Outlaws'||!o.save||typeof o.save!=='object')throw new Error('That file isn\'t a Too Many Outlaws save');
  QIMP=o;QMSG={t:'Loaded backup from '+(o.at||'').slice(0,10)+'. Tap Replace to use it.',at:performance.now()}}catch(e){QMSG={t:e.message,at:performance.now()}}};r.readAsText(f)};i.click()}
function saveReplace(){const o=QIMP;if(!o)return;try{localStorage.setItem(SK,JSON.stringify(o.save));if(o.stats)localStorage.setItem(STATS_KEY,JSON.stringify(o.stats));localStorage.removeItem('tmo_resume')}catch(e){}location.reload()}
let QMSG=null,QIMP=null;
// Settings › More settings (page 2) and Keys (page 3)
let SB=[];
/** Settings page helpers: a toggle, a labelled row (toggle or choices); SB = this page's buttons. sSet saves a setting. */
function sTog(g,x,y,on){rr(g,x,y,60,30,15);g.fillStyle=on?'#e08a2b':'#c9b89a';g.fill();g.beginPath();g.arc(on?x+45:x+15,y+15,12,0,7);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke()}
function sRow(g,x,y,lab,sub,ctl,cb){sans(g,lab,x,y,15,'#4a2c14','left',800);sans(g,sub,x,y+19,12,'#7a5a3a','left',700);if(ctl.t==='tog')sTog(g,x+300-60,y-14,ctl.on);
 else if(ctl.t==='pick'){const n=ctl.opts.length,bw=54;ctl.opts.forEach((o,k)=>{const bx=x+300-n*(bw+4)+4+k*(bw+4);rr(g,bx,y-14,bw,28,12);g.fillStyle=ctl.v===k?'#e08a2b':'#efe2c8';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();sans(g,o,bx+bw/2,y,11,ctl.v===k?'#fff8ec':'#4a2c14','center',800);SB.push({x:bx,y:y-14,w:bw,h:28,cb:()=>ctl.set(k)})});return}
 SB.push({x:x-10,y:y-18,w:320,h:46,cb})}
function sSet(k,v){QS()[k]=v;persist();SFX.click()}
/** The "More settings" page: countdown after pause, screen shake, flashes, auto-reload, outlaw badges, battery saver, larger text, PC keys, save backup. */
function drawMore(g){SB=[];g.fillStyle='rgba(20,10,4,0.62)';g.fillRect(0,0,W,H);rr(g,120,60,720,450,22);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();txt(g,'More settings',480,96,28,'#4a2c14');g.fillStyle='rgba(122,75,34,0.25)';g.fillRect(479,124,2,290);
 const L=150,R=510;
 sRow(g,L,148,'Countdown after pause','3, 2, 1 before the action starts again',{t:'tog',on:qOn('rcd',true)},()=>sSet('rcd',!qOn('rcd',true)));
 sRow(g,L,212,'Screen shake','When you\'re hit or things blow up',{t:'pick',opts:['Full','Low','Off'],v:qOn('shake',0),set:k=>sSet('shake',k)});
 sRow(g,L,276,'Flashes','Red hit flashes and bright effects',{t:'pick',opts:['Full','Reduced'],v:qOn('flash',0),set:k=>sSet('flash',k)});
 sRow(g,L,340,'Auto-reload when empty','A gun that runs dry reloads itself',{t:'tog',on:qOn('autorl',false)},()=>sSet('autorl',!qOn('autorl',false)));
 sRow(g,R,148,'Outlaw badges','A shape on each outlaw, for colour-blind play',{t:'tog',on:qOn('badges',false)},()=>sSet('badges',!qOn('badges',false)));
 sRow(g,R,212,'Battery saver','30 frames a second and a lighter screen',{t:'tog',on:qOn('batt',false)},()=>{sSet('batt',!qOn('batt',false));battApply()});
 sRow(g,R,276,'Larger text','Bigger hints, menus and buttons',{t:'tog',on:qOn('big',false)},()=>sSet('big',!qOn('big',false)));
 const bb=(x,y,w,lab,cb,fill)=>{button(g,x,y,w,40,lab,()=>{},{size:14,fill:fill||'#fff8ec'});SB.push({x,y,w,h:40,cb})};
 sRow(g,R,340,'Lighting effects','Shadows, warm light and heat haze',{t:'tog',on:qOn('light',true)},()=>{sSet('light',!qOn('light',true));if(G&&G.st&&G.st.type!=='chase'&&!G.range){try{G.bg=renderBg(G.st,true)}catch(e){}}});
 if(!TOUCH)bb(R+170,412,140,'Keys…',()=>{SETT.page=3;SFX.click()});
 sans(g,'Save backup',L,396,15,'#4a2c14','left',800);bb(L,412,150,'Back up save',saveExport);bb(L+160,412,150,'Load a backup',saveImport);
 if(QIMP)bb(R,412,150,'Replace my save',saveReplace,'#e8a090');
 if(QMSG&&performance.now()-QMSG.at<6000)sans(g,QMSG.t,480,462,13,'#9a1f18','center',700);
 button(g,380,470,200,34,'Back',()=>{},{fill:'#f2c94c',size:16});SB.push({x:380,y:470,w:200,h:34,cb:()=>{SETT.page=1;SFX.click()}})}
/** The PC keys page: each action and its key (click one, then press a new key; Escape cancels), and reset. */
function drawKeys(g){SB=[];g.fillStyle='rgba(20,10,4,0.62)';g.fillRect(0,0,W,H);rr(g,170,50,620,460,22);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();txt(g,'Keys',480,86,28,'#4a2c14');
 sans(g,'Click a key, then press the one you want. Esc cancels.',480,114,13,'#7a5a3a','center',700);
 KACT.filter(r=>r[0]!=='deadeye'||deadEyeOn()).forEach(([a,lab0],i)=>{const lab=a==='depop'&&!deadEyeOn()?'Dodge (on the horse)':lab0,dflt=KACT.find(r=>r[0]===a)[2];const y=144+i*34;sans(g,lab,210,y,15,'#4a2c14','left',800);const k=kOf(a),wait=KWAIT===a;rr(g,560,y-14,180,28,10);g.fillStyle=wait?'#f2c94c':k!==dflt?'#ffe1b8':'#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();sans(g,wait?'Press a key…':(k?kName(k):'(none)'),650,y,14,'#4a2c14','center',800);SB.push({x:560,y:y-14,w:180,h:28,cb:()=>{KWAIT=a;SFX.click()}})});
 const y=144+KACT.length*34+8;button(g,250,y,200,38,'Reset keys',()=>{},{size:14});SB.push({x:250,y,w:200,h:38,cb:()=>{QS().keys={};persist();SFX.click()}});button(g,510,y,200,38,'Back',()=>{},{fill:'#f2c94c',size:15});SB.push({x:510,y,w:200,h:38,cb:()=>{KWAIT=null;SETT.page=2;SFX.click()}});
 sans(g,'Esc always pauses. Hints on screen still show the standard keys.',480,y+56,12,'#7a5a3a','center',700)}
// Settings pages 2 (More) and 3 (Keys): drawing and clicks.
PIPES.drawSettings.around('069_quality-of-life-approved-dec-18#154',6954,function(_d,g){if(SETT&&SETT.page===2)return drawMore(g);if(SETT&&SETT.page===3)return drawKeys(g);_d(g);button(g,150,430,210,46,'More settings ▸',()=>{},{size:15})});
PIPES.settingsPress.around('069_quality-of-life-approved-dec-18#155',6955,function(_p,x,y){if(SETT&&(SETT.page===2||SETT.page===3)){for(const b of SB.slice().reverse())if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){b.cb();return true}return true}
 if(x>=150&&x<=360&&y>=430&&y<=476){SETT.page=2;SFX.click();return true}return _p(x,y)});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{openSet:()=>{openSettings()},closeSet:()=>{SETT=null},setPage:p=>{SETT.page=p},pconfOpen:()=>{PAUSEVIEW='main';pconf('Restart this stage?','Everything you\'ve done in it so far is lost.',()=>{})()},RCD,pconf,KACT,kOf,BADGE,saveExport,qOn,drawBadge,setQS:(k,v)=>{QS()[k]=v}});


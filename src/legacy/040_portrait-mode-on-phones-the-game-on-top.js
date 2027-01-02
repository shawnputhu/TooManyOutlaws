/* ---------- portrait mode on phones: the game on top, big controls below ---------- */
function isPortrait(){try{return TOUCH&&innerHeight>innerWidth*1.1}catch(e){return false}}
/** PAD = the big button pad below the game in portrait (null until first needed). */
let PAD=null;
/**
 * Builds the pad once, as normal web page buttons under the game (not drawn on the game canvas, so they can be big
 * and use the space below it): Pop out / Hide, Reload, Dead-eye, Dodge (chase only) and Pause, plus a message area
 * for when you're not playing. Each button acts on press (Speed up in the chase is held).
 */
function padBuild(){if(PAD)return PAD;const css=document.createElement('style');css.textContent=`#pad{position:fixed;left:0;right:0;bottom:0;display:none;flex-direction:column;gap:10px;padding:12px 12px calc(12px + env(safe-area-inset-bottom));box-sizing:border-box;background:#2b1d14;font-family:system-ui,-apple-system,sans-serif;touch-action:none;-webkit-user-select:none;user-select:none}
#pad .r{display:flex;gap:10px;flex:1;min-height:0;max-height:150px}#pad button{flex:1;border:3px solid #7a4b22;border-radius:18px;background:#fff8ec;color:#4a2c14;font:400 22px 'Rye',Georgia,serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:4px;touch-action:none}
#pad button small{font:700 13px system-ui,sans-serif;color:#7a5a3a}#pad button.act{background:#f2c94c;flex:1.4}#pad button.on{background:#7a4b22;color:#fff8ec}#pad button.on small{color:#f6e7c8}#pad button.de{background:#cfe0f4}#pad button.off{opacity:.45}
#pad .msg{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;color:#f6e7c8;font:400 20px 'Rye',Georgia,serif;padding:0 20px;line-height:1.4}`;document.head.appendChild(css);
 const d=document.createElement('div');d.id='pad';d.innerHTML=`<div class="r"><button data-id="act" class="act">Pop out<small></small></button><button data-id="rel">Reload<small>Both guns</small></button></div>
 <div class="r"><button data-id="de" class="de">Dead-eye<small></small></button><button data-id="dodge">Dodge<small>Swerve away</small></button><button data-id="pause">Pause<small>Menu</small></button></div><div class="msg">Turn your phone sideways for a bigger view.</div>`;document.body.appendChild(d);
 d.querySelectorAll('button').forEach(b=>{const id=b.dataset.id;b.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(!padPlay()||MODE==='countdown')return;if(id==='rel'&&gtBtnOn()){if(!PAUSED)gtHold(true);return}if(MODE==='hotel'){padHotel(id);padTick();return}if(id==='act'&&G.chase&&!chaseDust()){TB.speed=true;return}touchBtn(id)});
  const up=e=>{if(id==='act')TB.speed=false;if(id==='rel'&&gtBtnOn())gtHold(false)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('contextmenu',e=>e.preventDefault())});
 PAD={d,b:id=>d.querySelector(`[data-id=${id}]`),msg:d.querySelector('.msg'),rows:d.querySelectorAll('.r'),last:''};padOrder();return PAD}
/** Are the big upright buttons in use? During a stage (or its countdown), and during a Hotel run. */
function padPlay(){if(MODE==='hotel')return !!(HT&&!HT.intro&&!HT.over);return !!(G&&(MODE==='play'||MODE==='countdown')&&(!G.range||!!G.range.chico))}
/** Runs fn with the stage the buttons belong to: the Hotel's own (through its stand-in) or the campaign's. */
function padWith(fn){return MODE==='hotel'?withHost(fn):fn()}
/**
 * A pad button was pressed in the Hotel. The Hotel keeps its own cover, guns, Dead-eye and pause, so each button calls the
 * Hotel's version of what the same button does in the campaign. While it's paused only Pause answers (it resumes).
 */
function padHotel(id){if(id==='pause'){PAUSED=!PAUSED;PAUSEVIEW='main';SFX.click();return}if(PAUSED)return;
 if(id==='act')HT.coverTgt=HT.coverTgt>0.5?0:1;else if(id==='rel')htReload();else if(id==='de'&&deadEyeOn())htDeadEyeGo()}
/** What the Reload button says with a long gun in hand: [label, rounds left, style]. The bow and the daggers have their own words. */
function padLong(){const k=curW(),W=G.W,n={shotgun:[()=>W.sg.shells,2,()=>W.sg.rel],rifle:[()=>W.rf.n,5,()=>W.rf.rel]}[k];if(k==='bow')return['Reload','The bow reloads itself','off'];if(!n)return['Reload',WDEF[k].short,''];
 const c=n[0]();return n[2]()?['Reloading',WDEF[k].short,'off']:['Reload',WDEF[k].short+' · '+c+'/'+n[1],c?'':'on']}
/** Puts the action and reload buttons on the sides that suit left- or right-handed players. */
function padOrder(){if(!PAD)return;const L=!!(SAVE.settings&&SAVE.settings.lefty);PAD.b('act').style.order=L?2:1;PAD.b('rel').style.order=L?1:2}
/** In portrait the game moves to the top and the pad fills the space below; otherwise the pad is hidden. */
function padLayout(){const P=isPortrait();const wrap=document.getElementById('wrap');if(wrap)wrap.style.alignItems=P?'flex-start':'center';if(!P){if(PAD)PAD.d.style.display='none';return}
 const p=padBuild();p.d.style.display='flex';p.d.style.top=(cv.getBoundingClientRect().bottom)+'px'}
/** Every 0.12 s: updates the pad's button labels (bullets left, jammed, reloading, hide or pop out, dead-eye charges...) and shows the message area when not playing. */
function padTick(){if(!PAD||!isPortrait())return;const play=padPlay();const key=play?'p':'m';
 if(key!==PAD.last){PAD.last=key;PAD.rows.forEach(r=>r.style.display=play?'flex':'none');PAD.msg.style.display=play?'none':'flex'}
 if(play)padWith(padLabels)}
/** Writes what each button says and how it looks right now (G is the stage the buttons belong to). */
function padLabels(){const set=(id,a,b,cls)=>{const el=PAD.b(id);const h=a+'<small>'+b+'</small>';if(el._h!==h){el.innerHTML=h;el._h=h}el.className=cls||''};
 const gun=(q,s)=>q.jam?['Unjam',s+' gun jammed!','on']:q.reloading?['Reloading',s+' gun','off']:['Reload',`${s} gun · ${q.mag.length}/6`,q.mag.length===0?'on':''];
 if(typeof gtBtnOn==='function'&&gtBtnOn()){}   // with the Gatling this button is FIRE, drawn by 110_gatling_daggers.js
 else{const rb=PAD.b('rel');if(rb._gt){rb._gt=false;rb.style.border='';rb.style.background=''}if(G.W&&wLong())set('rel',...padLong());else{const jam=G.L.jam||G.R.jam,rel=G.L.reloading||G.R.reloading,emp=!G.L.mag.length&&!G.R.mag.length;set('rel',jam?'Unjam':rel?'Reloading':'Reload',jam?'A gun is jammed!':`Both guns · ${G.L.mag.length} | ${G.R.mag.length}`,jam||emp?'on':rel?'off':'')}}
 let lab,sub='';if(G.chase&&chaseDust()){lab=G.dustT>0?'Hidden':G.dustM<1?'Recharging':'Kick up dust';sub='Freezes their aim'}else if(G.chase){lab='Speed up';sub='Hold'}else{lab=G.coverTarget>0.5?'Pop out':'Hide';sub=G.coverTarget>0.5?'Shoot from cover':'Duck behind cover'}
 set('act',lab,sub,'act'+(G.chase&&G.dustT>0?' on':''));const hot=MODE==='hotel',de=hot?HT.deadeye:RUN.deadeye,run=hot?HT.deRun:G.deRun,n=Math.max(0,Math.ceil(de-1e-6));set('de','Dead-eye',run>0?'Tap to stop':`×${n} · slow motion`,'de'+(run>0?' on':n<=0&&de<0.02?' off':''));
 PAD.b('de').style.display=deadEyeOn()?'':'none';const dg=PAD.b('dodge');dg.style.visibility=G.chase?'visible':'hidden'}
// Re-arrange when the phone turns; set it up at start; keep the labels up to date.
addEventListener('resize',()=>setTimeout(padLayout,50));
setTimeout(padLayout,0);
setInterval(padTick,120);


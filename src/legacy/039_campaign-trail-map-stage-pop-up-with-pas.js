/* ---------- Campaign Trail map, stage pop-up with past attempts, and optional email sign-in (Supabase) ---------- */
// past attempts: kept for every player on this device; signed-in players also save them to the cloud
const SBCFG={url:'https://gshvurfxkxxhfzombpzf.supabase.co',key:'sb_publishable_voCDBWaOXEcSJuVAbs9lhA_A8eyoQUn'};
/** The two difficulty modes' names by short code: gs = Gunslinger, ca = Casual. */
const MODES={gs:'Gunslinger',ca:'Casual'};
// weapon pair carried on a run: 'six' or e.g. 'six+shotgun' (older runs, before weapons, count as six-shooters only)
const WSHORT={six:'Six',shotgun:'Shotgun',rifle:'Rifle',bow:'Bow'};
/** The weapons carried this run, as one name like 'six+shotgun' (six-shooters always first; the rest in alphabetical order) — so the same set always gets the same name. */
function wCombo(){return G&&G.W&&G.W.slots?G.W.slots.slice().sort((a,b)=>a==='six'?-1:b==='six'?1:a<b?-1:1).join('+'):'six'}
/** That name for display: "Six + Shotgun". */
function wComboName(k){return(k||'six').split('+').map(x=>WSHORT[x]||x).join(' + ')}
/** The current mode code (Daily, Jailbreak! and the range always count as Gunslinger). */
function curMode(){if(G&&(G.daily||G.rush||G.range))return'gs';return SAVE.mode==='gs'?'gs':'ca'}
/** The list of past attempts saved on this device (made empty if missing). */
function histList(){if(!Array.isArray(SAVE.hist))SAVE.hist=[];return SAVE.hist}
/**
 * Records an attempt at the end of a stage: a unique id, stage, date, mode, result (clear / lost to boss / lost),
 * score, time, health, accuracy and weapons. Not for the range, Daily, Jailbreak! or tuned settings. Keeps the latest
 * 400 on this device and sends it to the cloud when signed in.
 */
function histAdd(cleared,total){try{if(!G||G.range||G.daily||G.rush||tuned())return;
  const a={lid:Date.now().toString(36)+Math.random().toString(36).slice(2,6),s:G.i,d:Date.now(),m:curMode(),r:cleared?'clear':(G.phase==='boss'?'boss':'lost'),
   w:wCombo(),sc:Math.max(0,cleared&&total!=null?total:G.score),t:Math.round(G.t||0),hp:Math.max(0,G.hp),hpMax:12,acc:G.shots?Math.round(G.hits/G.shots*100):0};
  const h=histList();h.push(a);if(h.length>400)h.splice(0,h.length-400);persist();acctPush(a)}catch(e){}}
/** Past attempts at stage s (optionally only mode m / weapons w), this device's and the cloud's together with duplicates removed (same id), newest first. */
function histFor(s,m,w){const all=histList().concat(ACCT.cloud||[]),seen=new Set(),out=[];for(const a of all){if(a.s!==s||(m&&a.m!==m)||(w&&(a.w||'six')!==w)||seen.has(a.lid))continue;seen.add(a.lid);out.push(a)}return out.sort((x,y)=>y.d-x.d)}
/** Formats seconds as m:ss, and a date as "Dec 26" (with the year if asked). */
function fmtMS(t){t=Math.max(0,Math.round(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function fmtDay(d,yr){try{return new Date(d).toLocaleDateString(undefined,yr?{month:'short',day:'numeric',year:'numeric'}:{month:'short',day:'numeric'})}catch(e){return''}}

/* ---- the trail map ---- */
let TRAIL=null;
/** The stage the trail points at: the newest unlocked one (at most stage 9). TRAIL = the trail map screen while open. */
function trailNext(){return Math.min(8,Math.max(0,SAVE.unlocked-1))}
/** Opens the trail map (optionally with a stage's pop-up open) and fetches cloud attempts in the background. */
function openTrail(pop){TRAIL={t:0,pop:pop==null?null:pop,filter:'',wf:'',page:0};MODE='trail';acctPull()}
/** Draws the trail map: the territory map (shared with the pre-stage map), each stage clickable, a hint, Menu, and the pop-up if one is open. */
function drawTrail__core(g){TRAIL.t+=1/60;const cur=trailNext();drawMapBase(g,cur,TRAIL.t);
 MAPPTS.forEach((p,k)=>BTNS.push({x:p[0]-44,y:p[1]-44,w:88,h:92,cb:()=>{TRAIL.pop=k;TRAIL.page=0},quiet:true}));
 rr(g,24,486,320,34,17);g.fillStyle='rgba(255,248,236,0.92)';g.fill();sans(g,(typeof TOUCH!=='undefined'&&TOUCH?'Tap':'Click')+' a stage to start the level and see past results',184,503,12,'#5a3a1c','center',700);
 button(g,800,478,130,44,'Menu',()=>{MODE='menu';TRAIL=null},{size:18});
 if(TRAIL&&TRAIL.pop!=null)drawTrailPop(g,TRAIL.pop)}
/**
 * A stage's pop-up: its name and boss, Start (and Weapons), and its past attempts — a table (date, mode, result,
 * time, health, earned) with filters for mode and weapons, pages, and the bests (best clear, time, accuracy).
 * A full-screen invisible button underneath stops clicks reaching the map behind it.
 */
function drawTrailPop__core(g,k){BTNS.push({x:0,y:0,w:W,h:H,cb:()=>{},quiet:true});g.fillStyle='rgba(20,10,4,0.55)';g.fillRect(0,0,W,H);
 const X=150,Y=24,PW=660,PH=492,locked=k>=SAVE.unlocked,bd=BOSSDEF[k];rr(g,X,Y,PW,PH,18);g.fillStyle='#f6e7c8';g.fill();g.lineWidth=4;g.strokeStyle='#5a3518';g.stroke();
 txt(g,`${k+1} · ${STAGES[k].name}`,480,Y+40,32,'#3a2414');sans(g,bd?'Boss: '+bd.name:'',480,Y+70,14,'#7a5a3a','center',600);
 const close=()=>{TRAIL.pop=null};
 if(locked){sans(g,`Locked. Beat Stage ${k} to open this stage.`,480,Y+200,17,'#5a3a1c','center',700);button(g,405,Y+PH-62,150,44,'Close',close,{size:18});return}
 // mode filter
 const F=[['','All modes'],['gs','Gunslinger'],['ca','Casual']];F.forEach(([m,l],j)=>{const x=X+36+j*108,on=TRAIL.filter===m;rr(g,x,Y+86,102,28,14);g.fillStyle=on?'#7a4b22':'#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();sans(g,l,x+51,Y+100,12,on?'#fff8ec':'#4a2c14','center',700);BTNS.push({x,y:Y+86,w:102,h:28,cb:()=>{TRAIL.filter=m;TRAIL.page=0},quiet:true})});
 {const combos=['',...new Set(histFor(k,'').map(a=>a.w||'six'))];if(!combos.includes(TRAIL.wf))TRAIL.wf='';const x=X+PW-36-250,on=!!TRAIL.wf;rr(g,x,Y+86,250,28,14);g.fillStyle=on?'#7a4b22':'#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();
  sans(g,'Weapons: '+(TRAIL.wf?wComboName(TRAIL.wf):'All')+(combos.length>2?'  ▸':''),x+125,Y+100,12,on?'#fff8ec':'#4a2c14','center',700);if(combos.length>2)BTNS.push({x,y:Y+86,w:250,h:28,cb:()=>{TRAIL.wf=combos[(combos.indexOf(TRAIL.wf)+1)%combos.length];TRAIL.page=0},quiet:true})}
 const H0=histFor(k,TRAIL.filter,TRAIL.wf),clears=H0.filter(a=>a.r==='clear'),best=clears.reduce((b,a)=>!b||a.sc>b.sc?a:b,null),bestT=clears.reduce((b,a)=>!b||a.t<b.t?a:b,null),bestA=H0.reduce((b,a)=>!b||a.acc>b.acc?a:b,null);
 const legacy=!H0.length&&!TRAIL.filter&&!TRAIL.wf&&SAVE.best[k];
 sans(g,best?`Best clear: ${fmtDay(best.d,1)} · ${MODES[best.m]||''} · ${wComboName(best.w)}`:legacy?'Best run recorded before attempt history was added':'No attempts yet',480,Y+132,13,'#7a5a3a','center',700);
 const B=[['Best clear',best?money(best.sc):legacy?money(SAVE.high[k]):'—'],['Best time',bestT?fmtMS(bestT.t):'—'],['Best accuracy',bestA?bestA.acc+'%':legacy?SAVE.best[k].acc+'%':'—'],['Cleared',H0.length?`${clears.length} of ${H0.length} tries`:'—']];
 B.forEach(([a,b],i)=>{const x=X+40+i*148;rr(g,x,Y+146,136,62,10);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#c49a5e';g.stroke();sans(g,a,x+68,Y+163,11,'#7a5a3a','center',700);txt(g,b,x+68,Y+188,b.length>9?15:21,'#3a2414')});
 txt(g,'Past attempts',X+40,Y+232,19,'#3a2414','left');sans(g,ACCT.email?'Saved to your account ✓':'On this device only · sign in to keep them everywhere',X+PW-40,Y+232,11,ACCT.email?'#2e6b2e':'#7a5a3a','right',700);
 const Hd=['Date','Mode','Weapons','Result','Earned','Time','Hearts','Acc.'],CX=[X+40,X+108,X+188,X+300,X+400,X+480,X+535,X+596];Hd.forEach((h,i)=>sans(g,h,CX[i],Y+258,12,'#7a5a3a','left',700));g.fillStyle='#c49a5e';g.fillRect(X+40,Y+269,PW-80,2);
 const per=5,pages=Math.max(1,Math.ceil(H0.length/per));TRAIL.page=Math.min(TRAIL.page,pages-1);const rows=H0.slice(TRAIL.page*per,TRAIL.page*per+per);
 if(!rows.length)sans(g,'Play this stage and your attempts will show up here.',480,Y+310,14,'#7a5a3a','center',600);
 rows.forEach((a,j)=>{const y=Y+290+j*28;if(j%2===0){g.fillStyle='rgba(196,154,94,0.18)';g.fillRect(X+36,y-13,PW-72,26)}
  const res=a.r==='clear'?'Cleared':a.r==='boss'?'Lost to boss':'Lost';[fmtDay(a.d),MODES[a.m]||a.m,wComboName(a.w),res,money(a.sc),fmtMS(a.t),`${a.hp}/${a.hpMax||12}`,a.acc+'%'].forEach((c,i)=>sans(g,c,CX[i],y,i===2?11:12,i===3?(a.r==='clear'?'#2e6b2e':'#9a1f18'):'#3a2414','left',i===3?700:500))});
 if(pages>1){sans(g,`Page ${TRAIL.page+1} of ${pages} · ${H0.length} attempts`,480,Y+438,12,'#7a5a3a','center',700);
  if(TRAIL.page>0)button(g,X+40,Y+424,40,28,'◀',()=>TRAIL.page--,{size:14,r:10});if(TRAIL.page<pages-1)button(g,X+PW-80,Y+424,40,28,'▶',()=>TRAIL.page++,{size:14,r:10})}
 button(g,300,Y+PH-56,170,44,'Close',close,{size:18});button(g,490,Y+PH-56,170,44,'Start',()=>{TRAIL=null;openLoadout(()=>startStage(k,true,true))},{size:20,fill:'#f2c94c'})}

/* ---- home screen ---- */
function drawMenu__core(g){
 if(MENUBG)g.drawImage(MENUBG,0,0);g.fillStyle='rgba(43,29,20,0.45)';g.fillRect(0,0,W,H);
 outlined(g,'Too Many Outlaws',480,82,54,'#f6e7c8');txt(g,'A dual six-shooter showdown',480,122,18,'#f2c94c');
 if(DBG.unlocked)button(g,14,12,186,48,'Turn debug off',()=>{DBG.unlocked=false;DBG.inv=DBG.ammo=DBG.de=false;dbgSave()},{size:16,fill:'#e7c9a0',sub:'Debug is on · all unlocked'});
 drawAcctChip(g);
 const nx=trailNext(),allDone=SAVE.high.every(v=>v>0);
 button(g,330,146,300,70,'Campaign Trail',()=>{SFX.click();openTrail()},{size:24,fill:'#f2c94c',sub:allDone?'All 9 stages cleared · replay any stage':`Continue: ${nx+1} · ${STAGES[nx].name}`});
 button(g,110,232,178,56,'Daily Challenge',()=>{SFX.click();openDaily()},{size:16,fill:'#fff8ec',sub:dailyMenuSub()});
 button(g,298,232,178,56,'Shooting Range',()=>openLoadout(startRange),{size:16,fill:'#9fd0e8',sub:SAVE.rangeBest?`Best trial ${money(SAVE.rangeBest)}`:'Lessons & practice'});
 {const u=wUnlocked();button(g,486,232,178,56,'Gunsmith',u?openGunsmith:()=>{},{size:16,fill:u?'#c9a46a':'#fff8ec',sub:u?gunsmithSub():'Beat the Campaign Trail',disabled:!u})}
 button(g,674,232,178,56,'Journal',openJournal,{size:16,fill:'#d9a66b',sub:journalSub()});
 drawBank(g,14,DBG.unlocked?66:12);
 // more modes: Jailbreak appears once unlocked; the rest are coming soon
 const more=[];if(SAVE.won)more.push(['Jailbreak!',()=>openLoadout(startRush),'#e08a2b',SAVE.rushBest?`Record ${SAVE.rushBest.beaten}/9`:'Boss rush']);
 more.push(['High Noon',null,null,'Coming soon']);more.push(['Hotel Highscore',startHotel,'#e0a0b0','Preview · try it']);more.push(['Saloon Poker',null,null,'Coming soon']);more.push(['Treasure Hunt',startTreasure,'#e8c98a','Preview · try it']);
 const n=Math.min(5,more.length),bw=Math.min(170,(720-(n-1)*10)/n),x0=480-(n*bw+(n-1)*10)/2;
 more.slice(0,n).forEach(([l,cb,fill,sub],j)=>button(g,x0+j*(bw+10),304,bw,46,l,cb||(()=>{}),{size:15,fill:fill||'#fff8ec',sub,disabled:!cb}));
 const br=SAVE.bestRun;sans(g,br?`Best full run: ${money(br.total)} · ${br.acc}% accuracy · ${br.saved} civilians saved`:'Clear all 9 stages in one run to record a best run',480,372,13,'#f6e7c8');
 if(TOUCH){rr(g,90,392,780,78,16);g.fillStyle='rgba(255,248,236,0.94)';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();TOUCHROWS.slice(0,8).forEach((r,k)=>{const col=k<4?0:1,row=k%4;sans(g,r[0],110+col*390,408+row*17,12,'#4a2c14','left',700);sans(g,r[1],230+col*390,408+row*17,12,'#7a5a3a','left')});return}
 rr(g,90,392,780,78,16);g.fillStyle='rgba(255,248,236,0.94)';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();
 const C=[['Mouse','Aim'],['Hold A + click','Fire left gun'],['Hold D + click','Fire right gun'],['A + D + click','Both guns, 2x damage'],['A / D + right-click','Reload (Pilgrim: R too)'],...(deadEyeOn()?[['S / W','Duck / pop out'],['Hold Space','Dead-eye slow-mo']]:[['W','Pop out / duck'],['Q','Swap weapons']]),['P · M','Pause · Mute']];
 C.forEach((r,k)=>{const col=k<4?0:1,row=k%4;sans(g,r[0],110+col*390,408+row*17,12,'#4a2c14','left',700);sans(g,r[1],250+col*390,408+row*17,12,'#7a5a3a','left')})}

/* ---- account: optional email sign-in with a one-tap login link (no password) ---- */
const ACCT={email:null,cloud:[],busy:false};
/** Where the sign-in session and attempts waiting to upload are kept on the device. */
const ACCT_KEY='tmo_session',ACCT_Q='tmo_pending';
/** Reads / saves the sign-in session (null = signed out). */
function acctSess(){try{return JSON.parse(localStorage.getItem(ACCT_KEY)||'null')}catch(e){return null}}
function acctSet(s){try{s?localStorage.setItem(ACCT_KEY,JSON.stringify(s)):localStorage.removeItem(ACCT_KEY)}catch(e){}ACCT.email=s&&s.email||null}
/** The headers each request to the cloud needs (the public app key, plus your sign-in token if given). */
function acctHdr(tok){const h={apikey:SBCFG.key,'Content-Type':'application/json'};if(tok)h.Authorization='Bearer '+tok;return h}
/** Your sign-in token, refreshed first if it runs out within a minute; null if signed out or it can't be refreshed. */
async function acctToken(){let s=acctSess();if(!s)return null;if(s.expires_at&&Date.now()/1000>s.expires_at-60){try{const r=await fetch(SBCFG.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:acctHdr(),body:JSON.stringify({refresh_token:s.refresh_token})});if(!r.ok){if(r.status===400||r.status===401)acctSet(null);return null}const j=await r.json();s={access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Math.floor(Date.now()/1000)+(j.expires_in||3600),email:(j.user&&j.user.email)||s.email};acctSet(s)}catch(e){return null}}return s.access_token}
/** Converts one attempt into a row for the cloud's "runs" table. */
function acctRow(a){return{stage:String(a.s+1),mode:MODES[a.m]||a.m,result:a.r,score:a.sc,time_ms:a.t*1000,data:{lid:a.lid,d:a.d,hp:a.hp,hpMax:a.hpMax,acc:a.acc,s:a.s,m:a.m}}}
/** Uploads attempts (this one plus any waiting). If offline or the token isn't available, they wait on the device (the latest 200) and go next time. */
async function acctPush(a){if(!acctSess())return;const q=(()=>{try{return JSON.parse(localStorage.getItem(ACCT_Q)||'[]')}catch(e){return[]}})();if(a)q.push(a);
 const tok=await acctToken();if(!tok){try{localStorage.setItem(ACCT_Q,JSON.stringify(q.slice(-200)))}catch(e){}return}
 try{const r=await fetch(SBCFG.url+'/rest/v1/runs',{method:'POST',headers:Object.assign(acctHdr(tok),{Prefer:'return=minimal'}),body:JSON.stringify(q.map(acctRow))});localStorage.setItem(ACCT_Q,r.ok?'[]':JSON.stringify(q.slice(-200)))}catch(e){try{localStorage.setItem(ACCT_Q,JSON.stringify(q.slice(-200)))}catch(_){}}}
/** Downloads your last 1000 attempts from the cloud into ACCT.cloud (so other devices' attempts show too). */
async function acctPull(){const tok=await acctToken();if(!tok)return;try{const r=await fetch(SBCFG.url+'/rest/v1/runs?select=result,score,time_ms,data,created_at&order=created_at.desc&limit=1000',{headers:acctHdr(tok)});if(!r.ok)return;const rows=await r.json();
 ACCT.cloud=rows.filter(x=>x.data&&x.data.s!=null).map(x=>({lid:x.data.lid||x.created_at,s:x.data.s,d:x.data.d||Date.parse(x.created_at),m:x.data.m||'gs',r:x.result,sc:x.score,t:Math.round((x.time_ms||0)/1000),hp:x.data.hp,hpMax:x.data.hpMax||12,acc:x.data.acc||0}))}catch(e){}}
// coming back from the login link: the tokens arrive in the address after #
function acctBoot(){const s=acctSess();ACCT.email=s&&s.email||null;const h=location.hash||'';
 if(h.includes('access_token=')){const p=new URLSearchParams(h.slice(1));const s2={access_token:p.get('access_token'),refresh_token:p.get('refresh_token'),expires_at:Math.floor(Date.now()/1000)+(+p.get('expires_in')||3600),email:null};acctSet(s2);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  fetch(SBCFG.url+'/auth/v1/user',{headers:acctHdr(s2.access_token)}).then(r=>r.ok?r.json():null).then(u=>{if(u&&u.email){s2.email=u.email;acctSet(s2);const mu=u.user_metadata&&u.user_metadata.username;if(acctUser()&&mu!==acctUser())acctSetUsername(acctUser());else if(!acctUser()&&mu){SAVE.username=mu;persist()}acctToast('Signed in as '+(acctUser()||u.email)+' · your stats will be saved')}acctPush(null);acctPull()}).catch(()=>{})}
 else if(h.includes('error_description=')){const p=new URLSearchParams(h.slice(1));try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}setTimeout(()=>acctToast('Login link problem: '+(p.get('error_description')||'please try again').replace(/\+/g,' ')),600)}
 else if(s){acctPush(null);acctPull()}}
// players sign in with their email but are shown by a username (doesn't have to be unique; changeable later in Character Personalization)
function acctUser(){return(SAVE.username||'').trim()}
/** The name shown: your username, or the start of your email (shortened to 14 letters). */
function acctName(){const n=acctUser()||(ACCT.email||'').split('@')[0];return n.length>14?n.slice(0,13)+'…':n}
/** Sets your username (20 letters at most) and saves it to your cloud profile when signed in. */
async function acctSetUsername(name){SAVE.username=(name||'').trim().slice(0,20);persist();const tok=await acctToken();if(!tok)return;try{await fetch(SBCFG.url+'/auth/v1/user',{method:'PUT',headers:acctHdr(tok),body:JSON.stringify({data:{username:SAVE.username}})})}catch(e){}}
/** The account chip on the home screen (signed in as..., or sign in). */
function drawAcctChip(g){const x=650,y=12,w=246,h=40,hov=!TOUCH&&mx>=x&&mx<=x+w&&my>=y&&my<=y+h;rr(g,x,y,w,h,20);g.fillStyle=hov?'#ffe9c2':'#fff8ec';g.fill();g.lineWidth=2.5;g.strokeStyle='#7a4b22';g.stroke();
 if(ACCT.email)sans(g,`🤠  ${acctName()} · Stats saved ✓`,x+w/2,y+h/2+1,14,'#2e6b2e','center',700);else sans(g,'👤  Sign in to save stats',x+w/2,y+h/2+1,14,'#3a2414','center',700);
 BTNS.push({x,y,w,h,cb:()=>acctOpen(ACCT.email?'me':'in')})}
/** Is the sign-in window open? acctCss adds its styles to the page once (it's a normal web page form on top of the game, so phones show their own keyboard). */
let ACCT_OPEN=false;
function acctCss(){if(document.getElementById('acctCss'))return;const s=document.createElement('style');s.id='acctCss';s.textContent=`#acct{position:fixed;inset:0;background:rgba(20,10,4,.6);display:flex;align-items:center;justify-content:center;z-index:50;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
#acct .p{max-height:94vh;overflow:auto;background:#f6e7c8;border:4px solid #5a3518;border-radius:18px;padding:22px 26px;width:min(520px,92vw);box-sizing:border-box;color:#3a2414;text-align:center}
#acct h2{font-family:'Rye',Georgia,serif;font-weight:400;font-size:30px;margin:0 0 8px}#acct p{margin:6px 0 14px;color:#5a3a1c;font-size:15px;line-height:1.35}
#acct label{display:block;text-align:left;font-size:14px;margin:6px 0 4px}#acct input[type=email]{width:100%;box-sizing:border-box;font-size:18px;padding:12px;border:2px solid #7a5a3a;border-radius:10px;background:#fff}
#acct .ck{display:flex;gap:10px;align-items:center;text-align:left;font-size:14px;margin:12px 0}#acct .ck input{width:22px;height:22px}
#acct button{display:block;width:100%;font-family:'Rye',Georgia,serif;font-size:20px;padding:12px;margin:8px 0;border:3px solid #5a3518;border-radius:14px;background:#e8d6b4;color:#3a2414;cursor:pointer}#acct button.y{background:#f2c94c}
#acct .row{display:flex;gap:12px}#acct .row button{flex:1}#acct .sm{font-size:12px;color:#7a5a3a;margin-top:8px}#acct .sm a{color:#7a4b22}#acct .err{color:#9a1f18;font-size:14px;min-height:18px}
@media (max-height:460px){#acct .p{padding:10px 18px}#acct #acU{padding:8px!important;font-size:16px!important}#acct h2{font-size:22px;margin:0 0 4px}#acct p{font-size:13px;margin:2px 0 8px}#acct input[type=email]{padding:8px;font-size:16px}#acct .ck{margin:6px 0}#acct button{padding:7px;font-size:17px;margin:5px 0}}`;document.head.appendChild(s)}
/** Closes / opens the sign-in window: enter your email and pick a username, then get a login link by email (no password); signed in, see your account and sign out. */
function acctClose(){const d=document.getElementById('acct');if(d)d.remove();ACCT_OPEN=false}
function acctOpen(view,email){acctCss();acctClose();ACCT_OPEN=true;const d=document.createElement('div');d.id='acct';const pv='privacy.html';
 if(view==='in')d.innerHTML=`<div class="p"><h2>Save your stats</h2><p>Sign in with your email to keep your best scores, past attempts and journal on every device. No password needed.</p>
  <label for="acU">Username <span style="color:#7a5a3a">(shown in the game; you can change it later)</span></label><input id="acU" type="text" maxlength="20" autocomplete="nickname" placeholder="e.g. Quickdraw Sam" value="${(SAVE.username||'').replace(/"/g,'&quot;')}" style="width:100%;box-sizing:border-box;font-size:18px;padding:12px;border:2px solid #7a5a3a;border-radius:10px;background:#fff;margin-bottom:6px"><label for="acE">Email</label><input id="acE" type="email" autocomplete="email" placeholder="you@example.com" value="${email||''}"><label class="ck"><input id="acN" type="checkbox"> Email me news about Too Many Outlaws (optional)</label>
  <div class="err" id="acErr"></div><button class="y" id="acGo">Email me a login link</button><button id="acX">Keep playing as a guest</button><div class="sm">We only use your email to sign you in${''} and, if you tick the box, to send you news. <a href="${pv}" target="_blank" rel="noopener">Privacy policy</a></div></div>`;
 else if(view==='sent')d.innerHTML=`<div class="p"><div style="font-size:52px;color:#c0392b">✉</div><h2>Check your email</h2><p>We sent a login link to <b>${email}</b>.<br>Tap it on this device and you're in.</p><div class="err" id="acErr"></div><div class="row"><button id="acR">Resend</button><button class="y" id="acX">Back to game</button></div><div class="sm"><a href="#" id="acBack">Wrong address? Go back and change it.</a></div></div>`;
 else d.innerHTML=`<div class="p"><h2>Your account</h2><p>Signed in as <b>${acctUser()||ACCT.email}</b>${acctUser()?' ('+ACCT.email+')':''}.<br>Your stage attempts are saved to your account.</p><button class="y" id="acX">Back to game</button><button id="acOut">Sign out</button><div class="sm"><a href="${pv}" target="_blank" rel="noopener">Privacy policy</a></div></div>`;
 document.body.appendChild(d);const $=id=>document.getElementById(id);d.addEventListener('pointerdown',e=>{if(e.target===d)acctClose()});
 if($('acX'))$('acX').onclick=acctClose;if($('acOut'))$('acOut').onclick=()=>{acctSet(null);ACCT.cloud=[];acctClose()};if($('acBack'))$('acBack').onclick=e=>{e.preventDefault();acctOpen('in',email)};
 const send=async(em,news,un)=>{if(un!=null&&!un){$('acErr').textContent='Please pick a username.';return}if(un)SAVE.username=un.slice(0,20),persist();const err=$('acErr');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){err.textContent='Please enter a valid email address.';return}err.textContent='Sending…';
  try{const r=await fetch(SBCFG.url+'/auth/v1/otp?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',headers:acctHdr(),body:JSON.stringify({email:em,create_user:true,data:{news:!!news,news_at:news?new Date().toISOString():null,username:acctUser()}})});
   if(r.ok){acctOpen('sent',em);return}const j=await r.json().catch(()=>({}));err.textContent=r.status===429?'Too many emails just now. Please wait a minute and try again.':(j.msg||j.error_description||'Could not send the link. Please try again.')}
  catch(e){err.textContent='No connection. Check your internet and try again.'}};
 if($('acGo')){const go=()=>send($('acE').value.trim(),$('acN').checked,$('acU').value.trim());$('acGo').onclick=go;$('acE').addEventListener('keydown',e=>{if(e.key==='Enter')go()});setTimeout(()=>$('acE').focus(),50)}
 if($('acR'))$('acR').onclick=()=>send(email,false)}
/** A short message at the top of the screen that disappears by itself. */
function acctToast(m){const t=document.createElement('div');t.textContent=m;t.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#fff8ec;border:3px solid #5a3518;border-radius:14px;padding:10px 16px;font:600 15px system-ui,sans-serif;color:#2e6b2e;z-index:60';document.body.appendChild(t);setTimeout(()=>t.remove(),5000)}
// Check the sign-in as soon as the game loads.
acctBoot();


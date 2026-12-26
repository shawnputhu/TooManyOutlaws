/* ---------- difficulty: Casual Pilgrim (default) or Expert Gunslinger, chosen on the Campaign Trail map ---------- */
/** The two difficulties' names (codes: gs = Expert Gunslinger, ca = Casual Pilgrim). isCasual: is Casual on. */
const DIFF={gs:{name:'Expert Gunslinger',short:'Gunslinger'},ca:{name:'Casual Pilgrim',short:'Pilgrim'}};
function isCasual(){return curMode()==='ca'}
// Casual: longer aim rings
PIPES.tune.around('050_difficulty-casual-pilgrim-default-or-exp#45',5045,function(_t,k){const v=_t(k);if(k==='ring'&&G&&!G.range&&isCasual())return v*_t('caRing');return v});
// Casual: lose during the boss and you retry just the boss
PIPES.failStage.around('050_difficulty-casual-pilgrim-default-or-exp#46',5046,function(_f,reason){const boss=G&&G.phase==='boss';_f(reason);if(MODE==='fail'&&FAIL&&isCasual())FAIL.bossRetry=boss});
// Casual: smaller payout to the bank (stage bests, best run and the ending are Gunslinger only)
PIPES.completeStage.around('050_difficulty-casual-pilgrim-default-or-exp#47',5047,function(_cs){const casual=isCasual(),b0=bank();_cs.apply(this,arguments);if(casual&&RESULT&&RESULT.banked){const pay=Math.round(RESULT.banked*tune('caPay')/100);SAVE.bank=b0+pay;RESULT.banked=pay;RESULT.casual=true;persist()}});
// map: mode switch with a ? that explains the difference
let DHELP=false;
/** The difficulty switch on the trail map (Pilgrim / Gunslinger, with a ? for help). DHELP = the help panel is open. */
function drawDiffSwitch(g){const x=360,y=472;rr(g,x,y,372,52,26);g.fillStyle='rgba(255,248,236,0.94)';g.fill();g.lineWidth=3;g.strokeStyle='#5a3518';g.stroke();
 [['ca',x+6],['gs',x+178]].forEach(([m,bx])=>{const on=(SAVE.mode==='gs'?'gs':'ca')===m;rr(g,bx,y+6,164,40,20);g.fillStyle=on?(m==='gs'?'#9a1f18':'#3f7a3a'):'#efdcb8';g.fill();txt(g,DIFF[m].name,bx+82,y+26,15,on?'#fff8ec':'#5a3a1c');
  BTNS.push({x:bx,y:y+6,w:164,h:40,cb:()=>{SAVE.mode=m;persist();SFX.click()}})});
 const qx=x+372+24,qy=y+26;g.beginPath();g.arc(qx,qy,20,0,7);g.fillStyle=DHELP?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#5a3518';g.stroke();txt(g,'?',qx,qy+1,24,'#5a3518');BTNS.push({x:qx-22,y:qy-22,w:44,h:44,cb:()=>{DHELP=!DHELP;SFX.click()}})}
/** The help panel comparing the two difficulties (tap anywhere to close). */
function drawDiffHelp(g){BTNS.push({x:0,y:0,w:W,h:H,cb:()=>{DHELP=false},quiet:true});g.fillStyle='rgba(20,10,4,0.6)';g.fillRect(0,0,W,H);rr(g,130,60,700,420,20);g.fillStyle='#f6e7c8';g.fill();g.lineWidth=4;g.strokeStyle='#5a3518';g.stroke();
 txt(g,'Choose how you ride',480,100,30,'#3a2414');
 const col=(x,m,c,lines)=>{rr(g,x,128,320,292,16);g.fillStyle='#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle=c;g.stroke();txt(g,DIFF[m].name,x+160,156,21,c);let yy=188;for(const l of lines){for(const ln of wrapLines(l,40)){sans(g,ln,x+18,yy,13,'#4a2c14','left',600);yy+=18}yy+=8}};
 col(490,'gs','#9a1f18',['The full challenge: normal aim rings.','Lose and you start the stage over.','Stage bests, the best full run and the ending only count here.','Full bounty goes to your bank.','Six-shooters reload only by holding A or D and right-clicking. R won\'t reload them (it still reloads the shotgun and rifle).']);
 col(150,'ca','#3f7a3a',['A gentler ride: outlaws take '+Math.round((tune('caRing')-1)*100)+'% longer to aim.','The timer stays the same.','Lose to the boss and you retry just the boss. Lose before that and you retry the stage.','You keep '+tune('caPay')+'% of the bounty. No stage bests or best run.','R reloads both six-shooters at once. A or D + right-click works too.']);
 button(g,405,430,150,40,'Got it',()=>{DHELP=false},{size:17,fill:'#f2c94c'})}
// Show the switch on the trail map (when no stage pop-up is open).
PIPES.drawTrail.around('050_difficulty-casual-pilgrim-default-or-exp#48',5048,function(_dt,g){_dt(g);if(TRAIL&&TRAIL.pop==null){drawDiffSwitch(g);if(DHELP)drawDiffHelp(g)}});
// the stage pop-up says which mode you'll ride in
PIPES.drawTrailPop.around('050_difficulty-casual-pilgrim-default-or-exp#49',5049,function(_dp,g,k){_dp(g,k);if(k<SAVE.unlocked){const m=SAVE.mode==='gs'?'gs':'ca';rr(g,166,40,150,26,13);g.fillStyle=m==='gs'?'#9a1f18':'#3f7a3a';g.fill();sans(g,DIFF[m].name,241,53,11,'#fff8ec','center',800)}});
// shooting range: carry your chosen weapons
PIPES.startRange.around('050_difficulty-casual-pilgrim-default-or-exp#50',5050,function(_sr){_sr.apply(this,arguments);if(G&&wUnlocked())G.W=makeW(wLoadout())});
// results show the mode
// (the Casual Pilgrim badge is drawn with the bank badge, inside the results card: see 22_shop.js)
if(window.__TESTMODE){Object.assign(window.__DGX,{isCasual,startRange,drawDiffHelp});Object.defineProperty(window.__DGX,'DHELP',{set:v=>{DHELP=v}})}
// The swap button at the range too.
PIPES.drawRangeHUD.around('050_difficulty-casual-pilgrim-default-or-exp#51',5051,function(_rh,g){_rh(g);if(G&&G.W)drawSlots(g)});

// R key: always reloads the shotgun / rifle. Six-shooters: Casual Pilgrim (and the range) yes, Expert Gunslinger no — A/D + right-click only
PIPES.onKey.around('050_difficulty-casual-pilgrim-default-or-exp#52',5052,function(_ok,code){if(code==='KeyR'&&MODE==='play'&&G&&!PAUSED&&G.phase!=='done'&&!G.chase){if(G.W&&wLong()){wReload();return}
  if(curMode()==='gs'&&!G.range){hint('Expert Gunslinger: hold A or D and right-click to reload. R won\'t reload six-shooters.');return}reloadBoth();return}return _ok(code)});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{onKey});
// shooting range: a Weapons button under Lessons / Exit lets you change your weapon pair
function rangeWOk(){return G&&G.range&&!G.daily&&!G.range.chico&&wUnlocked()&&WLONG.filter(wOwned).length>0}
/** Can you switch weapons at the range (practice only)? The range's Weapons button and its click follow. */
function rangeWOn(){return rangeWOk()&&G.range.mode==='practice'&&!G.range.over}
PIPES.drawRangeHUD.around('050_difficulty-casual-pilgrim-default-or-exp#53',5053,function(_rh,g){_rh(g);if(rangeWOk()&&!G.range.over){const on=rangeWOn(),x=RBTN.wpn,y=RBTN.y,hov=on&&!TOUCH&&mx>=x&&mx<=x+RBTN.w&&my>=y&&my<=y+RBTN.h;g.save();if(!on)g.globalAlpha=0.45;rr(g,x,y,RBTN.w,RBTN.h,16);g.fillStyle=hov?'#f2c94c':on?'#fff8ec':'#d8ccb4';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();txt(g,'Weapons',x+RBTN.w/2,y+RBTN.h/2,15,'#4a2c14');g.restore()}});
PIPES.rangeClick.around('050_difficulty-casual-pilgrim-default-or-exp#54',5054,function(_rc,x,y){if(rangeWOk()&&!G.range.over&&!rangeWOn()&&x>=RBTN.wpn&&x<=RBTN.wpn+RBTN.w&&y>=RBTN.y&&y<=RBTN.y+RBTN.h){hint('Weapons can only be changed in practice');return true}if(rangeWOn()&&x>=RBTN.wpn&&x<=RBTN.wpn+RBTN.w&&y>=RBTN.y&&y<=RBTN.y+RBTN.h){SFX.click();openLoadout(startRange);return true}return _rc(x,y)});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{rangeClick});


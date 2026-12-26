/* ---------- input actions ---------- */
/**
 * A key press (after the player's key remapping). Whichever screen is active gets it: Settings (Esc / Enter close it),
 * the Journal, M mutes, Enter/Space moves on from the Wanted poster, the claimed poster and the title card.
 * During play: P / Esc pause; on the train chase S dodges and W kicks up dust; otherwise S ducks into cover (not when a
 * boss has forced you out) and W pops out.
 */
function onKey__core(code){if(typeof ACCT_OPEN!=='undefined'&&ACCT_OPEN)return;
 if(SPLASH){splashGo();return}
 if(SETT){if(code==='Escape'||code==='Enter')closeSettings();return}
 if(CTRL||TCONF)return;
 if(MODE==='journal'){journalKey(code);return}
 if(code==='KeyM'){muted=!muted;return}
 if(MODE==='poster'&&(code==='Enter'||code==='Space')){beginBoss();return}
 if(MODE==='claimed'&&POSTER&&POSTER.t>1.4&&(code==='Enter'||code==='Space')){completeStage();return}
 if(MODE==='title'&&(code==='Enter'||code==='Space')){startCountdown();return}
 if(MODE!=='play')return;
 if(code==='KeyP'||code==='Escape'){PAUSED=!PAUSED;PAUSEVIEW='main';return}
 if(PAUSED)return;
 if(G.chase){if(code==='KeyS')chaseDodge();else if(code==='KeyW')kickDust();return}
 if(code==='KeyS'){if(G.forceOut)hint('No hiding. Face him!');else G.coverTarget=1}
 if(code==='KeyW')G.coverTarget=0}
/** True on the train chase (where you hide in dust instead of behind cover). */
function chaseDust(){return !!(G&&G.chase)}
/** Kicks up dust on the train chase (W): hides you for 3 s, once the dust meter is full. */
function kickDust(){if(!chaseDust()||G.phase==='done'||G.dustT>0)return;if(G.dustM<1){pop('Dust not ready',480,300,'#fff8ec',18);return}G.dustDur=G.dustT=3;stat('dustKicks');G.dust0=G.t;G.dustM=0;G.skid=0.5;noise(0.6,700,0.22);neigh()}
/** True while you're hidden in dust. */
function dustHold(){return G.dustT>0}
/** Dodges on the train chase (S): a short sidestep that makes shots miss, with a cooldown. */
function chaseDodge(){if(!G||!G.chase||G.phase==='done'||G.dodgeCD>0)return;G.dodge=0.55*tune('dodge');stat('dodges');G.dodgeCD=1.1;G.dodgeDir=pick([-1,1]);neigh()}
/** The guns whose keys are held: A = left gun, D = right gun (both = both). */
function heldGuns(){const a=[];if(keys.KeyA)a.push(G.L);if(keys.KeyD)a.push(G.R);return a}
/**
 * A left click during play: menus and other screens pass it to their buttons; paused, it clicks the pause menu (or
 * closes it). Otherwise: a jammed cylinder clicked is cleared; the pause button pauses; the range's buttons; then
 * firing the guns whose keys are held (with a hint if none are).
 */
function onLeft__core(){
 if(MODE!=='play'){clickUI();return}
 if(DBG.from&&!PAUSED&&inDebugBack(mx,my)){debugBack();return}
 if(PAUSED){if(clickUI())return;PAUSED=false;return}
 if(G&&!TOUCH){const cj=[[G.L,58],[G.R,902]].find(([q,x])=>q.jam&&Math.hypot(mx-x,my-482)<46);if(cj){unjam(cj[0]);return}}
 if(!TOUCH&&Math.hypot(mx-pausePos().x,my-pausePos().y)<24){PAUSED=true;PAUSEVIEW='main';return}
 if(G.range&&rangeClick(mx,my))return;
 if(G.phase==='done')return;
 const guns=heldGuns();
 if(!guns.length){hint('Hold A (left gun) or D (right gun) while you click to fire');SFX.empty();return}
 fireGuns(guns)}
/**
 * Fires the chosen guns at the aim: only out of cover. Pulls a round from each (shooter/weapons/SixShooters.js); out of
 * rounds gives a hint. A shot: the sound, a stat, a puff of smoke, then works out the hit. A hit builds the combo
 * (unless it hit a hostage); a miss breaks it (and with the "tick" modifier, costs a second).
 */
function fireGuns__core(guns){
 if(!canShoot()){hint('Press W to pop out of cover and shoot');return}
 let dmg=0,n=0;
 if(dbgOn('ammo'))for(const q of guns){q.jam=false;if(!q.mag.length)q.mag.push('silver')}
 {const r=SIX.pull(SIX_CTX,guns);dmg+=r.dmg;n+=r.n}
 if(!n){if(!guns.every(g=>g.jam)&&!guns.some(g=>g.reloading))hint(curMode()==='ca'||G.range?'Out of bullets! Press R, or hold A or D and right-click':'Out of bullets! Hold A or D and right-click to reload');return}
 if(dbgOn('ammo'))for(const q of guns){q.jam=false;q.clearing=false;while(q.mag.length<6)q.mag.unshift('silver')}
 SFX.shot();G.shots+=n;G.fx.push({k:'puff',x:mx,y:my,t:0});G.lastGuns=guns.length===2&&n===2?'both':guns[0]===G.L&&n===1&&guns.length===1?'L':guns.length===1?'R':'mix';if(G.range)rangeLesson('fire');
 G.cbk=false;if(hitAt(mx,my,dmg,n===2)){G.hits+=n;if(!G.cbk)comboHit()}else{comboBreak();if(dmod('tick')){if(G.range)G.range.time=Math.max(0,G.range.time-1);else G.time=Math.max(0,G.time-1);pop('-1s',mx,my-30,'#d6332a',18)}}}
/** A right click: reloads the guns whose keys are held (with a hint if none are). */
function onRight__core(){if(MODE!=='play'||PAUSED||G.phase==='done')return;const guns=heldGuns();if(!guns.length){hint('Hold A and/or D, then right-click to reload that gun');return}startReload(guns)}
/** Clears a jammed gun: "Left gun unjammed!". Returns true if it was jammed. */
function unjam(gun){if(!gun.jam)return false;gun.jam=false;gun.clearing=false;gun.reloading=false;gun.rt=0;SFX.click();rClear();pop((gun===G.L?'Left':'Right')+' gun unjammed!',gun===G.L?160:800,420,'#f2c94c',18);return true}
/** Reload both guns / reload the given guns, through the shared six-shooters. */
function reloadBoth__core(){SIX.reloadAll(SIX_CTX,G.L,G.R)}
function startReload__core(guns){SIX.startReload(SIX_CTX,guns)}


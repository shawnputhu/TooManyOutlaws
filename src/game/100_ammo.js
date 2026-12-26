/* ---------- limited ammo (Dec 22): shells, rifle rounds and arrows are banked between stages; run dry mid-stage and the Gunsmith sells you a box on the spot at a shootout fee ----------
   Six-shooters stay unlimited. All ammo carries over and has no cap. The weapon's own magazine/reload behaviour is unchanged; the bank of rounds you own sits behind it.

   In plain terms: each long gun has two counts. The magazine (what's loaded right now: 2 shells, 5 rounds) works as
   it always did. Behind it is the bank: how many rounds you own in total, kept in the save file. Firing takes from
   the bank too; reloading can't load more than you own. If the bank hits zero in the middle of a stage, a box is
   bought for you automatically (at a markup, the "shootout fee"), and money is allowed to go below zero to pay. */
/**
 * The limited-ammo weapons: t = the letter used in their tuning names (amStartS = shotgun starting shells,
 * amBoxR = rounds in a rifle box, amPriceA = price of a quiver...), the words for one and many, and the box's name.
 */
const AMMO_K={shotgun:{t:'S',one:'shell',many:'shells',box:'Shell box'},rifle:{t:'R',one:'round',many:'rounds',box:'Cartridges'},bow:{t:'A',one:'arrow',many:'arrows',box:'Quiver'}};
/** True if this weapon uses banked ammo (the six-shooters and the Gatling don't). */
function ammoLimited(k){return !!AMMO_K[k]}
/** How many rounds you own for a weapon. The first time it's asked, you're given the starting amount. */
function ammoOf(k){SAVE.ammo=SAVE.ammo||{};if(SAVE.ammo[k]==null)SAVE.ammo[k]=tune('amStart'+AMMO_K[k].t);return SAVE.ammo[k]}
/** How many rounds a box holds (at least 1). */
function ammoBox(k){return Math.max(1,Math.round(tune('amBox'+AMMO_K[k].t)))}
/** A box's normal price at the Gunsmith. */
function ammoPrice(k){return Math.round(tune('amPrice'+AMMO_K[k].t))}
/** The "Thank you for your purchase!" note after an automatic buy: t = seconds shown, k = weapon, p = price paid. null = none. */
let AMMO_MSG=null;
// money can now go below zero (an automatic purchase you couldn't afford)
// (This replaces the game's bank() function. The old one never returned less than zero.)
bank=function(){return Math.round(SAVE.bank||0)};
/** Buys a box automatically: price plus the shootout fee (amFee percent), adds the rounds, saves, shows the note, and plays two rising tones. */
function ammoAutoBuy(k){const p=Math.round(ammoPrice(k)*(1+tune('amFee')/100));SAVE.bank=bank()-p;SAVE.ammo[k]=ammoOf(k)+ammoBox(k);persist();AMMO_MSG={t:0,k,p};stat('ammoAutoBuy');try{tone(1200,0.06,'triangle',0.12);setTimeout(()=>tone(1500,0.08,'triangle',0.12),70)}catch(e){}}
/** Takes n rounds out of the bank (never below 0). Out of ammo: buy a box automatically. */
function ammoSpend(k,n){if(!ammoLimited(k)||!n)return;SAVE.ammo=SAVE.ammo||{};SAVE.ammo[k]=Math.max(0,ammoOf(k)-n);if(SAVE.ammo[k]<=0)ammoAutoBuy(k);else persist()}
// hook the long guns: count rounds as they leave the magazine; never let the magazine hold more than you own
//
// How: each weapon's fire and update methods are wrapped. f0/u0 keep the original methods (bind(w) keeps them
// attached to their weapon). The new fire counts the magazine before and after the original runs; the difference
// is what was fired, and comes off the bank. The new update runs the original, then trims the magazine down to
// what you own if a reload loaded more. The bow spends an arrow at the moment it switches to 'loose' (just fired).
// magOf / setMag read and write each weapon's magazine count (shells for the shotgun, n for the rifle).
{const magOf={shotgun:s=>s.shells,rifle:s=>s.n},setMag={shotgun:(s,v)=>{s.shells=v},rifle:(s,v)=>{s.n=v}};
 for(const k of['shotgun','rifle']){const w=WEAPONS.get(k);if(!w)continue;const f0=w.fire.bind(w),u0=w.update.bind(w);
  w.fire=function(ctx,st,W){const s=W[w.stateKey],before=magOf[k](s);const r=f0(ctx,st,W);const used=before-magOf[k](s);if(used>0)ammoSpend(k,used);return r};
  w.update=function(ctx,s,dt){const r=u0(ctx,s,dt);const own=ammoOf(k);if(magOf[k](s)>own)setMag[k](s,own);return r}}
 const bw=WEAPONS.get('bow');if(bw){const u0=bw.update.bind(bw);bw.update=function(ctx,b,dt){const was=b.st;const r=u0(ctx,b,dt);if(was!=='loose'&&b.st==='loose')ammoSpend('bow',1);return r}}}
// pickups: with a limited-ammo weapon in hand, golden bullets become that weapon's ammo box
//
// The three box pictures, drawn as tiny 9 × 8 pixel art. mkS(width, height, draw) makes a sprite; inside, each
// R(x, y, w, h, colour) fills a rectangle of pixels. amS = shell box (red shell tops), amR = cartridge box (bullet
// tips), amA = quiver (arrow feathers). They're added to the game's sprite collection (SP.p).
const AMMO_SPR={amS:mkS(9,8,R=>{R(0,2,9,6,'#7a4b22');R(0,2,9,1,'#a06a36');R(1,0,2,3,'#c0392b');R(4,0,2,3,'#c0392b');R(7,0,2,3,'#c0392b');R(1,2,2,1,'#d8b040');R(4,2,2,1,'#d8b040');R(7,2,2,1,'#d8b040');R(2,5,5,1,'#e8d8b0')}),
 amR:mkS(9,8,R=>{R(0,3,9,5,'#5a3a1e');R(0,3,9,1,'#7a4b22');for(let x=1;x<9;x+=2){R(x,0,1,3,'#d8b040');R(x,0,1,1,'#b0b8c0')}R(2,5,5,1,'#e8d8b0')}),
 amA:mkS(9,8,R=>{R(2,2,5,6,'#6e4420');R(2,2,1,6,'#8a5a2b');R(2,3,5,1,'#4a2c14');R(3,0,1,2,'#e8e2d0');R(5,0,1,2,'#c0392b');R(4,1,1,1,'#e8e2d0');R(6,1,1,1,'#e8e2d0');R(0,5,2,1,'#8a5a2b')})};
Object.assign(SP.p,AMMO_SPR);
// When a pickup is chosen: if it rolled golden bullets and you're holding a limited-ammo weapon, it becomes that
// weapon's box instead ('amS', 'amR' or 'amA').
{const pr0=pickReward;pickReward=function(){const r=pr0();const k=curW();return r==='gold'&&ammoLimited(k)?'am'+AMMO_K[k].t:r}}
// When a box is collected: find which weapon its letter belongs to, add a box of rounds, save, coin sound, and a
// "+6" pop. Every other pickup goes to the original code (ap0).
{const ap0=applyPickup;applyPickup=function(type,x,y){const m=/^am([SRA])$/.exec(type||'');if(!m)return ap0(type,x,y);const k=Object.keys(AMMO_K).find(q=>AMMO_K[q].t===m[1]);SFX.coin();stat('pu_'+type);SAVE.ammo=SAVE.ammo||{};SAVE.ammo[k]=ammoOf(k)+ammoBox(k);persist();pop(AMMO_K[k].box+' +'+ammoBox(k),x,y,'#fff1b0',22)}}
// HUD: rounds banked, beside the long-gun pill; the thank-you note under the money after an automatic purchase
/** The banked-rounds badge, left of the ammo pill: the count (orange when you're down to one box or less) and the word ("shells"). */
function ammoBadge(g,k){const n=ammoOf(k),x=334,y=452,w=60,h=28;rr(g,x,y,w,h,14);g.fillStyle='rgba(43,29,20,0.85)';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();sans(g,String(n),x+w/2,y+h/2+1,14,n<=ammoBox(k)?'#ffb07a':'#fff8ec','center',900);sans(g,AMMO_K[k].many,x+w/2,y+h+10,10,'#fff8ec','center',800)}
/**
 * The thank-you note under the money. Shown for 3.2 s: it fades in over the first moment (t × 6) and out over the
 * last half-second ((3.2 − t) × 2). It counts up by 1/60 a draw, i.e. by frames. Says what was bought and the fee.
 */
function ammoNote(g){if(!AMMO_MSG)return;AMMO_MSG.t+=1/60;const a=Math.min(1,(3.2-AMMO_MSG.t)*2);if(a<=0){AMMO_MSG=null;return}const x=650,y=102,w=240,h=40;g.save();g.globalAlpha=Math.min(1,a,AMMO_MSG.t*6);rr(g,x,y,w,h,12);g.fillStyle='rgba(43,29,20,0.92)';g.fill();g.lineWidth=2;g.strokeStyle='#f2c94c';g.stroke();
 sans(g,'Thank you for your purchase!',x+w/2,y+13,12,'#f2c94c','center',800);sans(g,AMMO_K[AMMO_MSG.k].box+' −'+money(AMMO_MSG.p)+' (+'+Math.round(tune('amFee'))+'% shootout fee)',x+w/2,y+29,11,'#fff8ec','center',700);g.restore()}
// After the campaign HUD draws: the badge (when a limited-ammo long gun is out) and the note.
PIPES.drawHUD.around('100_ammo#hud',4839,function(_h,g){_h(g);if(!G)return;const k=curW();if(G.W&&ammoLimited(k)&&k!=='gatling')ammoBadge(g,k);ammoNote(g)});
// test hook
// (Lets the automated tests read and set the bank and ammo, and trigger pickups.)
window.__DGAMMO={get:()=>Object.assign({},SAVE.ammo||{}),set:(k,v)=>{SAVE.ammo=SAVE.ammo||{};SAVE.ammo[k]=v},bank:()=>bank(),setBank:v=>{SAVE.bank=v},msg:()=>AMMO_MSG&&{k:AMMO_MSG.k,p:AMMO_MSG.p},reward:()=>pickReward(),apply:(t)=>applyPickup(t,480,300)};

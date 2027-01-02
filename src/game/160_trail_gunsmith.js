/* ---------- Campaign Trail: Smitty's Gunsmith before the Saloon (Dec 25) ----------
   A storefront on the map, up and left of stage 1, with a dashed trail to it. Clicking it opens a small card;
   Start plays the Gunsmith scene and then rides straight on into 1 · Main Street (skipping the counter). */
/** Where the shop sits on the map (its marker's x, and the bottom of the storefront picture). */
const TRAIL_GS={x:70,y:300};
/** The map icon, cut once from the street art and then reused (null until first needed). */
let TRAIL_GS_IMG=null;
// the map icon is the storefront from the scene's own street art (SMITTY W. JENSEN · GUNSMITH)
// It copies the 112 × 92 pixel area starting at (104, 28) of the street picture onto a small canvas.
// imageSmoothingEnabled = false keeps the pixel art sharp instead of blurry.
function trailGsImg(){if(TRAIL_GS_IMG)return TRAIL_GS_IMG;const ST=GS_CAST&&GS_CAST.street&&GS_CAST.street();if(!ST)return null;const c=document.createElement('canvas');c.width=112;c.height=92;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(ST,104,28,112,92,0,0,112,92);
 return TRAIL_GS_IMG=c}
/**
 * Draws the shop on the map: a dashed trail to stage 1, the storefront picture (74 px wide), and the round gold play
 * marker. The marker pulses (its ring grows and shrinks with sin(t)) until you've played the scene once
 * (SAVE.gsDone), or while the mouse is over the shop. t = seconds, for the pulse.
 */
function trailGsDraw(g,t){const P=TRAIL_GS,img=trailGsImg(),s1=MAPPTS[0],bx=P.x,by=P.y+30;
 g.setLineDash([10,8]);g.strokeStyle='#8a5a2b';g.lineWidth=3;g.beginPath();g.moveTo(bx,by);g.lineTo(s1[0],s1[1]+30);g.stroke();g.setLineDash([]);
 if(img){const w=74,h=Math.round(74*img.height/img.width);g.imageSmoothingEnabled=false;g.drawImage(img,Math.round(bx-w/2),Math.round(P.y-h+18),w,h)}
 // hov: the mouse is over the shop, on the trail screen, with no card open
 const hov=MODE==='trail'&&TRAIL&&TRAIL.pop==null&&mx>=bx-44&&mx<=bx+44&&my>=P.y-44&&my<=P.y+48;
 if(!SAVE.gsDone||hov){const pr=17+Math.sin(t*5)*3;g.beginPath();g.arc(bx,by,pr,0,7);g.strokeStyle='#f2c94c';g.lineWidth=3;g.stroke()}
 // the marker: a brown disc with a white border and a white "play" triangle
 g.beginPath();g.arc(bx,by,12,0,7);g.fillStyle='#b07a1e';g.fill();g.lineWidth=2;g.strokeStyle='#fff8ec';g.stroke();
 g.fillStyle='#fff8ec';g.beginPath();g.moveTo(bx-3,by-6);g.lineTo(bx+6,by);g.lineTo(bx-3,by+6);g.closePath();g.fill()}
/**
 * TRAIL_STOPS: the extra places on the map besides the nine stages. Each: at = {x, y} of its marker, pop = the name of
 * its card, show() = is it on the map yet?, draw(g, t). Another file adds a place by pushing one on (225_baxter_trail.js).
 */
const TRAIL_STOPS=[{at:TRAIL_GS,pop:'gs',show:()=>true,draw:trailGsDraw}];
// After the map draws, draw each extra place, and on the trail screen add an invisible clickable area over it (BTNS is
// this frame's list of clickable areas) that opens its card.
{const old=drawMapBase;drawMapBase=function(g,i,t){old(g,i,t);TRAIL_STOPS.forEach(s=>{if(!s.show())return;s.draw(g,t||0);if(MODE==='trail'&&TRAIL&&TRAIL.pop==null)BTNS.push({x:s.at.x-44,y:s.at.y-44,w:88,h:92,cb:()=>{SFX.click&&SFX.click();TRAIL.pop=s.pop},quiet:true})})}}
/**
 * The shop's card: dims the map, then a panel with the storefront, the title, a line of explanation, and Close /
 * Start buttons. The first BTNS entry covers the whole screen and does nothing: it catches clicks outside the card so
 * they don't fall through to the map underneath. Start closes the map and plays the scene (see 120_gunsmith_intro.js).
 */
function trailGsPop(g){BTNS.push({x:0,y:0,w:W,h:H,cb:()=>{},quiet:true});g.fillStyle='rgba(20,10,4,0.55)';g.fillRect(0,0,W,H);
 const PW=520,PH=250,X=480-PW/2,Y=150;rr(g,X,Y,PW,PH,18);g.fillStyle='#f6e7c8';g.fill();g.lineWidth=4;g.strokeStyle='#5a3518';g.stroke();
 const img=trailGsImg();if(img){g.imageSmoothingEnabled=false;g.drawImage(img,X+28,Y+34,112,92)}
 txt(g,'Smitty\u2019s Gunsmith',X+PW/2+70,Y+48,28,'#3a2414');sans(g,'Where the story starts',X+PW/2+70,Y+76,14,'#7a5a3a','center',700);
 const L_=['Play the Gunsmith scene, then ride','straight on to 1 \u00b7 Main Street.'];L_.forEach((l,j)=>sans(g,l,X+PW/2+70,Y+108+j*20,14,'#4a2c14','center',600));
 button(g,X+PW/2-180,Y+PH-66,170,44,'Close',()=>{TRAIL.pop=null},{size:18});
 button(g,X+PW/2+10,Y+PH-66,170,44,'Start',()=>{TRAIL=null;GS_CAST.startTrail()},{size:20,fill:'#f2c94c'})}
// The trail screen draws whichever card is open by name (TRAIL.pop); 'gs' is the shop's card.
PIPES.drawTrailPop.around('160_trail_gunsmith#pop',9500,function(_p,g,k){if(k==='gs')return trailGsPop(g);return _p(g,k)});
if(window.__TESTMODE)Object.assign(window.__DGX,{TRAIL_GS,openTrail,trailGet:()=>TRAIL});

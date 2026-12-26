/* ---------- settings: music / sound effects / character voices ---------- */
let SETT=null;
/**
 * SROWS = the three volume sliders [setting name, label]; STX / STW = where the sliders start and how wide they are;
 * GEAR = the gear button (top right) that opens Settings.
 */
const SROWS=[['music','Music'],['sfx','Sound effects'],['voice','Character voices']],STX=160,STW=280,GEAR={x:W-52,y:10,w:42,h:42};
/** Keeps the gear at the right edge. */
function placeGear(){GEAR.x=W-52}
/** Is the gear shown? Only on menu-type screens, and not while another panel is open. */
function gearVisible(){if(CTRL||TCONF||SETT)return false;return['menu','trail','title','journal','shop','debug','ending','rushResult','daily'].includes(MODE)}
/** Is (x, y) on the gear (and the gear showing)? */
function inGear(x,y){placeGear();return gearVisible()&&x>=GEAR.x&&x<=GEAR.x+GEAR.w&&y>=GEAR.y&&y<=GEAR.y+GEAR.h}
/** Opens Settings (and makes sure sound is started, so slider changes can be heard). Closing saves. */
function openSettings(){SETT={drag:null,t:0};audio()}
function closeSettings(){SETT=null;persist()}
/** Draws the gear button (lights up when the mouse is over it). */
function drawGear(g){placeGear();const {x,y,w}=GEAR,cx=x+w/2,cy=y+w/2,hov=!TOUCH&&inGear(mx,my);g.save();g.beginPath();g.arc(cx,cy,w/2,0,7);g.fillStyle=hov?'#f2c94c':'rgba(255,248,236,0.92)';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke();
 g.translate(cx,cy);g.fillStyle='#4a2c14';for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillRect(-3.5,-14,7,7)}g.beginPath();g.arc(0,0,10,0,7);g.fill();g.beginPath();g.arc(0,0,4.5,0,7);g.fillStyle=hov?'#f2c94c':'#fff8ec';g.fill();g.restore()}
/** The y position of slider i. */
function sRowY(i){return 186+i*62}
// two columns: sound on the left; full screen and app icon on the right
const SRX=510,SRW=300;
/**
 * Draws the Settings panel. Left column: the Music, Sound effects and Character voices sliders, and "Mix with other
 * audio". Right column: Full screen (or how to get it), and Left-handed (phones). Then Done.
 */
function drawSettings__core(g){g.fillStyle='rgba(20,10,4,0.62)';g.fillRect(0,0,W,H);rr(g,120,70,720,430,22);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();
 txt(g,'Settings',480,110,30,'#4a2c14');g.fillStyle='rgba(122,75,34,0.25)';g.fillRect(479,140,2,270);
 SROWS.forEach(([k,lab],i)=>{const y=sRowY(i),v=SAVE.settings[k];sans(g,lab,STX,y-22,15,'#4a2c14','left',800);sans(g,Math.round(v*100)+'%',STX+STW,y-22,14,'#7a5a3a','right',800);
  rr(g,STX,y-6,STW,12,6);g.fillStyle='#e7d6bc';g.fill();if(v>0.01){rr(g,STX,y-6,Math.max(12,STW*v),12,6);g.fillStyle='#e08a2b';g.fill()}
  g.beginPath();g.arc(STX+STW*v,y,13,0,7);g.fillStyle=SETT.drag===k?'#f2c94c':'#fff8ec';g.fill();g.lineWidth=3;g.strokeStyle='#7a4b22';g.stroke()});
 const tog=(x,y,on)=>{rr(g,x,y,60,30,15);g.fillStyle=on?'#e08a2b':'#c9b89a';g.fill();g.beginPath();g.arc(on?x+45:x+15,y+15,12,0,7);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke()};
 const mx_=mixOn();sans(g,'Mix with other audio',STX,370,15,'#4a2c14','left',800);sans(g,mx_?'Videos and other apps keep playing':'The game pauses other audio',STX,390,12,'#7a5a3a','left',700);tog(STX+STW-60,356,mx_);
 if(FSOK){const fs=isFull();sans(g,'Full screen',SRX,170,15,'#4a2c14','left',800);sans(g,fs?'Browser bars hidden':'Browser bars showing',SRX,190,12,'#7a5a3a','left',700);tog(SRX+SRW-60,156,fs)}
 else{sans(g,'Full screen',SRX,170,15,'#4a2c14','left',800);sans(g,windowed()?'Open the game on its own page to use it':'iPhone: Share › Add to Home Screen',SRX,190,12,'#7a5a3a','left',700)}
 {const lh=!!SAVE.settings.lefty;sans(g,'Left-handed (phones)',SRX,250,15,'#4a2c14','left',800);sans(g,lh?'Reload on the left, cover on the right':'Reload on the right, cover on the left',SRX,270,12,'#7a5a3a','left',700);tog(SRX+SRW-60,236,lh)}
 button(g,380,430,200,46,'Done',()=>{},{fill:'#f2c94c',size:18});if(muted)sans(g,'All sound is muted (press M to unmute)',480,490,12,'#9a1f18','center',700)}
/** A click in Settings: Done closes; the toggles flip (mix restarts the music, left-handed re-orders the touch buttons); a slider starts dragging. */
function settingsPress__core(x,y){if(x>=380&&x<=580&&y>=430&&y<=476){SFX.click();closeSettings();return true}
 if(y>=350&&y<=400&&x>=STX-10&&x<=STX+STW+10){SAVE.settings.mix=!mixOn();SFX.click();const n=MUS.cur;if(n){musicStop(0.3);setTimeout(()=>musicPlay(n),350)}persist();return true}
 if(y>=230&&y<=280&&x>=SRX-10&&x<=SRX+SRW+10){SAVE.settings.lefty=!SAVE.settings.lefty;SFX.click();persist();if(typeof padOrder==='function')padOrder();return true}
 if(FSOK&&y>=150&&y<=200&&x>=SRX-10&&x<=SRX+SRW+10){SFX.click();fsToggle();return true}
 for(let i=0;i<SROWS.length;i++){const yy=sRowY(i);if(y>=yy-22&&y<=yy+22&&x>=STX-24&&x<=STX+STW+24){SETT.drag=SROWS[i][0];settingsDrag(x,y);return true}}return true}
/** Dragging a slider sets that volume (0–100% in 5% steps) and applies it at once. */
function settingsDrag(x){if(!SETT||!SETT.drag)return;SAVE.settings[SETT.drag]=Math.round(clamp((x-STX)/STW,0,1)*20)/20;applyVolumes()}
/** Letting go plays a sample of that sound (a coin for effects, a grunt for voices) and saves. */
function settingsRelease(){if(!SETT||!SETT.drag)return;const k=SETT.drag;SETT.drag=null;if(k==='sfx')SFX.coin();else if(k==='voice')grunt(140,1);persist()}


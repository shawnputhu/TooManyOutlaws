/* ---------- input ---------- */
/** keys = which keys are held right now, by key code (keys.KeyA is true while A is held). */
const keys={};
/** mx, my = where the mouse (or finger) is, in game units (0–960, 0–540). Starts in the middle. */
let mx=W/2,my=H/2;
/** Keys whose normal browser action is blocked (Space would scroll the page, for example). */
const NOKEYS=['Space','KeyA','KeyD','KeyS','KeyW'];
/**
 * A key goes down: ignored while typing in a text box; held-key repeats only keep it marked as held; a fresh press is
 * marked and passed to onKey (the game's key handler).
 */
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if(NOKEYS.includes(e.code))e.preventDefault();if(e.repeat){keys[e.code]=true;return}keys[e.code]=true;onKey(e.code)});
// A key goes up: no longer held. The window loses focus (switching apps): treat every key as let go, so none get stuck.
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
/** Gives the game keyboard focus when the mouse comes over it, so key presses reach it without clicking first. */
function grabFocus(){try{if(!document.hasFocus()){cv.focus({preventScroll:true});window.focus()}}catch(e){}}
// Let the canvas take keyboard focus (without the browser's focus outline), whenever the mouse enters it.
cv.tabIndex=0;
cv.style.outline='none';
cv.addEventListener('mouseenter',grabFocus);
/** Turns a mouse position on the page into game units (mx, my), whatever size the canvas is shown at. */
function toLocal(e){const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*W;my=(e.clientY-r.top)/r.height*H}
// Letting go of the mouse ends any Settings slider drag.
addEventListener('mouseup',()=>settingsRelease());
/** When the mouse last moved (used to tell mouse players from touch players). */
let MOUSEAT=0;
// The mouse moving: update mx/my, take focus, and keep dragging a Settings slider or the music seek bar if one is held.
cv.addEventListener('mousemove',e=>{toLocal(e);grabFocus();MOUSEAT=performance.now();if(SETT&&SETT.drag)settingsDrag(mx);if(typeof SEEKDRAG!=='undefined'&&SEEKDRAG){if(e.buttons&1)seekTo(mx);else SEEKDRAG=false}});
// Letting go ends a seek-bar drag.
addEventListener('mouseup',()=>{if(typeof SEEKDRAG!=='undefined')SEEKDRAG=false});
/**
 * A mouse button goes down. Whichever layer is on top gets it, in order: Settings, the gear button (opens Settings),
 * the touch-controls set-up, the full-screen prompt, the controls overview; otherwise left button = onLeft (fire / click)
 * and right button = onRight (reload).
 */
cv.addEventListener('mousedown',e=>{e.preventDefault();grabFocus();toLocal(e);audio();if(SETT){if(e.button===0)settingsPress(mx,my);return}if(e.button===0&&inGear(mx,my)){SFX.click();openSettings();return}if(TCONF){if(e.button===0)tconfPress(mx,my);return}if(needGate()){if(e.button===0){if(gateSB(mx,my))gateRevert();else if(mx>=300&&mx<=660&&my>=230&&my<=320){GATE0=null;goFullscreen()}}return}if(CTRL){CTRLS.press(mx,my,e.button,false);return}if(e.button===0)onLeft();else if(e.button===2)onRight()});
// No right-click menu over the game (right-click reloads).
cv.addEventListener('contextmenu',e=>e.preventDefault());


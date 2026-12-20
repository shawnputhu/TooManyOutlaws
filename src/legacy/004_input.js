/* ---------- input ---------- */
const keys={};let mx=W/2,my=H/2;
const NOKEYS=['Space','KeyA','KeyD','KeyS','KeyW'];
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if(NOKEYS.includes(e.code))e.preventDefault();if(e.repeat){keys[e.code]=true;return}keys[e.code]=true;onKey(e.code)});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function grabFocus(){try{if(!document.hasFocus()){cv.focus({preventScroll:true});window.focus()}}catch(e){}}
cv.tabIndex=0;cv.style.outline='none';cv.addEventListener('mouseenter',grabFocus);
function toLocal(e){const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*W;my=(e.clientY-r.top)/r.height*H}
addEventListener('mouseup',()=>settingsRelease());let MOUSEAT=0;cv.addEventListener('mousemove',e=>{toLocal(e);grabFocus();MOUSEAT=performance.now();if(SETT&&SETT.drag)settingsDrag(mx);if(typeof SEEKDRAG!=='undefined'&&SEEKDRAG){if(e.buttons&1)seekTo(mx);else SEEKDRAG=false}});addEventListener('mouseup',()=>{if(typeof SEEKDRAG!=='undefined')SEEKDRAG=false});
cv.addEventListener('mousedown',e=>{e.preventDefault();grabFocus();toLocal(e);audio();if(SETT){if(e.button===0)settingsPress(mx,my);return}if(e.button===0&&inGear(mx,my)){SFX.click();openSettings();return}if(TCONF){if(e.button===0)tconfPress(mx,my);return}if(needGate()){if(e.button===0){if(gateSB(mx,my))gateRevert();else if(mx>=300&&mx<=660&&my>=230&&my<=320){GATE0=null;goFullscreen()}}return}if(CTRL){CTRLS.press(mx,my,e.button,false);return}if(e.button===0)onLeft();else if(e.button===2)onRight()});
cv.addEventListener('contextmenu',e=>e.preventDefault());


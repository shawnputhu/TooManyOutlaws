/* ---------- controls overview (shoot the sign to continue) ---------- */
/**
 * THE "HOW TO SHOOT" SCREEN — its on/off state. The screen itself is the How-to Cards pile (src/game/185_howto_cards.js),
 * connected to this game in src/game/186_howto_screen.js (Jan 1, 2027; it replaced one fixed six-shooter card).
 * CTRL = the screen while it's open ({ from: where it was opened from }, or null when closed).
 */
let CTRL=null;
/** CTRLS: what the main loop, mouse, touch and debug panel call while the screen is open. Filled in by 186_howto_screen.js. */
const CTRLS={draw(){},press(){},open(){},dbg:()=>({open:!!CTRL})};
/** Opens the screen (not during automated tests, which open it themselves). from = 'pause', 'first' (a weapon's first time) or 'counter'. */
function openControls(from,weapons){if(window.__TESTMODE)return;CTRLS.open(from,weapons);PAUSEVIEW='main'}
/** Closes the screen. */
function closeControls(){CTRL=null}

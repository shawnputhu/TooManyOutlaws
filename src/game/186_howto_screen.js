/* ---------- the How to Shoot screen: connects the How-to Cards pile to this game (approved Jan 1, 2027) ----------
   185_howto_cards.js is the pile: it can be copied to another game as it is. This file is the plug between the two. It gives
   the pile this game's sprites, font and sounds, and decides which weapons' cards to show and when:
     - the first time you carry each weapon into a stage, the range, Jailbreak! or the Hotel (remembered in your save)
     - "How to shoot" in the pause menu and on Smitty's counter, any time.
   CTRL (023) is the screen while it's open: everything else waits while it is. */

/** HOWTO: the screen. Its adapter hands over this game's outlaws, hostages, power-up pictures and Western font. */
const HOWTO = new HowToCards({ art: { outlaw: (tier, pose) => SP.enemy[tier][pose], hostage: () => SP.civ[0], powerup: k => SP.p[k] }, font: RYE });
/** The weapons you're carrying, in whichever mode you're in. */
function howtoWeapons() { const W = MODE === 'hotel' && HT ? HT.W : G ? G.W : null; return W && W.slots && W.slots.length ? W.slots.filter(Boolean) : wLoadout(); }

/** Opens the cards. from = where from; weapons = which cards (what you're carrying, if left out); cur = the one to start on. */
CTRLS.open = (from, weapons, cur) => { const ws = weapons && weapons.length ? weapons : howtoWeapons(); CTRL = { from, swipe: null, prev: HOWTO_PREV, marked: [] }; HOWTO_PREV = null;
  HOWTO.open(ws, { touch: TOUCH, deadeye: deadEyeOn(), cur, sign: from === 'pause' ? 'Shoot to resume!' : from === 'counter' ? 'Got it!' : 'Shoot to ride!' }); };
/** HOWTO_PREV: how to go back to the screen before the one that's about to open the cards (Smitty's counter sets it at Ride!). */
let HOWTO_PREV = null;
/**
 * Back: to the screen you came from. Opened from the pause menu or the counter, that's right underneath. Before a stage,
 * it's the counter if you came through it, else the trail map (from a stage's title page), the Daily or the main menu.
 * The stage hasn't started, so nothing is lost (a Daily run isn't used up), and the card will show again next time.
 */
function howtoGoBack() { const C = CTRL; SFX.click(); closeControls(); if (C && C.back) { C.back(); return; }   // (whoever opened the cards can say where Back goes, and what closing them does: High Noon does both)
  if (!C || C.from !== 'first') return;
  for (const w of C.marked) delete SAVE.howto[w]; persist(); musicStop(0.3); PAUSED = false;
  if (G && G.daily) { openDaily(); return; } if (MODE === 'hotel') HT = null;
  if (C.prev) { C.prev(); return; } if (MODE === 'title') { openTrail(); return; } G = null; MODE = 'menu'; try { musicPlay('screen-menu'); } catch (e) {} }
/** Draws it each frame, and closes it once the shot sign has dropped. */
CTRLS.draw = g => { HOWTO.touch = TOUCH; HOWTO.draw(g); if (HOWTO.closed) { const C = CTRL, from = C.from; closeControls(); if (C.done) { C.done(); return; } if (from === 'pause') { if (MODE === 'gsintro') GS_CAST.resume(); else PAUSED = false; } } };   // (the sign goes straight back to the action; Back returns to the pause menu)
/** A click or a tap: always a sound on the same frame. Shooting the sign closes the screen; a tab turns the card. */
CTRLS.press = (x, y, btn) => { if (btn !== 0) return; const hit = HOWTO.press(x, y); CTRL.swipe = TOUCH && !hit ? x : null;
  if (hit === 'back') { howtoGoBack(); return; } if (hit === 'tab') { howtoTurnSound(); return; } uiShot(); if (hit === 'close') setTimeout(() => { tone(660, 0.08, 'square', 0.08); setTimeout(() => tone(990, 0.12, 'square', 0.08), 90); }, 60); };
/** The click of a card turning (the same two notes as swapping weapons). */
function howtoTurnSound() { tone(500, 0.04, 'square', 0.08); setTimeout(() => tone(900, 0.04, 'square', 0.08), 90); }
/** Turns to card i (or the other one), with its sound if it really turned. */
function howtoTurn(i) { const c = HOWTO.cur; HOWTO.swap(i); if (HOWTO.cur !== c) howtoTurnSound(); }
/** What the debug panel reports. */
CTRLS.dbg = () => ({ open: !!CTRL, weapons: HOWTO.ws, card: HOWTO.cur });

// Keys while it's open: Q, 1 and 2 turn the card; Enter shoots the sign, Esc is Back. No other key reaches the game behind it.
PIPES.onKey.around('186_howto_screen#keys', 18600, function (next, code, ...a) {
  if (!CTRL || SETT || TCONF) return next(code, ...a);
  if (code === 'KeyQ') howtoTurn(); else if (code === 'Digit1') howtoTurn(0); else if (code === 'Digit2') howtoTurn(1); else if (code === 'Escape') howtoGoBack(); else if (code === 'Enter') CTRLS.press(480, 495, 0); });
// The mouse wheel turns the card too. (Capture, and stopped there, so the weapon behind the card doesn't swap as well.)
cv.addEventListener('wheel', e => { if (!CTRL) return; e.preventDefault(); e.stopImmediatePropagation(); const now = performance.now(); if (now - (CTRL.wheelT || -999) < 250) return; CTRL.wheelT = now; howtoTurn(); }, { passive: false, capture: true });
// A swipe: 60 px sideways turns the card while your finger is still moving, so it answers before you lift.
cv.addEventListener('touchmove', e => { if (!CTRL || CTRL.swipe == null) return; e.preventDefault(); const dx = tPos(e.changedTouches[0])[0] - CTRL.swipe; if (Math.abs(dx) > 60) { CTRL.swipe = null; howtoTurn(dx < 0 ? 1 : 0); } }, { passive: false });

/** Shows the cards if you're carrying a weapon you've never had explained, starting on that one. Returns true if it opened. */
function howtoFirstTime() { const ws = howtoWeapons(), seen = SAVE.howto || {}, i = ws.findIndex(w => HC_CARDS[w] && !seen[w]); if (i < 0) return false;
  if (!window.__TESTMODE || window.__HOWTO_TEST) { CTRLS.open('first', ws, i); CTRL.marked = ws.filter(w => !seen[w]); SAVE.howto = Object.assign({}, seen); ws.forEach(w => { SAVE.howto[w] = 1; }); persist(); } return true; }
// Entering a stage (also Jailbreak! and the Daily, which start one), the range, or the Hotel. Runs last, once your weapons are in place.
PIPES.startStage.around('186_howto_screen#first', 18600, function (next, ...a) { const r = next(...a); howtoFirstTime(); return r; });
PIPES.startRange.around('186_howto_screen#range', 18600, function (next, ...a) { const r = next(...a); if (!(G && G.range && G.range.les)) howtoFirstTime(); return r; });
{ const hotel0 = startHotelRun; startHotelRun = function (...a) { const r = hotel0.apply(this, a); howtoFirstTime(); return r; }; if (window.__TESTMODE && window.__DGX) window.__DGX.startHotelRun = startHotelRun; }

if (window.__TESTMODE) Object.assign(window.__DGX, { HOWTO, CTRLS, closeControls, HC_CARDS, HC_PANELS, danSmokeShadows, howtoFirstTime, getCTRL: () => CTRL, GAME_HUD, pickReward: () => pickReward(), deadEyeOn });

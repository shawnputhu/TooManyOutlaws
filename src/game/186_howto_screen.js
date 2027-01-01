/* ---------- the How to Shoot screen: connects the How-to Cards pile to this game (approved Jan 1, 2027) ----------
   185_howto_cards.js is the pile: it can be copied to another game as it is. This file is the plug between the two. It gives
   the pile this game's sprites, font and sounds, and decides which weapons' cards to show and when:
     - the first time you carry each weapon into a stage, the range, Jailbreak! or the Hotel (remembered in your save)
     - "How to shoot" in the pause menu and on Smitty's counter, any time.
   CTRL (023) is the screen while it's open: everything else waits while it is. */

/** HOWTO: the screen. Its adapter hands over this game's outlaws, hostages, power-up pictures and Western font. */
const HOWTO = new HowToCards({ art: { outlaw: (tier, pose) => SP.enemy[tier][pose], hostage: () => SP.civ[0], powerup: k => SP.p[k] }, font: RYE });
/** Is Dead-eye on right now? The cards only mention it if it is. (The tuner's Dead-eye switch will plug in here.) */
const howtoDeadEye = () => !dmod('nodeadeye');
/** The weapons you're carrying, in whichever mode you're in. */
function howtoWeapons() { const W = MODE === 'hotel' && HT ? HT.W : G ? G.W : null; return W && W.slots && W.slots.length ? W.slots.filter(Boolean) : wLoadout(); }

/** Opens the cards. from = where from; weapons = which cards (what you're carrying, if left out); cur = the one to start on. */
CTRLS.open = (from, weapons, cur) => { const ws = weapons && weapons.length ? weapons : howtoWeapons(); CTRL = { from, swipe: null }; HOWTO.open(ws, { touch: TOUCH, deadeye: howtoDeadEye(), cur }); };
/** Draws it each frame, and closes it once the shot sign has dropped. */
CTRLS.draw = g => { HOWTO.touch = TOUCH; HOWTO.draw(g); if (HOWTO.closed) closeControls(); };
/** A click or a tap: always a sound on the same frame. Shooting the sign closes the screen; a tab turns the card. */
CTRLS.press = (x, y, btn) => { if (btn !== 0) return; const hit = HOWTO.press(x, y); CTRL.swipe = TOUCH && !hit ? x : null;
  if (hit === 'tab') { howtoTurnSound(); return; } uiShot(); if (hit === 'close') setTimeout(() => { tone(660, 0.08, 'square', 0.08); setTimeout(() => tone(990, 0.12, 'square', 0.08), 90); }, 60); };
/** The click of a card turning (the same two notes as swapping weapons). */
function howtoTurnSound() { tone(500, 0.04, 'square', 0.08); setTimeout(() => tone(900, 0.04, 'square', 0.08), 90); }
/** Turns to card i (or the other one), with its sound if it really turned. */
function howtoTurn(i) { const c = HOWTO.cur; HOWTO.swap(i); if (HOWTO.cur !== c) howtoTurnSound(); }
/** What the debug panel reports. */
CTRLS.dbg = () => ({ open: !!CTRL, weapons: HOWTO.ws, card: HOWTO.cur });

// Keys while it's open: Q, 1 and 2 turn the card; Enter or Esc closes it. No other key reaches the game behind it.
PIPES.onKey.around('186_howto_screen#keys', 18600, function (next, code, ...a) {
  if (!CTRL || SETT || TCONF) return next(code, ...a);
  if (code === 'KeyQ') howtoTurn(); else if (code === 'Digit1') howtoTurn(0); else if (code === 'Digit2') howtoTurn(1); else if (code === 'Enter' || code === 'Escape') { SFX.click(); closeControls(); } });
// The mouse wheel turns the card too. (Capture, and stopped there, so the weapon behind the card doesn't swap as well.)
cv.addEventListener('wheel', e => { if (!CTRL) return; e.preventDefault(); e.stopImmediatePropagation(); const now = performance.now(); if (now - (CTRL.wheelT || -999) < 250) return; CTRL.wheelT = now; howtoTurn(); }, { passive: false, capture: true });
// A swipe: 60 px sideways turns the card while your finger is still moving, so it answers before you lift.
cv.addEventListener('touchmove', e => { if (!CTRL || CTRL.swipe == null) return; e.preventDefault(); const dx = tPos(e.changedTouches[0])[0] - CTRL.swipe; if (Math.abs(dx) > 60) { CTRL.swipe = null; howtoTurn(dx < 0 ? 1 : 0); } }, { passive: false });

/** Shows the cards if you're carrying a weapon you've never had explained, starting on that one. Returns true if it opened. */
function howtoFirstTime() { const ws = howtoWeapons(), seen = SAVE.howto || {}, i = ws.findIndex(w => HC_CARDS[w] && !seen[w]); if (i < 0) return false;
  if (!window.__TESTMODE || window.__HOWTO_TEST) { CTRLS.open('first', ws, i); SAVE.howto = Object.assign({}, seen); ws.forEach(w => { SAVE.howto[w] = 1; }); persist(); } return true; }
// Entering a stage (also Jailbreak! and the Daily, which start one), the range, or the Hotel. Runs last, once your weapons are in place.
PIPES.startStage.around('186_howto_screen#first', 18600, function (next, ...a) { const r = next(...a); howtoFirstTime(); return r; });
PIPES.startRange.around('186_howto_screen#range', 18600, function (next, ...a) { const r = next(...a); if (!(G && G.range && G.range.les)) howtoFirstTime(); return r; });
{ const hotel0 = startHotelRun; startHotelRun = function (...a) { const r = hotel0.apply(this, a); howtoFirstTime(); return r; }; if (window.__TESTMODE && window.__DGX) window.__DGX.startHotelRun = startHotelRun; }

if (window.__TESTMODE) Object.assign(window.__DGX, { HOWTO, CTRLS, closeControls, HC_CARDS, HC_PANELS, danSmokeShadows, howtoFirstTime, getCTRL: () => CTRL });

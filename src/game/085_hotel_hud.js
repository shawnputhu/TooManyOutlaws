/* ---------- Hotel Highscore: the campaign's HUD and game-feel systems (Dec 25) ----------
   The Hotel now draws its HUD with the campaign's own widgets (HudLayout + the GAME_HUD widget classes) and runs the
   campaign's combo, damage, warnings, hints, hit-stop and pause menu, all through HOTEL_HOST (080), the stand-in stage
   object whose fields point at the Hotel's state. A change to a shared widget or rule now shows up in both modes.
   Hotel-only pieces stay as their own widgets: "Tenants left" and Hampton Foster's bar. Two sit in Hotel-specific spots
   because the campaign's spots are over the hotel's windows or posters: Dead-eye (compact, right-hand column) and the
   cover prompt (above the posters).
   C#/Unity: one HUD prefab per mode, built from the same widget prefabs, each reading a view model. */

// ---- shots: the campaign's combo rules ----
// A hit builds the combo; a miss breaks it. Shooting a curtain open is neither (you have to). A guest breaks it (as a
// hostage does in the campaign) and that shot counts no further.
//
// Two flags on HT carry this through one shot: cbk = "don't count a hit" (set after shooting a guest), and cneut =
// "a miss doesn't count either" (set when the shot only opened a curtain, or hit a guest, which already broke the combo).
/** Clears both flags at the start of every shot. */
function htShotStart() { if (HT) { HT.cbk = false; HT.cneut = false; } }
/** Applies a shot's result to the combo using the campaign's rules (comboHit / comboBreak, run with the stand-in). */
function htComboShot(hit) { if (!HT || HT.over) return; if (HT.cneut && !hit) return; withHost(() => { if (hit) { if (!HT.cbk) comboHit(); } else comboBreak(); }); }
/** The combo multiplier (x1 to x5) for the Hotel's payouts. */
function htCm() { return HT ? withHost(() => cm()) : 1; }
/** Shows a tip in the campaign's hint banner for 3.2 seconds (T() translates it if the game is in another language). */
function htHint(t) { if (HT) { HT.hint = T(t); HT.hintT = 3.2; } }

// ---- the HUD ----
/**
 * TENANTS LEFT — "Tenants left: 14" (or "The Landlord!" once only Hampton is left), top right.
 * Moves down from y 78 to y 116 while the combo badge is showing, as the campaign's "Outlaws left" does.
 */
class HotelTenantsWidget extends HudWidget {
  constructor() { super('tenants', { x: 886, y: 78 }); }
  draw(g) { const left = htOutlawsLeft(), combo = cm() > 1 || (G.combo || 0) > 0 || (G.comboBreak || 0) > 0; // moves down under the combo badge, as in the campaign
    outlined(g, left ? T('Tenants left') + ': ' + left : T('The Landlord!'), this.x, combo ? 116 : this.y, 15, '#fff8ec', 'right'); }
}
/**
 * HAMPTON'S BAR — Hampton Foster's health, drawn like the campaign's boss bar: a tall panel down the left with his
 * name on top; the red part shrinks from the top as he loses health (B.hp out of B.max).
 */
class HotelLandlordBar extends HudWidget {
  constructor() { super('landlord', { x: 12, y: 128 }); }
  draw(g) { const B = HT.boss, x = this.x, y = this.y; rr(g, x, y, 72, 300, 20); g.fillStyle = '#fff8ec'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#9a1f18'; g.stroke();
    ['Hampton', 'Foster'].forEach((w, k) => txt(g, w, x + 36, y + 18 + k * 15, 12, '#4a2c14'));
    const by0 = y + 52, bh = 414 - by0;   // the bar's top (under the name) and height (it ends at y 414)
    rr(g, x + 26, by0, 20, bh, 10); g.fillStyle = '#ecd5c8'; g.fill();
    const f = B.hp / B.max; if (f > 0) { rr(g, x + 26, by0 + bh * (1 - f), 20, Math.max(20, bh * f), 10); g.fillStyle = '#c0392b'; g.fill(); } }
}
/** The campaign's cover prompt, above the posters; it waits while DUCK FOR COVER is flashing, which sits at the same height. */
class HotelCoverPrompt extends SituationWidget {
  constructor() { super({ y: 240 }); }
  visible() { return !(G.flashD > 0); }
}
/**
 * HOTEL_HUD — the Hotel's whole HUD in drawing order. The same widget types as the campaign's GAME_HUD, except
 * the tenants count, Hampton's bar and the cover prompt; Dead-eye is the compact version in the right-hand column,
 * and the hint banner sits lower (y 160) so it never overlaps Hampton's speech line.
 */
const HOTEL_HUD = new HudLayout();
for (const w of [new WarnFlashWidget(), new HealthBar(), new DeadEyeBar({ x: 836, y: 160, compact: true }), new StageTimer(), new ComboWidget(), new MoneyPanel(), new HotelTenantsWidget(),
  new HotelLandlordBar(), new WeaponPanelWidget(), new HotelCoverPrompt(), new HintBanner({ y: 160 }), new StatusAndControlsWidget()]) HOTEL_HUD.add(w);
/** The Hotel's view (the numbers the shared widgets draw from), reused every frame; hotelView() refreshes it from HT. */
const HOTEL_VIEW = { hp: 0, slow: false, touch: false, deadEyeBars: [0, 0], time: 0, t: 0, phase: '', score: 0, hint: '', hintT: 0 };
function hotelView() { const v = HOTEL_VIEW, H_ = HT; v.hp = H_.hp; v.slow = !!H_.slow; v.touch = TOUCH; v.deadEyeBars = deVals(H_.deadeye); v.time = H_.time; v.t = H_.t; v.phase = H_.over ? 'done' : 'play'; v.score = H_.score; v.hint = H_.hint || ''; v.hintT = H_.hintT || 0; return v; }
/** Draws the Hotel's HUD: hides Dead-eye if this mode doesn't use it, then draws every widget with the stand-in in place. */
function drawHotelHUD(g) { HOTEL_HUD.get('deadeye').enabled = GAME_MODES.uses('deadEye'); withHost(() => HOTEL_HUD.draw(g, hotelView(), UI_KIT)); }

// ---- touch: the campaign's buttons (pause, Hide / Pop out, the gun panel to reload), Dead-eye on its compact bar ----
/**
 * The touch buttons: the campaign's list (touchBtns), minus the chase-only buttons and the debug button, with the
 * Dead-eye button moved to the compact bar's spot. Each is { id, x, y, w, h }.
 */
function htTouchBtns() { return withHost(() => touchBtns()).filter(q => !q.chase && q.id !== 'dbg').map(q => q.id === 'de' ? { id: 'de', x: 836, y: 160, w: 116, h: 64 } : q); }
/** The touch button at (x, y), or undefined if the touch missed every button. */
function htTouchAt(x, y) { return htTouchBtns().find(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); }

// ---- pause menu: the campaign's, with the Hotel's restart and quit ----
// Each item is [label, what it does]. pconf(title, text, action) wraps an action in an "Are you sure?" box.
// Restart keeps the weapons you picked; Quit ends the run and plays the menu music.
PAUSE_MENU.hotel = () => [['Resume', () => { PAUSED = false; }],
  ['Restart run', pconf('Restart this run?', 'Your score in this run is lost.', () => { PAUSED = false; startHotelRun(HT && HT.W ? HT.W.slots.slice() : ['six']); })],
  ...pauseCommonItems(),
  ['Quit to main menu', pconf('Quit to the main menu?', 'Your score in this run is lost.', () => { PAUSED = false; HT = null; MODE = 'menu'; try { musicPlay('screen-menu'); } catch (e) {} })]];

if (window.__TESTMODE) Object.assign(window.__DGX, { HOTEL_HUD, HOTEL_HOST, htTouchBtns, htCm, htComboShot });

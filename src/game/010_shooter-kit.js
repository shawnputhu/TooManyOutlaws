/* ---------- Shooter kit hookup (engine rebuild, stage 3a) ----------
   - The player is an entity: Health, Invulnerable, Cover, DeadEye, Wallet, Combo and Loadout components are the
     source of truth; the stage state's fields (G.hp, G.coverT, G.score ...) read and write them.
   - The HUD is a layout of widgets. The generic ones (health, Dead-eye, timer, money, hint) come from the shooter
     kit and draw from a view; the game's own widgets (combo badge, outlaws left, boss bars, weapons, chase meters,
     controls) are below.
   - Weapon names and numbers come from shooter/data/weapons.js.

   In plain terms: this file plugs the shared shooter parts (shooter/) into the campaign. G is the current stage's
   state object (hearts, time, outlaws...). */

/**
 * UI KIT — the drawing helpers every HUD widget uses (panels, rounded boxes, text styles, the heart shape, money
 * formatting, the reload bar). Each one just calls the game's existing drawing function of the same name; the
 * `(...a) =>` form passes along whatever inputs it's given. Registered with the World as the 'ui' service.
 */
/** The UI kit service the shooter kit's widgets draw with. */
const UI_KIT = ENGINE.world.provide('ui', { panel: (...a) => panel(...a), rr: (...a) => rr(...a), txt: (...a) => txt(...a), sans: (...a) => sans(...a),
  outlined: (...a) => outlined(...a), heartPath: (...a) => heartPath(...a), money: (...a) => money(...a), relBar: (...a) => relBar(...a) });

// The campaign's player entity, linked to each stage's G (see shooter/systems/PlayerBinding.js), and the
// invincibility countdown rule.
ENGINE.player = new PlayerBinding(ENGINE.world);
ENGINE.world.addSystem(new InvulnerabilitySystem());
/**
 * POWER-UP CONTEXT — what the shared power-up code needs from the campaign (see shooter/systems/PowerUps.js):
 * hearts cap at 12, a heart pickup gives 2, Dead-eye caps at DE_MAX bars, golden rounds fill both cylinders with
 * gold, a clock adds `clockT` seconds, and comboUp raises the combo.
 */
/** What power-ups need from this game. */
const PU_CTX = { healthCap: 12, healthGain: 2, get deadEyeMax() { return DE_MAX; },
  goldRounds: () => [G.L, G.R].forEach(g => { g.mag = ['gold', 'gold', 'gold', 'gold', 'gold', 'gold']; g.reloading = false; g.rt = 0; g.jam = false; g.clearing = false; }),
  addTime: () => { G.time += tune('clockT'); }, comboUp: () => comboUp() };
// bind the stage state to the player entity before anything runs each frame
// (order 1 = the innermost step, so the link is in place before any other update code reads G.hp and friends)
PIPES.update.around('shooter_bind_player', 1, function (next, rdt) { if (G) ENGINE.player.sync(G, RUN); return next(rdt); });

// ---- the game's HUD widgets (drawing exactly as before) ----
// These are the widgets specific to this game. Each is a HudWidget (shooter/hud/HudWidget.js). Most read G
// directly rather than the view, because they draw game-specific things (the boss, the chase) the view doesn't carry.

/**
 * WARNINGS — the big red "RELOAD" / "DUCK FOR COVER" flashes. They fade by real time (performance.now(), in
 * milliseconds), not game time, so they still fade during slow motion. G.wfT remembers when it last drew; the gap
 * is capped at 0.1 s so a long pause doesn't skip the whole fade.
 */
class WarnFlashWidget extends HudWidget {
  constructor() { super('warnFlash'); }
  draw(g, v, ui) {
    { const n = performance.now(); drawWarnFlash(g, Math.min(0.1, (n - (G.wfT || n)) / 1000)); G.wfT = n; }
  }
}
/** COMBO — the combo badge under the money ("Combo x3", "Combo lost"). Not shown at the shooting range. */
class ComboWidget extends HudWidget {
  constructor() { super('combo'); }
  visible(v) { return !G.range; }
  draw(g, v, ui) {
    drawComboBadge(g, 813, 82);
  }
}
/**
 * OUTLAWS LEFT — "Outlaws left: 7" (or "Boss incoming!" at 0) under the money, while outlaws are being cleared.
 * It moves down from y 78 to y 116 whenever the combo badge is showing, so the two never overlap.
 */
class OutlawsLeftWidget extends HudWidget {
  constructor() { super('outlawsLeft'); }
  draw(g, v, ui) {
    if (G.phase === 'clear' || G.phase === 'wait') {
      const left = Math.max(0, G.total - G.kills);
      outlined(g, left ? `Outlaws left: ${left}` : 'Boss incoming!', 886, cm() > 1 || (G.combo || 0) > 0 || (G.comboBreak || 0) > 0 ? 116 : 78, 15, '#fff8ec', 'right');
    }
  }
}
/**
 * BOSS BAR — the boss's health, shown during the boss fight.
 *  - Boss 7 (index 6, the train) gets a wide bar across the top, because the left side of that stage is busy.
 *  - Every other boss gets a tall bar down the left side with his name on top (one word per line; long words in
 *    smaller text). The red part shrinks from the top as he loses health.
 *  - The `if(false)` part is an old top-centre bar kept switched off. (A candidate to delete.)
 */
class BossBarWidget extends HudWidget {
  constructor() { super('boss'); }
  draw(g, v, ui) {
    const boss = G.boss && (G.phase === 'boss' || G.phase === 'done') ? G.boss : null;
    if (boss && boss.i === 6) {
      // Lily's bar runs across the top, in the gap between the hearts panel (ends at x 272) and the timer (starts at x 594)
      panel(g, 284, 10, 298, 50, '#9a1f18'); txt(g, boss.name, 433, 26, 15, '#4a2c14');
      rr(g, 300, 40, 266, 11, 5.5); g.fillStyle = '#ecd5c8'; g.fill();
      const f = boss.hp / boss.max; if (f > 0) { rr(g, 300, 40, Math.max(11, 266 * f), 11, 5.5); g.fillStyle = '#c0392b'; g.fill(); }
    }
    else if (boss) {
      rr(g, 12, 128, 72, 300, 20); g.fillStyle = '#fff8ec'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#9a1f18'; g.stroke();
      const ws = boss.name.split(' '); ws.forEach((w, k) => txt(g, w, 48, 146 + k * 15, w.length > 8 ? 11 : 13, '#4a2c14'));
      const by0 = 150 + ws.length * 15, bh = 414 - by0;   // the bar starts under the name and ends at y 414
      rr(g, 38, by0, 20, bh, 10); g.fillStyle = '#ecd5c8'; g.fill();
      const f = boss.hp / boss.max; if (f > 0) { rr(g, 38, by0 + bh * (1 - f), 20, Math.max(20, bh * f), 10); g.fillStyle = '#c0392b'; g.fill(); }
    }
    if (false) { panel(g, 300, 66, 360, 48, '#9a1f18'); txt(g, boss.name, 480, 81, 16, '#4a2c14'); rr(g, 320, 94, 320, 11, 5.5); g.fillStyle = '#ecd5c8'; g.fill(); const f = boss.hp / boss.max; if (f > 0) { rr(g, 320, 94, Math.max(11, 320 * f), 11, 5.5); g.fillStyle = '#c0392b'; g.fill(); } }
  }
}
/**
 * WEAPONS — the gun HUD at the bottom. In order of preference:
 *  1. a long gun is out: wHUD draws its first-person view and ammo pill (and returns true);
 *  2. touch screen (landscape): the touch gun panel;
 *  3. otherwise: the two six-shooter panels in the bottom corners, with their cylinders (A = left, D = right;
 *     a badge turns orange while its key is held).
 */
class WeaponPanelWidget extends HudWidget {
  constructor() { super('weapons'); }
  draw(g, v, ui) {
    if (typeof wHUD === 'function' && wHUD(g)) {}
    else if (TOUCH && !isPortrait()) drawTouchGuns(g);
    else {
      panel(g, 10, 434, 252, 96); panel(g, 698, 434, 252, 96);
      drawCyl(g, 58, 482, G.L, 'A', !!keys.KeyA, -1); drawCyl(g, 902, 482, G.R, 'D', !!keys.KeyD, 1);
    }
  }
}
/**
 * SITUATION — one message about what's happening, depending on the stage:
 *  - On a chase stage where you can kick up dust: the "Kickup Dust" meter on the right (fills up to Ready; while
 *    hiding in dust it shows how much hiding time is left).
 *  - On the train chase: the train meter on the right. The horse icon slides down as you fall behind (gap 0 =
 *    caught up, 1 = lost). Green / orange / red by distance, the distance in feet, an arrow for whether you're
 *    gaining (▲), losing (▼) or holding (■), "Hold W!" when you're losing ground, a big flashing "W to catch up!"
 *    when you're about to lose the train (under 3 s at this rate, or nearly at the end), and "Dodge!".
 *  - Otherwise, while in cover: "In cover · press W to pop out" (its height is this.y, so a mode can move it).
 */
class SituationWidget extends HudWidget {
  constructor(o = {}) { super('situation', { y: 410, ...o }); }
  draw(g, v, ui) {
    if (G.chase && chaseDust()) {
      // X, Y, PW, PH: the panel; m: the meter's fill (0 while hiding in dust).
      const X = 890, Y = 128, PW = 60, PH = 300, m = G.dustT > 0 ? 0 : G.dustM;
      panel(g, X, Y, PW, PH); sans(g, 'Kickup', X + PW / 2, Y + 16, 10, '#4a2c14', 'center', 800); sans(g, 'Dust', X + PW / 2, Y + 29, 10, '#4a2c14', 'center', 800); sans(g, 'Cooldown', X + PW / 2, Y + 42, 9, '#7a5a3a', 'center', 700);
      const bx = X + 18, bt = Y + 54, bh = PH - 96;
      rr(g, bx, bt, 24, bh, 10); g.fillStyle = '#efdcb8'; g.fill();
      if (G.dustT > 0) { const f = G.dustT / Math.max(0.01, G.dustDur); rr(g, bx, bt + bh - bh * f, 24, Math.max(10, bh * f), 10); g.fillStyle = '#b8c4d6'; g.fill(); }
      else if (m > 0.02) { rr(g, bx, bt + bh - bh * m, 24, Math.max(10, bh * m), 10); g.fillStyle = m >= 1 ? '#c49a5e' : '#d9b77e'; g.fill(); }
      // three little dust puffs at the bottom (golden when ready)
      for (let k = 0; k < 3; k++) { g.fillStyle = m >= 1 ? '#c49a5e' : '#9a8a78'; g.beginPath(); g.arc(X + 18 + k * 12, Y + PH - 24 - (k % 2) * 4, 7, 0, 7); g.fill(); }
      sans(g, G.dustT > 0 ? 'Hidden' : m >= 1 ? 'Ready' : Math.round(m * 100) + '%', X + PW / 2, Y + PH - 8, 10, '#4a2c14', 'center', 800);
    }
    else if (G.chase) {
      // gap: 0 caught up … 1 lost; rate: how fast the gap is growing (negative = closing); bt/bb: the bar's top and bottom.
      const c = G.chase, gap = Math.min(1, c.gap), rate = c.rate || 0, X = 896, Y = 140, PW = 54, PH = 286, bt = Y + 50, bb = Y + PH - 42, col = gap < 0.5 ? '#5a9a40' : gap < 0.75 ? '#e08a2b' : '#d6332a';
      panel(g, X, Y, PW, PH); g.imageSmoothingEnabled = false; g.drawImage(SP.p.engine, X + 5, Y + 10, 44, 24); sans(g, 'Train', X + PW / 2, Y + 42, 10, '#4a2c14', 'center', 800);
      rr(g, X + PW / 2 - 7, bt, 14, bb - bt, 7); g.fillStyle = '#efdcb8'; g.fill();
      const hy = bt + (bb - bt) * gap;   // the horse's height on the bar
      rr(g, X + PW / 2 - 7, hy, 14, Math.max(14, bb - hy), 7); g.fillStyle = col; g.fill();
      g.drawImage(SP.p.horseSide, X + PW / 2 - 15, hy - 12, 30, 19); sans(g, `${Math.round(gap * 400)} ft`, X + PW / 2, Y + PH - 24, 12, '#4a2c14', 'center', 800);
      const st = rate < -0.01 ? ['▲', '#5a9a40'] : rate > 0.01 ? ['▼', '#d6332a'] : ['■', '#7a5a3a']; sans(g, st[0], X + PW / 2, Y + PH - 10, 11, st[1], 'center', 800);
      if (rate > 0.01 && G.phase !== 'done') outlined(g, T('Hold W!'), X - 8, hy + 4, 16, '#d6332a', 'right');
      // ttl = "time to lose": seconds until the gap reaches 1 at the current rate (99 if not losing ground).
      const ttl = rate > 0.001 ? (1 - gap) / rate : 99; if (G.phase !== 'done' && (ttl < 3 || gap > 0.88) && (G.t * 4 % 2 < 1)) outlined(g, T('W to catch up!'), 480, 250, 54, '#d6332a');
      if (G.dodge > 0) outlined(g, 'Dodge!', 480, 430, 17, '#f2c94c');
    }
    else if (G.coverT > 0.6 && G.phase !== 'done') outlined(g, T('In cover · press W to pop out'), 480, this.y, 17, '#fff8ec');
  }
}
/**
 * STATUS AND CONTROLS — "Muted (M)" when the sound is off, "DEBUG" when a debug cheat is on (invincible, endless
 * ammo, endless Dead-eye), and the controls: the touch buttons on a touch screen, otherwise the pause button.
 */
class StatusAndControlsWidget extends HudWidget {
  constructor() { super('status'); }
  draw(g, v, ui) {
    if (muted) sans(g, 'Muted (M)', 942, 96, 12, '#fff8ec', 'right');
    if (DBG.unlocked && (DBG.inv || DBG.ammo || DBG.de)) outlined(g, 'DEBUG', 942, 110, 13, '#9fd0e8', 'right');
    if (TOUCH) drawTouchHUD(g); else drawPauseBtn(g);
  }
}

/** The campaign's HUD: every widget in drawing order (later ones are drawn on top). */
/** The play HUD, top to bottom in draw order. */
const GAME_HUD = new HudLayout();
for (const w of [new WarnFlashWidget(), new HealthBar(), new DeadEyeBar(), new StageTimer(), new ComboWidget(), new MoneyPanel(), new OutlawsLeftWidget(),
  new BossBarWidget(), new WeaponPanelWidget(), new SituationWidget(), new HintBanner(), new StatusAndControlsWidget()]) GAME_HUD.add(w);

/**
 * The view: the numbers the shared widgets draw from. One object reused every frame (making a new one each frame
 * would create 60 throwaway objects a second for the browser to clean up). hudView() refreshes it from G and RUN
 * (RUN = the whole run's state, which carries Dead-eye between stages).
 */
/** What the generic widgets read. */
const HUD_VIEW = { hp: 0, slow: false, touch: false, deadEyeBars: [0, 0], time: 0, t: 0, phase: '', score: 0, hint: '', hintT: 0 };
function hudView() { const v = HUD_VIEW; GAME_HUD.get('deadeye').enabled = deadEyeOn(); v.hp = G.hp; v.slow = !!G.slow; v.touch = TOUCH; v.deadEyeBars = deVals(RUN.deadeye); v.time = G.time; v.t = G.t; v.phase = G.phase; v.score = G.score; v.hint = G.hint; v.hintT = G.hintT; return v; }

if (window.__TESTMODE) Object.assign(window.__DGX, { GAME_HUD, PLAYER: () => ENGINE.player, Health, Invulnerable, Cover, WEAPON_DEFS, PIPES, eTop });

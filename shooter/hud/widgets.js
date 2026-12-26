import { HudWidget } from './HudWidget.js';
/**
 * THE SHARED HUD WIDGETS — pieces any mode can put in its HUD. Each says which view fields it reads.
 * (The widgets that are specific to this game, like the gun panels and combo badge, are in src/game/010_shooter-kit.js.)
 * All positions are on the 960 × 540 game screen.
 */

/**
 * HEALTH — the top-left panel: a heart with your hearts as a number, and a row of cells (red = left, pale = lost).
 * View: { hp }. `cells`: how many cells to show (12, the most hearts you can have).
 */
export class HealthBar extends HudWidget {
  constructor(o = {}) { super('health', { x: 10, y: 10, ...o }); this.cells = o.cells ?? 12; }
  draw(g, v, ui) {
    const x = this.x, y = this.y;
    ui.panel(g, x, y, 262, 58);
    // The heart, with the number on it.
    ui.heartPath(g, x + 32, y + 30, 0.9); g.fillStyle = '#d6332a'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#9a1f18'; g.stroke();
    ui.sans(g, String(v.hp), x + 32, y + 28, 20, '#ffffff', 'center', 800);
    // The cells, 15.2 px apart.
    for (let k = 0; k < this.cells; k++) { ui.rr(g, x + 68 + k * 15.2, y + 20, 11, 18, 3); g.fillStyle = k < v.hp ? '#d6332a' : '#e7d6bc'; g.fill(); }
  }
}

/**
 * DEAD-EYE — the blue meter under the hearts: an eye icon, the label, a bar for the part-filled bar, and a badge
 * with the number of full bars ("×2"). Turns dark blue while Dead-eye is running.
 * View: { deadEyeBars: [full bars, how full the next one is 0..1], slow: Dead-eye running?, touch: on a touch screen? }
 * `compact`: draw the narrow version instead (for screens with no room, like the Hotel's right-hand column).
 */
export class DeadEyeBar extends HudWidget {
  constructor(o = {}) { super('deadeye', { x: 10, y: 74, ...o }); this.compact = !!o.compact; }
  draw(g, v, ui) {
    const x = this.x, y = this.y;
    if (this.compact) return this.drawCompact(g, v, ui);
    ui.panel(g, x, y, 262, 46, v.slow ? '#24406e' : '#3f72c0');
    // The eye: a ring and a dot.
    g.beginPath(); g.arc(x + 26, y + 23, 11, 0, 7); g.lineWidth = 2.5; g.strokeStyle = '#3f72c0'; g.stroke();
    g.beginPath(); g.arc(x + 26, y + 23, 4.5, 0, 7); g.fillStyle = '#3f72c0'; g.fill();
    ui.txt(g, v.slow ? 'Dead-eye!' : v.touch ? 'Dead-eye · tap' : 'Dead-eye', x + 46, y + 14, 15, '#2f5a94', 'left');
    const [n, fr] = v.deadEyeBars;   // n = full bars, fr = the next bar's fill
    // The bar: pale track, then blue fill clipped to the rounded shape so the fill's end stays inside the corners.
    ui.rr(g, x + 46, y + 26, 150, 11, 5.5); g.fillStyle = '#c9d6ea'; g.fill();
    if (fr > 0) { g.save(); ui.rr(g, x + 46, y + 26, 150, 11, 5.5); g.clip(); g.fillStyle = '#3f72c0'; g.fillRect(x + 46, y + 26, 150 * fr, 11); g.restore(); }
    // The "×n" badge (paler blue at zero).
    ui.rr(g, x + 204, y + 10, 48, 26, 13); g.fillStyle = n > 0 ? '#3f72c0' : '#9fb8dc'; g.fill();
    ui.txt(g, '×' + Math.max(0, n), x + 228, y + 24, 16, '#ffffff');
  }
  /** The narrow version (116 × 64): label on top, bar in the middle, badge underneath. Same view fields. */
    drawCompact(g, v, ui) {
    const x = this.x, y = this.y, [n, fr] = v.deadEyeBars;
    ui.panel(g, x, y, 116, 64, v.slow ? '#24406e' : '#3f72c0'); ui.txt(g, v.slow ? 'Dead-eye!' : 'Dead-eye', x + 58, y + 15, 14, '#2f5a94');
    ui.rr(g, x + 10, y + 27, 96, 10, 5); g.fillStyle = '#c9d6ea'; g.fill();
    if (fr > 0) { g.save(); ui.rr(g, x + 10, y + 27, 96, 10, 5); g.clip(); g.fillStyle = '#3f72c0'; g.fillRect(x + 10, y + 27, 96 * fr, 10); g.restore(); }
    ui.rr(g, x + 34, y + 42, 48, 17, 8.5); g.fillStyle = n > 0 ? '#3f72c0' : '#9fb8dc'; g.fill();
    ui.txt(g, '×' + Math.max(0, n), x + 58, y + 51, 13, '#ffffff');
  }
}

/**
 * TIMER — the clock at the top ("1:23"). Under `low` seconds (20) it turns red and pulses: the text is slightly
 * bigger every other half-second (v.t × 2 % 2 < 1 flips between true and false twice a second).
 * Hidden once the stage is over. View: { time: seconds left, t: seconds since the stage began, phase }.
 */
export class StageTimer extends HudWidget {
  constructor(o = {}) { super('timer', { x: 594, y: 10, ...o }); this.low = o.low ?? 20; }
  visible(v) { return v.phase !== 'done'; }
  draw(g, v, ui) {
    const tl = Math.max(0, Math.ceil(v.time)), low = tl <= this.low;   // whole seconds left (rounded up, so it never shows 0:00 early)
    ui.panel(g, this.x, this.y, 128, 50, low ? '#d6332a' : '#7a4b22');
    // minutes : seconds, with the seconds always two digits ("1:05", not "1:5").
    ui.txt(g, `${Math.floor(tl / 60)}:${String(tl % 60).padStart(2, '0')}`, this.x + 64, this.y + 26, low && (v.t * 2 % 2 < 1) ? 30 : 28, low ? '#d6332a' : '#4a2c14');
  }
}

/**
 * MONEY — the top-right panel with the money earned. The text shrinks for big amounts so "$100,000" still fits.
 * View: { score }.
 */
export class MoneyPanel extends HudWidget {
  constructor(o = {}) { super('money', { x: 732, y: 10, ...o }); }
  draw(g, v, ui) { ui.panel(g, this.x, this.y, 162, 50); ui.txt(g, ui.money(Math.max(0, v.score)), this.x + 81, this.y + 26, v.score >= 100000 ? 14 : v.score >= 10000 ? 16 : 18, '#4a2c14'); }
}

/**
 * HINT — a dark banner with a tip ("Out of bullets! Press R..."). It shows while hintT (seconds left) is above 0,
 * and fades out during its last second (the see-through amount follows hintT once it's below 1).
 * View: { hint: the text, hintT: seconds left }. y is the banner's middle line.
 */
export class HintBanner extends HudWidget {
  constructor(o = {}) { super('hint', { x: 180, y: 132, ...o }); }
  visible(v) { return v.hintT > 0; }
  draw(g, v, ui) {
    g.globalAlpha = Math.min(1, v.hintT);
    const y = this.y;
    ui.rr(g, this.x, y - 16, 600, 32, 16); g.fillStyle = 'rgba(58,36,20,0.82)'; g.fill();
    ui.sans(g, v.hint, this.x + 300, y, 14, '#fff8ec', 'center', 600);
    g.globalAlpha = 1;   // back to fully solid for whatever draws next
  }
}

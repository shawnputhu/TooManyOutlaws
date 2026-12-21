import { HudWidget } from './HudWidget.js';

/** Heart with the number, and a row of cells. View: { hp }. */
export class HealthBar extends HudWidget {
  constructor(o = {}) { super('health', { x: 10, y: 10, ...o }); this.cells = o.cells ?? 12; }
  draw(g, v, ui) { const x = this.x, y = this.y;
    ui.panel(g, x, y, 262, 58); ui.heartPath(g, x + 32, y + 30, 0.9); g.fillStyle = '#d6332a'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#9a1f18'; g.stroke(); ui.sans(g, String(v.hp), x + 32, y + 28, 20, '#ffffff', 'center', 800);
    for (let k = 0; k < this.cells; k++) { ui.rr(g, x + 68 + k * 15.2, y + 20, 11, 18, 3); g.fillStyle = k < v.hp ? '#d6332a' : '#e7d6bc'; g.fill(); } }
}

/** Dead-eye meter. View: { deadEyeBars: [whole bars, fraction], slow, touch }. */
export class DeadEyeBar extends HudWidget {
  constructor(o = {}) { super('deadeye', { x: 10, y: 74, ...o }); this.compact = !!o.compact; }
  draw(g, v, ui) { const x = this.x, y = this.y;
    if (this.compact) return this.drawCompact(g, v, ui);
    ui.panel(g, x, y, 262, 46, v.slow ? '#24406e' : '#3f72c0');
    g.beginPath(); g.arc(x + 26, y + 23, 11, 0, 7); g.lineWidth = 2.5; g.strokeStyle = '#3f72c0'; g.stroke(); g.beginPath(); g.arc(x + 26, y + 23, 4.5, 0, 7); g.fillStyle = '#3f72c0'; g.fill();
    ui.txt(g, v.slow ? 'Dead-eye!' : v.touch ? 'Dead-eye · tap' : 'Dead-eye', x + 46, y + 14, 15, '#2f5a94', 'left');
    const [n, fr] = v.deadEyeBars;
    ui.rr(g, x + 46, y + 26, 150, 11, 5.5); g.fillStyle = '#c9d6ea'; g.fill(); if (fr > 0) { g.save(); ui.rr(g, x + 46, y + 26, 150, 11, 5.5); g.clip(); g.fillStyle = '#3f72c0'; g.fillRect(x + 46, y + 26, 150 * fr, 11); g.restore(); }
    ui.rr(g, x + 204, y + 10, 48, 26, 13); g.fillStyle = n > 0 ? '#3f72c0' : '#9fb8dc'; g.fill(); ui.txt(g, '×' + Math.max(0, n), x + 228, y + 24, 16, '#ffffff'); }
  /** A narrow version (116 × 64) for screens with no room for the full bar, such as the Hotel's right-hand column. */
  drawCompact(g, v, ui) { const x = this.x, y = this.y, [n, fr] = v.deadEyeBars;
    ui.panel(g, x, y, 116, 64, v.slow ? '#24406e' : '#3f72c0'); ui.txt(g, v.slow ? 'Dead-eye!' : 'Dead-eye', x + 58, y + 15, 14, '#2f5a94');
    ui.rr(g, x + 10, y + 27, 96, 10, 5); g.fillStyle = '#c9d6ea'; g.fill(); if (fr > 0) { g.save(); ui.rr(g, x + 10, y + 27, 96, 10, 5); g.clip(); g.fillStyle = '#3f72c0'; g.fillRect(x + 10, y + 27, 96 * fr, 10); g.restore(); }
    ui.rr(g, x + 34, y + 42, 48, 17, 8.5); g.fillStyle = n > 0 ? '#3f72c0' : '#9fb8dc'; g.fill(); ui.txt(g, '×' + Math.max(0, n), x + 58, y + 51, 13, '#ffffff'); }
}

/** Countdown clock; turns red and pulses under `low` seconds. View: { time, t, phase }. */
export class StageTimer extends HudWidget {
  constructor(o = {}) { super('timer', { x: 594, y: 10, ...o }); this.low = o.low ?? 20; }
  visible(v) { return v.phase !== 'done'; }
  draw(g, v, ui) { const tl = Math.max(0, Math.ceil(v.time)), low = tl <= this.low; ui.panel(g, this.x, this.y, 128, 50, low ? '#d6332a' : '#7a4b22');
    ui.txt(g, `${Math.floor(tl / 60)}:${String(tl % 60).padStart(2, '0')}`, this.x + 64, this.y + 26, low && (v.t * 2 % 2 < 1) ? 30 : 28, low ? '#d6332a' : '#4a2c14'); }
}

/** Money this stage. View: { score }. */
export class MoneyPanel extends HudWidget {
  constructor(o = {}) { super('money', { x: 732, y: 10, ...o }); }
  draw(g, v, ui) { ui.panel(g, this.x, this.y, 162, 50); ui.txt(g, ui.money(Math.max(0, v.score)), this.x + 81, this.y + 26, v.score >= 100000 ? 14 : v.score >= 10000 ? 16 : 18, '#4a2c14'); }
}

/** A hint banner that fades out. View: { hint, hintT }. */
export class HintBanner extends HudWidget {
  constructor(o = {}) { super('hint', { x: 180, y: 132, ...o }); }
  visible(v) { return v.hintT > 0; }
  draw(g, v, ui) { g.globalAlpha = Math.min(1, v.hintT); const y = this.y; ui.rr(g, this.x, y - 16, 600, 32, 16); g.fillStyle = 'rgba(58,36,20,0.82)'; g.fill(); ui.sans(g, v.hint, this.x + 300, y, 14, '#fff8ec', 'center', 600); g.globalAlpha = 1; }
}

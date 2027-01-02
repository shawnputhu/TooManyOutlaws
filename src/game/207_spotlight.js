/* ---------- The spotlight: pointing at one thing on screen (Jan 2) ----------
   Reusable for any tutorial: the screen dims except for a hole round the thing being talked about, with a gold frame that
   snaps onto it and breathes. aim(r) moves it ({ x, y, w, h }, or null for none); it glides from the last thing to the next,
   so your eye is led there. draw(g) goes on top of the picture and under the speech bubble. */
class Spotlight {
  constructor() { this.now = null; this.want = null; this.k = 0; this.t = 0; }
  aim(r) { if (r && !this.now) this.now = { x: r.x - 60, y: r.y - 60, w: r.w + 120, h: r.h + 120 }; this.want = r || null; }   // the first one starts wide and closes in
  update(dt) { this.t += dt; this.k = clamp(this.k + (this.want ? dt : -dt) * 6, 0, 1); if (this.want && this.now) { const q = 1 - Math.exp(-dt * 14); for (const a of ['x', 'y', 'w', 'h']) this.now[a] += (this.want[a] - this.now[a]) * q; } else if (!this.k) this.now = null; }
  draw(g) {
    if (!this.now || !this.k) return; const p = 2 + Math.sin(this.t * 6) * 2, { x, y, w, h } = this.now, X = x - p, Y = y - p, W2 = w + p * 2, H2 = h + p * 2, L = Math.min(22, W2 / 3, H2 / 3);
    g.save(); g.fillStyle = `rgba(20,12,6,${0.6 * this.k})`; g.beginPath(); g.rect(0, 0, 960, 540); g.roundRect(X, Y, W2, H2, 12); g.fill('evenodd'); g.globalAlpha = this.k; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [c, lw] of [['#3a2414', 9], ['#f2c94c', 5]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (const [cx, cy, dx, dy] of [[X, Y, 1, 1], [X + W2, Y, -1, 1], [X + W2, Y + H2, -1, -1], [X, Y + H2, 1, -1]]) { g.moveTo(cx + dx * L, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * L); } g.stroke(); } g.restore();   // four gold corners, like the ones on an early shot
  }
}

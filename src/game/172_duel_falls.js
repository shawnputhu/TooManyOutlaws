/* ---------- How a shot man reacts and falls (Jan 2) ----------
   Each man in a duel takes the hit, loses his hat, and falls one of three ways. It works on any of the small duel sprites:
   his own picture is cut into three pieces (hat, body, legs) and posed on a tiny grid the size of his own pixels, then
   blown up. Nothing is smoothed, so it stays real pixel art at every angle.
     back    knocked off his feet: he tips over his boots and bounces
     knees   he drops to his knees, sways, then pitches over
     spin    the bullet whips him round before he goes down
   René has his own drawn frames (arBigMan, 170_high_noon.js) but follows the same choice of direction. */

/**
 * The poses. Each: [when, in seconds since the hit, { a: how far over he is in degrees, kneel: 1 = on his knees,
 * up: pixels off the ground, wide: his width (1 = facing you, 0.3 = side on, −1 = turned round), dx: how far he's been
 * pushed, hat: [across, up, quarter turns], arms: 1 = flung up }]. "Across" always means the way he's falling.
 * Anticipation first (the jerk), then slow to fast, then a bounce; the hat flies on its own arc and lands after him.
 */
const FALL_CLIPS = {
  back: [[0, { a: -7, hat: [0, 15, 0], arms: 1 }], [0.05, { a: 9, hat: [3, 20, 0], arms: 1 }], [0.11, { a: 26, hat: [8, 24, 1], arms: 1 }], [0.17, { a: 48, hat: [14, 23, 2], arms: 1 }], [0.22, { a: 72, hat: [20, 18, 3] }], [0.27, { a: 90, hat: [24, 11, 0] }], [0.33, { a: 84, up: 2, hat: [26, 5, 0] }], [0.4, { a: 90, hat: [27, 2, 0] }], [0.46, { a: 90, hat: [27, 0, 0] }]],
  knees: [[0, { a: -6, hat: [0, 15, 0], arms: 1 }], [0.06, { a: 5, hat: [-3, 20, 0] }], [0.12, { a: 0, kneel: 1, hat: [-7, 20, 3] }], [0.18, { a: 3, kneel: 1, hat: [-10, 14, 2] }], [0.26, { a: 0, kneel: 1, hat: [-12, 5, 0] }], [0.34, { a: -3, kneel: 1, hat: [-12, 0, 0] }], [0.44, { a: 4, kneel: 1, hat: [-12, 0, 0] }], [0.52, { a: 20, kneel: 1, hat: [-12, 0, 0] }], [0.58, { a: 48, kneel: 1, hat: [-12, 0, 0] }], [0.63, { a: 90, hat: [-12, 0, 0] }], [0.69, { a: 86, up: 1, hat: [-12, 0, 0] }], [0.75, { a: 90, hat: [-12, 0, 0] }]],
  spin: [[0, { a: -6, hat: [0, 15, 0], arms: 1 }], [0.05, { wide: 0.45, dx: 1, hat: [3, 20, 1], arms: 1 }], [0.1, { wide: -1, dx: 2, hat: [7, 24, 2], arms: 1 }], [0.15, { wide: -0.45, dx: 3, hat: [12, 24, 3], arms: 1 }], [0.2, { wide: 1, a: 8, dx: 4, hat: [17, 20, 0] }], [0.26, { a: 30, dx: 4, hat: [22, 13, 1] }], [0.31, { a: 60, dx: 4, hat: [26, 5, 2] }], [0.36, { a: 90, dx: 5, hat: [28, 0, 0] }], [0.42, { a: 85, up: 1, dx: 5, hat: [28, 1, 0] }], [0.48, { a: 90, dx: 5, hat: [29, 0, 0] }]],
};
/** When each fall hits the ground (seconds after the hit): the thud and the dust. */
const AR_LAND = { back: 0.27, knees: 0.63, spin: 0.36 };
/**
 * Which way and how a man falls: away from whoever shot him, so you can see where the shot came from. by = the outlaw who
 * fired, or null for you; then he falls away from the middle, clear of your own gun. Near an edge he falls inwards.
 */
function arFallOf(sim, m, by) {
  const dir = m.x < 150 ? 1 : m.x > 810 ? -1 : by ? (m.x >= by.x ? 1 : -1) : m.x < 480 ? -1 : 1;
  return { dir, clip: by ? (m.i % 2 ? 'spin' : 'back') : ['back', 'knees', 'spin'][(m.i + sim.log.length) % 3] };
}
/** The dust a body throws up. (x, y) = where he landed, px = the size of one pixel, k = seconds since he landed. */
function fallDust(g, x, y, px, k) {
  if (k < 0 || k > 0.5) return; const q = k / 0.5, n = Math.max(1, Math.round(px));
  for (let i = 0; i < 14; i++) { if (i / 14 > 1.15 - q) continue; const s = i % 2 ? 1 : -1, d = (3 + (i * 5) % 11) * (0.35 + q), h = ((i * 7) % 5) * Math.sin(Math.min(1, q * 1.6) * Math.PI) + 0.5; g.fillStyle = i % 3 ? '#e4c592' : '#c9a36c'; g.fillRect(Math.round((x + s * d * px) / n) * n, Math.round((y - h * px) / n) * n, n * (i % 4 ? 1 : 2), n); }
}
const DUEL_FALL = {
  parts: new Map(),      // a sprite's cut-out pieces, kept once made
  stage: null,           // the little canvas he's posed on: 76 × 40 of his pixels, his boots at (38, 38)
  /** Cuts a duel sprite into hat, body (with a hatless head) and legs. W21K = how many dots one of its pixels is across. */
  cut(sp) {
    if (this.parts.has(sp)) return this.parts.get(sp); const K = W21K, hatTo = W21OY + 3, legsAt = W21OY + 13, piece = (y0, y1, fn) => { const c = document.createElement('canvas'); c.width = 12 * K; c.height = (y1 - y0) * K; const g = c.getContext('2d'); g.drawImage(sp, 0, -y0 * K); if (fn) fn(g); return c; };
    const p = { hat: piece(0, hatTo), body: piece(hatTo - 1, legsAt, g => { g.clearRect(0, 0, 12 * K, K); g.fillStyle = '#4a2c14'; g.fillRect(3 * K, 0, 6 * K, K); }), legs: piece(legsAt, W21OY + 18), hatH: hatTo, bodyH: legsAt - hatTo + 1, legH: W21OY + 18 - legsAt };   // (the row under the hat becomes his hair)
    this.parts.set(sp, p); return p;
  },
  /** Draws him, k seconds after the hit. (x, foot) = where he stood, s = his size, fall = arFallOf's answer, sleeve = his shirt colour. */
  draw(g, sp, x, foot, s, k, fall, sleeve) {
    const K = W21K, clip = FALL_CLIPS[fall.clip], p = this.cut(sp), W = 76, H = 40; let pose = clip[0][1]; for (const [at, q] of clip) if (k >= at) pose = q; const last = k >= clip[clip.length - 1][0];
    if (!this.stage) { this.stage = document.createElement('canvas'); this.stage.width = W * K; this.stage.height = H * K; } const c = this.stage.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W * K, H * K); c.imageSmoothingEnabled = false;
    const { a = 0, kneel = 0, up = 0, wide = 1, dx = 0, hat, arms } = pose, lie = Math.sin(a * Math.PI / 180), cx = 38 * K, cy = 38 * K;
    c.save(); c.translate(cx + dx * K, cy - up * K - lie * 3.5 * K); c.rotate(a * Math.PI / 180); c.scale(wide, 1);      // lie: as he goes flat, lift him by half his thickness so he rests on the ground
    const legH = kneel ? 2 : p.legH, top = -legH * K - p.bodyH * K;
    if (kneel) { c.fillStyle = '#3a2c22'; c.fillRect(-4 * K, -2 * K, 8 * K, 2 * K); c.fillStyle = '#2b1d14'; c.fillRect(-6 * K, -K, 2 * K, K); } else c.drawImage(p.legs, -6 * K, -p.legH * K);                       // kneeling: folded thighs, a boot behind
    c.drawImage(p.body, -6 * K, top);
    const arm = (ax, side) => { const y = top + 5 * K; c.fillStyle = sleeve; if (arms) { c.fillRect(ax, y - 3 * K, K, 4 * K); c.fillStyle = '#e8b48a'; c.fillRect(ax + side * K * 0.5, y - 4 * K, K, K); } else { c.fillRect(ax, y, K, 4 * K); c.fillStyle = '#e8b48a'; c.fillRect(ax, y + 4 * K, K, K); } }; arm(3 * K, 1); if (arms) arm(-5 * K, -1);   // flung up at the hit, then limp
    c.restore();
    { c.save(); c.translate(cx + hat[0] * K, cy - (hat[1] + p.hatH / 2) * K); c.rotate(hat[2] * Math.PI / 2); c.drawImage(p.hat, -6 * K, -p.hatH * K / 2); c.restore(); }                                                  // quarter turns only, so the hat's pixels stay whole
    if (k > 0.04) { const q = Math.min(1, (k - 0.04) / 0.3), gx = cx - (4 + q * 7) * K, gy = cy - (9 * (1 - q * q)) * K - K; c.fillStyle = '#4a4f56'; c.fillRect(gx, gy, 3 * K, K); c.fillStyle = '#6e4420'; c.fillRect(gx + 2 * K, gy, K, 2 * K - (q === 1 ? K : 0)); }   // his gun drops on the other side
    if (k < 0.05) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,248,225,0.75)'; c.fillRect(0, 0, W * K, H * K); c.globalCompositeOperation = 'source-over'; }                                                             // the flash of the hit
    g.save(); g.imageSmoothingEnabled = false; if (a > 60) { g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(x + fall.dir * 8 * s, foot, 11 * s, 1.2 * s, 0, 0, 7); g.fill(); }
    g.translate(x, foot); g.scale(fall.dir, 1); g.drawImage(this.stage, -38 * s, -38 * s, W * s, H * s); g.restore(); if (!last || k < 2) fallDust(g, x + fall.dir * 8 * s, foot, s, k - AR_LAND[fall.clip]);
  },
};

/* ---------- The revolver shot, with its echo (rev. 6, Jan 2) ----------
   One shared sound for High Noon's duels, Baxter's tutorial and "A Dozen 'Til You Drop". It's worked out number by number
   in code (nothing to download), once, and then just played, so a fast string of shots costs nothing.

   Why rev. 5 didn't sound like a gun: its parts were gentle (a smooth hiss, and a pure falling note that hummed "boom").
   A real shot is one violent instant and then the PLACE answering it:
     1. the SLAP: a pressure wave that jumps up and straight down again in two thousandths of a second;
     2. the BLAST: a burst of noise, bright for an instant and then quickly dull, nearly gone in a tenth of a second;
     3. the THUMP: low rumble under it (noise, not a note, so it doesn't hum);
     4. the ECHOES: the same bang coming back off each side of the street, later, duller, smeared, left then right;
     5. the TAIL: a fading wash as it rolls away between the buildings. */

/** The kinds of shot. canyon is the one High Noon uses (Shawn's pick, Jan 2); near is the shorter street echo. hit = how loud the bang itself is · dull = how muffled (1 = right here) · echoes = [seconds later,
 *  loudness, brightness in Hz, which side (−1 left … 1 right)] · tail / roll = how loud the wash is and how long it lasts. */
const SHOT_KINDS = {
  near: { hit: 1, dull: 1, tail: 0.07, roll: 0.5, echoes: [[0.19, 0.55, 2600, -0.7], [0.34, 0.42, 1900, 0.8], [0.56, 0.26, 1300, -0.4], [0.86, 0.15, 850, 0.5], [1.2, 0.05, 600, -0.2]] },
  far: { hit: 0.5, dull: 0.42, tail: 0.1, roll: 0.9, echoes: [[0.21, 0.42, 1800, 0.7], [0.45, 0.36, 1300, -0.8], [0.8, 0.26, 950, 0.5], [1.25, 0.17, 700, -0.5], [1.8, 0.1, 520, 0.3]] },
  canyon: { hit: 1, dull: 1, tail: 0.09, roll: 0.95, echoes: [[0.26, 0.6, 2400, -0.8], [0.5, 0.48, 1800, 0.8], [0.85, 0.34, 1300, -0.5], [1.3, 0.22, 900, 0.6], [1.8, 0.09, 650, -0.3], [2.4, 0.05, 480, 0.3]] },
};
/**
 * revolverWave: works the shot out. rate = samples a second, K = a row of SHOT_KINDS, seed = which of the slightly
 * different takes this is. Returns [left, right], lists of numbers from −1 to 1.
 */
function revolverWave(rate, K, seed) {
  let s = (seed * 7919 + 13) >>> 0; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2147483648 - 1; };   // its own dice, so it never disturbs the game's
  const soft = hz => 1 - Math.exp(-2 * Math.PI * hz / rate), n = Math.floor(rate * 0.4), bang = new Float32Array(n);            // soft: how fast a smoothing filter follows at that brightness
  let a = 0, b = 0, c = 0, d = 0, ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate, w = rnd(), f = soft((650 + 11000 * Math.exp(-t / 0.016)) * K.dull); a += (w - a) * f; b += (a - b) * f;   // the blast: noise through a filter that closes fast
    c += (w - c) * soft(190); d += (c - d) * soft(190); ph += 2 * Math.PI * (58 + 70 * Math.exp(-t / 0.03)) / rate;              // the thump: low noise and a short falling knock
    const slap = t < 0.0022 ? 1 - 2 * t / 0.0022 : 0, blast = b * (2.6 * Math.exp(-t / 0.011) + 1.0 * Math.exp(-t / 0.03) + 0.1 * Math.exp(-t / 0.08));
    bang[i] = Math.tanh(1.9 * (slap * 1.1 * K.dull + blast + d * 9 * Math.exp(-t / 0.04) + Math.sin(ph) * 0.55 * Math.exp(-t / 0.035))) * Math.min(1, t / 0.0002);   // tanh squashes the loudest peaks, like a microphone being overwhelmed
  }
  const last = K.echoes[K.echoes.length - 1][0], N = Math.floor(rate * (last + 0.5 + K.roll * 3)), out = [new Float32Array(N), new Float32Array(N)];
  const add = (at, src, l, r) => { const o = Math.floor(at * rate); for (let i = 0; i < src.length && o + i < N; i++) { out[0][o + i] += src[i] * l; out[1][o + i] += src[i] * r; } };
  add(0, bang, K.hit, K.hit);
  for (const [at, loud, hz, side] of K.echoes) {
    const e = new Float32Array(n); let x = 0, y = 0; const f = soft(hz); for (let i = 0; i < n; i++) { x += (bang[i] - x) * f; y += (x - y) * f; e[i] = y; }
    for (let k = 0; k < 14; k++) { const g = loud * 0.5 * (1 - k / 20) * (rnd() > 0 ? 1 : -1); add(at + (k ? (rnd() + 1) * 0.022 * (1 + at) : 0), e, g * (1 - Math.max(0, side) * 0.75), g * (1 + Math.min(0, side) * 0.75)); }   // a wall isn't flat: many small copies, a hair apart
  }
  for (const ch of out) { let x = 0, y = 0; for (let i = 0; i < N; i++) { const t = i / rate, f = soft(350 + 2400 * Math.exp(-t / 0.4)); x += (rnd() - x) * f; y += (x - y) * f; ch[i] += y * K.tail * 3 * Math.min(1, t / 0.06) * Math.exp(-t / K.roll); } }
  let top = 0; for (const ch of out) for (const v of ch) top = Math.max(top, Math.abs(v)); for (const ch of out) for (let i = 0; i < N; i++) ch[i] *= 0.97 / top * (i > N - 2000 ? (N - i) / 2000 : 1); return out;
}
/** The takes, made once per kind (three each, so a string of shots doesn't sound like a machine), and the limiter they share. */
const SHOT_TAKES = { made: {}, next: 0, out: null };
function shotTakes(a, kind) {
  return SHOT_TAKES.made[kind] || (SHOT_TAKES.made[kind] = [1, 2, 3].map(seed => { const w = revolverWave(a.sampleRate, SHOT_KINDS[kind], seed + kind.length * 10), b = a.createBuffer(2, w[0].length, a.sampleRate); b.getChannelData(0).set(w[0]); b.getChannelData(1).set(w[1]); return b; }));
}
/** Makes the takes ahead of time, so the first shot of a duel isn't late. */
function gunshotLoad() { const a = audio(); if (a) try { shotTakes(a, 'canyon'); shotTakes(a, 'far'); } catch (e) { /* made when first needed instead */ } }
/** Fires the sound. vol: 0 to 1. opt.far = an outlaw's shot, further off; opt.kind = one of SHOT_KINDS by name. */
function gunshot(vol, opt) {
  const a = audio(); if (!a || muted) return; opt = opt || {};
  try {
    if (!SHOT_TAKES.out) { const c = a.createDynamicsCompressor(); c.threshold.value = -6; c.ratio.value = 12; c.attack.value = 0.001; c.release.value = 0.12; c.connect(busOut('sfx')); SHOT_TAKES.out = c; }   // keeps several shots at once from crackling
    const list = shotTakes(a, opt.kind || (opt.far ? 'far' : 'canyon')), s = a.createBufferSource(), g = a.createGain(), k = SHOT_TAKES.next++; s.buffer = list[k % list.length]; s.playbackRate.value = [1, 0.97, 1.03, 0.985][k % 4];
    g.gain.value = (vol == null ? 1 : vol) * 0.9; s.connect(g); g.connect(SHOT_TAKES.out); s.start();
  } catch (e) { /* no sound is better than a stopped game */ }
}

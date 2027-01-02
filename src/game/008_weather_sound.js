/* ---------- Wind and dust, as sound (Jan 2) ----------
   Reusable: WIND.set(level) sets how hard it blows (0 = still), WIND.step(dt) keeps it going, and it throws in a gust every
   few seconds. Three layers of one looping noise, each through its own filter:
     the RUMBLE   low and steady: air moving over open ground
     the HOWL     a narrow band that wanders up and down, rising in a gust: wind round the corners of buildings
     the DUST     thin, bright and grainy, heard only in a gust: sand hissing along the street and ticking on wood
   WIND.gust says how far through a gust we are (0 to 1, or −1 for none), so a picture can blow dust at the same moment. */
class WindSound {
  constructor() { this.level = 0; this.wait = 3; this.gust = -1; this.n = null; this.pick = 0; }
  /** Builds the loop and its three filters, once. */
  make(a) {
    const len = a.sampleRate * 5, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0); let s = 99, lp = 0, tick = 0; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2147483648 - 1; };
    for (let i = 0; i < len; i++) { const w = rnd(); lp += (w - lp) * 0.06; if (rnd() > 0.9994) tick = 1; tick *= 0.985; d[i] = lp * 2.4 + w * (0.16 + tick * 0.7); }      // mostly soft noise; `tick` is a grain of sand hitting something
    for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[len - 2000 + i] * (1 - k); }                                                              // blend the ends so the loop has no click
    const src = a.createBufferSource(); src.buffer = b; src.loop = true; src.loopEnd = (len - 2000) / a.sampleRate; const lay = (type, hz, q) => { const f = a.createBiquadFilter(), g = a.createGain(); f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0; src.connect(f); f.connect(g); g.connect(busOut('sfx')); return { f, g }; };
    this.n = { rumble: lay('lowpass', 210, 0.5), howl: lay('bandpass', 430, 2.2), dust: lay('highpass', 3600, 0.6) }; src.start();
  }
  /** How hard it's blowing: 0.05 is a breeze. Going to 0 is quick: the held breath before a draw. */
  set(level) { if (level === this.level) return; this.level = level; if (!level) this.gust = -1; this.mix(level ? 0.7 : 0.08); }
  /** Sets the layers for right now. soft = seconds to get there. */
  mix(soft) {
    const a = audio(); if (!a) return; try { if (!this.n) { if (!this.level) return; this.make(a); }
      const k = this.gust < 0 ? 0 : Math.sin(Math.PI * this.gust), v = muted ? 0 : this.level, t = a.currentTime, N = this.n, to = (p, x) => p.setTargetAtTime(x, t, soft);
      to(N.rumble.g.gain, v * 2.2 * (1 + k)); to(N.howl.g.gain, v * 2.4 * (0.55 + k * 1.5)); to(N.dust.g.gain, v * 3.2 * k); to(N.howl.f.frequency, 380 + k * 420 + 60 * Math.sin(t * 0.7)); } catch (e) { /* the scene plays on without wind */ }
  }
  step(dt) {
    if (!this.level) return; const was = this.gust;
    if (this.gust >= 0) { this.gust += dt / 2.6; if (this.gust >= 1) { this.gust = -1; this.wait = [4.2, 6.5, 5.1, 7.8][this.pick++ % 4]; } } else if ((this.wait -= dt) <= 0) this.gust = 0;   // a gust lasts 2.6 s
    this.soon = (this.soon || 0) - dt; if (this.soon <= 0 || (was >= 0) !== (this.gust >= 0)) { this.soon = 0.12; this.mix(0.18); }
  }
}
const WIND = new WindSound();

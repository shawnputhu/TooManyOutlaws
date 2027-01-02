/* ==========================================================================================================
   THE DUEL MAKER: duels from a short code, and how hard they are (DRAFT, Jan 2, 2027)
     dealDuel     makes a duel's men from dice: how many, which eyes, and how hot it is. Endless uses it too.
     DuelCode     a whole duel as eight letters, like DG-7KQ2-M4XA. The same code always makes exactly the same duel.
     DuelRater    has the practice bots (182) play a duel a few at a time, so the game never freezes, and gives it 1 to 5 skulls.
     DuelSearch   deals and rates duels until one is as hard as you asked for. One that can't be won is never offered.
   ========================================================================================================== */

/** Names for made-up outlaws. */
const DUEL_NAMES = ['Hank', 'Dusty', 'Slim', 'Rufus', 'Clem', 'Lefty', 'Ezra', 'Boone', 'Mose', 'Otis', 'Gus', 'Virgil', 'Ike', 'Dell', 'Jasper', 'Wick', 'Nails', 'Tiny', 'Moe', 'Cousin Ray', 'Two-Bit', 'Red Cal', 'Big Abe', 'Quill'];
/** The four kinds of eyes, in the order the code stores them. */
const DUEL_EYES = ['sad', 'wide', 'squint', 'angry'];

/**
 * Deals a duel. R = the dice (soRand), n = how many men, eyes = which kinds may turn up, heat = 0 (gentle) to 1 (fierce).
 * Heat makes the quickest man quicker, lets more of the others be quick too, and starts everyone more nervous. (The bots showed that
 * one quick man among slow ones is easier than everybody being the same, because you get time after his shot.)
 */
function dealDuel(R, n, eyes, heat) {
  const pick = a => a[Math.floor(R() * a.length)], mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const names = mix(DUEL_NAMES), cols = new Set(), spots = [], grid = mix(AR_GRID); for (const p of grid) if (spots.length < n && (n > 5 || !cols.has(p.c))) { spots.push(p.id); cols.add(p.c); }   // up to five men, everyone gets his own column, so nobody hides behind a friend
  spots.sort((a, b) => a - b); const fast = Math.floor(R() * n), men = spots.map((spot, i) => ({ n: names[i], spot, e: pick(eyes), sp: SO_SK[i === fast ? Math.min(5, 2 + Math.round(heat * 3)) : Math.min(5, Math.floor(R() * (0.8 + heat * (n < 6 ? 5 : 3.6))))] }));
  men.forEach((m, i) => { if (m.e !== 'angry' || m.g != null) return; if (R() < 0.18) { m.g = AR_YOU; return; } const free = men.map((o, k) => k).filter(k => k !== i), foe = free.filter(k => men[k].e === 'angry' && men[k].g == null), k = pick(foe.length ? foe : free); m.g = k; if (men[k].e === 'angry' && men[k].g == null) men[k].g = i; });   // a grudge usually runs both ways
  return { men, tension: n > 6 ? 11 : n > 3 ? 9 : 8, start: Math.round((0.05 + (n < 4 ? 0.65 : n < 6 ? 0.45 : 0.2) * heat) * 100) / 100 }; }   // with few men the only way to make it hard is less time, so they start more nervous

/** The letters codes are made of: no I, L, O or U, so nobody mixes them up with 1, 0 or V. */
const CODE_ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
/** Turns a number into len letters, and back (null if there's a letter that can't be in a code). */
const toLetters = (v, len) => { let s = ''; for (let i = 0; i < len; i++) { s = CODE_ABC[Number(v & 31n)] + s; v >>= 5n; } return s; };
const fromLetters = t => { let v = 0n; for (const c of t.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1')) { const k = CODE_ABC.indexOf(c); if (k < 0) return null; v = (v << 5n) | BigInt(k); } return v; };
/**
 * DuelCode: a duel's recipe { n, eyes, heat (0-15), diff, seed } packed into 40 bits = 8 letters. In order: 2 bits for the code's version,
 * 4 how many men, 4 which eyes, 4 heat, 2 difficulty, 20 the dice's seed, and 4 that check for typing mistakes.
 */
const DuelCode = {
  check(v) { let c = 0n; for (let k = v; k > 0n; k >>= 4n) c = (c * 3n + (k & 15n) + 1n) & 15n; return c; },
  write(r) { let v = 1n; for (const [x, bits] of [[r.n, 4], [DUEL_EYES.reduce((m, e, i) => m | (r.eyes.includes(e) ? 1 << i : 0), 0), 4], [r.heat, 4], [SO_DK.indexOf(r.diff), 2], [r.seed, 20]]) v = (v << BigInt(bits)) | BigInt(x); const s = toLetters((v << 4n) | this.check(v), 8); return `DG-${s.slice(0, 4)}-${s.slice(4)}`; },
  /** Reads a typed code. Returns the recipe, or null if it isn't one. */
  read(t) { const s = String(t || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^DG/, ''); if (s.length !== 8) return null; let v = fromLetters(s); if (v == null) return null; if (this.check(v >> 4n) !== (v & 15n)) return null; v >>= 4n; const take = b => { const x = Number(v & ((1n << BigInt(b)) - 1n)); v >>= BigInt(b); return x; };
    const seed = take(20), diff = SO_DK[take(2)], heat = take(4), mask = take(4), n = take(4); if (v !== 1n || !diff || !mask || n < 2 || n > 12) return null; return { n, eyes: DUEL_EYES.filter((e, i) => mask & (1 << i)), heat, diff, seed }; },
  /** The duel a recipe makes. */
  deal(r) { return dealDuel(soRand(r.seed * 7 + 3), r.n, r.eyes, r.heat / 15); } };

/** Skulls for how often a good player wins (0 to 1): 1 easy … 5 brutal, 6 = can't fairly be won. */
const skullsFor = w => w >= 0.8 ? 1 : w >= 0.62 ? 2 : w >= 0.45 ? 3 : w >= 0.27 ? 4 : w >= 0.05 ? 5 : 6;
const SKULL_WORDS = ['', 'Easy', 'Fair', 'Tricky', 'Hard', 'Brutal', 'Unfair'];
/** DuelRater: bots play the duel `want` times, a few each frame. Half play fast, half wait for the outlaws to shoot each other; the better half counts. */
class DuelRater {
  constructor(duel, diff, want) { Object.assign(this, { duel, diff: diff === 'buckaroo' ? 'pilgrim' : diff, want, n: 0, won: [0, 0] }); }   // nothing can hurt you on Buckaroo, so it's rated as Pilgrim
  /** Plays k more duels. Returns true once it's finished. */
  step(k) { for (; k > 0 && this.n < this.want; k--) { const side = this.n % 2; if (botDuel(this.duel, this.diff, this.n * 7919 + 11, side ? 'wise' : 'usual').win) this.won[side]++; this.n++; } return this.n >= this.want; }
  get win() { return Math.max(...this.won) / Math.max(1, Math.floor(this.n / 2)); }
  get skulls() { return skullsFor(this.win); }
}
/** DuelSearch: looks for a duel of a wanted skull rating. ask = { n, eyes, skulls, diff }. Each frame call step(); when it returns true, `found` is the recipe, with its win rate and skulls. */
class DuelSearch {
  constructor(ask, seed) { this.ask = ask; this.R = soRand(seed); this.heat = (ask.skulls - 1) / 4; this.tries = 0; this.best = null; this.found = null; this.deal(); }
  deal() { this.tries++; const a = this.ask; this.r = { n: a.n, eyes: a.eyes, diff: a.diff, heat: Math.round(clamp(this.heat, 0, 1) * 15), seed: Math.floor(this.R() * 1048576) }; this.rater = new DuelRater(DuelCode.deal(this.r), a.diff, 24); }
  step(k) {
    if (this.found) return true; if (!this.rater.step(k)) return false; const q = this.rater, s = q.skulls, off = Math.abs(s - this.ask.skulls);
    const again = () => { this.heat = clamp(this.heat + (s > this.ask.skulls ? -0.09 : s < this.ask.skulls ? 0.09 : 0), 0, 1); this.deal(); return false; };   // too hard → cooler dice, too easy → hotter, then deal again
    if (q.want === 24) { if (off > (this.tries < 12 ? 0 : 1) && this.tries < 40) return again(); this.rater = new DuelRater(DuelCode.deal(this.r), this.ask.diff, 80); return false; }   // a quick look first; one that seems right gets a proper rating
    if (s < 6 && (!this.best || off < this.best.off)) this.best = { off, r: Object.assign({}, this.r, { win: q.win, skulls: s }) };   // the closest fair one so far
    if (off && this.tries < 40) return again(); if (!this.best) { this.heat -= 0.2; this.tries = 20; return again(); }   // never settle for an unfair one
    this.found = this.best.r; return true; }
}
if (window.__TESTMODE) Object.assign(window.__DGX, { dealDuel, DuelCode, DuelRater, DuelSearch, skullsFor });

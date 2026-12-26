/* ---------- Hotel Highscore: Wanted posters (approved Dec 21; updated since) ----------
   - Every outlaw has a look: hat (none, normal, ten-gallon, tall) and its colour, bandana, shirt, bandoliers. Eyes are always
     both open; hats come in black, brown or grey; bandanas none, white or purple (Dec 25).
     10 hats x 3 bandanas x 5 shirts x 3 bandolier counts = 450 looks.
     (10 hats = no hat, plus 3 hat shapes × 3 colours.) In the Hotel each goes down in one hit; hats and bandoliers are only looks.
   - Two Wanted outlaws at a time. Their posters, with Hampton's, are nailed low on your cover and rise with it. Each pays
     $600, $100 less each time you duck (taken off out of sight); at $0 a new poster goes up. Payouts are multiplied by the combo.
   - Only the Wanted men and Hampton fire, as they duck away if not shot in time. Shooting the wrong man pays $0 and gives
     each Wanted man at an open window a 2-second red ring, after which he fires (Hampton, if out, fires at once).
   - At least two look-alikes (one detail different) are about; outlaws open their curtains look-alikes first.
   - A claimed poster tears off the nails and floats down like paper the next time you take cover.
   - Two outlaws wear Hampton's suit (imposters): an ordinary bounty, no harm to Hampton.
   - After firing, an outlaw shuts his curtain and turns up in another empty room; every closed curtain twitches now and then.

   Names: HT = this run's state. HT.rooms = the 18 windows (6 across × 3 down), each with: i (its number), who ('outlaw',
   'hostage' = a guest, or 'empty'), tgt (curtain should be open: 1/0), open (how open it is now, 0–1), look, oid (the
   outlaw's id, which stays the same when he moves rooms), dead, ring/rmax (his shot timer), prov (the red-ring timer),
   leaving, stay (seconds before the curtain closes), extra (opened at random, not by the director). */
/** The outlaw pictures are drawn at 4 canvas pixels per game pixel (HT_K), with 4 empty rows on top (HT_OY) so the tall hat fits. */
const HT_OY = 4, HT_K = 4; // look sprites: 4 px per game pixel, 4 rows above the head for the tall hat
/** The choices that make up a look: hat shapes, hat colours, bandana colours (null = no bandana). */
const HT_LOOK = {
  hat: ['none', 'normal', 'tengallon', 'tall'],
  hatCol: { black: '#1e1a18', brown: '#6e4420', grey: '#7d7a74' },
  band: { none: null, white: '#efe9dc', purple: '#7a3a9a' }, // never a shirt colour
};
/** A random item from a list. */
const htPick = a => a[Math.floor(Math.random() * a.length)];
/** A random look with the given shirt (the shirt is the outlaw's type colour): random hat, hat colour, bandana, and 0–2 bandoliers. */
function htRandLook(shirt) { return { hat: htPick(HT_LOOK.hat), hatCol: htPick(Object.keys(HT_LOOK.hatCol)), band: htPick(Object.keys(HT_LOOK.band)), shirt, bando: Math.floor(Math.random() * 3) }; }
/**
 * A look written as one piece of text, e.g. "tall|grey|white|blue|1", so two looks can be compared in one step.
 * With no hat, the hat colour is left out (it can't be seen, so it mustn't make two looks count as different).
 */
const htLookKey = L => [L.hat, L.hat === 'none' ? '' : L.hatCol, L.band, L.shirt, L.bando].join('|');
/**
 * A look-alike: the same look with one detail changed (hat colour, bandana or bandoliers). If it picks hat colour
 * but there's no hat, it changes the bandana instead. Bandoliers move up by 1 or 2 and wrap round (2 → 0 or 1).
 */
/** The same look with one detail changed: hat colour, bandana or bandoliers. */
function htAlike(L) {
  const k = Math.floor(Math.random() * 3), o = Object.assign({}, L);
  if (k === 0 && L.hat !== 'none') o.hatCol = htPick(Object.keys(HT_LOOK.hatCol).filter(c => c !== L.hatCol));
  else if (k === 1 || k === 0) o.band = htPick(Object.keys(HT_LOOK.band).filter(c => c !== L.band));
  else o.bando = (L.bando + 1 + Math.floor(Math.random() * 2)) % 3;
  return o;
}
/** Finished outlaw pictures, one per look and pose, so each is only drawn once (drawing them every frame would be slow). */
const HT_SPR = new Map();
/**
 * The picture of an outlaw with a given look, in a pose ('stand', 'aim'...). Built from the game's standard outlaw
 * drawing (ch) with his type's colours (TIERS), then the Hotel's extras: the ten-gallon hat's taller crown and wider
 * brim, the tall hat, bandoliers, and the bandana across the nose and mouth. R(x, y, w, h, colour) fills a block of
 * game pixels (each HT_K canvas pixels wide).
 */
function htLookSpr(L, pose) {
  const key = htLookKey(L) + '|' + pose; let c = HT_SPR.get(key); if (c) return c;
  const K = HT_K, OY = HT_OY;
  c = mkS(12 * K, (18 + OY) * K, (R0, g) => {
    const R = (x, y, w, h, col) => R0(x * K, y * K, w * K, h * K, col), o = Object.assign({}, TIERS[L.shirt]);
    // o = drawing options for the standard outlaw: no frown, a dark hat band, no mask; hc/bc = this look's hat and bandana colours.
    o.brow = 0; o.band = '#2b1d14'; o.mask = null; const hc = L.hat === 'none' ? null : HT_LOOK.hatCol[L.hatCol], bc = HT_LOOK.band[L.band];
    if (L.hat === 'none' || L.hat === 'tall') { o.hat = null; o.hairTop = L.hat === 'none' ? '#5a3a1c' : null; } else { o.hat = hc; o.wide = L.hat === 'tengallon'; o.brim = hc; }
    ch(R, o, pose, 0, OY);
    if (L.hat === 'tengallon') { R(4, OY - 1, 4, 1, hc); R(5, OY - 1, 2, 1, 'rgba(0,0,0,0.25)'); R(0, OY + 2, 1, 1, hc); R(11, OY + 2, 1, 1, hc); }
    if (L.hat === 'tall') tallHat(g, 6 * K, OY * K, K, hc, '#2b1d14');
    if (L.bando) drawBandoliers(g, 0, OY * K, K, L.bando);
    if (bc) { R(3, OY + 5, 6, 1, bc); R(5, OY + 6, 2, 0.5, bc); } // over the nose and mouth only, clear of the bandoliers
  });
  HT_SPR.set(key, c); return c;
}

// ---- Hampton's imposters: two or three bold differences each ----
/**
 * The four imposter outfits (index 0 is unused, so imposters are numbered 1–4): a different hat colour, a shorter hat,
 * a different coat, a cravat or hat band. Bold differences, so a careful player can tell them from the real Hampton.
 */
const HT_IMPS = [null, { hat: '#6e4420', cravat: '#2f5fa8' }, { hat: '#8a8a8a', short: 1, coat: '#6a4428' }, { coat: '#2a4a7a', cravat: '#e0b33a', band: '#e0b33a' }, { hat: '#efe9dc', short: 1, coat: '#6e2a4a' }];
/**
 * Draws imposter k: the real Hampton first, then the outfit's differences painted over him in blocks of game pixels
 * (P = paint a block at game-pixel position a, b; S = canvas pixels per game pixel). `aim` raises his gun arm, so the
 * coat's sleeve moves up 2 with it (up).
 */
function htImposter(g, x, y, S, k, aim) {
  hamptonFull(g, x, y, S, { aim }); const v = HT_IMPS[k] || {}, P = (a, b, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x + a * S, y + b * S, w * S, h * S); }, up = aim ? 2 : 0;
  if (v.hat) { P(4, 0, v.hat, 6, 5); P(2, 5, v.hat, 10, 1); P(4, 4, '#7a1f18', 6, 1); } if (v.band) P(4, 4, v.band, 6, 1); if (v.short) P(4, 0, '#6a5438', 6, 2);
  if (v.coat) { const c = v.coat; P(3, 11, c, 2, 8); P(9, 11, c, 2, 8); P(3, 18, c, 8, 5); P(2, 20, c, 1, 4); P(11, 20, c, 1, 4); P(1, 12, c, 2, 6); P(11, 12 - up, c, 2, 5); P(3, 11, 'rgba(0,0,0,0.3)', 1, 12); P(10, 11, 'rgba(0,0,0,0.3)', 1, 12); }
  if (v.cravat) P(6, 12, v.cravat, 2, 1);
}

// ---- the Wanted men: two posters (slots 0 and 1) beside Hampton's ----
// $600 each, and $100 less each time you duck (taken off while the posters are out of sight); at $0 a new one goes up.
/** How many Wanted posters there are at once. */
const HT_SLOTS = 2;
/** Poster k's current bounty (0 if there's no poster). The "= 0" means poster 0 if no number is given. */
function htBounty(k = 0) { const w = HT && HT.posters && HT.posters[k]; return w ? w.bounty : 0; }
/** Which poster this outlaw is on (0 or 1), or -1. */
function htWanted(r) { if (!HT.posters || r.imp) return -1; return HT.posters.findIndex(w => w && w.oid === r.oid); }
/** Every outlaw still in the game (not knocked out, not an imposter). */
function htLive() { return HT.rooms.filter(r => r.who === 'outlaw' && !r.dead && !r.imp); }
/** At the start of a run: dress two outlaws as Hampton (outfits 1–4), then put up the two Wanted posters. */
function htWantedStart() {
  const live = htLive(); for (const r of htPickN(live, 2)) r.imp = 1 + Math.floor(Math.random() * 4); // two imposters in Hampton's suit
  HT.posters = [null, null]; HT.rips = [null, null]; for (let k = 0; k < HT_SLOTS; k++) htWantedPick(k);
}
/**
 * n different random items from a list. It shuffles a copy (the "Fisher–Yates" shuffle: walk backwards, swapping each
 * item with a random earlier one, which gives every order an equal chance) and takes the first n.
 */
function htPickN(a, n) { const b = a.slice(); for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b.slice(0, n); }
/**
 * Puts up a new Wanted poster in slot k:
 *  - picks a random outlaw who isn't already on the other poster (none left: the slot stays empty);
 *  - his poster records his id and look, at $600;
 *  - anyone who was a look-alike of this slot's old poster stops being one;
 *  - two new look-alikes are made from outlaws behind closed curtains (so nobody changes clothes in front of you);
 *  - and any closed-curtain outlaw who happens to look exactly like him is changed a little, so only one man fits.
 */
function htWantedPick(k) {
  const taken = HT.posters.filter((w, j) => w && j !== k).map(w => w.oid);
  const live = htLive().filter(r => !taken.includes(r.oid)); if (!live.length) { HT.posters[k] = null; return; }
  const w = htPick(live); HT.posters[k] = { oid: w.oid, look: w.look, bounty: 600 };
  for (const r of live) if (r.alikeOf === k) { r.alike = false; r.alikeOf = -1; }
  // two look-alikes from behind closed curtains, so nobody changes clothes in front of you
  const closed = live.filter(r => r !== w && !r.tgt && !r.alike);
  for (const r of htPickN(closed, 2)) { r.look = htAlike(w.look); r.alike = true; r.alikeOf = k; }
  const key = htLookKey(w.look); for (const r of live) if (r !== w && !r.tgt && htLookKey(r.look) === key) r.look = htAlike(w.look);
}
/**
 * An outlaw goes down: a Wanted man pays his bounty; anyone else pays nothing and gets you shot at.
 * The bounty is multiplied by the combo. His poster is marked to tear off (rips, t = -1: "waiting for you to take
 * cover") and a new Wanted man is picked. cx, top = where to show the pop text.
 */
function htOutlawDown(r, cx, top) {
  const k = htWanted(r);
  if (k >= 0) { const w = HT.posters[k], pts = Math.round(w.bounty * htCm()); HT.score += pts; htPopXY('Bounty! +$' + pts, cx, top - 10, '#f2c94c'); HT.rips[k] = { look: w.look, bounty: pts, t: -1 }; SFX.coin(); htWantedPick(k); return; }
  htPopXY((r.imp ? 'Imposter! ' : 'Wrong man! ') + '$0', cx, top - 10, '#ff8a7a'); htProvoke();
}
/** Shoot the wrong man: each Wanted man with his curtain open gets a 2 s red ring and fires when it runs out (unless you
 *  shoot him first); Wanted men behind closed curtains stay put. Hampton, if he is out, fires at once. */
const HT_PROV = 2;
/**
 * The wrong-shot timer: red the whole way, with the seconds left.
 * A white disc with a pale red edge; a red arc fills clockwise from the top (frac = how much has gone, 0–1); `num` in the middle.
 */
function htRedRing(g, x, y, r, frac, num) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#f0c8c0'; g.stroke();
  g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(frac, 0, 1)); g.strokeStyle = '#c23b22'; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; sans(g, String(num), x, y + 1, Math.round(r * 1.05), '#c23b22', 'center', 800); }
/**
 * After a wrong shot: every Wanted man at a well-open window (not already leaving) starts a 2 s red ring, with a beep,
 * unless his ring's already running. If Hampton is out, he fires straight away (and hurts you unless you're in cover).
 * provT remembers the time of the last call, so a shotgun blast that hits several wrong men only provokes once.
 */
function htProvoke() {
  const H_ = HT; if (H_.provT === H_.t) return; H_.provT = H_.t; // once per shot, even when a blast hits several
  for (const w of H_.posters) { const r = w && H_.rooms.find(q => q.oid === w.oid && !q.dead); if (!r || !r.tgt || r.open < 0.6 || r.leaving > 0) continue;
    if (!(r.prov > 0)) { r.prov = HT_PROV; try { tone(1200, 0.06, 'square', 0.06); } catch (e) {} } }
  const B = H_.boss; if (B.state === 'pop' && B.t > 0) { B.flash = 0.15; SFX.eshot(); if (H_.cover < 0.5) htHurt(); }
}
/**
 * When his time at the window is up he shuts his curtain and turns up in another empty room.
 * He moves to a random empty room whose curtain is fully shut (not Hampton's): all his details are copied there,
 * with his timers reset, and his old room becomes empty. If there's nowhere to go he just shuts his curtain and stays.
 */
function htMoveOutlaw(r) {
  const dest = HT.rooms.filter(q => q.who === 'empty' && !q.tgt && q.open < 0.05 && q.i !== HT.boss.room);
  r.leaving = 0; if (r.who !== 'outlaw' || r.dead || !dest.length) { if (r.who === 'outlaw' && !r.dead) r.tgt = 0; return; } const d = htPick(dest);
  Object.assign(d, { who: 'outlaw', tier: r.tier, look: r.look, oid: r.oid, imp: r.imp, alike: r.alike, alikeOf: r.alikeOf, hp: r.hp, power: r.power, ring: 0, rmax: 0, prov: 0, dead: false, deadT: null, holes: [], leaving: 0, stay: 0, extra: false });
  Object.assign(r, { who: 'empty', tgt: 0, look: null, oid: null, imp: 0, alike: false, alikeOf: -1, power: undefined, ring: 0, rmax: 0, prov: 0, stay: 0, extra: false });
}
/** Which closed tenant opens next: while fewer than two look-alikes are showing, a look-alike or a Wanted man first. */
function htPickToOpen(closed) {
  const showing = HT.rooms.filter(r => r.tgt && r.who === 'outlaw' && !r.dead && r.alike).length;
  if (showing < 2) { const pref = closed.filter(r => r.alike || htWanted(r) >= 0); if (pref.length) return htPick(pref); }
  return htPick(closed);
}
// ---- the curtain director: three tenants showing at a time, plus two random curtains opening now and then ----
/** How many tenants (outlaws or guests) should be at their windows at once, and how many extra random curtains may be open. */
const HT_TENANTS_OPEN = 3, HT_RANDOM_OPEN = 2;
/**
 * The curtain director, every frame. It decides which curtains open and close:
 *  1. Rooms that are done (a guest, an empty room, a knocked-out outlaw) close again after a while: guests stay
 *     6–7.5 s, empty rooms 3.75–6 s, a knocked-out outlaw 0.2 s after he's fallen. A knocked-out outlaw's room is then
 *     cleared to empty. (Outlaws who are alive leave on their own timer, elsewhere.)
 *  2. If fewer than three tenants are showing, open another (mostly outlaws, look-alikes and Wanted men first), then
 *     wait 0.5–1.1 s before the next.
 *  3. Make sure one of the poster outlaws (the two Wanted men, or Hampton) is always at a window.
 *  4. Every 1.2–2.8 s, open a random curtain (up to two at once), so a curtain opening doesn't always mean an outlaw.
 */
function htDirector(dt) {
  const H_ = HT, B = H_.boss;
  for (const r of H_.rooms) {
    // guests, empty rooms and fallen outlaws close again after a while (outlaws leave on their own timer)
    if (r.tgt && r.open > 0.6 && !(B.state === 'pop' && B.room === r.i)) {
      const done = r.who === 'hostage' || r.who === 'empty' || (r.who === 'outlaw' && r.dead && r.deadT > 1);
      // (Fixed Dec 26: the countdown `r.stay -= dt` had ended up inside the comment on this line, so it never ran
      // and these curtains never closed by themselves.)
      if (done) { if (!(r.stay > 0)) r.stay = r.who === 'hostage' ? rand(6, 7.5) : r.dead ? 0.2 : rand(3.75, 6); // 50% longer (Dec 25)
        r.stay -= dt;
        if (r.stay <= 0) { r.tgt = 0; r.stay = 0; r.extra = false; if (r.who === 'outlaw' && r.dead) Object.assign(r, { who: 'empty', dead: false, deadT: null, look: null, oid: null, imp: 0 }); } }
    }
  }
  // tenants at their windows now: open, not one of the random extras, and an outlaw (alive, not leaving) or a guest
  const tenantOpen = H_.rooms.filter(r => r.tgt && !r.extra && ((r.who === 'outlaw' && !r.dead && !(r.leaving > 0)) || r.who === 'hostage')).length;
  H_.openCD = (H_.openCD || 0) - dt;
  if (tenantOpen < HT_TENANTS_OPEN && H_.openCD <= 0) {
    const closed = H_.rooms.filter(r => !r.tgt && r.open < 0.05 && r.i !== B.room && ((r.who === 'outlaw' && !r.dead) || r.who === 'hostage'));
    // 80% of the time pick an outlaw (if there is one), otherwise anyone behind a closed curtain
    if (closed.length) { const outl = closed.filter(r => r.who === 'outlaw'), pick = outl.length && Math.random() < 0.8 ? htPickToOpen(outl) : htPick(closed); htOpen(pick, false); H_.openCD = rand(0.5, 1.1); }
  }
  // one of the three poster outlaws (the two Wanted men, or Hampton) is always at a window
  // (Skipped while Hampton is out. wr = the Wanted men's rooms; if none is open and staying, open one of them.)
  if (!(B.state === 'pop' && B.t > -0.3)) { const wr = H_.posters.map(w => w && H_.rooms.find(q => q.oid === w.oid && !q.dead && q.who === 'outlaw')).filter(Boolean);
    if (wr.length && !wr.some(r => r.tgt && !(r.leaving > 0))) { const c = wr.filter(r => !r.tgt && r.open < 0.05 && r.i !== B.room); if (c.length) htOpen(htPick(c), false); } }
  H_.extraCD = (H_.extraCD == null ? 2 : H_.extraCD) - dt;
  if (H_.extraCD <= 0) { H_.extraCD = rand(1.2, 2.8);
    if (H_.rooms.filter(r => r.tgt && r.extra).length < HT_RANDOM_OPEN) { const c = H_.rooms.filter(r => !r.tgt && r.open < 0.05 && r.i !== B.room); if (c.length) { const r = htPick(c); r.extra = true; htOpen(r, false); } } }
}
/**
 * Closed curtains twitch at random, so a twitch never gives anyone away.
 * Two slow waves multiplied together (each room offset by its number, so they don't twitch in step) only rarely both
 * peak; when the result is above 0.82 the curtain shifts a little (up to 0.12 open). Open curtains don't twitch.
 */
function htTwitch(r) { if (r.open > 0.05) return 0; const t = HT.t, ph = Math.sin(t * 7 + r.i * 1.7) * Math.sin(t * 1.3 + r.i * 2.9); return ph > 0.82 ? 0.12 * (ph - 0.82) / 0.18 : 0; }

// ---- Curtains up: shooting Hampton throws every curtain open for 7 s ----
// His own room shuts and stays shut. Everyone else (the two Wanted men, other outlaws, guests) stays put, nobody leaves and
// he doesn't come out again. Claim both Wanted men from when it started and the curtains close early; then play resumes.
/** How long "Curtains up!" lasts, in seconds. */
const HT_REVEAL = 7;
/**
 * Starts "Curtains up!": remembers the time left, the two Wanted men at that moment and Hampton's room. Every other
 * curtain opens; outlaws who weren't showing get a 4–4.6 s shot timer. Nobody is set to leave or close. A whoosh and a pop.
 */
function htRevealStart() {
  const H_ = HT, B = H_.boss; if (H_.over) return;
  H_.reveal = { t: HT_REVEAL, oids: H_.posters.filter(Boolean).map(w => w.oid), room: B.room };
  for (const r of H_.rooms) { if (r.i === B.room) { r.tgt = 0; continue; }
    if (!r.tgt) { r.tgt = 1; if (r.who === 'outlaw' && !r.dead) r.rmax = r.ring = rand(4, 4.6); } r.extra = false; r.stay = 0; r.leaving = 0; }
  noise(0.5, 1600, 0.12); htPopXY('Curtains up!', 480, 300, '#f2c94c');
}
/** Ends it: every curtain closes, knocked-out outlaws' rooms are cleared, and the director waits 0.8 s before opening any. */
function htRevealEnd() {
  const H_ = HT; H_.reveal = null; H_.openCD = 0.8;
  for (const r of H_.rooms) if (r.tgt) { r.tgt = 0; r.stay = 0; r.extra = false; r.leaving = 0; if (r.who === 'outlaw' && r.dead) Object.assign(r, { who: 'empty', dead: false, deadT: null, look: null, oid: null, imp: 0 }); }
  noise(0.4, 1400, 0.1);
}
/** Each frame during it: count down, keep Hampton's room shut, and end it when time's up or both remembered Wanted men are down. */
function htRevealStep(dt) {
  const R = HT.reveal; R.t -= dt; HT.rooms[R.room].tgt = 0;
  const left = R.oids.filter(o => HT.rooms.some(q => q.oid === o && !q.dead));
  if (R.t <= 0 || (R.oids.length && !left.length)) htRevealEnd();
}
/** A bar under the HOTEL sign counting the 7 seconds down. */
function htRevealHUD(g) { const R = HT.reveal, f = Math.max(0, R.t / HT_REVEAL); rr(g, 300, 60, 360, 22, 11); g.fillStyle = 'rgba(42,22,11,0.8)'; g.fill();
  rr(g, 304, 64, 352 * f, 14, 7); g.fillStyle = '#f2c94c'; g.fill(); sans(g, 'Curtains up! Get both Wanted men · ' + Math.ceil(R.t) + ' s', 480, 71, 11, '#fff8ec', 'center', 800); }

// ---- the posters on the cover: Hampton, then the two Wanted men ----
/** Poster width and height, and the left edge of each of the three posters (Hampton's, Wanted 1, Wanted 2). */
const HT_PW = 230, HT_PH = 168, HT_PX = [96, 348, 600]; // clear of Hampton's bar (x 86), the touch buttons (x 838), and (ending at y 426) the gun HUD that now shows in cover too
/** The poster paper: cream with a brown inner border and a slightly darker strip along the bottom. */
function htPaper(g, x, y, w, h) { g.fillStyle = '#f1dfb4'; g.fillRect(x, y, w, h); g.strokeStyle = '#8a5a2b'; g.lineWidth = 3; g.strokeRect(x + 5, y + 5, w - 10, h - 10); g.fillStyle = 'rgba(138,90,43,0.12)'; g.fillRect(x, y + h - 14, w, 14); }
/** A nail head with a small highlight. */
function htNail(g, x, y) { g.fillStyle = '#5a5048'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#a8a098'; g.fillRect(x - 1, y - 2, 2, 2); }
/**
 * One poster at (x, y): "WANTED", the portrait in a 128 × 94 box, the words underneath, the price, and two nails.
 * kind 'hampton': Hampton himself (clipped to the box), $2,000. Otherwise an outlaw's look, "Dead or alive" and his bounty.
 */
function htPoster(g, x, y, kind, look, bounty) {
  htPaper(g, x, y, HT_PW, HT_PH); txt(g, 'WANTED', x + HT_PW / 2, y + 20, 22, '#5a2a1a'); g.imageSmoothingEnabled = false; const cx = x + HT_PW / 2, bx = cx - 64, by = y + 32;
  if (kind === 'hampton') { g.save(); g.beginPath(); g.rect(bx, by, 128, 94); g.clip(); hamptonFull(g, cx - 7 * 4.8, by + 3, 4.8, {}); g.restore(); sans(g, 'Hampton Foster', cx, y + HT_PH - 30, 12, '#3a2414', 'center', 700); txt(g, '$2,000', cx, y + HT_PH - 12, 18, '#9a1f18'); }
  else { const sp = htLookSpr(look, 'stand'); g.fillStyle = '#e8d2a0'; g.fillRect(bx, by, 128, 94); g.drawImage(sp, 0, 0, 12 * HT_K, 15 * HT_K, cx - 36, by + 2, 72, 90); g.strokeStyle = '#5a3a1c'; g.lineWidth = 2; g.strokeRect(bx, by, 128, 94);
    sans(g, 'Dead or alive', cx, y + HT_PH - 30, 11, '#5a3a1c', 'center', 600); txt(g, '$' + bounty, cx, y + HT_PH - 12, 18, '#9a1f18'); }
  htNail(g, x + 12, y + 10); htNail(g, x + HT_PW - 12, y + 10);
}
/**
 * Drawn onto the cover at its current height, so the posters rise and fall with it. top = the cover's top edge.
 * For each Wanted slot: his poster, or a shadow and "No one left on the list". A claimed poster (rips) stays nailed up
 * until you next take cover, then tears off: the two torn corners stay on the nails while the poster floats down
 * over 3.2 s. f = how far through the fall (0–1). It swings side to side (sin), falls faster as it goes (f × f), turns,
 * squashes as if curling (the cos in the scale), darkens on each swing, and fades out over the last quarter.
 */
function htCoverPosters(g, top) {
  const py = top + 8, H_ = HT; htPoster(g, HT_PX[0], py, 'hampton');
  for (let k = 0; k < HT_SLOTS; k++) { const x = HT_PX[k + 1], w = H_.posters && H_.posters[k];
    if (w) htPoster(g, x, py, 'wanted', w.look, w.bounty);
    else { g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x, py, HT_PW, HT_PH); sans(g, 'No one left on the list', x + HT_PW / 2, py + HT_PH / 2, 12, '#f6e7c8', 'center', 700); }
    const rp = H_.rips && H_.rips[k]; if (!rp) continue;
    if (rp.t < 0) { htPoster(g, x, py, 'wanted', rp.look, rp.bounty); continue; } // still nailed on until you next take cover
    // torn corners stay on the nails; the poster floats down, swinging, turning and curling
    g.fillStyle = '#f1dfb4'; for (const nx of [12, HT_PW - 12]) { const xx = x + nx; g.beginPath(); g.moveTo(xx - 8, py); g.lineTo(xx + 8, py); g.lineTo(xx + 3, py + 16); g.lineTo(xx - 5, py + 12); g.fill(); htNail(g, xx, py + 10); }
    const f = Math.min(1, rp.t / 3.2), sw = Math.sin(f * 7); g.save(); g.globalAlpha = Math.max(0, 1 - Math.max(0, f - 0.75) / 0.25);
    g.translate(x + HT_PW / 2 + sw * 46 * f, py + HT_PH / 2 + f * f * 230 + f * 90); g.rotate(sw * 0.42 * (0.4 + f)); g.scale(0.55 + 0.45 * Math.abs(Math.cos(f * 7)), 1 - 0.12 * f);
    htPoster(g, -HT_PW / 2, -HT_PH / 2, 'wanted', rp.look, rp.bounty); g.fillStyle = 'rgba(0,0,0,' + (0.18 * Math.abs(sw)) + ')'; g.fillRect(-HT_PW / 2, -HT_PH / 2, HT_PW, HT_PH); g.restore(); }
}

// ---- each frame: curtains, the poster prices and the falling paper ----
// Before the rest of the Hotel's update: run "Curtains up!" or the director. After it: the bounty drop on popping out,
// new posters for empty slots, and the falling paper (starts when you're more than 30% into cover, gone after 3.2 s).
// wasCover = were you in cover last frame; outs = how many times you've popped out this run.
PIPES.update.around('hotel_wanted', 5575, function (next, rdt) {
  const H_ = HT; const live = MODE === 'hotel' && H_ && !H_.intro && !H_.over && !H_.paused; const dt = Math.min(0.05, rdt || 0.016);
  if (live) { if (H_.reveal) htRevealStep(dt); else htDirector(dt); }
  const r = next(rdt); if (!live || H_.over) return r;
  // each time you pop out (the posters go out of sight) every bounty drops $100; at $0 a new poster goes up
  // you start in cover, so the first pop-out is free: the $100 is for each duck after that
  const inCover = H_.cover > 0.5, poppedOut = H_.wasCover && !inCover, charge = poppedOut && H_.outs > 0; if (poppedOut) H_.outs++;
  for (let k = 0; k < HT_SLOTS; k++) { const w = H_.posters[k];
    if (charge && w) { w.bounty -= 100; if (w.bounty <= 0) { H_.rips[k] = { look: w.look, bounty: 0, t: -1 }; htWantedPick(k); } }
    if (!H_.posters[k] && htLive().length > k) htWantedPick(k);
    const rp = H_.rips[k]; if (rp) { if (rp.t < 0) { if (H_.cover > 0.3) rp.t = 0; } else if ((rp.t += dt) > 3.2) H_.rips[k] = null; } }
  H_.wasCover = inCover;
  return r;
});
if (window.__TESTMODE) Object.assign(window.__DGX, { htRevealStart,htBounty, htWantedPick, htLookSpr, htAlike, htWanted, htOutlawDown, htProvoke });

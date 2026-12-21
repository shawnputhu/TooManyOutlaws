/* ---------- Hotel Highscore: Wanted posters (approved Dec 21) ----------
   - Every outlaw has a look: hat (none, normal, ten-gallon, tall) and its colour, bandana, a shut eye, shirt, bandoliers.
     In the Hotel each goes down in one hit; hats and bandoliers are only looks.
   - One Wanted outlaw at a time. His poster, with Hampton's, is nailed low on your cover and rises with it. He pays
     $600, $50 less each time you duck (taken off out of sight); at $0 a new poster goes up.
   - No rings. Only the Wanted man and Hampton fire, as they duck away if not shot in time; shooting the wrong man pays $0
     and they (Hampton if out) fire at once.
   - At least two look-alikes (one detail different) are about; outlaws open their curtains look-alikes first.
   - A claimed poster tears off the nails and floats down like paper the next time you take cover.
   - Two outlaws wear Hampton's suit (imposters): an ordinary bounty, no harm to Hampton.
   - After firing, an outlaw shuts his curtain and turns up in another empty room; every closed curtain twitches now and then. */
const HT_OY = 4, HT_K = 4; // look sprites: 4 px per game pixel, 4 rows above the head for the tall hat
const HT_LOOK = {
  hat: ['none', 'normal', 'tengallon', 'tall'],
  hatCol: { black: '#1e1a18', brown: '#6e4420', tan: '#c9a06a', grey: '#7d7a74', white: '#efe9dc' },
  band: { none: null, black: '#1e1a18', white: '#efe9dc', grey: '#9a9a96', purple: '#7a3a9a' }, // never a shirt colour
  eyes: ['both', 'left', 'right'],
};
const htPick = a => a[Math.floor(Math.random() * a.length)];
function htRandLook(shirt) { return { hat: htPick(HT_LOOK.hat), hatCol: htPick(Object.keys(HT_LOOK.hatCol)), band: htPick(Object.keys(HT_LOOK.band)), eyes: htPick(HT_LOOK.eyes), shirt, bando: Math.floor(Math.random() * 3) }; }
const htLookKey = L => [L.hat, L.hat === 'none' ? '' : L.hatCol, L.band, L.eyes, L.shirt, L.bando].join('|');
/** The same look with one detail changed: hat colour, bandana, bandoliers or the shut eye. */
function htAlike(L) {
  const k = Math.floor(Math.random() * 4), o = Object.assign({}, L);
  if (k === 0 && L.hat !== 'none') o.hatCol = htPick(Object.keys(HT_LOOK.hatCol).filter(c => c !== L.hatCol));
  else if (k === 1 || k === 0) o.band = htPick(Object.keys(HT_LOOK.band).filter(c => c !== L.band));
  else if (k === 2) o.bando = (L.bando + 1 + Math.floor(Math.random() * 2)) % 3;
  else o.eyes = htPick(HT_LOOK.eyes.filter(e => e !== L.eyes));
  return o;
}
const HT_SPR = new Map();
function htLookSpr(L, pose) {
  const key = htLookKey(L) + '|' + pose; let c = HT_SPR.get(key); if (c) return c;
  const K = HT_K, OY = HT_OY;
  c = mkS(12 * K, (18 + OY) * K, (R0, g) => {
    const R = (x, y, w, h, col) => R0(x * K, y * K, w * K, h * K, col), o = Object.assign({}, TIERS[L.shirt]);
    o.brow = 0; o.band = '#2b1d14'; o.mask = null; const hc = L.hat === 'none' ? null : HT_LOOK.hatCol[L.hatCol], bc = HT_LOOK.band[L.band];
    if (L.hat === 'none' || L.hat === 'tall') { o.hat = null; o.hairTop = L.hat === 'none' ? '#5a3a1c' : null; } else { o.hat = hc; o.wide = L.hat === 'tengallon'; o.brim = hc; }
    ch(R, o, pose, 0, OY);
    if (L.hat === 'tengallon') { R(4, OY - 1, 4, 1, hc); R(5, OY - 1, 2, 1, 'rgba(0,0,0,0.25)'); R(0, OY + 2, 1, 1, hc); R(11, OY + 2, 1, 1, hc); }
    if (L.hat === 'tall') tallHat(g, 6 * K, OY * K, K, hc, '#2b1d14');
    if (L.bando) drawBandoliers(g, 0, OY * K, K, L.bando);
    if (bc) { R(3, OY + 5, 6, 1, bc); R(5, OY + 6, 2, 0.5, bc); } // over the nose and mouth only, clear of the bandoliers
    if (L.eyes === 'left') R(3, OY + 4, 2, 1, '#c98a5a'); if (L.eyes === 'right') R(7, OY + 4, 2, 1, '#c98a5a');
  });
  HT_SPR.set(key, c); return c;
}

// ---- Hampton's imposters: two or three bold differences each ----
const HT_IMPS = [null, { hat: '#6e4420', cravat: '#2f5fa8' }, { hat: '#8a8a8a', short: 1, coat: '#6a4428' }, { coat: '#2a4a7a', cravat: '#e0b33a', band: '#e0b33a' }, { hat: '#efe9dc', short: 1, coat: '#6e2a4a' }];
function htImposter(g, x, y, S, k, aim) {
  hamptonFull(g, x, y, S, { aim }); const v = HT_IMPS[k] || {}, P = (a, b, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x + a * S, y + b * S, w * S, h * S); }, up = aim ? 2 : 0;
  if (v.hat) { P(4, 0, v.hat, 6, 5); P(2, 5, v.hat, 10, 1); P(4, 4, '#7a1f18', 6, 1); } if (v.band) P(4, 4, v.band, 6, 1); if (v.short) P(4, 0, '#6a5438', 6, 2);
  if (v.coat) { const c = v.coat; P(3, 11, c, 2, 8); P(9, 11, c, 2, 8); P(3, 18, c, 8, 5); P(2, 20, c, 1, 4); P(11, 20, c, 1, 4); P(1, 12, c, 2, 6); P(11, 12 - up, c, 2, 5); P(3, 11, 'rgba(0,0,0,0.3)', 1, 12); P(10, 11, 'rgba(0,0,0,0.3)', 1, 12); }
  if (v.cravat) P(6, 12, v.cravat, 2, 1);
}

// ---- the Wanted man ----
// $600, and $50 less each time you duck (taken off while the poster is out of sight, so it never ticks down as you look)
function htBounty() { const w = HT && HT.wanted; return w ? w.bounty : 0; }
function htLive() { return HT.rooms.filter(r => r.who === 'outlaw' && !r.dead && !r.imp); }
function htWantedStart() {
  const live = htLive(); for (const r of htPickN(live, 2)) r.imp = 1 + Math.floor(Math.random() * 4); // two imposters in Hampton's suit
  htWantedPick();
}
function htPickN(a, n) { const b = a.slice(); for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b.slice(0, n); }
function htWantedPick() {
  const live = htLive(); if (!live.length) { HT.wanted = null; return; }
  const w = htPick(live); HT.wanted = { oid: w.oid, look: w.look, t0: HT.t, bounty: 600 };
  for (const r of live) r.alike = false;
  // two look-alikes from behind closed curtains, so nobody changes clothes in front of you
  const closed = live.filter(r => r !== w && !r.tgt);
  for (const r of htPickN(closed, 2)) { r.look = htAlike(w.look); r.alike = true; }
  const key = htLookKey(w.look); for (const r of live) if (r !== w && !r.tgt && htLookKey(r.look) === key) r.look = htAlike(w.look);
}
/** An outlaw goes down: the Wanted man pays his bounty; anyone else pays nothing and gets you shot at. */
function htOutlawDown(r, cx, top) {
  if (!r.imp && HT.wanted && r.oid === HT.wanted.oid) { const pts = htBounty(); HT.score += pts; htPopXY('Bounty! +$' + pts, cx, top - 10, '#f2c94c'); HT.rip = { look: HT.wanted.look, bounty: pts, t: -1 }; SFX.coin(); htWantedPick(); return; }
  htPopXY((r.imp ? 'Imposter! ' : 'Wrong man! ') + '$0', cx, top - 10, '#ff8a7a'); htProvoke();
}
/** Shoot the wrong man and the Wanted man (throwing his curtain open) and Hampton, if he is out, fire at once. */
function htProvoke() {
  const H_ = HT; if (H_.provT === H_.t) return; H_.provT = H_.t; // once per shot, even when a blast hits several
  const w = H_.wanted && H_.rooms.find(q => q.oid === H_.wanted.oid && !q.dead);
  if (w) { if (!w.tgt) { htOpen(w, false); w.open = 1; } w.shotT = 0.15; SFX.eshot(); if (H_.cover < 0.5) htHurt(); w.leaving = 0.45; }
  const B = H_.boss; if (B.state === 'pop' && B.t > 0) { B.flash = 0.15; SFX.eshot(); if (H_.cover < 0.5) htHurt(); }
}
/** When his time at the window is up he shuts his curtain and turns up in another empty room. */
function htMoveOutlaw(r) {
  const dest = HT.rooms.filter(q => q.who === 'empty' && !q.tgt && q.open < 0.05 && q.i !== HT.boss.room);
  r.leaving = 0; if (r.who !== 'outlaw' || r.dead || !dest.length) return; const d = htPick(dest);
  Object.assign(d, { who: 'outlaw', tier: r.tier, look: r.look, oid: r.oid, imp: r.imp, alike: r.alike, hp: r.hp, power: r.power, ring: 0, rmax: 0, dead: false, deadT: null, holes: [], leaving: 0 });
  Object.assign(r, { who: 'empty', tgt: 0, look: null, oid: null, imp: 0, alike: false, power: undefined, ring: 0, rmax: 0 });
}
/** Outlaws open their own curtains: while fewer than two look-alikes are showing, a look-alike (or the Wanted man) first. */
function htPickToOpen(closed) {
  const showing = HT.rooms.filter(r => r.tgt && r.who === 'outlaw' && !r.dead && r.alike).length;
  if (showing < 2) { const pref = closed.filter(r => r.alike || (HT.wanted && r.oid === HT.wanted.oid)); if (pref.length) return htPick(pref); }
  return htPick(closed);
}
/** Closed curtains twitch at random, so a twitch never gives anyone away. */
function htTwitch(r) { if (r.open > 0.05) return 0; const t = HT.t, ph = Math.sin(t * 7 + r.i * 1.7) * Math.sin(t * 1.3 + r.i * 2.9); return ph > 0.82 ? 0.12 * (ph - 0.82) / 0.18 : 0; }

// ---- the posters on the cover ----
const HT_PW = 150, HT_PH = 160, HT_PX = [230, 580];
function htPaper(g, x, y, w, h) { g.fillStyle = '#f1dfb4'; g.fillRect(x, y, w, h); g.strokeStyle = '#8a5a2b'; g.lineWidth = 3; g.strokeRect(x + 5, y + 5, w - 10, h - 10); g.fillStyle = 'rgba(138,90,43,0.12)'; g.fillRect(x, y + h - 14, w, 14); }
function htNail(g, x, y) { g.fillStyle = '#5a5048'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#a8a098'; g.fillRect(x - 1, y - 2, 2, 2); }
function htPoster(g, x, y, kind, look, bounty) {
  htPaper(g, x, y, HT_PW, HT_PH); txt(g, 'WANTED', x + HT_PW / 2, y + 22, 24, '#5a2a1a'); g.imageSmoothingEnabled = false;
  if (kind === 'hampton') { g.save(); g.beginPath(); g.rect(x + 40, y + 36, 70, 70); g.clip(); hamptonFull(g, x + HT_PW / 2 - 7 * 3.4, y + 38, 3.4, {}); g.restore(); sans(g, 'Hampton Foster', x + HT_PW / 2, y + HT_PH - 40, 12, '#3a2414', 'center', 700); txt(g, '$2,000', x + HT_PW / 2, y + HT_PH - 20, 18, '#9a1f18'); }
  else { const sp = htLookSpr(look, 'stand'); g.fillStyle = '#e8d2a0'; g.fillRect(x + HT_PW / 2 - 34, y + 36, 68, 68); g.drawImage(sp, 0, 0, 12 * HT_K, 15 * HT_K, x + HT_PW / 2 - 26, y + 38, 52, 65); g.strokeStyle = '#5a3a1c'; g.lineWidth = 2; g.strokeRect(x + HT_PW / 2 - 34, y + 36, 68, 68);
    sans(g, 'Dead or alive', x + HT_PW / 2, y + HT_PH - 40, 11, '#5a3a1c', 'center', 600); txt(g, '$' + bounty, x + HT_PW / 2, y + HT_PH - 20, 18, '#9a1f18'); }
  htNail(g, x + 12, y + 10); htNail(g, x + HT_PW - 12, y + 10);
}
/** Drawn onto the cover at its current height, so the posters rise and fall with it. */
function htCoverPosters(g, top) {
  const py = top + 36, H_ = HT; htPoster(g, HT_PX[0], py, 'hampton');
  if (H_.wanted) htPoster(g, HT_PX[1], py, 'wanted', H_.wanted.look, htBounty());
  else { g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(HT_PX[1], py, HT_PW, HT_PH); sans(g, 'No one left on the list', HT_PX[1] + HT_PW / 2, py + HT_PH / 2, 12, '#f6e7c8', 'center', 700); }
  const rp = H_.rip; if (!rp) return;
  if (rp.t < 0) { htPoster(g, HT_PX[1], py, 'wanted', rp.look, rp.bounty); return; } // still nailed on until you next take cover
  // torn corners stay on the nails; the poster floats down, swinging, turning and curling
  g.fillStyle = '#f1dfb4'; for (const nx of [12, HT_PW - 12]) { const x = HT_PX[1] + nx; g.beginPath(); g.moveTo(x - 8, py); g.lineTo(x + 8, py); g.lineTo(x + 3, py + 16); g.lineTo(x - 5, py + 12); g.fill(); htNail(g, x, py + 10); }
  const f = Math.min(1, rp.t / 3.2), sw = Math.sin(f * 7); g.save(); g.globalAlpha = Math.max(0, 1 - Math.max(0, f - 0.75) / 0.25);
  g.translate(HT_PX[1] + HT_PW / 2 + sw * 46 * f, py + HT_PH / 2 + f * f * 230 + f * 90); g.rotate(sw * 0.42 * (0.4 + f)); g.scale(0.55 + 0.45 * Math.abs(Math.cos(f * 7)), 1 - 0.12 * f);
  htPoster(g, -HT_PW / 2, -HT_PH / 2, 'wanted', rp.look, rp.bounty); g.fillStyle = 'rgba(0,0,0,' + (0.18 * Math.abs(sw)) + ')'; g.fillRect(-HT_PW / 2, -HT_PH / 2, HT_PW, HT_PH); g.restore();
}

// ---- each frame: the poster clock and the falling paper ----
PIPES.update.around('hotel_wanted', 5575, function (next, rdt) {
  const r = next(rdt); const H_ = HT; if (MODE !== 'hotel' || !H_ || H_.intro || H_.over || H_.paused) return r;
  const dt = Math.min(0.05, rdt || 0.016);
  // each time you pop out (the poster goes out of sight) the bounty drops $50; at $0 a new poster goes up
  const inCover = H_.cover > 0.5; if (H_.wasCover && !inCover && H_.wanted) { H_.wanted.bounty -= 50; if (H_.wanted.bounty <= 0) { H_.rip = { look: H_.wanted.look, bounty: 0, t: -1 }; htWantedPick(); } } H_.wasCover = inCover;
  if (!H_.wanted && htLive().length) htWantedPick();
  if (H_.rip) { if (H_.rip.t < 0) { if (H_.cover > 0.3) H_.rip.t = 0; } else if ((H_.rip.t += dt) > 3.2) H_.rip = null; }
  return r;
});
if (window.__TESTMODE) Object.assign(window.__DGX, { htBounty, htWantedPick, htLookSpr, htAlike });

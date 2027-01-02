/* ---------- practice bots (DRAFT, Jan 2, 2027) ----------
   They play the real duel engine, unseen, to measure how hard a duel is: the ladder was tuned with them, and the duel maker uses
   them to rate a duel and turn away any that can't be won.
   SKILLS — how a player of that level behaves: rt = seconds to react when the guns come up, mt = seconds to move from
   one man to the next, err = how far off his aim lands (pixels), read = can he read the eyes and pick his moment to DRAW? */
const SKILLS = { new: { rt: 0.6, mt: 0.6, err: 11, read: false }, usual: { rt: 0.42, mt: 0.42, err: 8, read: true }, sharp: { rt: 0.3, mt: 0.28, err: 5, read: true },
  wise: { rt: 0.42, mt: 0.42, err: 8, read: true, wait: true } };   // wise = the usual player who has learnt to leave men alone while they're busy shooting each other
/** Builds the setup for a duel L = { men, tension, start } on a difficulty, from a seed. The ladder, Endless and the duel maker all use it. */
function duelSetup(L, diff, seed) { const S = noonNewSet(diff, seed); S.g.tension = L.tension; S.allow12 = L.men.length > 6; L.men.forEach(m => { noonAddMan(S, m.spot, m.e, m.g, m.sp); S.men.at(-1).t.start = L.start; }); return S; }
/** Plays one duel and returns what happened. R = the bot's own dice, kept apart from the duel's. */
function botDuel(L, diff, seed, skill) {
  const K = SKILLS[skill], q = arSim(noonClone(duelSetup(L, diff, seed))), R = soRand(seed * 31 + 7), gauss = () => (R() + R() + R() - 1.5) * 1.6; let at = null, next = K.rt * (0.8 + 0.4 * R()), aim = [480, 120], n = 0; const style = L.men.length > 3 ? 'roll' : 'cock';
  while (q.ph !== 'done' && n++ < 4000) { const inp = { x: aim[0], y: aim[1], d: false, fire: false, draw: false, de: false, style };
    if (q.ph === 'tension' && q.D.gaze && K.read && q.pt > 1) { const on = q.men.filter(m => q.pick(m, 0)[0] === AR_YOU).length, paired = q.men.filter(m => q.pick(m, 0)[0] !== AR_YOU).length; if (paired && on <= (q.pt > L.tension * 0.6 ? 1 : 0)) inp.draw = true; }
    if (q.ph === 'gun' && !q.youDead) { if (at == null || !q.men[at].alive) { const aims = m => q.pick(m, m.f2 ? 2 : m.f1 ? 1 : 0)[0] === AR_YOU, alive = q.men.filter(m => m.alive && (!K.wait || aims(m) || q.men.filter(o => o.alive).length < 3)), due = m => m.f2 ? m.t3 : m.f1 ? m.t2 : m.t1; alive.sort((a, b) => due(a) - due(b)); if (at != null) next = Math.max(next, q.pt + K.mt * (0.8 + 0.4 * R())); at = alive.length ? alive[0].i : null; }
      if (at != null && q.pt >= next && q.pt >= q.nextShot - 1 / 60) { const m = q.men[at]; inp.x = m.x + gauss() * K.err; inp.y = m.foot - 12 * m.s + gauss() * K.err; aim = [inp.x, inp.y]; inp.fire = true; next = q.pt + 0.25; } }
    q.tick(inp); q.fx.length = 0; }
  const log = q.res ? q.res.log : []; return { win: !!(q.res && q.res.win), t: q.endAt || 0, clean: q.shots.length > 0 && log.filter(e => e.you).length === q.shots.length, help: log.some(e => !e.you && e.tgt !== AR_YOU), score: q.score, shots: q.shots.length, first: q.men.length ? Math.min(...q.men.map(m => m.t1)) : 0 }; }
/** Win rate (and how often each star is earned) for one rung, over n duels. */
function rate(L, diff, skill, n) { let w = 0, c = 0, h = 0, t = 0, sc = 0; for (let s = 1; s <= n; s++) { const r = botDuel(L, diff, s * 7919, skill); if (r.win) { w++; c += r.clean; h += r.help; t += r.t; sc += r.score; } } return { win: w / n, clean: w ? c / w : 0, help: w ? h / w : 0, t: w ? t / w : 0, score: w ? sc / w : 0 }; }
if (window.__TESTMODE) Object.assign(window.__DGX, { botDuel, rateDuel: rate, duelSetup });

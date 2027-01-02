/* ==========================================================================================================
   HIGH NOON'S BIG BUTTONS, for a phone held upright (Jan 2, 2027)
   The same pad the Campaign Trail and the Hotel use (040), with High Noon's own buttons on it:
     · posters      Step out · the three styles · the three difficulties · Menu
     · standoff     Hand (hold it) and DRAW · the three styles · Menu
     · guns up      FIRE where DRAW was (tap, or hold for rapid fire) · Menu
     · after        Next shot, then Again / See it again · Menu
     · Baxter       Next while he talks; Hand and DRAW in his duels
   You look and aim with a finger on the picture, and press with the other thumb.

   noonPadView() says what each button is right now; the class only shows it. The buttons are made once and never
   taken away, only relabelled: a button that vanished under a held thumb would never hear it let go.
   ========================================================================================================== */

/** Are High Noon's big buttons in use (phone upright)? Baxter's lessons also keep the small ones on the picture, because he points at them. */
function noonPadUp() { return isPortrait() && !!NOON && !NOON.lv.lesson; }

/**
 * What the pad shows right now: up to four rows of up to three buttons. Each is { t: label, s: small words, c: style
 * ('act' gold, 'on' picked, 'off' faded, 'small'), go: what a press does, hold: 'hand' or 'fire' if it works while held }.
 */
function noonPadView() {
  if (MODE === 'ladder') { const D = DUEL_LADDER, i = D.next, b = (t, go) => ({ t, s: '', c: 'small', go: () => { SFX.click(); LADDER_UI.guns = false; go(); } });   // the wall: straight to the next duel, or tap any poster
    return [[{ t: 'Duel ' + (i + 1), s: LADDER[i].title, c: 'act', go: () => { SFX.click(); D.play(i); } }], [b('Quick duel', () => startNoon()), b('Gun finishes', () => { LADDER_UI.guns = true; })], [...(bxKnown() ? [b('Learn with Baxter', noonLearn)] : []), b('Back', () => { MODE = 'menu'; })]]; }
  const N = NOON, q = N.sim, lesson = !!N.lv.lesson, menu = { t: lesson ? 'Leave' : 'Menu', s: '', c: 'small', go: lesson ? tutLeave : N.lv.rung != null ? openLadder : noonExit }; if (N.lv.rung != null) menu.t = 'The ladder';
  if (tutTalking()) return [[{ t: 'Next', s: 'Tap to go on', c: 'act', go: tutPress }], [menu]];
  if (N.mode === 'replay') return [[{ t: N.rp && N.rp.paused ? 'Play' : 'Pause', s: 'The replay', c: 'act', go: () => { if (N.rp) N.rp.paused = !N.rp.paused; } }, { t: 'Stop', s: 'Back to the posters', go: noonStopReplay }], [menu]];
  // the three styles: any one is a single tap away
  const pick = N.mode === 'intro' || q.ph === 'tension', words = { fan: 'Fastest', roll: 'Wide swings', cock: 'Most accurate' };
  const styles = lesson ? [] : SO_KEYS.map(k => ({ t: SO_STY[k].name, s: words[k], c: N.inp.style === k ? 'on' : pick ? '' : 'off', go: () => noonStyle(k) }));
  if (N.mode === 'intro') return [[{ t: 'Step out', s: 'Start the duel', c: 'act', go: noonPlay }], styles, lesson ? [] : SO_DK.map(k => ({ t: SO_DIFF[k].name, s: '', c: 'small' + (N.S.diff === k ? ' on' : ''), go: () => { SFX.click(); noonDiff(k); } })), lesson || !bxKnown() ? [menu] : [{ t: 'Learn with Baxter', s: '', c: 'small', go: noonLearn }, menu]];
  if (q.ph === 'done') {
    if (N.recap && !N.recap.over) return [[{ t: 'Next shot', s: 'What happened', c: 'act', go: () => N.recap && N.recap.next() }], [menu]];
    if (N.lv.rung != null) { const [a, ...b] = ladderNext(N); return [[a], b.map(o => Object.assign({ c: 'small' }, o))]; }   // a ladder duel: the same choices as its card
    return lesson ? [[menu]] : [[{ t: N.lv.id === 'threeway' ? 'New mix' : 'Again', s: 'Another duel', c: 'act', go: noonRetry }, N.recap ? { t: 'The list', s: 'Every shot', go: () => { N.recap = null; } } : { t: 'Replay', s: 'Watch it again', go: () => { const r = noonStore.get()[0]; if (r) noonWatch(r); } }], [menu]]; }
  const gaze = q.D.gaze, up = q.ph !== 'tension';
  const fire = { t: 'FIRE', s: 'Hold for rapid fire', c: 'act', hold: 'fire', go: () => { N.held = true; noonEarly(); } };
  const main = up ? fire : gaze ? { t: 'DRAW', s: 'Go for your gun', c: 'act red', go: () => { N.inp.draw = true; SFX.click(); } } : { t: 'Wait', s: 'for the first move', c: 'off', go: () => {} };
  return [gaze ? [{ t: 'Hand', s: up ? '' : 'Hold: to your gun', c: up ? 'off' : N.handBtn ? 'on' : '', hold: 'hand', go: () => { if (q.ph === 'tension') { N.handBtn = true; SFX.click(); } } }, main] : [main], styles, [menu]];
}

/** The pad itself: twelve buttons in four rows inside the shared pad. */
class NoonPad {
  /** rows / btns = the page's parts; held = which finger holds which button ('hand' or 'fire'); key = what's showing, so nothing is redrawn needlessly. */
  constructor() {
    this.held = new Map(); this.key = ''; const P = padBuild(), box = this.box = document.createElement('div'); box.className = 'noon';
    const css = document.createElement('style'); css.textContent = `#pad .noon{display:none;flex:1;flex-direction:column;gap:10px;min-height:0;justify-content:center}#pad .noon .r:first-child{flex:1.5;max-height:190px}#pad .noon .r{max-height:110px}#pad .noon .r.low{flex:.55;max-height:62px}#pad .noon button *{pointer-events:none}#pad .noon button.red{background:#a8402e;color:#fff8ec;border-color:#6e2418}#pad .noon button.red small{color:#ffd9cc}#pad .noon .r:first-child button{font-size:30px}#pad .noon button.small{font-size:16px;padding:2px;border-radius:14px}#pad .noon button.hit{transform:scale(.95,.9);filter:brightness(1.12)}#pad .noon button{transition:transform .09s;min-width:0}`; document.head.appendChild(css);
    this.rows = [0, 1, 2, 3].map(r => { const row = document.createElement('div'); row.className = 'r'; box.append(row); return { row, btns: Array.from({ length: 3 }, (_, c) => { const b = document.createElement('button'); row.append(b); b.addEventListener('pointerdown', e => this.press(e, r, c, b)); b.addEventListener('contextmenu', e => e.preventDefault()); return b; }) }; });
    P.d.insertBefore(box, P.msg); const up = e => this.lift(e.pointerId); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); addEventListener('blur', () => { for (const id of [...this.held.keys()]) this.lift(id); }); }
  /** A button goes down: it squashes on the same frame, then does its job. What it does is worked out now, not when it was last labelled. */
  press(e, r, c, b) { e.preventDefault(); if (!(MODE === 'ladder' || (NOON && MODE === 'noon')) || PAUSED) return; audio(); const o = (noonPadView()[r] || [])[c]; if (!o) return; b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 110); vib(8);
    if (o.hold) this.held.set(e.pointerId, o.hold); o.go(); this.show(); }
  /** A finger lifts anywhere: let go of whatever it held. */
  lift(id) { const k = this.held.get(id); if (!k) return; this.held.delete(id); if (!NOON) return; if (k === 'hand') NOON.handBtn = false; else NOON.held = false; }
  /** Puts the right words on the buttons, or hides them when High Noon isn't on or the phone is sideways. */
  show() {
    const on = (MODE === 'ladder' || (MODE === 'noon' && !!NOON)) && isPortrait() && !SETT, rows = on ? noonPadView() : null, key = on ? JSON.stringify(rows.map(r => r.map(o => [o.t, o.s, o.c]))) : ''; if (key === this.key) return; this.key = key; this.box.style.display = on ? 'flex' : 'none'; PAD.msg.style.display = on ? 'none' : padPlay() ? 'none' : 'flex'; if (!on) return;
    this.rows.forEach(({ row, btns }, r) => { const list = rows[r] || []; row.style.display = list.length ? 'flex' : 'none'; row.classList.toggle('low', list.length > 0 && list.every(o => /small/.test(o.c || '')));   // low = a thin row (Menu, the difficulties): harder to hit by mistake
      btns.forEach((b, c) => { const o = list[c]; b.style.display = o ? '' : 'none'; if (!o) return; const h = o.t + (o.s ? '<small>' + o.s + '</small>' : ''); if (b._h !== h) { b.innerHTML = h; b._h = h; } b.className = (o.c || '') + (b.classList.contains('hit') ? ' hit' : ''); }); }); }
}
/** High Noon's pad, made the first time a phone is upright (null until then). */
let NOON_PAD = null;
// Every frame, so DRAW turns into FIRE on the very frame the guns come up.
PIPES.update.after('178_noon_pad#show', 7809, function () { if (!NOON_PAD) { if ((MODE !== 'noon' && MODE !== 'ladder') || !isPortrait()) return; NOON_PAD = new NoonPad(); } NOON_PAD.show(); });
if (window.__TESTMODE) Object.assign(window.__DGX, { noonPadView, noonPadUp, noonPad: () => NOON_PAD, BTNS_: () => BTNS.slice() });

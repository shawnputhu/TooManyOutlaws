/* ---------- Mouth shapes for speech (Dec 31, approved in the Review Hub) ----------
   One shared system makes a speaking character's mouth match the words in their speech bubble.
     MOUTH_OF      which shape each letter makes (vowels open the mouth; m/b/p close it; f/v bite the lip…).
     MOUTH_SMALL   the 8 shapes merged into the 4 that fit a gameplay-size mouth (only 4–6 pixels wide).
     mouthPaint    draws a shape into a character's mouth box, pixel by pixel.
     mouthFace     "what mouth is he making right now?" from the line and how many letters have typed so far.
   Each character only needs to know where his mouth box sits; the shapes and the timing are shared. */

/** The mouth's colours: inside, teeth, tongue and a lip shade (each character can pass his own lip colour). */
const MOUTH_COL = { dark: '#5a1e16', teeth: '#fffaf0', tongue: '#d8665a', lip: '#c86a5a' };

/** Letter → shape. Anything not listed (spaces, punctuation) rests the mouth. */
const MOUTH_OF = (() => {
  const m = {};
  const put = (s, k) => [...s].forEach(c => m[c] = k);
  put('ai', 'open'); put('e', 'wide'); put('o', 'round'); put('uwq', 'pucker'); put('mbp', 'closed');
  put('fv', 'bite'); put('lt', 'tongue'); put('dnszckgxjyrh', 'wide');
  return m;
})();

/** The 8 large shapes merge into 4 small ones at gameplay size. */
const MOUTH_SMALL = { closed: 'closed', rest: 'closed', open: 'open', wide: 'open', round: 'round', pucker: 'round', bite: 'teeth', tongue: 'teeth' };

/**
 * Draws one shape into a mouth box.
 *   P(x, y, w, h, colour)  puts pixels (the character's own pixel-drawing function)
 *   shape                  one of the 8 shape names
 *   x0, y0, w, h           the mouth box in the sprite's pixels
 *   lip                    the character's lip colour
 *   big                    true on a large (64-grid) sprite: all 8 shapes; false: the 4 small ones
 * Every shape is centred in the box; "w-2" etc. keep the corners free so it reads as a mouth, not a stripe.
 */
function mouthPaint(P, shape, x0, y0, w, h, lip, big) {
  const C = MOUTH_COL, cx = x0 + w / 2, mid = y0 + Math.floor((h - 1) / 2);
  const c = (ww, y, col, hh) => P(Math.round(cx - ww / 2), y, ww, hh || 1, col);   // a centred row of ww pixels
  if (!big) {
    const s = MOUTH_SMALL[shape] || 'closed';
    if (s === 'closed') { c(w - 2, y0 + h - 2, C.dark); }
    else if (s === 'open') { c(w - 2, y0, C.teeth); c(w - 2, y0 + 1, C.dark); if (h > 2) c(w - 4, y0 + 2, C.dark); }
    else if (s === 'round') { c(2, y0, C.teeth); c(2, y0 + 1, C.dark, h - 1); }
    else if (s === 'teeth') { c(w - 2, y0, C.dark); c(w - 2, y0 + 1, C.teeth); if (h > 2) c(w - 4, y0 + 2, lip); }
    return;
  }
  if (shape === 'rest') { c(w - 4, mid, C.dark); }
  else if (shape === 'closed') { c(w - 2, mid, C.dark); c(w - 4, mid + 1, lip); }
  else if (shape === 'open') { c(w - 4, y0, C.dark); c(w - 2, y0 + 1, C.dark, h - 2); c(w - 4, y0 + h - 1, C.dark); c(w - 4, y0 + 1, C.teeth); c(w - 6, y0 + h - 2, C.tongue); }
  else if (shape === 'wide') { P(x0 + 1, y0, 1, 1, C.dark); P(x0 + w - 2, y0, 1, 1, C.dark); c(w - 2, y0 + 1, C.teeth); c(w - 2, y0 + 2, C.dark, Math.max(1, h - 4)); c(w - 4, y0 + h - 2, C.dark); }
  else if (shape === 'round') { c(2, y0, C.dark); c(4, y0 + 1, C.dark, h - 2); c(2, y0 + h - 1, C.dark); c(2, y0 + 1, C.teeth); }
  else if (shape === 'pucker') { c(4, mid - 1, lip); c(4, mid + 2, lip); c(2, mid, C.dark, 2); P(Math.round(cx - 3), mid, 1, 2, lip); P(Math.round(cx + 2), mid, 1, 2, lip); }
  else if (shape === 'bite') { c(w - 2, y0 + 1, C.dark); c(w - 2, y0 + 2, C.teeth); c(w - 4, y0 + 3, lip); }
  else if (shape === 'tongue') { c(w - 2, y0 + 1, C.dark, Math.max(2, h - 3)); c(w - 4, y0 + 1, C.teeth); c(2, y0 + 2, C.tongue); }
}

/**
 * The face key for "he's saying `text` and `typed` letters have appeared so far".
 * Returns 'm_closed' | 'm_open' | 'm_round' | 'm_teeth' while the line is still typing (from the letter appearing
 * now), or null once the whole line is out (the caller then shows his normal face).
 * A full stop, ! or ? just before the current letter holds the mouth closed for that beat.
 */
function mouthFace(text, typed) {
  if (!text) return null;
  const i = Math.floor(typed);
  if (i < 0 || i >= text.length) return null;
  const ch = text[i].toLowerCase(), prev = i > 0 ? text[i - 1] : '';
  if ('.!?'.includes(prev) && ch === ' ') return 'm_closed';
  return 'm_' + (MOUTH_SMALL[MOUTH_OF[ch] || 'rest']);
}

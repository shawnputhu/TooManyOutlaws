/* ---------- Baxter's shack on the map, and when his scene plays (approved Dec 31) ----------
   1. "A Dozen 'Til You Drop" plays once: after you've beaten the 5th boss (the Cattle Ranch), the first time you leave the
      Gunsmith (shop and counter) having bought something. Then the game carries on to wherever you were heading.
   2. His shack is on the map, and his lessons are open, from the moment you've beaten level 5 (Shawn, Jan 2), on its own path up from Smitty's. Its card starts or carries on the tutorial,
      goes back to any lesson you've finished, and replays the scene. The Journal replays the scene too. */

/** Are Baxter's lessons open? Yes once level 5 is beaten (or the scene has been seen, or in debug). SAVE.high = your best score on each level. */
const bxKnown = () => !!(SAVE.dzSeen || ((SAVE.high || [])[4] || 0) > 0 || DBG.unlocked);
/** Goes to lesson i. If you haven't met Baxter yet (you came straight here instead of by the Gunsmith), his scene plays first. */
function bxLearn(i) { if (SAVE.dzSeen || DBG.unlocked) startTutorial(i); else playDozen(() => startTutorial(i)); }
/** Plays the scene, then `then`. */
function playDozen(then) { playStory(dozenScene(), () => { SAVE.dzSeen = true; try { persist(); } catch (e) {} then(); }); }

// --- when it plays ---
/** SHOPPING: bank = your money when you went in (null = not in the shop), bought = you've bought something this visit. */
const SHOPPING = { bank: null, bought: false };
const SHOP_SCREENS = ['gunsmith', 'loadout'];   // the shop and Smitty's counter: walking between them isn't leaving
ENGINE.world.events.on(ModeChanged, e => {
  if (SHOPPING.bank != null && bank() < SHOPPING.bank) SHOPPING.bought = true;
  SHOPPING.bank = e.to === 'gunsmith' ? bank() : null;
  if (SHOP_SCREENS.includes(e.to)) return;
  const play = SHOPPING.bought && SHOP_SCREENS.includes(e.from) && !SAVE.dzSeen && ((SAVE.high || [])[4] || 0) > 0;
  SHOPPING.bought = false; if (play) playDozen(() => { MODE = e.to; });
});

// --- his shack on the map ---
/** Where it sits: its marker's x, and the bottom of the picture. */
const TRAIL_BX = { x: 72, y: 150 };
/** The map icon: his shack, cut from the yard picture once it has loaded. */
let TRAIL_BX_IMG = null;
function trailBxImg() {
  if (TRAIL_BX_IMG) return TRAIL_BX_IMG; const yard = sceneImg('shack', 'shack_yard'); if (!picReady(yard)) return null;
  const c = document.createElement('canvas'); c.width = 135; c.height = 75; const g = c.getContext('2d'); g.drawImage(yard, 138, 30, 135, 75, 0, 0, 135, 75);
  g.clearRect(0, 18, 3, 57); g.clearRect(132, 18, 3, 57); return TRAIL_BX_IMG = c;    // trim the yard showing either side of the porch posts
}
/** The path up from Smitty's, the shack, and its round gold marker, which pulses until you've finished the tutorial. */
function trailBxDraw(g, t) {
  const P = TRAIL_BX, im = trailBxImg(), y = P.y + 30;
  g.setLineDash([10, 8]); g.strokeStyle = '#8a5a2b'; g.lineWidth = 3; g.beginPath(); g.moveTo(TRAIL_GS.x, TRAIL_GS.y - 48); g.lineTo(P.x, y); g.stroke(); g.setLineDash([]);
  if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, P.x - 45, P.y - 32, 90, 50); }
  const hov = MODE === 'trail' && TRAIL && TRAIL.pop == null && Math.abs(mx - P.x) <= 44 && my >= P.y - 44 && my <= P.y + 48;
  if (bxDone() < BX_LESSONS.length || hov) { g.beginPath(); g.arc(P.x, y, 17 + Math.sin(t * 5) * 3, 0, 7); g.strokeStyle = '#f2c94c'; g.lineWidth = 3; g.stroke(); }
  g.beginPath(); g.arc(P.x, y, 12, 0, 7); g.fillStyle = '#b07a1e'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff8ec'; g.stroke();
  g.fillStyle = '#fff8ec'; g.beginPath(); g.moveTo(P.x - 3, y - 6); g.lineTo(P.x + 6, y); g.lineTo(P.x - 3, y + 6); g.closePath(); g.fill();
}
TRAIL_STOPS.push({ at: TRAIL_BX, pop: 'bx', show: bxKnown, draw: trailBxDraw });
/** His card: the shack, the five lessons (finished ones can be replayed, the next one is gold), the scene again, Close and Start. */
function trailBxPop(g) {
  BTNS.push({ x: 0, y: 0, w: W, h: H, cb: () => {}, quiet: true }); g.fillStyle = 'rgba(20,10,4,0.55)'; g.fillRect(0, 0, W, H);   // dims the map and catches stray taps
  const PW = 620, PH = 350, X = 480 - PW / 2, Y = 90, n = bxDone(), all = n >= BX_LESSONS.length, im = trailBxImg();
  rr(g, X, Y, PW, PH, 18); g.fillStyle = '#f6e7c8'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#5a3518'; g.stroke();
  if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, X + 28, Y + 24, 135, 75); }
  txt(g, 'Baxter’s Shack', X + 385, Y + 42, 30, '#3a2414'); sans(g, 'Learn to duel from the best in the county', X + 385, Y + 74, 14, '#7a5a3a', 'center', 700);
  BX_LESSONS.forEach((L, i) => { const open = i <= n, done = i < n;
    button(g, X + 28 + (i % 2) * 288, Y + 116 + Math.floor(i / 2) * 50, 276, 42, (done ? '✓ ' : '') + (i + 1) + ' · ' + L.title, () => { if (open) bxLearn(i); }, { size: 15, r: 12, fill: i === n ? '#f2c94c' : done ? '#dfeecb' : '#fff8ec', disabled: !open }); });
  button(g, X + 316, Y + 216, 276, 42, '▶ “A Dozen ’Til You Drop”', () => playDozen(() => openTrail('bx')), { size: 14, r: 12, fill: '#fff8ec' });
  button(g, X + PW / 2 - 200, Y + PH - 66, 190, 46, 'Close', () => { TRAIL.pop = null; }, { size: 18 });
  button(g, X + PW / 2 + 10, Y + PH - 66, 190, 46, all ? 'Start over' : n ? 'Carry on' : 'Start', () => bxLearn(all ? 0 : n), { size: 20, fill: '#f2c94c' });
}
PIPES.drawTrailPop.around('225_baxter_trail#pop', 9501, function (next, g, k) { return k === 'bx' ? trailBxPop(g) : next(g, k); });

// --- the Journal: replay the scene, beside the Gunsmith scene's replay button (on Smitty's receipt) ---
{ const old = jBackDocs; jBackDocs = function (g) { old(g); const L = jDocList(); if (!L.length || !JN || !SAVE.dzSeen || L[clamp(JN.docK || 0, 0, L.length - 1)] !== 'gs') return;
  button(g, 578, 100, 220, 30, 'Replay “A Dozen ’Til You Drop”', () => playDozen(() => { MODE = 'journal'; }), { size: 12, r: 10, fill: '#f2c94c' }); }; }
if (window.__TESTMODE) Object.assign(window.__DGX, { SHOPPING, TRAIL_BX, bxKnown, bxLearn, playDozen });

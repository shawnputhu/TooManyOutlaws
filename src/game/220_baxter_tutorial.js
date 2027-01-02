/* ---------- Baxter's tutorial (approved Dec 31 – Jan 2) ----------
   You ride out to Baxter Scruffs's shack. He wins a duel in his yard, then coaches you through five short duels in his
   yard against René Rondo, who comes back more bandaged every time. Built on High Noon's real engine (170 / 175), so
   every rule you learn is the rule you'll play by.
     bxCtrl        the controls in Baxter's words, for the device you're on
     BX_LESSONS    the five lessons: what he says, who you duel, the reminder shown while you duel, his replies
     BaxterOpening the opening duel (played by 206_story_scene.js, like any scene)
     Coach         his talking panel along the bottom: reusable, give it any TALKERS character
     TUT           the run through the lessons: which one you're on, and what stage of it
   Progress is saved (SAVE.bx = { done: lessons finished }), so you can leave and carry on later. */

/** The controls, in Baxter's words: on a touch screen your finger does everything; otherwise the mouse and a few keys. */
const bxCtrl = () => TOUCH
  ? { gaze: 'Your finger is your gaze, not your gun: it just shows who you\'re looking at. To look around, drag it across the street.', hand: 'Hold the Hand button', draw: 'Tap DRAW', shoot: 'tap each man' }
  : { gaze: 'See that soft circle? That\'s your gaze, not your gun: it just shows who you\'re looking at. To look around, move your mouse.', hand: 'Hold D', draw: 'Press Space, or A,', shoot: 'click each man (or press Space)' };
/**
 * The lessons. men: spot = where he stands (15 far left, 16 near left, 17 close right), e = his eyes ('sad' = Worried),
 * sp = his speed colour, look = which René (his clothes are drawn in that colour: RENE_SPEED in sprites/outlaw/outlaw.py,
 * keep the two in step). say = before the duel (a function, so the controls fit the device) · tip = the reminder while you
 * duel · win / lose = his replies. None of them mention picking a shooting style: that comes with the styles themselves.
 */
const BX_LESSONS = [
  { id: 'stare', title: 'Your stare', names: ['René Rondo'], men: [{ spot: 16, e: 'sad', sp: 'green', look: 'rene0' }],
    say: C => ['Here comes René Rondo. Fancies himself a duelist. Let\'s teach him otherwise.', 'Lesson one, partner: your eyes do the work.', C.gaze,
      'The ring over his head is his nerve. Look at him and it fills faster. Staring only rattles him: it won\'t make him pick you.',
      'When his ring fills, he goes for his gun and yours comes up. Then ' + C.shoot + ' before he fires.'],
    tip: 'Look at René until his ring fills, then shoot him', win: 'That\'s the way! He cracked because you stared him down.', lose: 'Shucks. Stare at him, then shoot quick when it breaks.' },
  { id: 'hand', title: 'Your hand and DRAW', names: ['René Rondo', 'Dusty'], men: [{ spot: 15, e: 'sad', sp: 'blue', look: 'rene1' }, { spot: 17, e: 'sad', sp: 'green' }],
    say: C => ['René\'s back with a bandage on his head, and he brought a friend.', 'Now your hand. ' + C.hand + ' and it creeps down to your grip. Just a tap is a twitch: it catches their eyes.',
      'A hand on the grip draws faster, but every eye in town comes to you.', C.draw + ' and you touch your gun first. That breaks the standoff on your terms.'],
    tip: 'Creep your hand down, then DRAW and shoot them both', win: 'Smooth! You picked the moment, not him.', lose: 'Close one. Creep that hand down, then DRAW when you\'re ready.' },
  { id: 'notches', title: 'Notches', names: ['René Rondo', 'Hank'], men: [{ spot: 15, e: 'sad', sp: 'yellow', look: 'rene2' }, { spot: 17, e: 'sad', sp: 'yellow' }],
    say: () => ['René again? He never learns. New friend too.', 'See the yellow? A man\'s colour is his speed. Green\'s the slowest, then blue, yellow, orange, red, and purple\'s the quickest.', 'Every notch on a ring is half a second. The fewer notches left, the sooner he fires.',
      'When the guns come up, shoot them in the order of the little numbers.'],
    tip: 'Shoot them in the order of the little numbers', win: 'Quick hands! You beat his notches.', lose: 'Count the notches. He fires when they run out.' },
  { id: 'turn', title: 'Turn them on each other', names: ['René Rondo', 'Hank'], men: [{ spot: 15, e: 'sad', sp: 'orange', look: 'rene3' }, { spot: 17, e: 'sad', sp: 'yellow' }],
    say: () => ['Wrapped up like a parcel and René still came back.', 'Two Worried men. A Worried man shoots whoever he\'s looking at.', 'So wait till they\'re looking at each other, then DRAW, and let them do your work for you.', 'Whoever\'s still standing, finish him.'],
    tip: 'When they look at each other, DRAW', win: 'Ha! They did half the job for you.', lose: 'Watch where their eyes land when it breaks.' },
  { id: 'last', title: 'Last man standing', names: ['René Rondo', 'Hank', 'Slim'], men: [{ spot: 15, e: 'sad', sp: 'purple', look: 'rene4' }, { spot: 16, e: 'sad', sp: 'yellow' }, { spot: 17, e: 'sad', sp: 'yellow' }],
    say: () => ['Well, I\'ll be. René\'s more bandage than man now. And purple: that\'s the quickest there is.', 'Last lesson. Three of them.', 'When a man runs out of others to shoot, he turns on you. So you\'ve got to be the last one standing.', 'Plan it in the standoff, then react. You\'ve got this, partner.'],
    tip: 'Turn them on each other, then finish whoever is left', win: 'You\'re a natural! Come back when there\'s a bounty on the board.', lose: 'Three\'s a crowd. Make them turn on each other first.' }];
/** What he says before the very first lesson, and when you've finished them all. */
const BX_HELLO = ['Howdy, partner! Name\'s Baxter Scruffs.', 'Out here a duel ain\'t about who\'s fastest. It\'s about who cracks first.'];
const BX_BYE = ['That\'s all I can teach you. Now go make them nervous.'];
/** Lessons finished so far (0–5). */
const bxDone = () => (SAVE.bx && SAVE.bx.done) || 0;

/** The backdrop for the lessons: his yard, and Baxter on the porch watching (alone = leave him off: he's in the duel himself). z zooms round the duel for the gun view, like the street does. */
function bxShackBg(g, t, f, z, alone) {
  g.save(); if (z && z !== 1) { g.translate(480, 190); g.scale(z, z); g.translate(-480, -190); } g.imageSmoothingEnabled = false;
  const yard = sceneImg('shack', 'shack_yard'), him = BX_IMG('qL_stand');   // qL: turned to face the yard, watching the duel
  if (picReady(yard)) g.drawImage(yard, 0, 0, 960, 540); else { g.fillStyle = '#d4ac78'; g.fillRect(0, 0, 960, 540); }
  if (picReady(him) && !alone) g.drawImage(him, 600, 183, 96, 120); g.restore();
}

/**
 * The opening duel, in front of his shack (about 11 s; place = 'street' plays it on Main Street instead, saved for later): ONE outlaw and a straight draw. Baxter strums, swings the guitar onto his
 * back and faces the man; the man's ring fills; he touches his gun, and Baxter still draws first. Then the hat tip, and he
 * strides up to you. Captions explain each beat.
 */
class BaxterOpening {
  constructor(place) {
    this.place = place || 'shack'; this.t = 0; this.prev = -1; this.over = false;
    // the outlaw, shaped like one of the duel engine's men so the duel's own drawing code can draw his ring and sweat
    this.man = { i: 0, e: 'sad', spd: 'red', nerve: 0, flick: 0, twitch: 0, alive: true, s: 8, x: 700, foot: 470, downT: 6.25 };
  }
  update(dt) { this.t += dt; if (this.t > 11.2) this.over = true; }
  press() { if (this.t > 1.5) { SFX.click(); this.over = true; } }
  finish() { this.over = true; }
  draw(g) {
    const t = this.t, A = this.man, cue = (at, fn) => { if (this.prev < at && t >= at) fn(); };
    if (this.place === 'street') { stDraw(g, 1); stClock(g, Math.min(1, t / 9), 1); stShimmer(g, t); } else bxShackBg(g, t, 0, 1, true); g.imageSmoothingEnabled = false;
    A.nerve = clamp((t - 3) / 3, 0, 1); A.alive = t < A.downT; const broke = t >= 6;                    // his nerve fills from 3 s to 6 s, when he goes for it
    const im = OL_IMG('red', !broke ? 'sideL_stand' : t < 6.12 ? 'sideL_draw1' : 'sideL_draw2', true);   // his gun comes up… and never gets a shot off
    if (picReady(im)) { const h = 22 * A.s, w = h * 0.8, k = clamp((t - A.downT) / 0.34, 0, 1); g.save(); g.translate(A.x, A.foot); g.rotate(k * k * 1.5); g.drawImage(im, -w / 2, -h + (!broke ? Math.sin(t * 3) * 0.6 : 0), w, h); g.restore(); }
    if (!broke && t >= 3) { arSweat(g, A, t); soRing3(g, A.x, A.foot - 22 * A.s - 28, 22, A, { eye: 'you', type: A.e, fill: A.nerve, tense: true, spd: A.spd, nv: A.nerve, cue: { beat: true, trail: true } }, t); }
    if (broke && t < 6.3) {                                                                             // the flash where his hand touches his gun
      const k = (t - 6) / 0.3, hx = A.x - 2.5 * A.s, hy = A.foot - 9.7 * A.s; g.fillStyle = `rgba(255,250,220,${1 - k})`; g.beginPath();
      for (let j = 0; j < 16; j++) { const q = j * Math.PI / 8, r = (j % 2 ? 8 : 26) * (0.6 + k * 0.9); g.lineTo(hx + Math.cos(q) * r, hy + Math.sin(q) * r); } g.fill();
    }
    // Baxter: strumming → swings the guitar onto his back → side-on, facing him → draws and fires → tips his hat → strides up to you
    const guitar = ['q_guitar1', 'q_guitar3', 'q_guitar2', 'q_guitar3'][Math.floor(t * 3) % 4], walk = clamp((t - 8.6) / 2.2, 0, 1), s = 2 + walk * 0.9, x = 300 + walk * 180, foot = 460 + walk * 70;
    const beats = [[3, guitar], [3.25, 'q_swing1'], [3.5, 'q_swing2'], [6.05, 'side_stand'], [6.12, 'side_draw1'], [6.2, 'side_draw2'], [6.32, 'side_fire2'], [7, 'side_fire1'], [7.5, 'q_tip1'], [8.6, 'q_tip2'], [99, 'front_walk' + (1 + Math.floor(t * 6) % 4)]];   // [until when, which frame]
    const him = BX_IMG(beats.find(b => t < b[0])[1], true); if (picReady(him)) g.drawImage(him, x - 32 * s, foot - 80 * s, 64 * s, 80 * s);
    if (t < 3) [0, 1, 2].forEach(i => { const ph = (t * 0.5 + i / 3) % 1, n = BX_IMG('note' + (1 + i % 2)); if (picReady(n)) { g.globalAlpha = 1 - ph; g.drawImage(n, x + 40 + Math.sin(ph * 6 + i) * 8, foot - 150 - ph * 50, 16, 20); g.globalAlpha = 1; } });
    const words = [[3, 'High noon. Baxter Scruffs, and a man who wants his title.'], [4, 'Watch the man\'s ring fill: that\'s his nerve.'], [6, 'Baxter just waits for him, calm as Sunday.'], [7, 'He touches his gun first, and Baxter still beats him.'], [8.6, 'Not a scratch on him.'], [99, 'He\'s coming over to you…']];
    rr(g, 180, 14, 600, 52, 14); g.fillStyle = 'rgba(20,16,12,0.78)'; g.fill(); txt(g, words.find(w => t < w[0])[1], 480, 40, 18, '#fff1c4');
    for (let b = 0; b < 4; b++) cue(0.3 + b * 0.66, () => dzStrum(b % 2 ? 'D' : 'G', 0.05)); cue(6, () => soSfx.play('draw')); cue(6.25, () => gunshot(0.9)); cue(6.6, () => noise(0.14, 300, 0.2));   // strums · the draw · the shot · he hits the dirt
    this.prev = t;
  }
}

/**
 * Coach: a talking panel along the bottom of the screen. say(lines, after, mood) reads the lines out one at a time; press()
 * shows the rest of a line at once, then goes to the next; `after` runs on the last press. mood: 'wince' (you got shot) or
 * 'thumbs' (you won) shows that face for a moment first. Left alone for a while, Baxter plays his guitar.
 */
class Coach {
  constructor(who) { this.who = who; this.mouth = new MouthSpeaker(who, 26); this.lines = []; this.after = null; this.idle = 0; this.mood = null; this.moodT = 0; this.t = 0; this.pop = 1; }
  say(lines, after, mood) { this.lines = lines.slice(); this.after = after; this.mood = mood || null; this.moodT = 0; this.next(); }
  next() { this.mouth.say(this.lines.shift() || ''); this.idle = 0; this.pop = 0; }   // pop: 0 → 1, the bubble springing open for a new line
  press() { SFX.click(); if (!this.mouth.done()) { this.mouth.finish(); return; } if (this.lines.length) this.next(); else if (this.after) { const f = this.after; this.after = null; f(); } }
  update(dt) { this.t += dt; this.mouth.step(dt); this.pop = Math.min(1, this.pop + dt * 7); this.idle = this.mouth.done() ? this.idle + dt : 0; this.moodT += dt; if (this.moodT > (this.mood === 'wince' ? 1.1 : 2.6)) this.mood = null; }
  draw(g) {
    const Y = 330, M = this.mouth, sh = M.done() ? 'rest' : M.shape(); g.save(); g.fillStyle = '#5a3a1c'; g.fillRect(0, Y, 960, 210);
    for (let y = 0; y < 210; y += 14) { g.fillStyle = y % 28 ? '#6e4420' : '#5a3a1c'; g.fillRect(0, Y + y, 960, 13); } g.fillStyle = '#3e2812'; g.fillRect(0, Y, 960, 4); g.imageSmoothingEnabled = false;
    // his face: the mood, or his guitar if it's been quiet, or talking (he grins whenever his mouth is at rest)
    const im = this.mood ? BX_IMG('front_' + this.mood, true) : this.idle > 2.5 ? BX_IMG(['q_guitar1', 'q_guitar3', 'q_guitar2', 'q_guitar3'][Math.floor(this.t * 3) % 4], true) : sh === 'rest' ? BX_IMG('front_stand', true) : talkerSprite(this.who, sh);
    const shake = this.mood === 'wince' && this.moodT < 0.25 ? Math.sin(this.moodT * 60) * 3 : 0; if (picReady(im)) g.drawImage(im, 24 + shake, Y + 10, 152, 190);
    const size = 18, lines = speechWrap(g, M.text, 680, size), h = Math.max(70, 30 + lines.length * (size + 7)), w = 736, x = 200, y = Y + (210 - h) / 2, sq = Math.sin(this.pop * Math.PI) * 0.05;   // sq: a small squash as the bubble pops
    g.translate(x, y + h / 2); g.scale(1 + sq, 1 - sq); g.translate(-x, -y - h / 2);
    if (M.text) speechBubble(g, x, y, w, h, 150, y + h / 2, lines, size, { typed: M.shown().length, next: M.done() && (this.lines.length > 0 || !!this.after), maxLen: 30, minLen: 18 }); g.restore();
  }
}

/** TUT = the tutorial while you're in it: i = the lesson (0–4), step = 'talk' (before), 'duel', or 'reply' (after), coach = his panel. */
let TUT = null;
/** Starts at a lesson (the next one you haven't finished, unless told). The opening duel plays first when you start from lesson 1. */
function startTutorial(i) { i = i == null ? Math.min(bxDone(), BX_LESSONS.length - 1) : i; sceneLoad(); if (i === 0) playStory(new BaxterOpening(), () => tutLesson(0)); else { try { musicStop(0.5); } catch (e) {} tutLesson(i); } }
/** Sets up lesson i as a High Noon duel in his yard, with Baxter talking you in. again = you're having another go, so he skips the talk. */
function tutLesson(i, again) {
  const L = BX_LESSONS[i], S = noonNewSet('gunslinger'), lv = { id: 'bx-' + L.id, title: 'Lesson ' + (i + 1) + ' · ' + L.title, names: L.names, bg: bxShackBg, lesson: L, number: i + 1 };
  L.men.forEach(m => { noonAddMan(S, m.spot, m.e, null, m.sp); S.men[S.men.length - 1].look = m.look; }); startNoon({ S, lv, diff: 'gunslinger' });
  TUT = { i, step: 'talk', coach: new Coach('baxter') }; const go = () => { TUT.step = 'duel'; };
  if (again) go(); else TUT.coach.say(i === 0 ? BX_HELLO.concat(L.say(bxCtrl())) : L.say(bxCtrl()), go);
}
/** The duel is over: he winces or gives you the thumbs up, and then it's the next lesson, another go, or goodbye. */
function tutReply() {
  const i = TUT.i, L = BX_LESSONS[i], res = NOON.sim.res, last = i === BX_LESSONS.length - 1; TUT.step = 'reply';
  if (!res.win) { TUT.coach.say([L.lose + (TOUCH ? ' Tap' : ' Click') + ' to go again.'], () => tutLesson(i, true), res.youDead ? 'wince' : null); return; }
  if (i >= bxDone()) { SAVE.bx = { ...(SAVE.bx || {}), done: i + 1 }; try { persist(); } catch (e) {} }
  TUT.coach.say(last ? [L.win, ...BX_BYE] : [L.win], last ? tutLeave : () => tutLesson(i + 1), 'thumbs');
}
/** Back to the map, with his card open. */
function tutLeave() { TUT = null; NOON = null; openTrail('bx'); try { musicPlay('screen-menu'); } catch (e) {} }
const tutTalking = () => MODE === 'noon' && !!TUT && !!NOON && TUT.step !== 'duel';
// While he's talking, the duel waits (or its result stays up behind him).
PIPES.update.around('220_tutorial#update', 7799, function (next, rdt) {
  if (MODE === 'noon' && TUT && NOON) { if (tutTalking()) TUT.coach.update(Math.min(0.05, rdt || 0)); else if (NOON.sim.ph === 'done' && NOON.sim.pt > 2) tutReply(); } return next(rdt);
});
PIPES.onKey.around('220_tutorial#keys', 7800, function (next, code) { if (MODE === 'noon' && TUT && code === 'Escape') { tutLeave(); return; } if (!tutTalking()) return next(code); if (code === 'Space' || code === 'Enter') TUT.coach.press(); });
/** Drawn by drawNoon (175) on top of a lesson: his panel while he talks, or the reminder along the top while you duel. */
function drawLesson(g) {
  if (!TUT) return;
  if (tutTalking()) { BTNS.push({ x: 0, y: 0, w: 960, h: 540, quiet: true, cb: () => TUT.coach.press() }); TUT.coach.draw(g); return; }
  if (NOON.mode === 'play' && NOON.sim.ph !== 'done') { const s = BX_LESSONS[TUT.i].tip; g.font = `15px ${RYE}`; const w = g.measureText(s).width + 32; rr(g, 480 - w / 2, 8, w, 28, 10); g.fillStyle = 'rgba(20,16,12,0.8)'; g.fill(); txt(g, s, 480, 23, 15, '#fff1c4'); }
}
if (window.__TESTMODE) Object.assign(window.__DGX, { startTutorial, tutLesson, tutGet: () => TUT, tutLeave, BX_LESSONS, bxDone, BaxterOpening });

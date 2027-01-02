/* ---------- The scene cast: sprites, mouths and voices for story scenes (Jan 2, 2027) ----------
   A reusable kit any scene or tutorial can use. Nothing in here knows about High Noon.
     sceneImg(sheet, name)   one frame from a packed sheet (img/scenes/<sheet>.png; tools/pack_scenes.py packs them)
     scenePic(file)          a whole picture or film strip from img/scenes/
     picReady(im)            is it loaded and ready to draw?
     BX_IMG / OL_IMG         shortcuts: Baxter's frames, and the scene outlaws' (the challenger, the red man, René)
     TALKERS, MouthSpeaker   who can talk: where his mouth is and what his voice sounds like, and the thing that reads
                             a line out letter by letter, moving the mouth and making the gibberish
     talkerSprite            his large sprite with a given mouth shape painted on */

/** Pictures already asked for, by file name, so each is downloaded once. */
const SCENE_PICS = {};
/** A whole picture from img/scenes/ (it starts downloading the first time it's asked for). */
function scenePic(file) { if (!SCENE_PICS[file]) { const im = new Image(); im.src = 'img/scenes/' + file; SCENE_PICS[file] = im; } return SCENE_PICS[file]; }
/** True once a picture (or a frame cut from a sheet) has loaded. */
const picReady = im => !!im && im.complete && im.naturalWidth > 0;
/** Frames already cut out, by 'sheet:name'. */
const SCENE_FRAMES = {};
/**
 * One frame, cut from its sheet onto its own small canvas. Until the sheet has loaded the canvas is blank and marked not
 * ready; it carries .complete / .naturalWidth like a normal picture, so code that asks "is it loaded?" works on both.
 */
function sceneImg(sheet, name) {
  const key = sheet + ':' + name; if (SCENE_FRAMES[key]) return SCENE_FRAMES[key];
  const c = document.createElement('canvas'), at = SCENE_ATLAS[sheet][name];   // at = where the frame is on the sheet
  c.complete = false; c.naturalWidth = 0; c.naturalHeight = 0; SCENE_FRAMES[key] = c; if (!at) return c;
  const [x, y, w, h] = at, pic = scenePic(sheet + '.png'); c.width = w; c.height = h;
  const cut = () => { c.getContext('2d').drawImage(pic, x, y, w, h, 0, 0, w, h); c.complete = true; c.naturalWidth = w; c.naturalHeight = h; };
  if (picReady(pic)) cut(); else pic.addEventListener('load', cut);
  return c;
}
/** One of Baxter's frames (big = the 64×80 sprite, otherwise 32×40). */
const BX_IMG = (name, big) => sceneImg('baxter', (big ? 'big_' : '') + name);
/** One of a scene outlaw's frames: who = 'challenger', 'red', or René as he is in lesson 1–5 ('rene0' … 'rene4'). */
const OL_IMG = (who, name, big) => sceneImg('outlaw', who + '_' + (big ? 'big_' : '') + name);
/** Starts every scene picture downloading, so nothing pops in once a scene is running. */
function sceneLoad() { Object.keys(SCENE_ATLAS).forEach(k => scenePic(k + '.png')); scenePic('cut2.webp'); scenePic('ending.webp'); gunshotLoad(); }

/**
 * TALKERS: one profile per character who talks with a large sprite.
 *   img     his resting frame          box    the mouth area on the 32-wide grid: x, y, w, h
 *   clear   rectangles painted first to wipe the sprite's own mouth: [x, y, w, h, colour]
 *   lip     his lip colour             voice  hz = pitch, wave = how buzzy, wob = how much the pitch wanders
 */
const TALKERS = {
  baxter: { img: () => BX_IMG('front_stand', true), box: [13, 14, 6, 3], clear: [[13, 14, 6, 2, '#f0b48a'], [14, 16, 5, 1, '#cf8f66']], lip: '#cf8f66', voice: { hz: 300, wave: 'triangle', wob: 0.12 } },
};
/** His large sprite (64×80) making a mouth shape: the sprite, its own mouth wiped, then the shape (006_mouths.js). Kept once made. */
function talkerSprite(who, shape) {
  const T = TALKERS[who], key = who + ':' + shape; T.made = T.made || {}; if (T.made[key]) return T.made[key];
  const im = T.img(); if (!picReady(im)) return im;
  const c = document.createElement('canvas'); c.width = 64; c.height = 80; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  T.clear.forEach(([x, y, w, h, col]) => P(x * 2, y * 2, w * 2, h * 2, col));
  const [x, y, w, h] = T.box; mouthPaint(P, shape, x * 2, y * 2, w * 2, h * 2, T.lip, true);
  c.complete = true; c.naturalWidth = 64; c.naturalHeight = 80; return T.made[key] = c;
}
/**
 * MouthSpeaker reads one line out. say(text) starts it, step(dt) moves time on, shown() is the text so far (for the
 * bubble), shape() is his mouth right now, finish() shows the whole line at once. cps = letters a second. Each new vowel
 * plays a short blip in his voice (the gibberish talk); after . ! or ? he holds his mouth shut for a beat.
 */
class MouthSpeaker {
  constructor(who, cps) { this.who = who; this.cps = cps || 24; this.say(''); }
  say(text) { this.text = text; this.t = 0; this.last = -1; this.hold = 0; }
  done() { return this.t * this.cps >= this.text.length; }
  finish() { this.t = (this.text.length + 1) / this.cps; this.last = this.text.length; }
  step(dt) {
    this.t += dt; this.hold = Math.max(0, this.hold - dt); const i = Math.floor(this.t * this.cps);
    if (i === this.last || i >= this.text.length) return; this.last = i; const ch = this.text[i].toLowerCase();
    if ('.!?'.includes(ch)) this.hold = 0.25;
    if ('aeiouy'.includes(ch)) { const v = TALKERS[this.who].voice, hz = v.hz * (1 + (Math.random() - 0.5) * v.wob * 2); tone(hz, 0.07, v.wave, 0.035, hz * 0.9); }
  }
  shown() { return this.text.slice(0, Math.floor(this.t * this.cps) + 1); }
  shape() { const i = Math.floor(this.t * this.cps); return this.hold > 0 ? 'closed' : i >= this.text.length ? 'rest' : MOUTH_OF[this.text[i].toLowerCase()] || 'rest'; }
}

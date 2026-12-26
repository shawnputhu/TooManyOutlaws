/* ---------- Engine services, input actions and screen events (engine rebuild, stage 2) ----------
   WHAT THIS FILE DOES: connects the newer engine (engine/, shooter/) to the parts of the game that already existed.

   Services, in simple terms: the older code reaches for global variables directly (SFX for sounds, SAVE for the
   save file, ctx for the canvas). Newer code instead asks the World for a helper by name: world.service('audio').
   Each class below is a thin "adapter": it offers a tidy set of methods, and inside just calls the old globals.
   Why bother: newer code never touches the globals, so swapping the implementation later (Unity's audio, a cloud
   save) means rewriting one adapter, not every caller.
   C#/Unity: each service becomes an interface (IAudio, ISaveStore, ISettings, IRenderer) with one implementation. */

/** AUDIO SERVICE — sound effects and music. */
class AudioService {
  // play: plays a sound effect by name (a key of SFX, e.g. 'click'); unknown names are ignored rather than crashing.
  /** @param {string} name a key of SFX, e.g. 'click' */ play(name) { const f = SFX[name]; if (typeof f === 'function') f(); }
  // music: starts a music track. stopMusic: fades the music out over `fade` seconds.
  /** @param {string} track */ music(track) { musicPlay(track); }
  /** @param {number} [fade=0.5] */ stopMusic(fade = 0.5) { musicStop(fade); }
  // tone: a generated beep (frequency in Hz, length in seconds, wave shape, volume, optional pitch slide).
  tone(freq, dur, type, vol, slideTo) { tone(freq, dur, type, vol, slideTo); }
}

/** SAVE SERVICE — the player's save file (progress, money, settings). */
class SaveService {
  // data: the save data itself. commit: writes it to the browser's storage.
  /** @returns {any} */ get data() { return SAVE; }
  commit() { persist(); }
}

/** SETTINGS SERVICE — the player's options (the quality-of-life settings page and friends). */
class SettingsService {
  // get: an option's value, or `fallback` if it's never been set. set: changes it and saves straight away.
  /** @param {string} key @param {any} fallback */ get(key, fallback) { return qOn(key, fallback); }
  /** @param {string} key @param {any} value */ set(key, value) { QS()[key] = value; persist(); }
}

/** RENDERER SERVICE — the drawing surface: the canvas, its drawing context, and its size (960 × 540). */
class RendererService {
  get context() { return ctx; }
  get canvas() { return cv; }
  get width() { return W; }
  get height() { return H; }
}

/**
 * The event announced when the screen the game shows changes (menu, play, journal...).
 * It copies the game's MODE variable (the older way of tracking screens) until every screen uses ScreenStack.
 */
/** The screen the game is showing changed (menu, play, journal ...). Mirrors the game's MODE until screens move to ScreenStack. */
class ModeChanged { constructor(from, to) { this.from = from; this.to = to; } }

// Register the four helpers with the World under their names.
ENGINE.world.provide('audio', new AudioService());
ENGINE.world.provide('save', new SaveService());
ENGINE.world.provide('settings', new SettingsService());
ENGINE.world.provide('renderer', new RendererService());

// INPUT ACTIONS: the named actions (popOut, reload...) with the keys they're bound to.
// KACT is the list the Keys settings page edits: [action, label, key]. Keys arrive here after the player's
// remapping is applied, so the actions follow whatever keys the player chose.
// Input actions: the same action list the Keys page remaps. Keyboard keys arrive after the remap, so actions follow it.
ENGINE.input = ENGINE.world.provide('input', new InputActions(ENGINE.world.events, Object.fromEntries(KACT.map(([a, , k]) => [a, [k]]))));
// Two actions for the mouse: left button fires, right button reloads.
ENGINE.input.bindings.fire = ['Mouse0']; ENGINE.input.defaults.fire = ['Mouse0'];
ENGINE.input.bindings.reloadMouse = ['Mouse2']; ENGINE.input.defaults.reloadMouse = ['Mouse2'];
// Feed the browser's key and mouse events in. Held-key repeats are ignored (one press = one action), and so is
// typing in a text box (e.g. entering a name), so typing never triggers game actions.
addEventListener('keydown', e => { if (!e.repeat && !(e.target && e.target.tagName === 'INPUT')) ENGINE.input.press(e.code); });
addEventListener('keyup', e => ENGINE.input.release(e.code));
cv.addEventListener('mousedown', e => ENGINE.input.press('Mouse' + e.button));
addEventListener('mouseup', e => ENGINE.input.release('Mouse' + e.button));
// Touch buttons (Hide, Reload...) become a quick press-and-release of 'Touch:<button name>'.
PIPES.touchBtn.after('engine_input_touch', 99000, function (id) { ENGINE.input.press('Touch:' + id); ENGINE.input.release('Touch:' + id); });

// The engine's own clock, kept alongside the game's: counts frames and seconds, and carries out any entity
// removals queued during the frame (see World.flush). Order 99000 = runs after everything else in update.
// Engine time kept alongside the game's own clock.
{
  PIPES.update.after('engine_frame', 99000, function (rdt) {
    ENGINE.time.frame++; ENGINE.time.elapsed += rdt || 0; ENGINE.world.flush();
  }); }

// For the automated tests: expose these so test scripts can inspect them. (__TESTMODE is only set by the tests.)
if (window.__TESTMODE) Object.assign(window.__DGX, { ENGINE, PIPES, ModeChanged });

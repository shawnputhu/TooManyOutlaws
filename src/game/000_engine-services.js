/* ---------- Engine services, input actions and screen events (engine rebuild, stage 2) ----------
   Gives the engine's World named services over the game's existing systems, so new systems (stage 3 on) talk
   to "audio", "save", "settings", "renderer" and "input" instead of reaching for globals.
   C#/Unity: each service becomes an interface (IAudio, ISaveStore, ISettings, IRenderer) with one implementation. */

/** Sound effects and music. */
class AudioService {
  /** @param {string} name a key of SFX, e.g. 'click' */ play(name) { const f = SFX[name]; if (typeof f === 'function') f(); }
  /** @param {string} track */ music(track) { musicPlay(track); }
  /** @param {number} [fade=0.5] */ stopMusic(fade = 0.5) { musicStop(fade); }
  tone(freq, dur, type, vol, slideTo) { tone(freq, dur, type, vol, slideTo); }
}

/** The player's save file. */
class SaveService {
  /** @returns {any} */ get data() { return SAVE; }
  commit() { persist(); }
}

/** Player settings (the quality-of-life page and friends). */
class SettingsService {
  /** @param {string} key @param {any} fallback */ get(key, fallback) { return qOn(key, fallback); }
  /** @param {string} key @param {any} value */ set(key, value) { QS()[key] = value; persist(); }
}

/** Drawing surface. */
class RendererService {
  get context() { return ctx; }
  get canvas() { return cv; }
  get width() { return W; }
  get height() { return H; }
}

/** The screen the game is showing changed (menu, play, journal ...). Mirrors the game's MODE until screens move to ScreenStack. */
class ModeChanged { constructor(from, to) { this.from = from; this.to = to; } }

ENGINE.world.provide('audio', new AudioService());
ENGINE.world.provide('save', new SaveService());
ENGINE.world.provide('settings', new SettingsService());
ENGINE.world.provide('renderer', new RendererService());

// Input actions: the same action list the Keys page remaps. Keyboard keys arrive after the remap, so actions follow it.
ENGINE.input = ENGINE.world.provide('input', new InputActions(ENGINE.world.events, Object.fromEntries(KACT.map(([a, , k]) => [a, [k]]))));
ENGINE.input.bindings.fire = ['Mouse0']; ENGINE.input.defaults.fire = ['Mouse0'];
ENGINE.input.bindings.reloadMouse = ['Mouse2']; ENGINE.input.defaults.reloadMouse = ['Mouse2'];
addEventListener('keydown', e => { if (!e.repeat && !(e.target && e.target.tagName === 'INPUT')) ENGINE.input.press(e.code); });
addEventListener('keyup', e => ENGINE.input.release(e.code));
cv.addEventListener('mousedown', e => ENGINE.input.press('Mouse' + e.button));
addEventListener('mouseup', e => ENGINE.input.release('Mouse' + e.button));
PIPES.touchBtn.after('engine_input_touch', 99000, function (id) { ENGINE.input.press('Touch:' + id); ENGINE.input.release('Touch:' + id); });

// Screen changes as events, and engine time kept alongside the game's own clock.
{ let last = MODE;
  PIPES.update.after('engine_frame', 99000, function (rdt) {
    if (MODE !== last) { const from = last; last = MODE; ENGINE.world.events.emit(new ModeChanged(from, MODE)); }
    ENGINE.time.frame++; ENGINE.time.elapsed += rdt || 0; ENGINE.world.flush();
  }); }

if (window.__TESTMODE) Object.assign(window.__DGX, { ENGINE, PIPES, ModeChanged });

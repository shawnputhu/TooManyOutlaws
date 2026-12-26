/* ---------- Screens (engine rebuild, stage 5) ----------
   SCREENS (made in 016) is the engine's ScreenStack: MODE is its bottom screen and PAUSED is the pause overlay. This is
   how each screen draws. A screen nobody lists here draws like play (play, countdown, poster, result, fail ...).
   A new screen: add SCREEN_DRAW.myScreen = g => {...} and set MODE = 'myScreen'. */
/**
 * SCREEN_DRAW — for each screen name, the function that draws it (g = the canvas drawing context).
 * menu also draws the debug link; title is the map; hotel is Hotel Highscore; and so on.
 */
const SCREEN_DRAW = {
  menu: g => { drawMenu(g); drawDebugLink(g); },
  debug: g => drawDebug(g), ending: g => drawEnding(g), shop: g => drawShop(g), journal: g => drawJournal(g), daily: g => drawDaily(g),
  rushResult: g => drawRushRes(g), title: g => drawMap(g), trail: g => drawTrail(g), gunsmith: g => drawGunsmith(g), loadout: g => drawLoadout(g),
  hotel: g => drawHotel(g), treasure: g => drawTreasure(g),
  // play and the screens drawn over the stage (the pause menu is drawn here too, under the "Go!" banner, as before)
  // Draws the stage, then whichever screen sits on it: the 3-2-1 countdown, the Wanted poster, the results, the
  // "you were gunned down" screen, or the pause menu. Then the big "Go!" that fades out at the start (goT counts down).
  play: ctx => {
    renderPlay(ctx);
    if (MODE === 'countdown') drawCountdown(ctx);
    else if (MODE === 'poster' || MODE === 'claimed') drawPoster(ctx);
    else if (MODE === 'result') drawResult(ctx);
    else if (MODE === 'fail') drawFail(ctx);
    else if (PAUSED) { drawPauseMenu(ctx); drawDebugPause(ctx); }
    if (MODE === 'play' && G && G.goT > 0) { ctx.globalAlpha = Math.min(1, G.goT * 2); outlined(ctx, 'Go!', 480, 250, 110, '#f2c94c'); ctx.globalAlpha = 1; }
  },
  // The pause overlay draws nothing itself: each screen draws its own pause menu (see play above, and the Hotel).
  pause: () => {},
};
// screen changes as the older ModeChanged events (the bottom screen only)
// The stack announces every change, including the pause menu opening; older listeners only care when the bottom
// screen changes (menu -> play), so this passes those on as ModeChanged and ignores the rest.
{ let lastBase = MODE; ENGINE.world.events.on(ScreenChanged, () => { const b = SCREENS.base; if (b !== lastBase) { const from = lastBase; lastBase = b; ENGINE.world.events.emit(new ModeChanged(from, b)); } }); }
if (window.__TESTMODE) Object.assign(window.__DGX, { SCREENS, SCREEN_DRAW });

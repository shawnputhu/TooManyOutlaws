# Developing Too Many Outlaws

The game you play is `index.html`. It is **built** from the source in `src/`; never edit `index.html` by hand.

| Folder | What it holds |
| --- | --- |
| `engine/core/` | Engine core for any game: World (entities, components, systems), EventBus, Pipeline, Time, InputActions, ScreenStack |
| `shooter/` | Shooter kit for any shooting game: player components, invulnerability, HUD widgets, weapon data, weapon classes (shotgun, rifle, bow) |
| `src/engine-bridge.js` | Creates `ENGINE` and one Pipeline per game function that other code extends |
| `src/game/` | New structured game code (services, input actions); loads after `src/legacy/` |
| `src/shell.html` | The page around the game: head, styles, canvas, and the marker where the game code goes |
| `src/legacy/` | The game code, one file per section, loaded in file-name order (000 first) |
| `build/build.mjs` | Joins `src/` into `index.html` (comments stripped) and stamps the version into `index.html` and `sw.js` |
| `tests/run_tests.py` | Automated tests: every stage, every mode, key mechanics, touch, and screenshot comparisons |
| `tests/baseline/` | The screenshots the tests compare against |

## Everyday commands

```
node build/build.mjs            # build index.html + sw.js with a new version stamp
node build/build.mjs --check    # confirm src/ rebuilds the current index.html exactly
node build/build.mjs --keep-comments   # same build with comments left in, for reading the built file (don't ship it)
npm run test:engine             # engine unit tests (Node)
python3 tests/run_tests.py      # run all tests (needs Python, Playwright and Chrome)
python3 tests/run_tests.py --update   # accept new screenshots as the baseline after an intended visual change
python3 tests/run_tests.py smoke      # run only tests whose name contains "smoke"
```

The tests run the game with a fixed clock and seeded random numbers, so the same build draws the same frames.

## Adding to a game function: pipelines, not wraps

Never extend a function by reassigning it (`{const _u=update; update=function(...){...}}`). Add a named system to its pipeline:

```
PIPES.update.after('bottle_stun_timer', 7350, function (rdt) { ... });        // runs after the inner work
PIPES.onKey.around('weapon_keys', 4810, function (next, code) { if (...) return; return next(code); });
```

`order` places it: lower = closer to the core function. By convention it is the file number × 100 plus its position.
In the browser console (test builds), `__DGX.ENGINE.pipes.get('update').list()` shows the systems in run order.

## Weapons

A weapon is a class in `shooter/weapons/` with `fire`, `reload`, `update`, `drawAmmo` and `drawCrosshair`. It only talks to the
game through a **ShooterContext** (aim point, hit tests, sounds, hints, timers). `src/game/020_weapons.js` is this game's context;
another mode gives the same weapons its own context. The unit tests in `tests/engine/shooter.test.mjs` run the weapons with a
tiny fake context, with no game at all.

**The lighting layer is always last** (`077`, render order 99900): it lays a copy of the finished picture over the game, so
anything drawn after it can't be seen. Draw with a lower order. The `seen` test group checks what the player really sees.

**Early presses** (`src/game/190_early_press.js`): one shot pressed a moment too soon is remembered and fired when the gun is
ready. A weapon joins in by having `readyIn(ctx, state)` (seconds until it can fire). High Noon joins in through `noonEarly()`
(`175_high_noon_mode.js`): it holds "fire" down in the recorded input, so replays still match. The upright-phone buttons belong to `040` (`padPlay`); a mode with
its own buttons adds a view like `noonPadView()` in `178_noon_pad.js`, which lists what each button says and does right now. Dead-eye has one master switch,
`deadEyeOn()` (tuner `deOn`, off by default): check it, or `GAME_MODES.uses('deadEye')`, anywhere Dead-eye shows or acts.

Outlaws work the same way. `game/systems/OutlawBehaviours.js` is a state machine: one behaviour per state (appear, active,
hide, hidden, flee, dying, jump, fall, airdie) plus overrides that take an outlaw over for a while (knock-back, the red
outlaw's moves, window knock-outs, death animations), checked highest order first. Add a state with
`OUTLAW_AI.state(name, fn)` or an override with `OUTLAW_AI.override(id, order, fn)`. `game/systems/Spawner.js` is the wave
clock plus ordered spawn rules (captor, bridge opener, jumper, standard); add one with `SPAWNER.rule(id, order, fn)`.
`src/game/040_outlaw-ai.js` gives both the game through a context. Unit tests: `tests/engine/outlaws.test.mjs`.

Bosses use `game/systems/BossPhases.js`. Each boss's update is `BOSS_AI.brain(b, { before, phases, attacks, after })`:
`before` runs first, then only the current phase (`b.state`, or another field named by `phaseKey`, as Dirty Dan's numbered
`phase`), then every attack in order (Hoss's ride, cows, lasso and stampede; the Conductor's walk, shotgun and crates),
then `after`. A phase change sends a `BossPhaseChanged` event. `BOSS_REGISTRY` (in `src/game/050_bosses.js`) replaces the
old BOSSES list: `BOSS_REGISTRY.make(stage)` or `.get(id)`. The `bosses` test group plays each fight for 40 s and checks it
leaves the same trace (phase, health, position, shots) as the baseline.

## Modes, screens and time (stage 5)

- **Mode recipes** (`engine/core/Modes.js`, recipes in `src/game/060_modes.js`): each mode lists the shared features it
  uses (`cover`, `deadEye`, `powerUps`, `weapons` ...), the world systems that run, and its boss. `GAME_MODES.uses('deadEye')`
  asks the current mode. The current mode follows the game state each frame (`currentModeId()`).
- **Mode bosses**: `BOSS_REGISTRY` holds the nine stage bosses plus Chico (`mode: 'range'`) and Hampton Foster
  (`mode: 'hotel'`); all are built from `BOSS_AI.brain` and have entities. `currentBoss()` is the boss on screen.
- **Hotel Highscore** (`src/game/080_hotel.js`): its own rules, plus the shared player entity (its own field map),
  Dead-eye, power-ups and the long guns through `HOTEL_CTX`. The campaign weapon code reads `G`; for the Hotel it runs
  inside `withHost(fn)`, which hands it `HOTEL_HOST`, a stand-in whose fields point at the Hotel's state.
  The Hotel's HUD is `HOTEL_HUD` (`src/game/085_hotel_hud.js`): the campaign's own widget classes (health, timer, money,
  combo, weapons, cover prompt, hint, warnings, touch buttons) plus two Hotel widgets (tenants left, Hampton's bar). Its
  combo, damage (`hurt`), RELOAD / DUCK FOR COVER warnings, hints, hit-stop and pause menu are the campaign's, run through
  `HOTEL_HOST`. A new mode should do the same: a host object, a `HudLayout` built from the shared widgets, and an entry in
  `PAUSE_MENU` (`027`) for its pause items.
- **Screens**: `MODE` is the bottom screen of `SCREENS` (the engine ScreenStack) and `PAUSED` its pause overlay. Each
  screen draws through `SCREEN_DRAW` in `src/game/070_screens.js`; a screen not listed draws like play.
- **Fixed time step**: the game loop (`025_boot.js`) runs `update` in 1/60 s steps (`FIXED`, an engine `Time`), up to
  3 catch-up steps a frame; frames within 2 ms of 1/60 s count as one step.

The tests stop the browser's own frame loop (`requestAnimationFrame`), because drawing uses the seeded random numbers and
frames drawn in real time made runs differ. Tests step and draw the game themselves.

## Where this is going

`src/legacy/` is stage 1 of the engine rebuild (see the architecture plan). Later stages move code out of it into
`engine/`, `shooter/` and `game/`, with each stage checked against these tests and screenshots.

## Comments

Every variable, method, object and structure gets a comment saying what it's for and what it's trying to do, in
plain language. Anything done for a non-obvious reason (a workaround, a timing trick, a performance choice) says why
in simple terms. Keep the JSDoc `@param` / `@returns` / `@type` notes: editors read the types from them.
Done so far: `engine/` and `shooter/` (phase 1), `src/game/` and `game/` (phase 2). Phase 3 (`src/legacy/`) goes in batches; done: batch 1, the core (000–005 platform, save, audio, input, drawing;
016–022 game state, outlaws, pickups, hits, input actions, stage flow, the main update; 025 the main loop) and
batch 2, stages and bosses (009–015: stage layouts, the nine bosses and their knock-outs, music, the Jumper); batch 3, art and drawing (006 voices, 007 pixel sprites, 008 train scenery, 024 the main renderer); batch 4, screens and menus (023 How to Shoot, 026 pre-stage map, 027 ending, Jailbreak! and pause, 033 Journal, 034 Settings, 039 trail map and accounts, 065 resume, 067 credits); batch 5, touch, debug and tuning (028 touch controls and full screen, 029 debug screen, 037 tuning sliders, 038 play-test stats, 040 portrait pad, 042 stats overlay, 043 Test Lab, 044 Game feel page, 060 test screen, 063 animation demos); batch 6, game modes (030 shooting range, 031 range fence, 032 Chico and the Journal text, 035 Daily Challenge, 055 Hotel Highscore, 056 Treasure Hunt, 064 Chico's look, 073 Bottled!); batch 7a, weapons, money and animation (036, 041, 045–054); batch 7b, the rest (057–078, including 062 the opening) and src/engine-bridge.js. Every file in the codebase is now commented. In these
files every top-level statement sits on its own line with a comment above it; the code inside is unchanged.
The three big scene files (`110`, `120`, `150`) have a comment above every function, constant and section, with the
dense lines themselves left as they were; the rest are laid out readably with comments throughout.
Comment-only passes are checked with an AST comparison (the program must be unchanged; only comments and layout differ).

The build strips every comment from the code players download (1.48 MB with comments, 1.08 MB without; 533 KB vs 371 KB compressed). Comments are found by the acorn parser, not by text search, and the build re-reads the stripped code and stops with an error if its structure differs from the original in any way. `tests/engine/build.test.mjs` covers the tricky cases (// inside strings, template text, line breaks).

## Code map

`node build/tools/codemap.mjs` reads every module and writes `codemap/data.json` (every named thing: kind, file, owner, note, and every mention) and `codemap/index.html`, the Code Explorer (template: `codemap/explorer.html`). Run it after code changes, then update the Code Explorer artifact with `codemap/index.html`. `codemap/board/make.py` writes the code map whiteboard's pages (Overview, Follow one shot, Code Explorer).

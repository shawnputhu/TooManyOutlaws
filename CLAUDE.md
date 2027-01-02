# Working on Too Many Outlaws with Shawn

Read this first in every session. It holds the standing rules Shawn has set for this project. How the code is built
and organised is in `DEVELOPING.md`; read that before changing code.

## The project at a glance

- **Too Many Outlaws** is a Time Crisis–style Western shooter: an installable web app (PWA), also aimed at Steam and the
  mobile stores later. The town in the game is **Dry Gulch**. Live at shawnputhu.github.io/TooManyOutlaws.
- **This repo** (`shawnputhu/TooManyOutlaws`): the game you play is `index.html`, **built** from `src/` (never edit it by
  hand). Sprite scripts are in `sprites/` (one Python script per character or set; run it to regenerate the PNGs).
- **Game artifact** on claude.ai: slug `15b6b8b7-7ab8-4455-b8dc-01a5b9564d92`, shared **public**, title "Too Many
  Outlaws". When updating it, pass `shared_live: "public"` and the title.
- **Review Hub artifact**: slug `b0b12153-4b7a-4b56-98b5-cd78bfefc959`, private to Shawn ("owner"). Since Jan 1, 2027 it runs on the
  reusable **Hub kit** in `/home/claude/review-hub` (read its `README.md` first; local only until Shawn makes the `review-hub-kit` GitHub repo).
  New review pages go at the top of `hubs/too-many-outlaws/pages.js`; build with `node build.mjs too-many-outlaws`, test with
  `python3 tests/test_tmo.py`, then update `index.html` and any new files.
- **Shawn's notes** are in that artifact's database, collection `threads`: work on the ones with `state: "ready"`, also read `drafts/typed` (words he typed but never sent), and answer inside the thread
  (the README says how). Notes from before the move are in the artifact's `old-notes.json`. The old page is kept as `old.html`.
- **If the Hub kit folder isn't there** (a new session starts without it), edit the live Hub instead: download its `index.html`, add the new page above the
  first `HUB.page({ id:`, and update it. Keep the page's source in `drafts/hub/` in this repo, so it isn't lost when the kit next rebuilds the Hub.
- **Playable drafts for the Hub:** `node drafts/build_draft.mjs ladder out.html` builds the game on the current branch as a Hub copy that never saves. Draft work lives on its
  own branch (`c2-ladder` for C2; `c3-endless` for C3, built on top of C2) and is merged only once Shawn approves it in the Hub.
- The Hub holds at most 512 files (489 now), so frames and sprites are packed into one picture each.
- Shawn usually reviews the Hub **on his phone in portrait**, so every Hub control has to fit a narrow screen.

## How Shawn wants to work

1. **New designs go into the Review Hub first.** Build something in the game only once he approves it there. Small,
   direct fixes he asks for can go straight into the game.
2. **"Thoughts / questions / suggestions?" means stop.** Restate the plan, ask the questions, and wait for his answer
   before changing anything.
3. **Ask before big work.** Get his go-ahead first for any batch of **more than 5 items**, or anything you expect to use
   **more than about 10% of a day's usage** (a character's whole sprite set, a new mode, a big redraw). Say how big it is
   when you ask.
4. **Finishing a game batch** means: build → engine tests → full tests → commit → push to GitHub → update the game artifact.
   Say what passed. Every test should pass: when one fails, find out why (the "ending" pictures that used to differ were the test's fault, fixed Jan 2).
5. **Wording:** say an artifact was "created" or "updated", never "published" (that sounds like it was shared).
6. **Archive superseded Hub pages and notes** once they're implemented, with a short reason, so old notes don't come back.
7. **Don't skip items from his notes.** When he sends a Hub export, list every ✏️ note that is being addressed, and say
   plainly which ones are left for later.

## Art rules (these have been corrected more than once, so follow them exactly)

- **Real pixel art only.** Place the pixels by hand: a few shades per material, dithered steps between them, clusters
  chosen on purpose. Never draw smooth shapes and scale them down, or make vector art "blocky". That is the thing he
  rejects most often.
- **No black outlines** on sprites or large character art. The edge of a shape is its own darkest shade.
- **Match what's already approved:** the Campaign Trail HUD, reloads and cover system in every mode; any gunsmith counter
  or shop must match the Gunsmith scene's art.
- **The hunter** (the player) is always the current opening-animation design: the red cape-like poncho down to the
  ground with the stitched yellow V at shoulder-blade height, front and back; blue and orange bandanas; hat. Never the old
  patched poncho. His 8-direction × 4-poncho-state walk set is in `sprites/hunter/hunter.py`.
- **New UI never overlaps other UI.** Speech bubbles never cover a face or important action, and have no faint line
  where the pointer joins the bubble. All speech text uses the Western font.
- **The speech-bubble rule** (every scene): anchor on the speaker's mouth, kept inside the screen (if he walks off,
  the bubble parks at that edge, pointing the way he went). Try spots right, left, above and below, at a short fixed
  gap just past his head. Score each by what it covers (faces, marked action, buttons, song words), how long the
  pointer would be, the shot's preferred side, and a bonus for staying on its current side. The bubble glides to the
  best spot, following a moving speaker. Pointers stay short (18–52 px at 960 wide) and are never stretched.
- **Check uploads:** before updating the Review Hub artifact, run `tools/check_assets.py` (in the Hub folder) against
  the artifact's file list and upload anything it lists. A file that was never uploaded silently draws as nothing.
- **3D rooms:** in the raycast Gunsmith room, anything the camera turns past must be a solid box (`tbox`), not a
  billboard, or it looks like it swings round with the camera. Only round things (barrels, lamps) and people stay billboards.

## Animation, speech and game feel

- **Talking characters move their mouths.** Whenever a character speaks in a bubble, use their mouth-shape animation
  (`src/game/006_mouths.js`), matched to the line, with their gibberish voice.
- **Use the 12 principles of animation**, especially **squash and stretch** and **smears** on fast moves (draws, hops,
  twirls, falls). Also use anticipation, follow-through and overlapping action (hat brims, ponchos, bandages, hair),
  slow in and slow out, arcs, secondary action and exaggeration. Keep everything as real pixel art.
- **Once a mode's mechanics are settled, the main goal is game feel and juice**: make it satisfying to play, and make it
  obvious that the game heard the player. Hits, shots, reloads, cover and pop-outs should all get the right feedback:
  screen shake, hit-stop, flashes, particles, punchy sound, UI that pops.
- **Input responsiveness:** every input gets visible or audible feedback on the very frame it's pressed, even when the
  action itself takes longer. Keep input latency low. With each batch, suggest ways to make the input feel more
  responsive, such as input buffering, forgiving timing windows and aim assist where it fits, or cancelling animations.

## Code rules

- **Shared, object-oriented systems** (engine components, pipelines, contexts) that every mode reuses, written so they
  could be ported to C#/Unity later. Extend game functions with pipelines, not by reassigning them (see `DEVELOPING.md`).
- **Comment everything:** what each variable, method, object and structure is for and its goal. Explain any complicated
  reason in simple terms.
- **Test hooks** go on `window.__DGX` inside the test-mode block.

## Characters (keep them consistent)

- **Smitty W. Jensen** (full name Smitty Werbenjägermanjensen, on receipts): the gunsmith. Bald, stout, shaggy grey side
  hair, droopy walrus moustache, red nose, thin round glasses, white shirt, green striped apron.
- **Cecil "the Crosshair" Sullivan**: the robber in the Gunsmith scene. Eye patch, sharp red crosshair scars round his
  good eye, black hat, purple duster.
- **Baxter Scruffs**: High Noon's coach, a Buster Scruggs parody. Long smiling face, tall cream hat, brown hair, red
  kerchief, blue shirt, guitar on his back, confident stride. Smiles by default.
- **René Rondo**: the tutorial's recurring outlaw, secretly the purple challenger's brother. More bandages every lesson; in the
  last one he's wrapped except an eye slit, solid gold eyes, black hat with a white band, in a duster. His clothes are his
  ring's speed colour (`RENE_SPEED` in `sprites/outlaw/outlaw.py`, in step with `BX_LESSONS` in `220_baxter_tutorial.js`).
- **Planned:** the Echo Siblings, Jerry Echo and Mary Echo, a possible later boss team.

## Story scenes and High Noon

- **A new cutscene** is a list of shots played by `src/game/206_story_scene.js`; sprites come from `205_scene_cast.js`. After
  changing a sprite, run its script, then `tools/pack_scenes.py`, then build. New pictures also go in `sw.js`'s CORE list.
- **High Noon rules Shawn has set:** no disarming; staring raises a man's nerve but never makes him pick you; an outlaw with nobody to shoot
  shoots you; you win by being the last one standing; nothing may move under the crosshair once the guns are up; no signs on the street.
- **Shared kits for scenes and tutorials:** `007_gunshot.js` (revolver shot), `008_weather_sound.js` (wind), `172_duel_falls.js` (hit and fall poses),
  `207_spotlight.js` (dim the screen and frame one thing). `177_noon_recap.js` retells each duel (on for everyone since Jan 2).
- **High Noon is open from the main menu** (Jan 2), on Three-way at noon. Its card keeps the NEW badge until the first win. `176_rapid_fire.js` draws the gun
  and the three styles (it only draws; speed and spread are in 170), `178_noon_pad.js` is the big buttons for an upright phone. Still to build: story levels, Endless, the editor.

## Where the current state lives

- **The Hub's "ready" threads** are the to-do list. He says "my notes are ready", or pastes the Hub's hand-over message.
- Long chats get compressed and lose detail. Start each new batch in a fresh chat: read this file, then the ready threads.

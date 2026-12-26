# Builds the "Touch, debug & tuning" part page (p12): phone controls and full screen, portrait pad, the debug
# screen, tuning sliders, play-test stats, the stats overlay, the Test Lab, the Game feel page, the test screen
# and the animation demos. Notes are kept per file, because steps share pipeline names across files.
import re
from boardlib import Page, PAGES, HERE, D, ITEMS
import make_platform as MP   # reuses first() (first sentence of a note), COL (colours) and KIND (kind words)
def clause(name, note):
    """A shared note often says 'A = this; B = that'. Returns the part about this name (or None)."""
    for piece in re.split(r'; |\. ', re.sub(r'\s+', ' ', note or '')):
        m = re.search(r'(?:^|\s)(?:\w+ / )?' + re.escape(name) + r'(?: / \w+)? = (.+)', piece)
        if m:
            s = m.group(1).rstrip('. ')
            s = s[0].upper() + s[1:]
            return s + '.' if len(s) <= 74 else s[:72].rsplit(' ', 1)[0] + '…'
    return None
FIX = {  # (file number, name) -> a hand-written note, for names whose comment is missing, shared or starts oddly
 (28, 'FSOK'): 'Can this browser go full screen?', (28, 'FSBLOCKED'): 'Did the browser refuse full screen once? (Then stop asking.)',
 (28, 'IOSTIP'): 'Show the iPhone tip about more room?', (28, 'FSDONE'): 'Has it been full screen at least once?',
 (28, 'GSB'): 'Old gate: its "use keyboard + mouse" button.', (37, 'TPAGE'): 'Which page of sliders is shown (20 a page).',
 (42, 'OVB'): 'The stats window\'s Hide / Show button this frame.', (42, 'OVOPEN'): 'Is the stats window open (or collapsed to a bar)?',
 (28, 'TOUCH'): 'Touch controls on? (Phones and tablets.)', (28, 'TCONF'): 'The keep-or-revert box after switching controls (null when hidden).',
 (28, 'TCK'): 'The box\'s Keep button.', (28, 'TCR'): 'The box\'s Revert button.',
 (28, 'tconfKeep'): 'Keep: closes the box.', (28, 'tconfRevert'): 'Revert: switches the controls back.',
 (28, 'tconfTick'): 'Reverts by itself when the 10 seconds run out.',
 (28, 'setTouch'): 'Sets touch mode on or off (and how far the game may scale up).',
 (28, 'TMAP'): 'Keyboard words → touch words for hints ("Hold A or D and click" → "Tap the scene").',
 (28, 'T'): 'Applies TMAP in touch mode, so each hint is written once, for the keyboard.',
 (28, 'TB'): 'Touch state: Speed-up held, a waiting tap (two fingers = two guns), which gun fires next.',
 (28, 'pausePos'): 'Where the pause button sits (top right).', (28, 'drawPauseBtn'): 'Draws the pause button (same spot as the settings gear).',
 (28, 'IOS'): 'An iPhone or iPad?', (28, 'isFull'): 'Is the game full screen now?',
 (28, 'INSTALLED'): 'Was it opened as an installed app (from the home screen)?',
 (28, 'windowed'): 'Is the window much smaller than the screen (split screen etc.)?',
 (28, 'needGate'): 'Show the "tap to play full screen" gate? (Always no now.)',
 (28, 'needRotate'): 'Ask to turn the phone sideways? (Portrait is supported now.)',
 (28, 'goFullscreen'): 'Asks for full screen and locks to landscape where allowed.',
 (28, 'GATE0'): 'The old full-screen gate (switched off).', (28, 'gateHasMouse'): 'Old gate: has a mouse been used?',
 (28, 'gateRevert'): 'Old gate: back to keyboard + mouse.', (28, 'gateSB'): 'Old gate: where its button is.', (28, 'drawGate'): 'Draws the old gate.',
 (28, 'drawTouchGuns'): 'The Reload panel on phones: both cylinders, reload bars, bullets left.',
 (29, 'DBG'): 'The debug switches: unlocked, invincible, infinite ammo and Dead-eye, page shown.',
 (29, 'PW'): 'The password box while it\'s open.', (29, 'openPw'): 'Opens the password box (a web form, so phones show a keyboard).',
 (29, 'dbgToggle'): 'Draws a debug on/off switch.', (29, 'dbgNums'): 'Draws a row of numbered debug buttons.',
 (29, 'drawDebug__core'): 'The debug screen: switches, the Stages and Screens pages, music, resets.',
 (29, 'inDebugBack'): 'Is (x, y) on the "Back to debug" button?', (29, 'debugBack'): 'Stops the game and returns to debug.',
 (29, 'drawDebugBack'): 'Draws the "Back to debug" button.',
 (29, 'TRK'): 'The music track bar\'s position and width.', (29, 'SEEKDRAG'): 'Dragging the track bar?',
 (37, 'TROWS'): 'Every tuning slider: key, label, range, step, default, unit.',
 (37, 'TDEF'): 'Each setting\'s built-in value.', (37, 'TUDEF'): 'Your saved defaults on this device (the reset point).',
 (37, 'tuneLabelV'): 'The text for a slider value v ("1.5x", "40%", "Freeze").', (37, 'tuneLabel'): 'The text for slider k\'s current value.',
 (37, 'TSECT'): 'The tuning page\'s sections (groups of sliders).',
 (37, 'TSHORT'): 'Short slider names used inside a section.',
 (37, 'TPER'): 'Sliders per page (20).',
 (37, 'tunerBar'): 'The bottom bar shared by the Tuning and Game feel pages.',
 (37, 'TTOAST'): 'A short message on the tuning page (fades over 2.2 s).', (37, 'toastT'): 'Shows a short message.', (37, 'drawToastT'): 'Draws it.',
 (37, 'copyDefaults'): 'Everything changed from built-in, ready to paste to Claude.',
 (37, 'tuneType'): 'Type a value straight in (a small box over the game).',
 (38, 'STATS_KEY'): 'Where stats are saved on this device (debug only, so players aren\'t logged).',
 (38, 'STATS_MAX'): 'Records kept (the newest 3000).',
 (38, 'stat'): 'Adds n to counter k for this part of the stage.', (38, 'statMax'): 'Keeps the highest value seen instead.',
 (38, 'statLoad'): 'Loads all records on this device.', (38, 'statSave'): 'Saves them (keeping the newest 3000).',
 (38, 'statSync'): 'Copies records to the artifact\'s database on claude.ai (owner only).',
 (40, 'isPortrait'): 'A phone held upright?', (40, 'padBuild'): 'Builds the big button pad once, as web buttons under the game.',
 (42, 'render'): 'Wraps the main draw to time it, then adds the stats window and Lab panel.',
 (42, 'drawOverlay'): 'The debug stats window: performance, damage and animation numbers.',
 (43, 'LAB'): 'The Test Lab\'s settings: open, colour, spot, freeze, speed, hit boxes…',
 (43, 'LTIERS'): 'The Lab\'s outlaw colours.', (43, 'LSPOTS'): 'The kinds of spot.', (43, 'LSPEEDS'): 'Game speeds (normal, half, quarter…).',
 (43, 'drawLab'): 'The Test Lab panel during play (the ` key): spawn, boss, freeze, speed…',
 (43, 'inLab'): 'Is (x, y) on the Lab panel? (So clicks there don\'t fire.)',
 (43, 'onLeft'): 'Clicks on the Lab panel are used there, not as shots.', (43, 'fireTouch'): 'Taps on the Lab panel too.',
 (44, 'FPAGE'): 'Which page of Game feel settings is shown.',
 (44, 'FPER'): 'Rows per page (26, two columns of 13).', (44, 'fPos'): 'Where row i sits.',
 (44, 'drawDebug'): 'Adds the Game feel page to the debug screen.',
 (44, 'drawPauseMenu'): 'Adds Game feel, Tuning and Stats pages to the pause menu.',
 (44, 'onKey'): 'The backtick key opens the Lab / pauses into Game feel.', (44, 'drawTuning'): 'Shows the tuning page\'s short messages.',
 (60, 'TEST'): 'The test screen\'s state: placing, spot, colour, tuners, no-shoot, respawn…',
 (60, 'TSPOTS'): 'Kinds of spot to place outlaws.', (60, 'TTIERS'): 'Outlaw colours to place.',
 (60, 'TGROUPS'): 'Groups of tuners in the side panel.', (60, 'TPU'): 'Power-ups to drop.',
 (60, 'testResume'): 'Back to the test screen (the stage kept as it was).', (60, 'testLeave'): 'Leaves the test screen.',
 (60, 'testSpotAt'): 'The nearest spot of the chosen kind to where you clicked.',
 (60, 'testNo'): '"Can\'t do that here": a red message, a flash and a buzz.',
 (60, 'testPlace'): 'Places an outlaw where you clicked (or says why it can\'t).',
 (60, 'enemyFire'): 'Outlaws hold their fire while "no shooting" is ticked.',
 (60, 'killEnemy'): 'Respawns the same outlaw after a knock-out, if asked.',
 (60, 'testPanel__core'): 'Draws the two test panels: tools left, tuners right.',
 (60, 'testHit'): 'Which test-panel button is at (x, y)?', (60, 'testPanelRect__core'): 'Is (x, y) over a test panel? (So it isn\'t a shot.)',
 (60, 'onLeft'): 'Clicks on the panel press its buttons (or place an outlaw).', (60, 'fireTouch'): 'Taps on the panel, the same.',
 (60, 'testPanel'): 'While spawning, the panels fold into one thin bar at the top.',
 (60, 'testPanelRect'): 'While placing, the whole scene counts as panel.',
 (60, 'drawDebug'): 'Debug › Test screen: pick a stage.', (60, 'makeEnemy'): 'Puts a placed outlaw exactly where asked.',
(63, 'DEMOS'): 'Each demo: its stage, caption and timed steps (it loops).', (63, 'DEMO'): 'The demo running now: which one, its clock and step.',
 (63, 'dLane'): 'The ground spot nearest height y.', (63, 'dPut'): 'Places an outlaw.', (63, 'dHit'): 'Hits an outlaw.',
 (63, 'dFireAt'): 'Fires at (x, y) out of cover.', (63, 'dClear'): 'Removes everyone.', (63, 'dWeapon'): 'Switches weapon.',
 (63, 'demoLeave'): 'Leaves the demo (restoring your switches).', (63, 'demoReplay'): 'Starts the demo again.',
 (63, 'testPanel'): 'While a demo runs, its own bar replaces the test panels.',
 (63, 'drawDebug'): 'The animations list in the debug screen.',
}
UPD = {60: 'Each frame on the test screen: full clock, no new waves or hints.', 63: 'Moves the demo clock and runs its next scripted step.'}
COL = dict(MP.COL, step='purple')
P = Page('p12', 8, 1449, {})   # page p12, part 8 (Touch, debug & tuning), element ids start at e1449
P.header('Touch, debug & tuning: phone controls and the tools for testing the game',
 '10 files of the older game code. Top row: **touch** controls and full screen, the **debug** screen (behind a password), the **portrait** button pad, the **stats overlay** and the **Test Lab**. Bottom row: the **tuning** sliders (every number in the game, tuned live), **play-test stats**, the **Game feel** page, the **test screen** and the **animation demos**. None of the debug tools are seen by ordinary players. In Unity: touch becomes the Input System\'s on-screen controls, and the debug tools become editor windows and a debug overlay.')
def file_section(num, x, y, w=340):
    """One file's section: each top-level name as a coloured block, with its note for this file. Returns the bottom y."""
    fi = next(i for i, f in enumerate(D['files']) if f['path'].startswith('src/legacy/%03d' % num))
    rows = [it for it in ITEMS if it['f'] == fi and it['p'] == -1]
    title = D['files'][fi]['path'].split('/')[-1].replace('.js', '')
    title = title if len(title) < 34 else title[:32] + '…'
    h = 24 + len(rows) * 64 + 16
    P.sec['f%d' % num] = P.add(type='container', x=x, y=y, w=w, h=h, text=title)
    upd = 0
    for k, it in enumerate(rows):
        kind = 'step (joins the %s pipeline)' % it['n'] if it['k'] == 'step' else MP.KIND.get(it['k'], it['k'])
        note = FIX.get((num, it['n']))
        if it['k'] == 'step' and it['n'] == 'update' and num in UPD:   # file 060 has two update steps
            note = UPD[num] if upd == 0 else 'Slow motion on the test screen uses the Lab\'s speed.'; upd += 1
        note = note or clause(it['n'], it.get('c') or it.get('cg')) or MP.first(it.get('c') or it.get('cg'))
        P.block(x + 24, y + 24 + k * 64, w - 48, 56, COL[it['k']], '**%s** · %s\n%s' % (it['n'], kind, note))
    return y + h
b = max(file_section(n, k * 540, 0) for k, n in enumerate([28, 29, 40, 42, 43]))
for k, n in enumerate([37, 38, 44, 60, 63]): file_section(n, k * 540, b + 240)
P.arrow('f40', 'f28', 'left', 'right', 'portrait pad for phones')
P.arrow('f42', 'f43', 'right', 'left', 'stats window beside the Lab')
P.arrow('f44', 'f37', 'left', 'right', 'shares tunerBar')
P.arrow('f63', 'f60', 'left', 'right', 'demos run on the test screen')
P.add(type='text', x=2740, y=0, wrap=520, size='small', text='**How tuning works:** every adjustable number is read through **tune(key)**. When debug is unlocked it returns your slider value (**TUNE**); otherwise always the built-in value (**TDEF**). So testers can change the game live while players always get the real numbers, and scores aren\'t recorded while anything is **tuned()**.')
pages = dict(PAGES)
for pid, nm, at in [('p6', 'Game content', 6), ('p7', 'Bridge', 7), ('p8', 'Platform & core', 8), ('p9', 'Stages & bosses', 9),
                    ('p10', 'Art & drawing', 10), ('p11', 'Game modes', 11), ('p12', 'Touch, debug & tuning', 12)]:
    pages[pid] = {'name': nm, 'at': at, 'parent': 'p1'}
P.write(HERE + '/docs12', pages)

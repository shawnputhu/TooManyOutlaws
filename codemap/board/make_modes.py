# Builds the "Game modes" part page (p11): the 8 files for the modes outside the campaign (the shooting range,
# its fence and its secret boss Chico, the Daily challenge, the Hotel, the Treasure hunt) and the "bottled" stun.
# Steps (purple) share pipeline names across files (several files add an 'update' step), so notes are kept per file.
from boardlib import Page, PAGES, HERE, D, ITEMS
import make_platform as MP   # reuses first() (first sentence of a note), COL (colours) and KIND (kind words)
FIX = {  # (file number, name) -> a hand-written note, for names whose comment is missing, shared or starts oddly
 (30, 'RFT'): 'The fence top\'s height on screen (318).', (30, 'RSLOTS'): 'The 7 bottle spots along the fence (x positions).',
 (30, 'RPOST'): 'The right can post (x and top).', (30, 'RPOST2'): 'The left can post.',
 (30, 'RSPIT'): 'Where the spittoon stands.', (30, 'RGROUND'): 'The range\'s ground height.',
 (31, 'FENCE'): 'The fence\'s box: left, width, top and bottom.', (31, 'FENCE_MAX'): 'Holes before the fence falls apart (400).',
 (31, 'fenceLayer'): 'The fence picture with its holes (each hole painted on once).',
 (32, 'CHICO_LOOK'): 'Chico\'s colours: hat, band, poncho, skin, moustache.',
 (32, 'CHX'): 'The three places Chico pops up (x).', (32, 'CH_S'): 'His pixel scale (7).',
 (32, 'CH_UP'): 'His feet\'s height when popped up.', (32, 'CH_DOWN'): 'His feet\'s height when hidden.',
 (32, 'CH_HP'): 'His health (12 hits).', (32, 'CH_HEARTS'): 'Your hearts in his fight (5).',
 (32, 'chicoTop'): 'The top of his head on screen.', (32, 'chicoRect'): 'His hit box (only the part above the fence).',
 (32, 'updChico'): 'Each frame: runs Chico\'s brain.',
 (32, 'chicoBrain'): 'Chico as a boss, built on the shared boss brain (BOSS_AI).',
 (32, 'CICO_HIT1'): 'His line the first time you hit him.',
 (32, 'chicoSpeed'): 'He speeds up as he gets hurt (up to 1.7×).',
 (32, 'drawChicoFig'): 'His figure on a 20 × 26 grid (replaced by file 064).',
 (32, 'drawChicoMid'): 'Thrown bottles and cans, drawn before your cover so ducking hides them.',
 (32, 'JDATA'): 'The Journal\'s text for every entry, by chapter.',
 (35, 'dayKey'): 'Today\'s key (the UTC date, so every player shares it).',
 (35, 'prevKey'): 'The day before a key (to check streaks).',
 (35, 'hashStr'): 'Turns text (the date) into one big number, the same everywhere.',
 (35, 'seeded'): 'A random-number maker started from that number: same date → same "random" Daily.',
 (35, 'DMODES'): 'The Daily\'s possible modes and how likely each is.',
 (35, 'dailyRun'): 'Your scored run for a day (if any).', (35, 'dailyStreak'): 'Your current streak of days played.',
 (35, 'DAILYV'): 'The Daily screen while it\'s open.', (35, 'DAILYPREV'): 'Your campaign run, put aside during a Daily.',
 (35, 'dailyRecord'): 'Saves a scored Daily run when it ends (win, loss or giving up).',
 (55, 'HTL'): 'The hotel layout: 6 rooms × 4 floors, their positions and size.',
 (55, 'startHotel'): 'Opens the weapon picker, then the run.', (55, 'htShoot'): 'You fire in the Hotel.',
 (55, 'htHitAt'): 'What a shot hits: pick-ups, the Landlord, curtains, outlaws, guests.',
 (55, 'htReload'): 'Reloading, the same way as the Campaign Trail.',
 (55, 'htCurtain'): 'Draws a room\'s curtain (open by amount o, gently swaying).',
 (55, 'update'): 'Adds the Hotel to the game loop (each frame while playing it).',
 (55, 'onLeft'): 'Hotel clicks: shoot, or the pause buttons.', (55, 'onRight'): 'Hotel right-click: reload.',
 (55, 'onKey'): 'Hotel keys: P or Escape pauses, and the rest.', (55, 'hotelHUD'): 'The Campaign Trail HUD, reused for the Hotel.',
 (56, 'TM_'): 'The map grid: 10 columns × 7 rows, position and cell size.',
 (56, 'tmIn'): 'Is cell (c, r) in a list?', (56, 'tmTouch'): 'Is it right next to the list (diagonals too)?',
 (56, 'tmMd'): 'Steps between two cells, moving straight only.', (56, 'tmCd'): 'Steps between two cells, diagonals allowed.',
 (56, 'tmClues'): 'Every clue: its sentence and its test (all true for the treasure cell).',
 (56, 'tmMake'): 'Picks 7 clues that together leave exactly one cell.',
 (56, 'tmInk'): 'The map\'s ink colour at a see-through amount.',
 (56, 'tmMountain'): 'Draws an ink mountain.', (56, 'tmCactus'): 'Draws an ink cactus.', (56, 'tmIcon'): 'Draws a landmark icon.',
 (56, 'onLeft'): 'Treasure hunt clicks on the map.', (56, 'onKey'): 'Keys D, X, G, Q pick the tool; Escape leaves.',
 (64, 'CH2'): 'Chico\'s shirt colours in the approved look.',
 (64, 'chico2Ang'): 'The bindle\'s angle: held back, then a fast sweep at you.',
 (64, 'chico2Bindle'): 'The stick and sack, with the rope swinging like a pendulum.',
 (64, 'drawChicoFront'): 'The real sack now comes at you (not the old polka-dot one).',
 (64, 'chicoDemo'): 'Debug › New animations: Chico swinging on a loop.',
 (64, 'update'): 'The demo each frame: keeps him swinging and you at full hearts.',
 (64, 'render'): 'The demo\'s back button.', (64, 'onLeft'): 'A click on the demo\'s back button leaves it.', (64, 'fireTouch'): 'A tap on the back button leaves it.',
 (73, 'canShoot'): 'While stunned you can\'t shoot.', (73, 'fireGuns'): 'A shot while stunned shows how to shake it off.',
 (73, 'onKey'): 'The pop-out key (W) counts as a shake-off tap.', (73, 'touchBtn'): 'The Pop out button counts as a tap.',
 (73, 'update'): 'Each frame: the stun\'s wobble settles; you stay in cover.',
 (73, 'bottledSway'): 'The woozy tilt of the world (not the HUD).',
 (73, 'render'): 'Stars, the splash and the "shake it off" counter.',
 (73, 'drawTouchHUD'): 'Phones: the Pop out button reads "Shake it off!".',
}
COL = dict(MP.COL, step='purple')
P = Page('p11', 9, 1269, {})   # page p11, part 9 (Game modes), element ids start at e1269
P.header('Game modes: the range, Chico, the Daily, the Hotel and the Treasure hunt',
 '8 files of the older game code for everything outside the campaign. Top row: the **shooting range** (lessons and the 60-second trial), its **fence** that you can shoot to pieces, and **Chico**, the range\'s secret boss (file 064 replaces his drawings with the approved look). Bottom row: the **Daily challenge**, the **Hotel** (24 curtained rooms and the Landlord), the **Treasure hunt** (a clue puzzle on a map) and the **bottled** stun. Purple **steps** are how a mode joins the game loop and input without editing them. In Unity: each mode becomes its own scene with a mode-manager script.')
def file_section(num, x, y, w=340):
    """One file's section: each top-level name as a coloured block, with its note for this file. Returns the bottom y."""
    fi = next(i for i, f in enumerate(D['files']) if f['path'].startswith('src/legacy/%03d' % num))
    rows = [it for it in ITEMS if it['f'] == fi and it['p'] == -1]
    title = D['files'][fi]['path'].split('/')[-1].replace('.js', '')
    title = title if len(title) < 34 else title[:32] + '…'
    h = 24 + len(rows) * 64 + 16
    P.sec['f%d' % num] = P.add(type='container', x=x, y=y, w=w, h=h, text=title)
    for k, it in enumerate(rows):
        kind = 'step (joins the %s pipeline)' % it['n'] if it['k'] == 'step' else MP.KIND.get(it['k'], it['k'])
        note = FIX.get((num, it['n'])) or MP.first(it.get('c') or it.get('cg'))
        P.block(x + 24, y + 24 + k * 64, w - 48, 56, COL[it['k']], '**%s** · %s\n%s' % (it['n'], kind, note))
    return y + h
b = max(file_section(n, k * 540, 0) for k, n in enumerate([30, 31, 32, 64]))
for k, n in enumerate([35, 55, 56, 73]): file_section(n, k * 540, b + 240)
P.arrow('f31', 'f30', 'left', 'right', 'the range\'s fence')
P.arrow('f32', 'f31', 'left', 'right', 'Chico hides behind it')
P.arrow('f64', 'f32', 'left', 'right', 'replaces his drawings')
P.arrow('f35', 'f30', 'top', 'bottom', 'a Daily can be a range trial')
pages = dict(PAGES)
for pid, nm, at in [('p6', 'Game content', 6), ('p7', 'Bridge', 7), ('p8', 'Platform & core', 8), ('p9', 'Stages & bosses', 9),
                    ('p10', 'Art & drawing', 10), ('p11', 'Game modes', 11)]:
    pages[pid] = {'name': nm, 'at': at, 'parent': 'p1'}
P.write(HERE + '/docs11', pages)

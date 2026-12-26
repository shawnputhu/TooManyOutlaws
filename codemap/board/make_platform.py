# Builds the "Platform & core" part page (p8): the 15 core files of the older game code, every top-level name in
# each (coloured by type) with a one-line note, and arrows for the main flow of a frame and a shot.
import json, re
from boardlib import Page, PAGES, HERE, D, ITEMS
COL = {'class': 'blue', 'object': 'blue', 'module': 'blue', 'function': 'green', 'core': 'green', 'override': 'green',
       'variable': 'yellow', 'constant': 'yellow'}
KIND = {'core': 'pipeline core', 'override': 'replacement'}
def first(s):
    """The first sentence of a note (not fooled by 'e.g.'), cut to about 72 characters."""
    s = re.sub(r'\s+', ' ', s or '').strip()
    s = re.sub(r'^(ABOUT THE OLDER FILES.*?\. )', '', s)
    m = re.search(r'(?<!e\.g)(?<!i\.e)[.!?](\s|$)', s); s = s[:m.start() + 1] if m else s
    return s if len(s) <= 74 else s[:72].rsplit(' ', 1)[0] + '…'
FIX = {  # notes whose comment is shared with neighbours or starts with something else: written by hand
 'TITLEIMG': 'The title picture (drawn on the splash screen).', 'iconChoice': 'Which app icon was chosen (1–4).',
 'applyIcon': 'Shows the chosen icon as the tab and home-screen icon.', 'splashGo': 'Leaves the splash screen when you tap.',
 'W': 'Game width: 960 units, whatever the window size.', 'H': 'Game height: 540 units.', 'cv': 'The canvas the game draws on.',
 'ctx': 'Its drawing context (all drawing goes through this).', 'K': 'Real pixels per game unit (sharp on any screen).',
 'pick': 'A random item from a list.', 'clamp': 'Keeps a number between a low and a high.', 'money': 'A number as dollars: "$1,234".',
 'muted': 'Sound switched off?', 'rIns__core': 'Reload sound: a round goes in.', 'rDone': 'Reload sound: the cylinder snaps shut.',
 'rClear': 'Reload sound: a jam cleared.', 'rOpen': 'Reload sound: the cylinder swings open.', 'my': 'Mouse or finger y, in game units.',
 'mx': 'Mouse or finger x, in game units.', 'POSTER': 'The Wanted poster while it shows.', 'RESULT': 'The results screen\'s numbers.',
 'FAIL': 'The fail screen\'s reason.', 'TITLE': 'The stage title card while it shows.', 'CD': 'Countdown seconds left (3-2-1).',
 'CDN': 'The last countdown number shown.', 'PTS': 'Money for each outlaw colour.', 'TM': 'Shot timing for each outlaw colour.',
 'HP': 'Health for each outlaw colour.', 'G': 'The current stage: hearts, money, outlaws, timers… (null on menus).',
 'newGun': 'A fresh six-shooter: six silver rounds.', 'cm': 'The combo multiplier now (×1, ×2, ×3…).', 'CT': 'Hits needed to reach combo tier k.',
 'comboTune': 'The little tune when a combo tier goes up.', 'comboNote': 'A note per hit, climbing toward the next tier.',
 'updSpawner': 'The wave clock each frame (the Spawner does the work).', 'startReload__core': 'Reload the guns given.',
 'reloadBoth__core': 'Reload both guns.', 'playerExposed__core': 'Can outlaws hit you? (Out of cover.)', 'stageTier': 'Which outlaw colours this stage has.',
 'deVals': 'Dead-eye: charges left and how full the current one is.', 'SPLASH': 'Is the splash ("tap to start") screen showing?',
 'rr': 'Traces a rounded rectangle (fill or outline it after).', 'rand': 'A random number between a and b.', 'AC': "The browser's sound system (made on first use).", 'BUS': 'Three volume channels: sfx, voice and music.', 'FIXED': 'The fixed 1/60 s game step (the engine\'s Time).', 'GameScreen': 'A screen that draws with the older code\'s functions.', 'SCREENS': 'The pile of screens (menu, play, pause…).',
}
notes = {it['n']: FIX.get(it['n'], first(it.get('c') or it.get('cg'))) for it in ITEMS if D['files'][it['f']]['part'] == 4 and it['p'] == -1}
P = Page('p8', 4, 863, notes)
P.header('Platform & core: start-up, the shared state G and the main loop',
 '15 files of the older game code, the heart everything else reads. Top row: start-up and the platform (saving, sound, input, drawing helpers). Bottom row: the game itself, from the main update to outlaws, hits, input actions, the shared state G and the stage flow. Every top-level name is shown with its type and a one-line note; open the Code Explorer for the full notes and every place each name is used. In Unity: the platform files become Unity\'s own systems (PlayerPrefs, AudioSource, the Input System); G becomes a game-manager object.')
def file_section(num, x, y):
    """One file's section: each top-level name as a coloured block. Returns the section key and bottom y."""
    fi = next(i for i, f in enumerate(D['files']) if f['path'].startswith('src/legacy/%03d' % num))
    rows = []
    for i, it in enumerate(ITEMS):
        if it['f'] == fi and it['p'] == -1:
            k = it['k']; extra = ' (%d inside)' % sum(1 for c in ITEMS if c['p'] == i) if k in ('object', 'class') and any(c['p'] == i for c in ITEMS) else ''
            rows.append((COL[k], it['n'], KIND.get(k, k) + extra))
    title = D['files'][fi]['path'].split('/')[-1].replace('.js', '')
    title = title if len(title) < 34 else title[:32] + '…'
    key = 'f%d' % num
    return key, P.free(key, title, x, y, rows)
R1 = [25, 1, 0, 2, 3, 4, 5]
R2 = [22, 17, 19, 20, 18, 16, 21, 36]
bottom = 0
for k, num in enumerate(R1):
    _, b = file_section(num, k * 540, 0); bottom = max(bottom, b)
Y2 = bottom + 240
for k, num in enumerate(R2): file_section(num, k * 540, Y2)
P.arrow('f25', 'f22', 'bottom', 'top', 'runs it 60 times a second')
P.arrow('f22', 'f17', 'right', 'left', 'moves every outlaw')
P.arrow('f19', 'f17', 'left', 'right', 'damageEnemy')
P.arrow('f20', 'f19', 'left', 'right', 'fireGuns asks hitAt')
P.add(type='text', x=2700, y=Y2 - 110, wrap=860, size='small', text='**G lives in 016_game-state**: the current stage\'s hearts, money, outlaws, timers and effects in one object. The code mentions G 2,342 times across the whole game.')
pages = dict(PAGES); pages['p6'] = {'name': 'Game content', 'at': 6, 'parent': 'p1'}; pages['p7'] = {'name': 'Bridge', 'at': 7, 'parent': 'p1'}
pages['p8'] = {'name': 'Platform & core', 'at': 8, 'parent': 'p1'}
P.write(HERE + '/docs8', pages)

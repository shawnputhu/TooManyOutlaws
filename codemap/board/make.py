# Builds the code map whiteboard's documents (one JSON file each) for pages 1-3: overview, one shot, explorer.
# Colours mean one thing everywhere: blue = class/object, green = function/method, yellow = variable, purple = pipeline.
import json, os
OUT = os.path.dirname(os.path.abspath(__file__)) + '/docs'
os.makedirs(OUT, exist_ok=True)
BOARD = 'https://claude.ai/artifact/4BXNmUvkbQd6aRRVtay1Qw'
EXPLORER = 'https://claude.ai/artifact/K4Fq8b9eGV4Gd8yBkcwrRs'
els = {}          # element id -> element
n = [0]           # last element number used
def add(page, **e):
    """Adds one element on a page and returns its id (e1, e2...)."""
    n[0] += 1; i = 'e%d' % n[0]; e['page'] = page; els[i] = e; return i
COL = {'cls': 'blue', 'fn': 'green', 'var': 'yellow', 'pipe': 'purple'}
def name_block(page, x, y, w, h, fam, text):
    """A name, coloured by its type family, words left-aligned and small."""
    return add(page, type='shape', kind='rounded', x=x, y=y, w=w, h=h, color=COL[fam], size='small', textAlign='left', text=text)
def key(page, x, y, w=200, h=40, across=True):
    """The colour key: four blocks, each saying which type it stands for."""
    labels = [('cls', 'Class or object'), ('fn', 'Function or method'), ('var', 'Variable or constant'), ('pipe', 'Pipeline or step')]
    for k, (fam, t) in enumerate(labels):
        xx, yy = (x + k * (w + 16), y) if across else (x + (k % 2) * (w + 16), y + (k // 2) * (h + 12))
        add(page, type='shape', kind='rounded', x=xx, y=yy, w=w, h=h, color=COL[fam], size='small', text=t)

# ================= Page 1: Overview =================
P = 'p1'
add(P, type='text', x=0, y=-300, text='How Too Many Outlaws is built', size='title')
add(P, type='text', x=0, y=-224, wrap=940, text='129 files and about 2,500 named things, loaded top to bottom. **Shared systems** come first: clean classes, and the part that moves to Unity. The **Bridge** turns the main game functions into pipelines. Then the **older game code** (src/legacy) and the **newer modules** (src/game). Almost everything reads the shared state G, and new features plug in as steps on pipelines instead of editing old code. Colour shows the type of each name.')
add(P, type='link', x=1000, y=-300, href=BOARD + '#page-p2', look='page')
add(P, type='link', x=1256, y=-300, href=BOARD + '#page-p3', look='page')
# Band A: the shared systems
A = [('Engine core · 8 files, 158 names', [('cls', '**Pipeline** · class\nruns a game function in layers'), ('cls', '**World** · class\nholds every entity, runs systems'), ('cls', '**EventBus** · class\nparts send messages, not calls')]),
     ('Shooter kit · 14 files, 149 names', [('cls', '**SixShootersWeapon** · class\nthe two revolvers: fire, jam, reload'), ('cls', '**HudWidget** · class\nbase of every HUD piece'), ('cls', '**Health** · class (component)\nhearts left; the player has one')]),
     ('Game content · 6 files, 89 names', [('cls', '**OUTLAW_TYPES** · object\nevery outlaw colour\'s numbers'), ('cls', '**OutlawEntities** · class\none entity per outlaw on screen'), ('cls', '**Spawner** · class\nwhen and where outlaws appear')])]
secA = []
for k, (title, names) in enumerate(A):
    x = k * 510
    secA.append(add(P, type='container', x=x, y=40, w=440, h=252, text=title))
    for j, (fam, t) in enumerate(names): name_block(P, x + 24, 64 + j * 72, 392, 60, fam, t)
add(P, type='arrow', **{'from': secA[1], 'to': secA[0], 'fromSide': 'left', 'toSide': 'right'})
add(P, type='arrow', **{'from': secA[2], 'to': secA[1], 'fromSide': 'left', 'toSide': 'right'})
# Band B: the key, the Bridge, and how features plug in
add(P, type='container', x=0, y=360, w=440, h=140, text='Colour = type of thing')
key(P, 24, 384, w=188, h=40, across=False)
bridge = add(P, type='container', x=510, y=360, w=440, h=140, text='Bridge · 1 file')
name_block(P, 534, 400, 188, 60, 'cls', '**PIPES** · object\nevery pipeline by name')
name_block(P, 738, 400, 188, 60, 'pipe', '**81 pipelines**\nfireGuns, update, render…')
add(P, type='arrow', label='built with Pipeline', **{'from': bridge, 'to': secA[0], 'fromSide': 'top', 'toSide': 'bottom'})
add(P, type='text', x=1020, y=372, wrap=440, size='small', text='**How new features plug in:** a file adds a *step* to a pipeline (219 steps so far) instead of editing the old function. Higher order numbers wrap further out, like layers of an onion.')
# Band C: older code and newer modules, two rows of four
C = [('Platform & core · 15 files — everyone reads G', [('var', '**G** · variable\nthe stage\'s shared state'), ('pipe', '**update** · pipeline\none 1/60 s step of the game')]),
     ('Art & drawing · 4 files', [('var', '**SP** · variable\nevery pixel sprite, made at start'), ('pipe', '**render** · pipeline\ndraws every frame, back to front')]),
     ('Stages & bosses · 7 files', [('var', '**STAGES** · constant\nthe nine stage layouts'), ('fn', '**bossDamage** · function\nhurts a boss, changes phase')]),
     ('Screens & menus · 8 files', [('fn', '**drawJournal** · function\nthe Journal, page turns'), ('cls', '**PAUSE_MENU** · object\npause buttons per mode')]),
     ('Touch, debug & tuning · 10 files', [('var', '**TOUCH** · variable\nfinger or mouse controls?'), ('pipe', '**tune** · pipeline\nreads a tuning value')]),
     ('Game modes · 8 files', [('var', '**HT** · variable\nthe Hotel game while playing'), ('pipe', '**dailyFor** · pipeline\nthe day\'s challenge from the date')]),
     ('Weapons, animation & feel · 27 files', [('cls', '**FX** · object\ngame-feel effects state'), ('cls', '**DEATHS8** · module\nthe 15 knock-out animations')]),
     ('Modern modules (src/game) · 21 files', [('cls', '**GAME_MODES** · object\nevery mode\'s recipe'), ('cls', '**HOTEL_HUD** · object\nthe Hotel\'s HUD widgets')])]
secC = []
for k, (title, names) in enumerate(C):
    x, y = (k % 4) * 380, 580 + (k // 4) * 240
    secC.append(add(P, type='container', x=x, y=y, w=340, h=164, text=title))
    for j, (fam, t) in enumerate(names): name_block(P, x + 24, y + 24 + j * 64, 292, 52, fam, t)
add(P, type='arrow', label='uses the shared classes', **{'from': secC[7], 'to': secA[2], 'fromSide': 'right', 'toSide': 'right'})

# ================= Page 2: Follow one shot =================
P = 'p2'
add(P, type='text', x=0, y=-250, text='Follow one shot: from your click to the outlaw falling', size='title')
add(P, type='text', x=0, y=-176, wrap=1100, text='You hold A and click on an outlaw who has one hit left. Each box is one stop in the code, in order, coloured by the type of thing it is. Purple stops are pipelines: the steps listed in them come from other files and run around the original code.')
key(P, 0, -70)
S = [('fn', '**1 · You click**\nfunction · 004_input.js:37\n\nThe browser\'s mousedown listener notes where you clicked (mx, my) and calls onLeft().'),
     ('pipe', '**2 · onLeft**\npipeline · core 020_input-actions.js:38\n\nMenus, pause, jams and buttons are checked first. A is held, so it calls fireGuns with the left gun.\n\n10 steps around it (Lab panel, swap button, Hotel, rifle hold…)'),
     ('pipe', '**3 · fireGuns**\npipeline · core 020_input-actions.js:54\n\nOnly out of cover (canShoot). Takes a round, plays the shot, asks hitAt where it landed.\n\nSteps: recoil and shake (041), blocked if Bottled (073), townsfolk flinch (076)'),
     ('fn', '**4 · SIX.pull**\nmethod of SixShootersWeapon\nshooter/weapons/SixShooters.js:45\n\nTakes the last round out of the cylinder: silver does 1 damage, gold 3. Jammed or empty: a click, no shot.'),
     ('fn', '**5 · hitAt**\nfunction · 019_hits.js:12\n\nChecks in order: the inspector, crows, thieves, thrown bottles, outlaws front to back, the boss, hostages, power-ups. It finds your outlaw.'),
     ('pipe', '**6 · damageEnemy**\npipeline · core 017_enemies.js:53\n\nHealth goes down, a bullet hole, a grunt (an ammo belt takes the first hit).\n\nSteps: white flash and hit-stop (041), flinch (051), reds stagger (057), blink (072)'),
     ('pipe', '**7 · killEnemy**\npipeline · core 017_enemies.js:77\n\nHealth 0: he starts dying, you get points and 2 more seconds.\n\nSteps: picks a knock-out (046), knock-back for shotgun, rifle, bow (058), Wildcard bonus (068)'),
     ('fn', '**8 · comboHit**\nfunction · 017_enemies.js:70\n\nBack in fireGuns: a hit adds 1 to your combo, and a bigger combo raises the score multiplier.'),
     ('var', '**9 · G**\nvariable · 016_game-state.js:24\n\nThe stage\'s shared state now holds the result: G.score, G.kills, G.combo, and the outlaw marked as dying.'),
     ('pipe', '**10 · update and render**\npipelines · every frame after\n\nupdate moves his fall along; render calls drawEnemy, which draws one of DEATHS8\'s 15 knock-out animations (045).')]
ids = []
for k, (fam, t) in enumerate(S):
    x, y = (k % 5) * 314, 20 + (k // 5) * 330
    ids.append(name_block(P, x, y, 250, 250, fam, t))
for k in range(9):
    if k == 4: add(P, type='arrow', **{'from': ids[4], 'to': ids[5], 'bends': ['v', 155]})
    else: add(P, type='arrow', **{'from': ids[k], 'to': ids[k + 1], 'fromSide': 'right', 'toSide': 'left'})
add(P, type='text', x=0, y=640, wrap=1500, text='**Why pipelines matter here:** stops 2, 3, 6, 7 and 10 are pipelines, so a dozen files change what one shot does (recoil, flinches, knock-backs, bonuses) without editing each other. In Unity this becomes C# events or ordered handler lists. Search any of these names in the Code Explorer (next page) to see every step and every place it\'s used.')

# ================= Page 3: Code Explorer =================
P = 'p3'
add(P, type='text', x=0, y=-140, text='Code Explorer: every name, searchable', size='title')
add(P, type='text', x=0, y=-70, wrap=1480, text='Open a part, then a file, then click a name: its note, its type, where it lives, what it becomes in Unity, and every place the code mentions it. Search finds any name; tick "search notes too" to search the explanations. Made from the code by build/tools/codemap.mjs; run it again after changes.')
add(P, type='link', x=0, y=0, w=1480, h=944, href=EXPLORER, call={'server': 'Artifacts', 'tool': 'render_artifact', 'input': {'slug': EXPLORER}})

# ---- write the documents ----
order = sorted(els, key=lambda i: (0 if els[i]['type'] == 'container' else 1, int(i[1:])))  # sections behind everything
json.dump({'pages': {'p1': {'name': 'Overview', 'at': 1, 'parent': None}, 'p2': {'name': 'Follow one shot', 'at': 2, 'parent': None}, 'p3': {'name': 'Code Explorer', 'at': 3, 'parent': None}}}, open(OUT + '/pages.json', 'w'))
json.dump({'v': 1, 'title': 'Too Many Outlaws — code map', 'order': order}, open(OUT + '/meta.json', 'w'))
for i, e in els.items(): json.dump(e, open(OUT + '/' + i + '.json', 'w'))
print(len(els), 'elements;', ' '.join(order[:3]), '...')

# Builds the "Stages & bosses" part page (p9): a table of the nine stages and their bosses, then the 7 files
# (stages, the boss parts, the boss fights, knock-out animations, music, the Jumper), every top-level name in each.
from boardlib import PAGES, HERE, D, ITEMS
import make_platform as MP   # reuses its helpers: first(), COL, KIND, file_section-style layout
from boardlib import Page
FIX = {  # notes whose comment is shared with neighbours or starts with something else: written by hand
 'gs': 'How big a person looks at height y (lower on screen = nearer = bigger).',
 'STAGES': 'The nine stages in order: name, type, time limit, cover, buildings, props.',
 'TIER_W': 'How often each outlaw colour (green, blue, red) appears on each stage.',
 'drawCover__core': 'Draws your cover in front; it rises as you duck.',
 'TKCOL': "The ticket colours (Lily's Petal ticket changes colour each pop-up).",
 'TKC': 'Tinted copies of the ticket picture, one per colour (made once).',
 'tkTint': 'Makes a tinted copy of the ticket picture.',
 'bossBase': 'A new boss for stage i with the usual starting values (the parts every boss shares).',
 'bossJolt': "A hit jolts the boss: his shot timer gets 1 more second.",
 'lerp': 'The point a fraction f of the way from a to b.',
 'mdTooLate': 'Mad Dog\'s "Too late!" taunt in his made-up voice.',
 'drawKneel': 'Draws a boss in his knee-slide pose.',
 'crateBreak': 'A shot crate bursts into planks, splinters and dust.',
 'BOSSES': 'The older list of the nine boss builders (BOSS_REGISTRY replaced it).',
 'DEATHS': "Each boss's knock-out animation, in stage order.",
 'MUSIC_STAGE': 'The music file for each stage.', 'MUSIC_BOSS': 'The music file for each boss fight.',
 'MUSIC_SCREEN': 'The music for menus, the map, victory and loss.',
 'musicVol': "The music level, through the sound system's music channel.",
 'elVol': "Reads a track's volume, however it's connected.", 'setElVol': "Sets a track's volume, however it's connected.",
 'mixOn': 'Lets the game music mix with other apps\' audio on phones.',
 'BufTrack': 'A music track played from a loaded sound buffer, acting like an <audio> element.',
 'MLIVE': 'Every track that might still be making sound (only one may play at a time).',
 'JUMP_STAGES': 'The stages where Jumpers (yellow shirts) can appear.',
 'deckEdges': "The bridge deck's left and right edges at a height.",
 'jumperDodge': 'First hit on a standing Jumper: he rolls aside instead (still counts as a hit).',
 'jumperFall': 'Shot on the canyon bridge: he falls off, screaming, fainter and fainter.',
 'screamSyn': 'The 3-second falling scream, made by the synthesizer.',
 'updFall': 'Each frame of a fall: gravity pulls him off the bottom of the screen.',
 'JSKIN': "The Jumper's skin colour (for the lying-down drawing).",
 'updThieves': 'Stage 3: a crow swoops down for any power-up lying around.',
 'airShot': 'A shot at a Jumper in mid-air: one hit drops him, with a bonus.',
 'bridgeFront': 'Redraws the near part of the bridge over a falling outlaw (so he drops behind it).',
}
notes = {it['n']: FIX.get(it['n'], MP.first(it.get('c') or it.get('cg'))) for it in ITEMS if D['files'][it['f']]['part'] == 6 and it['p'] == -1}
P = Page('p9', 6, 1032, notes)   # page p9, part 6 (Stages & bosses), element ids start at e1032
P.header('Stages & bosses: the nine stages, their bosses, music and the Jumper',
 '7 files of the older game code. The **table** lists each stage and its boss. Top row: the stage layouts and drawing, the parts every boss shares, and the boss fights themselves (each boss is one builder function, bBoss). Bottom row: knock-out animations, music (one track per stage and per boss) and the Jumper outlaw with stage 3\'s crow thieves. Every top-level name is shown with its type and a one-line note. In Unity: STAGES becomes one ScriptableObject per stage (or a scene each); each boss builder becomes a Boss component with its own state machine; music becomes an AudioSource with a mixer group.')
# The stage and boss table (stage numbers, names, boss, health and where his builder lives)
P.add(type='text', x=0, y=0, wrap=900, size='medium', text='**The nine stages and their bosses** (health = hits to beat him)')
rows = [('#', 'Stage', 'Type', 'Boss', 'Health', 'Builder', 'File'),
        ('1', 'Main Street', 'town', 'Mad Dog McCrae', '12', 'bMadDog', '013_bosses'),
        ('2', 'Water Tower', 'town', 'Long Rifle Lou', '8', 'bLou', '010_reworked-bosses'),
        ('3', 'Church', 'town', 'Silas Crow', '10', 'bSilas', '013_bosses'),
        ('4', 'Jailhouse', 'town', 'Deputy Dunn', '12', 'bDunn', '010_reworked-bosses'),
        ('5', 'Cattle Ranch', 'town', 'Cattle Baron Hoss', '12', 'bHoss', '010_reworked-bosses'),
        ('6', 'Train Chase', 'chase', 'The Conductor', '14', 'bConductor', '013_bosses'),
        ('7', 'Inside the Train', 'interior', 'Lily the Card Sharp', '10', 'bLily', '011_lily-…'),
        ('8', 'Canyon Bridge', 'bridge', 'Pinhead Larry', '15', 'bLarry', '011_lily-…'),
        ('9', 'Outlaw Hideout', 'town', 'Dirty Dan (final)', '18', 'bDan', '011_lily-…')]
widths = [40, 160, 90, 190, 70, 120, 190]
cols = {'c%d' % (k + 1): {'at': k + 1, 'w': w} for k, w in enumerate(widths)}
trows = {'r%d' % (r + 1): dict({'at': r + 1}, **{'c%d' % (k + 1): v for k, v in enumerate(row)}) for r, row in enumerate(rows)}
P.add(type='table', x=0, y=50, cols=cols, rows=trows, aligns={'c1': 'right', 'c5': 'right'})
P.add(type='text', x=940, y=50, wrap=520, size='small', text='Each **builder** (bMadDog, bLou…) makes one boss: it starts from **bossBase** (the shared parts in 013_bosses) and adds his own moves. The newer code lists them in **BOSS_REGISTRY** (Game content page), which replaced the older **BOSSES** list. Every boss is hurt through **bossDamage** and ends with **bossDefeated** and his entry in **DEATHS**.')
def file_section(num, x, y):
    """One file's section: each top-level name as a coloured block. Returns the bottom y."""
    fi = next(i for i, f in enumerate(D['files']) if f['path'].startswith('src/legacy/%03d' % num))
    rows = []
    for i, it in enumerate(ITEMS):
        if it['f'] == fi and it['p'] == -1:
            k = it['k']; rows.append((MP.COL[k], it['n'], MP.KIND.get(k, k)))
    title = D['files'][fi]['path'].split('/')[-1].replace('.js', '')
    title = title if len(title) < 34 else title[:32] + '…'
    return P.free('f%d' % num, title, x, y, rows)
Y1 = 600
bottom = max(file_section(n, k * 540, Y1) for k, n in enumerate([9, 13, 10, 11]))
Y2 = bottom + 240
for k, n in enumerate([12, 14, 15]): file_section(n, k * 540, Y2)
P.arrow('f10', 'f13', 'left', 'right', 'start from bossBase')
P.arrow('f11', 'f10', 'left', 'right', 'same pattern')
P.arrow('f13', 'f12', 'bottom', 'top', 'bossDefeated plays DEATHS')
P.arrow('f9', 'f15', 'bottom', 'top', 'JUMP_STAGES picks stages')
pages = dict(PAGES)
for pid, nm, at in [('p6', 'Game content', 6), ('p7', 'Bridge', 7), ('p8', 'Platform & core', 8), ('p9', 'Stages & bosses', 9)]:
    pages[pid] = {'name': nm, 'at': at, 'parent': 'p1'}
P.write(HERE + '/docs9', pages)

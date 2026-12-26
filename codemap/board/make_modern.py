# Builds the two "Modern modules" part pages: the newer, object-oriented game code in src/game.
#   python3 make_modern.py 1  -> p14 (engine services to ammo: 14 files)
#   python3 make_modern.py 2  -> p15 (Gatling and daggers, Gunsmith, menu, Smitty's counter, lessons: 7 files)
# Each top-level name is a coloured block; a class or object that holds things lists them under its note,
# so you can see what's inside without opening the Code Explorer.
import sys, json
from boardlib import Page, PAGES, HERE, D, ITEMS
import make_platform as MP           # first() (first sentence of a note), COL (colours), KIND (kind words)
from make_touch import clause        # the part of a shared 'A = this; B = that' note about one name
FIX = json.load(open(HERE + '/modern_notes.json'))   # hand-written notes, by "file number/name"
COL = dict(MP.COL, step='purple')
PAGE = int(sys.argv[1]) if len(sys.argv) > 1 else 1
def fidx(num):
    """The file's index in the code map, from its number in src/game (e.g. 80 -> 080_hotel.js)."""
    return next(i for i, f in enumerate(D['files']) if f['path'].startswith('src/game/%03d_' % num))
def note_for(num, it):
    """The note shown for a name: hand-written if there is one, else its own part of a shared note, else the first sentence."""
    c = it.get('c') or it.get('cg')
    return FIX.get('%d/%s' % (num, it['n'])) or clause(it['n'], c) or MP.first(c) or ''
def file_section(P, num, x, y, w=340, rows=None, title=None):
    """One file's section: each top-level name as a block, with what it holds (if anything). Returns the bottom y."""
    fi = fidx(num)
    rows = rows if rows is not None else [(i, it) for i, it in enumerate(ITEMS) if it['f'] == fi and it['p'] == -1]
    title = title or D['files'][fi]['path'].split('/')[-1].replace('.js', '')
    blocks, cy = [], y + 24
    for i, it in rows:
        kids = list(dict.fromkeys(c['n'] for c in ITEMS if c['p'] == i))   # each name once (a getter and setter share a name)
        kind = 'step (joins the %s pipeline)' % it['n'] if it['k'] == 'step' else MP.KIND.get(it['k'], it['k'])
        if it.get('x'): kind += ', built on ' + it['x']
        text = '**%s** · %s\n%s' % (it['n'], kind, note_for(num, it))
        h = 56
        if kids:
            holds = ', '.join(kids)
            text += '\n*Holds:* ' + holds
            h += 18 * (1 + len(holds) // 44)
        blocks.append((cy, h, COL[it['k']], text)); cy += h + 8
    P.sec['f%d%s' % (num, title[-1] if title.endswith(('a', 'b')) else '')] = P.add(type='container', x=x, y=y, w=w, h=cy - y + 8, text=title)
    for by, h, c, t in blocks: P.block(x + 24, by, w - 48, h, c, t)
    return cy + 8
pages = dict(PAGES)
for pid, nm, at in [('p6', 'Game content', 6), ('p7', 'Bridge', 7), ('p8', 'Platform & core', 8), ('p9', 'Stages & bosses', 9),
                    ('p10', 'Art & drawing', 10), ('p11', 'Game modes', 11), ('p12', 'Touch, debug & tuning', 12), ('p13', 'Screens & menus', 13),
                    ('p14', 'Modern modules 1', 14)] + ([('p15', 'Modern modules 2', 15)] if PAGE == 2 else []):
    pages[pid] = {'name': nm, 'at': at, 'parent': 'p1'}
if PAGE == 1:
    P = Page('p14', 11, 1884, {})   # page p14, part 11, element ids start at e1884
    P.header('Modern modules (1 of 2): services, the shared kit wired to the game, and the Hotel',
     'The newer code in src/game, written as **classes and objects** (closest to how it would look in Unity). Top row: the **services** (sound, saving, settings, drawing) and the **context objects** that tell the shared Shooter kit how this game works (weapons, outlaws, bosses, modes, screens). Bottom row: the **Hotel** mode rebuilt on those same shared parts, and banked **ammo**. Blocks that hold things list them under *Holds*. In Unity: services become singleton managers, widgets become UI components, contexts become ScriptableObjects or interfaces.')
    b = max(file_section(P, n, k * 540, 0) for k, n in enumerate([0, 5, 10, 12, 20, 30, 40]))
    b2 = max(file_section(P, n, (k + 7) * 540, 0) for k, n in enumerate([50, 60, 70]))
    Y2 = max(b, b2) + 240
    for k, n in enumerate([80, 85, 90, 100]): file_section(P, n, k * 540, Y2)
    P.arrow('f10', 'f85', 'bottom', 'top', 'same widget types, Hotel numbers')
    P.arrow('f20', 'f80', 'bottom', 'top', 'HOTEL_CTX: the guns in the Hotel')
    P.arrow('f40', 'f50', 'right', 'left', 'bosses run on the same brain kit')
    P.add(type='text', x=2200, y=Y2, wrap=860, size='small', text='**What a "context" is, in simple terms:** the Shooter kit (its own page) is shared code that knows how to fire a gun or run an outlaw, but not *this* game. A context object (SHOOTER_CTX, OUTLAW_CTX, SPAWN_CTX, PU_CTX…) answers its questions: where is the mouse, what did that shot hit, play this sound. The Hotel just hands the same kit different answers (HOTEL_CTX, HOTEL_PU_CTX), which is why it plays like the campaign with no copied code. In Unity this is an **interface** each mode implements.')
    P.write(HERE + '/docs14', pages)

if PAGE == 2:
    P = Page('p15', 11, int(sys.argv[2]), {})   # page p15, part 11; first element id given on the command line
    P.header('Modern modules (2 of 2): the Gatling and daggers, the Gunsmith, the menu, Smitty and his lessons',
     'More of the newer code in src/game. Left: the **Gatling gun** and **Smoke & Daggers** (two classes built on the shared Weapon class, plus their drawing, smoke bombs and HUD), split over two columns. Middle: **Smitty\'s counter** (pick weapons, talk, see the bosses) and the **back-room lessons** (one per weapon, with plywood cutouts on rails), also over two columns. Right: the **Gunsmith intro film**, the **new home menu**, phone **scope** controls and the trail\'s **Gunsmith stop**. In Unity: each weapon class becomes a Weapon component, the lessons a small scene with a tutorial script.')
    def rows_of(num):
        fi = fidx(num); return [(i, it) for i, it in enumerate(ITEMS) if it['f'] == fi and it['p'] == -1]
    def name(num): return D['files'][fidx(num)]['path'].split('/')[-1].replace('.js', '')
    g, l = rows_of(110), rows_of(150)
    file_section(P, 110, 0, 0, rows=g[:41], title=name(110) + ' · part a')
    file_section(P, 110, 540, 0, rows=g[41:], title=name(110) + ' · part b')
    file_section(P, 140, 1080, 0)
    file_section(P, 150, 1620, 0, rows=l[:30], title=name(150) + ' · part a')
    file_section(P, 150, 2160, 0, rows=l[30:], title=name(150) + ' · part b')
    y = 0
    for n in [120, 130, 155, 160]: y = file_section(P, n, 2700, y) + 120
    P.arrow('f140', 'f150a', 'right', 'left', 'Lessons button opens a lesson')
    P.arrow('f160', 'f140', 'left', 'right', 'the trail\'s Gunsmith stop opens the counter')
    P.add(type='text', x=3240, y=0, wrap=600, size='small', text='**Two weapon classes, one shared base:** GatlingWeapon and DaggersWeapon are both built on the shared **Weapon** class (Shooter kit page), like the six-shooters, shotgun, rifle and bow. Each only writes what is different (how it fires, reloads, updates and draws its ammo and crosshair); what every weapon shares comes from the base. That is **inheritance**, and it ports to Unity directly: a Weapon base class with one subclass per gun.')
    P.write(HERE + '/docs15', pages)

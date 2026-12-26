# Builds the two "Weapons, animation & feel" part pages (older game code):
#   python3 make_weapons.py 1 <first id>  -> p16 (files 041–054: game feel, knock-outs, the weapon system, money, difficulty, arms, languages)
#   python3 make_weapons.py 2 <first id>  -> p17 (files 057–078: roles, knock-backs, sights, the opening, quality of life, light and shadow)
# Each column is a list of sections stacked top to bottom; a long file is split over two columns.
import sys, json
from boardlib import Page, PAGES, HERE, D, ITEMS
import make_platform as MP           # first() (first sentence of a note), COL (colours), KIND (kind words)
from make_touch import clause        # the part of a shared 'A = this; B = that' note about one name
FIX = json.load(open(HERE + '/weapons_notes.json'))   # hand-written notes, by "file number/name"
COL = dict(MP.COL, step='purple')
PAGE, FIRST = int(sys.argv[1]), int(sys.argv[2])
def fidx(num):
    """The file's index in the code map, from its number in src/legacy (e.g. 48 -> 048_weapon-system…)."""
    return next(i for i, f in enumerate(D['files']) if f['path'].startswith('src/legacy/%03d_' % num))
def rows_of(num): fi = fidx(num); return [(i, it) for i, it in enumerate(ITEMS) if it['f'] == fi and it['p'] == -1]
def title_of(num):
    t = D['files'][fidx(num)]['path'].split('/')[-1].replace('.js', ''); return t if len(t) < 34 else t[:32] + '…'
def note_for(num, it):
    c = it.get('c') or it.get('cg')
    return FIX.get('%d/%s' % (num, it['n'])) or clause(it['n'], c) or MP.first(c) or ''
def section(P, key, num, x, y, rows, title, w=340):
    """One section of names (a whole file, or part of one). Returns its bottom y."""
    blocks, cy = [], y + 24
    for i, it in rows:
        kids = list(dict.fromkeys(c['n'] for c in ITEMS if c['p'] == i))
        kind = 'step (joins the %s pipeline)' % it['n'] if it['k'] == 'step' else MP.KIND.get(it['k'], it['k'])
        text, h = '**%s** · %s\n%s' % (it['n'], kind, note_for(num, it)), 56
        if kids:
            text += '\n*Holds %d:* ' % len(kids) + ', '.join(kids[:12]) + (', …' if len(kids) > 12 else '')
            h += 18 * (1 + len(', '.join(kids[:12])) // 44)
        blocks.append((cy, h, COL[it['k']], text)); cy += h + 8
    P.sec[key] = P.add(type='container', x=x, y=y, w=w, h=cy - y + 8, text=title)
    for by, h, c, t in blocks: P.block(x + 24, by, w - 48, h, c, t)
    return cy + 8
def columns(P, cols):
    """cols = [[(num, part) …] …]; part = None (whole file), 'a' (first half) or 'b' (second half)."""
    for k, col in enumerate(cols):
        y = 0
        for num, part in col:
            r = rows_of(num); half = (len(r) + 1) // 2
            rows = r if part is None else (r[:half] if part == 'a' else r[half:])
            title = title_of(num) + ('' if part is None else ' · part ' + part)
            y = section(P, 'f%d%s' % (num, part or ''), num, k * 540, y, rows, title) + 80
pages = dict(PAGES)
for pid, nm, at in [('p6', 'Game content', 6), ('p7', 'Bridge', 7), ('p8', 'Platform & core', 8), ('p9', 'Stages & bosses', 9),
                    ('p10', 'Art & drawing', 10), ('p11', 'Game modes', 11), ('p12', 'Touch, debug & tuning', 12), ('p13', 'Screens & menus', 13),
                    ('p14', 'Modern modules 1', 14), ('p15', 'Modern modules 2', 15), ('p16', 'Weapons & feel 1', 16)] + ([('p17', 'Weapons & feel 2', 17)] if PAGE == 2 else []):
    pages[pid] = {'name': nm, 'at': at, 'parent': 'p1'}
if PAGE == 1:
    P = Page('p16', 10, FIRST, {})
    P.header('Weapons, animation & feel (1 of 2): game feel, the weapon system, money and difficulty',
     'Files 041–054 of the older game code. **Game feel** (hit-stop, shake, flashes, active reload), the 15 ground **knock-out** animations, the **weapon system** (carry two weapons: six-shooters plus a shotgun, rifle or bow; split over two columns), the **bank and Gunsmith**, **Casual / Gunslinger** difficulty, flinches and window knock-outs, the six-shooter **reload** animation, the gloved **arms**, and **languages**. Most of it joins the game through purple steps. In Unity: game feel becomes a camera-shake and time-scale helper, the weapon system a WeaponManager, the languages Unity\'s Localization package.')
    columns(P, [[(41, None)], [(48, 'a')], [(48, 'b')], [(49, None), (50, None)], [(45, None), (46, None), (47, None), (51, None), (52, None)], [(53, None), (54, None)]])
    P.arrow('f48a', 'f41', 'left', 'right', 'shots and hits trigger game feel')
    P.arrow('f49', 'f48b', 'left', 'right', 'the Gunsmith sells the weapons')
    P.add(type='text', x=3240, y=0, wrap=560, size='small', text='**Game feel, in simple terms:** small reactions that make a shot feel strong. **Hit-stop** freezes the game for a few hundredths of a second when you hit; **shake** jolts the screen; the outlaw **flashes white**; the crosshair **kicks**. Each one is a switch and a slider on the debug Game feel page, read through **fV()**, so they can be tuned live and players always get the built-in values.')
    P.write(HERE + '/docs16', pages)

if PAGE == 2:
    P = Page('p17', 10, FIRST, {})
    P.header('Weapons, animation & feel (2 of 2): roles, knock-backs, sights, the opening, quality of life, light',
     'Files 057–078 of the older game code. Outlaw **roles** (the tough red outlaw), shotgun and rifle **knock-backs**, the rifle **scope** and **down the sights**, the **opening** film (67 names, over two columns), **Dead-eye pop-out**, the purple **Wildcard**, **quality of life** (key remapping, comfort settings, backups), **hold to scope**, the eye **squeeze**, the endings\' **bounty hunter**, the opening **posters**, the **animation principles** (anticipation, overshoot), **light and shadow** with a shader pass, and **heat haze**. In Unity: the opening becomes a Timeline, light and shadow become 2D lights and a post-processing shader.')
    columns(P, [[(57, None), (58, None)], [(59, None), (61, None), (66, None)], [(62, 'a')], [(62, 'b')],
                [(69, None)], [(68, None), (70, None), (71, None), (72, None), (74, None), (75, None)], [(76, None), (77, None), (78, None)]])
    P.arrow('f61', 'f59', 'top', 'bottom', 'both change how the rifle aims')
    P.add(type='text', x=3780, y=0, wrap=560, size='small', text='**The animation principles, in simple terms (076):** classic cartoon rules applied to the game. **Anticipation**: an outlaw raises his arm before he throws, so you can react. **Overshoot**: score text pops a little too big, then settles. **Easing**: things speed up and slow down instead of moving at one speed (the AE curves). **Secondary action**: townsfolk flinch at every shot.')
    P.write(HERE + '/docs17', pages)

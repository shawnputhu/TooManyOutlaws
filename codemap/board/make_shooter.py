# Builds the "Shooter kit" part page (p5): components, the rules that use them, the player binding,
# weapons and HUD widgets, with arrows for how they connect. Notes come from shooter_notes.json.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(HERE + '/../data.json'))
NOTES = json.load(open(HERE + '/shooter_notes.json'))
OUT = HERE + '/docs5'; os.makedirs(OUT, exist_ok=True)
BOARD = 'https://claude.ai/artifact/4BXNmUvkbQd6aRRVtay1Qw'
P, PART = 'p5', 1
els = {}; n = [274]                      # element ids continue after the Engine page's e274
def add(**e):
    """Adds one element on this page; returns its id."""
    n[0] += 1; i = 'e%d' % n[0]; e['page'] = P; els[i] = e; return i
def block(x, y, w, h, color, text):
    """A name block: coloured by type, small left-aligned words."""
    return add(type='shape', kind='rounded', x=x, y=y, w=w, h=h, color=color, size='small', textAlign='left', text=text)
items = D['items']
def find(name, kinds=('class',)):
    """The id of the Shooter kit item with this name and kind."""
    return next(i for i, it in enumerate(items) if it['n'] == name and it['k'] in kinds and D['files'][it['f']]['part'] == PART)
def kids(cid):
    """(properties, methods) of a class in source order, constructor first."""
    ks = [i for i, it in enumerate(items) if it['p'] == cid]
    return ([i for i in ks if items[i]['k'] == 'property'],
            sorted([i for i in ks if items[i]['k'] in ('method', 'constructor')], key=lambda i: (items[i]['k'] != 'constructor', items[i]['l'])))
def label(i):
    """Block words for a class member: name, kind, note."""
    it = items[i]; par = items[it['p']]['n']
    kind = 'constructor' if it['k'] == 'constructor' else ('getter' if it.get('g') == 'get' else ('static ' if it.get('s') else '') + ('private ' if it['n'].startswith('_') else '') + ('property' if it['k'] == 'property' else 'method'))
    return '**%s** · %s\n%s' % (it['n'], kind, NOTES.get(par + '.' + it['n'], ''))
SEC = {}
def section(name, x, y, wide=False, extra='', skip_ctor=False):
    """A class's section: blue header, then members (two columns if wide, else one). Returns its bottom y."""
    cid = find(name); it = items[cid]; f = D['files'][it['f']]['path'].replace('shooter/', '')
    props, meths = kids(cid)
    if skip_ctor: meths = [m for m in meths if items[m]['k'] != 'constructor']
    w = 700 if wide else 340; bw = 320 if wide else 292
    rows = max(len(props), len(meths)) if wide else len(props) + len(meths)
    h = 100 + rows * 64 + 16
    SEC[name] = add(type='container', x=x, y=y, w=w, h=h, text='%s · %s%s' % (name, f, extra))
    block(x + 24, y + 24, w - 48, 64, 'blue', '**%s** · class%s\n%s' % (name, (' (built on ' + it['x'] + ')') if it.get('x') else '', NOTES.get(name, '')))
    if wide:
        for k, i in enumerate(props): block(x + 24, y + 100 + k * 64, bw, 56, 'yellow', label(i))
        for k, i in enumerate(meths): block(x + 356, y + 100 + k * 64, bw, 56, 'green', label(i))
    else:
        for k, i in enumerate(meths + props): block(x + 24, y + 100 + k * 64, bw, 56, 'yellow' if items[i]['k'] == 'property' else 'green', label(i))
    return y + h
def free(key, title, x, y, rows):
    """A section of loose names (functions, constants): rows = [(colour, name, kind)]. Returns its bottom y."""
    h = 24 + len(rows) * 64 + 16
    SEC[key] = add(type='container', x=x, y=y, w=340, h=h, text=title)
    for k, (c, nm, kind) in enumerate(rows): block(x + 24, y + 24 + k * 64, 292, 56, c, '**%s** · %s\n%s' % (nm, kind, NOTES.get(nm, '').replace(kind + ': ', '')))
    return y + h
def arrow(a, b, fs, ts, lbl=None):
    """An arrow between two sections."""
    e = {'type': 'arrow', 'from': SEC[a], 'to': SEC[b], 'fromSide': fs, 'toSide': ts}
    if lbl: e['label'] = lbl
    return add(**e)

# ---- title, description, key ----
add(type='text', x=0, y=-330, text='Shooter kit: pieces for any shooting game', size='title')
add(type='text', x=0, y=-256, wrap=1700, text='14 files, built on the Engine core. **Components** hold the player\'s and targets\' data (left); small **rules** next to them change that data each frame; the **PlayerBinding** links the older code\'s fields (G.hp) to those components. On the right, every **weapon** is built on one Weapon template and every **HUD piece** on one HudWidget template, so the campaign, the Hotel and later modes share them. In Unity: components become MonoBehaviour fields or ECS data, rules become systems, Weapon and HudWidget become base classes. Back to the [@Overview](%s#page-p1).' % BOARD)
for k, (c, t) in enumerate([('blue', 'Class or object'), ('yellow', 'Property, variable or constant'), ('green', 'Method or function')]):
    add(type='shape', kind='rounded', x=k * 296, y=-130, w=280, h=40, color=c, size='small', text=t)

# ---- left: components grid inside one big section, rules beside the components they change ----
ROW = [0, 420, 840, 1260, 1680]           # row tops; 420 leaves room for the tallest section plus a gap
grid = add(type='container', x=-40, y=-60, w=1180, h=2140, text='Components: data boxes, no behaviour (shooter/components)')
section('PlayerTag', 0, ROW[0]); section('Health', 380, ROW[0]); section('Invulnerable', 760, ROW[0])
section('Wallet', 0, ROW[1]); section('Combo', 380, ROW[1]); section('Cover', 760, ROW[1])
section('Loadout', 0, ROW[2]); section('Bounty', 380, ROW[2]); section('DeadEye', 760, ROW[2])
section('PowerUpStacks', 760, ROW[3])
section('Hittable', 760, ROW[4])
section('InvulnerabilitySystem', 1340, ROW[0], extra='', skip_ctor=True)
free('inv', 'InvulnerabilitySystem.js: helpers', 1720, ROW[0], [('green', 'canBeHurt', 'function'), ('green', 'startInvulnerable', 'function')])
free('cover', 'systems/CoverSystem.js', 1340, ROW[1], [('green', 'stepCover', 'function')])
free('de', 'systems/DeadEyeSystem.js', 1340, ROW[2], [('green', 'stepDeadEye', 'function')])
free('pu', 'systems/PowerUps.js', 1340, ROW[3], [('green', 'applyPowerUp', 'function')])
free('hit', 'systems/HitTest.js', 1340, ROW[4], [('green', 'targetsAt', 'function')])
arrow('InvulnerabilitySystem', 'Invulnerable', 'left', 'right', 'counts down')
arrow('cover', 'Cover', 'left', 'right', 'slides')
arrow('de', 'DeadEye', 'left', 'right', 'drains')
arrow('pu', 'PowerUpStacks', 'left', 'right', 'adds to')
arrow('hit', 'Hittable', 'left', 'right', 'looks for')
# the binding, under the grid
yb = section('PlayerBinding', 0, 2240, wide=True)
free('bind', 'PlayerBinding.js: helpers', 760, 2240, [('yellow', 'PLAYER_FIELDS', 'constant'), ('green', 'bindField', 'function')])
SEC['grid'] = grid
arrow('PlayerBinding', 'grid', 'top', 'bottom', 'makes a player entity with these')

# ---- right top: weapons ----
X = 2300
free('defs', 'data/weapons.js', X, 0, [('blue', 'WEAPON_DEFS', 'object'), ('yellow', 'LONG_GUNS', 'constant')])
yw = section('Weapon', X + 540, 0, wide=True)
section('WeaponRegistry', X + 1440, 0)
arrow('Weapon', 'defs', 'left', 'right', 'reads its numbers from')
arrow('WeaponRegistry', 'Weapon', 'left', 'right', 'holds')
add(type='text', x=X, y=-90, wrap=1400, size='small', text='Each weapon below is **built on** Weapon (it inherits Weapon\'s methods and fills in its own fire, reload and drawing).')
yW = yw + 200
bottoms = []
for k, nm in enumerate(['ShotgunWeapon', 'RifleWeapon', 'BowWeapon', 'SixShootersWeapon']):
    bottoms.append(section(nm, X + k * 400, yW, extra=' (weapons/)'))
    arrow(nm, 'Weapon', 'top', 'bottom')

# ---- right bottom: HUD ----
yH = max(bottoms) + 200
section('HudLayout', X, yH)
yh = section('HudWidget', X + 540, yH, wide=True)
arrow('HudLayout', 'HudWidget', 'right', 'left', 'draws a list of')
add(type='text', x=X, y=yH - 100, wrap=1400, size='small', text='Each HUD piece below is **built on** HudWidget. The campaign\'s GAME_HUD and the Hotel\'s HOTEL_HUD are two HudLayouts made of these same pieces.')
for k, nm in enumerate(['HealthBar', 'DeadEyeBar', 'StageTimer', 'MoneyPanel', 'HintBanner']):
    section(nm, X + k * 380, yh + 200, extra=' (hud/widgets.js)')
    arrow(nm, 'HudWidget', 'top', 'bottom')

for i, e in els.items(): json.dump(e, open(OUT + '/' + i + '.json', 'w'))
pages = {'pages': {'p1': {'name': 'Overview', 'at': 1, 'parent': None}, 'p2': {'name': 'Follow one shot', 'at': 2, 'parent': None},
                   'p3': {'name': 'Code Explorer', 'at': 3, 'parent': None}, 'p4': {'name': 'Engine core', 'at': 4, 'parent': 'p1'},
                   'p5': {'name': 'Shooter kit', 'at': 5, 'parent': 'p1'}}}
json.dump(pages, open(OUT + '/pages.json', 'w'))
ids = sorted(els, key=lambda s: int(s[1:]))
print(len(els), ids[0], ids[-1])

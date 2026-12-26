# Builds the "Engine core" part page (p4): every class with its properties (yellow) and methods (green),
# and arrows for how the classes use each other. Reads the code map for the names, engine_notes.json for notes.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(HERE + '/../data.json'))
NOTES = json.load(open(HERE + '/engine_notes.json'))
OUT = HERE + '/docs4'; os.makedirs(OUT, exist_ok=True)
BOARD = 'https://claude.ai/artifact/4BXNmUvkbQd6aRRVtay1Qw'
P = 'p4'
els = {}; n = [83]                       # element ids continue after the board's e83
def add(**e):
    """Adds one element on this page; returns its id."""
    n[0] += 1; i = 'e%d' % n[0]; e['page'] = P; els[i] = e; return i
def block(x, y, w, h, color, text):
    """A name block: coloured by type, small left-aligned words."""
    return add(type='shape', kind='rounded', x=x, y=y, w=w, h=h, color=color, size='small', textAlign='left', text=text)

items = D['items']
def cls(name):
    """The id of the Engine core class with this name."""
    return next(i for i, it in enumerate(items) if it['n'] == name and it['k'] == 'class' and D['files'][it['f']]['part'] == 0)
def kids(cid):
    """(properties, methods) of a class, in source order; the constructor first among methods."""
    ks = [i for i, it in enumerate(items) if it['p'] == cid]
    props = [i for i in ks if items[i]['k'] == 'property']
    meths = sorted([i for i in ks if items[i]['k'] in ('method', 'constructor')], key=lambda i: (items[i]['k'] != 'constructor', items[i]['l']))
    return props, meths
def label(i):
    """The words on a child block: name, kind (private / getter when it applies) and its note."""
    it = items[i]; par = items[it['p']]['n']
    kind = 'constructor' if it['k'] == 'constructor' else ('getter' if it.get('g') == 'get' else ('private ' if it['n'].startswith('_') else '') + ('property' if it['k'] == 'property' else 'method'))
    return '**%s** · %s\n%s' % (it['n'], kind, NOTES.get(par + '.' + it['n'], ''))

SEC = {}  # class name -> its section id
def section(name, x, y, wide=True, extra=''):
    """A class's section: its blue header block, then properties (left) and methods (right), or one column if narrow."""
    cid = cls(name); it = items[cid]; f = D['files'][it['f']]['path'].replace('engine/', '')
    props, meths = kids(cid)
    w = 700 if wide else 340; bw = 320 if wide else 292
    rows = max(len(props), len(meths)) if wide else len(props) + len(meths)
    h = 100 + rows * 64 + 16
    title = '%s · class · %s%s' % (name, f, extra)
    SEC[name] = add(type='container', x=x, y=y, w=w, h=h, text=title)
    block(x + 24, y + 24, w - 48, 64, 'blue', '**%s** · class%s\n%s' % (name, (' (built on ' + it['x'] + ')') if it.get('x') else '', NOTES.get(name, '')))
    if wide:
        for k, i in enumerate(props): block(x + 24, y + 100 + k * 64, bw, 56, 'yellow', label(i))
        for k, i in enumerate(meths): block(x + 356, y + 100 + k * 64, bw, 56, 'green', label(i))
    else:
        for k, i in enumerate(meths + props): block(x + 24, y + 100 + k * 64, bw, 56, 'green' if items[i]['k'] != 'property' else 'yellow', label(i))
    return y + h

def arrow(a, b, fs, ts, lbl=None, **kw):
    """An arrow from class section a to b, sides fs -> ts, with an optional label."""
    e = {'type': 'arrow', 'from': SEC[a], 'to': SEC[b], 'fromSide': fs, 'toSide': ts}
    if lbl: e['label'] = lbl
    e.update(kw); return add(**e)

# ---- title, description, key, way back ----
add(type='text', x=0, y=-330, text='Engine core: the reusable engine', size='title')
add(type='text', x=0, y=-256, wrap=1500, text='8 files, 15 classes, no game rules: everything here could run a different game. Each section is one class: its **properties** (the data each object holds, yellow) and **methods** (what it can do, green). Arrows show how the classes use each other. The Bridge makes one World, one PipelineRegistry and one Time for the whole game (ENGINE). In Unity this part becomes the project\'s core: events, an ordered handler list, ECS-style systems and a screen manager. Back to the [@Overview](%s#page-p1).' % BOARD)
for k, (c, t) in enumerate([('blue', 'Class'), ('yellow', 'Property (data)'), ('green', 'Method or constructor')]):
    add(type='shape', kind='rounded', x=k * 216, y=-130, w=200, h=40, color=c, size='small', text=t)

# ---- the sections, in columns (gaps of 200 leave room for labelled arrows) ----
yA = section('Pipeline', 0, 0)
yA = section('PipelineRegistry', 0, yA + 200)
yA = section('ModeRegistry', 0, yA + 200, extra='')
section('ModeStarted', 0, yA + 200, wide=False, extra=' (event)')
yB = section('World', 900, 0)
yB = section('GameSystem', 900, yB + 200)
section('Transform', 900, yB + 200, extra=' (component)')
yC = section('EventBus', 1800, 0)
yC = section('InputActions', 1800, yC + 200)
section('ActionPressed', 1800, yC + 200, wide=False, extra=' (event)')
section('ActionReleased', 2160, yC + 200, wide=False, extra=' (event)')
yD = section('ScreenStack', 2700, 0)
yD = section('Screen', 2700, yD + 200)
section('ScreenChanged', 2700, yD + 200, wide=False, extra=' (event)')
section('Time', 3600, 0)

# ---- how they connect ----
arrow('PipelineRegistry', 'Pipeline', 'top', 'bottom', 'makes and holds')
arrow('ModeRegistry', 'ModeStarted', 'bottom', 'top', 'announces')
arrow('ModeRegistry', 'World', 'right', 'left', 'switches systems on and off in')
arrow('World', 'GameSystem', 'bottom', 'top', 'runs every frame')
arrow('GameSystem', 'Transform', 'bottom', 'top', 'acts on components like')
arrow('World', 'EventBus', 'right', 'left', 'has one (world.events)')
arrow('InputActions', 'EventBus', 'top', 'bottom', 'announces on')
arrow('InputActions', 'ActionPressed', 'bottom', 'top', 'sends')
arrow('InputActions', 'ActionReleased', 'bottom', 'top', 'sends')
arrow('ScreenStack', 'EventBus', 'left', 'right', 'announces on')
arrow('ScreenStack', 'Screen', 'bottom', 'top', 'holds a pile of')
arrow('ScreenStack', 'ScreenChanged', 'right', 'right', 'sends')
add(type='text', x=3600, y=760, wrap=700, size='small', text='**Time** stands alone: the game loop gives it the real seconds since the last frame, and it answers how many equal 1/60 s steps to run, slower in slow motion and nearly frozen during hit-stop.')

# ---- write the documents ----
for i, e in els.items(): json.dump(e, open(OUT + '/' + i + '.json', 'w'))
pages = {'pages': {'p1': {'name': 'Overview', 'at': 1, 'parent': None}, 'p2': {'name': 'Follow one shot', 'at': 2, 'parent': None},
                   'p3': {'name': 'Code Explorer', 'at': 3, 'parent': None}, 'p4': {'name': 'Engine core', 'at': 4, 'parent': 'p1'}}}
json.dump(pages, open(OUT + '/pages.json', 'w'))
print(len(els), 'elements', min(els, key=lambda s: int(s[1:])), max(els, key=lambda s: int(s[1:])))
print(json.dumps([{'op': 'set', 'path': 'elements/' + i, 'file_path': OUT + '/' + i + '.json'} for i in els]))

# Builds the "Bridge" part page (p7): how one pipeline call runs (an onion of steps), every pipeline's step count
# as a bar chart, and which files add the most steps.
import json
from boardlib import Page, PAGES, HERE, D, ITEMS
B = Page('p7', 3, 601, {})
B.header('Bridge: 81 game functions turned into pipelines',
 'src/engine-bridge.js makes the shared ENGINE and turns 81 of the older game functions into pipelines. Each pipeline keeps the original code in the middle (its core) and lets other files add steps around it, so 219 changes from 41 files sit in layers instead of edits to the old code. Left: one call, unpacked. Right: how many steps each pipeline carries; the long bars are the game functions that change most. In Unity this becomes C# events or ordered handler lists.')
# ---- left: the onion for fireGuns ----
B.add(type='text', x=0, y=-70, text='One call, unpacked: fireGuns', size='large')
B.block(0, -10, 700, 56, 'green', '**onLeft__core** · pipeline core (020)\nyou clicked with A held, so it calls fireGuns([left gun])')
layers = [('7676', '076', 'townsfolk flinch at the shot'), ('7363', '073', 'stops the shot if you are Bottled'),
          ('5155', '051', 'notes that the six-shooters fired'), ('4101', '041', 'recoil, shake, a shot saved while popping out')]
outer = None
for k, (order, f, what) in enumerate(layers):
    x, y = k * 40, 200 + k * 80
    c = B.add(type='container', x=x, y=y, w=700 - k * 80, h=620 - k * 160, text='Step %s · file %s: %s' % (order, f, what))
    if k == 0: outer = c
core = B.block(200, 480, 300, 64, 'green', '**fireGuns__core** · pipeline core (020)\nthe original firing code')
caller = [i for i, e in B.els.items() if e.get('text', '').startswith('**onLeft__core**')][0]
B.add(type='arrow', label='enters at the outermost step', **{'from': caller, 'to': outer, 'fromSide': 'bottom', 'toSide': 'top'})
B.add(type='text', x=0, y=850, wrap=700, size='small', text='The call goes in through each step from the outside (highest order number) to the core and back out. Each "around" step can act before, after, or instead of everything inside it: the Bottled step (073) stops the shot without the inner steps ever running. Adding a feature = adding one more ring.')
B.block(0, 960, 340, 64, 'blue', '**ENGINE** · object\nthe shared engine: one World, one PipelineRegistry, one Time')
B.block(360, 960, 340, 64, 'blue', '**PIPES** · object\nevery pipeline by name: PIPES.fireGuns, PIPES.update…')
# ---- right: steps per pipeline ----
counts = []
for i, it in enumerate(ITEMS):
    if it['k'] == 'pipeline': counts.append((it['n'], sum(1 for s in ITEMS if s['k'] == 'step' and s.get('to') == i)))
counts.sort(key=lambda c: (-c[1], c[0]))
B.add(type='text', x=900, y=-70, text='Steps added to each pipeline (bar length = number of steps)', size='large')
PER, UNIT = 27, 16
for k, (name, n) in enumerate(counts):
    col, row = divmod(k, PER)
    x0, y = 900 + col * 700, 0 + row * 32
    B.add(type='text', x=x0, y=y, wrap=190, textAlign='right', size='small', text=name)
    B.add(type='shape', kind='rect', x=x0 + 200, y=y + 2, w=n * UNIT, h=20, color='purple')
    B.add(type='text', x=x0 + 210 + n * UNIT, y=y, size='small', text=str(n))
# ---- bottom right: the files that add the most steps ----
by = {}
for s in ITEMS:
    if s['k'] == 'step':
        f = D['files'][s['f']]['path'].split('/')[-1]; by[f] = by.get(f, 0) + 1
top = sorted(by.items(), key=lambda x: -x[1])[:10]
B.add(type='text', x=900, y=960, text='Files that add the most steps', size='large')
rows = {'r1': {'at': 1, 'c1': 'File', 'c2': 'Steps'}}
for k, (f, n) in enumerate(top): rows['r%d' % (k + 2)] = {'at': k + 2, 'c1': f, 'c2': str(n)}
B.add(type='table', x=900, y=1020, cols={'c1': {'at': 1, 'w': 470}, 'c2': {'at': 2, 'w': 90}}, rows=rows, aligns={'c2': 'right'})
pages = dict(PAGES); pages['p6'] = {'name': 'Game content', 'at': 6, 'parent': 'p1'}; pages['p7'] = {'name': 'Bridge', 'at': 7, 'parent': 'p1'}
B.write(HERE + '/docs7', pages)

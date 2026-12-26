# Builds the "Game content" part page (p6): outlaw types, their components, entities, brains, the Spawner and bosses.
import json
from boardlib import Page, PAGES, HERE
G = Page('p6', 2, 482, json.load(open(HERE + '/game_notes.json')))
G.header('Game content: Too Many Outlaws as clean objects',
 '6 files, built on the Engine core and Shooter kit. One **table** says what every outlaw type is; **components** hold each outlaw\'s data; **OutlawEntities** links the older outlaw objects to those components; **OutlawBrain** runs each outlaw as a state machine; the **Spawner** decides who appears where; **BossBrain** and **BossRegistry** run and list the bosses. In Unity: the table becomes a ScriptableObject, components and systems stay components and systems, the brains become state machines (or Animator-style states).')
# Row 1: the outlaw table, then the components
top = G.add(type='container', x=0, y=40, w=1060, h=470, text='OUTLAW_TYPES · data/outlaws.js')
G.sec['types'] = top
G.block(24, 64, 1012, 64, 'blue', '**OUTLAW_TYPES** · object\n' + G.notes['OUTLAW_TYPES'])
rows = [('Type', 'Name', 'Hits', 'Points', 'Wait to shoot ×', 'Where', 'Jobs'),
        ('green', 'Greenhorn', '1', '$100', '1.15', 'window, roof, ground', '—'),
        ('blue', 'Bluecoat', '2', '$200', '1', 'ground', 'walks to cover, takes hostages'),
        ('red', 'Redeye', '3', '$300', '0.85', 'ground', 'patrols, close attack'),
        ('orange', 'Bottle Slinger', '2', '$150', '1.1', 'window, roof', 'throws bottles'),
        ('yellow', 'Jumper', '1', '$250', '1', 'ground', 'jumps'),
        ('purple', 'Wildcard', '2', '$250', '1', 'ground, window', 'a random other type\'s job')]
widths = [90, 140, 64, 80, 104, 200, 300]
cols = {'c%d' % (k + 1): {'at': k + 1, 'w': w} for k, w in enumerate(widths)}
trows = {'r%d' % (r + 1): dict({'at': r + 1}, **{'c%d' % (k + 1): v for k, v in enumerate(row)}) for r, row in enumerate(rows)}
G.add(type='table', x=24, y=144, cols=cols, rows=trows, aligns={'c3': 'right', 'c4': 'right', 'c5': 'right'})
G.block(24, 400, 500, 56, 'green', '**statTable** · function\n' + G.notes['statTable'])
G.section('OutlawType', 1260, 40, extra=' (component)')
G.section('Reactions', 1640, 40, extra=' (component)')
G.section('BossTag', 2020, 40, extra=' (component)')
G.section('BossPhase', 2020, 324, extra=' (component)')
G.free('roles', 'Role labels · components/OutlawComponents.js', 2400, 40, [('blue', 'JumperRole', 'class'), ('blue', 'BottleThrowerRole', 'class'), ('blue', 'PatrolRole', 'class')])
# Row 2: entities
yE = G.section('OutlawEntities', 0, 640, wide=True, extra='')
G.free('fields', 'OutlawEntities.js: the field links', 0, yE + 60, [('yellow', 'OUTLAW_FIELDS', 'constant'), ('blue', 'OPTIONAL', 'object (a Set)'), ('yellow', 'BOSS_FIELDS', 'constant')], w=700)
G.section('ReactionTimerSystem', 1640, 640, extra='')
G.arrow('OutlawEntities', 'types', 'top', 'bottom', 'reads health and bounty from')
G.arrow('OutlawEntities', 'OutlawType', 'right', 'bottom', 'makes an entity with')
G.arrow('ReactionTimerSystem', 'Reactions', 'top', 'bottom', 'counts down')
# Row 3: behaviour
Y3 = 1500
G.section('OutlawBrain', 0, Y3, wide=True)
G.section('OUTLAW_STATES', 900, Y3, kinds=('object',), kind_word='object')
G.free('beh', 'OutlawBehaviours.js: helpers', 1440, Y3, [('green', 'retire', 'function'), ('green', 'patrol', 'function'), ('green', 'walkFrames', 'function'), ('yellow', 'OUTLAW_OVERRIDES', 'constant'), ('green', 'standardOutlawBrain', 'function')])
G.arrow('OutlawBrain', 'OUTLAW_STATES', 'right', 'left', 'runs one state a frame')
# Row 4: spawning
Y4 = 2400
G.section('Spawner', 0, Y4, wide=True)
G.free('spawn', 'Spawner.js: rules and helpers', 900, Y4, [('yellow', 'SPAWN_RULES', 'constant'), ('green', 'grounds', 'function'), ('green', 'add', 'function'), ('green', 'rollTier', 'function'), ('green', 'standardSpawner', 'function')])
G.arrow('Spawner', 'spawn', 'right', 'left', 'tries these rules')
# Row 5: bosses
Y5 = 3040
G.section('BossBrain', 0, Y5)
G.section('BossPhaseChanged', 540, Y5, extra=' (event)')
G.section('BossRegistry', 1080, Y5)
G.arrow('BossBrain', 'BossPhaseChanged', 'right', 'left', 'announces')
G.add(type='text', x=1500, y=Y5 + 20, wrap=600, size='small', text='**BossRegistry** lists every boss (the nine stage bosses, Chico in the range, Hampton in the Hotel) and how to make each one; the game asks it for a stage\'s boss. **BossBrain** turns each boss\'s fight description into his per-frame function.')
pages = dict(PAGES); pages['p6'] = {'name': 'Game content', 'at': 6, 'parent': 'p1'}
G.write(HERE + '/docs6', pages)

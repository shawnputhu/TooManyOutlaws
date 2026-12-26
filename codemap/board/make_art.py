# Builds the "Art & drawing" part page (p10): the 4 files that make the game's pictures and voices from code
# (pixel sprites, the train window view, the main draw and HUD, the made-up voices), every top-level name in each.
from boardlib import Page, PAGES, HERE, D, ITEMS
import make_platform as MP   # reuses its helpers: first() (first sentence of a note), COL (colours), KIND (kind words)
FIX = {  # notes whose comment is shared with neighbours or starts with something else: written by hand
 'VOW': 'The vowel sounds the voice synthesizer can make (no recorded voices).',
 'grunt': "An outlaw's grunt when hit.", 'deathCry': "An outlaw's cry when knocked out.",
 'bossGrunt': "A boss's grunt when hit.", 'bossScream': "A boss's long scream when beaten.",
 'LRPT': 'Helper: a list of n items made by f(k) (used to build laughs).',
 'thankYou': 'A townsperson says thank you.', 'civSay': 'A townsperson says a line.',
 'neigh': 'A horse neigh.', 'whinny': 'A softer horse whinny.',
 'mooHappy': 'A happy (rising) moo.', 'mooSad': 'A sad (falling) moo.',
 'mkS': 'Makes a blank tiny canvas to draw one sprite on, pixel by pixel.',
 'crate': 'A small pixel crate (used inside bigger pictures).', 'heart': 'A small pixel heart.', 'star': 'A small pixel star.',
 'planks': 'Wooden planks with lines (building material).', 'win': 'A window (building material).',
 'bricks': 'Bricks (building material).', 'stone': 'Stone blocks (building material).',
 'BOSSDEF': 'The boss table: name, bounty, crimes and look for each of the nine bosses.',
 'BLD': 'The buildings: each one\'s size and how to draw it.',
 'SP': 'Every finished sprite, by kind (outlaws, townsfolk, bosses, buildings, props).',
 'mkBackdrop': 'Draws the mountain-range backdrop behind every stage.',
 'BACKDROP2': 'The 960 × 300 backdrop, made the first time and then reused.',
 'tvRidge': 'A looping line of hill heights, the same on every visit.',
 'tvInit': 'Starts the train window view (tunnel timing and track rhythm).',
 'BTNS': 'The clickable buttons drawn this frame (rebuilt every frame).',
 'MENUBG': 'The menu background picture (made once).', 'HOVER': 'Is the mouse over a button?',
 'UIHOLES': 'Bullet holes left where you clicked a menu button (they fade out).', 'UIKEY': 'Which screen those bullet holes belong to.',
 'render__core': 'THE MAIN DRAW, every frame: the current screen, then bubbles, settings and the crosshair on top.',
 'renderPlay__core': 'Draws a stage while playing, back to front (lower on screen = nearer).',
 'tallHat': 'Draws a tall stovepipe hat.',
 'BAND_A': 'Pixel spots of the first ammo belt (one diagonal).', 'BAND_B': 'Pixel spots of the second belt (the other diagonal).',
 'drawBandoliers': 'Ammo belts across the chest: one per extra hit the outlaw can take.',
 'chaseSky__core': 'The chase stage\'s sky, clouds and scrolling mountains.',
 'drawWarnFlash': 'Big flashing warnings: RELOAD and DUCK FOR COVER.',
 'drawHurtVignette': 'The red screen edges after a hit (every mode).',
 'healthBar': 'The old heart health bar (no longer shown).',
 'STF': 'A tiny pixel font (letters drawn from # and . rows) for the stamp.',
 'drawLaughBoss': 'The boss who beat you, laughing on the fail screen.',
}
notes = {it['n']: FIX.get(it['n'], MP.first(it.get('c') or it.get('cg'))) for it in ITEMS if D['files'][it['f']]['part'] == 5 and it['p'] == -1}
P = Page('p10', 5, 1152, notes)   # page p10, part 5 (Art & drawing), element ids start at e1152
P.header('Art & drawing: pictures and voices made from code',
 '4 files of the older game code. There are no picture or voice recordings for the characters: **007** draws every outlaw, townsperson, boss, building and prop pixel by pixel at start-up and keeps them in **SP**; **024** is the main draw each frame (stage, outlaws, HUD, posters, results and fail screens); **006** makes every voice from vowel sounds (babble); **008** draws the scenery rolling past the train windows. In Unity: the sprites become imported sprite sheets, render becomes the scene and its cameras (draw order = sorting layers), the HUD becomes a Canvas, and the voices stay generated audio or become recorded clips.')
def file_section(num, x, y):
    """One file's section: each top-level name as a coloured block. Returns the bottom y."""
    fi = next(i for i, f in enumerate(D['files']) if f['path'].startswith('src/legacy/%03d' % num))
    rows = [(MP.COL[it['k']], it['n'], MP.KIND.get(it['k'], it['k'])) for it in ITEMS if it['f'] == fi and it['p'] == -1]
    title = D['files'][fi]['path'].split('/')[-1].replace('.js', '')
    title = title if len(title) < 34 else title[:32] + '…'
    return P.free('f%d' % num, title, x, y, rows)
b7 = file_section(7, 0, 0)
file_section(24, 540, 0)
file_section(6, 1080, 0)
file_section(8, 0, b7 + 240)
P.arrow('f7', 'f24', 'right', 'left', 'SP: every sprite')
P.arrow('f8', 'f24', 'right', 'left', 'drawTrainView')
P.arrow('f6', 'f24', 'left', 'right', 'drawBubs (speech bubbles)')
P.add(type='text', x=1620, y=0, wrap=520, size='small', text='**Draw order matters.** Whatever is drawn last sits on top. renderPlay__core draws a stage back to front: the backdrop and buildings, outlaws in windows (the frames cover them), then props, outlaws, townsfolk and cows sorted by their feet (further up the screen = further away = drawn first), then pickups and thrown things. render__core then adds speech bubbles, settings and the crosshair above everything.')
pages = dict(PAGES)
for pid, nm, at in [('p6', 'Game content', 6), ('p7', 'Bridge', 7), ('p8', 'Platform & core', 8), ('p9', 'Stages & bosses', 9), ('p10', 'Art & drawing', 10)]:
    pages[pid] = {'name': nm, 'at': at, 'parent': 'p1'}
P.write(HERE + '/docs10', pages)

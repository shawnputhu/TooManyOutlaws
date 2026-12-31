"""The purple challenger (Dec 31): the generic outlaw who calls Baxter out in "A Dozen Until You Drop".

He's drawn on Baxter's rig (sprites/baxter/baxter.py: the same body, four views, walk, revolver template and large-
sprite detail pass) with his own look swapped in:
  * colours: a purple shirt, black flat-crowned hat, dark trousers, black boots;
  * his own face: a scowl (brows slanting down), sideburns, stubble, a thick moustache, a mad frown;
  * no guitar and no mirror pouch;
  * a SILVER STAR belt buckle: the family tell he shares with his secret brother, René Rondo.

Run:  python3 outlaw.py   (writes challenger_<view>_<pose>.png and challenger_big_… next to this file)
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'baxter'))
import baxter as B                       # the shared rig: Pix, body parts, poses, detail pass

OUT = os.path.dirname(os.path.abspath(__file__))
C = B.C
# ---- his colours (everything not listed stays Baxter's: skin tones, gun metal, etc.) ----
C.update(hat='#2b2622', hatD='#1a1714', hatL='#4a423b', band='#8a5a2b',
         shirt='#7a4ab0', shirtD='#56338a', shirtL='#a27ad0', pipe='#56338a', button='#d8c39a',
         kerch='#2b2622', kerchD='#1a1714', pants='#4a3b30', pantsD='#33281f', boot='#2b1d14', bootD='#1a120c',
         belt='#5a3a1c', beltD='#3e2812', buckle='#cfd6dc', hair='#2b1d14', brow='#2b1d14')
STUBBLE = '#b88468'


def hat(p, view, up=0):
    """A flat-crowned black hat with a short, stiff brim (Baxter's is tall and curled)."""
    y = -up
    if view == 'side':
        p.rect(12, 1 + y, 7, 4, C['hat']); p.rect(13, 1 + y, 2, 1, C['hatL']); p.rect(12, 4 + y, 7, 1, C['band'])
        p.rect(9, 5 + y, 13, 2, C['hat']); p.rect(9, 6 + y, 13, 1, C['hatD'])
    else:
        dx = 1 if view == 'q' else 0
        p.rect(12 + dx, 1 + y, 8, 4, C['hat']); p.rect(13 + dx, 1 + y, 2, 1, C['hatL']); p.rect(12 + dx, 4 + y, 8, 1, C['band'])
        p.rect(9 + dx, 5 + y, 14, 2, C['hat']); p.rect(9 + dx, 6 + y, 14, 1, C['hatD'])


def face(p, view, expr='grin'):
    """His face: scowling brows, stubble along the jaw, a thick moustache, a flat mouth. expr 'aim' narrows one eye."""
    if view == 'back':
        B.face_orig(p, view, expr)
        return
    if view == 'side':
        for y in range(7, 18):
            p.rect(13, y, 6, 1, C['skin'])
        p.rect(12, 8, 2, 4, C['hair']); p.put(14, 11, C['skinD'])
        p.rect(19, 11, 1, 3, C['skin']); p.put(19, 13, C['skinD'])            # a shorter nose than Baxter's
        p.put(16, 9, C['brow']); p.put(17, 10, C['brow']); p.put(18, 10, C['brow'])   # brow slanting down to the nose
        p.rect(17, 11, 1, 1, C['eye'])
        p.rect(16, 14, 4, 1, C['hair'])                                        # moustache
        p.rect(17, 15, 2, 1, C['mouth'])
        for x, y in ((14, 15), (15, 16), (16, 17), (17, 17), (18, 16)):
            p.put(x, y, STUBBLE)
        return
    q = view == 'q'
    x0 = 12 + (1 if q else 0)
    for y in range(7, 18):
        w = 8 if 8 <= y <= 15 else 6
        xs = x0 + (8 - w) // 2
        p.rect(xs, y, w, 1, C['skin'])
        p.put(xs if q else xs + w - 1, y, C['skinD'])
    p.put(x0 - 1, 11, C['skinD']);
    if not q: p.put(x0 + 8, 11, C['skinD'])
    ex1, ex2 = (x0 + 3, x0 + 6) if q else (x0 + 2, x0 + 5)
    # scowling brows: each slopes down towards the nose
    p.put(ex1 - 1, 9, C['brow']); p.put(ex1, 9, C['brow']); p.put(ex1 + 1, 10, C['brow'])
    p.put(ex2 - 1, 10, C['brow']); p.put(ex2, 9, C['brow']); p.put(ex2 + 1, 9, C['brow'])
    if expr == 'aim':
        p.rect(ex1, 11, 2, 1, C['eye']); p.rect(ex2, 11, 1, 1, C['eye'])
    else:
        p.rect(ex1, 11, 1, 1, C['eye']); p.rect(ex2, 11, 1, 1, C['eye'])
    p.rect(x0 + (4 if q else 3), 12, 2, 2, C['skinD'])                         # nose
    m0 = x0 + (2 if q else 1)
    p.rect(m0, 14, 6, 1, C['hair'])                                             # the thick moustache
    # a mad mouth: a short frown, its corners turned down a pixel (Dec 31, your note)
    p.rect(m0 + 2, 15, 2, 1, C['mouth']); p.put(m0 + 1, 16, C['mouth']); p.put(m0 + 4, 16, C['mouth'])
    # sideburns: dark hair down both sides of his face from under the hat to the jaw (the far one is hidden in ¾)
    for y in range(8, 14):
        p.put(x0, y, C['hair'])
        if not q: p.put(x0 + 7, y, C['hair'])
        else: p.put(x0 + 7, y, C['hair']) if y < 11 else None
    for x in range(x0 + 1, x0 + 7):                                             # stubble along the jaw
        if x in (m0 + 1, m0 + 4): continue                                      # (not over the frown's corners)
        if x % 2 == 0: p.put(x, 16, STUBBLE)
        else: p.put(x, 17, STUBBLE)


def buckle(p, view, frame):
    """The silver star buckle (his and René's family tell): a 3×3 star in place of a plain buckle."""
    if view == 'back':
        return
    cx = {'front': 15, 'q': 16, 'side': 17}[view]
    for dx, dy in ((0, -1), (-1, 0), (0, 0), (1, 0), (0, 1)):
        p.put(cx + dx, 30 + dy, C['buckle'])
    p.put(cx, 30, '#ffffff')


# swap his look into the shared rig
B.face_orig = B.face
B.face, B.hat, B.pouch = face, hat, buckle
B.guitar_on_back = lambda *a, **k: None
B.guitar_left = lambda *a, **k: None

FRAMES = [('front', 'stand', 1), ('front', 'grip', 1), ('q', 'stand', 1), ('side', 'stand', 1), ('back', 'stand', 1),
          ('qL', 'stand', 1), ('sideL', 'stand', 1), ('sideL', 'walk', 4), ('sideL', 'draw', 2), ('sideL', 'fire', 2), ('side', 'walk', 4), ('side', 'draw', 2), ('side', 'fire', 2)]

# other shirt colours for generic outlaws in scenes (the opening duel's red and blue men); same face and hat
VARIANTS = {'challenger': ('#7a4ab0', '#56338a', '#a27ad0'), 'red': ('#c0392b', '#8e2a20', '#e0645a'),
            'blue': ('#2f5fa8', '#21447a', '#5a86c8')}

# ---- René Rondo (Dec 31): the tutorial's recurring outlaw, on the same rig as his brother the challenger ----
# rene0 … rene4 = lessons 1–5. He starts in an orange shirt with a brown hat, brown gloves and boots; each return adds a
# bandage; at the last one he's a mummy: black clothes, a black hat with a white band, wrapped head to toe with only his
# eyes showing in a slit of shadow. The bandages are added by RECOLOURING pixels (not by fixed coordinates), so they stay
# on his arms in every pose (standing, hand on the grip, drawing).
RENE_BASE = dict(shirt='#e8862a', shirtD='#b8641a', shirtL='#f2a44a', pipe='#b8641a', hat='#6e4420', hatD='#4a2c14',
                 hatL='#8a5a2b', band='#2b1d14', pants='#4a3b30', pantsD='#33281f', boot='#5a3a1c', bootD='#3e2812')
RENE_MUMMY = dict(shirt='#4a4a52', shirtD='#38383e', shirtL='#5e5e66', pipe='#38383e', hat='#1a1714', hatD='#0e0c0b',
                  hatL='#2b2622', band='#efe8d8', pants='#2a2a2e', pantsD='#1e1e22', boot='#1a120c', bootD='#0e0a06')
BW, BWS, BWD = (232, 226, 208, 255), (196, 188, 166, 255), (150, 142, 122, 255)   # bandage: light, shade, deep shade
RENE_FRAMES = [('front', 'stand', 1), ('front', 'grip', 1), ('front', 'fire2', 2), ('q', 'stand', 1)]


def wrap(x, y, kind):
    """The colour of one bandage pixel. kind 'straight' = wraps going round (horizontal bands two pixels thick, a shaded
    edge under each); 'diag' = wraps wound on a slant (bands running down to the right). Each band has a light top and a
    shaded bottom pixel, which is what makes it read as cloth wound round something rather than white paint."""
    if kind == 'straight':
        k = y % 3
    else:
        k = (x + y) % 3
    return BW if k == 0 else BWS if k == 1 else BWD


def rene_dress(im, n):
    """René's bandages for return n (0–4) on a 32×40 frame (rev. 4: proper straight and slanted wraps). Works by
    COLOUR, not fixed spots, so the wraps stay on his arms in every pose: skin below the neck = hands, shirt colour
    outside his chest = arms, trouser colour = legs. In his final look (n = 4) his face is wrapped except a slit for his
    eyes, and he wears a dark grey duster with the bandages showing underneath (at the open front, hands and shins)."""
    px = im.load()
    rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    skin = {rgb(C['skin']), rgb(C['skinD']), rgb(STUBBLE)}
    shirt = {rgb(C['shirt']), rgb(C['shirtD']), rgb(C['shirtL'])}
    pants = {rgb(C['pants']), rgb(C['pantsD'])}
    hair = {rgb(C['hair'])}
    for y in range(40):
        for x in range(32):
            c = px[x, y]
            if c[3] == 0: continue
            k = c[:3]
            if n < 4:
                if k in skin and y >= 19: px[x, y] = (110, 68, 32, 255)                     # brown gloves
                if n >= 1 and y in (7, 8) and 12 <= x <= 19 and (k in skin or k in hair):   # 1: a band round his head
                    px[x, y] = BW if y == 7 else BWS
                if n >= 2 and k in shirt and x < 11 and y >= 20: px[x, y] = wrap(x, y, 'diag')     # 2: his left arm, wound on a slant
                if n >= 3:
                    if k in shirt and x > 20 and y >= 20: px[x, y] = wrap(x, y, 'diag')     # 3: the other arm too…
                    if k in pants and 31 <= y <= 35: px[x, y] = wrap(x, y, 'straight')      # …both shins, wound straight…
                    if k in skin and 12 <= y <= 15 and 16 <= x <= 19:                       # …and a cross-taped cheek patch
                        px[x, y] = BWS if (x - 16) == (y - 12) or (x - 16) == 15 - y else BW
            else:
                hatc = {rgb(C['hat']), rgb(C['hatD']), rgb(C['hatL']), rgb(C['band'])}
                if 7 <= y <= 17 and 11 <= x <= 20 and k not in hatc:                        # the whole face, brows, moustache
                    k = rgb(C['skin'])                                                      # and mouth included, gets wrapped
                if k in skin and y <= 18:                                                   # the face: wrapped all over…
                    px[x, y] = wrap(x, y, 'straight') if y not in (9, 14) else wrap(x, y, 'diag')
                    if 10 <= y <= 11 and 13 <= x <= 18: px[x, y] = (34, 28, 24, 255)       # …except a slit of shadow for his eyes
                elif k in skin: px[x, y] = wrap(x, y, 'straight')                           # wrapped hands
                elif k in hair: px[x, y] = BWS                                              # (no sideburns showing)
                elif k in shirt and 15 <= x <= 16 and 19 <= y <= 28: px[x, y] = wrap(x, y, 'diag')   # the duster hangs open: bandages under it
                elif k in pants and 13 <= x <= 18: px[x, y] = wrap(x, y, 'straight')       # wrapped shins between the coat tails
                elif k in pants: px[x, y] = (74, 74, 82, 255)                               # the duster's tails, down past his knees
    if 1 <= n < 4:                                                                          # the head band's knot, sticking out
        px[20, 7] = BW; px[21, 8] = BWS
    if n == 4:
        for x in (14, 17):                                                                  # his eyes, glinting in the slit
            if px[x, 10][3]: px[x, 10] = (216, 200, 144, 255)
    return im


def rene_frames(out):
    n_out = 0
    for n in range(5):
        C.update(RENE_MUMMY if n == 4 else RENE_BASE); C['buckle'] = '#cfd6dc'   # the silver star: the family tell
        for view, pose, k in RENE_FRAMES:
            for fr in range(k):
                name = f'{view}_{pose}{fr + 1}' if k > 1 else f'{view}_{pose}'
                small = rene_dress(B.draw(view, pose, fr), n)
                small.save(os.path.join(out, f'rene{n}_{name}.png'))
                B.detail(small, 'aim' if pose in ('fire2', 'grip') else 'grin').save(os.path.join(out, f'rene{n}_big_{name}.png'))
                n_out += 1
    return n_out


if __name__ == '__main__':
    for f in os.listdir(OUT):
        if f.endswith('.png'):
            os.remove(os.path.join(OUT, f))
    n = 0
    for who, (sh, shD, shL) in VARIANTS.items():
        C.update(shirt=sh, shirtD=shD, shirtL=shL, pipe=shD)
        if who != 'challenger':
            C['buckle'] = '#e0b33a'                    # only the challenger wears the silver star (the family tell)
        for view, pose, k in FRAMES:
            for fr in range(k):
                name = f'{view}_{pose}{fr + 1}' if k > 1 else f'{view}_{pose}'
                B.draw(view, pose, fr).save(os.path.join(OUT, f'{who}_{name}.png'))
                B.draw(view, pose, fr, 64).save(os.path.join(OUT, f'{who}_big_{name}.png'))
                n += 1
        # a narrowed-eyes front (the challenger's "their eyes" close-up)
        B.draw('front', 'stand', 0, 64, expr='aim').save(os.path.join(OUT, f'{who}_big_front_squint.png'))
    n += rene_frames(OUT)
    print(n, 'frames')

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
from PIL import Image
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
    if expr == 'angrysmile':
        # (Jan 1) an ANGRY SMILE, for when he wins: the scowling brows stay, but a toothy grin spreads under the
        # moustache, its corners pushed up: teeth along row 15, the dark of his open mouth under them
        p.put(m0, 15, C['mouth']); p.rect(m0 + 1, 15, 4, 1, C['teeth']); p.put(m0 + 5, 15, C['mouth'])
        p.rect(m0 + 1, 16, 4, 1, C['mouth'])
    else:
        # a mad mouth: a short frown, its corners turned down a pixel (Dec 31, your note)
        p.rect(m0 + 2, 15, 2, 1, C['mouth']); p.put(m0 + 1, 16, C['mouth']); p.put(m0 + 4, 16, C['mouth'])
    # sideburns: dark hair down both sides of his face from under the hat to the jaw (the far one is hidden in ¾)
    for y in range(8, 14):
        p.put(x0, y, C['hair'])
        if not q: p.put(x0 + 7, y, C['hair'])
        else: p.put(x0 + 7, y, C['hair']) if y < 11 else None
    for x in range(x0 + 1, x0 + 7):                                             # stubble along the jaw
        if x in (m0 + 1, m0 + 4) or (expr == 'angrysmile' and m0 + 1 <= x <= m0 + 4): continue   # (not over the mouth)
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
# rene0 … rene4 = lessons 1–5. His clothes are his ring's speed colour (see RENE_SPEED). He starts in a shirt with a brown hat, brown gloves and boots; each return adds a
# bandage; at the last one he's a mummy: black clothes, a black hat with a white band, wrapped head to toe with only his
# eyes showing in a slit of shadow. The bandages are added by RECOLOURING pixels (not by fixed coordinates), so they stay
# on his arms in every pose (standing, hand on the grip, drawing).
RENE_BASE = dict(shirt='#e8862a', shirtD='#b8641a', shirtL='#f2a44a', pipe='#b8641a', hat='#6e4420', hatD='#4a2c14',
                 hatL='#8a5a2b', band='#2b1d14', pants='#4a3b30', pantsD='#33281f', boot='#5a3a1c', bootD='#3e2812')
RENE_MUMMY = dict(shirt='#4a4a52', shirtD='#38383e', shirtL='#5e5e66', pipe='#38383e', hat='#1a1714', hatD='#0e0c0b',
                  hatL='#2b2622', band='#efe8d8', pants='#2a2a2e', pantsD='#1e1e22', boot='#1a120c', bootD='#0e0a06')
BW, BWS, BWD = (232, 226, 208, 255), (196, 188, 166, 255), (150, 142, 122, 255)   # bandage: light, shade, deep shade
# (Jan 2, Shawn's note) René's clothes show how hard he is: his shirt (and the duster in his last look) is the colour of
# his ring, which is his speed in High Noon, the same way the other duel men's shirts match theirs.
#   RENE_SPEED   his speed colour in lessons 1–5 (keep it in step with BX_LESSONS in src/game/220_baxter_tutorial.js)
#   SPEED_CLOTH  each colour as cloth: (main, shade, light)
#   SPEED_COAT   the same colours darkened and greyed for the duster, so the bandages still stand out against it
RENE_SPEED = ['green', 'blue', 'yellow', 'orange', 'purple']   # harder every time he comes back
SPEED_CLOTH = dict(green=('#5a9a40', '#40762c', '#7ab85a'), blue=('#3f72c0', '#2c5494', '#6a98dc'),
                   yellow=('#e6b636', '#b98a1e', '#f8da78'), orange=('#e8862a', '#b8641a', '#f2a44a'),
                   red=('#c0392b', '#8e2a20', '#e0645a'), purple=('#7a4ab0', '#56338a', '#a27ad0'))
SPEED_COAT = dict(green=('#466b38', '#335028', '#5c8549'), blue=('#3a5480', '#2a3e62', '#50709e'),
                  yellow=('#9a7a28', '#73591a', '#b9973c'), orange=('#9a5a24', '#734018', '#b87436'),
                  red=('#84312a', '#62221c', '#a04840'), purple=('#563a78', '#3e2858', '#704f96'))
GOLD = (242, 194, 48, 255)      # René's eyes (Jan 1): one solid gold, no glint, so they read clearly at every size
SLIT = (34, 28, 24, 255)        # the shadow of the eye slit in his final wrappings
GLOVE = (110, 68, 32, 255)      # his brown gloves
# colours the large-sprite pass must never blend (blending the bandage stripes into each other is what blurred him)
RENE_CRISP = (BW, BWS, BWD, GOLD, SLIT, GLOVE)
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


# where his eyes are on each view (x, y): his eye colour is the same dark brown as his hair, brows and moustache, so
# the gold goes only on these exact pixels
RENE_EYES = {'front': [(14, 11), (15, 11), (17, 11)], 'q': [(16, 11), (17, 11), (19, 11)], 'side': [(17, 11)]}


def rene_dress(im, n, expr=None, closed=False, view='front'):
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
    eye = rgb(C['eye'])
    for y in range(40):
        for x in range(32):
            c = px[x, y]
            if c[3] == 0: continue
            k = c[:3]
            if n < 4:
                if k == eye and (x, y) in RENE_EYES.get(view, []):                          # his eyes: solid gold (or shut)
                    px[x, y] = rgb(C['skinD']) + (255,) if closed else GOLD
                    continue
                if k in skin and y >= 19: px[x, y] = GLOVE                                  # brown gloves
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
                elif k in pants: px[x, y] = rgb(C['shirt']) + (255,)                         # the duster's tails, down past his knees
    if 1 <= n < 4:                                                                          # the head band's knot, sticking out
        px[20, 7] = BW; px[21, 8] = BWS
    if n == 4 and not closed:
        for x in (14, 17):                                                                  # his eyes: solid gold in the slit
            if px[x, 10][3]: px[x, 10] = GOLD
        if expr == 'angrysmile':                                                            # the grin splits his wrappings:
            for x in range(14, 18): px[x, 15] = (255, 250, 240, 255)                        # a row of teeth…
            px[13, 15] = px[18, 15] = SLIT                                                  # …its corners pushed up…
            for x in range(14, 18): px[x, 16] = SLIT                                        # …and the dark of his mouth
    return im


# (Jan 2, Shawn's note: "have him fall from where he stands") René's fall, frame by frame. Before, he tipped a little and
# then was suddenly lying down, centred on his spot. Now his BOOTS stay where he stood and he topples over them like a
# felled tree, ending with his feet on his spot and his head away to the right (the game flips it for the other way).
# Each row: (how far over he is in degrees, how high off the ground in pixels, the hat's (x, y) from his feet, hat tilt).
#   fall1       the hit: barely leaning, his hat popping off (anticipation)
#   fall2–4     over he goes, further each frame (slow in, fast out); the hat sails ahead on its own arc
#   fall5       flat on the dirt
#   fall6       a small bounce (overlapping action: the hat lands a moment after him)
#   fallen      at rest, the hat upright on the ground just past his head
RENE_FALL = [('fall1', 8, 0, (4, -41), 0), ('fall2', 26, 0, (19, -45), 90), ('fall3', 50, 0, (32, -38), 180),
             ('fall4', 74, 0, (40, -24), 270), ('fall5', 90, 0, (43, -11), 0), ('fall6', 86, 3, (43, -5), 0),
             ('fallen', 90, 0, (43, 0), 0)]
FALL_W, FALL_H, FALL_X = 76, 56, 16      # each frame's size, and the column his feet stand on (the bottom row = the ground)


def turn(im, deg, px, py, W, H, ox, oy):
    """Turn a sprite clockwise about its own point (px, py), onto a W × H frame with that point at (ox, oy). Real pixel
    art stays on its grid: every pixel of the new frame looks back to the ONE old pixel it came from (nothing blended)."""
    import math
    a = math.radians(deg); ca, sa = math.cos(a), math.sin(a)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); src, dst = im.load(), out.load()
    for y in range(H):
        for x in range(W):
            dx, dy = x + .5 - ox, y + .5 - oy
            u, v = int((dx * ca + dy * sa + px) // 1), int((-dx * sa + dy * ca + py) // 1)
            if 0 <= u < im.width and 0 <= v < im.height: dst[x, y] = src[u, v]
    return out


def rene_fall(n):
    """All of René's fall frames for return n: {name: (small, large)}. His side-on standing frame, eyes shut, the hat
    lifted off so it can fly by itself."""
    small = rene_dress(B.draw('side', 'stand', 0), n, closed=True, view='side')
    hatc = {tuple(int(C[k][i:i + 2], 16) for i in (1, 3, 5)) for k in ('hat', 'hatD', 'hatL', 'band')}
    hat = Image.new('RGBA', (32, 7), (0, 0, 0, 0)); px, hp = small.load(), hat.load()
    for y in range(7):
        for x in range(32):
            if px[x, y][3] and px[x, y][:3] in hatc:
                hp[x, y] = px[x, y]; px[x, y] = (0, 0, 0, 0)
    bb = small.getbbox(); hat = hat.crop(hat.getbbox())
    frames = {}
    for name, deg, up, (hx, hy), tilt in RENE_FALL:
        # he pivots on the toe side of his boots; lying down, his front edge is what rests on the ground
        out = turn(small, deg, bb[2], bb[3], FALL_W, FALL_H, FALL_X + (bb[2] - bb[0]) // 2, FALL_H)
        b = out.getbbox(); body = out.crop(b)                                  # settle his lowest pixel on the ground (or `up` above it)
        out = Image.new('RGBA', (FALL_W, FALL_H), (0, 0, 0, 0)); out.alpha_composite(body, (b[0], FALL_H - body.height - up))
        h = hat.rotate(-tilt, expand=True) if tilt else hat                    # quarter turns only, so the hat's pixels stay whole
        out.alpha_composite(h, (max(0, min(FALL_W - h.width, FALL_X + hx - h.width // 2 + 8)), max(0, FALL_H + hy - h.height)))
        frames[name] = (out, out.resize((FALL_W * 2, FALL_H * 2), Image.NEAREST))   # large: simply 2×, nothing blended
    return frames


def rene_frames(out):
    n_out = 0
    for n in range(5):
        C.update(RENE_MUMMY if n == 4 else RENE_BASE)
        cl, clD, clL = (SPEED_COAT if n == 4 else SPEED_CLOTH)[RENE_SPEED[n]]   # his clothes = his speed colour
        C.update(shirt=cl, shirtD=clD, shirtL=clL, pipe=clD); C['buckle'] = '#cfd6dc'   # the silver star: the family tell
        for view, pose, k in RENE_FRAMES:
            for fr in range(k):
                name = f'{view}_{pose}{fr + 1}' if k > 1 else f'{view}_{pose}'
                small = rene_dress(B.draw(view, pose, fr), n, view=view)
                small.save(os.path.join(out, f'rene{n}_{name}.png'))
                B.detail(small, 'aim' if pose in ('fire2', 'grip') else 'grin', RENE_CRISP, glint=False).save(os.path.join(out, f'rene{n}_big_{name}.png'))
                n_out += 1
        # (Jan 1) the angry smile (he won) and the fall (he was shot)
        small = rene_dress(B.draw('front', 'stand', 0, expr='angrysmile'), n, expr='angrysmile', view='front')
        small.save(os.path.join(out, f'rene{n}_front_angrysmile.png'))
        B.detail(small, 'grin', RENE_CRISP, glint=False).save(os.path.join(out, f'rene{n}_big_front_angrysmile.png'))
        for name, (fs, fb) in rene_fall(n).items():
            fs.save(os.path.join(out, f'rene{n}_{name}.png')); fb.save(os.path.join(out, f'rene{n}_big_{name}.png')); n_out += 1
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

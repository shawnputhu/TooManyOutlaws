"""Baxter Scruffs sprite set (Dec 30).

Baxter is Dry Gulch's singing gunslinger: tall and lanky, a long smiling face, a tall cream hat, a sky-blue shirt with
white piping, a red neckerchief, two pearl-handled revolvers and a guitar on his back. He coaches High Noon.

Three sizes:
  * gameplay sprite, 32x40 (the same size as Smitty and Cecil), drawn pixel by pixel on that grid;
  * large sprite, 64x80, for cutscenes and close animation: the same pose drawn at twice the size, then a detail pass
    (a dark outline, shading on the shadow side, finer face, stitching, belt holes, spur rowels);
  * face icon, 32x32, cut from the large sprite's head.

Every pose is one call of draw(pose, frame). A pose sets where his arms, legs, hat and props go; the drawing functions
below place the pixels. Run:  python3 baxter.py   (writes the PNGs and sheet.png next to this file)
"""
from PIL import Image, ImageDraw
import math, os

OUT = os.path.dirname(os.path.abspath(__file__))

# ---- his colours (light, base, shadow for each part) ----
C = dict(
    hat='#efe3c2', hatD='#cdbd94', hatL='#fff6dc', band='#7a4b22',
    skin='#f0b48a', skinD='#cf8f66', skinL='#ffd2ae', cheek='#f08a74', hair='#6a4426',
    eye='#2b1d14', teeth='#fffaf0', mouth='#5a1e16', brow='#5a3a1c',
    shirt='#7cc0e8', shirtD='#4f93c0', shirtL='#b4def6', pipe='#fffaf0', button='#fffaf0',
    kerch='#d6332a', kerchD='#a8241e',
    belt='#d8c39a', beltD='#a8925e', buckle='#f2c94c', holster='#8a5a2b', holsterD='#5e3a1a', pearl='#f4f0e6',
    pants='#c9a26a', pantsD='#9e7a46', boot='#6e4420', bootD='#4a2c14', spur='#f2c94c',
    gun='#5a6068', gunD='#2e3238', gunL='#a8b0b8',
    guitar='#c8803a', guitarD='#8a5222', guitarL='#e8a860', neck='#5a3a1c', string='#f4ead8', hole='#2b1d14',
    mirror='#cfe6f2', mirrorL='#ffffff', mirrorRim='#b8892a',
    flash='#fff1b0', flashO='#f2a93a', line='#2b1d14', note='#2b1d14')


class Pix:
    """A pixel canvas on a W x H grid. put() sets one pixel; rect() a block; line() a 1-px line; thick() a fat line."""
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        s.px = s.im.load()

    def put(s, x, y, col):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < s.w and 0 <= y < s.h:
            s.px[x, y] = hexc(col)

    def rect(s, x, y, w, h, col):
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)):
                s.put(xx, yy, col)

    def line(s, x0, y0, x1, y1, col):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            k = i / max(1, n)
            s.put(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, col)

    def thick(s, x0, y0, x1, y1, w, col, colD=None):
        """A limb: a line w pixels wide. colD shades its last column (the shadow side)."""
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        for i in range(n + 1):
            k = i / max(1, n)
            cx, cy = x0 + (x1 - x0) * k, y0 + (y1 - y0) * k
            for dx in range(w):
                s.put(cx - w // 2 + dx, cy, colD if (colD and dx == w - 1) else col)


def hexc(h):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


# ---- the parts (all on the 32 x 40 grid; feet on row 39) ----

def legs(p, pose, frame):
    """Long legs. Stand: straight. Walk: a long, confident stride (4 frames). Wide: planted apart (shooting)."""
    hipL, hipR = (13, 30), (18, 30)
    if pose == 'walk':
        # the stride: front foot far forward, back foot pushing off; frames 1 and 3 pass the legs
        a = [(-3.5, 2.5), (-1, 1), (2.5, -3.5), (1, -1)][frame % 4]
        fL, fR = (12 + a[0], 38), (19 + a[1], 38)
        lift = [(0, 1), (0, 0), (1, 0), (0, 0)][frame % 4]
        fL = (fL[0], fL[1] - lift[0]); fR = (fR[0], fR[1] - lift[1])
    elif pose in ('wide', 'fire', 'fire2', 'mirror', 'mirrorFire', 'draw', 'draw2'):
        fL, fR = (10.5, 38), (20.5, 38)
    else:
        fL, fR = (12.5, 38), (18.5, 38)
    for (hx, hy), (fx, fy) in ((hipL, fL), (hipR, fR)):
        p.thick(hx, hy, fx, fy - 1, 4, C['pants'], C['pantsD'])
        # boot: 5 wide, toe pointing out; spur at the heel
        p.rect(fx - 2, fy - 2, 5, 2, C['boot'])
        p.rect(fx - 2, fy - 1, 5, 1, C['bootD'])
        p.put(fx - 3 if fx < 16 else fx + 3, fy - 1, C['spur'])


def torso(p, lean=0):
    """Slim chest in the sky-blue shirt: white piping across the yoke, two buttons, shadow on the right side."""
    for y in range(19, 30):
        x0, x1 = 11 + lean, 21 + lean
        p.rect(x0, y, x1 - x0, 1, C['shirt'])
        p.put(x1 - 1, y, C['shirtD']); p.put(x1 - 2, y, C['shirtD'])
        p.put(x0, y, C['shirtL'])
    # the yoke piping: a white V across the chest
    for i in range(5):
        p.put(11 + lean + i, 21 + i // 2, C['pipe']); p.put(20 + lean - i, 21 + i // 2, C['pipe'])
    p.put(15 + lean, 25, C['button']); p.put(15 + lean, 27, C['button'])
    # belt with the gold buckle, and two holsters on the hips (pearl grips showing when the guns are in)
    p.rect(11 + lean, 29, 10, 2, C['belt']); p.rect(11 + lean, 30, 10, 1, C['beltD'])
    p.rect(14 + lean, 29, 3, 2, C['buckle'])


def holsters(p, inL=True, inR=True, lean=0):
    for x, full in ((9 + lean, inL), (21 + lean, inR)):
        p.rect(x, 30, 2, 5, C['holster']); p.put(x + 1, 34, C['holsterD'])
        if full:
            p.rect(x, 28, 2, 2, C['pearl']); p.put(x + 1, 29, C['gunL'])


def kerchief(p, lean=0):
    p.rect(13 + lean, 18, 6, 2, C['kerch']); p.rect(18 + lean, 18, 1, 2, C['kerchD'])
    p.rect(15 + lean, 20, 2, 2, C['kerch']); p.put(16 + lean, 21, C['kerchD'])


def head(p, face='grin', lean=0, hatUp=0, look=0):
    """His long face (8 wide, 11 tall), sideburns, and the tall cream hat. face: grin | hum | sing | wink | joy | aim.
    hatUp lifts the hat (a hat tip). look shifts the eyes left (-1) or right (+1)."""
    x0 = 12 + lean
    # face: long oval
    for y in range(7, 18):
        w = 8 if 8 <= y <= 15 else 6
        xs = x0 + (8 - w) // 2
        p.rect(xs, y, w, 1, C['skin'])
        p.put(xs + w - 1, y, C['skinD'])
    p.rect(x0 + 1, 8, 2, 1, C['skinL'])
    p.rect(x0, 8, 1, 3, C['hair']); p.rect(x0 + 7, 8, 1, 3, C['hair'])          # sideburns
    p.put(x0 - 1, 11, C['skinD']); p.put(x0 + 8, 11, C['skinD'])                  # ears
    # brows, eyes (crinkled with the smile), cheeks
    if face == 'joy':                                                             # eyes shut tight: ^ ^
        for ex in (x0 + 2, x0 + 5):
            p.put(ex - 0.5, 11, C['eye']); p.put(ex + 0.5, 10, C['eye']); p.put(ex + 1.5, 11, C['eye'])
    elif face == 'wink':
        p.rect(x0 + 2 + look, 10, 1, 2, C['eye']); p.rect(x0 + 5, 11, 2, 1, C['eye'])
    elif face == 'aim':                                                           # one eye narrowed
        p.rect(x0 + 2 + look, 11, 2, 1, C['eye']); p.rect(x0 + 5 + look, 10, 1, 2, C['eye'])
    else:
        p.rect(x0 + 2 + look, 10, 1, 2, C['eye']); p.rect(x0 + 5 + look, 10, 1, 2, C['eye'])
    p.rect(x0 + 1, 9, 3, 1, C['brow']); p.rect(x0 + 4, 9, 3, 1, C['brow'])
    p.put(x0 + 1, 13, C['cheek']); p.put(x0 + 6, 13, C['cheek'])
    p.rect(x0 + 3, 11, 2, 3, C['skinD'])                                          # long nose
    # the mouth: the big toothy grin, or humming / singing
    if face in ('grin', 'joy', 'wink', 'aim'):
        # a wide closed smile: the corners curl up, a row of teeth, a lip line under it (no open mouth)
        p.put(x0 + 1, 14, C['mouth']); p.put(x0 + 6, 14, C['mouth'])
        p.rect(x0 + 2, 15, 4, 1, C['teeth']); p.put(x0 + 1, 15, C['mouth']); p.put(x0 + 6, 15, C['mouth'])
        p.rect(x0 + 2, 16, 4, 1, C['skinD'])
    elif face == 'hum':
        p.rect(x0 + 2, 15, 4, 1, C['mouth']); p.put(x0 + 1, 14, C['mouth']); p.put(x0 + 6, 14, C['mouth'])
    elif face == 'sing':
        p.rect(x0 + 3, 14, 2, 3, C['mouth']); p.put(x0 + 3, 14, C['teeth'])
    # chin
    p.rect(x0 + 2, 17, 4, 1, C['skinD'])
    # the hat: a tall crown with a dent, a wide brim curling up at the ends
    hy = -hatUp
    p.rect(x0 + 1, 0 + hy, 6, 5, C['hat']); p.rect(x0 + 6, 0 + hy, 1, 5, C['hatD']); p.rect(x0 + 2, 0 + hy, 2, 1, C['hatL'])
    p.put(x0 + 3, 0 + hy, C['hatD']); p.put(x0 + 4, 0 + hy, C['hatD'])           # the dent
    p.rect(x0 + 1, 4 + hy, 6, 1, C['band'])
    p.rect(x0 - 4, 5 + hy, 16, 2, C['hat']); p.rect(x0 - 4, 6 + hy, 16, 1, C['hatD'])
    p.put(x0 - 5, 4 + hy, C['hat']); p.put(x0 + 12, 4 + hy, C['hat'])


def guitar_on_back(p):
    """The guitar slung on his back: the neck and headstock poke up behind his left shoulder."""
    # the neck rises behind his right shoulder (our left), the headstock with its pegs above the hat brim line
    p.thick(9, 20, 6, 8, 2, C['neck'])
    p.rect(4, 5, 3, 4, C['guitarD']); p.put(3, 6, C['string']); p.put(3, 8, C['string']); p.put(7, 6, C['string'])
    # the round body hangs behind his hip and shows past his side: a figure-of-eight shape with its sound hole
    for (cx, cy, rx, ry) in ((8, 25, 3.2, 3.0), (8, 31, 3.8, 3.4)):
        for y in range(int(cy - ry), int(cy + ry) + 1):
            for x in range(int(cx - rx), int(cx + rx) + 1):
                d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                if d <= 1:
                    p.put(x, y, C['guitarD'] if d > 0.7 else C['guitar'])
    p.put(6, 24, C['guitarL']); p.put(6, 29, C['guitarL']); p.rect(7, 27, 2, 2, C['hole'])


def guitar_held(p, strum):
    """Guitar across his body: the round body at his belly, the neck to his left (our left), the right hand strumming."""
    cx, cy = 18, 26
    for y in range(cy - 4, cy + 5):
        for x in range(cx - 5, cx + 6):
            d = ((x - cx) / 5.5) ** 2 + ((y - cy) / 4.5) ** 2
            if d <= 1:
                p.put(x, y, C['guitarD'] if d > 0.75 else C['guitar'])
    p.rect(cx - 1, cy - 1, 2, 2, C['hole'])
    p.put(cx - 3, cy - 3, C['guitarL']); p.put(cx - 2, cy - 3, C['guitarL'])
    p.thick(cx - 5, cy - 1, 3, 18, 2, C['neck'])
    p.rect(1, 16, 3, 3, C['guitarD'])
    p.line(cx - 5, cy - 1, 3, 18, C['string'])
    # hands: left hand on the neck, right hand at the strings (moving with the strum)
    p.thick(11, 21, 6, 21, 3, C['shirt'], C['shirtD']); p.rect(4, 20, 3, 3, C['skin'])
    hy = cy - 2 + (2 if strum else 0)
    p.thick(20, 21, 21, hy, 3, C['shirt'], C['shirtD']); p.rect(cx + 1, hy, 3, 3, C['skin'])


def revolver(p, x, y, d, flash=False):
    """A pearl-handled revolver held in a hand at (x, y). d = 'R' | 'L' (pointing sideways), 'U' (up), 'D' (down)."""
    if d in ('R', 'L'):
        s = 1 if d == 'R' else -1
        for i in range(1, 7):
            p.put(x + s * i, y, C['gun'])
        p.put(x + s * 2, y - 1, C['gunD']); p.put(x + s * 3, y - 1, C['gunD'])   # cylinder
        p.put(x + s * 6, y - 1, C['gunL'])                                        # front sight
        p.put(x, y + 1, C['pearl']); p.put(x - s, y + 1, C['pearl'])
        if flash:
            fx = x + s * 8
            for dx, dy in ((0, 0), (s, 0), (2 * s, 0), (s, -1), (s, 1), (0, -2), (0, 2), (3 * s, 0)):
                p.put(fx + dx, y + dy, C['flash'])
            p.put(fx + s, y, C['flashO'])
    elif d == 'U':
        for i in range(1, 7):
            p.put(x, y - i, C['gun'])
        p.put(x + 1, y - 2, C['gunD']); p.put(x + 1, y - 3, C['gunD'])
        p.put(x, y + 1, C['pearl']); p.put(x + 1, y + 1, C['pearl'])
        if flash:
            for dx, dy in ((0, -8), (0, -9), (-1, -9), (1, -9), (0, -10), (-2, -8), (2, -8)):
                p.put(x + dx, y + dy, C['flash'])
    elif d == 'D':
        for i in range(1, 6):
            p.put(x, y + i, C['gun'])
        p.put(x - 1, y + 2, C['gunD']); p.put(x, y - 1, C['pearl'])


def arm(p, sx, sy, hx, hy, hand=True):
    p.thick(sx, sy, hx, hy, 3, C['shirt'], C['shirtD'])
    if hand:
        p.rect(hx - 1, hy - 1, 3, 3, C['skin']); p.put(hx + 1, hy + 1, C['skinD'])


def mirror(p, x, y, glint):
    """The little round hand mirror: a gold rim, a pale glass with a glint (it flashes when he's reading the man behind)."""
    for yy in range(-3, 4):
        for xx in range(-3, 4):
            d = xx * xx + yy * yy
            if d <= 10:
                p.put(x + xx, y + yy, C['mirrorRim'] if d > 5 else C['mirror'])
    p.put(x - 1, y - 1, C['mirrorL'])
    if glint:
        for dx, dy in ((-5, -5), (-6, -6), (4, -5), (5, -6), (0, -6), (0, -7)):
            p.put(x + dx, y + dy, C['mirrorL'])


# ---- the poses ----
# Each pose: which legs, which face, where the arms go, and the props. frame picks the animation step.
POSES = {
    'stand': 1, 'walk': 4, 'guitar': 3, 'draw': 2, 'fire': 2, 'fire2': 2, 'mirror': 1, 'mirrorFire': 1, 'twirl': 4, 'tip': 2}


def draw(pose, frame=0, size=32, face_override=None):
    p = Pix(32, 40)
    lean = 0
    face = 'grin'
    if pose == 'guitar':
        face = ['hum', 'sing', 'hum'][frame % 3]
    elif pose in ('fire', 'fire2', 'draw2', 'mirrorFire'):
        face = 'aim'
    elif pose == 'tip':
        face = ['wink', 'joy'][frame % 2]
    elif pose == 'mirror':
        face = 'aim'
    # the guitar goes behind everything when it's on his back
    if pose not in ('guitar',):
        guitar_on_back(p)
    legs(p, pose if pose in ('walk', 'stand', 'guitar', 'tip', 'twirl') else 'wide', frame)
    torso(p, lean)
    inL = pose not in ('fire2', 'twirl', 'draw2')
    inR = pose not in ('fire', 'fire2', 'mirror', 'mirrorFire', 'twirl', 'draw2')
    holsters(p, inL, inR, lean)
    kerchief(p, lean)
    if face_override:
        face = face_override
    hatUp = 0
    if pose == 'tip':
        hatUp = [1, 3][frame % 2]
    look = 0
    head(p, face, lean, hatUp, look)
    # arms
    if pose == 'stand':
        arm(p, 10, 20, 8, 28); arm(p, 21, 20, 23, 28)
    elif pose == 'walk':
        sw = [2, 0, -2, 0][frame % 4]
        arm(p, 10, 20, 8 - sw * 0.5, 28 + sw * 0.3); arm(p, 21, 20, 23 + sw * 0.5, 28 - sw * 0.3)
    elif pose == 'guitar':
        guitar_held(p, frame % 2 == 1)
    elif pose == 'draw':
        # frame 0: hand on the grip; frame 1: the gun clears the holster
        arm(p, 10, 20, 8, 28)
        if frame == 0:
            arm(p, 21, 20, 22, 28)
        else:
            arm(p, 21, 20, 24, 25); revolver(p, 24, 25, 'R')
    elif pose == 'draw2':
        arm(p, 10, 20, 7, 25); revolver(p, 7, 25, 'L'); arm(p, 21, 20, 24, 25); revolver(p, 24, 25, 'R')
    elif pose == 'fire':
        # right arm straight out to the side, firing (frame 1 = the flash and a little kick up)
        k = frame % 2
        arm(p, 10, 20, 8, 28); arm(p, 21, 20, 25, 21 - k); revolver(p, 25, 21 - k, 'R', flash=bool(k))
    elif pose == 'fire2':
        k = frame % 2
        arm(p, 10, 20, 6, 21 - k); revolver(p, 6, 21 - k, 'L', flash=bool(k))
        arm(p, 21, 20, 25, 21 - (1 - k)); revolver(p, 25, 21 - (1 - k), 'R', flash=not k)
    elif pose in ('mirror', 'mirrorFire'):
        # his left hand holds the mirror up beside his face; his right hand points the gun back over his shoulder
        arm(p, 10, 20, 7, 12); mirror(p, 6, 10, pose == 'mirror')
        arm(p, 21, 20, 22, 13); revolver(p, 22, 13, 'U', flash=pose == 'mirrorFire')
    elif pose == 'twirl':
        # the gun spins round his trigger finger: right, down, left, up
        arm(p, 10, 20, 8, 28); arm(p, 21, 20, 24, 24)
        revolver(p, 24, 24, 'RDLU'[frame % 4] if 'RDLU'[frame % 4] != 'L' else 'L')
    elif pose == 'tip':
        arm(p, 10, 20, 8, 28); arm(p, 21, 20, 19, 5 - hatUp)
    im = p.im
    if size == 64:
        im = detail(im, pose, frame)
    return im


def detail(small, pose, frame):
    """The large sprite: twice the size, then a detail pass so it isn't just bigger pixels.
       1. a dark 1-px outline round his whole silhouette;
       2. where two colours meet, the half-pixel between them takes a blend of both (rounder curves);
       3. eyes get a white and a highlight; the grin gets a gap between the teeth;
       4. stitching dots on the yoke piping, holes in the belt, rowels on the spurs."""
    big = small.resize((64, 80), Image.NEAREST)
    px, spx = big.load(), small.load()
    # 2. shading where two colours meet: the half-pixel on the dark side of each edge takes a blend of both colours,
    #    so curves look rounder (applied left/right and up/down)
    crisp = {hexc(C[k]) for k in ('mouth', 'teeth', 'eye', 'cheek', 'brow', 'skinD', 'hair')}   # the face stays crisp
    for y in range(40):
        for x in range(31):
            a_, b_ = spx[x, y], spx[x + 1, y]
            if a_[3] and b_[3] and a_ != b_ and a_ not in crisp and b_ not in crisp:
                px[x * 2 + 1, y * 2] = tuple((a_[i] + b_[i]) // 2 for i in range(3)) + (255,)
    for y in range(39):
        for x in range(32):
            a_, b_ = spx[x, y], spx[x, y + 1]
            if a_[3] and b_[3] and a_ != b_ and a_ not in crisp and b_ not in crisp:
                px[x * 2, y * 2 + 1] = tuple((a_[i] + b_[i]) // 2 for i in range(3)) + (255,)
    # 3. eyes: find his dark eye pixels on rows 10-11 of the small sprite (inside the face) and give them a white rim
    eye = hexc(C['eye']); teeth = hexc(C['teeth'])
    for y in (10, 11):
        for x in range(12, 21):
            if spx[x, y] == eye:
                X, Y = x * 2, y * 2
                px[X, Y] = (255, 255, 255, 255)
    for x in range(12, 21):
        if spx[x, 15] == teeth:
            px[x * 2 + 1, 30] = (230, 220, 200, 255)
    # 4. stitching on the piping, belt holes, spur rowels
    pipe = hexc(C['pipe']); belt = hexc(C['belt']); spur = hexc(C['spur'])
    for y in range(40):
        for x in range(32):
            c = spx[x, y]
            if c == pipe and (x + y) % 2 == 0:
                px[x * 2, y * 2] = hexc(C['shirtL'])
            if c == belt and x % 3 == 0:
                px[x * 2, y * 2 + 1] = hexc(C['beltD'])
            if c == spur:
                px[x * 2, y * 2] = (255, 240, 170, 255)
    # 1. outline: any empty pixel touching his silhouette goes dark
    out = big.copy(); op = out.load()
    line = hexc(C['line'])
    for y in range(80):
        for x in range(64):
            if px[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < 64 and 0 <= yy < 80 and px[xx, yy][3] > 0:
                        op[x, y] = line
                        break
    return out


def icon(big):
    """The face icon: 40x40 from the large sprite (hat crown to kerchief, the full brim width cut to the badge),
    on a round gold badge with a brown rim. Everything outside the badge circle is cut off."""
    crop = big.crop((12, 0, 52, 40))
    bg = Image.new('RGBA', (40, 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(bg)
    d.ellipse((0, 0, 39, 39), fill=hexc('#f2c94c'), outline=hexc('#7a4b22'), width=2)
    bg.alpha_composite(crop)
    mask = Image.new('L', (40, 40), 0); ImageDraw.Draw(mask).ellipse((0, 0, 39, 39), fill=255)
    out = Image.new('RGBA', (40, 40), (0, 0, 0, 0)); out.paste(bg, (0, 0), mask)
    ImageDraw.Draw(out).ellipse((0, 0, 39, 39), outline=hexc('#7a4b22'), width=2)
    return out


def note(n):
    """A music note (♪ or ♫) for his humming, 7x9."""
    p = Pix(8, 10)
    if n == 0:
        p.rect(1, 6, 3, 3, C['note']); p.rect(3, 0, 1, 7, C['note']); p.rect(4, 0, 2, 1, C['note']); p.put(5, 1, C['note'])
    else:
        p.rect(0, 6, 3, 3, C['note']); p.rect(5, 5, 3, 3, C['note']); p.rect(2, 1, 1, 6, C['note']); p.rect(7, 0, 1, 6, C['note']); p.rect(2, 0, 6, 2, C['note'])
    return p.im


if __name__ == '__main__':
    frames = {}
    for pose, n in POSES.items():
        for f in range(n):
            k = f'{pose}{f + 1}' if n > 1 else pose
            frames[k] = (draw(pose, f), draw(pose, f, 64))
            frames[k][0].save(os.path.join(OUT, f'baxter_{k}.png'))
            frames[k][1].save(os.path.join(OUT, f'baxter_big_{k}.png'))
    ic = icon(frames['stand'][1]); ic.save(os.path.join(OUT, 'baxter_icon.png'))
    icon(draw('stand', 0, 64, 'joy')).save(os.path.join(OUT, 'baxter_icon_joy.png'))
    icon(draw('stand', 0, 64, 'sing')).save(os.path.join(OUT, 'baxter_icon_talk.png'))
    for i in range(2):
        note(i).save(os.path.join(OUT, f'note{i + 1}.png'))
    print(len(frames), 'frames')

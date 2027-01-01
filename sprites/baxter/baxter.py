"""Baxter Scruffs sprite set, version 2 (Dec 31).

Baxter is Dry Gulch's singing gunslinger: tall and lanky, a long smiling face, a tall cream hat, a sky-blue shirt with
white piping, a red neckerchief, two pearl-handled revolvers and a guitar strapped across his back. He coaches High Noon.

What changed from version 1 (your Dec 30 notes):
  * the revolvers are drawn from one hand-made template (barrel, cylinder, hammer, trigger guard, pearl grip) and
    turned in quarter turns, so they always point cleanly (version 1 drew them as loose pixels that looked bent);
  * every view of his body: FRONT, THREE-QUARTER (turned to his left, our right), SIDE (facing right) and BACK;
  * the guitar is really on his back: a strap across his chest from the front, its body behind his back from the
    side, the whole guitar across his back from behind.

Sizes:
  * gameplay sprite 32x40 (Smitty's and Cecil's size), drawn pixel by pixel on that grid;
  * large sprite 64x80: the same pose at twice the size plus a detail pass (blended edges, eye whites; no outline);
  * face icons 40x40 cut from the large sprite.

Every frame is one call of draw(view, pose, frame). Run:  python3 baxter.py
(writes baxter_<name>.png, baxter_big_<name>.png, the icons and the two sheets next to this file)
"""
from PIL import Image, ImageDraw, ImageFont
import os

OUT = os.path.dirname(os.path.abspath(__file__))

# ---- his colours: light / base / shadow for each part ----
C = dict(
    hat='#efe3c2', hatD='#cdbd94', hatL='#fff6dc', band='#7a4b22',
    skin='#f0b48a', skinD='#cf8f66', skinL='#ffd2ae', cheek='#f08a74', hair='#6a4426',
    eye='#2b1d14', teeth='#fffaf0', mouth='#5a1e16', brow='#5a3a1c',
    shirt='#7cc0e8', shirtD='#4f93c0', shirtL='#b4def6', pipe='#fffaf0', button='#fffaf0',
    kerch='#d6332a', kerchD='#a8241e',
    belt='#d8c39a', beltD='#a8925e', buckle='#f2c94c', holster='#8a5a2b', holsterD='#5e3a1a', pearl='#f4f0e6',
    pants='#c9a26a', pantsD='#9e7a46', boot='#6e4420', bootD='#4a2c14', spur='#f2c94c',
    gun='#6a7078', gunD='#33383e', gunL='#b8c0c8',
    guitar='#c8803a', guitarD='#8a5222', guitarL='#e8a860', neck='#5a3a1c', string='#f4ead8', hole='#2b1d14',
    strap='#7a4b22', strapL='#a8703a',
    mirror='#cfe6f2', mirrorL='#ffffff', mirrorRim='#b8892a',
    flash='#fff1b0', flashO='#f2a93a', line='#2b1d14', note='#2b1d14')


def hexc(h):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


class Pix:
    """A 32x40 pixel canvas. put() sets one pixel (off-canvas is ignored); rect() a block; thick() a fat line."""
    def __init__(s, w=32, h=40):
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

    def thick(s, x0, y0, x1, y1, w, col, colD=None):
        """A limb from (x0, y0) to (x1, y1), w pixels wide; colD shades its last column (the shadow side)."""
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        for i in range(n + 1):
            k = i / max(1, n)
            cx, cy = x0 + (x1 - x0) * k, y0 + (y1 - y0) * k
            for dx in range(w):
                s.put(cx - w // 2 + dx, cy, colD if (colD and dx == w - 1) else col)

    def oval(s, cx, cy, rx, ry, col, edge=None):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                if d <= 1:
                    s.put(x, y, edge if (edge and d > 0.68) else col)


# ---- the revolver: one template, pointing RIGHT, origin = where the hand grips it ----
# Letters: B barrel · C cylinder · F frame · H hammer · S front sight · G pearl grip · T trigger guard · . empty
GUN = [
    '..H......',
    '.FFCCBBBS',
    '.FFCCBBBB',
    '.GT......',
    '.GG......',
    '..G......']
GUN_OX, GUN_OY = 1, 3          # the grip pixel the hand holds (column, row in GUN)
GUN_COL = {'B': 'gun', 'C': 'gunD', 'F': 'gun', 'H': 'gunD', 'S': 'gunL', 'G': 'pearl', 'T': 'gunD'}


def revolver(p, hx, hy, d='R', flash=False):
    """Draw the revolver held at (hx, hy). d = R (pointing right), L (left), U (up), D (down). Quarter turns keep the
    pixel shapes crisp. flash = a muzzle flash past the barrel's end."""
    for ry, row in enumerate(GUN):
        for rx, ch in enumerate(row):
            if ch == '.':
                continue
            x, y = rx - GUN_OX, ry - GUN_OY            # position relative to the grip
            if d == 'L': x = -x
            elif d == 'U': x, y = y, -x
            elif d == 'D': x, y = -y, x
            p.put(hx + x, hy + y, C[GUN_COL[ch]])
    if flash:
        # the muzzle is 8 pixels past the grip along the barrel, on the barrel's row
        tip = {'R': (8, -1), 'L': (-8, -1), 'U': (-1, -8), 'D': (1, 8)}[d]
        fx, fy = hx + tip[0], hy + tip[1]
        ux, uy = {'R': (1, 0), 'L': (-1, 0), 'U': (0, -1), 'D': (0, 1)}[d]
        for k in range(1, 4):
            p.put(fx + ux * k, fy + uy * k, C['flash'])
        p.put(fx + ux * 2 + uy, fy + uy * 2 + ux, C['flash']); p.put(fx + ux * 2 - uy, fy + uy * 2 - ux, C['flash'])
        p.put(fx + ux * 2, fy + uy * 2, C['flashO'])


def revolver_front(p, hx, hy, flash=False):
    """A revolver pointed straight at the camera: you see the muzzle, the cylinder round it, the hand below."""
    p.rect(hx - 2, hy - 2, 4, 4, C['gun']); p.rect(hx - 1, hy - 1, 2, 2, C['gunD'])
    p.put(hx - 2, hy - 2, C['gunL'])
    if flash:
        for dx, dy in ((0, -4), (0, 3), (-4, 0), (3, 0), (-3, -3), (2, -3), (-3, 2), (2, 2), (0, -5), (-5, 0), (4, 0), (0, 4)):
            p.put(hx + dx, hy + dy, C['flash'])
        p.rect(hx - 1, hy - 1, 2, 2, C['flashO'])


def hand(p, x, y):
    p.rect(x - 1, y - 1, 3, 3, C['skin']); p.put(x + 1, y + 1, C['skinD'])


def arm(p, sx, sy, hx, hy, w=3, hand_too=True):
    p.thick(sx, sy, hx, hy, w, C['shirt'], C['shirtD'])
    if hand_too:
        hand(p, hx, hy)


# ---- the guitar ----
def guitar_shape(p, bx, by, nx, ny):
    """A guitar: a figure-of-eight body centred at (bx, by), the neck running to the headstock at (nx, ny)."""
    p.thick(bx, by, nx, ny, 2, C['neck'])
    p.rect(nx - 1, ny - 2, 3, 3, C['guitarD']); p.put(nx - 2, ny - 1, C['string']); p.put(nx + 2, ny - 1, C['string'])
    # the body: a lower bout (bigger, away from the neck) and an upper bout (towards the neck)
    ux, uy = (nx - bx), (ny - by); L = max(1, (ux * ux + uy * uy) ** 0.5); ux, uy = ux / L, uy / L
    p.oval(bx - ux * 1.5, by - uy * 1.5, 4.2, 3.8, C['guitar'], C['guitarD'])
    p.oval(bx + ux * 3, by + uy * 3, 3.2, 3.0, C['guitar'], C['guitarD'])
    p.rect(round(bx + ux * 0.8) - 1, round(by + uy * 0.8) - 1, 2, 2, C['hole'])
    p.put(bx - ux * 3 - 1, by - uy * 3 - 1, C['guitarL'])


# ---- one body, four views ----
# The views share the grid: hat 0–6, face 7–17, kerchief 18–20, shirt 19–29, belt 29–30, legs 31–37, boots 37–39.

def hat(p, view, up=0):
    y = -up
    if view == 'side':
        p.rect(12, 0 + y, 7, 5, C['hat']); p.rect(17, 0 + y, 2, 5, C['hatD']); p.rect(13, 0 + y, 2, 1, C['hatL'])
        p.rect(12, 4 + y, 7, 1, C['band'])
        p.rect(8, 5 + y, 15, 1, C['hat']); p.rect(8, 6 + y, 15, 1, C['hatD']); p.put(7, 4 + y, C['hat']); p.put(23, 4 + y, C['hat'])
    else:
        dx = 1 if view == 'q' else 0
        p.rect(13 + dx, 0 + y, 6, 5, C['hat']); p.rect(18 + dx, 0 + y, 1, 5, C['hatD']); p.rect(14 + dx, 0 + y, 2, 1, C['hatL'])
        if view != 'back':
            p.put(15 + dx, 0 + y, C['hatD']); p.put(16 + dx, 0 + y, C['hatD'])     # the dent in the crown
        p.rect(13 + dx, 4 + y, 6, 1, C['band'])
        p.rect(8 + dx, 5 + y, 16, 1, C['hat']); p.rect(8 + dx, 6 + y, 16, 1, C['hatD'])
        p.put(7 + dx, 4 + y, C['hat']); p.put(24 + dx, 4 + y, C['hat'])


def face(p, view, expr='grin'):
    """His long face. expr: grin | hum | sing | joy | aim | wince. In the back view: the back of his head."""
    if view == 'back':
        for y in range(7, 17):
            w = 8 if 8 <= y <= 14 else 6
            xs = 12 + (8 - w) // 2
            p.rect(xs, y, w, 1, C['hair'] if y <= 13 else C['skinD'])
        p.put(11, 11, C['skinD']); p.put(20, 11, C['skinD'])                    # ears
        return
    if view == 'side':
        # profile facing right: the long jaw, the nose sticking out, one eye, the grin seen side-on
        for y in range(7, 18):
            p.rect(13, y, 6, 1, C['skin'])
        p.rect(12, 8, 2, 5, C['hair']); p.put(14, 11, C['skinD'])              # hair at the back, the ear
        p.rect(19, 10, 1, 4, C['skin']); p.put(20, 12, C['skin']); p.put(20, 13, C['skinD'])   # the long nose
        p.rect(19, 15, 1, 2, C['skin'])                                         # the chin juts forward a little
        p.rect(17, 9, 2, 1, C['brow'])
        if expr == 'joy': p.put(17, 11, C['eye']); p.put(18, 10, C['eye'])
        else: p.rect(17, 10, 1, 2, C['eye'])
        p.put(17, 13, C['cheek'])
        if expr in ('grin', 'joy', 'aim'):
            p.put(16, 14, C['mouth']); p.rect(17, 15, 2, 1, C['teeth']); p.put(19, 15, C['mouth']); p.rect(17, 16, 2, 1, C['skinD'])
        elif expr == 'hum':
            p.rect(17, 15, 2, 1, C['mouth'])
        elif expr == 'sing':
            p.rect(18, 14, 2, 3, C['mouth']); p.rect(18, 14, 2, 1, C['teeth'])
        return
    # front and three-quarter: q shifts the features towards his left (our right)
    q = view == 'q'
    x0 = 12 + (1 if q else 0)
    for y in range(7, 18):
        w = 8 if 8 <= y <= 15 else 6
        xs = x0 + (8 - w) // 2
        p.rect(xs, y, w, 1, C['skin'])
        p.put(xs if q else xs + w - 1, y, C['skinD'])
    if q:
        p.rect(x0, 8, 1, 4, C['hair']); p.put(x0 - 1, 11, C['skinD'])          # one sideburn, one ear (the near side)
        p.put(x0 + 8, 11, C['skin']); p.put(x0 + 8, 12, C['skinD'])            # the nose breaks the far edge
    else:
        p.rect(x0, 8, 1, 3, C['hair']); p.rect(x0 + 7, 8, 1, 3, C['hair'])
        p.put(x0 - 1, 11, C['skinD']); p.put(x0 + 8, 11, C['skinD'])
    ex1, ex2 = (x0 + 3, x0 + 6) if q else (x0 + 2, x0 + 5)
    p.rect(ex1 - 1, 9, 3, 1, C['brow']); p.rect(ex2 - 1, 9, 2 if q else 3, 1, C['brow'])
    if expr == 'joy':
        for ex in (ex1, ex2):
            p.put(ex - 1, 11, C['eye']); p.put(ex, 10, C['eye']); p.put(ex + 1, 11, C['eye'])
    elif expr == 'wince':
        # one eye screwed shut (a line, its brow pulled down onto it), the other open wide (Dec 31)
        p.rect(ex1 - 1, 9, 3, 1, C['skin']); p.rect(ex1 - 1, 10, 3, 1, C['brow']); p.rect(ex1 - 1, 11, 3, 1, C['eye'])
        p.rect(ex2, 10, 1, 2, C['eye'])
    elif expr == 'aim':
        p.rect(ex1, 11, 2, 1, C['eye']); p.rect(ex2, 10, 1, 2, C['eye'])
    else:
        p.rect(ex1, 10, 1, 2, C['eye']); p.rect(ex2, 10, 1, 2, C['eye'])
    nx = x0 + (5 if q else 3)
    p.rect(nx, 11, 2, 3, C['skinD'])
    p.put(x0 + (2 if q else 1), 13, C['cheek']); p.put(x0 + 6, 13, C['cheek'])
    m0 = x0 + (3 if q else 2)
    if expr in ('grin', 'joy', 'aim'):
        p.put(m0 - 1, 14, C['mouth']); p.put(m0 + 4, 14, C['mouth'])
        p.rect(m0, 15, 4, 1, C['teeth']); p.put(m0 - 1, 15, C['mouth']); p.put(m0 + 4, 15, C['mouth'])
        p.rect(m0, 16, 4, 1, C['skinD'])
    elif expr == 'hum':
        p.rect(m0, 15, 4, 1, C['mouth']); p.put(m0 - 1, 14, C['mouth']); p.put(m0 + 4, 14, C['mouth'])
    elif expr == 'sing':
        # the open "O" (as before), now with a full row of top teeth instead of a single tooth
        p.rect(m0 + 1, 14, 2, 3, C['mouth']); p.rect(m0 + 1, 14, 2, 1, C['teeth'])
    elif expr == 'wince':
        # a grimace: lips pulled wide over clenched teeth ("ooh, that smarts")
        p.rect(m0 - 1, 14, 6, 1, C['mouth']); p.rect(m0 - 1, 15, 6, 1, C['teeth']); p.put(m0 + 1, 15, C['mouth']); p.put(m0 + 3, 15, C['mouth'])
        p.rect(m0 - 1, 16, 6, 1, C['mouth'])
    p.rect(x0 + 2, 17, 4, 1, C['skinD'])


def kerchief(p, view):
    if view == 'back':
        p.rect(13, 18, 6, 2, C['kerchD']); return
    if view == 'side':
        p.rect(14, 18, 4, 2, C['kerch']); p.rect(18, 19, 2, 2, C['kerch']); p.put(19, 20, C['kerchD']); return
    dx = 1 if view == 'q' else 0
    p.rect(13 + dx, 18, 6, 2, C['kerch']); p.rect(18 + dx, 18, 1, 2, C['kerchD'])
    p.rect(15 + dx + dx, 20, 2, 2, C['kerch']); p.put(16 + dx + dx, 21, C['kerchD'])


def torso(p, view):
    """Shirt, piping, belt and buckle for each view."""
    if view == 'side':
        for y in range(19, 30):
            p.rect(13, y, 6, 1, C['shirt']); p.put(13, y, C['shirtD']); p.put(18, y, C['shirtL'])
        for i in range(3): p.put(16 + i, 21 + i // 2, C['pipe'])
        p.rect(13, 29, 6, 2, C['belt']); p.rect(13, 30, 6, 1, C['beltD']); p.rect(17, 29, 2, 2, C['buckle'])
        return
    for y in range(19, 30):
        p.rect(11, y, 10, 1, C['shirt'])
        if view == 'q':
            p.put(11, y, C['shirtD']); p.put(12, y, C['shirtD']); p.put(20, y, C['shirtL'])
        elif view == 'back':
            p.put(20, y, C['shirtD'])
        else:
            p.put(20, y, C['shirtD']); p.put(19, y, C['shirtD']); p.put(11, y, C['shirtL'])
    for i in range(5):
        # the white piping: a V across the yoke (on the back it's a V across the shoulder blades)
        p.put(11 + i, 21 + i // 2, C['pipe']); p.put(20 - i, 21 + i // 2, C['pipe'])
    if view != 'back':
        bx = 16 if view == 'q' else 15
        p.put(bx, 25, C['button']); p.put(bx, 27, C['button'])
    p.rect(11, 29, 10, 2, C['belt']); p.rect(11, 30, 10, 1, C['beltD'])
    if view != 'back':
        p.rect(15 if view == 'q' else 14, 29, 3, 2, C['buckle'])


def holsters(p, view, left_full=True, right_full=True):
    """Holsters on both hips (from the side: only the near one). *_full = the gun is still in it (grip showing)."""
    spots = {'front': [(9, left_full), (21, right_full)], 'q': [(10, left_full), (21, right_full)],
             'back': [(9, left_full), (21, right_full)], 'side': [(16, right_full)]}[view]
    for x, full in spots:
        p.rect(x, 30, 2, 5, C['holster']); p.put(x + 1, 34, C['holsterD'])
        if full:
            p.rect(x, 28, 2, 2, C['pearl']); p.put(x + 1, 29, C['gunL'])


def legs(p, view, wide=False, step=None):
    """step = None standing still, or 0–3 for the walk: 0 and 2 = the stride (feet apart), 1 and 3 = passing (the
    back foot lifted as it swings through). The far leg is drawn darker so the two read apart."""
    if view == 'side':
        if step is None:
            p.thick(15, 31, 14, 37, 3, C['pantsD']); p.thick(16, 31, 17, 37, 3, C['pants'])    # far leg, near leg
            p.rect(12, 37, 5, 2, C['bootD']); p.rect(15, 37, 6, 2, C['boot']); p.rect(15, 38, 6, 1, C['bootD'])
            p.put(14, 38, C['spur'])
            return
        # a long, confident stride: (foot x, lift) for the near leg and the far leg in each step
        near, far = [((20, 0), (11, 0)), ((16, 1), (15, 0)), ((11, 0), (20, 0)), ((15, 0), (16, 1))][step]
        for (fx, lift), pal in ((far, ('pantsD', 'bootD', 'bootD')), (near, ('pants', 'boot', 'bootD'))):
            p.thick(15.5, 31, fx, 37 - lift, 3, C[pal[0]])
            p.rect(fx - 2, 37 - lift, 6, 2, C[pal[1]]); p.rect(fx - 2, 38 - lift, 6, 1, C[pal[2]]); p.put(fx - 3, 38 - lift, C['spur'])
        return
    hipL, hipR = (13, 31), (18, 31)
    fL, fR = ((10.5, 38), (20.5, 38)) if wide else ((12.5, 38), (18.5, 38))
    if view == 'q':
        fL, fR = (fL[0] + 0.5, 38), (fR[0] + 1, 38)
    if step is not None:
        # walking towards / away from you: one foot lifts and comes in a little as it passes the other
        lift = [(0, 0), (2, 0), (0, 0), (0, 2)][step]
        fL = (fL[0] + (0.5 if lift[0] else 0), 38 - lift[0]); fR = (fR[0] - (0.5 if lift[1] else 0), 38 - lift[1])
        if view == 'q':                                        # turned: the stride also shows a little side to side
            dx = [-1, 0, 1, 0][step]; fL = (fL[0] + dx, fL[1]); fR = (fR[0] - dx, fR[1])
    for (hx, hy), (fx, fy) in ((hipL, fL), (hipR, fR)):
        p.thick(hx, hy, fx, fy - 1, 4, C['pants'], C['pantsD'])
        if view == 'back':
            p.rect(fx - 2, fy - 2, 4, 2, C['boot']); p.rect(fx - 2, fy - 1, 4, 1, C['bootD']); p.put(fx, fy - 1, C['spur'])
        else:
            p.rect(fx - 2, fy - 2, 5, 2, C['boot']); p.rect(fx - 2, fy - 1, 5, 1, C['bootD'])
            p.put(fx - 3, fy - 1, C['spur'])


def guitar_on_back(p, view, layer):
    """The guitar slung on his back. layer 'behind' is drawn before his body, 'front' (the strap) after it."""
    if view == 'front':
        if layer == 'behind':
            guitar_shape(p, 23, 27, 8, 4)                     # body behind his right hip, neck up past his left shoulder
        else:
            for i in range(10):                               # the strap across his chest, shoulder to hip
                p.put(12 + i * 0.9, 19 + i, C['strap']); p.put(13 + i * 0.9, 19 + i, C['strapL'])
    elif view == 'q':
        if layer == 'behind':
            guitar_shape(p, 9, 27, 21, 4)                     # turned: the body shows behind his back (our left)
        else:
            for i in range(9):
                p.put(19 - i * 0.8, 19 + i, C['strap'])
    elif view == 'side':
        if layer == 'behind':
            guitar_shape(p, 9, 27, 14, 5)                     # behind his back, the neck up behind his head
        else:
            p.thick(14, 19, 17, 28, 1, C['strap'])
    elif view == 'back':
        if layer == 'front':
            guitar_shape(p, 13, 27, 22, 6)                    # the whole guitar across his back
            for i in range(8): p.put(11 + i, 20 + i * 0.4, C['strap'])


def mirror(p, x, y, glint):
    """The little round hand mirror: a gold rim, pale glass and a glint (bright while he reads the man behind him)."""
    p.oval(x, y, 2.6, 2.6, C['mirror'], C['mirrorRim'])
    p.put(x - 1, y - 1, C['mirrorL'])
    if glint:
        for dx, dy in ((-4, -4), (4, -4), (0, -5), (5, 0)):
            p.put(x + dx, y + dy, C['mirrorL'])


# ---- the poses ----
# (view, pose, frames). Names: <view>_<pose><frame> (e.g. side_fire2), or <view>_<pose> for one frame.
FRAMES = [
    ('front', 'stand', 1), ('q', 'stand', 1), ('side', 'stand', 1), ('back', 'stand', 1),
    ('side', 'draw', 2), ('side', 'fire', 2), ('front', 'fire2', 2),
    ('q', 'mirror', 2), ('q', 'guitar', 3), ('side', 'twirl', 4), ('q', 'tip', 2),
    ('front', 'walk', 4), ('q', 'walk', 4), ('side', 'walk', 4), ('back', 'walk', 4),
    # facing left (Dec 31): not flipped copies; the guitar, strap and pouch are placed for his left side
    ('qL', 'stand', 1), ('sideL', 'stand', 1), ('qL', 'walk', 4), ('sideL', 'walk', 4), ('sideL', 'draw', 2),
    ('sideL', 'fire', 2), ('qL', 'mirror', 2), ('qL', 'tip', 2), ('qL', 'guitar', 3),
    # for "A Dozen Until You Drop" (Dec 31): strolling out of the saloon playing, then swinging the guitar onto his back
    ('q', 'guitarwalk', 4), ('q', 'swing', 2), ('qL', 'guitarwalk', 4),
    # coaching (Dec 31): a wince when you get shot, a thumbs-up when you win; and the duel's hand-on-the-grip pose
    ('front', 'wince', 1), ('front', 'thumbs', 1), ('front', 'grip', 1)]


def draw_core(view, pose, frame=0, expr=None, guitar=True):
    """One picture of his body for a right-facing (or front/back) view. guitar=False leaves the slung guitar out
    (the left-facing views add it back themselves, placed for his left side)."""
    p = Pix()
    e = expr or {'fire': 'aim', 'fire2': 'aim', 'mirror': 'aim', 'tip': ['grin', 'joy'][frame % 2],
                 'guitar': ['hum', 'sing', 'hum'][frame % 3], 'guitarwalk': ['sing', 'hum'][frame % 2],
                 'wince': 'wince', 'thumbs': 'joy', 'grip': 'aim'}.get(pose, 'grin')
    # playing = the guitar is in his hands, so it isn't drawn slung on his back (swing frame 0: lifting it over his shoulder)
    playing = pose in ('guitar', 'guitarwalk') or (pose == 'swing' and frame == 0)
    if not playing and guitar:
        guitar_on_back(p, view, 'behind')
    legs(p, view, wide=pose == 'fire2', step=frame % 4 if pose in ('walk', 'guitarwalk') else None)
    torso(p, view)
    inL = pose != 'fire2'
    inR = pose not in ('draw', 'fire', 'fire2', 'mirror', 'twirl') or (pose == 'draw' and frame == 0)
    holsters(p, view, inL, inR)
    if not playing and guitar:
        guitar_on_back(p, view, 'front')
    pouch(p, view, frame)
    kerchief(p, view)
    face(p, view, e)
    hat(p, view, up=[1, 3][frame % 2] if pose == 'tip' else 0)
    # ---- arms and props ----
    if pose == 'stand':
        if view == 'side':
            arm(p, 16, 20, 17, 28)
        elif view == 'q':
            arm(p, 11, 20, 10, 28); arm(p, 20, 20, 22, 28)
        else:
            arm(p, 10, 20, 8, 28); arm(p, 21, 20, 23, 28)
    elif pose == 'walk':
        # arms swing opposite to the legs (the hand on the side of the forward foot swings back)
        sw = [2, 0, -2, 0][frame % 4]
        if view == 'side':
            arm(p, 16, 20, 17 - sw, 28)
        elif view == 'q':
            arm(p, 11, 20, 10, 28 + sw * 0.5); arm(p, 20, 20, 22, 28 - sw * 0.5)
        else:
            arm(p, 10, 20, 8, 28 + sw * 0.5); arm(p, 21, 20, 23, 28 - sw * 0.5)
    elif pose == 'draw':
        # side view: 0 = hand on the grip (gun still holstered), 1 = the gun out and coming up
        if frame == 0:
            arm(p, 16, 20, 17, 28)
        else:
            arm(p, 16, 20, 20, 25); revolver(p, 20, 25, 'R')
    elif pose == 'fire':
        # side view: arm straight out at shoulder height, the gun level; frame 1 = the shot (flash, a little kick)
        k = frame % 2
        arm(p, 16, 20, 21, 21 - k); revolver(p, 21, 21 - k, 'R', flash=bool(k))
    elif pose == 'fire2':
        # front view: both guns pointed at you; frame 1 = both fire
        k = frame % 2
        arm(p, 11, 20, 11, 23, hand_too=False); arm(p, 20, 20, 20, 23, hand_too=False)
        hand(p, 11, 25); hand(p, 20, 25); revolver_front(p, 11, 23, flash=bool(k)); revolver_front(p, 20, 23, flash=bool(k))
    elif pose == 'mirror':
        # three-quarter: his near hand holds the mirror up in front of his face; his far hand points the gun back
        # over his shoulder (left, behind him); frame 1 = the shot
        # (both hands held out wide of his face, so neither arm covers it)
        p.thick(20, 20, 25, 17, 3, C['shirt'], C['shirtD']); arm(p, 25, 17, 26, 12); mirror(p, 27, 9, frame == 0)
        p.thick(11, 20, 7, 18, 3, C['shirt'], C['shirtD']); arm(p, 7, 18, 8, 13); revolver(p, 8, 13, 'L', flash=frame == 1)
    elif pose == 'guitar':
        # three-quarter: the guitar swung round to the front, strap over his shoulder, strumming
        guitar_shape(p, 19, 26, 5, 17)
        for i in range(7): p.put(13 + i, 19 + i * 0.3, C['strap'])
        arm(p, 11, 20, 7, 19)                                             # fretting hand on the neck
        arm(p, 20, 20, 20, 24 + (2 if frame % 2 else 0))                  # strumming hand over the sound hole
    elif pose == 'guitarwalk':
        # three-quarter: walking while he plays (the legs step as in the walk, the hands play as in 'guitar')
        guitar_shape(p, 19, 26, 5, 17)
        for i in range(7): p.put(13 + i, 19 + i * 0.3, C['strap'])
        arm(p, 11, 20, 7, 19)
        arm(p, 20, 20, 20, 24 + (2 if frame % 2 else 0))
    elif pose == 'swing':
        # three-quarter: 0 = he lifts the guitar by its neck up over his right shoulder; 1 = it's on his back, his
        # hand coming down off the strap
        if frame == 0:
            guitar_shape(p, 26, 17, 29, 3)                   # body at his shoulder, neck up and away (clear of his face)
            arm(p, 11, 20, 10, 28); arm(p, 20, 20, 25, 13)
        else:
            arm(p, 11, 20, 10, 28); arm(p, 20, 20, 21, 17)
    elif pose == 'wince':
        # front: you've been shot, and he winces for you: shoulders up, one hand flung up beside his face
        arm(p, 10, 20, 8, 28); arm(p, 21, 20, 25, 15)
    elif pose == 'thumbs':
        # front: you won: a big thumbs-up (fist out to his side, thumb sticking up)
        arm(p, 10, 20, 8, 28); arm(p, 21, 20, 25, 17)
        p.rect(25, 13, 1, 3, C['skin']); p.put(26, 13, C['skinD'])
    elif pose == 'grip':
        # front: his hand on the grip of his holstered gun, ready to draw (used by the duel's big-sprite men)
        arm(p, 10, 20, 8, 28); arm(p, 21, 20, 22, 29)
    elif pose == 'twirl':
        # side view: the gun spins round his trigger finger: right → down → left → up
        arm(p, 16, 20, 20, 25); revolver(p, 20, 25, 'RDLU'[frame % 4])
    elif pose == 'tip':
        # the arm bends at the elbow (out to the side) and the hand comes up to the hat brim
        up = [1, 3][frame % 2]
        arm(p, 11, 20, 10, 28); p.thick(20, 20, 24, 13, 3, C['shirt'], C['shirtD']); arm(p, 24, 13, 21, 6 - up)
    return p.im, e


def pouch(p, view, frame):
    """His mirror pouch: a small leather pouch on his belt (near hip). Its brass clasp catches the light on even
    frames, so the mirror is planted before the reveal in the introduction scene."""
    if view == 'back':
        return
    x = {'front': 18, 'q': 18, 'side': 14}[view]
    p.rect(x, 30, 2, 2, C['holster']); p.put(x, 30, C['holsterD'])
    p.put(x + 1, 30, C['mirrorL'] if frame % 2 == 0 else C['buckle'])


def guitar_left(p, view, layer):
    """The slung guitar for the LEFT-facing views. It still runs from his right shoulder to his left hip, so from his
    left side its body shows low at his near hip and only the headstock peeks up over his far shoulder; the strap
    crosses his chest the other way. (A plain mirror image would hang it off the wrong shoulder.)"""
    if view == 'side':
        if layer == 'behind':
            guitar_shape(p, 23, 29, 20, 3)                   # body low behind his near hip, headstock up past his hat
        else:
            p.thick(15, 20, 13, 29, 1, C['strap'])           # the strap down across his chest
    elif view == 'q':
        if layer == 'behind':
            guitar_shape(p, 22, 29, 10, 4)
        else:
            for i in range(9):
                p.put(13 + i * 0.8, 19 + i, C['strap'])


def draw(view, pose, frame=0, size=32, expr=None):
    """One frame. view: front | q | side | back, or qL | sideL for the left-facing three-quarter and side views."""
    if view.endswith('L'):
        base = view[:-1]
        body, e = draw_core(base, pose, frame, expr, guitar=False)
        body = body.transpose(Image.FLIP_LEFT_RIGHT)          # turn him round…
        p = Pix()
        slung = pose not in ('guitar', 'guitarwalk') and not (pose == 'swing' and frame == 0)   # not in his hands
        if slung:
            guitar_left(p, base, 'behind')                    # …then hang the guitar for his left side
        p.im.alpha_composite(body)
        if slung:
            guitar_left(p, base, 'front')
        im = p.im
    else:
        im, e = draw_core(view, pose, frame, expr)
    if pose in ('walk', 'guitarwalk') and frame % 2 == 1:
        # passing step: everything above the belt rises one pixel (the legs stay where they are)
        # (row 29, the belt's lower edge, stays where it was, so there's no gap between the belt and the legs)
        top = im.crop((0, 0, 32, 30)); im = im.copy(); im.paste((0, 0, 0, 0), (0, 0, 32, 29)); im.paste(top, (0, -1), top)
    return detail(im, e) if size == 64 else im


def detail(small, expr='grin', crisp_extra=(), glint=True):
    """The large sprite: twice the size, then a detail pass.
       1. where two colours meet, the half-pixel between them takes a blend of both (rounder curves); the face and
          the guns stay crisp;
       2. each eye gets ONE white reflection, on its top-left pixel (none when his eyes are shut). Version 1 put a
          white on every dark eye pixel, so narrowed or turned eyes looked like more than two eyes.
       (No outline round his silhouette: removed Dec 31, your note.)
       crisp_extra: more colours (RGBA tuples) that must never be blended, e.g. René's bandage stripes and his gold
       eyes, which went blurry when their pixels were averaged with their neighbours. glint=False skips the eye
       reflection (René's eyes are solid gold)."""
    big = small.resize((64, 80), Image.NEAREST)
    px, spx = big.load(), small.load()
    crisp = {hexc(C[k]) for k in ('mouth', 'teeth', 'eye', 'cheek', 'brow', 'skinD', 'hair', 'gun', 'gunD', 'gunL', 'pearl', 'flash', 'flashO')} | set(crisp_extra)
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
    if expr != 'joy' and glint:
        # group the dark eye pixels (rows 10–11 of the face) into eyes: pixels that touch belong to the same eye
        eye = hexc(C['eye'])
        pts = [(x, y) for y in (10, 11) for x in range(12, 22) if spx[x, y] == eye]
        groups = []
        for pt in pts:
            g = next((g for g in groups if any(abs(pt[0] - q[0]) <= 1 and abs(pt[1] - q[1]) <= 1 for q in g)), None)
            (g.append(pt) if g else groups.append([pt]))
        for g in groups:
            x, y = min(g, key=lambda q: (q[1], q[0]))          # the eye's top-left pixel
            px[x * 2, y * 2] = (255, 255, 255, 255)            # one white glint (a quarter of that big pixel)
    return big


def icon(big):
    """A 40x40 face icon from the large sprite (hat crown to kerchief) on a round gold badge."""
    crop = big.crop((12, 0, 52, 40))
    bg = Image.new('RGBA', (40, 40), (0, 0, 0, 0)); d = ImageDraw.Draw(bg)
    d.ellipse((0, 0, 39, 39), fill=hexc('#f2c94c'))
    bg.alpha_composite(crop)
    mask = Image.new('L', (40, 40), 0); ImageDraw.Draw(mask).ellipse((0, 0, 39, 39), fill=255)
    out = Image.new('RGBA', (40, 40), (0, 0, 0, 0)); out.paste(bg, (0, 0), mask)
    ImageDraw.Draw(out).ellipse((0, 0, 39, 39), outline=hexc('#7a4b22'), width=2)
    return out


def note(n):
    """A music note for his humming (♪ or ♫), 8x10."""
    p = Pix(8, 10)
    if n == 0:
        p.rect(1, 6, 3, 3, C['note']); p.rect(3, 0, 1, 7, C['note']); p.rect(4, 0, 2, 1, C['note']); p.put(5, 1, C['note'])
    else:
        p.rect(0, 6, 3, 3, C['note']); p.rect(5, 5, 3, 3, C['note']); p.rect(2, 1, 1, 6, C['note']); p.rect(7, 0, 1, 6, C['note']); p.rect(2, 0, 6, 2, C['note'])
    return p.im


LABEL = {'front_stand': 'front', 'q_stand': 'three-quarter', 'side_stand': 'side', 'back_stand': 'back',
         'side_draw1': 'hand on grip', 'side_draw2': 'draw', 'side_fire1': 'aim', 'side_fire2': 'fire',
         'front_fire21': 'both guns', 'front_fire22': 'both guns · bang', 'q_mirror1': 'mirror',
         'q_mirror2': 'mirror · bang', 'q_guitar1': 'hum', 'q_guitar2': 'sing', 'q_guitar3': 'strum',
         'side_twirl1': 'twirl 1', 'side_twirl2': 'twirl 2', 'side_twirl3': 'twirl 3', 'side_twirl4': 'twirl 4',
         'q_tip1': 'hat tip', 'q_tip2': 'hat tip · grin',
         **{f'{v}_walk{i}': f'{n} walk {i}' for v, n in (('front', 'front'), ('q', '¾'), ('side', 'side'), ('back', 'back')) for i in range(1, 5)}}

if __name__ == '__main__':
    for f in os.listdir(OUT):                                  # clear version 1's pictures
        if f.endswith('.png'):
            os.remove(os.path.join(OUT, f))
    names = []
    for view, pose, n in FRAMES:
        for fr in range(n):
            k = f'{view}_{pose}{fr + 1}' if n > 1 else f'{view}_{pose}'
            draw(view, pose, fr).save(os.path.join(OUT, f'baxter_{k}.png'))
            draw(view, pose, fr, 64).save(os.path.join(OUT, f'baxter_big_{k}.png'))
            names.append(k)
    icon(draw('front', 'stand', 0, 64)).save(os.path.join(OUT, 'baxter_icon.png'))
    icon(draw('front', 'stand', 0, 64, 'joy')).save(os.path.join(OUT, 'baxter_icon_joy.png'))
    icon(draw('front', 'stand', 0, 64, 'sing')).save(os.path.join(OUT, 'baxter_icon_talk.png'))
    for i in range(2):
        note(i).save(os.path.join(OUT, f'note{i + 1}.png'))
    # the two sheets, labelled
    try:
        F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
        T = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
    except Exception:
        F = T = ImageFont.load_default()
    cols = 11; cw, chh = 120, 190
    rows = -(-len(names) // cols)                                 # as many rows as the frames need
    sh = Image.new('RGBA', (cols * cw + 20, rows * chh + 70), (232, 207, 156, 255)); d = ImageDraw.Draw(sh)
    d.text((20, 14), 'Baxter Scruffs v2 · gameplay sprite, 32×40 (shown ×3)', font=T, fill=(58, 36, 20))
    for i, k in enumerate(names):
        im = Image.open(os.path.join(OUT, f'baxter_{k}.png')).resize((96, 120), Image.NEAREST)
        x = 20 + (i % cols) * cw; y = 60 + (i // cols) * chh
        sh.alpha_composite(im, (x + 4, y)); lab = LABEL.get(k, k); tw = d.textlength(lab, font=F)
        d.text((x + 52 - tw / 2, y + 128), lab, font=F, fill=(58, 36, 20))
    sh.save(os.path.join(OUT, 'sheet_small.png'))
    big = ['front_stand', 'q_stand', 'side_stand', 'back_stand', 'side_fire2', 'front_fire22', 'q_mirror1', 'q_mirror2', 'q_guitar2', 'q_tip2']
    sb = Image.new('RGBA', (5 * 180 + 260, 2 * 230 + 70), (232, 207, 156, 255)); d = ImageDraw.Draw(sb)
    d.text((20, 14), 'Large sprite, 64×80 (×2) · face icons, 40×40 (×3)', font=T, fill=(58, 36, 20))
    for i, k in enumerate(big):
        im = Image.open(os.path.join(OUT, f'baxter_big_{k}.png')).resize((128, 160), Image.NEAREST)
        x = 20 + (i % 5) * 180; y = 60 + (i // 5) * 230
        sb.alpha_composite(im, (x + 20, y)); lab = LABEL.get(k, k); tw = d.textlength(lab, font=F)
        d.text((x + 84 - tw / 2, y + 170), lab, font=F, fill=(58, 36, 20))
    for i, n in enumerate(['baxter_icon', 'baxter_icon_talk', 'baxter_icon_joy']):
        sb.alpha_composite(Image.open(os.path.join(OUT, n + '.png')).resize((120, 120), Image.NEAREST), (5 * 180 + 60, 60 + i * 150))
    sb.save(os.path.join(OUT, 'sheet_big.png'))
    print(len(names), 'frames')

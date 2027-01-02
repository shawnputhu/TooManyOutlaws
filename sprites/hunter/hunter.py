"""The bounty hunter (you), walking in 8 directions, in 4 poncho states (Jan 1).

Drawn to match the opening animation's hunter exactly (hero2 in src/legacy/062, intro v8): the brown hat with studs,
his face in shadow with only the eyes, the daughter's orange blanket over his face, the son's blue blanket at his neck,
the wife's red blanket as a cape with the baby's yellow blanket stitched on as a V, his slate jacket with the bandolier,
dark gloves, trousers, brown boots with spurs. Each frame is 48 × 70 with his feet on row 64, like hero2.

Directions (the way he faces): S (towards you), SE, E, NE, N (away), and their mirror images SW, W, NW.
Only S, SE, E, NE and N are drawn; the west-facing ones are flipped copies. Flipping swaps his left and right, so a
flipped frame uses the OTHER shoulder's poncho state (his left shoulder bare, facing east, becomes his left shoulder
bare facing west only if we draw "right bare" and flip). That keeps "left" and "right" meaning HIS left and right.

Poncho states: 'both'  = the cape covers both shoulders (and his arms);
               'lbare' = thrown back off his LEFT shoulder (that arm and side of his jacket show);
               'rbare' = thrown back off his RIGHT shoulder;
               'none'  = thrown back off both (the cape hangs behind him; arms, jacket and bandolier show).
Poses: 'stand', and 'walk' with 6 frames (contact, down, passing, contact, down, passing).
A head turn for the mirror glance: 'look' frames = walking/standing with his head turned towards the camera side.

Run:  python3 hunter.py    (writes hunter_<dir>_<state>_<pose>.png and hunter_sheet.png next to this file)
"""
import os, math
from PIL import Image

OUT = os.path.dirname(os.path.abspath(__file__))
W, H = 48, 70
# his colours (hero2's DZ_HC / HC)
C = dict(hat='#6e4420', hatD='#4a2c14', hatL='#8a5a2b', band='#2a1a10', stud='#c9a046', shade='#120c0a', eye='#f6f0e0',
         org='#e8862a', orgD='#b8641a', orgL='#f2a44a', blu='#2f5fa8', bluD='#1f4078', bluL='#4a7cc4',
         red='#b8261e', redD='#8a1a14', redL='#d8442e', redDD='#6a120e', yel='#f2c94c', yelD='#c9a02a', stitch='#fff1b0',
         sl='#36455a', slD='#283444', slL='#4a5c74', glove='#34363c', gloveD='#1e1f23', gloveL='#4a4d55',
         shirt='#2a3a34', pants='#3e4a44', pantsD='#2e3833', belt='#4a2c14', gold='#c9a046', boot='#6e4420', bootD='#4a2c14',
         spur='#c9ced4', strap='#4a2a12', bul='#e0b33a', hair='#2a1a10')


class Pix:
    """A 48 × 70 picture we paint pixel by pixel. put/rect ignore anything off the edge."""
    def __init__(self):
        self.im = Image.new('RGBA', (W, H)); self.px = self.im.load()

    def put(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < W and 0 <= y < H:
            self.px[x, y] = tuple(int(C[c][i:i + 2], 16) for i in (1, 3, 5)) + (255,) if c in C else c

    def rect(self, x, y, w, h, c):
        for yy in range(int(round(y)), int(round(y)) + int(h)):
            for xx in range(int(round(x)), int(round(x)) + int(w)):
                self.put(xx, yy, c)

    def hline(self, x0, x1, y, c):
        for x in range(int(round(x0)), int(round(x1)) + 1):
            self.put(x, y, c)


# ---------------------------------------------------------------- the walk cycle
def gait(frame, walking):
    """For walk frame 0–5: (a, b, lift_a, lift_b, bob, swing).
    a / b = how far each leg is forward (-1 … 1); lift = how far that boot is raised (px); bob = body up (-1) / down (+1);
    swing = arm swing (-1 … 1, opposite to the legs, as people walk)."""
    if not walking:
        return 0, 0, 0, 0, 0, 0
    p = frame / 6 * 2 * math.pi
    a = math.sin(p)
    lift_a = max(0, math.cos(p)) * 2 if a < 0.3 else 0           # a leg lifts while it swings forward
    lift_b = max(0, -math.cos(p)) * 2 if -a < 0.3 else 0
    bob = 0 if abs(a) > 0.8 else -1                                # lowest at the stride, up as the legs pass
    return a, -a, lift_a, lift_b, bob, -a


# ---------------------------------------------------------------- front (S) and back (N)
def front_back(p, back, state, frame, walking, look=0, turn=0):
    """Facing you (S) or away (N); turn = 1 makes it three-quarter (SE from the front, NE from the back): his head turns
    to screen-right, the body narrows on the far side, the cape's near side shows more. Built like hero2.
    Drawn back to front: the part of the cape thrown behind him, legs, jacket, bare arms, the cape on his covered
    side(s), the folds where it's thrown over a shoulder, the yellow V, gloves, head."""
    a, b, la, lb, bob, sw = gait(frame, walking)
    cx, y0 = 24 + turn, bob
    # which shoulders are bare, as seen on screen (facing you, his RIGHT is on screen-left; facing away, screen-right)
    bareL = (state in ('rbare', 'none')) if not back else (state in ('lbare', 'none'))
    bareR = (state in ('lbare', 'none')) if not back else (state in ('rbare', 'none'))
    top, bot = 23, 58
    sway = math.sin(frame / 6 * 2 * math.pi) * 1.2 if walking else 0
    def edges(y):
        f = (y - top) / (bot - top)
        half = round(12 + f * 5 + ((y - top) * -0.5 if y < 27 else 0))
        sh = sway * f
        return cx - half + sh - turn, cx + half + sh - turn * 2, f
    # 1. facing you with a shoulder bare: that side of the cape hangs BEHIND him (darker, it's the lining side),
    #    so it only shows outside his arm and body, flaring a little wider than when worn
    if not back and (bareL or bareR):
        for y in range(top + 1, bot + 1):
            x0, x1, f = edges(y)
            if bareL: p.hline(x0 - 1 - f * 2, cx, y + y0, 'redD'); p.put(x0 - 1 - f * 2, y + y0, 'redDD')
            if bareR: p.hline(cx, x1 + 1 + f * 2, y + y0, 'redD'); p.put(x1 + 1 + f * 2, y + y0, 'redDD')
        for x in range(cx - 18, cx + 19):
            if (bareL and x < cx) or (bareR and x >= cx):
                for k in range([2, 4, 1, 3, 2, 5, 1, 3][(x + frame) % 8]): p.put(x + sway, bot + 1 + k + y0, 'redDD')
    # 2. legs and boots (seen from the front a leg swinging forward lifts and shortens a little)
    for side, legf, lift in ((-1, a, la), (1, b, lb)):
        x = (17 if side < 0 else 25) + (turn if side > 0 else 0)
        up = round(lift + max(0, legf) * 1)
        p.rect(x, 48 + y0, 6, 10 - up, 'pants'); p.rect(x + (0 if side < 0 else 5), 48 + y0, 1, 10 - up, 'pantsD')
        p.rect(x - 1, 56 - up + y0, 7, 8, 'boot'); p.rect(x - 2, 63 - up + y0, 9, 2, 'bootD')
        p.put(x - 4 if side < 0 else x + 9, 62 - up + y0, 'spur')
    # 3. jacket, bandolier, belt, holsters
    t0, t1 = 16, 32 - turn * 2
    if not back:
        p.rect(t0, 28 + y0, t1 - t0, 20, 'sl'); p.rect(21 + turn, 28 + y0, 6 - turn, 19, 'shirt'); p.rect(t0, 28 + y0, 1, 20, 'slD'); p.rect(t1 - 1, 28 + y0, 1, 20, 'slD')
        for k in range(8):
            p.rect(18 + k * 2 - turn * (k // 4), 30 + k * 2 + y0, 2, 2, 'strap'); p.put(18 + k * 2 - turn * (k // 4), 30 + k * 2 + y0, 'bul')
        p.rect(t0, 45 + y0, t1 - t0, 3, 'belt'); p.rect(22 + turn, 45 + y0, 4, 3, 'gold')
        p.rect(14, 46 + y0, 3, 6, 'belt'); p.rect(t1 - 1, 46 + y0, 3, 6, 'belt'); p.rect(14, 46 + y0, 3, 2, 'glove'); p.rect(t1 - 1, 46 + y0, 3, 2, 'glove')
    else:
        p.rect(t0, 28 + y0, t1 - t0, 20, 'slD'); p.rect(t0, 45 + y0, t1 - t0, 3, 'belt')
    # 4. bare arms: the sleeve down his side and the glove, swinging with the walk
    def arm(xa, s, light):
        hy = 44 + y0 + round(s * 1.5)
        p.rect(xa, 26 + y0, 4, hy - 26 - y0, 'sl'); p.rect(xa, 26 + y0, 1, hy - 26 - y0, 'slL' if light else 'slD'); p.rect(xa + 3, 26 + y0, 1, hy - 26 - y0, 'slD')
        p.rect(xa, hy, 4, 4, 'glove'); p.rect(xa, hy, 4, 1, 'gloveL')
    if bareL: arm(12, sw, True)
    if bareR: arm(t1 + 1, -sw, False)
    # 5. the cape where it's worn: over the covered shoulder(s), down to a ragged hem (facing away it covers his back)
    for y in range(top, bot + 1):
        x0, x1, f = edges(y)
        if not back:
            if bareL and bareR: break
            if bareL: x0 = cx - 1
            if bareR: x1 = cx + 1
        else:
            if bareL and y < 46: x0 = max(x0, 15)
            if bareR and y < 46: x1 = min(x1, t1 + 1)
        p.hline(x0, x1, y + y0, 'red'); p.put(x0, y + y0, 'redD'); p.put(x1, y + y0, 'redD')
        if y % 5 == 2: p.hline(x0 + 2, min(x1 - 1, x0 + 2 + max(1, (x1 - x0) * 0.3)), y + y0, 'redL')
        if y % 7 == 4 and cx + 4 + sway * f < x1: p.hline(cx + 4 + sway * f, min(x1 - 1, cx + 4 + sway * f + max(1, (x1 - x0) * 0.25)), y + y0, 'redD')   # folds stay on the cape, never across a bare arm
    if not (not back and bareL and bareR):
        for x in range(cx - 17, cx + 18):
            if not back and ((bareL and x < cx - 1) or (bareR and x > cx + 1)): continue
            for k in range([2, 4, 1, 3, 2, 5, 1, 3][(x + frame) % 8]): p.put(x + sway, bot + 1 + k + y0, 'red' if x % 3 else 'redD')
    # 6. where the cape is thrown back over a shoulder: the fold of blanket lying on top of that shoulder
    if not back:
        for bare, xs in ((bareL, 11), (bareR, t1)):
            if bare:
                p.rect(xs, 22 + y0, 6, 4, 'red'); p.rect(xs, 22 + y0, 6, 1, 'redL'); p.rect(xs, 25 + y0, 6, 1, 'redD')
                p.rect(xs + 1, 23 + y0, 4, 1, 'yel')                        # a glimpse of the yellow V, folded over
    # 7. the yellow V on the worn cape
    for y in range(25, 37):
        k = (y - 25) / 11
        for xv in (cx - 11 + k * 11 - turn, cx + 11 - k * 11 - 2 - turn):
            if not back and ((bareL and xv < cx) or (bareR and xv > cx - 2)): continue
            p.rect(xv, y + y0, 3, 1, 'yel')
            if y % 2 == 0: p.put(xv - 1, y + y0, 'stitch'); p.put(xv + 3, y + y0, 'stitch')
            if y % 3 == 0: p.put(xv + 1, y + y0, 'yelD')
    # (Jan 2, Shawn's note: no glove shows on a covered side. The hand is under the poncho.)
    head(p, ('q' if turn else 'front') if not back else ('qback' if turn else 'back'), y0, look)


def head(p, view, y0, look=0):
    """His head: the blankets, the shadowed face with his eyes, the hat. view: front | back | q | qback | side.
    look = his head turned towards the camera (the mirror glance), for the side and 3/4 views."""
    if view == 'front':
        p.rect(15, 21 + y0, 18, 4, 'blu'); p.hline(15, 32, 21 + y0, 'bluL')
        for k in range(5): p.hline(19 + k, 28 - k, 25 + k + y0, 'blu')
        p.rect(16, 17 + y0, 16, 5, 'org'); p.hline(16, 31, 17 + y0, 'orgL'); p.hline(16, 31, 21 + y0, 'orgD')
        for k in range(4): p.hline(19 + k, 28 - k, 22 + k + y0, 'org')
        p.rect(17, 12 + y0, 14, 5, 'shade')
        p.rect(19, 14 + y0, 3, 1, 'eye'); p.rect(20, 15 + y0, 2, 1, 'eye'); p.rect(26, 14 + y0, 3, 1, 'eye'); p.rect(26, 15 + y0, 2, 1, 'eye')
        hat(p, 0, y0, 'front')
    elif view == 'back':
        p.rect(15, 21 + y0, 18, 3, 'blu'); p.rect(17, 17 + y0, 14, 4, 'org'); p.rect(18, 16 + y0, 4, 1, 'orgD'); p.rect(17, 12 + y0, 14, 6, 'hair')
        hat(p, 0, y0, 'back')
    elif view in ('q', 'side'):
        # turned to screen-right: the face and the blanket's point move forward (right), the back of the head shows
        fx = 4 if view == 'q' else 6                                # how far the face has turned to screen-right
        if look: fx -= 3                                           # turning his head back towards the camera
        p.rect(16 + fx // 2, 21 + y0, 16, 4, 'blu'); p.hline(16 + fx // 2, 31 + fx // 2, 21 + y0, 'bluL')
        p.rect(16 + fx // 2, 17 + y0, 15, 5, 'org'); p.hline(16 + fx // 2, 30 + fx // 2, 17 + y0, 'orgL'); p.hline(16 + fx // 2, 30 + fx // 2, 21 + y0, 'orgD')
        p.rect(31 + fx // 2, 18 + y0, 2, 3, 'org')                  # the blanket's point over his nose
        p.rect(17 + fx // 2, 12 + y0, 14, 5, 'shade')
        if fx < 6:
            p.rect(19 + fx, 14 + y0, 3, 1, 'eye'); p.rect(20 + fx, 15 + y0, 2, 1, 'eye')          # near eye
            if fx <= 3: p.rect(26 + fx, 14 + y0, 2, 1, 'eye')                                       # far eye, narrower
        else:
            p.rect(27, 14 + y0, 2, 1, 'eye'); p.put(27, 15 + y0, 'eye')                           # profile: one eye
        # (Jan 2) the back of his head: his hair fills right up to his face and tucks into the orange blanket, which wraps
        # all the way round, like the blue one under it. (It used to hang there as a separate dark strip.)
        h0, h1 = 17, 17 + fx // 2
        p.rect(h0, 12 + y0, h1 - h0, 5, 'hair'); p.rect(h0 - 1, 13 + y0, 1, 3, 'hair')
        p.rect(h0, 17 + y0, h1 - h0, 5, 'org'); p.hline(h0, h1, 17 + y0, 'orgL'); p.hline(h0, h1, 21 + y0, 'orgD'); p.put(h0, 18 + y0, 'orgD'); p.put(h0, 19 + y0, 'orgD')
        p.rect(h0 - 1, 21 + y0, h1 - h0 + 1, 4, 'blu'); p.hline(h0 - 1, h1, 21 + y0, 'bluL'); p.rect(h0 - 1, 22 + y0, 1, 3, 'bluD')
        hat(p, fx, y0, view)
    elif view == 'qback':
        # from behind, turned to screen-right: the back of his head, and at its right edge a sliver of the shadowed
        # face and the orange blanket's point as he looks ahead
        p.rect(15, 21 + y0, 18, 3, 'blu'); p.rect(17, 17 + y0, 14, 4, 'org'); p.rect(29, 17 + y0, 4, 4, 'org'); p.rect(32, 18 + y0, 1, 2, 'orgD')
        p.rect(17, 12 + y0, 14, 6, 'hair'); p.rect(29, 13 + y0, 3, 4, 'shade')                     # just the edge of his shadowed face (no eye: it must read as his back)
        hat(p, 2, y0, 'qback')


def hat(p, fx, y0, view):
    """The brown hat: a pinched crown with a studded band and a wide brim. fx = shift towards where he faces."""
    c0 = 17 + (fx // 2 if view in ('q', 'side') else 0)
    p.rect(c0, 3 + y0, 14, 8, 'hat'); p.rect(c0 + 1, 2 + y0, 12, 1, 'hat'); p.rect(c0 + 2, 1 + y0, 4, 1, 'hat'); p.rect(c0 + 8, 1 + y0, 4, 1, 'hat')
    p.rect(c0 + 6, 2 + y0, 2, 1, 'hatD'); p.rect(c0, 3 + y0, 2, 8, 'hatL'); p.rect(c0 + 12, 3 + y0, 2, 8, 'hatD')
    p.rect(c0, 8 + y0, 14, 2, 'band')
    if view in ('front', 'q', 'side'):
        for s in (2, 6, 10): p.put(c0 + s, 8 + y0, 'stud')
    if view == 'side':
        b0, b1 = 9, 45                                             # in profile the brim reaches further forward
    elif view == 'q':
        b0, b1 = 7, 43
    else:
        b0, b1 = 6, 41
    p.rect(b0, 10 + y0, b1 - b0 + 1, 2, 'hat'); p.rect(b0 - 2, 9 + y0, 3, 1, 'hat'); p.rect(b1, 9 + y0, 3, 1, 'hat')
    p.rect(b0 - 3, 8 + y0, 2, 1, 'hat'); p.rect(b1 + 2, 8 + y0, 2, 1, 'hat'); p.rect(b0, 12 + y0, b1 - b0 + 1, 1, 'hatD'); p.rect(b0 + 2, 10 + y0, 10, 1, 'hatL')


# ---------------------------------------------------------------- side (E) and three-quarter (SE, NE)
def side(p, state, frame, walking, q=None, look=0):
    """Facing screen-right. q = None for the pure side view (E); 'front' for SE (three-quarter towards you);
    'back' for NE (three-quarter away). We see his RIGHT side (the near side) in all three."""
    a, b, la, lb, bob, sw = gait(frame, walking)
    y0 = bob
    near_bare = state in ('rbare', 'none')                         # the near (right) shoulder bare?
    far_bare = state in ('lbare', 'none')
    stride = 4 if q is None else 2                                 # legs spread wider in pure profile
    # the far leg first (behind), then the near leg
    for legf, lift, near in ((b, lb, False), (a, la, True)):
        x = (22 if q is None else 21) + legf * stride + (1 if near else -1); wide = 7 if q is None else 5      # thicker legs in profile, to match the wider body
        up = round(lift)
        col, colD = ('pants', 'pantsD') if near else ('pantsD', 'pantsD')
        p.rect(x, 48 + y0, wide, 10 - up, col); p.rect(x + wide - 1, 48 + y0, 1, 10 - up, colD)
        p.rect(x, 56 - up + y0, wide + 1, 8, 'boot' if near else 'bootD'); p.rect(x, 63 - up + y0, wide + 3, 2, 'bootD')
        p.put(x - 1, 62 - up + y0, 'spur')
    # torso: narrower in profile; the bandolier shows on the chest side (right)
    t0, t1 = (17, 33) if q is None else (17, 31)               # (Jan 2: the profile was too thin, and left a gap under the blue blanket)
    p.rect(t0, 28 + y0, t1 - t0, 20, 'sl'); p.rect(t0, 28 + y0, 1, 20, 'slD')
    if q is None: p.rect(t0 + 2, 25 + y0, t1 - t0 - 3, 1, 'slL'); p.rect(t0 + 1, 26 + y0, t1 - t0 - 1, 2, 'sl')   # his shoulders and collar, up to the blue blanket
    if q != 'back':
        for k in range(5): p.rect(t1 - 8 + k * 1.2, 30 + k * 3 + y0, 2, 2, 'strap'); p.put(t1 - 8 + k * 1.2, 30 + k * 3 + y0, 'bul')
    p.rect(t0, 45 + y0, t1 - t0, 3, 'belt'); p.rect(t0 + 3, 46 + y0, 3, 6, 'belt'); p.rect(t0 + 3, 46 + y0, 3, 2, 'glove')   # holster on his near hip
    # the far arm (behind his body) when that shoulder is bare
    if far_bare and q is not None:
        hx = t1 - 1 + round(-sw * 2)
        p.rect(t1 - 3, 27 + y0, 3, 16, 'slD'); p.rect(hx - 1, 43 + y0, 3, 3, 'gloveD')
    # the cape: hangs from the shoulders down his back, flaring out behind him (to the left); with the near shoulder
    # covered it also wraps his near side and arm; thrown back, it only hangs behind
    top, bot = 23, 58
    sway = math.sin(frame / 6 * 2 * math.pi + 1) * 1.5 if walking else 0
    for y in range(top, bot + 1):
        f = (y - top) / (bot - top)
        back_edge = 18 - f * 7 - (f * f * 3 if walking else 0) + sway * f - (2 if q == 'back' else 0)
        if q is None: back_edge = 16 - f * 7 - (f * f * 2 if walking else 0) + sway * f + (1 if y < 25 else 0)
        front_edge = (t1 + 1 + f * 2) if not near_bare else (t0 + 4 - f * 1)
        if q is None and not near_bare: front_edge = t1 + min(1, (y - top) * 0.5) + f * 2     # a rounded shoulder, meeting the blue blanket
        if q == 'front' and not near_bare: front_edge = t1 + f * 3
        if q == 'back': front_edge = t1 + 1 if not near_bare else t0 + 6
        p.hline(back_edge, front_edge, y + y0, 'red'); p.put(back_edge, y + y0, 'redD')
        if not near_bare: p.put(front_edge, y + y0, 'redD')
        if y % 5 == 2: p.hline(back_edge + 2, back_edge + 5, y + y0, 'redL')
        if y % 6 == 3: p.hline(front_edge - 5, front_edge - 3, y + y0, 'redD')
    for x in range(int(18 - 10 + sway), int((t1 + 3) if not near_bare else t0 + 3)):
        d = [2, 4, 1, 3, 2, 5, 1, 3][(x + frame) % 8]
        for k in range(d): p.put(x, bot + 1 + k + y0, 'red' if x % 3 else 'redD')
    # the yellow V: on his back in profile / three-quarter back, a slash of it at the shoulder when covered in front
    for y in range(25, 37):
        k = (y - 25) / 11
        if q in (None, 'back'):
            xv = (17 + k * 7) if q is None else 14 + k * 6
            p.rect(xv, y + y0, 3, 1, 'yel')
            if y % 2 == 0: p.put(xv - 1, y + y0, 'stitch')
        if q == 'front' and not near_bare:
            xv = 20 + k * 7
            p.rect(xv, y + y0, 3, 1, 'yel')
            if y % 2 == 0: p.put(xv + 3, y + y0, 'stitch')
    # the near arm: on top of everything when bare (swinging); under the poncho, and not seen, when covered
    if near_bare:
        hx = (25 if q is None else 23) + round(sw * 3); sx0 = hx - round(sw * 3) - 1      # sx0 = his shoulder
        for yy in range(26, 43):
            xx = sx0 + (hx - sx0) * (yy - 27) / 16
            p.rect(xx, yy + y0, 4, 1, 'sl'); p.put(xx, yy + y0, 'slL')
        p.rect(hx, 43 + y0, 4, 4, 'glove'); p.rect(hx, 43 + y0, 4, 1, 'gloveL')
    head(p, 'side' if q is None else ('q' if q == 'front' else 'qback'), y0, look)


# ---------------------------------------------------------------- one frame
def frame_img(d, state, pose, fr, look=0):
    """d = S, SE, E, NE, N, SW, W, NW. West-facing frames are east-facing ones flipped, drawn with the other shoulder's state."""
    flip = d in ('SW', 'W', 'NW')
    if flip:
        d = {'SW': 'SE', 'W': 'E', 'NW': 'NE'}[d]
        state = {'lbare': 'rbare', 'rbare': 'lbare'}.get(state, state)
    p = Pix(); walking = pose == 'walk'
    if d == 'S': front_back(p, False, state, fr, walking, look)
    elif d == 'N': front_back(p, True, state, fr, walking, look)
    elif d == 'E': side(p, state, fr, walking, None, look)
    elif d == 'SE': front_back(p, False, state, fr, walking, look, turn=2)
    elif d == 'NE': front_back(p, True, state, fr, walking, look, turn=2)
    im = p.im
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


DIRS = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW']
STATES = ['both', 'lbare', 'rbare', 'none']

if __name__ == '__main__':
    n = 0
    for d in DIRS:
        for st in STATES:
            frame_img(d, st, 'stand', 0).save(os.path.join(OUT, f'hunter_{d}_{st}_stand.png')); n += 1
            for fr in range(6):
                frame_img(d, st, 'walk', fr).save(os.path.join(OUT, f'hunter_{d}_{st}_walk{fr + 1}.png')); n += 1
            if d in ('E', 'W', 'SE', 'SW'):                          # the mirror glance: head turned to the camera
                frame_img(d, st, 'walk', 0, look=1).save(os.path.join(OUT, f'hunter_{d}_{st}_look.png')); n += 1
    # a contact sheet: rows = direction × state, columns = stand + 6 walk frames
    sheet = Image.new('RGBA', (7 * W, len(DIRS) * len(STATES) * H), (232, 207, 156, 255))
    for i, d in enumerate(DIRS):
        for j, st in enumerate(STATES):
            r = i * len(STATES) + j
            sheet.alpha_composite(frame_img(d, st, 'stand', 0), (0, r * H))
            for fr in range(6): sheet.alpha_composite(frame_img(d, st, 'walk', fr), ((fr + 1) * W, r * H))
    sheet.save(os.path.join(OUT, 'hunter_sheet.png'))
    print(n, 'frames')

"""Baxter's shack yard (Dec 31): the backdrop for Baxter's dueling lessons, as real pixel art.

One 320×180 picture, drawn pixel by pixel and shown at 3× (960×540) with smoothing off. Baxter himself is NOT in it
(the page draws his sprite on the porch so he can move). Everything is placed to suit the duel: the horizon is at
y 63 (the duel's 190 ÷ 3) and the yard in front is open, because the lesson men stand there.

What's in it, and why:
  * the shack: weathered planks, a rusty tin roof, a curtained window, a door, a porch with a rocking chair, his guitar
    case, a water barrel and René's bandage roll on the step (René keeps coming back);
  * a laundry line from the shack to a pole: shirts and a string of drying bandages;
  * a hitching post; a cactus; stones; grass tufts at the foot of every post;
  * the wanted-poster board: a little roof, a WANTED header, four posters with faces, nail heads, bullet holes;
  * the duel hints: bullet holes in the fence and board, shot bottles on the fence posts (some broken), a chalk tally of
    wins on the shack wall, dented hats hung on nails, two worn standing spots ten paces apart, shell casings in the
    dirt, and a "NO DUELS BEFORE NOON" sign.

Run:  python3 shack.py   (writes shack_yard.png next to this file)
"""
import os, random
from PIL import Image

W, H, HY = 320, 180, 63              # picture size and the horizon row
OUT = os.path.dirname(os.path.abspath(__file__))
rnd = random.Random(7)               # fixed seed: the same "random" grain and tufts every run
im = Image.new('RGBA', (W, H))
px = im.load()


def hx(c):
    """'#rrggbb' → an (r,g,b,255) colour."""
    return (int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16), 255)


def put(x, y, c):
    """Set one pixel (ignored off the picture)."""
    if 0 <= x < W and 0 <= y < H:
        px[x, y] = hx(c) if isinstance(c, str) else c


def rect(x, y, w, h, c):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            put(xx, yy, c)


def hline(x0, x1, y, c):
    for x in range(x0, x1 + 1):
        put(x, y, c)


def dither(x, y, w, h, c1, c2):
    """A checkerboard of two colours: how pixel art fakes a blend between bands."""
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            put(xx, yy, c1 if (xx + yy) % 2 else c2)


# ---- a tiny 3×5 pixel font, only the letters the signs need ----
FONT = {'N': ['1001', '1101', '1011', '1001', '1001'], 'O': '111101101101111', 'D': '110101101101110', 'U': '101101101101111',
        'E': '111100110100111', 'L': '100100100100111', 'S': '111100111001111', 'B': '110101110101110',
        'F': '111100110100100', 'R': '110101110101101', 'W': '101101101111101', 'A': '010101111101101',
        'T': '111010010010010', ' ': '000000000000000'}


def text(x, y, s, c):
    """Write s in the pixel font. A glyph is a 15-character string (3×5) or a list of 5 rows for a wider letter."""
    for ch in s:
        g = FONT[ch]
        rows = g if isinstance(g, list) else [g[i:i + 3] for i in range(0, 15, 3)]
        for yy, row in enumerate(rows):
            for xx, b in enumerate(row):
                if b == '1':
                    put(x + xx, y + yy, c)
        x += len(rows[0]) + 1


# ---------------------------------------------------------------- sky, sun, mesas
SKY = ['#4f9ad0', '#62a9da', '#78b8e2', '#90c6e8', '#a9d3ec', '#c2e0ef', '#d8ebf0']
band = HY // len(SKY) + 1
for i, c in enumerate(SKY):
    rect(0, i * band, W, band, c)
    if i + 1 < len(SKY):
        dither(0, (i + 1) * band - 1, W, 1, c, SKY[i + 1])     # a dithered seam between bands
for y in range(-9, 10):                                         # the sun, with a one-pixel pale ring
    for x in range(-9, 10):
        d = x * x + y * y
        if d <= 64: put(262 + x, 14 + y, '#fff8d8')
        elif d <= 81: put(262 + x, 14 + y, '#fbe9b0')
MESA, MESAD, MESAL = '#c48a5a', '#a46e44', '#d8a070'


def mesa(x0, w, h):
    """A flat-topped mesa: steep sides, a lit left face, a ledge line."""
    top = HY - h
    for x in range(x0, x0 + w):
        k = min(x - x0, x0 + w - 1 - x)
        y0 = top + max(0, 6 - k) * 2 if k < 6 else top
        for y in range(y0, HY):
            put(x, y, MESAL if k < 3 and x - x0 < w // 2 else MESA)
    hline(x0 + 6, x0 + w - 7, top + h // 2, MESAD)


mesa(-4, 70, 30); mesa(52, 100, 22); mesa(210, 80, 36); mesa(282, 50, 24)

# ---------------------------------------------------------------- the ground
GROUND = ['#e0c088', '#dab680', '#d4ac78', '#cca270', '#c49868', '#bc8e60']
gb = (H - HY) // len(GROUND) + 1
for i, c in enumerate(GROUND):
    rect(0, HY + i * gb, W, gb, c)
    if i + 1 < len(GROUND):
        dither(0, HY + (i + 1) * gb - 1, W, 1, c, GROUND[i + 1])
for _ in range(700):                                            # pebbles and dirt speckle
    x, y = rnd.randrange(W), rnd.randrange(HY + 2, H)
    put(x, y, rnd.choice(['#b08a5a', '#e8cc98', '#a8804e']))
# wagon ruts running off towards the horizon
for y in range(HY + 4, H):
    k = (y - HY) / (H - HY)
    for x in (int(150 - k * 70), int(170 + k * 70)):
        put(x, y, '#b8905e'); put(x + 1, y, '#c49a68')


def tuft(x, y, big=False):
    """A grass tuft: a few blades, darker at the root."""
    for dx, h in ((-2, 2), (-1, 3), (0, 4 if big else 3), (1, 3), (2, 2)):
        for k in range(h):
            put(x + dx + (1 if k == h - 1 and dx > 0 else -1 if k == h - 1 and dx < 0 else 0), y - k,
                '#4a7a34' if k == 0 else '#6a9a44' if k < h - 1 else '#8ab454')


# ---------------------------------------------------------------- the fence along the horizon
FN, FND = '#8a5a2b', '#6e4420'
for x in range(0, W, 12):
    rect(x, 56, 2, 9, FN); put(x, 56, '#a8743f'); put(x + 1, 64, FND)
    tuft(x + 1, 65)
hline(0, W - 1, 58, FN); hline(0, W - 1, 61, FND)
for x in (31, 77, 129, 158, 292):                               # bullet holes in the rails
    put(x, 58, '#2b1d14'); put(x + 1, 58, '#c49a68')
# bottles on posts: two whole, the rest shot off with broken necks
for x, whole in ((24, True), (36, False), (48, True), (60, False), (96, False), (108, True)):
    if whole:
        rect(x, 51, 2, 5, '#4a8a5a'); put(x, 50, '#4a8a5a'); put(x, 52, '#9ad0a8')
    else:
        rect(x, 54, 2, 2, '#4a8a5a'); put(x + 1, 53, '#4a8a5a'); put(x, 53, '#9ad0a8')
for x in (40, 63, 99):                                          # glass glints in the dirt below
    put(x, 67, '#9ad0a8')

# ---------------------------------------------------------------- the shack (planks x 160–250, porch floor y 100; Baxter stands at x 200–232,
# so the busy details are kept clear of him)
SX0, SX1, SB, WH = 146, 264, 100, 54          # Dec 31: bigger (was 90 × 37), so it suits Baxter's size: the walls are
                                               # 54 px tall (his sprite is 40) and the door is taller than he is
PL = ['#8a5a2b', '#7a4b22', '#946434', '#82532a']
for i, y in enumerate(range(SB - WH, SB)):
    c = PL[(i // 3) % 4]
    hline(SX0, SX1, y, c)
    if i % 3 == 2: hline(SX0, SX1, y, '#5a3a1c')               # the gap between planks
for _ in range(90):                                             # wood grain and knots
    x, y = rnd.randrange(SX0, SX1), rnd.randrange(SB - WH, SB)
    put(x, y, '#6e4420')
# the tin roof: corrugated, with rust streaks, overhanging the walls
RT = SB - WH - 16
for y in range(RT, SB - WH + 1):
    for x in range(SX0 - 8, SX1 + 9):
        put(x, y, '#6b727c' if x % 3 else '#8a9098')
for x in range(SX0 - 8, SX1 + 9, 9):
    for y in range(RT + 4, SB - WH + 1):
        if rnd.random() < 0.6: put(x, y, '#a8603a')
hline(SX0 - 8, SX1 + 8, RT, '#9aa0a8'); hline(SX0 - 8, SX1 + 8, SB - WH + 1, '#4a5058')
rect(SX0, SB - WH + 2, SX1 - SX0 + 1, 2, '#3a2414')            # the shadow under the eaves
# the door (left), taller than Baxter, with panels and a brass knob
rect(164, SB - 42, 17, 42, '#3a2414'); rect(165, SB - 41, 15, 41, '#4a2e1a')
for y in (SB - 30, SB - 14): hline(165, 179, y, '#3a2414')
rect(167, SB - 39, 11, 7, '#56361e'); rect(167, SB - 27, 11, 11, '#56361e')
put(177, SB - 21, '#e0b33a'); put(177, SB - 20, '#a88020')
# the window (right of where Baxter stands), curtained, with a crack
rect(238, SB - 40, 20, 18, '#3a2414'); rect(239, SB - 39, 18, 16, '#2b3a44'); hline(239, 256, SB - 31, '#3a2414'); rect(247, SB - 39, 1, 16, '#3a2414')
rect(239, SB - 39, 4, 16, '#c0392b'); rect(253, SB - 39, 4, 16, '#c0392b'); rect(239, SB - 39, 18, 2, '#8e2a20')
put(245, SB - 37, '#cfe6f2'); put(246, SB - 36, '#cfe6f2'); put(248, SB - 35, '#cfe6f2')
hline(237, 258, SB - 22, '#946434')                             # the sill
# the chalk tally of wins on the wall, above where he stands: groups of five (four strokes and a slash)
tx = 184
for grp in range(4):
    for k in range(4):
        for y in range(SB - 50, SB - 45): put(tx + k * 2, y, '#efe8d8')
    for k in range(8): put(tx + k, SB - 46 - k // 2, '#efe8d8')
    tx += 10
for k in range(2):
    for y in range(SB - 50, SB - 45): put(tx + k * 2, y, '#efe8d8')
# dented hats on nails, losers' hats (above the window)
for x, c in ((238, '#2b2622'), (249, '#e8862a')):
    put(x + 3, SB - 50, '#cfd6dc')
    rect(x + 1, SB - 49, 5, 3, c); hline(x, x + 6, SB - 46, c); put(x + 3, SB - 49, '#1a1714')   # the dent
# the porch: floor boards, posts with grass at their feet, a step
rect(SX0 - 8, SB, SX1 - SX0 + 17, 3, '#a8743f'); hline(SX0 - 8, SX1 + 8, SB + 3, '#6e4420')
for x in range(SX0 - 8, SX1 + 9, 5): put(x, SB, '#946434')
for x in (SX0 - 6, SX1 + 4):
    rect(x, SB - WH, 2, WH, '#6e4420'); put(x, SB - WH, '#8a5a2b'); tuft(x + 1, SB + 5, True)
rect(196, SB + 3, 18, 2, '#946434'); hline(196, 213, SB + 5, '#6e4420')                         # the step
# René's bandage roll on the step, its tail unwound
rect(209, SB + 1, 3, 2, '#e8e2d0'); put(210, SB + 1, '#b8b09a'); hline(212, 215, SB + 2, '#e8e2d0')
# the rocking chair (left end of the porch)
for y in range(SB - 17, SB - 3): put(149, y, '#3e2812'); put(150, y, '#5a3a1c')            # tall back
for y in range(SB - 16, SB - 5, 3): hline(151, 154, y, '#6e4420')                                # back slats
rect(150, SB - 6, 9, 2, '#6e4420'); hline(150, 158, SB - 6, '#8a5a2b')                           # seat
for y in range(SB - 9, SB - 4): put(158, y, '#5a3a1c')                                          # arm post
hline(152, 158, SB - 9, '#6e4420')                                                              # armrest
for y in range(SB - 4, SB - 1): put(151, y, '#3e2812'); put(157, y, '#3e2812')                 # legs
for x in range(147, 161): put(x, SB - 1 - (1 if x in (147, 160) else 0), '#3e2812')            # curved rocker
# the guitar case leaning by the door
for y in range(SB - 18, SB):
    w = 3 if y < SB - 10 else 4
    hline(184, 184 + w, y, '#2b1d14'); put(184, y, '#4a3020')
put(185, SB - 14, '#c9a046'); put(186, SB - 3, '#c9a046')
# the water barrel at the right end, with hoops and a dipper
rect(272, SB - 9, 9, 13, '#7a4b22'); rect(273, SB - 9, 2, 13, '#946434')
for y in (SB - 7, SB + 2): hline(272, 280, y, '#4a5058')
hline(272, 280, SB - 10, '#3a2414'); put(278, SB - 12, '#cfd6dc'); put(279, SB - 11, '#cfd6dc')
tuft(276, SB + 5)

# ---------------------------------------------------------------- the laundry line (shack → a pole at x 300)
rect(312, 74, 2, 30, '#6e4420'); tuft(313, 104, True)
for x in range(SX1 + 5, 313):
    k = (x - SX1 - 5) / (312 - SX1 - 5)
    put(x, int(70 + k * 5 + 4 * (1 - (2 * k - 1) ** 2)), '#d8d0b8')


def line_y(x):
    k = (x - SX1 - 5) / (312 - SX1 - 5)
    return int(70 + k * 5 + 4 * (1 - (2 * k - 1) ** 2))


for x0, c, cd in ((274, '#e8862a', '#c06a1a'), (288, '#efe8d8', '#c8c0aa')):   # René's orange shirt and a white one
    y = line_y(x0 + 4) + 1
    rect(x0, y, 9, 7, c); rect(x0 - 2, y, 2, 3, c); rect(x0 + 9, y, 2, 3, c); hline(x0, x0 + 8, y + 6, cd)
    put(x0 + 1, y - 1, '#6e4420'); put(x0 + 7, y - 1, '#6e4420')                                 # pegs
for x in range(300, 311, 3):                                                                    # strips of drying bandage
    y = line_y(x) + 1
    for k in range(5 + (x % 2)): put(x, y + k, '#e8e2d0' if k % 3 else '#b8b09a')

# ---------------------------------------------------------------- the wanted-poster board (x 36–76)
BX0, BX1, BB = 36, 77, 96
for x in (BX0 + 3, BX1 - 4):
    rect(x, BB - 30, 2, 30, '#6e4420'); put(x + 1, BB - 1, '#5a3a1c'); tuft(x + 1, BB + 1, True)
rect(BX0, BB - 34, BX1 - BX0 + 1, 22, '#8a5a2b')
for y in range(BB - 33, BB - 12, 4): hline(BX0, BX1, y, '#7a4b22')
rect(BX0 - 2, BB - 37, BX1 - BX0 + 5, 3, '#6e4420'); hline(BX0 - 2, BX1 + 2, BB - 37, '#946434')   # its little roof
rect(BX0, BB - 13, BX1 - BX0 + 1, 1, '#5a3a1c')
text(BX0 + 9, BB - 33 + 0, 'WANTED', '#f2e6c8')
for i, (x, y) in enumerate(((BX0 + 2, BB - 26), (BX0 + 12, BB - 25), (BX0 + 22, BB - 27), (BX0 + 32, BB - 25))):
    rect(x, y, 8, 11, '#f2e6c8'); rect(x, y + 10, 8, 1, '#d8c8a0')
    face = ['#c0392b', '#2f5fa8', '#7a4ab0', '#e8862a'][i]
    rect(x + 2, y + 2, 4, 1, '#3a2414')                                     # hat
    rect(x + 2, y + 3, 4, 3, '#e8b48a'); put(x + 3, y + 4, '#2b1d14'); put(x + 5, y + 4, '#2b1d14')
    rect(x + 2, y + 6, 4, 2, face); hline(x + 1, x + 6, y + 9, '#8a7a5a')  # shirt, a line of reward text
    put(x + 4, y, '#cfd6dc')                                                # nail
    if i == 3: hline(x, x + 7, y + 3, '#c0392b'); put(x + 1, y + 2, '#c0392b')   # René's poster: struck through, "caught"
for x, y in ((BX0 + 11, BB - 16), (BX0 + 30, BB - 15), (BX1 - 2, BB - 28)):    # bullet holes in the board
    put(x, y, '#2b1d14'); put(x + 1, y + 1, '#a8743f')

# ---------------------------------------------------------------- the NO DUELS BEFORE NOON sign (on a stake)
rect(94, 82, 2, 16, '#6e4420'); tuft(95, 98)
rect(80, 75, 34, 13, '#a8743f'); rect(80, 75, 34, 1, '#c49060'); rect(80, 87, 34, 1, '#6e4420')
text(82, 76, 'NO DUELS', '#3a2414')
text(85, 82, 'BEFORE', '#3a2414'); put(110, 84, '#2b1d14')                   # a bullet hole through the corner
# ("NOON" didn't fit beside BEFORE at this size, so it hangs on a little board underneath)
rect(85, 89, 22, 7, '#946434'); text(87, 90, 'NOON', '#3a2414')

# ---------------------------------------------------------------- the hitching post (left of the shack)
rect(118, 88, 2, 15, '#6e4420'); rect(132, 88, 2, 15, '#6e4420'); rect(117, 88, 18, 2, '#8a5a2b')
put(126, 90, '#c49a68'); put(126, 91, '#c49a68'); tuft(119, 104); tuft(133, 104)

# ---------------------------------------------------------------- the cactus, stones, tufts
CG, CGD, CGL = '#4a8a4a', '#336633', '#6aaa5a'
rect(287, 104, 5, 22, CG); rect(287, 104, 1, 22, CGL); rect(291, 104, 1, 22, CGD)
rect(281, 110, 6, 3, CG); rect(281, 104, 3, 7, CG); rect(292, 114, 5, 3, CG); rect(295, 108, 3, 7, CG)
for y in range(106, 124, 4): put(289, y, '#d8e8a0')                          # spines
tuft(289, 127, True)
for x, y, r in ((140, 110, 3), (154, 117, 2), (268, 127, 4), (20, 140, 4), (310, 160, 3)):
    for yy in range(-r, 1):
        for xx in range(-r - 1, r + 2):
            if xx * xx / (r + 1) ** 2 + yy * yy / r ** 2 <= 1:
                put(x + xx, y + yy, '#a88a6a' if yy < -r // 2 else '#8a6e52')
for _ in range(26):
    tuft(rnd.randrange(4, W - 4), rnd.randrange(HY + 44, H - 2))   # (below the props, so none lands on the board or the shack)

# ---------------------------------------------------------------- duel hints in the yard
# two worn standing spots, ten paces apart, scuffed into the dirt
for cx in (110, 210):
    for yy in range(-3, 4):
        for xx in range(-9, 10):
            if xx * xx / 81 + yy * yy / 9 <= 1 and rnd.random() < 0.8:
                put(cx + xx, 136 + yy, '#b08a5a' if rnd.random() < 0.7 else '#a8804e')
    put(cx - 3, 136, '#987040'); put(cx + 3, 136, '#987040')                     # bootheel dents
for i in range(10):                                                              # pace marks between them
    put(118 + i * 9 + 4, 138, '#a8804e')
# spent shell casings near each spot
for x, y in ((100, 141), (104, 144), (122, 132), (198, 140), (219, 142), (224, 131), (160, 150)):
    put(x, y, '#e0b33a'); put(x + 1, y, '#a88020')

im.save(os.path.join(OUT, 'shack_yard.png'))
print('shack_yard.png', im.size)

"""Close-up art for "A Dozen Until You Drop" (Dec 31, rev. 4): the faces and eyes cuts.

Before, these cuts blew the small 32×40 sprites up 4–6 times, so a face was a dozen giant blocks. These are drawn at
the scene's own pixel size (the 320×180 canvas, shown at 3×), so a close-up has as much detail as the rest:

  face_challenger.png / face_challenger_squint.png   160×180: the challenger's face filling the left half of cut 11:
        flat black hat, sideburns, scowling brows, eyes (open or narrowed), the thick moustache, the mad frown,
        stubble. (The page adds the sweat drops, which move.)
  head_baxter.png    160×180: the back of Baxter's head for the right half of cut 11 (he's already turned his back,
        so we never see his face): the tall cream hat pulled low, the brim, his hair, the red kerchief's knot,
        the guitar neck behind his shoulder.
  eyes_challenger.png / eyes_challenger_squint.png   320×64: cut 12's top strip, his brows and eyes.
  eyes_baxter.png / eyes_baxter_blink.png   200×52: Baxter's eyes, for the little mirror in cut 12.

Drawn with flat polygons and ellipses (no smoothing, so every edge is a clean pixel edge), then hand-placed shading
bands and highlights.  Run:  python3 dozen_closeups.py
"""
import os
from PIL import Image, ImageDraw

OUT = os.path.dirname(os.path.abspath(__file__))
# the challenger's colours (the same as his sprite: sprites/outlaw/outlaw.py)
SK, SKD, SKDD, SKL = '#f0b48a', '#cf8f66', '#b0704e', '#f8cca4'
HAIR, HAT, HATD, HATL, BAND = '#2b1d14', '#2b2622', '#1a1714', '#4a423b', '#8a5a2b'
MOUTH, STUB, WHITE, IRIS = '#5a1e16', '#b88468', '#f4f0e6', '#2b1d14'
# Baxter's (sprites/baxter/baxter.py)
BHAT, BHATD, BHATL, BBAND = '#efe2c0', '#c9b88e', '#fff6dc', '#6e4420'
BHAIR, BSKIN, BSKIND, KER, KERD, SHIRT, SHIRTD = '#5a3a1c', '#f0b48a', '#cf8f66', '#c0392b', '#8e2a20', '#6aaee0', '#3a7ab8'
GUIT, GUITD = '#c47a3a', '#8a4a1c'


def face(squint):
    """The challenger's face, 160×180 (transparent outside him)."""
    im = Image.new('RGBA', (160, 180)); d = ImageDraw.Draw(im)
    # head and jaw: a long oval running off the bottom, ears at the sides
    d.ellipse([22, 20, 138, 230], fill=SK)
    d.ellipse([14, 82, 32, 114], fill=SKD); d.ellipse([128, 82, 146, 114], fill=SKD)          # ears
    d.ellipse([18, 88, 28, 108], fill=SKDD); d.ellipse([132, 88, 142, 108], fill=SKDD)
    # shading: the right side of his face is in shade (light from the upper left), a lighter cheek on the left
    d.pieslice([22, 20, 138, 230], 300, 60, fill=SKD); d.ellipse([34, 96, 62, 124], fill=SKL)
    d.rectangle([22, 20, 138, 44], fill=SKD)                                                   # under the brim: shadow
    # sideburns: thick, from under the hat down past the ears
    d.polygon([(24, 36), (40, 36), (42, 96), (38, 124), (30, 112)], fill=HAIR); d.polygon([(136, 36), (120, 36), (118, 96), (122, 124), (130, 112)], fill=HAIR)
    # brows: heavy and slanted down to the nose (the scowl)
    d.polygon([(42, 58), (76, 70), (76, 77), (42, 66)], fill=HAIR); d.polygon([(118, 58), (84, 70), (84, 77), (118, 66)], fill=HAIR)
    # eyes: whites with a dark iris; narrowed = thin slanted slits
    for cx, inner in ((60, 1), (100, -1)):
        if squint:
            pts = [(cx - 13, 82 - 2 * inner), (cx + 13, 82 + 2 * inner), (cx + 13, 86 + 2 * inner), (cx - 13, 86 - 2 * inner)]
            d.polygon(pts, fill=WHITE); d.rectangle([cx - 3, 82, cx + 3, 86], fill=IRIS)
            d.line([pts[0], pts[1]], fill=HAIR, width=2)                                       # the lid pressed down
        else:
            d.ellipse([cx - 13, 78, cx + 13, 92], fill=WHITE); d.ellipse([cx - 5, 79, cx + 5, 91], fill=IRIS)
            d.rectangle([cx - 3, 81, cx - 2, 82], fill=WHITE)                                  # one glint
            d.line([(cx - 13, 79), (cx + 13, 79)], fill=SKDD, width=2)                         # the upper lid
    # nose: a long shaded wedge, the tip and nostrils
    d.polygon([(76, 78), (84, 78), (90, 118), (70, 118)], fill=SKD); d.polygon([(76, 78), (79, 78), (74, 116), (70, 118)], fill=SKL)
    d.ellipse([66, 110, 94, 126], fill=SKD); d.ellipse([70, 116, 77, 122], fill=SKDD); d.ellipse([83, 116, 90, 122], fill=SKDD)
    # the thick moustache, drooping at the ends
    d.polygon([(46, 136), (60, 126), (80, 128), (100, 126), (114, 136), (112, 146), (100, 138), (80, 140), (60, 138), (48, 146)], fill=HAIR)
    for x in range(52, 110, 6): d.line([(x, 130), (x - 2, 138)], fill='#3a2a1e')               # hair strands
    # the mad frown: a short dark mouth turned down at the corners
    d.polygon([(66, 152), (94, 152), (100, 160), (96, 160), (92, 156), (68, 156), (64, 160), (60, 160)], fill=MOUTH)
    # stubble over the jaw and chin (a dotted texture, skipping the mouth)
    for y in range(140, 180, 3):
        for x in range(34 + (y % 2) * 2, 128, 5):
            if not (58 <= x <= 102 and 148 <= y <= 162) and im.getpixel((x, y))[3]:
                d.point((x, y), fill=STUB)
    # the hat: a flat crown cut off by the top of the frame, a band, and a stiff brim
    d.rectangle([20, 0, 140, 22], fill=HAT); d.rectangle([20, 14, 140, 22], fill=BAND); d.rectangle([20, 0, 40, 14], fill=HATL)
    d.rectangle([0, 22, 160, 34], fill=HAT); d.rectangle([0, 30, 160, 34], fill=HATD); d.line([(0, 22), (160, 22)], fill=HATL)
    return im


def head_baxter():
    """The back of Baxter's head, 160×180: the tall cream hat pulled low, his hair, the kerchief's knot, his shoulders,
    the guitar's neck behind him."""
    im = Image.new('RGBA', (160, 180)); d = ImageDraw.Draw(im)
    # the guitar neck, slung across his back (behind everything else)
    d.polygon([(128, 40), (140, 44), (60, 180), (46, 180)], fill=GUITD); d.polygon([(130, 40), (136, 42), (58, 180), (52, 180)], fill=GUIT)
    d.rectangle([124, 26, 144, 42], fill=GUITD)                                                 # the headstock
    for y in (30, 36): d.rectangle([121, y, 124, y + 2], fill='#d8d0c0'); d.rectangle([144, y, 147, y + 2], fill='#d8d0c0')   # tuning pegs
    # shoulders and collar: his blue shirt
    d.polygon([(6, 180), (20, 140), (60, 128), (100, 128), (140, 140), (154, 180)], fill=SHIRT)
    d.polygon([(6, 180), (20, 140), (40, 134), (30, 180)], fill=SHIRTD); d.polygon([(154, 180), (140, 140), (120, 134), (130, 180)], fill=SHIRTD)
    d.line([(20, 140), (60, 128), (100, 128), (140, 140)], fill='#ffffff', width=2)             # the white piping
    # neck and the red kerchief, knotted at the back
    d.rectangle([60, 100, 100, 132], fill=BSKIND); d.rectangle([60, 100, 100, 108], fill=BSKIN)
    d.polygon([(54, 118), (106, 118), (100, 132), (60, 132)], fill=KER)
    d.ellipse([72, 120, 88, 134], fill=KERD); d.polygon([(76, 132), (84, 132), (92, 158), (80, 150), (68, 158)], fill=KER)   # the knot and its two tails
    # hair below the hat: brown, a little untidy at the nape
    d.ellipse([44, 66, 116, 118], fill=BHAIR)
    for x in range(50, 112, 7): d.polygon([(x, 106), (x + 5, 106), (x + 2, 116)], fill=BHAIR)
    d.ellipse([40, 84, 52, 104], fill=BSKIND); d.ellipse([108, 84, 120, 104], fill=BSKIND)       # the backs of his ears
    # the tall cream hat, pulled low: a pinched crown, a dark band, and the wide brim curled up at the sides
    d.polygon([(42, 64), (50, 8), (66, 0), (94, 0), (110, 8), (118, 64)], fill=BHAT)
    d.polygon([(42, 64), (50, 8), (60, 2), (58, 64)], fill=BHATL); d.polygon([(118, 64), (110, 8), (102, 4), (104, 64)], fill=BHATD)
    d.line([(80, 0), (80, 30)], fill=BHATD, width=2)                                             # the crease down the crown
    d.rectangle([42, 50, 118, 62], fill=BBAND)
    d.polygon([(0, 58), (12, 64), (40, 70), (80, 72), (120, 70), (148, 64), (160, 58), (160, 66), (146, 76), (120, 80), (80, 82), (40, 80), (14, 76), (0, 66)], fill=BHAT)
    d.polygon([(0, 66), (14, 76), (40, 80), (80, 82), (120, 80), (146, 76), (160, 66), (160, 70), (146, 80), (120, 84), (80, 86), (40, 84), (14, 80), (0, 70)], fill=BHATD)
    return im


def eyes_challenger(squint):
    """320×64: his brows and eyes, big (cut 12's top strip)."""
    im = Image.new('RGBA', (320, 64)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 320, 64], fill=SK); d.rectangle([0, 0, 320, 10], fill=SKD)              # forehead, shadow from the brim
    d.rectangle([0, 0, 22, 64], fill=HAIR); d.rectangle([298, 0, 320, 64], fill=HAIR)            # sideburns at the edges
    d.polygon([(150, 18), (170, 18), (178, 64), (142, 64)], fill=SKD); d.polygon([(150, 18), (156, 18), (148, 64), (142, 64)], fill=SKL)   # the bridge of his nose
    d.polygon([(40, 12), (138, 26), (138, 36), (40, 22)], fill=HAIR); d.polygon([(280, 12), (182, 26), (182, 36), (280, 22)], fill=HAIR)   # the scowling brows
    for cx, inner in ((90, 1), (230, -1)):
        if squint:
            pts = [(cx - 38, 40 - 4 * inner), (cx + 38, 40 + 4 * inner), (cx + 38, 46 + 4 * inner), (cx - 38, 46 - 4 * inner)]
            d.polygon(pts, fill=WHITE); d.rectangle([cx - 9, 40, cx + 9, 46], fill=IRIS); d.line([pts[0], pts[1]], fill=HAIR, width=3)
        else:
            d.ellipse([cx - 38, 34, cx + 38, 58], fill=WHITE); d.ellipse([cx - 14, 35, cx + 14, 57], fill=IRIS)
            d.rectangle([cx - 8, 39, cx - 5, 42], fill=WHITE); d.line([(cx - 38, 36), (cx + 38, 36)], fill=SKDD, width=3)
    return im


def eyes_baxter(blink):
    """200×52: Baxter's eyes (for the little mirror): the cream brim's shadow, his brows, his eyes (or a blink)."""
    im = Image.new('RGBA', (200, 52)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 200, 52], fill=BSKIN); d.rectangle([0, 0, 200, 8], fill=BHATD); d.rectangle([0, 8, 200, 12], fill=BSKIND)
    d.polygon([(94, 14), (106, 14), (112, 52), (88, 52)], fill=BSKIND)                           # his long nose
    d.polygon([(22, 18), (78, 16), (80, 22), (22, 24)], fill=BHAIR); d.polygon([(178, 18), (122, 16), (120, 22), (178, 24)], fill=BHAIR)   # brows, relaxed (he's confident)
    for cx in (52, 148):
        if blink:
            d.line([(cx - 20, 36), (cx + 20, 36)], fill=IRIS, width=3)
        else:
            d.ellipse([cx - 20, 28, cx + 20, 44], fill=WHITE); d.ellipse([cx - 8, 28, cx + 8, 44], fill=IRIS)
            d.rectangle([cx - 4, 31, cx - 2, 33], fill=WHITE)
    return im


def pixel_pass(im, edge='#3a2014'):
    """Make the flat shapes read as pixel art: (1) a one-pixel dark outline round the figure (where it meets
    transparency); (2) a dithered seam where light and shaded skin meet, so the shading steps in a checker pattern
    instead of a hard vector edge."""
    px = im.load(); W, H = im.size; src = im.copy().load()
    rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    E = rgb(edge); pairs = [(rgb(SK), rgb(SKD)), (rgb(SKD), rgb(SKDD)), (rgb(BHAT), rgb(BHATD)), (rgb(SHIRT), rgb(SHIRTD))]
    for y in range(H):
        for x in range(W):
            c = src[x, y]
            if c[3] == 0: continue
            if any(0 <= x + dx < W and 0 <= y + dy < H and src[x + dx, y + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) and 0 < y < H - 1:
                px[x, y] = E; continue
            for a_, b_ in pairs:                                   # dither one pixel into the neighbouring shade
                if c == a_ and (x + y) % 2 == 0 and any(0 <= x + dx < W and src[x + dx, y][:3] == b_[:3] for dx in (1, -1)):
                    px[x, y] = b_
    return im


if __name__ == '__main__':
    pixel_pass(face(False)).save(os.path.join(OUT, 'face_challenger.png')); pixel_pass(face(True)).save(os.path.join(OUT, 'face_challenger_squint.png'))
    pixel_pass(head_baxter()).save(os.path.join(OUT, 'head_baxter.png'))
    eyes_challenger(False).save(os.path.join(OUT, 'eyes_challenger.png')); eyes_challenger(True).save(os.path.join(OUT, 'eyes_challenger_squint.png'))
    eyes_baxter(False).save(os.path.join(OUT, 'eyes_baxter.png')); eyes_baxter(True).save(os.path.join(OUT, 'eyes_baxter_blink.png'))
    print('close-ups written')

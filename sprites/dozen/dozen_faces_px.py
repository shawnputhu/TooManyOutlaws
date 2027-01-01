"""Close-up sprites for "A Dozen 'Til You Drop" (Jan 1, rev. 5): cuts 11 (their faces) and 12 (their eyes).

Rev. 4 drew these as smooth filled shapes at full size, which read as vector art. These are real sprite art: small
pixel grids (40 × 45 for a face, shown 4× so it fills half of the 320 × 180 shot), every pixel placed on purpose,
a few shades per material (a light, a base, a shade, a deep shade) with dithered steps between them, and no outlines
(the edge of each shape is its own darkest shade). Nothing is drawn big and then shrunk, or drawn small and
smoothed: what's here is exactly what's on screen, just 4× bigger.

Each sprite is built in two layers:
  1. the big shapes (hat, head, neck) laid down row by row from lists of where each row starts and stops;
  2. the face (brows, eyes, nose, moustache, mouth, cheeks) placed pixel by pixel from small text maps, where each
     letter is one pixel of a named colour and '.' leaves the pixel as it was.

Outputs (in this folder, copied to the Review Hub's hn/dozen/):
  px_face_challenger.png  40×45   the challenger, scowling (cut 11, left half)
  px_face_baxter.png      40×45   Baxter from the FRONT, his long confident grin (cut 11, right half)
  px_eyes_challenger.png / px_eyes_challenger_squint.png   80×16   his brows and eyes (cut 12, the top strip)
  px_eyes_baxter.png / px_eyes_baxter_blink.png            50×14   Baxter's eyes in the little mirror: confident,
                                                                    almost smiling (cut 12)
Run:  python3 dozen_faces_px.py
"""
import os
from PIL import Image

OUT = os.path.dirname(os.path.abspath(__file__))

# ---- colours: each letter is one named colour (the same colours as the characters' game sprites) ----
PAL = {
    # skin (shared): light, base, shade, deep shade, rosy cheek, stubble
    'L': '#f8cca4', 'S': '#f0b48a', 's': '#cf8f66', 'd': '#b0704e', 'O': '#e8907a', 'u': '#c08466',
    # the challenger: black hat (light, base, dark), brown band, black hair, eye white, dark iris, mouth, purple shirt
    'h': '#4a423b', 'K': '#2b2622', 'k': '#1a1714', 'B': '#8a5a2b', 'b': '#5e3c1c', 'H': '#2b1d14', 'G': '#463024',
    'W': '#f4f0e6', 'w': '#cfc6b4', 'I': '#2b1d14', 'M': '#5a1e16', 'm': '#8a3a2a', 'P': '#5a3a8a', 'p': '#3e2766',
    # Baxter: cream hat (highlight, base, shade, deep), brown band, brown hair, teeth, red kerchief, blue shirt
    'v': '#fff6dc', 'C': '#efe2c0', 'c': '#c9b88e', 'e': '#a8966c', 'N': '#6e4420', 'R': '#5a3a1c', 'r': '#3e2612',
    'T': '#fbf7ee', 't': '#ddd3c0', 'X': '#c0392b', 'x': '#8e2a20', 'Q': '#6aaee0', 'q': '#3a7ab8',
}


def rgb(hexs):
    return tuple(int(hexs[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


class Px:
    """A pixel grid being painted: w × h, each cell a colour letter or None (see-through)."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.g = [[None] * w for _ in range(h)]

    def put(self, x, y, c):
        """One pixel (ignored outside the grid)."""
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[y][x] = c

    def get(self, x, y):
        return self.g[y][x] if 0 <= x < self.w and 0 <= y < self.h else None

    def rows(self, y0, spans, c):
        """Fill row y0, y0+1, ... from a list of (x0, x1) spans (inclusive): the outline of a big shape, row by row."""
        for i, (a, b) in enumerate(spans):
            for x in range(a, b + 1):
                self.put(x, y0 + i, c)

    def recolour(self, test, c):
        """Repaint every pixel where test(x, y, current letter) is true (used for the shading bands)."""
        for y in range(self.h):
            for x in range(self.w):
                if self.g[y][x] is not None and test(x, y, self.g[y][x]):
                    self.g[y][x] = c

    def stamp(self, x0, y0, art):
        """Place a small text map at (x0, y0): each letter one pixel, '.' = leave what's there, ' ' = make see-through."""
        for j, line in enumerate(art.strip('\n').split('\n')):
            for i, ch in enumerate(line):
                if ch == '.':
                    continue
                self.put(x0 + i, y0 + j, None if ch == ' ' else ch)

    def save(self, name):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for y in range(self.h):
            for x in range(self.w):
                if self.g[y][x]:
                    im.putpixel((x, y), rgb(PAL[self.g[y][x]]))
        im.save(os.path.join(OUT, name))
        return im


def checker(x, y):
    """The dither pattern: every other pixel, offset each row (a 50/50 mix of two shades)."""
    return (x + y) % 2 == 0


# =====================================================================================================================
# The challenger (40 × 45): flat-crowned black hat, black sideburns, brows crashing down, narrowed eyes, a thick
# moustache over a mad frown, stubble, his purple shirt. Light comes from the upper left.
# =====================================================================================================================
def challenger():
    p = Px(40, 45)
    # -- head: a long face with a square jaw (rows 12–40), ears either side, neck, shoulders --
    p.rows(12, [(9, 30)] * 4 + [(8, 31)] * 20 + [(9, 30), (9, 30), (10, 29), (11, 28), (12, 27), (14, 25)], 'S')
    for y in range(19, 27):                      # ears
        p.put(6, y, 's'); p.put(7, y, 'S'); p.put(32, y, 'S'); p.put(33, y, 's')
    for y in range(21, 25):
        p.put(7, y, 'd'); p.put(32, y, 'd')
    p.rows(41, [(14, 25), (13, 26)], 's')         # neck (in the jaw's shadow)
    p.rows(43, [(4, 35), (2, 37)], 'P')           # shoulders: his purple shirt
    p.stamp(14, 42, 'pp..........pp\n.pppp....pppp.\n')   # the collar's shadow
    # -- shading: the right side of his face turns away from the light: shade, then deep shade at the edge; a
    #    dithered column where they meet, so it's a soft turn and not a hard stripe --
    face = lambda x, y, c: c == 'S' and 12 <= y <= 40
    p.recolour(lambda x, y, c: face(x, y, c) and (x >= 27 or (x == 26 and checker(x, y))), 's')
    p.recolour(lambda x, y, c: c == 's' and 12 <= y <= 40 and (x >= 30 or (x == 29 and checker(x, y))), 'd')
    p.recolour(lambda x, y, c: face(x, y, c) and y >= 36, 's')                          # under the jaw
    p.recolour(lambda x, y, c: c == 'S' and 12 <= y <= 14, 'd')                          # the brim's shadow
    # -- stubble: dithered darker skin over the jaw and chin, thicker lower down --
    p.recolour(lambda x, y, c: c in 'Ss' and 33 <= y <= 40 and (checker(x, y) if y >= 36 else (x * 3 + y * 5) % 7 == 0) and not (15 <= x <= 24 and y <= 34), 'u')   # sparse higher up, thicker at the chin
    # -- black hair: sideburns down to the ear lobes, tapering; a fringe under the brim --
    for y in range(12, 29):
        w = 3 if y < 24 else 2 if y < 27 else 1
        for i in range(w):
            p.put(8 + i + (y >= 24), y, 'H'); p.put(31 - i - (y >= 24), y, 'H')
    p.stamp(9, 12, 'HHGHH..............GHHHH')
    # -- the face, pixel by pixel (x 10–29, y 16–36) --
    p.stamp(10, 16, '''
....................
..HHH..........HHH..
..GHHHH......HHHHG..
.....HHHH..HHHH.....
...sWWWIH..HIWWWs...
...dsWWIs..sIWWsd...
....ddss....ssdd....
..LL......s.........
..LLL.....s.........
..LL......s.........
..........ss........
.........LSs........
........d.SS.d......
.....HHHHHHHHHHH....
...HHHGHHHHHHHGHHH..
...HH..HHHHHHHH..HH.
...H....mMMMMm....H.
.......M......M.....
......M........M....
''')
    # -- the hat: flat crown with a light left side and a dark right, the brown band, the wide brim --
    p.rows(0, [(10, 29)] * 9, 'K')
    p.recolour(lambda x, y, c: c == 'K' and y <= 8 and x <= 12, 'h')
    p.recolour(lambda x, y, c: c == 'K' and y <= 8 and x >= 27, 'k')
    p.stamp(15, 0, 'kkkkkkkkkk')                  # the crease along the top
    p.rows(6, [(10, 29)] * 2, 'B'); p.rows(8, [(10, 29)], 'b')
    p.stamp(12, 6, 'h.....h.....h')               # stitching on the band
    p.rows(9, [(3, 36), (0, 39), (1, 38)], 'K')
    p.stamp(3, 9, 'hhhhhhhhhhhhh')                # the brim's lit top edge, on the left
    p.rows(11, [(1, 38)], 'k')                    # its underside
    return p


def challenger_eyes(squint):
    """His brows and eyes, 80 × 16, for the top strip of cut 12 (the same face, closer)."""
    p = Px(80, 16)
    p.rows(0, [(0, 79)] * 16, 'S')
    p.recolour(lambda x, y, c: x >= 60 or (x == 59 and checker(x, y)), 's')   # the right side in shade
    p.recolour(lambda x, y, c: c == 's' and (x >= 74 or (x == 73 and checker(x, y))), 'd')
    p.recolour(lambda x, y, c: y <= 1, 'd')                                     # the brim's shadow along the top
    for y in range(16):                                                         # sideburns at both edges
        for x in range(4 - y // 6):
            p.put(x, y, 'H'); p.put(79 - x, y, 'H')
    brows = '''
.......HHHH..................................................HHHH.......
.......GHHHHHHH......................................HHHHHHHHG.........
..........HHHHHHHHH..............................HHHHHHHHH............
................HHHHHH......................HHHHHH.....................
....................HHH....................HHH.........................
'''
    p.stamp(4, 2, brows)
    if not squint:
        eyes = '''
.........ddsWWWWWWWIIIs..............sIIIWWWWWWWsdd....
........dsWWWWWWWWIIIIIs............sIIIIIWWWWWWWWsd...
.........dssWWWWWWWIIIss............ssIIIWWWWWWWssd....
...........ddsssssssssd..............dssssssssssdd.....
'''
    else:   # narrowed to slits: the lids nearly shut, a glint of iris
        eyes = '''
.........ddsssssssssssss.............sssssssssssssdd...
........dssIIIIIIIIIIIIIs...........sIIIIIIIIIIIIIssd..
..........ddssssssssssdd.............ddssssssssssdd....
...............................................
'''
    p.stamp(8, 7, eyes)
    p.stamp(38, 11, 's\ns\ns\nss\n')                                            # the top of the nose
    p.stamp(36, 5, 'd.......d\n.d.....d.\n')                                    # the furrow between the brows
    return p


# =====================================================================================================================
# Baxter from the front (40 × 45): the tall cream hat, brown hair sticking out, a long face, the big easy grin with
# all his teeth, rosy cheeks, his red kerchief and blue shirt. Confident: he already knows how this ends.
# =====================================================================================================================
def baxter():
    p = Px(40, 45)
    # -- head: long and narrow (rows 15–41), rounded at the chin --
    p.rows(15, [(12, 27)] * 2 + [(11, 28)] * 19 + [(11, 28), (12, 27), (12, 27), (13, 26), (14, 25), (16, 23)], 'S')
    for y in range(22, 29):                      # ears
        p.put(9, y, 's'); p.put(10, y, 'S'); p.put(29, y, 'S'); p.put(30, y, 's')
    for y in range(24, 27):
        p.put(10, y, 'd'); p.put(29, y, 'd')
    p.rows(41, [(16, 23)], 's')                  # neck
    face = lambda x, y, c: c == 'S' and 15 <= y <= 40
    p.recolour(lambda x, y, c: face(x, y, c) and (x >= 25 or (x == 24 and checker(x, y))), 's')
    p.recolour(lambda x, y, c: c == 's' and 15 <= y <= 40 and (x >= 27 or (x == 26 and checker(x, y))), 'd')
    p.recolour(lambda x, y, c: face(x, y, c) and y >= 38, 's')
    p.recolour(lambda x, y, c: c == 'S' and 15 <= y <= 16, 's')                          # the brim's shadow
    # -- his brown hair: a tuft flying out under the brim on the picture's left (as on his game sprite), a little on the right --
    p.stamp(8, 15, '''
RRRRR
.RRRr
..RRr
...r.
''')
    p.stamp(27, 15, 'rR\nr.\n')
    # -- the face (x 12–27, y 18–39) --
    p.stamp(12, 18, '''
................
..RRR......RRR..
.R...R....R...R.
................
..rIIr....rIIr..
..sIIs....sIIs..
...ss......ss...
.........s......
.OOO.....s...OO.
OOOO.....s..OOO.
.OO......s...O..
........LSs.....
.......d.SS.d...
................
.dM..........Md.
..MMMMMMMMMMMM..
..MTTTTTTTTTTM..
..MTtTtTtTtTtM..
...MTTTTTTTTM...
....MmmmmmmM....
.....MMMMMM.....
................
''')
    p.stamp(14, 32, 'd')
    p.stamp(25, 32, 'd')
    # -- the kerchief: a red triangle knotted at his throat, the blue shirt either side --
    p.rows(42, [(3, 36), (1, 38), (0, 39)], 'Q')
    p.recolour(lambda x, y, c: c == 'Q' and (x >= 30 or (y == 42 and x >= 28)), 'q')
    p.stamp(13, 41, '''
XXXXXXXXXXXXXX
.XXXXxXXxXXXX.
..XXXXXXXXXx..
...xXXXXXXx...
''')
    # -- the hat: tall cream crown pinched at the top, brown band, wide brim curling up at both ends --
    p.rows(0, [(15, 24), (14, 25), (13, 26), (13, 26)] + [(12, 27)] * 7, 'C')
    p.stamp(18, 0, 'cccc\n.cc.\n.cc.\n.c..\n')    # the pinch down the front of the crown
    p.recolour(lambda x, y, c: c == 'C' and y <= 10 and x <= 14, 'v')
    p.recolour(lambda x, y, c: c == 'C' and y <= 10 and (x >= 26 or (x == 25 and checker(x, y))), 'c')
    p.rows(9, [(12, 27), (12, 27)], 'N')
    p.stamp(13, 9, '.......R.R.R')              # stitching on the band
    p.rows(11, [(1, 38), (0, 39), (2, 37)], 'C')
    p.stamp(0, 10, 'vv' + '.' * 36 + 'cc')          # the brim's ends curl up
    p.recolour(lambda x, y, c: c == 'C' and y == 11 and x <= 16, 'v')
    p.recolour(lambda x, y, c: c == 'C' and y == 13, 'e')
    p.recolour(lambda x, y, c: c == 'C' and y == 12 and x >= 28, 'c')
    p.rows(14, [(10, 29)], 'e')                   # its shadow on his forehead and hair
    return p


def baxter_eyes(blink):
    """Baxter's eyes in the little mirror, 50 × 14: calm, a little narrowed by a smile, crow's-feet, brows easy."""
    p = Px(50, 14)
    p.rows(0, [(0, 49)] * 14, 'S')
    p.recolour(lambda x, y, c: x >= 38 or (x == 37 and checker(x, y)), 's')
    p.recolour(lambda x, y, c: y <= 1, 's')                                     # the brim's shadow
    p.stamp(0, 2, '''
..................................................
.....RRRRRRR......................RRRRRRR.........
...RR.......RR..................RR.......RR.......
''')
    if not blink:
        eyes = '''
..................................................
.......ddddddd......................ddddddd.......
.....dsWWWIIIWWsd.................dsWWIIIWWWsd....
....d.sWWIIIIIWs.d...............d.sWIIIIIWWs.d...
...d...ssssssss...d.............d...ssssssss...d..
..........OO............................OO........
'''
    else:     # eyes shut in a grin: two smiling arcs
        eyes = '''
..................................................
..................................................
.......ddddddddd...................ddddddddd......
....d.d.........d.d..............d.d.........d.d..
...d...ssssssss...d.............d...ssssssss...d..
..........OO............................OO........
'''
    p.stamp(0, 5, eyes)
    p.stamp(24, 9, 's\nss\n')                                                  # the top of his nose
    return p


if __name__ == '__main__':
    challenger().save('px_face_challenger.png')
    baxter().save('px_face_baxter.png')
    challenger_eyes(False).save('px_eyes_challenger.png')
    challenger_eyes(True).save('px_eyes_challenger_squint.png')
    baxter_eyes(False).save('px_eyes_baxter.png')
    baxter_eyes(True).save('px_eyes_baxter_blink.png')
    print('done')

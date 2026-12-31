"""Backgrounds for "A Dozen Until You Drop" (Dec 31): the camera angles the side-on street picture can't give.

Each is a 320×180 pixel-art picture, shown at 3×:
  street_east.png  looking EAST down Main Street (behind Baxter): the saloon / gunsmith / bank row on the left, the
                   far row on the right, and the black-brick clock tower at the end of the street.
  street_west.png  looking WEST (behind the challenger): the bank / gunsmith / saloon row on the right, the far row on
                   the left, the water tower and mesas at the end.
  tower.png        the clock tower close up: black bricks, the clock face (the page draws the hands and the bell, so
                   they can move).

How the street views are drawn, in simple terms: a pinhole camera. A point in the street (X across, Y up, Z ahead, in
metres) lands on the screen at  sx = 160 + X·F/Z,  sy = HY + (EYE − Y)·F/Z . So things further away (bigger Z) shrink
towards the middle of the horizon, which is what makes the street look like it goes into the distance. Each building
front is a four-cornered shape worked out that way, filled with planks / clapboard / bricks whose lines are also
projected, so they all run towards the same point. The page uses the same numbers (DZ_CAM) to stand people in it.

Run:  python3 dozen_bg.py   (writes the PNGs next to this file)
"""
import os, random
from PIL import Image, ImageDraw

OUT = os.path.dirname(os.path.abspath(__file__))
W, H = 320, 180
F, HY, EYE = 160.0, 70, 1.6          # focal length (px), horizon row, camera height (m) — shared with the page (DZ_CAM)


def proj(X, Y, Z):
    """A street point (metres) → a screen pixel."""
    return (160 + X * F / Z, HY + (EYE - Y) * F / Z)


def sky_and_ground(d, far):
    """Sky bands, mesas on the horizon, and the dusty street."""
    sky = ['#4f9ad0', '#62a9da', '#78b8e2', '#90c6e8', '#a9d3ec', '#c2e0ef', '#d8ebf0']
    for i, c in enumerate(sky):
        d.rectangle([0, i * 10, W, i * 10 + 10], fill=c)
    for x0, w, h in far:                                     # mesas
        d.polygon([(x0, HY), (x0 + 6, HY - h), (x0 + w - 6, HY - h), (x0 + w, HY)], fill='#c48a5a')
        d.line([(x0 + 6, HY - h // 2), (x0 + w - 6, HY - h // 2)], fill='#a46e44')
    g = ['#e0c088', '#dab680', '#d4ac78', '#cca270', '#c49868', '#bc8e60']
    for i, c in enumerate(g):
        d.rectangle([0, HY + i * 19, W, HY + i * 19 + 19], fill=c)


def quad(d, pts, fill):
    d.polygon([tuple(map(round, p)) for p in pts], fill=fill)


def facade(d, X, z0, z1, hgt, kind, rnd, shade=None):
    """One building front along the street at x = X (negative = left side), from depth z0 to z1, hgt metres tall.
    kind picks its look: 'saloon', 'gunsmith', 'bank', or a plain colour for the far row."""
    side = -1 if X < 0 else 1
    P = lambda y, z: proj(X, y, z)
    # the building's END WALL at its near end (z0): it runs back from the street, away from us, so it shows in the
    # alley before this building. Drawn first, in a darker shade (it faces away from the sun)
    endc = {'saloon': '#6e4420', 'gunsmith': '#7a9468', 'bank': '#8e3e2a'}.get(kind)
    if endc is None:
        endc = '#%02x%02x%02x' % tuple(int(int(kind[i:i + 2], 16) * 0.72) for i in (1, 3, 5))
    quad(d, [proj(X, 0, z0), proj(X, hgt, z0), proj(X - side * -8, hgt, z0), proj(X - side * -8, 0, z0)], endc)
    col, line = {'saloon': ('#8a5a2b', '#6e4420'), 'gunsmith': ('#9cb88a', '#7a9468'), 'bank': ('#b5553a', '#8e3e2a')}.get(kind, (kind, '#5a4030'))   # a far-row building: its colour, darker lines
    quad(d, [P(0, z0), P(hgt, z0), P(hgt, z1), P(0, z1)], col)
    # siding lines: planks / clapboard run along the building (they head for the vanishing point); bricks get a grid
    step = 0.45 if kind == 'bank' else 0.35
    y = step
    while y < hgt:
        d.line([tuple(map(round, P(y, z0))), tuple(map(round, P(y, z1)))], fill=line); y += step
    if kind == 'bank':
        z = z0
        while z < z1:
            a, b = P(0, z), P(hgt, z)
            d.line([tuple(map(round, a)), tuple(map(round, b))], fill=line); z += 0.9
    # windows and doors: rectangles on the wall, projected (dark glass, a light frame)
    z = z0 + 1.2
    n = 0
    while z + 1.2 < z1:
        n += 1
        if kind in ('saloon',) and n == 2:
            quad(d, [P(0.3, z), P(2.4, z), P(2.4, z + 1.3), P(0.3, z + 1.3)], '#2b1d14')            # the saloon doorway
            quad(d, [P(0.8, z), P(1.7, z), P(1.7, z + 1.3), P(0.8, z + 1.3)], '#b8905a')            # its swing doors
        else:
            quad(d, [P(1.0, z), P(2.2, z), P(2.2, z + 1.0), P(1.0, z + 1.0)], '#3a2414')
            quad(d, [P(1.1, z + 0.08), P(2.1, z + 0.08), P(2.1, z + 0.92), P(1.1, z + 0.92)], '#2b3a44')
        if hgt > 4.5:                                         # upstairs windows
            quad(d, [P(3.3, z), P(4.3, z), P(4.3, z + 0.9), P(3.3, z + 0.9)], '#3a2414')
            quad(d, [P(3.4, z + 0.08), P(4.2, z + 0.08), P(4.2, z + 0.82), P(3.4, z + 0.82)], '#2b3a44')
        z += 2.6
    if kind == 'gunsmith':                                    # its red-and-white awning
        for i, zz in enumerate([z0 + k * 0.7 for k in range(int((z1 - z0) / 0.7))]):
            quad(d, [proj(X, 3.0, zz), proj(X - side * 1.0, 2.6, zz), proj(X - side * 1.0, 2.6, zz + 0.7), proj(X, 3.0, zz + 0.7)], '#c0392b' if i % 2 else '#efe8d8')
    # a false front: the top of the wall steps up in the middle (the classic Western storefront)
    zm0, zm1 = z0 + (z1 - z0) * 0.2, z0 + (z1 - z0) * 0.8
    quad(d, [P(hgt, zm0), P(hgt + 0.8, zm0), P(hgt + 0.8, zm1), P(hgt, zm1)], col)
    d.line([tuple(map(round, P(hgt + 0.8, zm0))), tuple(map(round, P(hgt + 0.8, zm1)))], fill='#3a2414', width=2)
    # the roof line: a dark cap along the top
    d.line([tuple(map(round, P(hgt, z0))), tuple(map(round, P(hgt, zm0)))], fill='#3a2414', width=2)
    d.line([tuple(map(round, P(hgt, zm1))), tuple(map(round, P(hgt, z1)))], fill='#3a2414', width=2)
    # the porch roof over the boardwalk: its underside (we're below it), the front edge, the posts holding it up, and the
    # shade it throws on the wall (a see-through dark layer, so the planks still show through)
    out = -side * 1.6
    if shade is not None:
        shade.polygon([tuple(map(round, p)) for p in (P(0, z0), P(2.9, z0), P(2.9, z1), P(0, z1))], fill=(20, 10, 5, 70))
    quad(d, [P(2.9, z0), proj(X + out, 2.9, z0), proj(X + out, 2.9, z1), P(2.9, z1)], '#4a2e1a')
    quad(d, [proj(X + out, 2.9, z0), proj(X + out, 2.6, z0), proj(X + out, 2.6, z1), proj(X + out, 2.9, z1)], '#7a4b22')
    zz = z0 + 0.3
    while zz < z1:
        a_, b_ = proj(X + out * 0.94, 0.25, zz), proj(X + out * 0.94, 2.6, zz)
        d.line([tuple(map(round, a_)), tuple(map(round, b_))], fill='#5a3a1c', width=max(1, round(F / zz / 10)))
        zz += 3.0
    # the boardwalk in front of it
    quad(d, [proj(X, 0.25, z0), proj(X - side * 1.4, 0.25, z0), proj(X - side * 1.4, 0.25, z1), proj(X, 0.25, z1)], '#8a5a2b')
    quad(d, [proj(X - side * 1.4, 0.25, z0), proj(X - side * 1.4, 0.0, z0), proj(X - side * 1.4, 0.0, z1), proj(X - side * 1.4, 0.25, z1)], '#5a3a1c')
    # the near end of the building (its corner post), so it doesn't look like cardboard
    a, b = P(0, z0), P(hgt, z0)
    d.line([tuple(map(round, a)), tuple(map(round, b))], fill='#3a2414', width=2)


def street(view):
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); rnd = random.Random(3 if view == 'east' else 5)
    sky_and_ground(d, [(10, 70, 16), (230, 80, 20)] if view == 'east' else [(30, 90, 22), (200, 70, 14), (270, 50, 18)])
    # ruts and speckle on the street, converging
    for X in (-1.2, 1.2):
        d.line([tuple(map(round, proj(X, 0, 2))), tuple(map(round, proj(X, 0, 200)))], fill='#b8905e')
    for _ in range(500):
        x, y = rnd.randrange(W), rnd.randrange(HY + 2, H); d.point((x, y), fill=rnd.choice(['#b08a5a', '#e8cc98', '#a8804e']))
    # what's at the end of the street
    if view == 'east':
        # the black-brick clock tower, square-on in the distance (centred on the street)
        x0, x1 = round(proj(-2.0, 0, 70)[0]), round(proj(2.0, 0, 70)[0])
        top = round(proj(0, 22, 70)[1]); base = round(proj(0, 0, 70)[1])
        d.rectangle([x0, top, x1, base], fill='#26222a')
        for y in range(top + 2, base, 2): d.line([(x0, y), (x1, y)], fill='#4a3a5e')                    # purple mortar lines
        d.polygon([(x0 - 1, top), ((x0 + x1) // 2, top - 6), (x1 + 1, top)], fill='#1a171e')            # the spire
        cy = top + 6; d.ellipse([(x0 + x1) // 2 - 3, cy - 3, (x0 + x1) // 2 + 3, cy + 3], fill='#d8d0b0')  # the face
        d.point(((x0 + x1) // 2, cy - 2), fill='#1a171e'); d.point(((x0 + x1) // 2, cy - 1), fill='#1a171e')
        d.rectangle([(x0 + x1) // 2 - 1, top + 11, (x0 + x1) // 2 + 1, top + 14], fill='#c9a046')       # the bell, glinting
    else:
        # a water tower on stilts beyond the edge of town
        cx, by = 160, round(proj(0, 0, 60)[1])
        for dx in (-5, 5): d.line([(cx + dx, by), (cx + dx // 2, by - 12)], fill='#5a3a1c')
        d.rectangle([cx - 7, by - 21, cx + 7, by - 12], fill='#8a5a2b'); d.polygon([(cx - 8, by - 21), (cx, by - 26), (cx + 8, by - 21)], fill='#6e4420')
        for y in range(by - 20, by - 12, 2): d.line([(cx - 7, y), (cx + 7, y)], fill='#7a4b22')
    # the two rows of buildings, far ones first so near ones cover them
    if view == 'east':
        near_row = [('saloon', 1.6, 9, 6.0), ('gunsmith', 10.5, 18, 5.0), ('bank', 19.5, 26, 5.0), ('#a88a5a', 28, 37, 4.0), ('#8a7a6a', 39, 52, 4.5)]
        far_row = [('#b08a60', 2.5, 11, 5.5), ('#7a6a8a', 13, 23, 6.5), ('#c9a46a', 25, 35, 4.0), ('#9a7050', 37, 52, 4.5)]
        L, R = near_row, far_row
    else:
        near_row = [('bank', 1.6, 9, 5.0), ('gunsmith', 10.5, 18, 5.0), ('saloon', 19.5, 26, 6.0), ('#a88a5a', 28, 37, 4.0), ('#8a7a6a', 39, 52, 4.5)]
        far_row = [('#9a7050', 2.5, 11, 4.5), ('#c9a46a', 13, 23, 4.0), ('#7a6a8a', 25, 35, 6.5), ('#b08a60', 37, 52, 5.5)]
        L, R = far_row, near_row
    for row, X in ((L, -7.5), (R, 7.5)):
        for kind, z0, z1, h in reversed(row):
            sh = Image.new('RGBA', (W, H)); sd = ImageDraw.Draw(sh)      # this building's shade layer
            facade(d, X, z0, z1, h, kind, rnd, sd)
            im.paste(Image.alpha_composite(im.convert('RGBA'), sh).convert('RGB'))
    # a few hitching posts and a barrel along the boardwalks, for scale
    for X, Z in ((-5.8, 5), (5.8, 7), (-5.8, 14), (5.8, 20)):
        a, b = proj(X, 0, Z), proj(X, 1.0, Z)
        d.line([tuple(map(round, a)), tuple(map(round, b))], fill='#5a3a1c', width=max(1, round(F / Z / 12)))
    return im


def tower():
    """The clock tower close up: black bricks (offset rows, a few cracked), a stone frame round the clock face, the
    face with its twelve hour marks, and the dark belfry arch above (the bell itself is drawn by the page)."""
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); rnd = random.Random(12)
    # the same noon-blue sky as the street shot that shows the tower (your note), bands growing paler downwards
    for i, c in enumerate(['#4f9ad0', '#62a9da', '#78b8e2', '#90c6e8', '#a9d3ec', '#c2e0ef']):
        d.rectangle([0, i * 30, W, i * 30 + 30], fill=c)
    x0, x1 = 90, 230
    MORTAR = '#4a3a5e'                                                             # purple mortar (your note)
    d.rectangle([x0, 0, x1, H], fill=MORTAR)                                       # solid behind the bricks: no sky shows through
    for row, y in enumerate(range(0, H, 6)):                                       # the bricks
        off = 0 if row % 2 else 7
        for x in range(x0 - 14 + off, x1, 14):
            c = rnd.choice(['#26222a', '#2c2630', '#221e26', '#302a34'])
            if min(x1, x + 12) >= max(x0, x): d.rectangle([max(x0, x), y, min(x1, x + 12), y + 4], fill=c)
            if rnd.random() < 0.06: d.line([(x + 3, y + 1), (x + 6, y + 4)], fill='#141218')    # a crack
    d.rectangle([x0 - 4, 0, x0 - 1, H], fill='#141218'); d.rectangle([x1 + 1, 0, x1 + 4, H], fill='#141218')
    # the belfry: a dark arch at the top where the bell hangs
    d.rectangle([128, 0, 192, 40], fill='#0c0a10'); d.pieslice([128, 18, 192, 62], 180, 360, fill='#0c0a10')
    d.rectangle([126, 40, 194, 44], fill='#4a4450')
    # the clock: a stone ring, a pale face, the hour marks
    cx, cy, r = 160, 112, 46
    d.ellipse([cx - r - 6, cy - r - 6, cx + r + 6, cy + r + 6], fill='#4a4450'); d.ellipse([cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3], fill='#2c2630')
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill='#d8d0b0'); d.ellipse([cx - r + 3, cy - r + 3, cx + r - 3, cy + r - 3], fill='#e2dac0')
    import math
    for h in range(12):
        a = h / 12 * 2 * math.pi
        for k in (0, 1, 2, 3) if h % 3 == 0 else (0, 1):
            x, y = cx + math.sin(a) * (r - 4 - k), cy - math.cos(a) * (r - 4 - k)
            d.rectangle([round(x) - (1 if h % 3 == 0 else 0), round(y), round(x), round(y)], fill='#26222a')
    return im


if __name__ == '__main__':
    street('east').save(os.path.join(OUT, 'street_east.png'))
    street('west').save(os.path.join(OUT, 'street_west.png'))
    tower().save(os.path.join(OUT, 'tower.png'))
    print('backgrounds written')

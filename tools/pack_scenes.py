"""Packs the High Noon scenes' sprites into a few pictures the game loads (an "atlas" = many frames on one sheet).

  python3 tools/pack_scenes.py          (run after any sprite script below changes its PNGs, then build)

Writes, for each sheet:
  img/scenes/<sheet>.png                one picture holding every frame
  src/game/200_scene_atlas.js           SCENE_ATLAS = { sheet: { frame name: [x, y, w, h] } }, read by 205_scene_cast.js
and copies the two ready-made film strips (the scene's second cut and its ending) next to them.

To add a character or a scene in this or another game: add one line to SHEETS.
  sheet name, folder, which files (a pattern), the part of the file name to drop from the frame's name
"""
import json, os, re, shutil
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SHEETS = [
    ('baxter', 'sprites/baxter', r'^(baxter_.*|note\d)\.png$', 'baxter_'),
    # the scene outlaws: the purple challenger, the red man in the tutorial's opening, and René's large frames
    ('outlaw', 'sprites/outlaw', r'^(challenger_.*|red_big_sideL_.*|rene\d_big_.*)\.png$', ''),
    ('dozen', 'sprites/dozen', r'^(counter|counter_bg|register|right|street|street_east|street_west|tower|px_.*|sm_.*)\.png$', ''),
    ('shack', 'sprites/shack', r'^shack_yard\.png$', ''),
]
STRIPS = ['cut2.webp', 'ending.webp']


def pack(folder, pattern, strip, out):
    """Lay the frames out in rows ("shelves"), tallest first, and save the sheet. Returns where each frame went."""
    ims = [(n, Image.open(os.path.join(folder, n)).convert('RGBA')) for n in sorted(os.listdir(folder)) if re.match(pattern, n)]
    ims.sort(key=lambda t: -t[1].height)
    W, x, y, row, pos = 1024, 0, 0, 0, {}
    for n, im in ims:
        if x + im.width > W: x, y, row = 0, y + row, 0
        pos[n[:-4].removeprefix(strip)] = [x, y, im.width, im.height]; x += im.width; row = max(row, im.height)
    sheet = Image.new('RGBA', (W, y + row))
    for n, im in ims: sheet.paste(im, tuple(pos[n[:-4].removeprefix(strip)][:2]))
    sheet.save(out, optimize=True)
    return pos


if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'img/scenes'), exist_ok=True); atlas = {}
    for key, folder, pattern, strip in SHEETS:
        atlas[key] = pack(os.path.join(ROOT, folder), pattern, strip, os.path.join(ROOT, f'img/scenes/{key}.png'))
        print(key, len(atlas[key]), 'frames', os.path.getsize(os.path.join(ROOT, f'img/scenes/{key}.png')) // 1024, 'KB')
    for f in STRIPS: shutil.copy(os.path.join(ROOT, 'sprites/dozen', f), os.path.join(ROOT, 'img/scenes', f))
    with open(os.path.join(ROOT, 'src/game/200_scene_atlas.js'), 'w') as f:
        f.write('/* ---------- Where every scene sprite sits on its sheet ----------\n'
                '   Written by tools/pack_scenes.py: don\'t edit by hand. SCENE_ATLAS.<sheet>.<frame> = [x, y, width, height]. */\n'
                'const SCENE_ATLAS=' + json.dumps(atlas, separators=(',', ':')) + ';\n')

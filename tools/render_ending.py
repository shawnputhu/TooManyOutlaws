"""Renders the ending of "A Dozen 'Til You Drop" again (the mirror and the door), after the hunter's sprites change.

  python3 tools/render_ending.py        then: python3 tools/pack_scenes.py, and build

It opens the built game, draws each frame with the game's own dzeFrame (src/game/120_gunsmith_intro.js) using the sprites in
sprites/hunter, and packs them into sprites/dozen/ending.webp: 320 x 180, 12 a second, 4 across (DZ_END in
210_dozen_scene.js says the same).
"""
import asyncio, base64, io, os, sys
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(ROOT, 'tests'))
import run_tests as R
FPS, N, COLS = 12, 123, 4

async def main():
    port = R.serve()
    async with R.async_playwright() as p:
        b = await p.chromium.launch(executable_path=R.CHROME, args=['--no-sandbox']); pg = await R.new_page(b, port)
        names = [f'{d}_both_{q}' for d in 'N NE E SE S SW W NW'.split() for q in ['stand'] + [f'walk{k}' for k in range(1, 7)]]
        src = {n: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(ROOT, 'sprites/hunter', f'hunter_{n}.png'), 'rb').read()).decode() for n in names}
        await pg.evaluate("async src => { window.__H = {}; for (const n in src) { const i = new Image(); i.src = src[n]; await i.decode(); window.__H[n] = i; } window.__DGX.startGsIntro(); }", src)
        sheet = Image.new('RGB', (320 * COLS, 180 * -(-N // COLS)))
        for k in range(N):
            u = await pg.evaluate("t => { const X = window.__DGX; X.dzeFrame(t, (d, pose) => window.__H[d + '_both_' + pose]); return X.gsLR().toDataURL('image/png'); }", k / FPS)
            sheet.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((320, 180), 0), (k % COLS * 320, k // COLS * 180))
        sheet.save(os.path.join(ROOT, 'sprites/dozen/ending.webp'), lossless=True, quality=100, method=6)   # lossless: crisp pixels, and smaller than lossy here; print(pg.errs, sheet.size, os.path.getsize(os.path.join(ROOT, 'sprites/dozen/ending.webp')) // 1024, 'KB'); await b.close()
asyncio.run(main())

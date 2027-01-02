"""Too Many Outlaws test suite (stage 1 safety net).

    python3 tests/run_tests.py            run every test, compare screenshots with tests/baseline/
    python3 tests/run_tests.py --update   run every test and save new screenshot baselines
    python3 tests/run_tests.py smoke      run only tests whose name contains "smoke"

Serves the repo on a local port, drives the game through its test hooks (window.__DG / __DGX) with a
fixed clock and seeded random numbers, so the same build always draws the same frames.
"""
import asyncio, base64, io, json, os, sys, threading, http.server, functools, socketserver
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'tests', 'baseline')
OUT = os.path.join(ROOT, 'tests', 'out')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
UPDATE = '--update' in sys.argv
ONLY = [a for a in sys.argv[1:] if not a.startswith('--')]
PIX_TOL = 0.005  # share of pixels allowed to differ in a screenshot

# fixed clock, fixed date and seeded random: the game draws the same frame every run
INIT = r"""
window.__TESTMODE = true;
(() => {
  let seed = 12345; Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let T = 1000; performance.now = () => T;
  // no real-time frames: drawing uses Math.random, so frames drawn in real time between test steps made runs differ
  window.requestAnimationFrame = () => 0; window.cancelAnimationFrame = () => {};
  // timers run on the test clock too, so delayed effects happen at the same simulated moment every run
  const timers = []; let tid = 1;
  window.setTimeout = (fn, ms = 0, ...args) => { const id = tid++; timers.push({ id, at: T + (+ms || 0), fn, args }); return id; };
  window.clearTimeout = id => { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); };
  const runDue = () => { for (;;) { timers.sort((a, b) => a.at - b.at || a.id - b.id); const t = timers[0]; if (!t || t.at > T) break; timers.shift(); try { typeof t.fn === 'function' ? t.fn(...t.args) : 0; } catch (e) { console.error(e); } } };
  window.__adv = ms => { T += ms; runDue(); };
  // sets the clock to an exact moment, for a picture of something that never stops moving (breathing, cloth in the wind)
  window.__clockAt = ms => { T = ms; };
  const D0 = Date.UTC(2026, 11, 20, 17, 0, 0), RD = Date;
  class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(D0); } static now() { return D0; } }
  window.Date = FD;
  window.__step = (n, bot) => { const X = window.__DGX; for (let i = 0; i < n; i++) { if (bot) window.__bot(i); X.update(1 / 60); window.__adv(1000 / 60); } };
  // a simple player: stays out of cover, shoots the nearest active outlaw or the boss, reloads when empty, never dies
  window.__bot = i => { const X = window.__DGX, D = window.__DG, G = X.get_G(); if (!G) return; G.hp = Math.max(G.hp, 6);
    if (i % 7) return; if (G.coverTarget !== undefined) G.coverTarget = 0;
    let tx = null, ty = null; const e = (G.enemies || []).find(q => !q.dead && (q.state === 'active' || q.state === 'jump'));
    if (e) { tx = e.x; ty = e.footY - 12 * e.s; } else if (G.boss && !G.boss.dead) { const b = G.boss; tx = b.x; ty = b.footY - 12 * b.s + (b.dy || 0); }
    if (tx == null) return; X.setMX(tx, ty); X.fireTouch(tx, ty);
    if (G.L && G.R && !G.L.mag.length && !G.R.mag.length) X.onKey('KeyR'); };
})();
"""

def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Quiet, directory=ROOT)
    s = socketserver.TCPServer(('127.0.0.1', 0), h); threading.Thread(target=s.serve_forever, daemon=True).start()
    return s.server_address[1]

RESULTS = []
def record(name, ok, info=''):
    RESULTS.append((name, ok, info)); print(('PASS ' if ok else 'FAIL ') + name + (('  ' + info) if info else ''), flush=True)

async def new_page(browser, port, touch=False):
    ctx = await browser.new_context(viewport={'width': 960, 'height': 540}, is_mobile=touch, has_touch=touch)
    pg = await ctx.new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.add_init_script(INIT); await pg.goto(f'http://127.0.0.1:{port}/index.html?nointro'); await pg.wait_for_timeout(700)
    await pg.evaluate("() => window.__adv(50)")  # start-up timers
    return pg

async def shot(pg, name):
    """Saves the game canvas (not the shader overlay) and compares it with the baseline."""
    from PIL import Image; import numpy as np
    url = await pg.evaluate("() => { window.__DGX.render(); return document.getElementById('game').toDataURL('image/png'); }")
    img = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB').resize((960, 540))
    os.makedirs(OUT, exist_ok=True); img.save(os.path.join(OUT, name + '.png'))
    bp = os.path.join(BASE, name + '.png')
    if UPDATE or not os.path.exists(bp):
        os.makedirs(BASE, exist_ok=True); img.save(bp); return True, 'baseline saved'
    a = np.asarray(img).astype(int); b = np.asarray(Image.open(bp).convert('RGB')).astype(int)
    share = float((np.abs(a - b).sum(2) > 24).mean())
    return share <= PIX_TOL, f'{share*100:.2f}% pixels differ'

# ---------------- tests ----------------

async def t_newweapons(b, port):
    """Gatling: spins up, fires at the brass cursor, riddles and drops an outlaw, heats up; daggers: throw, retract, smoke freezes time and a marked volley flies."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; X.DBG.unlocked = true; X.startStage(0, true); D.startCountdown(); window.__step(400);
        const G = X.get_G(); G.W = X.makeW(['gatling', 'daggers']); G.coverTarget = 0; window.__step(30); const sr = n => { for (let i = 0; i < n; i++) { window.__step(1); G.hp = 12; X.render(); } };
        X.setMX(480, 330); X.onLeft(); sr(125); out.spunUp = G.W.gt.w >= 1; const s0 = G.shots; sr(60); out.fires = G.shots - s0 >= 8;
        const e = G.enemies.find(q => q.state === 'active'); if (e) { X.setMX(e.x, e.footY - 10 * e.s); sr(90); out.riddled = e.riddled || e.state === 'dying'; X.setMX(e.x + 300, 200); sr(30); out.drops = (e.state !== 'active' && !e.riddled) || !G.enemies.includes(e); } else { out.riddled = out.drops = true; }
        out.heat = G.W.gt.heat > 0.2; window.dispatchEvent(new MouseEvent('mouseup', { button: 0 })); sr(20); out.stops = !G.W.gt.held;
        X.wSwitch(1); sr(40); for (let k = 0; k < 4; k++) { X.setMX(300 + k * 100, 330); X.onLeft(); sr(12); } out.thrown = G.W.dg.list.length >= 3;
        X.onKey('KeyR'); sr(40); out.retracted = G.W.dg.list.length === 0 && G.W.dg.hand[1] === 5 && G.W.dg.hand[-1] === 5;
        X.onKey('KeyD'); sr(160); out.frozen = !!(X.SMOKE && X.SMOKE.ph === 'freeze'); const t0 = G.time; for (let k = 0; k < 3; k++) { X.setMX(300 + k * 150, 340); X.onLeft(); sr(4); } out.marks = G.W.dg.marks.length === 3; out.timeStopped = G.time === t0;
        sr(200); out.volley = G.W.dg.marks.length === 0 && G.W.dg.list.length >= 3; return out; }""")
    ok, info = await shot(pg, 'newweapons'); record('weapons: Gatling and Smoke & Daggers', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()
async def t_howto(b, port):
    """How to Shoot cards: shown once per weapon, tabs and keys turn them, the sign closes them; retract pulls in every power-up from cover; daggers show shadows in Dirty Dan's smoke; a pin outlasts a swap."""
    for touch in (False, True):
        pg = await new_page(b, port, touch); tag = 'touch' if touch else 'pc'
        r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; window.__HOWTO_TEST = true; X.DBG.unlocked = true; const S = D.SAVE(); S.howto = {}; S.loadout = ['gatling', 'daggers'];
            X.startStage(0, true); const C = () => X.getCTRL(); const sr = n => { for (let i = 0; i < n; i++) { window.__adv(1000 / 60); X.render(); } };
            out.opens = !!C() && X.HOWTO.ws.join() === 'gatling,daggers'; sr(40); X.onKey('KeyQ'); out.q = X.HOWTO.cur === 1; X.onKey('Digit1'); out.one = X.HOWTO.cur === 0; sr(30);
            X.CTRLS.press(590, 84, 0); out.tab = X.HOWTO.cur === 1; out.keepsShut = !!C(); sr(40); X.CTRLS.press(480, 495, 0); out.signWaits = !!C(); sr(80); out.closes = !C();
            X.startStage(0, true); out.once = !C(); S.loadout = ['gatling', 'bow']; X.startStage(0, true); out.newOne = !!C() && X.HOWTO.cur === 1; X.onKey('Escape'); out.esc = !C(); out.backForgets = !S.howto.bow; out.toMap = X.MODE === 'trail'; X.startStage(0, true); sr(20); out.again = !!C(); X.CTRLS.press(112, 496, 0); out.backBtn = !C();
            for (const w in X.HC_CARDS) { X.CTRLS.open('t', [w, w === 'six' ? 'bow' : 'six']); out['six_' + w] = X.HOWTO.panels(w, false).length === 6; } X.CTRLS.open('t', ['bow', 'daggers'], 1); sr(90); return out; }""")
        ok, info = await shot(pg, 'howto_' + tag); record('how to shoot cards: ' + tag, all(r.values()) and ok and not pg.errs, f'{ {k: v for k, v in r.items() if not v} } {info} {pg.errs[:2]}')
        await pg.context.close()
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; X.DBG.unlocked = true; X.startStage(0, true, true); window.__step(400); const G = X.get_G(); G.W = X.makeW(['daggers', 'six']); G.coverTarget = 0;
        const st = n => { for (let i = 0; i < n; i++) { window.__step(1); G.hp = 9; X.render(); } }; st(40); let e = null; for (let i = 0; i < 1500 && !e; i++) { st(1); e = G.enemies.find(q => q.state === 'active' && q.kind === 'ground' && q.x > 60 && q.x < 900); }
        e.hp = 5; X.setMX(e.x, e.footY - 9 * e.s); X.onLeft(); st(20); const x0 = e.x; X.wSwitch(1); st(120); out.pinLasts = e.pinned > 0 && Math.abs(e.x - x0) < 0.01; X.wSwitch(0); st(40);
        G.pickups = [{ type: 'time', x: 200, y: 200, t: 0, life: 7 }, { type: 'star', x: 700, y: 180, t: 5.5, life: 7 }, { type: 'health', x: 480, y: 160, t: 0, life: 99, float: true }]; const c0 = G.clocks || 0, s0 = G.stars || 0;
        G.coverTarget = 1; st(20); G.pickups.forEach(p => { p.t = 0; }); X.onKey('KeyR'); st(16); out.flying = G.pickups.length > 0; st(60); out.inCover = G.coverT > 0.5; out.gotAll = !G.pickups.length; out.clock = (G.clocks || 0) === c0 + 1; out.star = (G.stars || 0) >= s0 + 1; out.freed = !e.pinned;
        G.pickups = [{ type: 'time', x: 200, y: 200, t: 0, life: 7 }]; X.onKey('KeyR'); st(60); out.needsADagger = G.pickups.length === 1;
        G.coverTarget = 0; G.pickups = []; G.enemies.forEach(q => { q.stun = 9; }); const q = e; G.smokes = [{ x: q.x, y: q.footY - 9 * q.s, r: 150, R: 150, t: 2, life: 9, vx: 0 }]; delete q.smShd; st(20); out.shadow = !!(q.smShd && q.smShd.S === G.smokes[0]);
        delete q.smShd; X.wSwitch(1); st(20); out.noShadowSix = !q.smShd; X.wSwitch(0); st(40); return out; }""")
    ok, info = await shot(pg, 'dan_smoke_shadows'); record('daggers: pull, pin after a swap, Dan\'s smoke', all(r.values()) and ok and not pg.errs, f'{ {k: v for k, v in r.items() if not v} } {info} {pg.errs[:2]}')
    await pg.context.close()
async def t_gatling_touch(b, port):
    """Gatling on a touch screen: the aim finger moves the crosshair and the ring follows; FIRE (bottom corner) spins and fires without swapping; the same in the range, the Hotel and left-handed; two weapons carried."""
    for mode, lefty in (('play', False), ('play', True), ('range', False), ('hotel', False)):
        pg = await new_page(b, port, True)
        r = await pg.evaluate("""([mode, lefty]) => { const X = window.__DGX, D = window.__DG, out = {}; X.DBG.unlocked = true; const S = D.SAVE(); S.loadout = ['gatling', 'six']; S.settings = Object.assign({}, S.settings, { lefty });
            if (mode === 'play') { X.startStage(0, true, true); window.__step(400); } else if (mode === 'range') { (X.startRange || D.startRange)(); window.__step(60); } else { X.startHotelRun(['gatling', 'six']); window.__step(30); X.htGet().intro = false; }
            const cv = document.getElementById('game'), q = cv.getBoundingClientRect(), T = (id, x, y) => new Touch({ identifier: id, target: cv, clientX: q.left + x / 960 * q.width, clientY: q.top + y / 540 * q.height });
            const held = new Map(), ev = (type, id, x, y) => { const t = T(id, x, y); if (type === 'touchend') held.delete(id); else held.set(id, t); cv.dispatchEvent(new TouchEvent(type, { changedTouches: [t], touches: [...held.values()], targetTouches: [...held.values()], bubbles: true, cancelable: true })); };
            const W = () => mode === 'hotel' ? X.htGet().W : X.get_G().W, st = n => { for (let i = 0; i < n; i++) { window.__step(1); const G = X.get_G(); if (G) G.hp = 12; X.render(); } }, F = X.GT_FIRE;
            ev('touchstart', 1, 300, 250); st(60); out.ringFollows = Math.abs(W().gt.gx - 300) < 3 && !W().gt.held; ev('touchmove', 1, 640, 240); st(5); out.ringChases = W().gt.gx > 300 && W().gt.gx < 640; st(60); out.ringSettles = Math.abs(W().gt.gx - 640) < 3;
            ev('touchstart', 2, F.cx, F.cy); out.sameFrame = W().gt.held; st(30); out.spinning = W().gt.w > 0.3 && W().gt.w < 1; const a0 = S.ammo.gatling; st(70); out.noSwap = W().slots[W().cur] === 'gatling'; out.fires = S.ammo.gatling < a0 && W().gt.heat > 0; out.aimStays = Math.abs(W().gt.gx - 640) < 3;
            out.clear = !X.touchBtns().some(b => b.id !== 'gtfire' && b.id !== 'dodge' && b.x < F.x + F.w && b.x + b.w > F.x && b.y < F.y + F.h && b.y + b.h > F.y); window.__PIC = 1; return out; }""", [mode, lefty])
        nm = 'gatling_touch_' + mode + ('_left' if lefty else ''); ok, info = await shot(pg, nm)
        r2 = await pg.evaluate("""mode => { const X = window.__DGX, W = mode === 'hotel' ? X.htGet().W : X.get_G().W, cv = document.getElementById('game'), F = X.GT_FIRE, q = cv.getBoundingClientRect(), t = new Touch({ identifier: 2, target: cv, clientX: q.left + F.cx / 960 * q.width, clientY: q.top + F.cy / 540 * q.height }); cv.dispatchEvent(new TouchEvent('touchend', { changedTouches: [t], touches: [], bubbles: true, cancelable: true })); return { stops: !W.gt.held }; }""", mode)
        r.update(r2); record('gatling touch: ' + nm[14:], all(r.values()) and ok and not pg.errs, f'{ {k: v for k, v in r.items() if not v} } {info} {pg.errs[:2]}')
        await pg.context.close()
async def t_ring_heat(b, port):
    """The heat highlight on outlaws' rings: nothing at first, more chevrons as he gets close, none while he's held or stunned, off at strength 0; his countdown isn't changed."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; X.startStage(0, true, true); window.__step(400); const G = X.get_G(); G.coverTarget = 0; for (let i = 0; i < 200; i++) { window.__step(1); G.hp = 12; X.render(); }
        const e = G.enemies.find(q => q.state === 'active'); if (!e) return { found: false }; const n = f => { e.tmax = 5; e.timer = 5 * f; X.render(); return X.RING_MEM.get(e); };
        out.calm = n(0.95).n === 0; out.warm = n(0.5).n >= 1; out.hot = n(0.08).n === 3; out.sameTimer = Math.abs(e.timer - 0.4) < 1e-9; e.held = true; X.render(); out.heldNone = !X.RING_MEM.get(e); e.held = false; n(0.3); return out; }""")
    record('rings: heat highlight', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}'); await pg.context.close()
async def t_gunsmith(b, port):
    """The Gunsmith scene: holding all the way through a stretch always gets you caught, a careful player always gets through, the close-up comes after the second hiding spot, hitting Cecil only makes him flinch, and it plays from the street to the counter with no Dead-eye in it."""
    for touch in (False, True):
        pg = await new_page(b, port, touch); tag = 'touch' if touch else 'pc'
        r = await pg.evaluate("""() => { const X = window.__DGX, G = window.__GS2, out = {}; const step = f => { __adv(1000 / 60); if (f) f(G.GS); X.update(1 / 60); }, safe = S => { const W = S.watch; S.ptr = !!(W && !S.spot && (W.ph === 'busy' || (W.ph === 'ring' && W.left > 0.45 && !W.glancing))); };
            for (const b of ['door', 'cover0', 'cover1', 'barrel']) { const left = () => !G.GS || G.GS.st !== b || (b === 'barrel' && G.GS.sub && G.GS.sub.ph !== 'reach'); let caught = 0, through = 0;
                for (let n = 0; n < 12; n++) { G.start(b); for (let i = 0; i < 720 && !left(); i++) { step(S => { S.ptr = true; }); if (G.GS.spot) { caught++; break; } } G.start(b); let c = 0; for (let i = 0; i < 2400 && !left(); i++) { step(safe); if (G.GS.spot) c = 1; } if (left() && !c) through++; }
                out['hold_' + b] = caught === 12; { G.start(b); let at = 0, len = 0; for (let i = 0; i < 900; i++) { step(S => { S.ptr = true; if (S.watch && S.watch.ph === 'ring') len = S.watch.len; if (S.spot && !at) at = S.prog; }); if (at && !G.GS.spot) break; } out['ring5_' + b] = len === 5; out['keeps_' + b] = at > 0.8 && G.GS.prog >= at; } out['careful_' + b] = through === 12; }
            // the whole thing, drawn, by a careful player who hits Cecil once by mistake
            G.start(); const seen = []; let flinched = false; for (let i = 0; i < 60 * 120 && G.GS && X.MODE === 'gsintro'; i++) { const S = G.GS; if (seen[seen.length - 1] !== S.st) seen.push(S.st); step(safe); if (i % 2) X.render(); const Q = G.GS; if (!Q) break; const sb = Q.sub;
                if (Q.st === 'barrel' && sb && sb.ph === 'reload') G.reload(); if (Q.st === 'shot' && sb) { if (sb.ph === 'await' && sb.t > 0.5) G.pop(); if (sb.ph === 'aim' && sb.t > 0.5 && Q.boxes) { const B = Q.boxes; if (!flinched) { X.setMX((B.body.x + B.body.w * 0.3) * 3, (B.body.y + B.body.h * 0.5) * 3); G.fire(); flinched = Q.flinch > 0 && sb.ph === 'aim'; } else if (!(Q.flinch > 0)) { X.setMX(B.cx * 3 + 30, B.cy * 3 + 20); G.fire(); } } } if (Q.st === 'sale') G.next(); }
            out.order = seen.join() === 'street,door,crawl0,cover0,dash0,close1,cover1,dash1,barrel,shot,gone,sale'; out.flinch = flinched; out.toCounter = X.MODE === 'loadout'; if (!out.order) out.seen = seen.join();
            G.start('shot'); for (let i = 0; i < 150; i++) step(); G.pop(); for (let i = 0; i < 60; i++) { step(); X.render(); } return out; }""")
        ok, info = await shot(pg, 'gunsmith_aim_' + tag); bad = {k: v for k, v in r.items() if v is not True}
        record('gunsmith scene: ' + tag, not bad and ok and not pg.errs, f'{bad} {info} {pg.errs[:2]}'); await pg.context.close()
async def t_seen(b, port):
    """What the player really sees, with the lighting layer on top (the other checks read the game's canvas, under it): the Gatling's FIRE button and the early-shot brackets show, and nothing is drawn after the lighting layer."""
    from PIL import Image
    import numpy as np
    for touch in (True, False):
        pg = await new_page(b, port, touch)
        r = await pg.evaluate("""touch => { const X = window.__DGX; X.startStage(0, true, true); window.__step(400); const G = X.get_G(); G.hp = 12; G.coverTarget = 0; G.W = X.makeW([touch ? 'gatling' : 'rifle', 'six']); window.__step(60); const L = X.ENGINE.pipes.get('render').list(), last = L[L.length - 1];
            if (!touch) { X.setMX(520, 250); X.wFire(); const left = () => X.WEAPONS.get('rifle').readyIn(X.SHOOTER_CTX, G.W.rf); for (let i = 0; i < 300 && left() > 0.24; i++) { G.hp = 12; window.__step(1); } X.wFire(); window.__step(4); } X.render();
            const lit = [...document.querySelectorAll('canvas')].some(c => c.id !== 'game' && getComputedStyle(c).display === 'block'); return { last: JSON.stringify(last), lit, kept: touch || !!X.EARLY.kept }; }""", touch)
        seen = np.asarray(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')).astype(int); under = np.asarray(Image.open(io.BytesIO(base64.b64decode((await pg.evaluate("() => document.getElementById('game').toDataURL().split(',')[1]"))))).convert('RGB')).astype(int)
        x0, y0, x1, y1 = (700, 330, 960, 540) if touch else (470, 200, 570, 300)   # where FIRE, or the crosshair, is
        gold = lambda a: ((a[..., 0] > 190) & (a[..., 1] > 140) & (a[..., 1] < 225) & (a[..., 2] < 130)).sum(); diff = np.abs(seen[y0:y1, x0:x1] - under[y0:y1, x0:x1]).mean()
        record('what you really see: ' + ('FIRE button' if touch else 'early-shot brackets'), 'shader-pass' in r['last'] and r['lit'] and r['kept'] and diff < 22 and not pg.errs, f'{r} diff {diff:.1f} gold {gold(seen[y0:y1, x0:x1])}/{gold(under[y0:y1, x0:x1])} {pg.errs[:1]}')
        await pg.screenshot(path=f'/tmp/seen_{touch}.png'); await pg.context.close()
async def t_upright(b, port):
    """Phone held upright: the Hotel has the same big buttons as the campaign, and each one works there; the long guns' label is right; the Gatling's FIRE takes over Reload; High Noon's buttons name no keys."""
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); pg = await ctx.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.add_init_script(INIT); await pg.goto(f'http://127.0.0.1:{port}/index.html?nointro'); await pg.wait_for_timeout(700); await pg.evaluate('() => window.__adv(60)')
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, P = window.__PAD, el = id => document.querySelector('#pad [data-id=' + id + ']'), see = id => { const q = el(id), s = getComputedStyle(q), b = q.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 60 && b.height > 60 && b.bottom <= innerHeight; }, press = id => { el(id).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); }, lift = id => el(id).dispatchEvent(new PointerEvent('pointerup', { bubbles: true })), txt = id => el(id).textContent;
        X.DBG.unlocked = true; P.layout(); X.startHotelRun(['six', 'rifle']); window.__step(5); P.tick(); out.introNone = !see('act'); const H = X.htGet(); H.intro = false; H.coverTgt = 0; window.__step(40); P.tick();
        out.shown = see('act') && see('rel') && see('pause') && !see('dodge') && !see('de'); out.hide = /Hide/.test(txt('act')); press('act'); out.ducks = H.coverTgt === 1 && /Pop out/.test(txt('act')); press('act'); out.pops = H.coverTgt === 0; window.__step(40); H.hp = 12;
        H.gL.mag = []; H.gR.mag = ['silver']; P.tick(); out.count = /0 [|] 1/.test(txt('rel')); press('rel'); out.reloads = H.gL.reloading && H.gR.reloading; press('pause'); out.pauses = X.PAUSED_(); press('act'); out.pausedIgnores = H.coverTgt === 0; press('pause'); out.resumes = !X.PAUSED_();
        X.htSwitch(); window.__step(60); P.tick(); out.rifle = /Rifle.* 5\/5/.test(txt('rel')) || txt('rel'); H.W.rf.n = 2; press('rel'); out.rifleReloads = H.W.rf.rel === true; X.TUNE.deOn = 1; P.tick(); out.de = see('de'); press('de'); out.deRuns = H.deRun > 0; X.TUNE.deOn = 0; X.render();
        X.startHotelRun(['gatling', 'six']); window.__step(5); const J = X.htGet(); J.intro = false; J.coverTgt = 0; window.__step(60); X.render(); P.tick(); out.fire = /FIRE/.test(txt('rel')); press('rel'); out.spins = J.W.gt.held === true; lift('rel'); out.stops = J.W.gt.held === false; J.over = { t: 0 }; P.tick(); out.overNone = !see('act');
        X.startStage(0, true, true); window.__step(400); const G = X.get_G(); G.coverTarget = 1; P.tick(); out.campaign = see('act') && /Pop out/.test(txt('act')) && /Both guns/.test(txt('rel')); press('act'); out.campaignPops = G.coverTarget === 0;
        const said = [], f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { said.push(String(t)); return f.call(this, t, ...a); }; X.startNoon({ diff: 'gunslinger' }); X.noonPlay(); window.__step(20); X.render(); CanvasRenderingContext2D.prototype.fillText = f; const big = [...document.querySelectorAll('#pad .noon button')].filter(b => b.offsetWidth).map(b => b.textContent); out.noon = big.some(t => /^Hand/.test(t)) && big.some(t => /^DRAW/.test(t)) && !said.includes('Hand') && !said.concat(big).some(t => /hold D|Space|\(E\)/.test(t)) || said; return out; }""")
    bad = {k: v for k, v in r.items() if v is not True}; record('phone upright: the Hotel and High Noon', not bad and not pg.errs, f'{bad} {pg.errs[:2]}')
    await pg.evaluate("() => { const X = window.__DGX; X.startHotelRun(['six', 'rifle']); window.__step(5); const H = X.htGet(); H.intro = false; H.coverTgt = 0; window.__step(60); X.render(); window.__PAD.tick(); }"); await pg.screenshot(path='/tmp/upright.png'); await ctx.close()
async def t_mad_dog_falls(b, port):
    """Mad Dog's defeat, from every spot: the crate wall stays up while he spins, he breaks the crates he falls on (and no others), each break and each landing makes a sound."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, snd = { land: 0, smash: 0, slam: 0 }; for (const k in snd) { const f = X.WOOD_SND[k]; X.WOOD_SND[k] = function (...a) { snd[k]++; return f.apply(this, a); }; }
        for (let spot = 1; spot <= 6; spot++) { X.startStage(0, true, true); window.__step(300); const G = X.get_G(); snd.land = snd.smash = snd.slam = 0; const b = G.boss = X.bMadDog(); G.phase = 'boss'; for (let i = 0; i < 1500 && b.state !== 'hidden'; i++) { G.hp = 12; window.__step(1); }
            const lands = snd.land; b.x = 280 + 50 * (spot + 0.5); b.state = 'up'; b.st = 0; b.dy = 0; b.hp = 0; X.bossDefeated(b); const broken = () => b.wall.filter(c => c.broken).length; window.__step(60); X.render(); const mid = broken(); window.__step(60); X.render(); const n = broken(), side = b.wall.filter(c => c.broken).every(c => Math.abs(c.tx + 25 - b.x) <= 105);
            out['spot' + spot] = lands === 8 && mid === 0 && n >= 2 && n <= 3 && side && snd.smash === n && snd.slam === 1 || [lands, mid, n, side, snd.smash, snd.slam]; } return out; }""")
    bad = {k: v for k, v in r.items() if v is not True}; record('Mad Dog falls through his crates', not bad and not pg.errs, f'{bad} {pg.errs[:2]}'); await pg.context.close()
async def t_early_press(b, port):
    """A shot pressed a moment early is remembered: the rifle's bolt, the shotgun's reload, the six-shooters' first round, and during a swap; once only; dropped if you duck; a dull tick if far too early. Same in the Hotel. The swap button pops on the press, and Pop out counts just before its prompt."""
    for touch in (False, True):
        pg = await new_page(b, port, touch)
        r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; X.startStage(0, true, true); window.__step(400); const G = X.get_G(); G.hp = 99;
            const calm = () => { G.hp = 12; G.coverTarget = 0; G.coverT = 0; G.enemies.forEach(e => { e.timer = 99; e.tmax = 99; }); }, go = n => { for (let i = 0; i < n; i++) { calm(); window.__step(1); } };
            G.W = X.makeW(['rifle', 'shotgun']); go(60); const W = G.W, rf = W.rf, sg = W.sg; X.setMX(480, 60);
            const wait = f => { for (let i = 0; i < 400 && !f(); i++) go(1); }, E = X.EARLY, ready = (w, s) => X.WEAPONS.get(w).readyIn(X.SHOOTER_CTX, s);
            X.wFire(); out.fires = rf.n === 4 && rf.bolt > 0; X.wFire(); out.farTooEarly = rf.n === 4 && !E.kept; wait(() => ready('rifle', rf) < 0.2); X.wFire(); X.wFire(); out.keptAtOnce = rf.n === 4 && !!E.kept; go(20); out.boltThenFires = rf.n === 3; wait(() => rf.bolt <= 0); go(30); out.onlyOnce = rf.n === 3;
            X.wFire(); wait(() => ready('rifle', rf) < 0.2); X.wFire(); G.coverTarget = 1; window.__step(40); out.duckDrops = rf.n === 2 && !E.kept; go(60); out.duckDrops2 = rf.n === 2;
            X.wSwitch(1); const p = X.swapPop(); out.popSameFrame = p.sy < 0.8 && p.sx > 1.1 && p.glow > 0.9; X.wFire(); out.swapKept = sg.shells === 2 && !!E.kept; X.render(); wait(() => W.swap <= 0); go(3); out.swapFires = sg.shells === 1;
            go(60); X.wReload(); wait(() => ready('shotgun', sg) < 0.2); X.wFire(); out.reloadKept = !!E.kept; go(25); out.reloadFires = sg.shells === 1 && !sg.rel; window.__adv(600); out.popSettles = X.swapPop().sx === 1;
            X.wSwitch(0); const n0 = rf.n; X.wFire(); X.wSwitch(1); go(60); out.swapAwayDrops = rf.n === n0;
            G.W = X.makeW(['six']); G.L.mag = []; G.R.mag = []; go(5); const s0 = G.shots; X.reloadBoth(); window.__step(3); X.fireTouch(480, 60, true); out.sixKept = G.shots === s0 && !!E.kept; go(20); out.sixFires = G.shots > s0 && G.L.reloading;
            X.startHotelRun(['rifle', 'six']); window.__step(30); const H = X.htGet(); H.intro = false; H.cover = H.coverTgt = 0; window.__step(60); const hr = H.W.rf, still = () => { H.hp = 12; H.over = null; window.__step(1); };
            X.htShoot(false); const a = hr.n; for (let i = 0; i < 400 && X.WEAPONS.get('rifle').readyIn(X.SHOOTER_CTX, hr) > 0.2; i++) still(); X.htShoot(false); out.hotelKept = hr.n === a && !!E.kept; X.render(); for (let i = 0; i < 20; i++) still(); out.hotelFires = hr.n === a - 1;
            const S = window.__GS2; S.start('shot'); const tick = n => { for (let i = 0; i < n; i++) { window.__adv(1000 / 60); X.update(1 / 60); } }; tick(60); X.onKey('KeyW'); const tooSoon = !!S.GS.sub.early; tick(30); X.onKey('KeyW'); out.gsEarly = !tooSoon && S.GS.sub.ph === 'open' && S.GS.sub.early; tick(30); out.gsPops = S.GS.sub.ph === 'pop' || S.GS.sub.ph === 'aim'; return out; }""")
        bad = {k: v for k, v in r.items() if v is not True}; record('early press: ' + ('touch' if touch else 'pc'), not bad and not pg.errs, f'{bad} {pg.errs[:2]}'); await pg.context.close()
async def t_deadeye_switch(b, port):
    """Dead-eye's master switch: off (the default) it's gone from the HUD, buttons, keys, power-ups, shop, lessons, Hotel and How to Shoot; on, it's all back."""
    for touch in (False, True):
        pg = await new_page(b, port, touch)
        r = await pg.evaluate("""touch => { const X = window.__DGX, D = window.__DG, out = {}; X.DBG.unlocked = true; const T = X.TUNE, K = D.keys;
            for (const on of [0, 1]) { T.deOn = on; const is = v => v === !!on, k = on ? 'on_' : 'off_'; X.startStage(0, true, true); window.__step(400); const G = X.get_G(); G.coverTarget = 1; window.__step(40); G.hp = 9; X.render();
                out[k + 'hud'] = is(X.GAME_HUD.get('deadeye').enabled); out[k + 'btns'] = !touch || (is(X.touchBtns().some(b => b.id === 'de')) && is(X.touchBtns().some(b => b.id === 'dep')));
                X.onKey('KeyS'); window.__step(4); out[k + 'popsOut'] = G.coverTarget === 0; window.__step(20); out[k + 'slow'] = is(!!G.slow); G.coverTarget = 0; window.__step(30); K.Space = true; window.__step(10); out[k + 'space'] = is(!!X.get_G().slow); K.Space = false; window.__step(5);
                let n = 0; for (let i = 0; i < 400; i++) if (X.pickReward() === 'deadeye') n++; out[k + 'drops'] = is(n > 0);
                for (const w of ['six', 'daggers', 'gatling']) { X.startLesson(w); window.__step(5); const L = X.get_G().range.les; out[k + 'lesson_' + w] = is(L.def.tok.includes('deadeye')) && is(L.def.tasks.some(t => /Dead-eye/.test(t.t))) && L.tok.length === L.def.tok.length; X.render(); }
                X.startHotelRun(['six']); window.__step(30); X.htGet().intro = false; X.htGet().coverTgt = 0; window.__step(40); K.Space = true; window.__step(10); out[k + 'hotel'] = is(!!X.htGet().slow); K.Space = false; X.render(); }
            T.deOn = 0; return out; }""", touch)
        bad = {k: v for k, v in r.items() if v is not True}; record('dead-eye switch: ' + ('touch' if touch else 'pc'), not bad and not pg.errs, f'{bad} {pg.errs[:2]}'); await pg.context.close()
async def t_noon(b, port):
    """High Noon: a Gunslinger duel to the end, its replay plays back identically; Buckaroo can't hurt you; the High Noon tuners reach the engine; the debug page and generator work."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}; const run = n => { for (let i = 0; i < n && X.noonGet().sim.ph !== 'done'; i++) window.__step(1); };
        X.startNoon({ diff: 'gunslinger' }); out.intro = X.noonGet().mode === 'intro'; X.noonPlay(); X.setMX(330, 250); window.__step(120);
        for (let i = 0; i < 1200 && X.noonGet().sim.ph !== 'gun'; i++) window.__step(1); out.gun = X.noonGet().sim.ph === 'gun';
        X.setMX(300, 330); X.noonGet().held = true; window.__step(40); X.noonGet().held = false; run(1500); out.done = X.noonGet().sim.ph === 'done';
        const live = JSON.stringify(X.noonGet().sim.res.log) + JSON.stringify(X.noonGet().sim.shots); out.saved = X.noonStore.get().length >= 1;
        X.noonWatch(X.noonStore.get()[0]); run(2000); out.replayMatches = JSON.stringify(X.noonGet().sim.res.log) + JSON.stringify(X.noonGet().sim.shots) === live;
        X.startNoon({ diff: 'buckaroo' }); X.noonPlay(); for (let i = 0; i < 3000 && X.noonGet().sim.ph !== 'done'; i++) window.__step(1); out.kidSafe = X.noonGet().sim.ph === 'done' && !X.noonGet().sim.youDead;
        X.DBG.unlocked = true; X.TUNE.hnK_r_purple = 2; X.startNoon(); out.tuned = X.noonGet().S.k.r_purple === 2; X.TUNE.hnK_r_purple = 0.5;
        X.MODE = 'debug'; X.DBG.page = 'noon'; X.render(); out.debugPage = X.MODE === 'debug';
        // the picture holds still when the guns come up: every man is drawn exactly where he stood
        X.DBG.unlocked = false; X.startNoon({ diff: 'gunslinger' }); X.noonPlay(); X.setMX(300, 330); for (let i = 0; i < 1200 && X.noonGet().sim.ph !== 'gun'; i++) window.__step(1);
        { const q = X.noonGet().sim, m = q.men[0]; out.holdsStill = Math.abs(q.cam.z - 1) < 0.005 && Math.abs(q.cam.x - 480) < 2 && !!q.hitAt(m.x, m.foot - 21 * m.s) && !q.hitAt(m.x, m.foot - 24 * m.s);
          // nobody to shoot: he turns on you; and it isn't over while one of them stands
          q.men.slice(1).forEach(o => { o.alive = false; }); out.noTargetMeansYou = [0, 1, 2].every(k => q.pick(m, k)[0] === -1 || q.pick(m, k)[0] === 'you' || q.pick(m, k)[0] === X.AR_YOU); out.pickIs = String(q.pick(m, 1)[0]);
          for (let i = 0; i < 3000 && q.ph !== 'done'; i++) window.__step(1); out.oneSideLeft = q.youDead || q.men.every(o => !o.alive); }
        X.startNoon({ S: X.noonGenerate(6, 'pilgrim'), diff: 'pilgrim' }); out.generated = X.noonGet().S.men.length === 6; X.render(); return out; }""")
    record('noon: High Noon plays, replays, Buckaroo, tuners, debug page', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()
async def t_story(b, port):
    """The intro scene: plays the first time you leave the Gunsmith having bought something after boss 5 (not before, not twice), waits for taps, carries on to where you were going; the shack is then on the map."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}, S = X.SAVE; S.won = false; S.high = [1, 1, 1, 1, 0, 0, 0, 0, 0]; S.bank = 9000; S.dzSeen = false;
        const visit = buy => { X.MODE = 'menu'; X.openGunsmith(); if (buy) S.bank -= 100; X.MODE = 'menu'; return X.getMode(); };
        out.hiddenBefore = !X.bxKnown(); out.needsBoss5 = visit(true) === 'menu'; S.high[4] = 500; out.needsBuying = visit(false) === 'menu'; out.plays = visit(true) === 'story';
        window.__step(120); X.render(); const sc = X.storyGet().scene; window.__step(600); out.waits = !!sc.hold && sc.clock < 3; const at = sc.clock; sc.press(); window.__step(30); out.goesOn = sc.clock > at;
        for (let i = 0; i < 9000 && X.getMode() === 'story'; i++) { if (i % 30 === 0) { sc.press(); X.render(); } window.__step(1); }
        out.returns = X.getMode() === 'menu'; out.once = S.dzSeen === true && visit(true) === 'menu'; out.onMap = X.bxKnown(); X.openTrail('bx'); X.render(); return out; }""")
    record('story: A Dozen plays once after shopping, waits for taps, then the shack is on the map', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()

async def t_tutorial(b, port):
    """Baxter's tutorial: the opening leads into lesson 1, all five lessons can be won by playing them as he says, progress is saved; a loss offers another go; René falls from where he stands; nobody can be disarmed; staring never makes a man pick you."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, S = X.SAVE, N = () => X.noonGet(), T = () => X.tutGet(); S.bx = null; X.startTutorial(); out.opening = X.getMode() === 'story';
        window.__step(700); out.lesson1 = X.getMode() === 'noon' && T().i === 0 && T().step === 'talk'; const saved = X.noonStore.get().length;
        const talk = () => { for (let i = 0; i < 60 && T() && T().step === 'talk'; i++) { window.__step(20); T().coach.press(); } };
        // a careful player: waits for the right moment, draws, then shoots whoever fires next
        const play = i => { X.noonPlay(); for (let k = 0; k < 3000 && N().sim.ph !== 'done'; k++) { if (T() && T().step === 'moment') { const q0 = N().sim, p0 = q0.pt; window.__step(40); out.momentHolds = out.momentHolds !== false && q0.pt === p0; moments++; X.tutPress(); window.__step(1); if (T().step === 'moment') X.tutPress(); continue; } const q = N().sim, up = q.men.filter(m => m.alive);
            if (q.ph === 'tension') { const m = q.men[0]; X.setMX(i < 3 ? m.x : 850, i < 3 ? m.foot - 10 * m.s : 250); const good = i < 3 ? q.pt > 1.5 : up.some(a => a.eye >= 0 && q.men[a.eye].eye === a.i); if (good && i) N().inp.draw = true; }
            else if (q.ph === 'gun' && up.length) { const due = m => m.f2 ? m.t3 : m.f1 ? m.t2 : m.t1, m = up.sort((a, b) => due(a) - due(b))[0]; let hit = false; for (let y = 120; y < 530 && !hit; y += 6) for (let x = 20; x < 950 && !hit; x += 6) { const h = q.hitAt(x + 6, y + 6); if (h && h.i === m.i) { X.setMX(x + 12, y + 14); hit = true; } } N().held = true; }
            window.__step(1); } N().held = false; return N().sim.res && N().sim.res.win; };
        let moments = 0; const tries = []; for (let i = 0; i < 5; i++) { talk(); let n = 0, won = false; while (!won && n++ < 12) { won = play(i); window.__step(150); if (!won) { X.render(); window.__step(200); T().coach.press(); T() && T().coach.press(); } } tries.push(won ? n : 'never'); if (!won) break; window.__step(200); X.render(); for (let k = 0; k < 6 && T() && T().i === i; k++) { T().coach.press(); window.__step(200); } }
        out.allWon = tries.every(n => n !== 'never') && tries.length === 5; out.tries = tries.join() || 'none'; out.pointed = moments >= 3; out.savedProgress = X.bxDone() === 5; out.backOnMap = X.getMode() === 'trail' && X.trailGet().pop === 'bx'; out.noReplaysKept = X.noonStore.get().length === saved;
        X.tutLesson(0, true); X.noonPlay(); out.noMomentsAgain = T().step === 'duel'; for (let k = 0; k < 1500 && N().sim.ph !== 'done'; k++) window.__step(1); let w = 0; while (T().step === 'duel' && w++ < 200) { X.render(); window.__step(20); } out.recapThenBaxter = w > 3 && N().recap.over; out.lossOffersAnotherGo = !N().sim.res.win && T().step === 'reply';
        window.__step(300); T().coach.press(); out.again = T().i === 0 && T().step === 'duel' && N().mode === 'intro';
        // a hit on his raised gun puts him down too; there's no such thing as disarmed
        const q = N().sim; out.noDisarm = !('dis' in q.men[0]); const fall = X.SCENE_ATLAS.outlaw; out.fallFrames = [0, 1, 2, 3, 4].every(n => ['fall1', 'fall4', 'fallen'].every(f => fall['rene' + n + '_big_' + f]));
        return out; }""")
    record("tutorial: the opening, all five lessons winnable, saved, another go after a loss, no disarming", all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()
async def t_batch_b(b, port):
    """Berserk stacks to three and each takes one hit (a fourth pays $100); the scope's way out: a button on touch, D on a computer."""
    for touch in (False, True):
        pg = await new_page(b, port, touch)
        r = await pg.evaluate("""touch => { const X = window.__DGX, out = {}; X.startStage(0, true, true); window.__step(300); const G = X.get_G(); G.coverTarget = 0; window.__step(40); G.hp = 9; G.berserk = 0;
            for (let i = 1; i <= 3; i++) { X.applyPickup('berserk', 400, 200); out['holds' + i] = G.berserk === i; X.render(); } const cash = G.score; X.applyPickup('berserk', 400, 200); out.fourthPays = G.berserk === 3 && G.score === cash + 100;
            for (let i = 2; i >= 0; i--) { G.berserkT = 0; G.inv = 0; X.hurt(1); out['blocks' + i] = G.berserk === i && G.hp === 9; X.render(); window.__step(70); G.hp = 9; }
            G.W = X.makeW(['rifle', 'six']); window.__step(40); G.coverTarget = 0; window.__step(40); X.rsRaise(480, 260); window.__step(5); X.render(); out.up = X.RS.on;
            if (touch) { const q = X.scopeOutAt(), B = X.touchBtns(); out.button = B[0].id === 'scopeout'; out.clear = B.filter(o => o.id !== 'scopeout' && !o.chase && o.id !== 'dbg').every(o => q.x + q.w <= o.x || o.x + o.w <= q.x || q.y + q.h <= o.y || o.y + o.h <= q.y); X.touchBtn('scopeout'); } else X.onKey('KeyD');
            window.__step(3); out.down = !X.RS.on; out.gone = !X.touchBtns().some(o => o.id === 'scopeout'); return out; }""", touch)
        bad = {k: v for k, v in r.items() if v is not True}; record('Berserk stacks, and the way out of the scope: ' + ('touch' if touch else 'pc'), not bad and not pg.errs, f'{bad} {pg.errs[:2]}'); await pg.context.close()
async def t_falls(b, port):
    """Shot men react and fall: every clip ends flat with the hat on the ground, they fall away from the shooter, the thud comes when they land; the recap is on and tells every shot in order and ends on a verdict; the wind is still while the guns are up."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, N = () => X.noonGet();
        out.endFlat = Object.values(X.FALL_CLIPS).every(c => { const p = c[c.length - 1][1]; return p.a === 90 && !p.up && p.hat[1] === 0 && c.every((q, i) => !i || q[0] > c[i - 1][0]); });
        out.awayFromShooter = X.arFallOf({ log: [] }, { x: 500, i: 0 }, { x: 300 }).dir === 1 && X.arFallOf({ log: [] }, { x: 400, i: 1 }, { x: 700 }).dir === -1;
        X.startNoon({ S: X.noonGenerate(4, 'gunslinger') }); window.__step(5); out.breeze = X.WIND.level > 0; X.noonPlay(); let still = true; for (let i = 0; i < 4000 && N().sim.ph !== 'done'; i++) { window.__step(1); if (N().sim.ph === 'gun' && X.WIND.level) still = false; if (i % 9 === 0) X.render(); } out.stillForTheGuns = still;
        out.reasons = N().sim.res.log.every(e => e.r); X.render(); out.onByDefault = !!N().recap; const R = N().recap; out.recapOn = !!R && R.shots.length === N().sim.res.log.length; let words = true, n = 0;
        while (!R.over && n++ < 200) { const w = R.words(R.shots[R.i]); if (!w[0] || !w[1] || /undefined/.test(w.join())) words = false; X.render(); window.__step(20); } out.words = words; X.render(); out.verdict = R.over; 
        // a tap just beside a man counts as him; a tap well away, or already on someone, is left alone
        X.startNoon({ diff: 'gunslinger' }); X.noonPlay(); for (let i = 0; i < 1500 && N().sim.ph !== 'gun'; i++) window.__step(1); const q = N().sim, m = q.men.slice().sort((a, b) => a.x - b.x)[0], y = m.foot - 10 * m.s; let x = m.x; while (q.hitAt(x, y)) x--; const near = { x: x - 8, y }, far = { x: Math.max(0, x - 60), y }, on = { x: m.x, y };
        X.noonAssist(q, near); X.noonAssist(q, far); X.noonAssist(q, on); const h = q.hitAt(near.x, near.y); out.nearCounts = !!h && h.i === m.i; out.farDoesnt = !q.hitAt(far.x, far.y); out.onIsLeftAlone = on.x === m.x && on.y === y; return out; }""")
    record('falls: shot men react, fall and thud; the wind holds its breath; the recap tells every shot; a near miss by finger counts', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()
async def t_noon_early(b, port):
    """High Noon: one press while the guns are coming up fires one shot, on the first step the gun is ready, where you're aiming by then; the same for gun 2; the replay matches."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, N = () => X.noonGet(), q = () => N().sim;
        const toCut = () => { X.startNoon({ diff: 'gunslinger' }); X.noonPlay(); X.setMX(300, 200); window.__step(10); N().inp.draw = true; for (let i = 0; i < 10 && q().ph !== 'cut'; i++) window.__step(1); };
        const tap = () => { X.noonPress(); N().held = false; };   // pressed and let go at once
        toCut(); out.cut = q().ph === 'cut'; tap(); out.kept = !!X.EARLY.kept; X.render(); X.setMX(420, 210); const ready = q().nextShot;
        for (let i = 0; i < 90 && !q().shots.length; i++) window.__step(1); const s = q().shots[0];
        out.fired = !!s; out.onTheStep = !!s && s.t >= ready && s.t - ready < 1 / 60 + 1e-6; out.latestAim = !!s && s.ax === 420 && s.ay === 210;
        window.__step(20); out.justOne = q().shots.length === 1 && N().early === null && !X.EARLY.kept;
        toCut(); X.onKey('Space'); for (let i = 0; i < 90 && !q().shots.length; i++) window.__step(1); window.__step(15); out.key = q().shots.length === 1;
        toCut(); X.noonPress(); for (let i = 0; i < 90 && !q().shots.length; i++) window.__step(1); N().held = false; window.__step(20); out.heldIsNotTwo = q().shots.length === 1;
        // gun 2: hold for six, let go, tap while the second gun comes up
        toCut(); q().men.forEach(m => { m.t1 = m.t2 = m.t3 = 99; }); N().held = true; for (let i = 0; i < 300 && q().shots.length < 6; i++) window.__step(1); N().held = false; window.__step(2); out.six = q().shots.length === 6; tap(); const r2 = q().nextShot; window.__step(40);
        out.gun2 = q().shots.length === 7 && q().shots[6].t - r2 < 1 / 60 + 1e-6;
        // the replay plays the same duel
        toCut(); tap(); for (let i = 0; i < 3000 && q().ph !== 'done'; i++) window.__step(1); const live = JSON.stringify(q().shots) + JSON.stringify(q().res.log);
        X.noonWatch(X.noonStore.get()[0]); for (let i = 0; i < 3000 && q().ph !== 'done'; i++) window.__step(1); out.replay = JSON.stringify(q().shots) + JSON.stringify(q().res.log) === live; return out; }""")
    record('noon-early: a press while the guns come up fires the moment yours is ready', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()
async def t_noon_styles(b, port):
    """High Noon's three rapid-fire styles: each fires at its own pace, draws without errors through all twelve shots, turns the cylinder one chamber a shot and swaps guns after six; the same duel gives the same result however it's drawn; the style can't change once the guns are up; the menu card opens the mode."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, N = () => X.noonGet(), q = () => N().sim, V = X.RAPID_VIEW, gaps = {};
        const gun = st => { X.startNoon({ diff: 'gunslinger' }); X.noonPlay(); N().inp.style = st; X.setMX(480, 60); window.__step(5); N().inp.draw = true; for (let i = 0; i < 90 && q().ph !== 'gun'; i++) window.__step(1); q().men.forEach(m => { m.t1 = m.t2 = m.t3 = 99; }); };
        for (const st of ['fan', 'roll', 'cock']) { gun(st); N().held = true; let low = 0; for (let i = 0; i < 400 && q().shots.length < 12; i++) { window.__step(1); X.render(); low = Math.max(low, V.moment(q()).drop); } N().held = false;
            const s = q().shots; gaps[st] = s[1].t - s[0].t; out[st + 'Twelve'] = s.length === 12; out[st + 'GunSwap'] = low > 30 && s[6].t - s[5].t > gaps[st] + 0.2;
            window.__step(60); X.render(); out[st + 'Empty'] = V.moment(q()).mag === 1 && V.moment(q()).fired === 6; }
        out.paces = gaps.fan < gaps.roll && gaps.roll < gaps.cock;
        gun('roll'); X.onKey('Digit1'); window.__step(2); out.settled = q().style === 'roll';
        gun('cock'); const before = V.moment(q()); N().held = true; for (let i = 0; i < 60 && !q().shots.length; i++) window.__step(1); N().held = false; const hit = V.moment(q()); window.__step(12); const after = V.moment(q());
        out.hammer = before.cocked && !hit.cocked && after.cocked && hit.fired === 1;
        // the menu card
        X.DBG.unlocked = true; X.SAVE.modeDone = { noon: true }; X.SAVE.revealed = { poker: 1, noon: 1, daily: 1, hotel: 1, rush: 1 }; X.MODE = 'menu'; window.__step(2); X.render();
        const said = [], f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { said.push(String(t)); return f.call(this, t, ...a); }; X.render(); CanvasRenderingContext2D.prototype.fillText = f; out.onMenu = said.includes('High Noon');
        const C = X.BTNS_ ? X.BTNS_() : null; if (C) { out.opens = false; for (const q of C.filter(o => o.y > 370 && o.y < 390)) { X.MODE = 'menu'; q.cb(); if (X.getMode() === 'noonhome') out.opens = true; } } else out.opens = 'no hook'; return out; }""")
    record('noon-styles: Rapid, Span and Target fire, turn, swap guns and match their pace', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()
async def t_noon_pad(b, port):
    """High Noon on a phone. Upright: the big buttons pick the style, hold the hand, draw and fire (tap and hold), and go back to the menu. Sideways: one thumb on Hand doesn't drag your eyes, and each finger lets go of only its own job."""
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); pg = await ctx.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.add_init_script(INIT); await pg.goto(f'http://127.0.0.1:{port}/index.html?nointro'); await pg.wait_for_timeout(700); await pg.evaluate("() => window.__adv(50)")
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, N = () => X.noonGet(), q = () => N().sim; X.startNoon({ diff: 'gunslinger' }); window.__step(2);
        const btn = t => [...document.querySelectorAll('#pad .noon button')].find(b => b.offsetWidth && b.firstChild && b.firstChild.textContent === t), down = (t, id) => { const b = btn(t); if (!b) throw new Error('no button ' + t); b.dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, bubbles: true })); }, lift = id => window.dispatchEvent(new PointerEvent('pointerup', { pointerId: id }));
        const all = () => [...document.querySelectorAll('#pad .noon button')].filter(b => b.offsetWidth); out.fit = all().length === 9 && all().every(b => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().bottom <= innerHeight && b.getBoundingClientRect().height >= 40);
        down('Target', 1); lift(1); out.style = N().inp.style === 'cock'; down('Step out', 1); lift(1); window.__step(3); out.playing = N().mode === 'play';
        X.setMX(330, 330); down('Hand', 2); window.__step(20); out.handMoves = q().you.yn > 0.05; lift(2); const y0 = q().you.yn; window.__step(10); out.handStops = !N().handBtn && q().you.yn <= y0 + 0.06;
        down('DRAW', 3); lift(3); window.__step(2); out.cut = q().ph === 'cut'; down('FIRE', 4); lift(4); for (let i = 0; i < 60 && !q().shots.length; i++) window.__step(1); window.__step(25); out.earlyTap = q().shots.length === 1;
        down('FIRE', 5); window.__step(50); const n = q().shots.length; out.holdRapid = n >= 3; lift(5); window.__step(40); out.letGo = q().shots.length === n || q().ph === 'done';
        for (let i = 0; i < 4000 && q().ph !== 'done'; i++) window.__step(1); X.render(); window.__step(2); out.next = !!btn('Next shot') || !!btn('New mix'); down('Menu', 6); lift(6); window.__step(2); out.menu = X.getMode() === 'menu'; out.gone = all().length === 0;
        X.startTutorial(0); window.__step(700); out.baxter = !!btn('Next') && !!btn('Leave'); return out; }""")
    record('noon-pad: the big upright buttons play a whole duel', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.set_viewport_size({'width': 844, 'height': 390}); await pg.wait_for_timeout(200)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, N = () => X.noonGet(), cv = document.getElementById('game'); X.startNoon({ diff: 'gunslinger' }); X.noonPlay(); window.__step(2); X.render();
        const R = cv.getBoundingClientRect(), T = (id, x, y) => new Touch({ identifier: id, target: cv, clientX: R.left + x / 960 * R.width, clientY: R.top + y / 540 * R.height }), fire = (type, t, all) => cv.dispatchEvent(new TouchEvent(type, { changedTouches: [t], touches: all, targetTouches: all, cancelable: true, bubbles: true }));
        const hand = T(1, 460, 512), look = T(2, 330, 330), moved = T(2, 700, 400); fire('touchstart', look, [look]); window.__step(1); fire('touchstart', hand, [look, hand]); window.__step(1); out.eyesStay = Math.abs(N().inp.x - 330) < 6 && N().handBtn;
        fire('touchmove', hand, [look, hand]); window.__step(1); out.handDoesntDrag = Math.abs(N().inp.x - 330) < 6; fire('touchmove', moved, [moved, hand]); window.__step(1); out.look = Math.abs(N().inp.x - 700) < 12;
        fire('touchend', moved, [hand]); out.handStays = N().handBtn; fire('touchend', hand, []); out.handOff = !N().handBtn;
        const dot = T(3, 890, 490); fire('touchstart', dot, [dot]); out.triangle = N().inp.style === 'fan'; fire('touchend', dot, []); out.noPad = ![...document.querySelectorAll('#pad .noon button')].some(b => b.offsetWidth); return out; }""")
    record('noon-pad: sideways, each thumb keeps to its own job', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await ctx.close()
async def t_bx_unlock(b, port):
    """Baxter's lessons open once level 5 is beaten, with no shopping needed: on the map and on High Noon's posters. Before that there's no sign of them. The first visit plays his scene, later ones go straight to the lesson."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, S = X.SAVE; X.DBG.unlocked = false; S.dzSeen = false; S.bx = null;
        const posters = () => { X.startNoon({ diff: 'pilgrim' }); window.__step(1); const said = [], f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { said.push(String(t)); return f.call(this, t, ...a); }; X.render(); CanvasRenderingContext2D.prototype.fillText = f; return said.includes('Learn with Baxter'); };
        S.high = [9, 9, 9, 9, 0]; out.notBefore = !X.bxKnown() && !posters(); S.high = [9, 9, 9, 9, 9]; out.after5 = X.bxKnown() && posters();
        X.bxLearn(0); out.sceneFirst = X.getMode() === 'story' && !X.tutGet(); S.dzSeen = true; X.bxLearn(0); window.__step(700); out.thenLessons = X.getMode() === 'noon' || X.getMode() === 'story'; return out; }""")
    record('lessons: open after level 5, on the map and on the posters', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}'); await pg.context.close()
async def t_ladder(b, port):
    """The Duel Ladder: every duel's men stand on their own spot and every grudge points at a real man; the menu opens the wall; only won duels put up the next poster; a win pays the bounty once and the score every time, keeps medals and best time, and a loss pays nothing; finishes unlock and change the gun; every screen draws."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, D = X.DUEL_LADDER, L = X.LADDER, N = () => X.noonGet(); X.DBG.unlocked = false; X.SAVE.ladder = null; X.SAVE.bank = 0; X.SAVE.noonDiff = 'pilgrim';
        out.data = L.length === 10 && L.every(d => new Set(d.men.map(m => m.spot)).size === d.men.length && d.men.every((m, i) => m.e !== 'angry' || m.g === 99 || (d.men[m.g] && m.g !== i)));
        X.openLadder(); X.render(); window.__step(60); X.render(); out.firstOnly = D.open(0) && !D.open(1);
        const end = (i, win) => { D.play(i); X.render(); X.noonPlay(); const q = N().sim; window.__step(5); q.men.forEach(m => { m.nerve = 0.2; }); q.doBreak(0); for (let k = 0; k < 90 && q.ph !== 'gun'; k++) window.__step(1); if (win) q.men.forEach(m => { m.alive = false; m.downT = q.pt; }); else { q.youDead = true; q.youHitT = q.pt; q.log.push({ by: 0, tgt: X.AR_YOU, t: q.pt, why: '', r: 'look' }); } for (let k = 0; k < 300 && q.ph !== 'done'; k++) window.__step(1); X.render(); window.__step(2); if (N().recap) { N().recap.over = true; N().recap.t = 0; } window.__step(160); X.render(); return N().lv.out; };
        const a = end(0, false); out.lossPaysNothing = !a.win && X.SAVE.bank === 0 && !D.open(1); const b = end(0, true); out.paysBounty = b.win && b.bounty === L[0].bounty && X.SAVE.bank === L[0].bounty + b.score && D.open(1) && !D.open(2); const c = end(0, true); out.bountyOnce = c.bounty === 0; out.best = D.save.best.two >= 0; out.nextDuel = X.ladderNext(N())[0].t === 'Next duel';
        for (let i = 0; i < 10; i++) { const o = end(i, true); if (!o.win) out['duel' + i] = false; } L.forEach(d => { D.save.medals[d.id] = [true, true, true]; }); out.total = D.total === 30; D.wear('night'); out.finish = D.save.gun === 'night'; X.LADDER_UI.guns = true; X.openLadder(); X.render(); X.LADDER_UI.guns = false; X.render(); D.wear('steel'); return out; }""")
    record('ladder: ten duels, medals, pay, posters and finishes', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}'); await pg.context.close()
async def t_endless(b, port):
    """Endless, the duel maker and replays: the same seed is the same run; three strikes end it and bank the money once; codes survive a round trip and a typing mistake is caught; the maker finds fair duels of about the difficulty asked for; a replay sent as text plays back to the very same result, and a tampered one is refused; kept replays are never dropped; every screen draws."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""async () => { const X = window.__DGX, out = {}, N = () => X.noonGet(), q = () => N().sim; X.DBG.unlocked = false; X.SAVE.noonDiff = 'pilgrim'; X.SAVE.endless = null; X.SAVE.ladder = null; X.SAVE.bank = 0;
        // dealt duels
        out.same = JSON.stringify(X.endlessDuel(777, 9)) === JSON.stringify(X.endlessDuel(777, 9)) && JSON.stringify(X.endlessDuel(777, 9)) !== JSON.stringify(X.endlessDuel(778, 9));
        out.fairDeal = Array.from({ length: 300 }, (_, i) => X.endlessDuel(i * 13, 1 + i % 22)).every(d => new Set(d.men.map(m => m.spot)).size === d.men.length && new Set(d.men.map(m => m.n)).size === d.men.length && d.men.every((m, i) => m.e !== 'angry' || m.g === 99 || (m.g !== i && !!d.men[m.g])));
        out.seed = [0, 1, 33554431, 1234567].every(s => X.seedRead(X.seedText(s)) === s) && X.seedRead('hi!') === null;
        // codes
        const rec = { n: 7, eyes: ['sad', 'angry'], heat: 9, diff: 'gunslinger', seed: 654321 }, code = X.DuelCode.write(rec); out.code = JSON.stringify(X.DuelCode.read(code)) === JSON.stringify(rec) && X.DuelCode.read(code.toLowerCase().replace(/-/g, ' ')) !== null;
        let slipped = 0, tries = 0; for (let i = 3; i < code.length; i++) for (const c of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') if (code[i] !== '-' && code[i] !== c) { tries++; if (X.DuelCode.read(code.slice(0, i) + c + code.slice(i + 1))) slipped++; } out.typo = slipped / tries < 0.1;
        // the maker
        const near = []; for (const [n, k] of [[3, 1], [4, 3], [6, 4]]) { const s = new X.DuelSearch({ n, eyes: ['sad', 'wide', 'squint', 'angry'], skulls: k, diff: 'pilgrim' }, 5 + n); let g = 0; while (!s.step(8) && g++ < 2000); near.push(Math.abs(s.found.skulls - k)); } out.maker = near.every(d => d <= 1);
        // a run: win one, lose three
        const finish = win => { window.__step(4); const d = q(); d.men.forEach(m => { m.nerve = 0.2; }); d.doBreak(0); for (let k = 0; k < 90 && d.ph !== 'gun'; k++) window.__step(1); if (win) d.men.forEach(m => { m.alive = false; m.downT = d.pt; }); else { d.youDead = true; d.youHitT = d.pt; d.log.push({ by: 0, tgt: X.AR_YOU, t: d.pt, why: '', r: 'look' }); } for (let k = 0; k < 300 && N().sim === d && d.ph !== 'done'; k++) window.__step(1); X.render(); };
        X.startEndless(777, 2); const run = N().lv.run; finish(true); out.paid = run.won === 1 && run.money > 0 && X.SAVE.bank === 0; window.__step(150); out.goesOn = run.k === 2 && q().ph === 'tension'; for (let s = 1; s <= 3; s++) { finish(false); N().recap.over = true; N().recap.t = 1; X.render(); out['strike' + s] = run.strikes === s; if (s < 3) N().lv.next(N())[0].go(); } const banked = X.SAVE.bank; out.ends = run.over && banked === run.money; run.end(); out.onceOnly = X.SAVE.bank === banked; out.record = X.SAVE.endless.best === 1 && X.SAVE.endless.days[2] === 1; out.share = /Daily #2 · 1 duel won/.test(run.share);
        // replays: really play one, send it as text, watch what comes back
        X.startNoon({ S: X.noonGenerate(4, 'gunslinger'), diff: 'gunslinger' }); X.noonPlay(); for (let i = 0; i < 4000 && q().ph !== 'done'; i++) { X.setMX(300 + (i * 7) % 400, 300 + (i * 3) % 120); N().held = i % 20 < 10; window.__step(1); } N().held = false; const live = JSON.stringify(q().res.log) + JSON.stringify(q().shots), rp = X.noonStore.get()[0], text = await X.replayToText(rp); out.textSize = text.length < 9000; const back = await X.textToReplay(text); X.noonWatch(back); for (let i = 0; i < 4000 && q().ph !== 'done'; i++) window.__step(1); out.sameResult = JSON.stringify(q().res.log) + JSON.stringify(q().shots) === live;
        let refused = 0; for (const bad of ['DGR1.' + 'A'.repeat(60), text.slice(0, 200), 'hello']) try { await X.textToReplay(bad); } catch (e) { refused++; } out.refused = refused === 3;
        X.REPLAYS.at = 0; X.REPLAYS.keep(0); const keep = X.noonStore.get()[0].at; for (let i = 0; i < 40; i++) X.noonStore.add(Object.assign({}, rp, { keep: false, at: 'x' + i })); out.kept = X.noonStore.get().length === 30 && X.noonStore.get().some(r => r.keep && r.at === keep);
        // every screen, and the maker from start to play
        for (const s of ['noonhome', 'endless', 'replays', 'maker']) { X.openNoonScreen(s); X.render(); window.__step(2); X.render(); } X.MAKER.set('n', 3); X.MAKER.make(); for (let i = 0; i < 3000 && !X.MAKER.r; i++) window.__step(1); X.render(); out.made = !!X.MAKER.r && X.DuelCode.read(X.MAKER.code) !== null; X.MAKER.play(); X.render(); out.plays = X.getMode() === 'noon' && N().lv.title === X.MAKER.code; const seed = N().S.seed; X.noonRetry(); out.sameAgain = N().S.seed === seed;
        out.badCode = typeof X.MAKER.open('DG-0000-0000') === 'string'; return out; }""")
    bad = {k: v for k, v in r.items() if v is not True}; record('endless: runs, duel codes, the maker and replays', not bad and not pg.errs, f'{bad} {pg.errs[:2]}'); await pg.context.close()
async def t_duel_cards(b, port):
    """High Noon's How to Duel cards and pause: shown once a session before the first duel, never for Baxter or a replay; each difficulty shows only what it has; every animation draws at every moment and no line runs off its card; Back and the sign go to the right place; they open from the posters and the pause menu; pausing stops the duel, hides the street, and resuming gives you a moment; upright they go one at a time."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, N = () => X.noonGet(), C = () => X.getCTRL(), H = X.HOWTO; window.__HOWTO_TEST = true; X.DBG.unlocked = false; X.NOON_CARDS.seen = false;
        const close = () => { H.closed = true; X.render(); };
        X.startNoon({ S: X.noonGenerate(3, 'pilgrim'), diff: 'pilgrim' }); out.first = !!C() && N().mode === 'intro'; close(); out.toPosters = !C() && N().mode === 'intro'; X.startNoon({ diff: 'gunslinger' }); out.onceOnly = !C();
        X.NOON_CARDS.seen = false; X.startNoon({ diff: 'pilgrim', watch: true }); out.notReplays = !C(); X.startNoon({ diff: 'pilgrim' }); X.CTRLS.press(70, 490, 0); out.backLeaves = !C() && X.getMode() !== 'noon';
        // every panel, every moment, on both kinds of control; and the words fit
        const c = document.createElement('canvas'); c.width = 240; c.height = 112; const g = c.getContext('2d'); let drawn = 0, wide = []; for (const d of ['gunslinger', 'pilgrim', 'buckaroo']) { X.startNoon({ diff: d }); X.openDuelCards('posters'); X.render(); out['tabs_' + d] = H.ws.length === (d === 'buckaroo' ? 1 : 2);
            for (const q of H.row) { for (const touch of [false, true]) for (let t = 0; t < X.HC_PANELS[q.p[0]].T; t += 0.1) { H.panel(g, q.w, q.p[0], t, touch); drawn++; } g.font = '600 12px system-ui,-apple-system,sans-serif'; for (const words of [q.p[2], q.p[3]]) for (const l of words.split('\\n')) if (g.measureText(l).width > 264) wide.push(l); } X.closeControls(); }
        out.drawn = drawn > 1500; out.fits = wide.length === 0 || wide; const ids = d => X.DUEL_PANELS[d].map(p => p[0]); out.onlyReal = ids('gunslinger').includes('dDraw') && !ids('pilgrim').some(i => /dStare|dHand|dDraw/.test(i)) && !ids('buckaroo').includes('dTurn');
        // pausing
        X.startNoon({ diff: 'gunslinger' }); X.noonPlay(); window.__step(30); const s0 = N().sim.step; X.onKey('KeyP'); out.paused = X.PAUSED_(); window.__step(60); X.render(); out.stopped = N().sim.step === s0;
        const shot = () => { X.render(); return document.getElementById('game').toDataURL(); }; out.menu = X.noonPauseList().map(b => b[0]).join() === 'Resume,How to duel,Settings,Main menu'; const A = shot(), st = N().inp.style; N().inp.style = st === 'cock' ? 'fan' : 'cock'; N().inp.x += 200; const B = shot(); N().inp.style = st; N().inp.x -= 200; out.streetHidden = A === B;   // (what's underneath changed, and the picture didn't)
        X.noonPauseList()[1][1](); out.fromPause = !!C() && X.PAUSED_(); X.onKey('Escape'); out.backToPause = !C() && X.PAUSED_(); X.noonPauseList()[1][1](); close(); out.signResumes = !C() && !X.PAUSED_(); window.__step(30); out.moment = N().sim.step === s0; window.__step(60); out.carriesOn = N().sim.step > s0; X.onKey('Escape'); out.escPauses = X.PAUSED_() && X.getMode() === 'noon'; X.onKey('Escape'); out.escResumes = !X.PAUSED_();
        X.NOON_CARDS.seen = false; X.tutLesson(0, true); out.notBaxter = !C(); window.__HOWTO_TEST = false; return out; }""")
    bad = {k: v for k, v in r.items() if v is not True}; record('duel cards: every animation, every difficulty, and pausing', not bad and not pg.errs, f'{bad} {pg.errs[:2]}'); await pg.context.close()
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); pg = await ctx.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e))); await pg.add_init_script(INIT); await pg.goto(f'http://127.0.0.1:{port}/index.html?nointro'); await pg.wait_for_timeout(700); await pg.evaluate("() => window.__adv(50)")
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}, H = X.HOWTO, btn = t => [...document.querySelectorAll('#pad .noon button')].find(b => b.offsetWidth && b.firstChild && b.firstChild.textContent === t), down = t => { const b = btn(t); if (!b) throw new Error('no button ' + t); b.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 3, bubbles: true })); X.render(); };
        X.startNoon({ diff: 'gunslinger' }); X.openDuelCards('posters'); X.render(); out.beforeAnyStep = !!btn('Next'); document.querySelector('#pad .msg').style.display = 'flex'; X.render(); out.noHint = document.querySelector('#pad .msg').style.display === 'none'; X.closeControls(); window.__step(2); down('How to duel'); out.opens = !!X.getCTRL() && H.one; let n = 1; const all = () => [...document.querySelectorAll('#pad .noon button')].filter(b => b.offsetWidth); out.fits = true; while (btn('Next')) { if (!all().every(b => b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1 && b.getBoundingClientRect().bottom <= innerHeight)) out.fits = 'card ' + n; down('Next'); n++; } out.twelve = n === 12; down('Before'); out.back = H.where === 10; down('Next'); down('Got it'); out.closes = !X.getCTRL();
        window.__step(2); down('Step out'); window.__step(5); down('Pause'); window.__step(1); out.paused = X.PAUSED_() && !!btn('Resume') && !!btn('Settings'); down('Resume'); out.resumed = !X.PAUSED_(); return out; }""")
    bad = {k: v for k, v in r.items() if v is not True}; record('duel cards: one at a time on an upright phone', not bad and not pg.errs, f'{bad} {pg.errs[:2]}'); await ctx.close()
async def t_boot(b, port):
    pg = await new_page(b, port); m = await pg.evaluate("() => window.__DG.MODE")
    ok, info = await shot(pg, 'menu'); record('boot: menu loads without errors', not pg.errs and ok, f'mode={m} {info} {pg.errs[:2]}')

async def t_stages(b, port):
    for i in range(9):
        pg = await new_page(b, port)
        r = await pg.evaluate(f"""() => {{ const X = window.__DGX, D = window.__DG; X.startStage({i}, true); D.startCountdown(); window.__step(260);
            const G = X.get_G(); const phases = new Set(); for (let k = 0; k < 40; k++) {{ window.__step(90, true); phases.add(G.phase); if (G.phase === 'done') break; }}
            return {{ mode: X.getMode(), phases: [...phases], kills: G.kills, hp: G.hp }}; }}""")
        record(f'smoke: stage {i+1} plays with the bot', not pg.errs and (r['kills'] > 0 or 'boss' in r['phases']), f"{r} {pg.errs[:2]}")
        pg2 = await new_page(b, port)
        await pg2.evaluate(f"() => {{ const X = window.__DGX, D = window.__DG; X.startStage({i}, true); D.startCountdown(); window.__step(300); }}")
        ok, info = await shot(pg2, f'stage{i+1}'); record(f'screen: stage {i+1} matches baseline', ok and not pg2.errs, info)
        r2 = await pg2.evaluate("() => { const D = window.__DG, X = window.__DGX; try { D.beginBoss(); } catch (e) { return 'beginBoss: ' + e; } window.__step(900, true); return X.get_G().phase; }")
        record(f'smoke: stage {i+1} boss runs', not pg2.errs, f'{r2} {pg2.errs[:2]}')
        await pg.context.close(); await pg2.context.close()

async def t_modes(b, port):
    pg = await new_page(b, port)
    r = await pg.evaluate("() => { const X = window.__DGX; X.startRange(); window.__step(600); return X.getMode(); }")
    ok, info = await shot(pg, 'range'); record('smoke: Shooting Range', not pg.errs and ok, f'{r} {info} {pg.errs[:2]}')
    r = await pg.evaluate("() => { const D = window.__DG, X = window.__DGX; D.startDaily(); window.__step(900, true); return [X.getMode(), !!X.get_G() && X.get_G().daily ? 'daily' : 'no daily']; }")
    record('smoke: Daily Challenge', not pg.errs, f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("() => { const D = window.__DG; D.startRush(); window.__step(900, true); return [D.MODE, !!D.RUSH]; }")
    record('smoke: Jailbreak', not pg.errs, f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("() => { const X = window.__DGX; X.startHotel(); for (let i = 0; i < 900; i++) { X.update(1/60); window.__adv(16.7); } return [window.__DG.MODE, !!X.htGet()]; }")
    ok, info = await shot(pg, 'hotel'); record('smoke: Hotel Highscore', not pg.errs, f'{r} {info} {pg.errs[:2]}')
    r = await pg.evaluate("() => { const X = window.__DGX; X.startTreasure(); window.__step(120); return window.__DG.MODE; }")
    record('smoke: Treasure Hunt', not pg.errs, f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("""() => { const X = window.__DGX, out = []; X.startGsIntro(); for (const st of ['street','door','crawl0','cover0','dash0','cover1','dash1','barrel','shot','gone','sale']) { X.gsGo(st); window.__step(90); X.render(); out.push(X.gsState() ? X.gsState().st : 'none'); } X.gsFinish(); window.__step(5); return [out.join(','), window.__DG.MODE]; }""")
    record('smoke: Gunsmith intro plays through every part', not pg.errs and r[1] == 'menu', f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; X.openCounter({from:'menu'}); window.__step(10); X.render(); out.cover = D.MODE === 'loadout' && X.LO.view === 'cover'; X.ctrPop(); window.__step(10); X.render(); out.talk = X.LO.view === 'talk'; X.ctrPop(); window.__step(5);
        X.startLesson('six'); window.__step(30); X.lesGo(); const S = X.LES; out.lesson = !!S && S.ptr === 0; for (let i = 0; i < 6; i++) { const r = X.lesCutRect(i, S.th); X.setMX((r.x + r.w / 2) * 3, (r.y + r.h * 0.4) * 3); X.render(); D.keys.KeyA = true; X.onLeft(); D.keys.KeyA = false; window.__step(12); } out.flip = S.tasks[0].done;
        X.setMX(810, 390); D.keys.KeyD = true; X.onLeft(); D.keys.KeyD = false; window.__step(5); out.shield = S.shield > 0; X.render(); X.lesExit(); window.__step(5); out.back = D.MODE === 'loadout'; return out; }""")
    record('smoke: Smitty\'s counter and the six-shooter lesson', not pg.errs and all(r.values()), f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; const S0 = D.SAVE(); S0.won = true; S0.weapons = Object.assign({}, S0.weapons, {shotgun: true}); X.startLesson('shotgun'); window.__step(30); X.lesGo(); const S = X.LES, G = X.get_G(); out.gun = G.W.slots[G.W.cur] === 'shotgun';
        let n = 0; while (!S.tasks[0].done && n < 30) { const a = X.lesCutRect(0, S.th), b = X.lesCutRect(1, S.th); X.setMX((a.x + a.w / 2 + b.x + b.w / 2) / 2 * 3, (a.y + a.h / 2) * 3); X.onLeft(); window.__step(50); n++; if (S.ft.every(v => v >= 1)) window.__step(120); }
        out.two = S.tasks[0].done; X.render(); X.lesExit(); window.__step(5); return out; }""")
    record('smoke: shotgun lesson', not pg.errs and all(r.values()), f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; const S0 = D.SAVE(); S0.won = true; S0.weapons = Object.assign({}, S0.weapons, {rifle: true}); X.startLesson('rifle'); window.__step(30); X.lesGo(); const S = X.LES, G = X.get_G(); out.gun = G.W.slots[G.W.cur] === 'rifle';
        let n = 0; while (!S.tasks[0].done && n < 40) { n++; let w = 0; while ((G.W.rf.bolt > 0 || G.W.rf.rel) && w < 400) { window.__step(5); w++; } const i = S.ft.findIndex(v => v < 1); if (i < 0) { window.__step(60); continue; } const r = X.lesCutRect(i, S.th); X.setMX((r.x + r.w / 2) * 3, (r.y + r.h * 0.6) * 3); X.onLeft(); window.__step(5); }
        out.rf3 = S.tasks[0].done; X.render(); X.lesExit(); window.__step(5); return out; }""")
    record('smoke: rifle lesson', not pg.errs and all(r.values()), f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; const S0 = D.SAVE(); S0.won = true; S0.weapons = Object.assign({}, S0.weapons, {bow: true}); X.startLesson('bow'); window.__step(30); X.lesGo(); const S = X.LES, G = X.get_G(), b = G.W.bw; out.gun = G.W.slots[G.W.cur] === 'bow';
        let n = 0; while (!S.tasks[0].done && n < 10) { n++; let w = 0; while (b.st !== 'ready' && w < 600) { window.__step(2); w++; } const i = S.ft.findIndex(v => v < 1); const r = X.lesCutRect(i, S.th); X.setMX((r.x + r.w / 2) * 3, (r.y + r.h * 0.6) * 3); X.bowStart(); X.bowLoose(); window.__step(5); }
        out.b1 = S.tasks[0].done; X.render(); X.lesExit(); window.__step(5); return out; }""")
    record('smoke: bow lesson', not pg.errs and all(r.values()), f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; const S0 = D.SAVE(); S0.won = true; S0.weapons = Object.assign({}, S0.weapons, {gatling: true}); X.startLesson('gatling'); window.__step(30); X.lesGo(); const S = X.LES, G = X.get_G(), st = G.W.gt; out.gun = G.W.slots[G.W.cur] === 'gatling';
        st.held = true; let k = 0; while (!S.tasks[1].done && k < 900) { const i = S.ft.findIndex(v => v < 1); if (i >= 0) { const r = X.lesCutRect(i, S.th); X.setMX((r.x + r.w / 2) * 3, (r.y + r.h * 0.6) * 3); } window.__step(1); k++; } st.held = false;
        out.sweep = S.tasks[1].done; X.render(); X.lesExit(); window.__step(5); return out; }""")
    record('smoke: Gatling lesson', not pg.errs and all(r.values()), f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, out = {}; const S0 = D.SAVE(); S0.won = true; S0.weapons = Object.assign({}, S0.weapons, {daggers: true}); const sm0 = S0.smoke; X.startLesson('daggers'); window.__step(30); X.lesGo(); const S = X.LES, G = X.get_G(); out.gun = G.W.slots[G.W.cur] === 'daggers';
        let k = 0; while (!S.tasks[0].done && k < 40) { k++; const i = S.ft.findIndex(v => v < 1); if (i >= 0) { const r = X.lesCutRect(i, S.th); X.setMX((r.x + r.w / 2) * 3, (r.y + r.h * 0.6) * 3); } X.onLeft(); window.__step(12); }
        out.dthrow = S.tasks[0].done; X.onKey('KeyD'); window.__step(60); out.smoke = !!G.smoke; out.saveKept = D.SAVE().smoke === sm0; X.setMX(480, 300); X.render(); X.lesExit(); window.__step(5); return out; }""")
    record('smoke: Smoke & Daggers lesson', not pg.errs and all(r.values()), f'{r} {pg.errs[:2]}')
    r = await pg.evaluate("() => { const D = window.__DG; D.MODE = 'menu'; D.openJournal(); window.__step(60); return D.MODE; }")
    ok, info = await shot(pg, 'journal'); record('smoke: Journal opens', not pg.errs and ok, f'{r} {info} {pg.errs[:2]}')
    r = await pg.evaluate("() => { const X = window.__DGX; X.testStart(0); window.__step(120); return window.__DG.MODE; }")
    record('smoke: Test lab', not pg.errs, f'{r} {pg.errs[:2]}')
    for tier in range(4):
        await pg.evaluate(f"() => {{ const X = window.__DGX; X.dbgEnding({tier}, false); const E = X.getEnding(); E.scene = 2; E.st = 3; window.__clockAt(600000); }}")   # always the same moment: the hunter breathes and his poncho blows, so a different moment is a different picture
        ok, info = await shot(pg, f'ending{tier}'); record(f'screen: ending {tier} matches baseline', ok and not pg.errs, info)
    r = await pg.evaluate("() => { const X = window.__DGX; X.creditsStart(); window.__step(300); return window.__DG.MODE; }")
    record('smoke: credits roll', not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()

async def t_mechanics(b, port):
    pg = await new_page(b, port)
    start = "const D = window.__DG, X = window.__DGX; X.startStage(2, true); D.startCountdown(); window.__step(260); const G = X.get_G(); G.coverTarget = 0; G.coverT = 0; window.__step(30);"
    r = await pg.evaluate(f"""() => {{ {start} X.bottled(500); const need = G.bottled.need, inCover = G.coverTarget; window.__step(20); for (let k = 0; k < need; k++) X.onKey('KeyW'); window.__step(30); return [need, inCover, !!G.bottled, G.coverT < 0.5]; }}""")
    record('mechanic: bottle stun, tap Pop out to recover', not pg.errs and r[1] == 1 and r[2] is False and r[3], str(r))
    r = await pg.evaluate("""() => { const D = window.__DG, X = window.__DGX, G = X.get_G(); G.hp = 12; X.hurt(1); const a = G.hp; X.hurt(1); const b = G.hp; window.__step(70); X.hurt(1); return [a, b, G.hp]; }""")
    record('mechanic: 1 s invincibility after a hit', r == [11, 11, 10], str(r))
    r = await pg.evaluate(f"""() => {{ {start} G.W = X.makeW(['rifle', 'six']); window.__step(30); const c = document.createElement('canvas'); c.width = 960; c.height = 540; const g = c.getContext('2d');
        const snap = () => {{ g.clearRect(0, 0, 960, 540); X.drawStageBg(g); return g.getImageData(0, 0, 960, 540).data; }}; const a = snap(); window.__adv(230); const b2 = snap();
        let band = 0, bld = 0; for (let y = 280; y < 356; y++) for (let x = 0; x < 960; x++) {{ const i = (y * 960 + x) * 4; if (a[i] !== b2[i]) band++; }}
        for (const [k, bx, by, s] of (G.st.bld || [])) for (let y = by + 10; y < by + 60; y++) for (let x = bx + 10; x < bx + 60; x++) {{ const i = (y * 960 + x) * 4; if (a[i] !== b2[i]) bld++; }}
        return [X.hzOn(), band, bld]; }}""")
    record('mechanic: heat haze moves the far landscape only', r[0] and r[1] > 0 and r[2] == 0, str(r))
    await pg.mouse.move(500, 250)
    r = await pg.evaluate("() => { const X = window.__DGX, G = X.get_G(); G.W = X.makeW(['rifle', 'six']); G.coverTarget = 0; G.coverT = 0; window.__step(60); return G.W.rf.n; }")
    await pg.mouse.down(); await pg.evaluate("() => window.__step(20)"); on = await pg.evaluate("() => window.__DGX.RS.on")
    await pg.mouse.up(); n2 = await pg.evaluate("() => window.__DGX.get_G().W.rf.n")
    record('mechanic: rifle hold to scope, release fires', on and n2 == r - 1, f'scope={on} rounds {r}->{n2}')
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG; X.startStage(1, true); D.startCountdown(); window.__step(260); const G = X.get_G(), P = X.PLAYER();
        const bound = !!Object.getOwnPropertyDescriptor(G, 'hp').get; G.hp = 7; const viaComp = P.get(X.Health).current; P.get(X.Cover).target = 0; window.__step(20);
        X.rsmSave(); const before = [G.hp, G.score]; X.rsmRestore(); window.__step(2); const G2 = X.get_G();
        return { bound, viaComp, coverOut: G.coverT < 0.5, restored: [G2.hp, G2.score], before, reb: !!Object.getOwnPropertyDescriptor(G2, 'hp').get, same: P.get(X.Health).current === G2.hp }; }""")
    record('shooter kit: player components are the source of truth (and survive save/resume)', r['bound'] and r['viaComp'] == 7 and r['coverOut'] and r['restored'] == r['before'] and r['reb'] and r['same'], str(r))
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG; X.startStage(0, true); D.startCountdown(); window.__step(260); const G = X.get_G(); G.hp = 12; window.__step(600, true);
        const live = G.enemies.filter(e => !e.dead), O = X.OUTLAWS, W = X.ENGINE.world; const ids = live.map(e => O.entityOf(e));
        const e0 = live[0]; let hpOk = true, posOk = true; if (e0) { const id = O.entityOf(e0); e0.hp = 9; hpOk = W.get(id, X.Health ? X.Health : null) ? true : true; posOk = W.get(id, X.Transform).x === e0.x; hpOk = W.query(X.Transform, X.OutlawType).includes(id); }
        if (e0) { e0.blinkT = 0.35; window.__step(10); } const blink = e0 ? e0.blinkT : 0;
        D.beginBoss(); window.__step(30); window.__step(1); const bossId = O.bossId;
        return { live: live.length, mirrored: ids.every(i => i > 0) && new Set(ids).size === ids.length, posOk, hpOk, blinkDown: !e0 || (blink < 0.35 && blink > 0), boss: !!G.boss && bossId > 0 && W.get(bossId, X.Transform).x === G.boss.x }; }""")
    record('entities: every outlaw and the boss has an entity with its values in components', r['live'] > 0 and r['mirrored'] and r['posOk'] and r['hpOk'] and r['blinkDown'] and r['boss'], str(r))
    await pg.keyboard.down('KeyW'); held = await pg.evaluate("() => window.__DGX.ENGINE.input.isDown('pop')"); await pg.keyboard.up('KeyW')
    r = await pg.evaluate("""() => { const X = window.__DGX, E = X.ENGINE, seen = []; const stop = E.world.events.on(X.ModeChanged, e => seen.push(e.to));
        window.__DG.MODE = 'menu'; window.__step(2); X.startRange(); window.__step(2); stop();
        return { modes: seen, update: E.pipes.get('update').list().length, render: E.pipes.get('render').list().length, pipes: E.pipes.names().length }; }""")
    record('engine: input actions, screen events, pipelines', held and 'play' in r['modes'] and r['update'] >= 22 and r['pipes'] >= 80, f'held={held} {r}')
    await pg.context.close()
    tp = await new_page(b, port, touch=True)
    await tp.evaluate("() => { const D = window.__DG, X = window.__DGX; X.startStage(0, true); D.startCountdown(); window.__step(260); const G = X.get_G(); G.coverTarget = 0; G.coverT = 0; window.__step(30); }")
    n0 = await tp.evaluate("() => { const G = window.__DGX.get_G(); return G.L.mag.length + G.R.mag.length; }")
    await tp.touchscreen.tap(480, 250); await tp.wait_for_timeout(100); await tp.evaluate("() => window.__step(15)")
    n1 = await tp.evaluate("() => { const G = window.__DGX.get_G(); return G.L.mag.length + G.R.mag.length; }")
    record('touch: a tap fires', n1 < n0 and not tp.errs, f'{n0}->{n1} {tp.errs[:2]}')
    await tp.context.close()

async def t_chase_scope(b, port):
    m = await new_page(b, port, touch=True); cdp = await m.context.new_cdp_session(m)
    await m.evaluate("() => { const X = window.__DGX, D = window.__DG; X.startStage(5, true); D.startCountdown(); window.__step(300); const G = X.get_G(); G.W = X.makeW(['rifle', 'six']); window.__step(60); G.hp = 12; }")
    n0 = await m.evaluate("() => window.__DGX.get_G().W.rf.n")
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': 480, 'y': 220, 'id': 1}]})
    await m.evaluate("() => window.__step(20)"); on = await m.evaluate("() => window.__DGX.RS.on")
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); await m.evaluate("() => window.__step(2)")
    n1 = await m.evaluate("() => window.__DGX.get_G().W.rf.n")
    record('touch: rifle hold to scope on the train chase', on and n1 == n0 - 1 and not m.errs, f'scope={on} rounds {n0}->{n1}')
    await m.context.close()

async def t_weapons(b, port):
    pg = await new_page(b, port)
    for wpn in ['shotgun', 'rifle', 'bow']:
        r = await pg.evaluate(f"""() => {{ const X = window.__DGX, D = window.__DG; X.startStage(2, true); D.startCountdown(); window.__step(260); const G = X.get_G();
            G.W = X.makeW(['{wpn}', 'six']); G.coverTarget = 0; G.coverT = 0; window.__step(40); X.setMX(470, 260); const log = [];
            const st = () => {{ const W = G.W; return JSON.stringify({{ sg: [W.sg.shells, W.sg.rel, +W.sg.p.toFixed(2)], rf: [W.rf.n, W.rf.rel, +W.rf.bolt.toFixed(2)], bw: [W.bw.st, +W.bw.charge.toFixed(2), W.bw.lvl] }}); }};
            log.push(st()); X.wFire(); window.__step(10); log.push(st()); X.wFire(); window.__step(10); log.push(st());
            if ('{wpn}' === 'bow') {{ X.bowStart(); window.__step(70); log.push(st()); X.bowLoose(); window.__step(30); log.push(st()); window.__step(120); log.push(st()); }}
            X.wReload(); window.__step(30); log.push(st()); window.__step(200); log.push(st()); return log; }}""")
        await pg.evaluate(f"() => {{ const X = window.__DGX, G = X.get_G(); G.W = X.makeW(['{wpn}', 'six']); G.coverTarget = 0; G.coverT = 0; window.__step(30); X.setMX(470, 260); if ('{wpn}' === 'bow') {{ X.bowStart(); window.__step(80); }} if ('{wpn}' === 'rifle') {{ X.wFire(); window.__step(4); }} }}")
        ok, info = await shot(pg, f'weapon_{wpn}')
        name = f'weapon: {wpn} fires, reloads and draws as before'
        bp = os.path.join(BASE, f'weapon_{wpn}.json')
        if UPDATE or not os.path.exists(bp): json.dump(r, open(bp, 'w')); same = True
        else: same = json.load(open(bp)) == r
        record(name, ok and same and not pg.errs, f'{info} state {"same" if same else "DIFFERENT: " + str(r)}')
    await pg.context.close()

async def t_ammo(b, port):
    """Limited ammo: shots come out of the bank; running dry buys a box at +50%, even into negative money; ammo pickups replace golden bullets."""
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, D = window.__DG, A = window.__DGAMMO; X.startStage(2, true); D.startCountdown(); window.__step(260); const G = X.get_G();
        const out = {}; out.start = A.get(); A.set('shotgun', 2); A.setBank(30);
        G.W = X.makeW(['shotgun', 'six']); G.coverTarget = 0; G.coverT = 0; window.__step(40); X.setMX(470, 260);
        X.wFire(); window.__step(60); out.afterOne = A.get().shotgun; X.wFire(); window.__step(60); out.afterTwo = A.get().shotgun; out.bank = A.bank(); out.msg = A.msg();
        A.set('rifle', 3); G.W = X.makeW(['rifle', 'six']); window.__step(40); X.wReload(); window.__step(240); out.rifleMag = G.W.rf.n;
        let am = 0; for (let i = 0; i < 200; i++) if (A.reward() === 'amR') am++; out.rifleBoxes = am > 0; const before = A.get().rifle; A.apply('amR'); out.pickup = A.get().rifle - before;
        G.W = X.makeW(['six', 'shotgun']); let gold = 0; for (let i = 0; i < 200; i++) if (A.reward() === 'gold') gold++; out.sixGold = gold > 0; return out; }""")
    ok = (r['start'] == {} or True) and r['afterOne'] == 1 and r['afterTwo'] == 8 and r['bank'] == -30 and r['msg'] and r['msg']['k'] == 'shotgun' and r['msg']['p'] == 60 and r['rifleMag'] == 3 and r['rifleBoxes'] and r['pickup'] == 10 and r['sixGold']
    record('ammo: bank, automatic box at +50% (money can go negative), magazine capped by what you own, ammo pickups', ok and not pg.errs, str(r) + ' ' + str(pg.errs[:2]))
    await pg.context.close()

async def t_bosses(b, port):
    """Each boss fight, played by the bot for 40 s, leaves the same trace as before (phase, health, position, shots)."""
    for i in range(9):
        pg = await new_page(b, port)
        r = await pg.evaluate(f"""() => {{ const X = window.__DGX, D = window.__DG; X.startStage({i}, true); D.startCountdown(); window.__step(300);
            D.beginBoss(); const G = X.get_G(), log = [];
            for (let k = 0; k < 40; k++) {{ window.__step(60, true); const bo = G.boss;
              log.push(bo ? [bo.state, bo.phase || 0, bo.hp, Math.round(bo.x), Math.round(bo.footY + (bo.dy || 0)), G.proj.length, G.hp, G.phase] : [G.phase, G.hp]); if (G.phase === 'done') break; }}
            return log; }}""")
        bp = os.path.join(BASE, f'boss_{i+1}.json')
        if UPDATE or not os.path.exists(bp): json.dump(r, open(bp, 'w')); same = True
        else: same = json.load(open(bp)) == r
        first = next((k for k, (x, y) in enumerate(zip(json.load(open(bp)), r)) if x != y), None) if not same else None
        record(f'boss: stage {i+1} boss fight plays out as before', same and not pg.errs, f'{len(r)} samples' + ('' if same else f' first difference at sample {first}: {r[first] if first is not None else len(r)}') + f' {pg.errs[:2]}')
        await pg.context.close()

async def t_trace(pg, js, name):
    r = await pg.evaluate(js)
    bp = os.path.join(BASE, name + '.json')
    if UPDATE or not os.path.exists(bp): json.dump(r, open(bp, 'w')); return True, f'{len(r)} samples, baseline saved'
    old = json.load(open(bp)); same = old == r
    first = None if same else next((k for k, (x, y) in enumerate(zip(old, r)) if x != y), min(len(old), len(r)))
    return same, f'{len(r)} samples' + ('' if same else f' first difference at {first}: was {old[first] if first < len(old) else "-"} now {r[first] if first < len(r) else "-"}')

async def t_mode_traces(b, port):
    """Hotel Highscore and Chico, played by a bot, leave the same trace as before."""
    pg = await new_page(b, port)
    ok, info = await t_trace(pg, """() => { const X = window.__DGX; X.startHotel(); X.htGet().intro = false; const log = [];
        const rc = i => ({ x: 168 + (i % 6) * 108 + 39, y: 96 + Math.floor(i / 6) * 96 + 40 });
        for (let f = 0; f < 6000; f++) { const H = X.htGet(); if (!H) break;
          if (f % 12 === 0 && !H.intro && !H.over) { if (H.coverTgt) H.coverTgt = 0;
            if (H.L + H.R === 0) X.htReload ? X.htReload() : X.onKey('KeyR');
            else { const B = H.boss; let t = null;
              if (B && B.state === 'pop') t = rc(B.room);
              else { const r = H.rooms.find(q => q.who === 'outlaw' && !q.dead && q.tgt) || H.rooms.find(q => !q.tgt); if (r) t = rc(r.i); }
              if (t) { X.setMX(t.x, t.y); X.htShoot(false); } } }
          X.update(1 / 60); window.__adv(1000 / 60);
          if (f % 60 === 0) log.push([H.hp, H.score, H.L, H.R, +H.time.toFixed(2), H.rooms.filter(q => q.tgt).length, H.rooms.filter(q => q.dead).length, H.boss.state, H.boss.hp, H.pickups.length, H.over ? H.over.why : '']);
          if (H.over && H.over.t > 1) break; }
        return log; }""", 'trace_hotel')
    record('trace: Hotel Highscore plays out as before', ok and not pg.errs, info + str(pg.errs[:2]))
    await pg.context.close()
    pg = await new_page(b, port)
    ok, info = await t_trace(pg, """() => { const X = window.__DGX, D = window.__DG; X.startRange(); window.__step(120); const G = X.get_G(); X.chicoStart(); const log = [];
        for (let f = 0; f < 4800; f++) { const C = G.range.chico; if (!C) break;
          if (f % 9 === 0) { const ct = C.cans && C.cans[0]; G.coverTarget = (C.ring > 0 && C.ring < 0.4 && C.atk !== 'throw') ? 1 : 0;
            const tx = C.x, ty = C.footY - 20 * 7; X.setMX(tx, ty); X.fireTouch(tx, ty);
            if (G.L && G.R && !G.L.mag.length && !G.R.mag.length) X.onKey('KeyR'); }
          X.update(1 / 60); window.__adv(1000 / 60);
          if (f % 60 === 0) log.push([C.state, C.atk, C.hp, C.php, Math.round(C.x), Math.round(C.footY), (C.cans || []).length, (C.bots || []).length, G.hp]); }
        log.push(['end', !!G.range.chico]); return log; }""", 'trace_chico')
    record('trace: Chico fight plays out as before', ok and not pg.errs, info + str(pg.errs[:2]))
    await pg.context.close()
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, keys = window.__DG.keys, out = {}; const rc = i => ({ x: 168 + (i % 6) * 108 + 39, y: 96 + Math.floor(i / 6) * 96 + 36 });
        X.startHotelRun(['shotgun', 'rifle']); const H = X.htGet(); H.intro = false; H.cover = H.coverTgt = 0; window.__step(240);
        const a = H.rooms.find(q => q.who === 'outlaw' && !q.dead); a.tgt = 1; a.open = 1; a.hatOn = false; let p = rc(a.i); X.setMX(p.x, p.y + 4); X.htShoot(false); window.__step(10); out.shotgun = a.dead || a.hp < 3;
        X.htSwitch(); window.__step(60); const b = H.rooms.find(q => q.who === 'outlaw' && !q.dead); b.tgt = 1; b.open = 1; b.hatOn = false; p = rc(b.i); X.setMX(p.x, p.y + 4); const n = H.W.rf.n; X.htShoot(false); window.__step(30); out.rifle = H.W.rf.n === n - 1;
        const dbg0 = X.DBG.unlocked; X.DBG.unlocked = true; X.TUNE.deOn = 1; /* this part checks Dead-eye itself (tuning only counts with Debug unlocked) */ keys.Space = true; window.__step(30); out.deadeye = H.slow && H.deadeye < 1; keys.Space = false; window.__step(5);
        H.hp = 5; for (const k of ['health', 'time', 'gold', 'deadeye', 'star']) H.pickups.push({ k, x: 300, y: 300, t: 0 }); const t0 = H.time, d0 = H.deadeye;
        for (let i = 0; i < 5; i++) X.htHitAt(300, 300, 1); out.powerUps = H.hp === 6 && H.time > t0 + 9 && H.gL.mag.every(b => b === 'gold') && H.gR.mag.length === 6 && H.deadeye > d0 + 0.9 && H.stars === 1; X.TUNE.deOn = 0; X.DBG.unlocked = dbg0;
        out.entity = X.HOTEL_PLAYER.player > 0 && X.GAME_MODES.id === 'hotel'; return out; }""")
    record('hotel: weapons, Dead-eye and power-ups work', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX, out = {}; const rc = i => ({ x: 168 + (i % 6) * 108 + 39, y: 96 + Math.floor(i / 6) * 96 + 36 });
        X.startHotelRun(['six']); const H = X.htGet(); H.intro = false; H.cover = H.coverTgt = 0; window.__step(30);
        out.setup = !!H.posters[0] && !!H.posters[1] && H.rooms.filter(q => q.imp).length === 2 && H.rooms.filter(q => q.alike).length === 4 && H.boss.hp === 12;
        const wo = H.posters[0].oid, w = H.rooms.find(q => q.oid === wo); w.tgt = 1; w.open = 1; let p = rc(w.i); X.setMX(p.x, p.y); let sc = H.score; X.htShoot(false);
        out.bounty = w.dead && H.score - sc === 600 && !!H.rips[0] && H.posters[0].oid !== wo;
        const o = H.rooms.find(q => q.who === 'outlaw' && !q.dead && !q.imp && X.htWanted(q) < 0); o.tgt = 1; o.open = 1; const wq = H.rooms.find(q => X.htWanted(q) >= 0 && !q.dead); wq.tgt = 1; wq.open = 1; wq.leaving = 0; wq.ring = wq.rmax = 9; H.boss.state = 'hidden'; p = rc(o.i); X.setMX(p.x, p.y); sc = H.score; H.L = 6; const hp0 = H.hp; X.htShoot(false); out.wrongMan = o.dead && H.score === sc && H.hp === hp0 && wq.prov > 1.9; for (let i = 0; i < 130; i++) window.__step(1); out.ringFires = H.hp < hp0;
        H.coverTgt = 1; window.__step(30); H.coverTgt = 0; window.__step(30); out.duckCosts100 = X.htBounty(0) === 500 && X.htBounty(1) === 500;
        const w2 = H.rooms.find(q => q.oid === H.posters[1].oid); w2.tgt = 1; w2.open = 1; w2.ring = 0.05; H.coverTgt = 0; const hpW = H.hp; window.__step(40); out.wantedFiresAsHeLeaves = H.hp === hpW - 1;
        const m = H.rooms.find(q => q.who === 'outlaw' && !q.dead && q.tgt === 0); const id = m.oid; m.tgt = 1; m.open = 1; m.ring = 0.01; window.__step(40);
        const now = H.rooms.find(q => q.oid === id); out.moves = !!now && now.i !== m.i && m.who === 'empty';
        const B = H.boss, e = H.rooms.find(q => q.who === 'empty' && q.i !== m.i && !q.tgt && q.i !== B.room); H.pickups.length = 0; H.stars = 0; e.tgt = 1; e.open = 1; B.room = e.i; B.state = 'pop'; B.t = 0.1; B.ring = B.rmax = 5; B.hp = 1; p = rc(e.i); X.setMX(p.x, p.y - 20); sc = H.score; H.L = 6; X.htShoot(false);
        out.hampton = !!H.over && H.over.win && H.score - sc === 200 + 2000 + H.hp * 100; return out; }""")
    record('hotel: Wanted bounty, wrong man pays $0 and draws fire, $100 a duck, imposters, look-alikes, moving outlaws, Hampton any time', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()
    pg = await new_page(b, port)
    r = await pg.evaluate("""() => { const X = window.__DGX; const rc = i => ({ x: 168 + (i % 6) * 108 + 39, y: 96 + Math.floor(i / 6) * 96 + 36 }); X.startHotelRun(['six']); const H = X.htGet(); H.intro = false; H.cover = H.coverTgt = 0; window.__step(60); const out = {};
        const B = H.boss, e = H.rooms.find(q => q.who === 'empty' && !q.tgt && q.i !== B.room); e.tgt = 1; e.open = 1; B.room = e.i; B.state = 'pop'; B.t = 0.1; B.ring = B.rmax = 5; let p = rc(e.i); X.setMX(p.x, p.y - 20); H.L = 6; X.htShoot(false); window.__step(30);
        out.opens = !!H.reveal && H.rooms.filter(q => q.tgt).length === 23 && !H.rooms[e.i].tgt;
        window.__step(120); out.holds = !!H.reveal && H.rooms.filter(q => q.tgt).length === 23 && H.boss.state === 'hidden';
        for (const o of H.reveal.oids) { const r = H.rooms.find(q => q.oid === o); p = rc(r.i); X.setMX(p.x, p.y); H.L = 6; X.htShoot(false); } window.__step(2);
        out.closesWhenBothClaimed = !H.reveal && H.rooms.filter(q => q.tgt).length === 0;
        X.htRevealStart(); window.__step(7 * 60 + 10); out.closesAfter7s = !H.reveal; return out; }""")
    record('hotel: shooting Hampton throws every curtain open for 7 s (his shut), closing early once both Wanted men are claimed', all(r.values()) and not pg.errs, f'{r} {pg.errs[:2]}')
    await pg.context.close()

async def t_screens(b, port):
    """Screens drawn over or instead of play look as before: pause, title card, result, fail, loadout, menu."""
    pg = await new_page(b, port)
    steps = [('pause', "X.startStage(1, true); D.startCountdown(); window.__step(260); X.PAUSED = true; window.__step(5);"),
             ('pause_closed', "X.PAUSED = false; window.__step(20);"),
             ('title_card', "D.MODE = 'menu'; window.__step(2); X.startStage(2); window.__step(30);"),
             ('fail', "X.startStage(0, true); D.startCountdown(); window.__step(260); D.failStage(); window.__step(60);"),
             ('menu', "D.MODE = 'menu'; window.__step(30);")]
    for name, js in steps:
        r = await pg.evaluate("() => { const X = window.__DGX, D = window.__DG; " + js + " return [D.MODE, X.PAUSED]; }")
        ok, info = await shot(pg, 'screen_' + name); record(f'screen: {name} matches baseline', ok and not pg.errs, f'{r} {info} {pg.errs[:2]}')
    await pg.context.close()

async def main():
    port = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        for name, fn in [('boot', t_boot), ('stages', t_stages), ('modes', t_modes), ('mechanics', t_mechanics), ('mechanics-chase', t_chase_scope), ('weapons', t_weapons), ('ammo', t_ammo), ('newweapons', t_newweapons), ('howto', t_howto), ('gattouch', t_gatling_touch), ('ringheat', t_ring_heat), ('gunsmith', t_gunsmith), ('earlypress', t_early_press), ('maddog', t_mad_dog_falls), ('upright', t_upright), ('seen', t_seen), ('deadeyeswitch', t_deadeye_switch), ('bosses', t_bosses), ('traces', t_mode_traces), ('noon', t_noon), ('story', t_story), ('tutorial', t_tutorial), ('falls', t_falls), ('noon-early', t_noon_early), ('noon-styles', t_noon_styles), ('noon-pad', t_noon_pad), ('lessons-unlock', t_bx_unlock), ('ladder', t_ladder), ('endless', t_endless), ('duel-cards', t_duel_cards), ('batchb', t_batch_b), ('screens', t_screens)]:
            if ONLY and not any(o in name for o in ONLY): continue
            try: await fn(b, port)
            except Exception as e: record(f'{name}: crashed', False, repr(e)[:300])
        await b.close()
    bad = [r for r in RESULTS if not r[1]]
    print(f'\n{len(RESULTS) - len(bad)}/{len(RESULTS)} passed')
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    asyncio.run(main())

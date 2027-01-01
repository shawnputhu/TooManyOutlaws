import { Weapon } from './Weapon.js';
import { WEAPON_DEFS } from '../data/weapons.js';
/**
 * LONG GUNS — the shotgun, rifle and bow. Each is a Weapon (see Weapon.js) and talks to the game only through
 * `ctx`, the mode's ShooterContext, so the same code runs in the campaign, the Hotel and the lessons.
 *
 * Where their state lives: in the "weapon set" W that each mode keeps, one small object per weapon:
 *   W.sg (shotgun)  W.rf (rifle)  W.bw (bow). `stateKey` tells each weapon which one is its own.
 * (A later step can turn those into components on the player entity.)
 *
 * Every long gun also has `pill`: the colours of the rounded ammo box at the bottom middle of the screen.
 */
/**
 * The long guns. Behaviour moved here unchanged from the game's shared weapon functions (engine rebuild, stage 3b).
 * Each weapon's state lives in the weapon set W (W.sg, W.rf, W.bw); a later step makes those components.
 * @typedef {import('./Weapon.js').ShooterContext} ShooterContext
 */

/**
 * SHOTGUN — 2 shells; one blast hits everything inside the circle around the aim.
 * State (W.sg): shells (0–2) · cd: seconds until it can fire again · rel: reloading? · p: reload progress 0..1 ·
 * need: how many shells this reload is putting in (1 or 2).
 */
export class ShotgunWeapon extends Weapon {
  constructor() { super(WEAPON_DEFS.shotgun); this.stateKey = 'sg'; this.pill = { fill: '#4a4f56', stroke: '#3a3f46' }; }

  /**
   * Fires one shell at the aim point. Nothing happens while reloading or between shots (cd).
   * Empty: click, the RELOAD warning and a hint. Otherwise: use a shell, start the gap between shots, hit
   * everything in the circle, praise multi-hits ("3 at once!"), muzzle effects, and if that was the last shell,
   * start reloading by itself 0.35 s later (if the player still has the shotgun out and hasn't reloaded).
   */
  /** @param {ShooterContext} ctx @param {object} s this weapon's state @param {object} W the whole weapon set */
  fire(ctx, st, W) {
    const mx = ctx.aimX(), my = ctx.aimY();
    const s = W.sg;
    if (s.rel || s.cd > 0) return;
    if (!s.shells) { ctx.empty(); ctx.flashReload(); ctx.hint('Out of shells! Right-click or R to reload'); return; }
    s.shells--;
    s.cd = ctx.tune('sgCd');
    ctx.sound('shotgun', 'fire');
    const n = ctx.shotgunHit(mx, my);                          // how many things the blast hit
    if (n > 1) ctx.pop(n + ' at once!', mx, my - 40, '#f2c94c', 18);
    ctx.shotFx(n > 0, 2.2, 3);                                 // hit or miss, gun kick, screen shake
    if (!s.shells) ctx.later(() => { if (ctx.isCurrent(W) && !s.shells && !s.rel) ctx.reload(); }, 350);
  }

  /** Seconds until it can fire: the rest of the reload, or the pause after a shot. Empty and not reloading: Infinity. */
  readyIn(ctx, s) {
    if (s.rel) return Math.max(0.001, (1 - s.p) * 1.8 / (ctx.tune('sgRel') * ctx.reloadMul()));
    return s.shells ? s.cd : Infinity;
  }

  /** Starts a reload, unless it's already reloading or full. Remembers how many shells are going in. */
  reload(ctx, s, W) {
    if (s.rel || s.shells >= 2) return;
    s.rel = true; s.p = 0; s.need = 2 - s.shells;
    ctx.sound('shotgun', 'reload');
  }

  /**
   * Every frame: counts the gap between shots down, and moves a reload along.
   * A reload takes 1.8 s at normal speed (faster with the tuner and clock power-ups via reloadMul).
   * Loading 2 shells: the first goes in halfway, the second at the end. Loading 1: it goes in at the end.
   * Each shell going in plays a small click; the end plays a louder "clack".
   */
  update(ctx, s, dt) {
    s.cd = Math.max(0, s.cd - dt);
    if (s.rel) {
      s.p += dt * ctx.tune('sgRel') * ctx.reloadMul() / 1.8;
      const want = s.need === 2 ? (s.p >= 1 ? 2 : s.p >= 0.5 ? 1 : 0) : (s.p >= 1 ? 1 : 0); // shells in so far this reload
      const now = 2 - s.need + want;                                                       // shells in the gun now
      if (now > s.shells) { s.shells = now; ctx.tone(2600, 0.03, 'triangle', 0.08); }
      if (s.p >= 1) { s.rel = false; s.shells = 2; ctx.tone(260, 0.06, 'square', 0.2); }
    }
  }

  /** Draws the two shells inside the ammo pill (gold = loaded, dark = spent) and the reload bar while reloading.
   *  px, py, pw, ph: the pill's left, top, width, height. */
    drawAmmo(g, ui, ctx, W, px, py, pw, ph) {
    const k = this.id, st = W[this.stateKey], s = W.sg, r = W.rf, b = W.bw;
    for (let i = 0; i < 2; i++) {
      const on = i < s.shells;
      g.beginPath(); g.arc(px + 52 + i * 56, py + 26, 17, 0, 7); g.fillStyle = on ? '#f2c94c' : '#2b2f36'; g.fill();
      if (on) { g.fillStyle = '#d8a020'; g.beginPath(); g.arc(px + 52 + i * 56, py + 26, 7, 0, 7); g.fill(); } // the brass cap
    }
    if (s.rel) ui.relBar(g, s.p);
  }

  /** The aiming mark: a dashed circle the size of the blast (radius = tuner sgR), dark edge + light line, and a centre dot. */
  drawCrosshair(g, ctx, W, mx, my) {
    const R = ctx.tune('sgR');
    g.setLineDash([8, 6]);
    for (const [c, w] of [['#2b1d14', 4], ['#fff8ec', 2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(mx, my, R, 0, 7); g.stroke(); }
    g.setLineDash([]);
    g.fillStyle = '#fff8ec'; g.fillRect(mx - 2, my - 2, 4, 4);
  }
}

/**
 * RIFLE — 5 rounds; heavy damage that goes through the first target into the next. After each shot you work the
 * bolt (a short wait) before the next.
 * State (W.rf): n (rounds left) · bolt: bolt left to work, 1 → 0 · rel: reloading? · p: reload progress 0..1 ·
 * need: rounds this reload is putting in.
 */
export class RifleWeapon extends Weapon {
  constructor() { super(WEAPON_DEFS.rifle); this.stateKey = 'rf'; this.pill = { fill: 'rgba(43,47,54,0.88)', stroke: '#2b2f36' }; }

  /**
   * Fires one round. Nothing while reloading or working the bolt. Empty: click, warning, hint.
   * Otherwise: use a round, hit everything along the line (pierce), praise "2 in a line!", a hit-stop freeze on a
   * hit (if that game-feel option is on), an ejected casing (if on), muzzle effects; then either work the bolt (with
   * its sound 0.18 s later) or, if that was the last round, start reloading by itself 0.4 s later.
   */
  /** @param {ShooterContext} ctx @param {object} r this weapon's state @param {object} W the whole weapon set */
  fire(ctx, st, W) {
    const mx = ctx.aimX(), my = ctx.aimY();
    const r = W.rf;
    if (r.rel || r.bolt > 0) return;
    if (!r.n) { ctx.empty(); ctx.flashReload(); ctx.hint('Out of rounds! Right-click or R to reload'); return; }
    r.n--;
    ctx.sound('rifle', 'fire');
    ctx.lastWeapon('rifle');
    const hl = ctx.pierce(mx, my, ctx.tune('rfDmg')), hit = hl.n > 0;   // hl.list = everything the round went through
    if (hl.list.length > 1) ctx.pop(hl.list.length + ' in a line!', mx, my - 40, '#f2c94c', 18);
    if (hit && ctx.flag('wStop')) ctx.hitStop(ctx.value('hsRifle'));
    // The spent casing flies up and right from near the gun (random speed and spin so each looks different).
    if (ctx.flag('casings')) ctx.particle({ x: 700, y: 420, vx: ctx.rand(80, 160), vy: -ctx.rand(200, 300), t: -0.25, life: 0.9, kind: 'casing', r: 0, vr: ctx.rand(10, 20) });
    ctx.shotFx(hit, 1.6, 2);
    if (r.n > 0) { r.bolt = 1; ctx.later(() => ctx.sound('rifle', 'reload'), 180); }
    else ctx.later(() => { if (ctx.isCurrent(W) && !r.n && !r.rel) ctx.reload(); }, 400);
  }

  /** Seconds until it can fire: the rest of the reload, or of the bolt. Empty and not reloading: Infinity. */
  readyIn(ctx, r) {
    if (r.rel) return Math.max(0.001, (1 - r.p) * RifleWeapon.reloadLength(r.need) / (ctx.tune('rfRel') * ctx.reloadMul()));
    return r.n ? r.bolt * 1.5 / ctx.tune('rfBolt') : Infinity;
  }

  /** Starts a reload (unless reloading or full). Reloading also finishes any bolt work. */
  reload(ctx, r, W) {
    if (r.rel || r.n >= 5) return;
    r.rel = true; r.p = 0; r.need = 5 - r.n; r.bolt = 0;
    ctx.sound('rifle', 'reload');
  }

  /**
   * Every frame:
   *  - Bolt: counts down over 1.5 s at normal speed.
   *  - Reload: the reload sound has a fixed rhythm (see reloadLength), and each round goes in at the moment its
   *    click is heard in the sound: round k goes in at 0.8 + 0.38 × (k + 1) seconds. We work out the reload's
   *    time before and after this frame (`before`, `tau`), and any round whose moment falls between the two goes
   *    in now, with a click. That keeps the ammo count in step with the sound at any frame rate.
   */
  update(ctx, r, dt) {
    if (r.bolt > 0) { r.bolt -= dt * ctx.tune('rfBolt') / 1.5; if (r.bolt < 0) r.bolt = 0; }
    if (r.rel) {
      const L = RifleWeapon.reloadLength(r.need);     // seconds this reload takes
      const before = r.p * L;                          // seconds into the reload at the start of this frame
      r.p += dt * ctx.tune('rfRel') * ctx.reloadMul() / L;
      const tau = r.p * L, ins = k => 0.8 + 0.38 * (k + 1); // seconds in now; when round k goes in
      for (let k = 0; k < r.need; k++) if (before < ins(k) && tau >= ins(k)) { r.n = Math.min(5, r.n + 1); ctx.tone(900, 0.03, 'square', 0.1); }
      if (r.p >= 1) { r.rel = false; r.n = 5; }
    }
  }

  /**
   * Draws five cartridges in the pill (brass with a grey base and gold tip when loaded, faded when spent).
   * Above the pill: the reload bar while reloading, otherwise "3 / 5" (red at 0) and "Bolt…" while working the bolt.
   */
    drawAmmo(g, ui, ctx, W, px, py, pw, ph) {
    const k = this.id, st = W[this.stateKey], s = W.sg, r = W.rf, b = W.bw;
    for (let i = 0; i < 5; i++) {
      const x = px + 22 + i * 24, on = i < r.n, off = 'rgba(120,110,100,0.5)';
      g.fillStyle = on ? '#b8862a' : off; g.fillRect(x, py + 18, 12, 26);     // the case
      g.fillStyle = on ? '#8a9098' : off; g.fillRect(x, py + 40, 12, 5);      // the base
      g.fillStyle = on ? '#f2c94c' : off;                                     // the pointed tip
      g.beginPath(); g.moveTo(x, py + 18); g.lineTo(x + 6, py + 6); g.lineTo(x + 12, py + 18); g.fill();
      if (on) { g.fillStyle = '#fff1b0'; g.fillRect(x + 4, py + 10, 2, 6); }  // a shine
    }
    if (r.rel) ui.relBar(g, r.p);
    else {
      ui.outlined(g, `${r.n} / 5`, px + pw / 2, py - 12, 18, r.n ? '#fff8ec' : '#d6332a');
      if (r.bolt > 0) ui.sans(g, 'Bolt…', px + pw - 6, py - 12, 12, '#f2c94c', 'center', 800);
    }
  }

  /**
   * The aiming mark: four short lines around the aim point with a gap in the middle (so you can see the target),
   * drawn twice (wide pale, then thin dark) so it shows on light and dark backgrounds. While working the bolt, a
   * gold arc fills clockwise from the top as the bolt finishes.
   */
  drawCrosshair(g, ctx, W, mx, my) {
    for (const [c, w] of [['rgba(255,248,236,0.55)', 5], ['#111', 2.5]]) {
      g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath();
      g.moveTo(mx - 30, my); g.lineTo(mx - 12, my); g.moveTo(mx + 12, my); g.lineTo(mx + 30, my);
      g.moveTo(mx, my - 30); g.lineTo(mx, my - 12); g.moveTo(mx, my + 12); g.lineTo(mx, my + 30);
      g.stroke();
    }
    if (W.rf.bolt > 0) { g.strokeStyle = '#f2c94c'; g.lineWidth = 4; g.beginPath(); g.arc(mx, my, 36, -Math.PI / 2, -Math.PI / 2 + (1 - W.rf.bolt) * Math.PI * 2); g.stroke(); }
  }

  /**
   * How long a reload takes, in seconds, for m missing rounds: 0.8 s to open, 0.38 s per round, 0.35 s to close.
   * It matches the length of the reload sound clip, which is what keeps sound and ammo in step.
   */
  /** Seconds of a full reload clip for m missing rounds. @param {number} m */
  static reloadLength(m) { return 0.8 + 0.38 * m + 0.35; }
}

/**
 * BOW — hold to draw, let go to fire. The longer the draw, the more damage: ×1, then ×2 after a third of the full
 * draw, then ×3 at full draw (which also pierces). After each arrow it nocks the next one by itself.
 * State (W.bw):
 *   st     — what the bow is doing: 'ready', 'draw' (being pulled back), 'loose' (just fired), 'nock' (fitting the next arrow)
 *   charge — how far drawn, 0..1          lvl  — damage level 1, 2 or 3
 *   held   — the fire button was let go while drawing; fire as soon as allowed
 *   pop    — the "×2" text bounce when a level is reached   full — the white flash at full draw
 *   loose  — seconds since firing          t    — nocking progress 0..1
 */
export class BowWeapon extends Weapon {
  constructor() { super(WEAPON_DEFS.bow); this.stateKey = 'bw'; this.pill = { fill: 'rgba(43,47,54,0.88)', stroke: '#2b2f36' }; }

  /** Pressing fire starts drawing. The mode handles the drawing and letting go (bowStart / bowLoose). */
  /** @param {ShooterContext} ctx @param {object} b this weapon's state @param {object} W the whole weapon set */
  fire(ctx, st, W) {
    const mx = ctx.aimX(), my = ctx.aimY();
    ctx.bowStart();
  }

  /** There's no manual reload: pressing reload just explains that. */
  reload(ctx, b, W) {
    ctx.hint('The bow reloads by itself between arrows');
  }

  /**
   * Every frame:
   *  - The text bounce and flash fade.
   *  - Drawing: charge grows (full draw takes bowFullTime seconds). Reaching ×2 or ×3 plays a rising note and
   *    bounces the text; reaching full draw flashes. If the player let go and is allowed to shoot, fire now.
   *  - Just fired: after 0.4 s, start nocking the next arrow (with its sound).
   *  - Nocking: progress grows; at 1 the bow is ready. The speed number is the base speed and its tuning factors
   *    multiplied together (the 1.75 × 1.75 × 1.75 came from three rounds of "make nocking faster" tuning).
   */
  update(ctx, b, dt) {
    b.pop = Math.max(0, b.pop - dt * 3.2);
    b.full = Math.max(0, b.full - dt * 3);
    if (b.st === 'draw') {
      const was = b.charge;
      b.charge = Math.min(1, b.charge + dt / ctx.bowFullTime());
      const nl = b.charge >= 1 ? 3 : b.charge >= 1 / 3 ? 2 : 1;                 // the damage level now
      if (nl !== b.lvl) { b.lvl = nl; b.pop = 1; ctx.tone(nl === 3 ? 1500 : 1100, 0.06, 'triangle', 0.1); }
      if (was < 1 && b.charge >= 1) b.full = 1;                                  // just reached full draw
      if (b.held && ctx.canShoot()) ctx.bowLoose();
    }
    else if (b.st === 'loose') { b.loose += dt; if (b.loose > 0.4) { b.st = 'nock'; b.t = 0; ctx.sound('bow', 'reload'); } }
    else if (b.st === 'nock') {
      b.t += dt * ctx.tune('bwNock') * ctx.reloadMul() * 1.75 * 1.75 * 1.75 * Math.max(0.05, 1 + ctx.tune('bwNockP') / 100) / 1.15;
      if (b.t >= 1) { b.st = 'ready'; b.t = 0; }
    }
  }

  /**
   * Draws the bow's ammo pill:
   *  - above it, the status: "Nocking…", "Drawing ×2", "Full draw ×3 · pierces!" or "Ready";
   *  - inside it, the charge gauge: it fills left to right in the level's colour. It's inside the pill (not near
   *    the aim) so it never hides an outlaw. Tick marks show where ×2 and ×3 start, and the reached level's label
   *    is drawn bigger;
   *  - on top, an arrow picture.
   * g.clip() limits drawing to the pill's rounded shape, so the gauge never spills over its corners.
   */
    drawAmmo(g, ui, ctx, W, px, py, pw, ph) {
    const k = this.id, st = W[this.stateKey], s = W.sg, r = W.rf, b = W.bw;
    ui.sans(g, b.st === 'nock' ? 'Nocking…' : b.st === 'draw' ? (b.lvl === 3 ? 'Full draw ×3 · pierces!' : 'Drawing ×' + b.lvl) : 'Ready',
      px + pw / 2, py - 10, 12, b.st === 'draw' ? ctx.chargeColors[b.lvl - 1] : '#fff8ec', 'center', 800);
    // charge gauge (Dec 18): it fills the ammo pill itself, left to right, so it never covers an outlaw. Ticks mark where ×2 and ×3 start
    const ch = b.st === 'draw' ? b.charge : 0, col = ctx.chargeColors[b.lvl - 1];
    g.save(); ui.rr(g, px + 3, py + 3, pw - 6, ph - 6, 23); g.clip();
    if (ch > 0) { g.globalAlpha = 0.85; g.fillStyle = col; g.fillRect(px + 3, py + 3, (pw - 6) * ch, ph - 6); g.globalAlpha = 1; }
    if (b.full > 0) { g.fillStyle = `rgba(255,255,255,${b.full * 0.6})`; g.fillRect(px, py, pw, ph); }   // full-draw flash
    // [level, where it starts along the gauge]: ×2 at a third, ×3 at the end.
    [[2, 1 / 3], [3, 1]].forEach(([m, f]) => {
      const x = px + 3 + (pw - 6) * f;
      if (f < 1) { g.fillStyle = '#2b1d14'; g.fillRect(x - 1.5, py, 3, ph); }
      const me = b.lvl === m && b.st === 'draw';   // the level just reached
      ui.sans(g, '×' + m, f < 1 ? x + 14 : x - 16, py + ph - 11, me ? 13 : 11, me ? '#2b1d14' : 'rgba(255,248,236,0.75)', 'center', 900);
    });
    g.restore();
    g.save(); g.translate(px + pw / 2, py + 22); g.rotate(-0.15); g.globalAlpha = 0.95; g.drawImage(ctx.sprite('arrow'), -50, -4, 100, 8); g.restore();
  }

  /**
   * The aiming mark: a pale ring; while drawing, a coloured arc fills clockwise from the top with the charge.
   * A small notch marks a third of the way round (where ×2 starts). While drawing, the big "×2"/"×3" sits under
   * the aim with a bounce when it changes, and at ×3 a "PIERCES" label with an arrow.
   */
  drawCrosshair(g, ctx, W, mx, my) {
    const b = W.bw, ch = b.st === 'draw' ? b.charge : 0, col = ctx.chargeColors[b.lvl - 1];
    g.strokeStyle = 'rgba(255,248,236,0.55)'; g.lineWidth = 6; g.beginPath(); g.arc(mx, my, 30, 0, 7); g.stroke();
    if (ch > 0) { g.strokeStyle = col; g.beginPath(); g.arc(mx, my, 30, -Math.PI / 2, -Math.PI / 2 + ch * Math.PI * 2); g.stroke(); }
    [1 / 3].forEach(k2 => { const a = -Math.PI / 2 + k2 * Math.PI * 2; g.fillStyle = '#3a2414'; g.fillRect(mx + Math.cos(a) * 30 - 3, my + Math.sin(a) * 30 - 3, 6, 6); });
    g.fillStyle = '#fff8ec'; g.fillRect(mx - 2, my - 2, 4, 4);
    if (b.st === 'draw') {
      const ps = 1 + b.pop * 0.7;                 // the bounce: up to 1.7× size, shrinking back
      g.translate(mx, my + 50); g.scale(ps, ps);
      g.font = '900 26px Inter,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 5; g.strokeStyle = '#2b1d14'; g.strokeText('×' + b.lvl, 0, 0); g.fillStyle = col; g.fillText('×' + b.lvl, 0, 0);
      if (b.lvl === 3) {
        g.font = '900 14px Inter,system-ui,sans-serif'; g.lineWidth = 4; g.strokeText('PIERCES', 0, 22); g.fillStyle = '#fff8ec'; g.fillText('PIERCES', 0, 22);
        // A little arrow through the word: a tail on the left, a shaft and head on the right.
        g.strokeStyle = '#fff8ec'; g.lineWidth = 2.5; g.beginPath();
        g.moveTo(-48, 22); g.lineTo(-38, 22); g.moveTo(38, 22); g.lineTo(50, 22); g.lineTo(45, 18); g.moveTo(50, 22); g.lineTo(45, 26);
        g.stroke();
      }
    }
  }

  /** The bow can start drawing while you're still in cover (you pop out holding the draw). */
    get drawsInCover() { return true; }
}

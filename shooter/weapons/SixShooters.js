import { Weapon } from './Weapon.js';
import { WEAPON_DEFS } from '../data/weapons.js';
/**
 * SIX-SHOOTERS — the two revolvers every mode uses. One object handles both guns' ammo, jams, reloading and the
 * cylinder display; what a shot actually does (hitting outlaws, combo, stats) is left to the mode.
 *
 * Each gun is a small state object (one for the left hand, one for the right):
 *   mag       — the rounds in the cylinder, e.g. ['silver', 'silver', 'gold']. Fired from the end of the list.
 *   reloading — true while rounds are being loaded
 *   rt        — "reload timer": seconds gathered towards the next round going in
 *   clearing  — true while a jam is being cleared (a faster, different reload)
 *   jam       — true while the gun is jammed (it can't fire until cleared)
 *   flash     — seconds left on the gold ring drawn when it fires
 *   empty     — seconds left on the red outline after clicking it empty
 *
 * The extra ctx functions the six-shooters need, on top of the usual ShooterContext (see Weapon.js), are listed
 * below (onRound for tracers, roundIn for the click sound, and so on).
 */
/**
 * Two six-shooters, fired together or one at a time. Each gun is a state object { mag: ['silver'|'gold'...], reloading,
 * rt, clearing, jam, flash, empty }. Ammo, jams, reload timing and the cylinder display live here; what a shot does
 * (hitting, combo, stats) stays with the mode. Moved unchanged from the game (engine rebuild, stage 4).
 * @typedef {import('./Weapon.js').ShooterContext & SixShooterContext} SixContext
 * @typedef {object} SixShooterContext
 * @property {(gun:object, gold:boolean) => void} onRound  a round left this gun (tracer)
 * @property {(key:string) => void} stat   @property {(gun:object) => boolean} unjam   @property {() => void} reloadOpen
 * @property {(name:string) => boolean} modifier   @property {() => number} reloadPowerUps
 * @property {() => void} roundIn   @property {() => void} reloadDone   @property {() => void} reloadCleared
 * @property {(gun:object) => boolean} isLeft   @property {boolean} touch   @property {(v:number, a:number, b:number) => number} clamp
 */
export class SixShootersWeapon extends Weapon {
  constructor() { super(WEAPON_DEFS.six); }

  /**
   * Pulls the trigger on each gun in the list (one gun, or both together). For each gun:
   *   - jammed: click, a hint to clear it, a red outline; no shot.
   *   - empty:  click, a red outline, and the big RELOAD warning; no shot.
   *   - else:   one round leaves (gold does 3 damage, silver 1), a muzzle ring, and the mode is told (for tracers).
   * Returns the total damage and how many rounds actually fired, for the mode to apply to whatever was aimed at.
   */
  /**
   * Pulls one round from each listed gun. Jammed or empty guns give their feedback and are skipped.
   * @param {SixContext} ctx @param {object[]} guns @returns {{dmg:number, n:number}} total damage and rounds fired
   */
  pull(ctx, guns) {
    let dmg = 0, n = 0;
    for (const gun of guns) {
      if (gun.jam) {
        ctx.empty(); ctx.stat('jammedShots'); gun.empty = 0.6;
        ctx.hint('That gun is jammed! Click its cylinder to clear it');
        continue;
      }
      if (!gun.mag.length) {
        ctx.empty(); ctx.stat('emptyShots'); gun.empty = 0.6;
        ctx.flashReload();
        continue;
      }
      const b = gun.mag.pop();          // take the last round out of the cylinder
      dmg += b === 'gold' ? 3 : 1;
      n++;
      gun.flash = 0.09;                 // a short gold ring around this gun's cylinder
      ctx.onRound(gun, b === 'gold');
    }
    return { dmg, n };
  }

  /**
   * Starts reloading the guns in the list (hold A or D and right-click = one gun). A jammed gun gets cleared
   * instead. Full guns, or guns already reloading, are left alone. Plays the "cylinder opens" sound once if any
   * gun actually started.
   */
  /** Starts reloading the listed guns (unjams a jammed one instead). @param {SixContext} ctx @param {object[]} guns */
  startReload(ctx, guns) {
    ctx.stat('reloads');
    let any = false;
    for (const gun of guns) {
      if (gun.jam) { ctx.unjam(gun); continue; }
      if (gun.mag.length >= 6 || gun.reloading) continue;
      gun.reloading = true; any = true;
    }
    if (any) ctx.reloadOpen();
  }

  /** Reloads both guns (the R key or the Reload button): the same as startReload with both, minus the stat. */
  /** Reload both guns (the R key / reload button). @param {SixContext} ctx @param {object} L @param {object} R */
  reloadAll(ctx, L, R) {
    let any = false;
    for (const gun of [L, R]) {
      if (gun.jam) { ctx.unjam(gun); continue; }
      if (gun.reloading || gun.mag.length >= 6) continue;
      gun.reloading = true; any = true;
    }
    if (any) ctx.reloadOpen();
  }

  /** Seconds each round takes to go in, for this gun now (see update for the rules). @param {SixContext} ctx @param {object} gun */
  perRound(ctx, gun) {
    return (gun.clearing ? 0.4 : 1.6 / 6 * (ctx.modifier('rusty') ? 2 : 1))
      / Math.max(0.05, ctx.tune('reload'))
      / (1 + ctx.reloadPowerUps() * ctx.tune('clockR') / 100);
  }

  /**
   * Every frame: loads rounds into reloading guns one at a time, and fades the flash and empty outlines.
   *
   * How long each round takes (`per`, in seconds):
   *   - clearing a jam: 0.4 s, then the whole cylinder is refilled
   *   - normal: 1.6 s for a full cylinder = 1.6/6 per round; doubled with the "rusty" modifier
   *   - then made faster by the reload tuner ('reload'; never below 0.05 so it can't divide by zero)
   *     and by clock power-ups (each one adds clockR percent of reload speed)
   * The `while` loop lets several rounds go in during one frame if the frame was long, so reload speed doesn't
   * depend on frame rate.
   */
  /** Reload timers and flashes. @param {SixContext} ctx @param {object} L @param {object} R @param {number} dt */
  update(ctx, L, R, dt) {
    for (const gun of [L, R]) {
      if (gun.reloading) {
        const per = this.perRound(ctx, gun);
        gun.rt += dt;
        while (gun.rt >= per && gun.mag.length < 6) { gun.rt -= per; gun.mag.push('silver'); ctx.roundIn(); }
        if (gun.mag.length >= 6) {                       // full: reloading is over
          gun.reloading = false; gun.rt = 0;
          if (gun.clearing) ctx.reloadCleared(); else ctx.reloadDone();
          if (gun.clearing) {
            gun.clearing = false; gun.jam = false;
            ctx.pop('Gun cleared!', ctx.isLeft(gun) ? 160 : 800, 420, '#f2c94c', 18); // over that gun's panel
          }
        }
      }
      gun.flash = Math.max(0, gun.flash - dt);
      gun.empty = Math.max(0, gun.empty - dt);
    }
  }

  /**
   * Draws one gun's panel: the cylinder with its six chambers (silver, gold or empty), the key badge (A or D, or
   * L / R on touch), the status word, and the ammo bar underneath.
   *   g: canvas  ui: drawing helpers (text, rounded boxes)  cx, cy: the cylinder's centre
   *   gun: that gun's state  key: its key letter  held: is its key being held (badge turns orange)
   *   side: -1 = the left gun's panel, 1 = the right gun's (decides where the text and bar go)
   */
    drawCylinder(g, ui, ctx, cx, cy, gun, key, held, side) {
    // The outer disc: red outline for a moment after clicking it empty, brown otherwise.
    g.beginPath(); g.arc(cx, cy, 38, 0, 7); g.fillStyle = '#fff8ec'; g.fill();
    g.lineWidth = 2.5; g.strokeStyle = gun.empty > 0 ? '#d6332a' : '#7a4b22'; g.stroke();
    // The gold ring when it fires.
    if (gun.flash > 0) { g.beginPath(); g.arc(cx, cy, 44, 0, 7); g.strokeStyle = 'rgba(242,201,76,0.8)'; g.lineWidth = 4; g.stroke(); }
    // The grey cylinder.
    g.beginPath(); g.arc(cx, cy, 27, 0, 7); g.fillStyle = '#6b727c'; g.fill();
    // The six chambers, spaced evenly round a circle (every 60 degrees = PI/3), starting at the top.
    for (let k = 0; k < 6; k++) {
      const an = -Math.PI / 2 + k * Math.PI / 3, x = cx + Math.cos(an) * 15, y = cy + Math.sin(an) * 15;
      g.beginPath(); g.arc(x, y, 6.5, 0, 7);
      const b = gun.mag[k];
      if (b) {   // a round: gold or silver
        g.fillStyle = b === 'gold' ? '#f2c94c' : '#dfe3e8'; g.fill();
        g.lineWidth = 1.5; g.strokeStyle = b === 'gold' ? '#b5871f' : '#9aa0a8'; g.stroke();
      } else {   // an empty chamber
        g.fillStyle = '#2b2b2b'; g.fill();
      }
    }
    // The centre pin.
    g.beginPath(); g.arc(cx, cy, 3.5, 0, 7); g.fillStyle = '#3a3f46'; g.fill();
    // Positions: bx/by/bw = the ammo bar's left, top and width; kx = the key badge's x. Mirrored for the right gun.
    const bx = side < 0 ? 100 : 714, bw = 146, by = 486, kx = side < 0 ? 112 : 848;
    // The key badge: orange while its key is held.
    g.beginPath(); g.arc(kx, 458, 12, 0, 7); g.fillStyle = held ? '#e08a2b' : '#4a2c14'; g.fill();
    ui.txt(g, ctx.touch ? (side < 0 ? 'L' : 'R') : key, kx, 459, 15, '#fff8ec');
    // The status word, picked in order of importance: jammed/clearing, reloading, golden/ready, empty.
    const gold = gun.mag.includes('gold'),
      lab = gun.jam ? (gun.reloading ? 'Clearing' : 'Jammed!') : gun.reloading ? 'Reloading' : gun.mag.length ? (gold ? 'Golden' : 'Ready') : 'Empty!';
    if (gun.jam) { g.beginPath(); g.arc(cx, cy, 38, 0, 7); g.lineWidth = 4; g.strokeStyle = '#d6332a'; g.stroke(); } // jammed: thick red outline
    ui.txt(g, lab, side < 0 ? 132 : 828, 460, 16, gun.jam ? '#d6332a' : gun.mag.length || gun.reloading ? '#4a2c14' : '#d6332a', side < 0 ? 'left' : 'right');
    // The ammo bar's background.
    ui.rr(g, bx, by, bw, 14, 7); g.fillStyle = '#efdcb8'; g.fill();
    // How full: rounds in, plus the part-loaded next round while reloading (so the bar fills smoothly), out of 6.
    const f = ctx.clamp((gun.mag.length + (gun.reloading ? gun.rt / (gun.clearing ? 0.4 : 1.6 / 6) : 0)) / 6, 0, 1);
    if (f > 0) { ui.rr(g, bx, by, Math.max(14, bw * f), 14, 7); g.fillStyle = gun.reloading ? '#e08a2b' : gold ? '#f2c94c' : '#9aa0a8'; g.fill(); }
    // Five dividers, splitting the bar into six round-sized sections.
    g.strokeStyle = '#fff8ec'; g.lineWidth = 2;
    for (let k = 1; k < 6; k++) { const x = bx + bw * k / 6; g.beginPath(); g.moveTo(x, by); g.lineTo(x, by + 14); g.stroke(); }
    // "3 / 6" under the bar.
    ui.sans(g, `${gun.mag.length} / 6`, side < 0 ? bx : bx + bw, by + 26, 12, '#7a5a3a', side < 0 ? 'left' : 'right');
  }
}

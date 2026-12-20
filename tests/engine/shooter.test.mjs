// Shooter kit unit tests:  npm run test:engine
import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../../engine/core/World.js';
import { Health, Invulnerable, Cover, DeadEye } from '../../shooter/components/PlayerComponents.js';
import { InvulnerabilitySystem, canBeHurt, startInvulnerable } from '../../shooter/systems/InvulnerabilitySystem.js';
import { PlayerBinding } from '../../shooter/systems/PlayerBinding.js';
import { HudLayout, HudWidget } from '../../shooter/hud/HudWidget.js';
import { HealthBar, StageTimer } from '../../shooter/hud/widgets.js';
import { WEAPON_DEFS, LONG_GUNS } from '../../shooter/data/weapons.js';

test('PlayerBinding: state fields read and write components; values carried over', () => {
  const w = new World(), b = new PlayerBinding(w), G = { hp: 9, coverT: 1, coverTarget: 1, score: 50 }, RUN = { deadeye: 2.5 };
  b.sync(G, RUN);
  assert.equal(b.get(Health).current, 9); assert.equal(b.get(DeadEye).meter, 2.5);
  G.hp -= 3; assert.equal(b.get(Health).current, 6); b.get(Cover).amount = 0.2; assert.equal(G.coverT, 0.2);
  RUN.deadeye = 1; assert.equal(b.get(DeadEye).meter, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(G)).hp, 6); // still saves like a plain field
  const first = b.player, G2 = { hp: 12 }; b.sync(G2, RUN); assert.notEqual(b.player, first); assert.ok(!w.alive(first)); assert.equal(b.get(Health).current, 12);
});

test('Invulnerability: a hit starts it, the system counts it down', () => {
  const w = new World(), b = new PlayerBinding(w); w.addSystem(new InvulnerabilitySystem()); b.sync({ hp: 12 }, null);
  assert.ok(canBeHurt(w, b.player)); startInvulnerable(w, b.player); assert.ok(!canBeHurt(w, b.player));
  w.update(0.6); assert.ok(!canBeHurt(w, b.player)); w.update(0.5); assert.ok(canBeHurt(w, b.player)); assert.equal(b.get(Invulnerable).time, 0);
});

test('HUD: layout draws visible widgets in order through the UI kit', () => {
  const calls = [], ui = new Proxy({}, { get: (_, k) => (...a) => calls.push(k) }), g = new Proxy({}, { get: () => () => {}, set: () => true });
  const L = new HudLayout(); L.add(new HealthBar()); L.add(new StageTimer());
  class Probe extends HudWidget { constructor() { super('probe'); } visible(v) { return v.show; } draw() { calls.push('probe'); } }
  L.add(new Probe());
  L.draw(g, { hp: 3, time: 65, t: 0, phase: 'done', show: false }, ui);
  assert.equal(calls.filter(c => c === 'rr').length, 12); assert.ok(!calls.includes('probe')); assert.ok(calls.indexOf('panel') === 0);
  calls.length = 0; L.draw(g, { hp: 3, time: 65, t: 0, phase: 'clear', show: true }, ui); assert.equal(calls.at(-1), 'probe');
});

test('Weapon data: every long gun is defined with a capacity', () => {
  for (const k of LONG_GUNS) { assert.ok(WEAPON_DEFS[k]); assert.ok(WEAPON_DEFS[k].capacity > 0); }
  assert.equal(WEAPON_DEFS.six.capacity, 6);
});

import { ShotgunWeapon, RifleWeapon, BowWeapon } from '../../shooter/weapons/LongGuns.js';
/** A tiny stand-in mode: no Too Many Outlaws code at all. */
function fakeCtx(over = {}) {
  const log = [], queued = [];
  const ctx = { log, queued, aimX: () => 100, aimY: () => 50, canShoot: () => true, tune: k => ({ sgCd: 0.3, sgRel: 1, rfDmg: 3, rfBolt: 1.5, rfRel: 1, bwDraw: 1, bwNock: 1, bwNockP: 0, sgR: 72 })[k] ?? 1,
    reloadMul: () => 1, shotgunHit: (x, y) => { log.push(['blast', x, y]); return 2; }, pierce: (x, y, d) => { log.push(['pierce', x, y, d]); return { n: 1, list: [1] }; },
    sound: (w, a) => log.push(['sound', w, a]), empty: () => log.push(['empty']), tone: () => {}, hint: t => log.push(['hint', t]), pop: () => {}, flashReload: () => log.push(['flash']),
    shotFx: () => log.push(['fx']), later: (fn, ms) => queued.push(fn), isCurrent: () => true, reload: () => log.push(['autoReload']), lastWeapon: () => {},
    flag: () => false, value: () => 0, hitStop: () => {}, particle: () => {}, rand: (a, b) => a, bowStart: () => log.push(['bowStart']), bowLoose: () => log.push(['bowLoose']),
    bowFullTime: () => 1.6, chargeColors: ['#a', '#b', '#c'], sprite: () => null, ...over };
  return ctx;
}
const freshW = () => ({ sg: { shells: 2, cd: 0, rel: false, p: 0, need: 0 }, rf: { n: 5, bolt: 0, rel: false, p: 0, need: 0 }, bw: { st: 'ready', charge: 0, lvl: 1, t: 0, pop: 0, full: 0, held: false, loose: 0 } });

test('Shotgun: fires at the aim, empties, reloads over time, outside any game', () => {
  const ctx = fakeCtx(), W = freshW(), sg = new ShotgunWeapon();
  sg.fire(ctx, W.sg, W); assert.equal(W.sg.shells, 1); assert.deepEqual(ctx.log.find(l => l[0] === 'blast'), ['blast', 100, 50]);
  sg.fire(ctx, W.sg, W); assert.equal(W.sg.shells, 1, 'cooldown blocks a second shot');
  sg.update(ctx, W.sg, 0.5); sg.fire(ctx, W.sg, W); assert.equal(W.sg.shells, 0); ctx.queued.forEach(f => f()); assert.ok(ctx.log.some(l => l[0] === 'autoReload'));
  sg.reload(ctx, W.sg, W); assert.ok(W.sg.rel); for (let i = 0; i < 200; i++) sg.update(ctx, W.sg, 1 / 60); assert.equal(W.sg.shells, 2); assert.ok(!W.sg.rel);
});

test('Rifle: pierces, works the bolt, reload clip refills five', () => {
  const ctx = fakeCtx(), W = freshW(), rf = new RifleWeapon();
  rf.fire(ctx, W.rf, W); assert.equal(W.rf.n, 4); assert.ok(W.rf.bolt > 0); assert.equal(ctx.log.find(l => l[0] === 'pierce')[3], 3);
  rf.fire(ctx, W.rf, W); assert.equal(W.rf.n, 4, 'bolt not worked yet');
  for (let i = 0; i < 120; i++) rf.update(ctx, W.rf, 1 / 60); assert.equal(W.rf.bolt, 0);
  rf.reload(ctx, W.rf, W); for (let i = 0; i < 400; i++) rf.update(ctx, W.rf, 1 / 60); assert.equal(W.rf.n, 5);
  assert.equal(RifleWeapon.reloadLength(2), 0.8 + 0.76 + 0.35);
});

test('Bow: draws from cover, charges through ×2 to ×3, nocks the next arrow', () => {
  const ctx = fakeCtx(), W = freshW(), bw = new BowWeapon(); assert.ok(bw.drawsInCover);
  bw.fire(ctx, W.bw, W); assert.ok(ctx.log.some(l => l[0] === 'bowStart'));
  W.bw.st = 'draw'; for (let i = 0; i < 120; i++) bw.update(ctx, W.bw, 1 / 60); assert.equal(W.bw.lvl, 3); assert.equal(W.bw.charge, 1);
  W.bw.st = 'loose'; W.bw.loose = 0; for (let i = 0; i < 200; i++) bw.update(ctx, W.bw, 1 / 60); assert.equal(W.bw.st, 'ready');
  bw.reload(ctx, W.bw, W); assert.ok(ctx.log.some(l => l[0] === 'hint'));
});

import { SixShootersWeapon } from '../../shooter/weapons/SixShooters.js';
import { targetsAt } from '../../shooter/systems/HitTest.js';
import { Transform } from '../../engine/components/Transform.js';
import { Hittable } from '../../shooter/components/TargetComponents.js';

test('Six-shooters: fire both, gold does triple, jams and empties are skipped, reload refills', () => {
  const rounds = [], ctx = { ...fakeCtx(), onRound: (g, gold) => rounds.push(gold), stat: () => {}, unjam: g => { g.jam = false; return true; }, reloadOpen: () => {},
    modifier: () => false, reloadPowerUps: () => 0, roundIn: () => {}, reloadDone: () => {}, reloadCleared: () => {}, isLeft: () => true, touch: false, clamp: (v, a, b) => Math.max(a, Math.min(b, v)) };
  const gun = m => ({ mag: m, reloading: false, rt: 0, clearing: false, jam: false, flash: 0, empty: 0 });
  const six = new SixShootersWeapon(), L = gun(['silver', 'silver', 'gold']), R = gun(['silver']);
  assert.deepEqual(six.pull(ctx, [L, R]), { dmg: 4, n: 2 }); assert.deepEqual(rounds, [true, false]);
  assert.deepEqual(six.pull(ctx, [L, R]), { dmg: 1, n: 1 }); assert.ok(R.empty > 0);
  L.jam = true; assert.deepEqual(six.pull(ctx, [L]), { dmg: 0, n: 0 });
  six.startReload(ctx, [L, R]); assert.ok(!L.jam); assert.ok(R.reloading);
  for (let i = 0; i < 120; i++) six.update(ctx, L, R, 1 / 60); assert.equal(R.mag.length, 6); assert.ok(!R.reloading);
});

test('HitTest: finds hittable entities under a point, in spawn order', () => {
  const w = new World(); const mk = (x) => { const id = w.createEntity(); Object.assign(w.add(id, new Transform()), { x }); w.add(id, new Hittable()); return id; };
  const a = mk(10), b = mk(12), c = mk(100); w.get(b, Hittable).enabled = true;
  const rect = id => { const t = w.get(id, Transform); return { x: t.x - 5, y: 0, w: 10, h: 10 }; };
  assert.deepEqual(targetsAt(w, 11, 5, rect), [a, b]); assert.deepEqual(targetsAt(w, 100, 5, rect), [c]);
  w.get(a, Hittable).enabled = false; assert.deepEqual(targetsAt(w, 11, 5, rect), [b]);
});

import { stepCover } from '../../shooter/systems/CoverSystem.js';
import { stepDeadEye } from '../../shooter/systems/DeadEyeSystem.js';
import { applyPowerUp } from '../../shooter/systems/PowerUps.js';
import { PowerUpStacks } from '../../shooter/components/PlayerComponents.js';

test('Cover: eases toward the target at 6 per second; a forced pop-out wins', () => {
  const c = Object.assign(new Cover(), { amount: 1, target: 0 });
  stepCover(c, 0.1, false); assert.ok(Math.abs(c.amount - 0.4) < 1e-9); stepCover(c, 0.1, false); assert.equal(c.amount, 0);
  c.target = 1; stepCover(c, 0.05, true); assert.equal(c.amount, 0);
});

test('Dead-eye: drains while held out of cover, not in cover, run timer counts down', () => {
  const d = Object.assign(new DeadEye(), { meter: 1, runTime: 0 });
  assert.ok(stepDeadEye(d, { held: true, inCover: false, allowed: true, drain: 1, dt: 1 })); assert.equal(d.meter, 0.75);
  assert.ok(!stepDeadEye(d, { held: true, inCover: true, allowed: true, drain: 1, dt: 1 })); assert.equal(d.meter, 0.75);
  d.runTime = 0.5; assert.ok(stepDeadEye(d, { held: false, inCover: false, allowed: true, drain: 1, dt: 0.2 })); assert.ok(Math.abs(d.runTime - 0.3) < 1e-9);
  assert.ok(!stepDeadEye(d, { held: true, inCover: false, allowed: false, drain: 1, dt: 0.2 }));
});

test('Power-ups: health caps, Dead-eye caps, stacks count, mode effects called', () => {
  const w = new World(), b = new PlayerBinding(w), G = { hp: 11 }, R = { deadeye: 2.5 }; b.sync(G, R); const calls = [];
  const ctx = { healthCap: 12, healthGain: 2, deadEyeMax: 3, goldRounds: () => calls.push('gold'), addTime: () => calls.push('time'), comboUp: () => calls.push('combo') };
  applyPowerUp(w, b.player, 'health', ctx); assert.equal(G.hp, 12);
  applyPowerUp(w, b.player, 'deadeye', ctx); assert.equal(R.deadeye, 3);
  applyPowerUp(w, b.player, 'star', ctx); applyPowerUp(w, b.player, 'time', ctx); applyPowerUp(w, b.player, 'gold', ctx);
  assert.equal(G.stars, 1); assert.equal(G.clocks, 1); assert.deepEqual(calls, ['time', 'combo', 'gold']); assert.equal(b.get(PowerUpStacks).clocks, 1);
});

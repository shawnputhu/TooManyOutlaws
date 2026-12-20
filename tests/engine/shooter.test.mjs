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

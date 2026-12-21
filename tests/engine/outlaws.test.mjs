import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OutlawBrain, standardOutlawBrain } from '../../game/systems/OutlawBehaviours.js';
import { Spawner, standardSpawner } from '../../game/systems/Spawner.js';

const ctx = (over = {}) => ({ G: { enemies: [], phase: 'clear', chase: null }, W: 960, RISEK: {}, TM: { green: 1 }, geom: () => ({}), rand: (a) => a,
  tune: () => 1, dmod: () => false, fV: () => 1, dSpeed: () => 1, chaseDust: () => false, dustHold: () => false, fired: 0,
  enemyFire(e) { this.fired++; }, ...over });
const outlaw = (o = {}) => ({ sp: { path: [100, 300] }, t: 0, state: 'active', tier: 'green', timer: 0.05, rise: 1, x: 200, s: 1, dir: 1, frT: 0, fr: 0, kind: 'ground', ...o });

test('an active outlaw fires when his timer runs out and starts a new one', () => {
  const b = standardOutlawBrain(), c = ctx(), e = outlaw();
  b.step(c, e, 0.1); assert.equal(c.fired, 1); assert.ok(e.timer > 0);
});

test('a window outlaw hides after firing, then comes back', () => {
  const b = standardOutlawBrain(), c = ctx(), e = outlaw({ kind: 'window' });
  b.step(c, e, 0.1); assert.equal(e.state, 'hide');
  for (let i = 0; i < 10; i++) b.step(c, e, 0.1); assert.equal(e.state, 'hidden');
  for (let i = 0; i < 20 && e.state === 'hidden'; i++) b.step(c, e, 0.1); assert.equal(e.state, 'appear');
});

test('a patroller turns at the end of his path', () => {
  const b = standardOutlawBrain(), c = ctx(), e = outlaw({ patrol: true, x: 299, timer: 99 });
  b.step(c, e, 1); assert.equal(e.x, 300); assert.equal(e.dir, -1);
});

test('overrides run highest order first and can take over the frame', () => {
  const b = new OutlawBrain(), seen = [];
  b.state('active', () => seen.push('state'));
  b.override('low', 1, () => { seen.push('low'); return false; }).override('high', 9, () => { seen.push('high'); return false; });
  b.step(ctx(), outlaw(), 0.1); assert.deepEqual(seen, ['high', 'low', 'state']);
  b.override('stop', 5, () => true); seen.length = 0; b.step(ctx(), outlaw(), 0.1); assert.deepEqual(seen, ['high']);
});

test('spawn rules are tried in order and the first that spawns wins', () => {
  const s = new Spawner({ roll: () => 'blue' }), seen = [];
  s.rule('b', 20, (c, pool, tier) => { seen.push('b' + tier); return true; }).rule('a', 10, () => { seen.push('a'); });
  const c = { G: { spawns: [{}] }, onScreen: () => true };
  assert.equal(s.next(c), true); assert.deepEqual(seen, ['a', 'bblue']);
  assert.equal(s.next({ G: { spawns: [{ busy: 1 }] } }), false);
});

test('the standard spawner fills a free spot with a tier from the stage weights', () => {
  const G = { spawns: [{ kind: 'window' }], i: 0, captors: 0, st: { type: 'town' }, enemies: [], spawned: 0, total: 5 };
  const made = [], c = { G, TIER_W: [[1, 0, 0]], onScreen: () => true, pick: a => a[0], rand: a => a, jumperRoll: () => false, makeEnemy: (sp, t) => { made.push(t); return { t }; } };
  assert.equal(standardSpawner().next(c), true); assert.deepEqual(made, ['green']); assert.equal(G.spawned, 1);
});

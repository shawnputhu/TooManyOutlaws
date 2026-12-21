// Engine core unit tests:  node --test tests/engine
import test from 'node:test';
import assert from 'node:assert/strict';
import { Pipeline, PipelineRegistry } from '../../engine/core/Pipeline.js';
import { EventBus } from '../../engine/core/EventBus.js';
import { World, GameSystem } from '../../engine/core/World.js';
import { Time } from '../../engine/core/Time.js';
import { InputActions, ActionPressed } from '../../engine/core/InputActions.js';
import { ScreenStack, Screen, ScreenChanged } from '../../engine/core/ScreenStack.js';

test('Pipeline: after-systems run in order after the core', () => {
  const log = []; const p = new Pipeline('update', dt => log.push('core ' + dt));
  p.after('b', 20, dt => log.push('b')).after('a', 10, dt => log.push('a'));
  p.run(1); assert.deepEqual(log, ['core 1', 'a', 'b']);
});

test('Pipeline: matches the old wrap-by-reassignment behaviour exactly', () => {
  // old style
  const old = []; let fn = x => { old.push('core'); return x; };
  { const _f = fn; fn = x => { const r = _f(x); old.push('w1'); return r; }; }
  { const _f = fn; fn = x => { if (x < 0) { old.push('guard'); return 'stop'; } return _f(x * 2); }; }
  { const _f = fn; fn = x => { old.push('w3 pre'); const r = _f(x); old.push('w3 post'); return r; }; }
  const a1 = fn(3), a2 = fn(-1);
  // pipeline style
  const neu = []; const p = new Pipeline('f', x => { neu.push('core'); return x; });
  p.after('w1', 1, () => neu.push('w1'));
  p.around('guard', 2, (next, x) => { if (x < 0) { neu.push('guard'); return 'stop'; } return next(x * 2); });
  p.around('w3', 3, (next, x) => { neu.push('w3 pre'); const r = next(x); neu.push('w3 post'); return r; });
  const b1 = p.run(3), b2 = p.run(-1);
  assert.deepEqual(neu, old); assert.equal(b1, a1); assert.equal(b2, a2);
});

test('Pipeline: disable, remove and listing', () => {
  const log = []; const p = new Pipeline('r', () => log.push('core'));
  p.after('x', 1, () => log.push('x')); p.setEnabled('x', false); p.run(); assert.deepEqual(log, ['core']);
  p.setEnabled('x', true); p.run(); assert.deepEqual(log, ['core', 'core', 'x']);
  assert.deepEqual(p.list(), ['1:after:x']); p.remove('x'); assert.deepEqual(p.list(), []);
  assert.throws(() => { p.after('y', 1, () => {}); p.after('y', 2, () => {}); });
  const reg = new PipelineRegistry(); reg.define('update', () => {}); assert.ok(reg.get('update')); assert.throws(() => reg.get('nope'));
});

class Hit { constructor(target = 0, damage = 1) { this.target = target; this.damage = damage; this.handled = false; } }

test('EventBus: priority order, handled stops, unsubscribe', () => {
  const bus = new EventBus(), log = [];
  bus.on(Hit, () => log.push('low'), 0); bus.on(Hit, () => log.push('high'), 5);
  const stop = bus.on(Hit, e => { log.push('stopper'); e.handled = true; }, 1);
  bus.emit(new Hit()); assert.deepEqual(log, ['high', 'stopper']);
  stop(); log.length = 0; bus.emit(new Hit()); assert.deepEqual(log, ['high', 'low']);
  assert.equal(bus.count(Hit), 2);
});

class Health { constructor() { this.max = 1; this.current = 1; } }
class Position { constructor() { this.x = 0; this.y = 0; } }
class Velocity { constructor() { this.x = 0; this.y = 0; } }

class MoveSystem extends GameSystem {
  constructor() { super({ order: 10, query: [Position, Velocity] }); }
  update(world, dt, ents) { for (const id of ents) { const p = world.get(id, Position), v = world.get(id, Velocity); p.x += v.x * dt; p.y += v.y * dt; } }
}

test('World: entities, components, queries, systems, deferred destroy', () => {
  const w = new World();
  const a = w.createEntity(), b = w.createEntity();
  w.add(a, new Position()); Object.assign(w.add(a, new Velocity()), { x: 10 });
  w.add(b, new Position());
  assert.deepEqual(w.query(Position, Velocity), [a]);
  w.addSystem(new MoveSystem()); w.update(0.5);
  assert.equal(w.get(a, Position).x, 5); assert.equal(w.get(b, Position).x, 0);
  w.destroy(a); assert.ok(w.alive(a)); w.flush(); assert.ok(!w.alive(a)); assert.equal(w.get(a, Position), undefined);
  const c = w.spawn({ name: 'Greenhorn', components: { Health: { max: 2, current: 2 }, Position: { x: 3 } } }, { Health, Position });
  assert.equal(w.get(c, Health).max, 2); assert.equal(w.get(c, Position).x, 3);
  assert.throws(() => w.spawn({ components: { Nope: {} } }, {}));
  w.provide('audio', { play() {} }); assert.ok(w.service('audio')); assert.throws(() => w.service('x'));
});

test('Time: fixed steps, cap, slow motion and hit-stop', () => {
  const t = new Time();
  assert.equal(t.advance(1 / 60), 1);
  assert.equal(t.advance(1 / 120), 0); assert.equal(t.advance(1 / 120), 1);
  assert.equal(t.advance(10), 5);
  t.timeScale = 0.5; assert.equal(t.advance(1 / 60), 0); assert.equal(t.advance(1 / 60), 1); t.timeScale = 1;
  t.hitStop(0.1); assert.equal(t.advance(1 / 60), 0); assert.ok(t.stopLeft > 0);
});

test('InputActions: actions, rebinding, save and load', () => {
  const bus = new EventBus(), got = [];
  const inp = new InputActions(bus, { popOut: ['KeyW'], deadEyePop: ['KeyS'], reload: ['KeyR'] });
  bus.on(ActionPressed, e => got.push(e.action));
  inp.press('KeyW'); assert.ok(inp.isDown('popOut')); inp.release('KeyW'); assert.ok(!inp.isDown('popOut'));
  inp.rebind('popOut', 'KeyI'); inp.press('KeyW'); inp.press('KeyI'); assert.deepEqual(got, ['popOut', 'popOut']);
  const saved = inp.save(); inp.reset(); assert.deepEqual(inp.inputsFor('popOut'), ['KeyW']); inp.load(saved); assert.deepEqual(inp.inputsFor('popOut'), ['KeyI']);
});

test('ScreenStack: go, push, pop, events', () => {
  const bus = new EventBus(), st = new ScreenStack(bus), log = [];
  class S extends Screen { enter() { log.push('in ' + this.id); } exit() { log.push('out ' + this.id); } }
  st.register(new S('menu')); st.register(new S('play')); st.register(new S('pause'));
  const changes = []; bus.on(ScreenChanged, e => changes.push(`${e.from}>${e.to}`));
  st.go('menu'); st.go('play'); st.push('pause'); assert.equal(st.id, 'pause'); st.pop(); assert.equal(st.id, 'play');
  assert.deepEqual(log, ['in menu', 'out menu', 'in play', 'in pause', 'out pause']);
  assert.deepEqual(changes, ['null>menu', 'menu>play', 'play>pause', 'pause>play']);
  assert.throws(() => st.go('nope'));
});

import { ModeRegistry, ModeStarted } from '../../engine/core/Modes.js';

test('a mode recipe switches world systems and announces itself', () => {
  const w = new World(); class A extends GameSystem {} class B extends GameSystem {}
  w.addSystem(new A()); w.addSystem(new B()); const seen = []; w.events.on(ModeStarted, e => seen.push([e.recipe.id, e.previous]));
  const m = new ModeRegistry(w).register({ id: 'hotel', uses: ['deadEye'], systems: ['B'], boss: 'hampton' }).register({ id: 'camp', uses: [], systems: ['A', 'B'] });
  m.start('hotel'); assert.deepEqual(w.systems.map(s => s.enabled), [false, true]); assert.ok(m.uses('deadEye')); assert.equal(m.get('hotel').boss, 'hampton');
  m.start('hotel'); m.start('camp'); assert.deepEqual(w.systems.map(s => s.enabled), [true, true]); assert.ok(!m.uses('deadEye'));
  assert.deepEqual(seen, [['hotel', null], ['camp', 'hotel']]); assert.throws(() => m.start('nope'));
});

test('ScreenStack: a base screen with overlays kept when the base changes', () => {
  const bus = new EventBus(), seen = []; bus.on(ScreenChanged, e => seen.push(`${e.from}>${e.to}`));
  const st = new ScreenStack(bus, { fallback: id => new Screen(id) });
  st.setBase('menu'); st.setBase('play'); st.push('pause'); st.setBase('play'); assert.equal(st.base, 'play'); assert.equal(st.id, 'pause');
  st.setBase('result'); assert.ok(st.has('pause')); assert.equal(st.base, 'result'); st.remove('pause'); assert.equal(st.id, 'result');
  assert.deepEqual(seen, ['null>menu', 'menu>play', 'play>pause', 'play>result', 'pause>result']);
});

test('Time: fixed steps with snapping and a catch-up cap', () => {
  const t = new Time({ step: 1 / 60, maxSteps: 3, snap: 0.002 });
  const jittery = [0.0160, 0.0173, 0.0165, 0.0169, 0.0162]; assert.deepEqual(jittery.map(d => t.advance(d)), [1, 1, 1, 1, 1]);
  const t2 = new Time({ step: 1 / 60, maxSteps: 3, snap: 0.002 }); assert.deepEqual([1 / 120, 1 / 120, 1 / 120, 1 / 120].map(d => t2.advance(d)), [0, 1, 0, 1]);
  const t3 = new Time({ step: 1 / 60, maxSteps: 3, snap: 0.002 }); assert.equal(t3.advance(0.5), 3); assert.equal(t3.advance(1 / 30), 2);
});

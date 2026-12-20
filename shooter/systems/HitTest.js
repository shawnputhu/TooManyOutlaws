import { Transform } from '../../engine/components/Transform.js';
import { Hittable } from '../components/TargetComponents.js';
/**
 * Finds what a shot at (x, y) hits. The mode supplies `rectOf(id)` (its targets' hit boxes) and `canHit(id)`.
 * Returns entity ids in creation order, the same order the targets were spawned.
 * C#: a static HitTest class over a query, or Physics2D.OverlapPoint in Unity.
 * @param {import('../../engine/core/World.js').World} world
 * @param {(id:number) => {x:number,y:number,w:number,h:number}|null} rectOf
 * @param {(id:number) => boolean} [canHit]
 * @returns {number[]}
 */
export function targetsAt(world, x, y, rectOf, canHit = () => true) {
  const out = [];
  for (const id of world.query(Hittable, Transform)) {
    if (!world.get(id, Hittable).enabled || !canHit(id)) continue;
    const r = rectOf(id); if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) out.push(id);
  }
  return out.sort((a, b) => a - b);
}

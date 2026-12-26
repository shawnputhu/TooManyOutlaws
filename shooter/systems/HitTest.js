import { Transform } from '../../engine/components/Transform.js';
import { Hittable } from '../components/TargetComponents.js';
/**
 * HIT TEST — "what did that shot at (x, y) hit?"
 *
 * Looks at every entity that can be shot (has Hittable and a position) and keeps those whose hit box contains
 * the point. The mode decides the details through two functions it hands in:
 *   rectOf(id) — the target's hit box right now {x, y, w, h} (a crouching outlaw's box is smaller), or null.
 *   canHit(id) — any extra rule, e.g. "not while he's behind a crate". Defaults to always yes.
 * Results come back in creation order (oldest target first), so the same shot always gives the same answer.
 * That matters for the tests, which replay games and expect identical results.
 * C#: a static HitTest class over a query, or Physics2D.OverlapPoint in Unity.
 */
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
    if (!world.get(id, Hittable).enabled || !canHit(id)) continue; // switched off, or the mode says no
    // Inside the box? (between its left and right edges, and between its top and bottom)
    const r = rectOf(id); if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) out.push(id);
  }
  return out.sort((a, b) => a - b); // entity IDs count up as they're made, so sorting by ID = creation order
}

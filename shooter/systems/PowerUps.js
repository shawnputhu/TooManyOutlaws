import { Health, DeadEye, PowerUpStacks } from '../components/PlayerComponents.js';
/**
 * Applies a power-up to the player entity. Mode-specific effects (golden rounds, extra time) go through ctx.
 * @param {import('../../engine/core/World.js').World} world @param {number} player
 * @param {'health'|'gold'|'deadeye'|'star'|'time'} type
 * @param {{healthCap:number, healthGain:number, deadEyeMax:number, goldRounds:() => void, addTime:() => void, comboUp:() => void}} ctx
 */
export function applyPowerUp(world, player, type, ctx) {
  if (type === 'health') { const h = world.get(player, Health); h.current = Math.min(ctx.healthCap, h.current + ctx.healthGain); }
  else if (type === 'gold') ctx.goldRounds();
  else if (type === 'deadeye') { const d = world.get(player, DeadEye); d.meter = Math.min(ctx.deadEyeMax, d.meter + 1); }
  else if (type === 'star') world.get(player, PowerUpStacks).stars++;
  else if (type === 'time') { world.get(player, PowerUpStacks).clocks++; ctx.addTime(); ctx.comboUp(); }
}

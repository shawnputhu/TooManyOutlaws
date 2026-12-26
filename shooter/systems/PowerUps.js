import { Health, DeadEye, PowerUpStacks } from '../components/PlayerComponents.js';
/**
 * POWER-UPS — what each pickup does to the player when collected. Every mode uses this one function, so a
 * heart or a star behaves the same everywhere.
 *
 * Effects that need the mode's own state (golden rounds go into that mode's guns; extra time goes on that mode's
 * clock) are done by functions the mode hands in through `ctx`. The amounts are in ctx too, so a mode can tune them.
 *   health  — gives back hearts, never past the cap
 *   gold    — golden rounds (the mode loads them)
 *   deadeye — +1 bar of Dead-eye, never past the max
 *   star    — +1 star (bigger payouts for the rest of the stage)
 *   time    — +1 clock (faster reloads), extra time, and a combo boost
 */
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

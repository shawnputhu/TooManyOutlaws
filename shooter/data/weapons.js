/**
 * WEAPON DEFINITIONS — the one place each weapon's name, description and basic numbers are written down.
 *
 * Fields:
 *   id        — the weapon's code name, used everywhere else to refer to it
 *   name      — full name (shop, loadout); short — the name on the swap button
 *   desc      — the line shown in the shop
 *   capacity  — rounds before a reload
 *   dual      — two guns at once (the six-shooters)
 *   ...Tune   — the NAME of a tuning value, not the value itself. The actual numbers (damage, reload time...) live
 *               in the game's tuning panel so they can be adjusted while playing; this says which one to look up.
 *               e.g. damageTune: 'sgDmg' means "the shotgun's damage is the tuner value sgDmg".
 *   pierces / fullDrawPierces — the shot goes through the first target into the next
 *   scope     — has a scope view (the rifle)
 *   charge    — damage multiplier at each draw level (the bow: ×1, ×2, ×3)
 * C#/Unity: a WeaponDefinition ScriptableObject per weapon.
 */
export const WEAPON_DEFS = {
  six: { id: 'six', name: 'Six-shooters', short: 'Six-shooters', desc: 'Two revolvers, 6 shots each. Fire both for double damage.', capacity: 6, dual: true },
  shotgun: { id: 'shotgun', name: 'Double-barrel shotgun', short: 'Shotgun', desc: '2 shells. Hits everything inside the circle, hostages too.', capacity: 2,
    damageTune: 'sgDmg', radiusTune: 'sgR', cooldownTune: 'sgCd', reloadTune: 'sgRel' },
  rifle: { id: 'rifle', name: 'Bolt-action rifle', short: 'Rifle', desc: '5 rounds. Heavy damage, work the bolt after each shot.', capacity: 5,
    damageTune: 'rfDmg', boltTune: 'rfBolt', reloadTune: 'rfRel', pierces: true, scope: true },
  bow: { id: 'bow', name: 'Bow and arrow', short: 'Bow', desc: 'Hold to draw, let go to fire. Full draw does ×3 damage.', capacity: 1,
    damageTune: 'bwDmg', drawTune: 'bwDraw', reloadTune: 'bwNock', charge: [1, 2, 3], fullDrawPierces: true },
  gatling: { id: 'gatling', name: 'Gatling gun', short: 'Gatling', desc: 'Hold to spin up and fire 10 rounds a second. Overheats; no cover while firing.', capacity: 3000,
    rateTune: 'gtRate', spinTune: 'gtSpin', heatTune: 'gtHeat' },
  daggers: { id: 'daggers', name: 'Smoke & Daggers', short: 'Daggers', desc: '10 daggers on ropes: throw, then Retract. Smoke bombs freeze time for a volley.', capacity: 10,
    rateTune: 'dgRate', smokeFuseTune: 'smFuse', smokeFreezeTune: 'smFreeze' },
};
/** The weapons sold at the Gunsmith; you carry one alongside the six-shooters, which you always have. */
export const LONG_GUNS = ['shotgun', 'rifle', 'bow', 'gatling', 'daggers'];

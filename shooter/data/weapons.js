/**
 * Weapon definitions: one place for every weapon's names and numbers. Tuning values live in the game's tuners
 * (the *Tune keys name them). C#/Unity: a WeaponDefinition ScriptableObject per weapon.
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
/** Weapons bought at the Gunsmith (the six-shooters are always carried). */
export const LONG_GUNS = ['shotgun', 'rifle', 'bow', 'gatling', 'daggers'];

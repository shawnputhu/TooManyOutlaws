/**
 * OUTLAW TYPES — every kind of outlaw's numbers and jobs, in one table.
 *   id      code name (also the colour: green, blue...)   name  what it's called in the game
 *   hp      hits to knock him out                          points  money for knocking him out
 *   timing  how long he waits before shooting, compared with normal (1.15 = 15% slower, 0.85 = 15% faster)
 *   where   where he can appear: windows, rooftops, on the ground
 *   roles   what he does: walks to cover, takes hostages, patrols, attacks up close, throws bottles, jumps,
 *           or (randomRole) picks one of the others at random
 *   belt    wears a bandolier (only changes his picture)
 * Colours and sprite art stay in the sprite builder (TIERS).
 */
export const OUTLAW_TYPES = {
  green: { id: 'green', name: 'Greenhorn', hp: 1, points: 100, timing: 1.15, where: ['window', 'roof', 'ground'], roles: [] },
  blue: { id: 'blue', name: 'Bluecoat', hp: 2, points: 200, timing: 1, where: ['ground'], roles: ['walksToCover', 'takesHostages'], belt: true },
  red: { id: 'red', name: 'Redeye', hp: 3, points: 300, timing: 0.85, where: ['ground'], roles: ['patrols', 'closeAttack'] },
  orange: { id: 'orange', name: 'Bottle Slinger', hp: 2, points: 150, timing: 1.1, where: ['window', 'roof'], roles: ['throwsBottles'], belt: true },
  yellow: { id: 'yellow', name: 'Jumper', hp: 1, points: 250, timing: 1, where: ['ground'], roles: ['jumps'] },
  purple: { id: 'purple', name: 'Wildcard', hp: 2, points: 250, timing: 1, where: ['ground', 'window'], roles: ['randomRole'] },
};
/** One number for every type at once, e.g. statTable('hp') -> { green: 1, blue: 2, ... }. Handy for older code that wants a lookup. */
/** One stat for every type, e.g. statTable('hp') -> { green: 1, blue: 2, ... }. @param {string} key */
export function statTable(key) { return Object.fromEntries(Object.values(OUTLAW_TYPES).map(t => [t.id, t[key]])); }

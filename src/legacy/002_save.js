/* ---------- save ---------- */
/** The name the save file is stored under (kept from the game's working title, Dry Gulch, so old saves still load). */
const SK='dryGulch_v1';
/**
 * A brand-new save: stage 1 unlocked, no best scores for the nine stages (high = best money, best = best stats), no
 * best run, default sound volumes (or the given settings, kept when resetting progress), no daily challenge history,
 * no achievements.
 */
function freshSave(keepSettings){return{v:SAVE_VERSION,unlocked:1,high:[0,0,0,0,0,0,0,0,0],best:[null,null,null,null,null,null,null,null,null],bestRun:null,settings:Object.assign({music:1,sfx:1,voice:1},keepSettings||{}),daily:{runs:{},streak:0,last:null},ach:{}}}
/** SAVE — the player's save file, in memory. Changed freely by the game; persist() writes it to storage. */
let SAVE=freshSave();
// Load the saved file (upgraded if old). If it looks valid, it replaces the fresh one, keeping any setting the old
// file doesn't have at its default.
{const s=migrateSave(Store.get(SK));if(s&&Array.isArray(s.high)){const st=Object.assign({},SAVE.settings,s.settings);SAVE=Object.assign(SAVE,s);SAVE.settings=st}}
/** Writes the save to storage, and tells the platform (for cloud saves). */
function persist(){Store.set(SK,SAVE);Plat.saved()}


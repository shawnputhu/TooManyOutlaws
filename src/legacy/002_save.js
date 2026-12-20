/* ---------- save ---------- */
const SK='dryGulch_v1';
function freshSave(keepSettings){return{v:SAVE_VERSION,unlocked:1,high:[0,0,0,0,0,0,0,0,0],best:[null,null,null,null,null,null,null,null,null],bestRun:null,settings:Object.assign({music:1,sfx:1,voice:1},keepSettings||{}),daily:{runs:{},streak:0,last:null},ach:{}}}
let SAVE=freshSave();
{const s=migrateSave(Store.get(SK));if(s&&Array.isArray(s.high)){const st=Object.assign({},SAVE.settings,s.settings);SAVE=Object.assign(SAVE,s);SAVE.settings=st}}
function persist(){Store.set(SK,SAVE);Plat.saved()}


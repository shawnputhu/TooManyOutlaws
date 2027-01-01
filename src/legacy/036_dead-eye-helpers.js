/* ---------- dead-eye helpers ---------- */
/** The most dead-eye charges you can hold. RUN.deadeye stores charges as one number: 2.5 = two full charges and one half full. */
const DE_MAX=9;
/**
 * Is Dead-eye in the game at all? The tuner "Dead-eye: on or off" decides (off by default since Jan 1, 2027: Shawn's call),
 * and the Daily's "No Dead-eye" twist can switch it off for a run. Everything asks here: the bar, the buttons, the keys, the
 * power-up, the shop, the lessons, the Hotel, High Noon and the How to Shoot cards.
 */
function deadEyeOn(){return tune('deOn')>0&&!dmod('nodeadeye')}
// count = charges left (a part-used one counts), fr = how full the charge in use is
function deVals(de){if(de<0.02)return[0,0];const n=Math.ceil(de-0.02),f=de-Math.floor(de);return[n,f<0.02||f>0.98?1:f]}
/** Rounds the dead-eye number when it's within a hair of a whole charge, so tiny leftovers don't show as an almost-empty charge. */
function deSnap(){const d=RUN.deadeye,f=d-Math.floor(d);if(f<0.02)RUN.deadeye=Math.floor(d);else if(f>0.98)RUN.deadeye=Math.ceil(d)}

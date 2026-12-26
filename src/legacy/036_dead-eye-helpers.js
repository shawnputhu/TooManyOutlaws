/* ---------- dead-eye helpers ---------- */
/** The most dead-eye charges you can hold. RUN.deadeye stores charges as one number: 2.5 = two full charges and one half full. */
const DE_MAX=9;
// count = charges left (a part-used one counts), fr = how full the charge in use is
function deVals(de){if(de<0.02)return[0,0];const n=Math.ceil(de-0.02),f=de-Math.floor(de);return[n,f<0.02||f>0.98?1:f]}
/** Rounds the dead-eye number when it's within a hair of a whole charge, so tiny leftovers don't show as an almost-empty charge. */
function deSnap(){const d=RUN.deadeye,f=d-Math.floor(d);if(f<0.02)RUN.deadeye=Math.floor(d);else if(f>0.98)RUN.deadeye=Math.ceil(d)}

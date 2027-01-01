/* ---------- drawing helpers ---------- */
/*
 * DRAWING HELPERS used everywhere. g = the canvas drawing context to draw on.
 * A note on names ending in "__core" (sans__core, heartPath__core...): these are the original functions. The engine
 * bridge (src/engine-bridge.js) makes a pipeline for each, so the plain name (sans, heartPath) runs the original plus
 * any steps later files add (see engine/core/Pipeline.js).
 */
/** Traces a rounded rectangle (x, y, w, h, corner radius r; the radius is limited so it always fits). Fill or stroke it after. */
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
/** A cream panel with fully rounded ends and a brown border (stroke = a different border colour). The HUD's basic box. */
function panel(g,x,y,w,h,stroke){rr(g,x,y,w,h,h/2);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2.5;g.strokeStyle=stroke||'#7a4b22';g.stroke()}
/** Text in the Western font: string s at (x, y), size, colour, alignment (centred unless given), centred vertically on y. */
function txt(g,s,x,y,size,col,align){g.font=`${size}px ${RYE}`;g.fillStyle=col;g.textAlign=align||'center';g.textBaseline='middle';g.fillText(s,x,y)}
/** Text in the plain system font, with an optional weight (500 normal, 800 bold, 900 heavy). */
function sans__core(g,s,x,y,size,col,align,weight){g.font=`${weight||500} ${size}px system-ui,-apple-system,Segoe UI,sans-serif`;g.fillStyle=col;g.textAlign=align||'center';g.textBaseline='middle';g.fillText(s,x,y)}
/** Traces a heart shape centred on (cx, cy), at scale s (four curves meeting at the top dip and bottom point). */
function heartPath__core(g,cx,cy,s){g.beginPath();g.moveTo(cx,cy+22*s);g.bezierCurveTo(cx-26*s,cy+4*s,cx-30*s,cy-16*s,cx-16*s,cy-24*s);g.bezierCurveTo(cx-8*s,cy-28*s,cx,cy-22*s,cx,cy-16*s);g.bezierCurveTo(cx,cy-22*s,cx+8*s,cy-28*s,cx+16*s,cy-24*s);g.bezierCurveTo(cx+30*s,cy-16*s,cx+26*s,cy+4*s,cx,cy+22*s);g.closePath()}
/**
 * An outlaw's shot timer: a white disc with a countdown number, and an arc filling clockwise from the top as time runs
 * out (frac 0–1). Orange normally, red in the last second; grey for a disabled one.
 */
function ring(g,x,y,r,frac,num,grey){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=grey?'#ecebe8':'#ffffff';g.fill();g.lineWidth=4;g.strokeStyle=grey?'#cfcac2':'#e7c9a0';g.stroke();const urgent=!grey&&num<=1;g.beginPath();g.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(frac,0,1));g.strokeStyle=grey?'#7d766c':urgent?'#c23b22':'#e08a2b';g.lineCap='round';g.stroke();g.lineCap='butt';sans(g,String(num),x,y+1,Math.round(r*1.05),grey?'#7d766c':urgent?'#c23b22':'#b5641c','center',700)}
/**
 * RING_HEAT: the highlight on a ring that says "he's getting close" (from High Noon; the Campaign Trail's rings use it too
 * since Jan 1, 2027). Three parts, so each kind of ring can draw its own face in between:
 *   glow      behind the ring: a warm amber light that grows with heat (0-1); red when `tell` (he's about to go)
 *   pulse     how much bigger the ring is this instant: it beats, faster and harder the hotter it is
 *   chevrons  n little arrowheads riding the moving end of the ring's arc (more = faster / closer)
 *   pop       one white ring that jumps outwards (p runs 1 -> 0) when the heat steps up
 */
const RING_HEAT={
 glow(g,x,y,r,heat,tell){if(!(heat>0.04||tell))return;const R=r+6,gr=g.createRadialGradient(x,y,r*0.8,x,y,R);gr.addColorStop(0,tell?'rgba(194,59,34,0.9)':'rgba(242,160,50,'+(0.35+heat*0.55)+')');gr.addColorStop(1,'rgba(242,160,50,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,7);g.fill()},
 pulse:(heat,t,pop)=>1+heat*0.08*Math.max(0,Math.sin(t*(7+heat*16)))+(pop||0)*0.18,
 chevrons(g,x,y,rm,tw,tip,n,col,back){const gap=Math.max(0.32,tw*0.75/rm);for(let i=0;i<n;i++){const a=tip-i*(back?-gap:gap);g.save();g.translate(x+Math.cos(a)*rm,y+Math.sin(a)*rm);g.rotate(a+(back?0:Math.PI));g.fillStyle=col;g.beginPath();g.moveTo(0,-tw*0.55);g.lineTo(tw*0.5,tw*0.2);g.lineTo(-tw*0.5,tw*0.2);g.closePath();g.fill();g.restore()}},
 pop(g,x,y,r,p){if(!(p>0))return;g.strokeStyle='rgba(255,255,255,'+p+')';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r+1+(1-p)*5,0,7);g.stroke()}};
/** A bullet hole: a black dot with a white rim and three little crack lines. */
function bulletHole(g,x,y,r){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle='#1a1a1a';g.fill();g.lineWidth=1.6;g.strokeStyle='#ffffff';g.stroke();g.beginPath();g.moveTo(x-r*1.1,y-r*1.1);g.lineTo(x-r*1.7,y-r*1.7);g.moveTo(x+r*1.1,y-r*1.1);g.lineTo(x+r*1.7,y-r*1.7);g.moveTo(x-r*1.1,y+r*1.1);g.lineTo(x-r*1.7,y+r*1.7);g.lineWidth=1.3;g.stroke()}
/** HITPAD = extra pixels added round every hit box (made bigger on touch screens, where fingers are less exact). */
let HITPAD=0;
/** True if (x, y) is inside rectangle r ({x, y, w, h}), plus HITPAD on every side. */
function inR(x,y,r){const p=HITPAD;return r&&x>=r.x-p&&x<=r.x+r.w+p&&y>=r.y-p&&y<=r.y+r.h+p}


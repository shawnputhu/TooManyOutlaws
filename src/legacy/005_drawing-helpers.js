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
/** A bullet hole: a black dot with a white rim and three little crack lines. */
function bulletHole(g,x,y,r){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle='#1a1a1a';g.fill();g.lineWidth=1.6;g.strokeStyle='#ffffff';g.stroke();g.beginPath();g.moveTo(x-r*1.1,y-r*1.1);g.lineTo(x-r*1.7,y-r*1.7);g.moveTo(x+r*1.1,y-r*1.1);g.lineTo(x+r*1.7,y-r*1.7);g.moveTo(x-r*1.1,y+r*1.1);g.lineTo(x-r*1.7,y+r*1.7);g.lineWidth=1.3;g.stroke()}
/** HITPAD = extra pixels added round every hit box (made bigger on touch screens, where fingers are less exact). */
let HITPAD=0;
/** True if (x, y) is inside rectangle r ({x, y, w, h}), plus HITPAD on every side. */
function inR(x,y,r){const p=HITPAD;return r&&x>=r.x-p&&x<=r.x+r.w+p&&y>=r.y-p&&y<=r.y+r.h+p}


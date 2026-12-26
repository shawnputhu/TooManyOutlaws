/* ---------- Outlaws squeeze their eyes shut for a moment when a shot hits them (Dec 18) ---------- */
/** Draws the squeezed-shut eyes (two eyelid-coloured lines) on an outlaw. */
function drawBlink(g,x0,top,s,tier){g.fillStyle='#c98a5a';g.fillRect(x0+3*s,top+4*s,2*s,s);g.fillRect(x0+7*s,top+4*s,2*s,s)} // the eyelid colour, same as the closed eyes on a knockout
// A hit makes the outlaw squeeze his eyes shut for 0.35 s.
PIPES.damageEnemy.around('072_outlaws-squeeze-their-eyes-shut-for-a-mo#160',7260,function(_d,e,...a){if(e)e.blinkT=0.35;return _d(e,...a)});
// the blink timer counts down in ReactionTimerSystem (game/systems/OutlawEntities.js)


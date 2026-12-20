/* ---------- Outlaws squeeze their eyes shut for a moment when a shot hits them (Dec 18) ---------- */
function drawBlink(g,x0,top,s,tier){g.fillStyle='#c98a5a';g.fillRect(x0+3*s,top+4*s,2*s,s);g.fillRect(x0+7*s,top+4*s,2*s,s)} // the eyelid colour, same as the closed eyes on a knockout
PIPES.damageEnemy.around('072_outlaws-squeeze-their-eyes-shut-for-a-mo#160',7260,function(_d,e,...a){if(e)e.blinkT=0.35;return _d(e,...a)});
PIPES.updEnemy.around('072_outlaws-squeeze-their-eyes-shut-for-a-mo#161',7261,function(_u,e,dt){if(e.blinkT>0)e.blinkT-=dt;return _u(e,dt)});


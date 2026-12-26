/* ---------- Cover parallax (Dec 25) ----------
   Taking cover lowers your eye, so everything in front of you rises on screen: the cover the most, the town less, the sky
   and mountains least. Every cover system uses this, and new levels and modes should too: draw the far layer at
   coverPar(t,'far'), the world at coverPar(t,'mid') and the cover at its full rise. Vertical only.
   The shift starts at 30% into cover (the point where you can no longer shoot) and eases in from there, so whenever you
   can shoot the world is exactly where it is drawn and no hit test needs to change.
   How far a layer moves depends on how far away it is, so each scene picks a depth profile (approved Dec 25):
     outdoor  wide streets, the town across from your cover (campaign stages)       world 20%, sky and mountains 4%
     street   a building right across the street that fills the view (the Hotel)    world 25%, sky 5%
     room     a small room, targets a few steps away (lessons, the Shooting Range,
              the train car interior)                                               world 30%, beyond 6%
   A new level or mode picks the profile that matches its distances. */
const COVER_PAR = { on: true, outdoor: { mid: 0.20, far: 0.04 }, street: { mid: 0.25, far: 0.05 }, room: { mid: 0.30, far: 0.06 } };
function coverPar(t, depth, rise, prof) { if (!COVER_PAR.on || !(t > 0.3)) return 0; const P = COVER_PAR[prof || 'outdoor'] || COVER_PAR.outdoor, k = Math.min(1, (t - 0.3) / 0.7), e = k * k * (3 - 2 * k); return Math.round(e * (rise || 250) * (P[depth] || 0)); }
// the train car: the view through the windows is drawn on its own canvas so it can sit lower and be carried on above
let COVER_TV = null; function coverTvCanvas() { if (!COVER_TV) { COVER_TV = document.createElement('canvas'); COVER_TV.width = W; COVER_TV.height = H; } return COVER_TV; }
function stagePar() { return G && G.st && G.st.type === 'interior' ? 'room' : 'outdoor'; }

// campaign stages: the world is already shifted by the mid amount (src/legacy/024); here the sky and mountains are drawn
// lower by the difference so they rise less, and the ground is carried on below the screen's edge
PIPES.drawStageBg.around('012_cover_parallax#bg', 9100, function (_d, g) {
  if (!G || !G.st || G.chase || G.range) return _d(g); const m = coverPar(G.coverT, 'mid', 250, stagePar()); if (!m) return _d(g);
  const d = m - coverPar(G.coverT, 'far', 250, stagePar()), jolt = G.st.bld && G.st.bld.length && stageBlds().some(b => b.jolt > 0 || b.wob > 0);
  if (G.st.type === 'interior' || jolt || !G.bg) _d(g);
  else { if (!G.hz || G.hz.bg !== G.bg) { try { hzBuild(); } catch (e) { return _d(g); } } g.save(); g.translate(0, d); g.drawImage(G.hz.far, 0, 0); if (hzOn()) hzStrips(g, G.hz.far, 210, 362); g.restore(); g.drawImage(G.hz.near, 0, 0); }
  if (G.bg) g.drawImage(G.bg, 0, H - 3, W, 3, 0, H - 1, W, m + 2);
});
if (window.__TESTMODE) Object.assign(window.__DGX, { COVER_PAR, coverPar });

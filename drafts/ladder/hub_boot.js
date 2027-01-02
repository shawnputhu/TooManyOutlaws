/* HUB BOOT: only in the Hub's copy. The address says what to open:  ladder.html?nointro&duel=4   &wall=12 (the wall, with that many duels won)
   &diff=pilgrim. It keeps its own save, so nothing you do here touches your real game. */
{ const q = new URLSearchParams(location.search), duel = +q.get('duel'), wall = q.get('wall'); persist = function () {};   // nothing is saved from the Hub's copy
  SAVE.ladder = null; SAVE.dzSeen = true; SAVE.noonDiff = q.get('diff') || 'pilgrim'; SAVE.bank = 1200; const D = DUEL_LADDER, n = wall != null ? +wall : duel - 1;
  for (let i = 0; i < n; i++) { const id = LADDER[i].id; D.save.medals[id] = [true, i % 3 !== 1, i % 2 === 0]; D.save.best[id] = 1.9 + (i * 7 % 5) / 2; if (i % 4 === 3) D.save.gold[id] = true; }
  setTimeout(() => { if (duel) D.play(duel - 1); else openLadder(); }, 60); }

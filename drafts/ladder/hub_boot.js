/* HUB BOOT: only in the Hub's copy. The address says what to open:  noon.html?nointro&duel=4   &wall=12 (the wall, with that many duels won)
   &open=noonhome | endless | maker | replays   &daily=1   &code=DG-....   &diff=pilgrim. It never touches your real save. */
{ const q = new URLSearchParams(location.search), duel = +q.get('duel'), wall = q.get('wall'); persist = function () {};   // nothing is saved from the Hub's copy
  let kept = []; noonStore.get = () => kept.map(r => Object.assign({}, r)); noonStore.set = v => { let spare = 30 - v.filter(r => r.keep).length; kept = v.filter(r => r.keep || spare-- > 0); };   // its replays last until you close it
  SAVE.ladder = null; SAVE.endless = null; SAVE.dzSeen = true; SAVE.noonDiff = q.get('diff') || 'pilgrim'; SAVE.bank = 1200; const D = DUEL_LADDER, n = wall != null ? +wall : duel ? duel - 1 : 0;
  for (let i = 0; i < n; i++) { const id = LADDER[i].id; D.save.medals[id] = [true, i % 3 !== 1, i % 2 === 0]; D.save.best[id] = 1.9 + (i * 7 % 5) / 2; if (i % 4 === 3) D.save.gold[id] = true; }
  setTimeout(() => { if (duel) D.play(duel - 1); else if (wall != null) openLadder(); else if (q.get('daily')) startEndless(dailySeed(dailyNumber()), dailyNumber()); else if (q.get('code')) MAKER.open(q.get('code')); else openNoonScreen(q.get('open') || 'noonhome'); }, 60); }

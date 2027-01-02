/* ==========================================================================================================
   THE DUEL LADDER: the ten duels (DRAFT for the Review Hub, Jan 2, 2027; not in the game until Shawn approves it)
   Approved Dec 29: one new idea per duel, then 6-man and 12-man finales, all on Main Street.

   LADDER — one entry per rung:
     id, title     its name on the poster            idea    the one new thing it teaches, in a few words
     line          the quarrel behind it, one line   bounty  what the first win pays into your bank
     start         how nervous everyone already is when it opens (0 to 1). Later rungs start higher, so an early DRAW
                   no longer buys you lots of time
     tension       how long the standoff can last, in seconds (bigger crowds need longer to read)
     men           each man: n = name, spot = where he stands (0-4 back row, 5-9 middle, 10-14 front, 15-17 the
                   three "level one" spots), e = his eyes, sp = his speed colour, g = his grudge (Angry only: the
                   number of the man he hates in this list, or 99 for you)
   Everything a duel does comes from High Noon's own engine (170); this is only who stands where.
   ========================================================================================================== */
const LADDER = [
  { id: 'two', title: 'Two’s Company', idea: 'Worried men shoot who they look at', line: 'Two card cheats, one stolen pot.', bounty: 300, start: 0.1, tension: 8,
    men: [{ n: 'Hank', spot: 16, e: 'sad', sp: 'green' }, { n: 'Slim', spot: 17, e: 'sad', sp: 'yellow' }] },
  { id: 'wide', title: 'Wide Awake', idea: 'New: Wide eyes', line: 'He hasn’t blinked since the bank job.', bounty: 400, start: 0.1, tension: 8,
    men: [{ n: 'Hank', spot: 15, e: 'sad', sp: 'yellow' }, { n: 'Owl-Eye Pete', spot: 16, e: 'wide', sp: 'green' }, { n: 'Dusty', spot: 17, e: 'sad', sp: 'green' }] },
  { id: 'shifty', title: 'Shifty', idea: 'New: Squint eyes', line: 'Somebody here sold out the others.', bounty: 500, start: 0.1, tension: 8,
    men: [{ n: 'Shifty Lou', spot: 17, e: 'squint', sp: 'green' }, { n: 'Dusty', spot: 15, e: 'wide', sp: 'green' }, { n: 'Hank', spot: 16, e: 'sad', sp: 'yellow' }] },
  { id: 'blood', title: 'Bad Blood', idea: 'New: Angry eyes and grudges', line: 'Clem shot Rufus’s horse. Rufus remembers.', bounty: 600, start: 0.1, tension: 8,
    men: [{ n: 'Rufus', spot: 15, e: 'angry', sp: 'green', g: 1 }, { n: 'Clem', spot: 17, e: 'sad', sp: 'yellow' }, { n: 'Shifty Lou', spot: 16, e: 'squint', sp: 'green' }] },
  { id: 'speed', title: 'Slow Hand, Fast Hand', idea: 'Every speed at once', line: 'Four brothers. Ma named them by temper.', bounty: 700, start: 0.2, tension: 9,
    men: [{ n: 'Molasses', spot: 5, e: 'sad', sp: 'green' }, { n: 'Early', spot: 11, e: 'wide', sp: 'blue' }, { n: 'Hasty', spot: 13, e: 'sad', sp: 'yellow' }, { n: 'Lickety', spot: 9, e: 'wide', sp: 'red' }] },
  { id: 'three', title: 'Three-way at Noon', idea: 'All of it, all fast', line: 'One grave full of gold. Three men who know the name.', bounty: 900, start: 0.35, tension: 8,
    men: [{ n: 'Lefty', spot: 15, e: 'squint', sp: 'yellow' }, { n: 'Doc', spot: 16, e: 'angry', sp: 'yellow', g: 2 }, { n: 'Big Abe', spot: 17, e: 'wide', sp: 'red' }] },
  { id: 'line', title: 'In the Way', idea: 'Men who block bullets', line: 'Never stand behind a friend.', bounty: 1100, start: 0.1, tension: 9,
    men: [{ n: 'Cousin Ray', spot: 1, e: 'angry', sp: 'orange', g: 99 }, { n: 'Tiny', spot: 11, e: 'sad', sp: 'green' }, { n: 'Gus', spot: 3, e: 'angry', sp: 'blue', g: 4 }, { n: 'Moe', spot: 13, e: 'wide', sp: 'green' }, { n: 'Otis', spot: 9, e: 'sad', sp: 'blue' }] },
  { id: 'gang', title: 'The Split Gang', idea: 'Two gangs, one street', line: 'Six bags of money. Nobody counted to three.', bounty: 1400, start: 0.1, tension: 9,
    men: [{ n: 'Red Cal', spot: 10, e: 'angry', sp: 'green', g: 3 }, { n: 'Nails', spot: 5, e: 'angry', sp: 'green', g: 4 }, { n: 'Jasper', spot: 1, e: 'wide', sp: 'green' }, { n: 'Mose', spot: 14, e: 'angry', sp: 'green', g: 0 }, { n: 'Wick', spot: 9, e: 'angry', sp: 'red', g: 1 }, { n: 'Two-Bit', spot: 3, e: 'sad', sp: 'blue' }] },
  { id: 'six', title: 'Six Guns', idea: 'A purple man in the crowd', line: 'Each of them swears he’s the fastest. One is right.', bounty: 1800, start: 0.15, tension: 10,
    men: [{ n: 'Ezra', spot: 0, e: 'squint', sp: 'yellow' }, { n: 'Quill', spot: 2, e: 'wide', sp: 'purple' }, { n: 'Boone', spot: 4, e: 'angry', sp: 'orange', g: 1 }, { n: 'Ike', spot: 10, e: 'sad', sp: 'blue' }, { n: 'Dell', spot: 12, e: 'angry', sp: 'yellow', g: 99 }, { n: 'Virgil', spot: 14, e: 'sad', sp: 'yellow' }] },
  { id: 'noon', title: 'High Noon', idea: 'Twelve men, six grudges', line: 'Everyone you ever brought in, out on the same day.', bounty: 3000, start: 0.05, tension: 12,
    men: [{ n: 'Hank', spot: 0, e: 'angry', sp: 'green', g: 4 }, { n: 'Dusty', spot: 1, e: 'angry', sp: 'green', g: 3 }, { n: 'Rufus', spot: 2, e: 'angry', sp: 'green', g: 6 }, { n: 'Lefty', spot: 3, e: 'angry', sp: 'green', g: 1 }, { n: 'Quill', spot: 4, e: 'angry', sp: 'purple', g: 0 }, { n: 'Clem', spot: 5, e: 'angry', sp: 'green', g: 7 }, { n: 'Ezra', spot: 7, e: 'angry', sp: 'green', g: 2 }, { n: 'Boone', spot: 9, e: 'angry', sp: 'blue', g: 5 }, { n: 'Slim', spot: 10, e: 'angry', sp: 'green', g: 11 }, { n: 'Shifty Lou', spot: 11, e: 'squint', sp: 'green' }, { n: 'Mose', spot: 13, e: 'sad', sp: 'green' }, { n: 'Big Abe', spot: 14, e: 'angry', sp: 'green', g: 8 }] },
];

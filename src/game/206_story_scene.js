/* ---------- Story scenes: one player for every cutscene (Jan 2, 2027) ----------
   Reusable: a scene is just a list of SHOTS, and this plays them. To make a new one, write the shots (see
   210_dozen_scene.js) and call playStory(new StoryScene({...}), whatHappensAfter).

   In simple terms:
   - Everything is drawn on a small 320 × 180 canvas as pixel art, then blown up 3× with smoothing off. Speech bubbles are
     drawn afterwards at full size in the game's Western style.
   - One clock runs through all the shots. Each shot: { id, len (seconds), lines, draw(L, t), sounds(cue), bubSide }.
   - lines = [start, who, text, (length)]. Lines by anyone in `waits` (Smitty and you) stop the clock at their end until
     you tap; everyone else's run on the timer. A tap that comes early is remembered and used the moment it can be.
   - draw leaves notes in DZ for this frame: where the speaker's mouth is, what bubbles must not cover, and so on.
   - sounds(cue): cue(at, fn) runs fn once, when the shot's clock passes `at`. */

/** DZ: this frame's notes from the shot being drawn. mx, my = the speaker's mouth · keep = boxes bubbles stay clear of ·
 *  talk / shape = who's talking and his mouth shape · mouth = Smitty's mouth frame · notes = music notes float from here ·
 *  songT = seconds into the song · wind = how hard it blows · bubSide = the side this shot likes its bubbles · bub = the bubble. */
const DZ = {};
const STORY_CPS = 34;                                        // letters typed a second
const STORY_SKIP = { x: 836, y: 12, w: 112, h: 34 };        // the Skip button (nothing else is drawn there)

/** dzBubTail: where the pointer goes: on the side of the bubble facing the speaker at (tx, ty). Returns [base, base, tip] or null. */
function dzBubTail(x,y,w,h,tx,ty){const half=12,maxLen=52,minLen=18;if(tx==null)return null;let a,b,p;   // rev. 7: a shorter pointer (at most 52 px)
 if(ty>=y+h){const bx=Math.max(x+20+half,Math.min(x+w-20-half,tx));a=[bx-half,y+h];b=[bx+half,y+h];p=[bx+Math.max(-30,Math.min(30,(tx-bx)*0.5)),Math.min(Math.max(ty,y+h+minLen),y+h+maxLen)]}
 else if(ty<=y){const bx=Math.max(x+20+half,Math.min(x+w-20-half,tx));a=[bx-half,y];b=[bx+half,y];p=[bx+Math.max(-30,Math.min(30,(tx-bx)*0.5)),Math.max(Math.min(ty,y-minLen),y-maxLen)]}
 else if(tx<x){const by=Math.max(y+14+half*0.8,Math.min(y+h-14-half*0.8,ty));a=[x,by-half*0.8];b=[x,by+half*0.8];p=[Math.max(Math.min(tx,x-minLen),x-maxLen),by]}
 else{const by=Math.max(y+14+half*0.8,Math.min(y+h-14-half*0.8,ty));a=[x+w,by-half*0.8];b=[x+w,by+half*0.8];p=[Math.min(Math.max(tx,x+w+minLen),x+w+maxLen),by]}
 const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(Math.hypot(p[0]-mx,p[1]-my)<minLen){const ux=a[0]===b[0]?(a[0]===x?-1:1):0,uy=a[1]===b[1]?(a[1]===y?-1:1):0;p=[mx+ux*minLen,my+uy*minLen]}
 return[a,b,p]}
/**
 * dzSay: a speech bubble over the scene (full-size pixels). (tx, ty) = the speaker's mouth on the full-size screen;
 * the bubble sits above them (or below if there's no room) and stays on screen. typed = letters out so far;
 * next = show the bobbing continue arrow (Smitty's and your lines, once you're allowed to go on).
 */
function dzSay(g,text,typed,tx,ty,next,below,key){const size=17;g.font=size+'px Rye, Georgia, serif';
 // the room beside the speaker: wrap the text to fit the wider side (but never narrower than 240 px)
 const spaceR=944-(tx+96)-48,spaceL=tx-96-16-48,right=below||spaceR>=spaceL,maxW=below?520:Math.max(240,Math.min(520,right?spaceR:spaceL));
 const lines=[];let cur='';for(const w of text.split(' ')){const n=cur?cur+' '+w:w;if(g.measureText(n).width>maxW&&cur){lines.push(cur);cur=w}else cur=n}if(cur)lines.push(cur);
 const W=Math.max(...lines.map(l=>g.measureText(l).width))+48+(next?16:0),H=lines.length*(size+7)+24;
 // beside the speaker (rev. 3): to his right if it fits, else to his left, a little above his mouth, so the bubble and
 // its pointer never cover his face. Your own lines (below = true) sit at the bottom, pointing down at you.
 let bx,by;if(below){bx=480-W/2;by=540-H-40}else{
  /* THE SPEECH-BUBBLE RULE (rev. 7, Jan 1; the same rule for every scene):
     1. Anchor: the speaker's mouth, held inside the screen. If he walks off, the anchor stops at that edge, so the
        bubble parks there with its pointer aimed where he went.
     2. Four spots at a short, fixed gap from the anchor (right, left, above, below), so the pointer stays short.
     3. Each spot is scored by: how much of anyone's face or the marked action it covers (DZ.keep), the Skip button
        and the song words; how far it would sit from the anchor (a spot that would need a long pointer is
        heavily penalised); the shot's preferred side (DZ.bubSide, set per shot); and a bonus for the side it's
        already on, so it doesn't flip back and forth.
     4. The bubble glides towards the best spot each frame (it follows a walking speaker smoothly, no jumps); a new
        line starts exactly on its spot. */
  const G=34,clampX=x=>Math.max(16,Math.min(944-W,x)),clampY=y=>Math.max(56,Math.min(540-H-12,y));
  const ax=Math.max(30,Math.min(930,tx)),ay=Math.max(40,Math.min(500,ty));
  const keep=(DZ.keep||[]).map(([x,y,w,h])=>[x*3-8,y*3-8,w*3+16,h*3+16]).concat([[836,12,112,34]],DZ.songT!=null?[[170,52,620,44]]:[]);
  const cover=(x,y)=>keep.reduce((a,[kx,ky,kw,kh])=>a+Math.max(0,Math.min(x+W,kx+kw)-Math.max(x,kx))*Math.max(0,Math.min(y+H,ky+kh)-Math.max(y,ky)),0);
  const gapTo=(x,y)=>Math.hypot(Math.max(x-ax,0,ax-(x+W)),Math.max(y-ay,0,ay-(y+H)));   // distance from the bubble's edge to the anchor
  const S2=78;   // side spots start just past the speaker's head (about 26 small pixels from his mouth), so they never sit on his own face
  const spots={right:[clampX(ax+S2),clampY(ay-H*0.85)],left:[clampX(ax-S2-W),clampY(ay-H*0.85)],above:[clampX(ax-W/2),clampY(ay-H-G-40)],below:[clampX(ax-W/2),clampY(ay+G+24)]};
  const B0=DZ.bub&&DZ.bub.key===key?DZ.bub:null;let best=null;
  for(const side of ['right','left','above','below']){const [x,y]=spots[side];
   const sc=cover(x,y)+Math.max(0,gapTo(x,y)-96)*400-(DZ.bubSide===side?3000:0)-(B0&&B0.side===side?4000:0)+(side==='below'?9000:0);   // below (over the counter, the street) only when the others are blocked
   if(!best||sc<best.sc)best={sc,side,x,y}}
  const now=performance.now();
  if(!B0){DZ.bub={key,side:best.side,x:best.x,y:best.y,t:now}}
  else{const k=1-Math.exp(-Math.min(0.1,(now-B0.t)/1000)*9);B0.side=best.side;B0.x+=(best.x-B0.x)*k;B0.y+=(best.y-B0.y)*k;B0.t=now}
  bx=Math.round(DZ.bub.x);by=Math.round(DZ.bub.y);tx=ax;ty=ay}   // the pointer aims at the anchor (the edge, if he's gone)
 const T=dzBubTail(bx,by,W,H,tx,ty);speechShape(g,bx,by,W,H,14,T&&T[0],T&&T[1],T&&T[2],'#fff8ec','#7a4b22',3);
 g.fillStyle='#3a2414';g.textAlign='center';g.textBaseline='middle';let left=Math.floor(typed),yy=by+H/2-(lines.length-1)*(size+7)/2+1;
 for(const ln of lines){g.fillText(ln.slice(0,Math.max(0,left)),bx+W/2-(next?8:0),yy);left-=ln.length+1;yy+=size+7}
 if(next){const bob=Math.round(Math.abs(Math.sin(performance.now()/200))*4),ax=bx+W-24,ay=by+H-18+bob;g.fillStyle='#e08a2b';[[0,0,9],[1,1,7],[2,2,5],[3,3,3],[4,4,1]].forEach(([dy,dx,ww])=>g.fillRect(ax+dx*2-9,ay+dy*2-4,ww*2,2));g.fillStyle='#7a4b22';g.fillRect(ax-9,ay-6,18,2)}}
/** dzMouth: Smitty's mouth for the letter just typed: o/u round, a/e/i open, s/t/z/c teeth, anything else shut. */
function dzMouth(text,typed){if(typed>=text.length)return'n';const ch=(text[Math.floor(typed)]||' ').toLowerCase();return 'ou'.includes(ch)?'m_round':'aei'.includes(ch)?'m_open':'stzc'.includes(ch)?'m_teeth':'m_closed'}

class StoryScene {
  /** def: shots, waits = who waits for a tap, blip(who) = the talking sound, over(g, scene) = anything drawn on top; startAt = a shot's id to begin from. */
  constructor(def, startAt) {
    this.def = def; this.shots = def.shots; this.starts = []; let at = 0; this.shots.forEach(s => { this.starts.push(at); at += s.len; }); this.total = at;
    this.small = document.createElement('canvas'); this.small.width = 320; this.small.height = 180; this.L = this.small.getContext('2d'); this.L.imageSmoothingEnabled = false;
    this.seek(Math.max(0, this.starts[this.shots.findIndex(s => s.id === startAt)] || 0));
    this.real = 0; this.over = false;                        // real = seconds since it began, counting the waits
  }
  /** Jump to a time (the tests and the review buttons use this). */
  seek(t) { this.clock = t; this.prev = t - 0.001; this.hold = null; this.early = null; this.passed = new Set(); this.line = null; this.place(); }
  /** Work out which shot the clock is in, and how far through it. */
  place() { let i = 0; while (i < this.shots.length - 1 && this.clock >= this.starts[i + 1]) i++; this.i = i; this.shot = this.shots[i]; this.t = this.clock - this.starts[i]; }
  /** Move time on, unless a line is waiting for you. */
  update(dt) {
    if (this.over) return; this.real += dt; if (!this.hold) this.clock += Math.min(0.1, dt); this.place();
    const S = this.shot; let j = -1; S.lines.forEach((ln, k) => { if (this.t >= ln[0]) j = k; }); this.line = null;
    if (j >= 0) {
      // where this line ends: its own length if it has one, else when the next one starts, else the end of the shot
      const ln = S.lines[j], end = ln[3] ? ln[0] + ln[3] : j === S.lines.length - 1 ? S.len - 0.2 : S.lines[j + 1][0] - 0.15, key = this.i + ':' + j, waits = this.def.waits.includes(ln[1]);
      if (waits && this.t >= end && !this.passed.has(key)) {
        if (this.early === key) this.passed.add(key);        // you already tapped during this line: go straight on
        else { this.hold = { key }; this.clock = this.starts[this.i] + end; this.t = end; }
      }
      if (this.t < end || (waits && !this.passed.has(key))) this.line = { who: ln[1], text: ln[2], t: this.t - ln[0], key, waits };
    }
    if (this.clock >= this.total) this.finish();
  }
  /** A tap, Space or Enter: go on if a line is waiting; otherwise remember it for the end of the line that's up. */
  press() { const n = this.line; if (this.hold) { this.passed.add(this.hold.key); this.hold = null; SFX.click(); } else if (n && n.waits && n.t > 0.5) { this.early = n.key; SFX.click(); } }
  /** The end (or Skip). */
  finish() { if (this.over) return; this.over = true; if (this.def.stop) this.def.stop(); }
  draw(g) {
    const S = this.shot, t = this.t, n = this.line, L = this.L;
    Object.assign(DZ, { mx: null, my: null, notes: null, songT: null, mouth: 'n', keep: [], talk: null, shape: null, wind: 0, bubSide: S.bubSide || null });
    if (n) { const k = Math.floor(n.t * STORY_CPS); if (n.who === 'smitty') DZ.mouth = dzMouth(n.text, n.t * STORY_CPS); if (n.who !== 'you') { DZ.talk = n.who; DZ.shape = k < n.text.length ? MOUTH_OF[n.text[k].toLowerCase()] || 'rest' : null; } }
    L.clearRect(0, 0, 320, 180); S.draw(L, t); g.imageSmoothingEnabled = false; g.drawImage(this.small, 0, 0, 960, 540);
    // sounds: everything whose moment fell between the last frame and this one
    const from = this.starts[this.i], cue = (at, fn) => { if (this.prev < from + at && this.clock >= from + at) fn(); };
    if (this.def.wind) this.def.wind(DZ.wind);
    S.lines.forEach(ln => { for (let k = 0; k < ln[2].length; k += 3) cue(ln[0] + k / STORY_CPS, () => this.def.blip(ln[1])); });
    if (S.sounds) S.sounds(cue); this.prev = this.clock;
    if (n) { const you = n.who === 'you', ready = !!this.hold || this.early === n.key; dzSay(g, n.text, n.t * STORY_CPS, you ? 480 : (DZ.mx ?? 160) * 3, you ? 560 : (DZ.my ?? 60) * 3, ready, you, n.key); }
    if (this.def.over) this.def.over(g, this);
  }
}

/** STORY = the scene on screen (anything with update, press, draw, finish and .over), and what to do when it ends. */
let STORY = null;
/** Plays a scene, then runs `then`. The music stops for it, and comes back if the screen it returns to doesn't start its own. */
function playStory(scene, then) { const song = MUS.cur; sceneLoad(); try { musicStop(0.6); } catch (e) {} STORY = { scene, then, song }; PAUSED = false; MODE = 'story'; }
/** The scene is over: put the music back and carry on. */
function storyEnd() { const S = STORY; if (!S) return; STORY = null; MODE = 'menu'; S.then(); if (S.song && !MUS.cur && !STORY) try { musicPlay(S.song); } catch (e) {} }
PIPES.update.around('206_story#update', 7810, function (next, rdt) { if (MODE !== 'story') return next(rdt); if (STORY) { STORY.scene.update(Math.min(0.1, rdt || 0)); if (STORY.scene.over) storyEnd(); } });
PIPES.onKey.around('206_story#keys', 7811, function (next, code) { if (MODE !== 'story' || !STORY) return next(code); if (code === 'Space' || code === 'Enter') STORY.scene.press(); else if (code === 'Escape') { STORY.scene.finish(); storyEnd(); } else if (code === 'KeyM') muted = !muted; });
SCREEN_DRAW.story = g => {
  if (!STORY) { MODE = 'menu'; return; } const S = STORY.scene, B = STORY_SKIP; g.save(); S.draw(g); g.restore();
  BTNS.push({ x: 0, y: 0, w: 960, h: 540, quiet: true, cb: () => S.press() });                     // a tap anywhere goes on…
  rr(g, B.x, B.y, B.w, B.h, 10); g.fillStyle = 'rgba(28,20,14,0.75)'; g.fill(); sans(g, 'Skip ▸▸', B.x + B.w / 2, B.y + B.h / 2 + 1, 14, '#fff1c4', 'center', 700);
  BTNS.push({ x: B.x - 6, y: B.y - 6, w: B.w + 12, h: B.h + 12, quiet: true, cb: () => { SFX.click(); S.finish(); storyEnd(); } });   // …and Skip, on top of it
};
if (window.__TESTMODE) Object.assign(window.__DGX, { storyGet: () => STORY, playStory, sceneImg, scenePic, picReady, SCENE_ATLAS });

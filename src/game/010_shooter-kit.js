/* ---------- Shooter kit hookup (engine rebuild, stage 3a) ----------
   - The player is an entity: Health, Invulnerable, Cover, DeadEye, Wallet, Combo and Loadout components are the
     source of truth; the stage state's fields (G.hp, G.coverT, G.score ...) read and write them.
   - The HUD is a layout of widgets. The generic ones (health, Dead-eye, timer, money, hint) come from the shooter
     kit and draw from a view; the game's own widgets (combo badge, outlaws left, boss bars, weapons, chase meters,
     controls) are below.
   - Weapon names and numbers come from shooter/data/weapons.js. */

/** The UI kit service the shooter kit's widgets draw with. */
const UI_KIT = ENGINE.world.provide('ui', { panel: (...a) => panel(...a), rr: (...a) => rr(...a), txt: (...a) => txt(...a), sans: (...a) => sans(...a),
  outlined: (...a) => outlined(...a), heartPath: (...a) => heartPath(...a), money: (...a) => money(...a), relBar: (...a) => relBar(...a) });

ENGINE.player = new PlayerBinding(ENGINE.world);
ENGINE.world.addSystem(new InvulnerabilitySystem());
/** What power-ups need from this game. */
const PU_CTX = { healthCap: 12, healthGain: 2, get deadEyeMax() { return DE_MAX; },
  goldRounds: () => [G.L, G.R].forEach(g => { g.mag = ['gold', 'gold', 'gold', 'gold', 'gold', 'gold']; g.reloading = false; g.rt = 0; g.jam = false; g.clearing = false; }),
  addTime: () => { G.time += tune('clockT'); }, comboUp: () => comboUp() };
// bind the stage state to the player entity before anything runs each frame
PIPES.update.around('shooter_bind_player', 1, function (next, rdt) { if (G) ENGINE.player.sync(G, RUN); return next(rdt); });

// ---- the game's HUD widgets (drawing exactly as before) ----
class WarnFlashWidget extends HudWidget {
  constructor() { super('warnFlash'); }
  draw(g, v, ui) {
{const n=performance.now();drawWarnFlash(g,Math.min(0.1,(n-(G.wfT||n))/1000));G.wfT=n}
  }
}
class ComboWidget extends HudWidget {
  constructor() { super('combo'); }
  visible(v) { return !G.range; }
  draw(g, v, ui) {
drawComboBadge(g,813,82);
  }
}
class OutlawsLeftWidget extends HudWidget {
  constructor() { super('outlawsLeft'); }
  draw(g, v, ui) {
if(G.phase==='clear'||G.phase==='wait'){const left=Math.max(0,G.total-G.kills);outlined(g,left?`Outlaws left: ${left}`:'Boss incoming!',886,cm()>1||(G.combo||0)>0||(G.comboBreak||0)>0?116:78,15,'#fff8ec','right')}
  }
}
class BossBarWidget extends HudWidget {
  constructor() { super('boss'); }
  draw(g, v, ui) {
const boss=G.boss&&(G.phase==='boss'||G.phase==='done')?G.boss:null;
 if(boss&&boss.i===6){panel(g,240,10,340,50,'#9a1f18');txt(g,boss.name,410,26,15,'#4a2c14');rr(g,258,40,304,11,5.5);g.fillStyle='#ecd5c8';g.fill();const f=boss.hp/boss.max;if(f>0){rr(g,258,40,Math.max(11,304*f),11,5.5);g.fillStyle='#c0392b';g.fill()}}
 else if(boss){rr(g,12,128,72,300,20);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2.5;g.strokeStyle='#9a1f18';g.stroke();const ws=boss.name.split(' ');ws.forEach((w,k)=>txt(g,w,48,146+k*15,w.length>8?11:13,'#4a2c14'));const by0=150+ws.length*15,bh=414-by0;rr(g,38,by0,20,bh,10);g.fillStyle='#ecd5c8';g.fill();const f=boss.hp/boss.max;if(f>0){rr(g,38,by0+bh*(1-f),20,Math.max(20,bh*f),10);g.fillStyle='#c0392b';g.fill()}}
 if(false){panel(g,300,66,360,48,'#9a1f18');txt(g,boss.name,480,81,16,'#4a2c14');rr(g,320,94,320,11,5.5);g.fillStyle='#ecd5c8';g.fill();const f=boss.hp/boss.max;if(f>0){rr(g,320,94,Math.max(11,320*f),11,5.5);g.fillStyle='#c0392b';g.fill()}}
  }
}
class WeaponPanelWidget extends HudWidget {
  constructor() { super('weapons'); }
  draw(g, v, ui) {
if(typeof wHUD==='function'&&wHUD(g)){}else if(TOUCH&&!isPortrait())drawTouchGuns(g);else{panel(g,10,434,252,96);panel(g,698,434,252,96);
 drawCyl(g,58,482,G.L,'A',!!keys.KeyA,-1);drawCyl(g,902,482,G.R,'D',!!keys.KeyD,1)}
  }
}
class SituationWidget extends HudWidget {
  constructor(o = {}) { super('situation', { y: 410, ...o }); }
  draw(g, v, ui) {
if(G.chase&&chaseDust()){const X=890,Y=128,PW=60,PH=300,m=G.dustT>0?0:G.dustM;panel(g,X,Y,PW,PH);sans(g,'Kickup',X+PW/2,Y+16,10,'#4a2c14','center',800);sans(g,'Dust',X+PW/2,Y+29,10,'#4a2c14','center',800);sans(g,'Cooldown',X+PW/2,Y+42,9,'#7a5a3a','center',700);
  const bx=X+18,bt=Y+54,bh=PH-96;rr(g,bx,bt,24,bh,10);g.fillStyle='#efdcb8';g.fill();if(G.dustT>0){const f=G.dustT/Math.max(0.01,G.dustDur);rr(g,bx,bt+bh-bh*f,24,Math.max(10,bh*f),10);g.fillStyle='#b8c4d6';g.fill()}else if(m>0.02){rr(g,bx,bt+bh-bh*m,24,Math.max(10,bh*m),10);g.fillStyle=m>=1?'#c49a5e':'#d9b77e';g.fill()}
  for(let k=0;k<3;k++){g.fillStyle=m>=1?'#c49a5e':'#9a8a78';g.beginPath();g.arc(X+18+k*12,Y+PH-24-(k%2)*4,7,0,7);g.fill()}sans(g,G.dustT>0?'Hidden':m>=1?'Ready':Math.round(m*100)+'%',X+PW/2,Y+PH-8,10,'#4a2c14','center',800)}
 else if(G.chase){const c=G.chase,gap=Math.min(1,c.gap),rate=c.rate||0,X=896,Y=140,PW=54,PH=286,bt=Y+50,bb=Y+PH-42,col=gap<0.5?'#5a9a40':gap<0.75?'#e08a2b':'#d6332a';
  panel(g,X,Y,PW,PH);g.imageSmoothingEnabled=false;g.drawImage(SP.p.engine,X+5,Y+10,44,24);sans(g,'Train',X+PW/2,Y+42,10,'#4a2c14','center',800);
  rr(g,X+PW/2-7,bt,14,bb-bt,7);g.fillStyle='#efdcb8';g.fill();const hy=bt+(bb-bt)*gap;rr(g,X+PW/2-7,hy,14,Math.max(14,bb-hy),7);g.fillStyle=col;g.fill();
  g.drawImage(SP.p.horseSide,X+PW/2-15,hy-12,30,19);sans(g,`${Math.round(gap*400)} ft`,X+PW/2,Y+PH-24,12,'#4a2c14','center',800);
  const st=rate<-0.01?['▲','#5a9a40']:rate>0.01?['▼','#d6332a']:['■','#7a5a3a'];sans(g,st[0],X+PW/2,Y+PH-10,11,st[1],'center',800);
  if(rate>0.01&&G.phase!=='done')outlined(g,T('Hold W!'),X-8,hy+4,16,'#d6332a','right');
  const ttl=rate>0.001?(1-gap)/rate:99;if(G.phase!=='done'&&(ttl<3||gap>0.88)&&(G.t*4%2<1))outlined(g,T('W to catch up!'),480,250,54,'#d6332a');
  if(G.dodge>0)outlined(g,'Dodge!',480,430,17,'#f2c94c')}
 else if(G.coverT>0.6&&G.phase!=='done')outlined(g,T('In cover · press W to pop out'),480,this.y,17,'#fff8ec');
  }
}
class StatusAndControlsWidget extends HudWidget {
  constructor() { super('status'); }
  draw(g, v, ui) {
if(muted)sans(g,'Muted (M)',942,96,12,'#fff8ec','right');if(DBG.unlocked&&(DBG.inv||DBG.ammo||DBG.de))outlined(g,'DEBUG',942,110,13,'#9fd0e8','right');if(TOUCH)drawTouchHUD(g);else drawPauseBtn(g)
  }
}

/** The play HUD, top to bottom in draw order. */
const GAME_HUD = new HudLayout();
for (const w of [new WarnFlashWidget(), new HealthBar(), new DeadEyeBar(), new StageTimer(), new ComboWidget(), new MoneyPanel(), new OutlawsLeftWidget(),
  new BossBarWidget(), new WeaponPanelWidget(), new SituationWidget(), new HintBanner(), new StatusAndControlsWidget()]) GAME_HUD.add(w);

/** What the generic widgets read. */
const HUD_VIEW = { hp: 0, slow: false, touch: false, deadEyeBars: [0, 0], time: 0, t: 0, phase: '', score: 0, hint: '', hintT: 0 };
function hudView() { const v = HUD_VIEW; v.hp = G.hp; v.slow = !!G.slow; v.touch = TOUCH; v.deadEyeBars = deVals(RUN.deadeye); v.time = G.time; v.t = G.t; v.phase = G.phase; v.score = G.score; v.hint = G.hint; v.hintT = G.hintT; return v; }

if (window.__TESTMODE) Object.assign(window.__DGX, { GAME_HUD, PLAYER: () => ENGINE.player, Health, Invulnerable, Cover, WEAPON_DEFS, PIPES, eTop });

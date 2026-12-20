import { Weapon } from './Weapon.js';
import { WEAPON_DEFS } from '../data/weapons.js';
/**
 * Two six-shooters, fired together or one at a time. Each gun is a state object { mag: ['silver'|'gold'...], reloading,
 * rt, clearing, jam, flash, empty }. Ammo, jams, reload timing and the cylinder display live here; what a shot does
 * (hitting, combo, stats) stays with the mode. Moved unchanged from the game (engine rebuild, stage 4).
 * @typedef {import('./Weapon.js').ShooterContext & SixShooterContext} SixContext
 * @typedef {object} SixShooterContext
 * @property {(gun:object, gold:boolean) => void} onRound  a round left this gun (tracer)
 * @property {(key:string) => void} stat   @property {(gun:object) => boolean} unjam   @property {() => void} reloadOpen
 * @property {(name:string) => boolean} modifier   @property {() => number} reloadPowerUps
 * @property {() => void} roundIn   @property {() => void} reloadDone   @property {() => void} reloadCleared
 * @property {(gun:object) => boolean} isLeft   @property {boolean} touch   @property {(v:number, a:number, b:number) => number} clamp
 */
export class SixShootersWeapon extends Weapon {
  constructor() { super(WEAPON_DEFS.six); }
  /**
   * Pulls one round from each listed gun. Jammed or empty guns give their feedback and are skipped.
   * @param {SixContext} ctx @param {object[]} guns @returns {{dmg:number, n:number}} total damage and rounds fired
   */
  pull(ctx, guns) { let dmg = 0, n = 0;
    for(const gun of guns){if(gun.jam){ctx.empty();ctx.stat('jammedShots');gun.empty=0.6;ctx.hint('That gun is jammed! Click its cylinder to clear it');continue}if(!gun.mag.length){ctx.empty();ctx.stat('emptyShots');gun.empty=0.6;ctx.flashReload();continue}const b=gun.mag.pop();dmg+=b==='gold'?3:1;n++;gun.flash=0.09;ctx.onRound(gun,b==='gold')}
    return { dmg, n }; }
  /** Starts reloading the listed guns (unjams a jammed one instead). @param {SixContext} ctx @param {object[]} guns */
  startReload(ctx, guns) { ctx.stat('reloads');let any=false;for(const gun of guns){if(gun.jam){ctx.unjam(gun);continue}if(gun.mag.length>=6||gun.reloading)continue;gun.reloading=true;any=true}if(any)ctx.reloadOpen() }
  /** Reload both guns (the R key / reload button). @param {SixContext} ctx @param {object} L @param {object} R */
  reloadAll(ctx, L, R) { let any=false;for(const gun of[L,R]){if(gun.jam){ctx.unjam(gun);continue}if(gun.reloading||gun.mag.length>=6)continue;gun.reloading=true;any=true}if(any)ctx.reloadOpen() }
  /** Reload timers and flashes. @param {SixContext} ctx @param {object} L @param {object} R @param {number} dt */
  update(ctx, L, R, dt) {
 for(const gun of[L,R]){if(gun.reloading){const per=(gun.clearing?0.4:1.6/6*(ctx.modifier('rusty')?2:1))/Math.max(0.05,ctx.tune('reload'))/(1+ctx.reloadPowerUps()*ctx.tune('clockR')/100);gun.rt+=dt;while(gun.rt>=per&&gun.mag.length<6){gun.rt-=per;gun.mag.push('silver');ctx.roundIn()}if(gun.mag.length>=6){gun.reloading=false;gun.rt=0;if(gun.clearing)ctx.reloadCleared();else ctx.reloadDone();if(gun.clearing){gun.clearing=false;gun.jam=false;ctx.pop('Gun cleared!',ctx.isLeft(gun)?160:800,420,'#f2c94c',18)}}}gun.flash=Math.max(0,gun.flash-dt);gun.empty=Math.max(0,gun.empty-dt)}
  }
  /** One gun's cylinder, key badge, status and ammo bar. */
  drawCylinder(g, ui, ctx, cx, cy, gun, key, held, side) {
 g.beginPath();g.arc(cx,cy,38,0,7);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2.5;g.strokeStyle=gun.empty>0?'#d6332a':'#7a4b22';g.stroke();
 if(gun.flash>0){g.beginPath();g.arc(cx,cy,44,0,7);g.strokeStyle='rgba(242,201,76,0.8)';g.lineWidth=4;g.stroke()}
 g.beginPath();g.arc(cx,cy,27,0,7);g.fillStyle='#6b727c';g.fill();
 for(let k=0;k<6;k++){const an=-Math.PI/2+k*Math.PI/3,x=cx+Math.cos(an)*15,y=cy+Math.sin(an)*15;g.beginPath();g.arc(x,y,6.5,0,7);const b=gun.mag[k];if(b){g.fillStyle=b==='gold'?'#f2c94c':'#dfe3e8';g.fill();g.lineWidth=1.5;g.strokeStyle=b==='gold'?'#b5871f':'#9aa0a8';g.stroke()}else{g.fillStyle='#2b2b2b';g.fill()}}
 g.beginPath();g.arc(cx,cy,3.5,0,7);g.fillStyle='#3a3f46';g.fill();
 const bx=side<0?100:714,bw=146,by=486,kx=side<0?112:848;
 g.beginPath();g.arc(kx,458,12,0,7);g.fillStyle=held?'#e08a2b':'#4a2c14';g.fill();ui.txt(g,ctx.touch?(side<0?'L':'R'):key,kx,459,15,'#fff8ec');
 const gold=gun.mag.includes('gold'),lab=gun.jam?(gun.reloading?'Clearing':'Jammed!'):gun.reloading?'Reloading':gun.mag.length?(gold?'Golden':'Ready'):'Empty!';if(gun.jam){g.beginPath();g.arc(cx,cy,38,0,7);g.lineWidth=4;g.strokeStyle='#d6332a';g.stroke()}
 ui.txt(g,lab,side<0?132:828,460,16,gun.jam?'#d6332a':gun.mag.length||gun.reloading?'#4a2c14':'#d6332a',side<0?'left':'right');
 ui.rr(g,bx,by,bw,14,7);g.fillStyle='#efdcb8';g.fill();
 const f=ctx.clamp((gun.mag.length+(gun.reloading?gun.rt/(gun.clearing?0.4:1.6/6):0))/6,0,1);if(f>0){ui.rr(g,bx,by,Math.max(14,bw*f),14,7);g.fillStyle=gun.reloading?'#e08a2b':gold?'#f2c94c':'#9aa0a8';g.fill()}
 g.strokeStyle='#fff8ec';g.lineWidth=2;for(let k=1;k<6;k++){const x=bx+bw*k/6;g.beginPath();g.moveTo(x,by);g.lineTo(x,by+14);g.stroke()}
 ui.sans(g,`${gun.mag.length} / 6`,side<0?bx:bx+bw,by+26,12,'#7a5a3a',side<0?'left':'right')
  }
}

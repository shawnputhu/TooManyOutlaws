/* ---------- voices ---------- */
/**
 * HOW THE VOICES WORK, in simple terms: there are no recorded voices for the outlaws. Each grunt, cry and laugh is made
 * on the spot, the way a voice works: a buzzing tone (the "vocal cords") goes through three filters that each let one
 * band of pitches through (the "mouth shape"). Which bands decide which vowel you hear. VOW lists the three band
 * pitches (in Hz) for each vowel: u, ah, o, e, i.
 */
const VOW={u:[640,1190,2390],ah:[760,1150,2500],o:[570,840,2410],e:[530,1840,2480],i:[300,2200,2900]};
/**
 * Says one vowel sound. o = { f0: voice pitch (Hz), curve: how the pitch moves over the sound (multipliers of f0),
 * dur: seconds, v: vowel, vol: volume, fm: mouth size (scales the bands: higher for women, small creatures),
 * vib: wobble in pitch (vibHz = how fast), rasp: hoarse breath noise, echo: an echo, trem: a wobble in volume,
 * bus: which volume channel ('voice' unless given) }. The sound fades in quickly and out at the end.
 */
function voice(o){const a=audio();if(!a||muted)return;try{const t=a.currentTime,d=o.dur,f0=o.f0;
 const osc=a.createOscillator();osc.type='sawtooth';const cv=new Float32Array(o.curve.map(m=>f0*m));osc.frequency.setValueCurveAtTime(cv,t,d);
 if(o.vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=o.vibHz||6;lg.gain.value=f0*o.vib;l.connect(lg);lg.connect(osc.frequency);l.start(t);l.stop(t+d+0.05)}
 const out=a.createGain();out.gain.setValueAtTime(0.0001,t);out.gain.exponentialRampToValueAtTime(o.vol,t+Math.min(0.04,d*0.15));out.gain.setValueAtTime(o.vol,t+d*0.6);out.gain.exponentialRampToValueAtTime(0.0001,t+d);
 let dest=busOut(o.bus||'voice');if(o.echo){const dl=a.createDelay(1),fb=a.createGain(),wet=a.createGain();dl.delayTime.value=0.22;fb.gain.value=0.35;wet.gain.value=0.5;out.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(a.destination)}
 if(o.trem){const tr=a.createGain(),l=a.createOscillator(),lg=a.createGain();l.frequency.value=o.trem;lg.gain.value=0.45;tr.gain.value=0.6;l.connect(lg);lg.connect(tr.gain);out.connect(tr);tr.connect(dest);l.start(t);l.stop(t+d+0.05)}else out.connect(dest);
 const F=VOW[o.v||'u'],fm=o.fm||1;[[F[0],1,9],[F[1],0.55,11],[F[2],0.25,13]].forEach(([f,gv,q])=>{const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*fm;bp.Q.value=q;const gg=a.createGain();gg.gain.value=gv*3;osc.connect(bp);bp.connect(gg);gg.connect(out)});
 if(o.rasp){const len=a.sampleRate*d|0,b=a.createBuffer(1,len,a.sampleRate),dd=b.getChannelData(0);for(let i=0;i<len;i++)dd[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1400*fm;bp.Q.value=1.5;const ng=a.createGain();ng.gain.value=o.rasp*0.5;s.connect(bp);bp.connect(ng);ng.connect(out);s.start(t)}
 osc.start(t);osc.stop(t+d+0.05)}catch(e){}}
/** The computer's built-in speaking voices (used by the older line-reading; the game now uses babble). */
let VOICES=[];
/** Refreshes the list of built-in voices (the browser loads them a moment after start-up). */
function loadVoices(){MALEV=undefined;try{VOICES=window.speechSynthesis?speechSynthesis.getVoices()||[]:[]}catch(e){VOICES=[]}}
try{if(window.speechSynthesis){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}}catch(e){}
/** Names that usually mean a female built-in voice (so maleVoice can skip them). */
const FEMRX=/female|samantha|victoria|zira|susan|karen|moira|tessa|fiona|aria|jenny|serena|allison|ava|libby|sonia|hazel|heera|kathy|vicki|princess|nicky|catherine|martha|kate|emma|amy|joanna|salli|kimberly|ivy|zoe|siri.*female|linda|heather|natasha|clara|michelle/i;
/** Preferred male built-in voices, best first. */
const MALEPREF=['Google UK English Male','x-iom','x-iol','x-tpd','x-rjs','x-gbd','Daniel (Enhanced)','Aaron (Enhanced)','Microsoft David','Microsoft Guy','Microsoft Mark','Microsoft Ryan','Microsoft Andrew','Microsoft Christopher','Microsoft Eric','Microsoft Roger','Microsoft Steffan','Microsoft Brian','Daniel','Alex','Aaron','Arthur','Fred','Rishi','Reed','Ralph','Gordon','Oliver','Tom','George','Thomas','James'];
/** The chosen male voice (undefined = not chosen yet). */
let MALEV;
/** Picks the best male English built-in voice available. */
function maleVoice(){if(MALEV!==undefined&&VOICES.length)return MALEV;const en=VOICES.filter(v=>/^en/i.test(v.lang)&&!FEMRX.test(v.name));let v=null;for(const n of MALEPREF){v=en.find(x=>x.name.includes(n));if(v)break}if(!v)v=en.find(x=>/\bmale\b/i.test(x.name))||null;MALEV=v;return v}
/** The player's voice: pitch 96 Hz, slightly small mouth, a little hoarse. */
const PV={f0:96,fm:0.94,rasp:0.2};
/** Speech bubbles on screen (from sayAt): text, position, when they started and how long they last. */
let BUBS=[];
/**
 * "Babble": a line of dialogue spoken as made-up syllables in the speaker's voice (no real words, like many games do).
 * One syllable per ~2.7 letters, varied vowels and pitches; questions rise at the end, exclamations are louder.
 * vp = the voice { f0, fm, rasp }. Returns how long it takes, in seconds.
 */
function babble(text,vp,vol){const L=text.replace(/[^a-z]/gi,'').length,n=Math.max(1,Math.round(L/2.7)),q=/\?\s*$/.test(text),ex=/!\s*$/.test(text);let at=0;
 for(let k=0;k<n;k++){const last=k===n-1,sl=rand(0.1,0.15)*(last?1.5:1),m=(ex&&k===0?1.18:1)*rand(0.9,1.12),end=last?(q?1.3:0.78):rand(0.92,1.08);
  setTimeout(()=>voice({f0:vp.f0*m,fm:vp.fm||1,dur:sl,curve:[1,end],v:pick(['ah','o','e','u']),vol:vol||0.3,rasp:vp.rasp||0.12,trem:vp.trem,vib:vp.vib}),at*1000);at+=sl+rand(0.015,0.05)}
 return at}
/** Adds a speech bubble with text tx at (x, y) for `dur` seconds (at most 12 on screen). */
function bubble(tx,x,y,dur){BUBS.push({tx,x,y,t0:performance.now(),dur:dur*1000});if(BUBS.length>12)BUBS.shift()}
/** Speaks a line and shows it in a bubble; returns how long it lasts. When muted, the bubble still shows for a reading time. */
function sayAt(tx,x,y,vp){const d=muted?0.6+tx.length*0.05:babble(tx,vp);if(x!=null)bubble(tx,x,y,Math.max(1.3,d+0.5));return d}
/** Speaks a line in a generic man's or woman's voice (pitch and rate adjust it). */
function say(text,female,pitch,rate){babble(text,{f0:(female?190:118)*pitch,fm:female?1.2:1,rasp:female?0.06:0.15});return true}
/** The player speaks a line at (x, y). */
function sayPlayer(text,x,y){sayAt(text,x,y,PV);return true}
/** The train's ticket inspector: a polite "Tickets, please" murmur, or an angry one. */
function tkSay(angry){const seq=angry?[{v:'i',d:0.12,c:[1.12,1.02]},{v:'e',d:0.13,c:[1.0,0.94],g:0.12},{v:'i',d:0.42,c:[1.2,1.05,0.85]}]:[{v:'i',d:0.12,c:[1.05,1.0]},{v:'e',d:0.13,c:[1,0.95],g:0.12},{v:'i',d:0.45,c:[0.95,1.1,1.45]}];let at=0;
 for(const q of seq){let d=q.d,c=q.c.slice();const o={f0:138,fm:1.05,rasp:0.08,vol:0.32};if(angry){o.f0*=1.28;o.vol=0.44;o.rasp=0.45;d*=0.78;c=c.map((m,k)=>k===0?m*1.12:m*0.92)}const st=at;setTimeout(()=>voice(Object.assign(o,{dur:d,curve:c,v:q.v})),st*1000);at+=d+(q.g||0.03)*(angry?0.6:1)}}
/** The player's short chuckle (seven falling "hu"s). */
function playerLaugh(){for(let k=0;k<7;k++)setTimeout(()=>voice({f0:PV.f0*(1.15-k*0.04),fm:0.9,dur:0.11,curve:[1.05,0.9],v:'u',vol:0.2,rasp:0.25}),k*150)}
/** A crowd cheering ("Hooray!", "Yee-haw!"...), mixed men's and women's voices, staggered. */
function crowdCheer(){const L=['Hooray!','Yee-haw!','Hooray!','Woo-hoo!','Yahoo!','Hooray!'];L.forEach((t,k)=>{const fem=k%3===1;setTimeout(()=>babble(t,{f0:fem?rand(200,250):rand(100,150),fm:fem?1.2:1,rasp:0.15},0.2),k*140+rand(0,80))})}
/** Draws the speech bubbles (not on menus), fading out at the end. */
function drawBubs(g){if(MODE==='debug'||MODE==='menu'||MODE==='journal'||MODE==='shop')return;const now=performance.now();BUBS=BUBS.filter(b=>now-b.t0<b.dur);for(const b of BUBS){g.globalAlpha=Math.min(1,(b.dur-(now-b.t0))/250);speech(g,b.tx,b.x,b.y);g.globalAlpha=1}}
/** An outlaw's grunt when hit, and his cry when knocked out (f0 / fm = his voice's pitch and mouth size). */
function grunt(f0,fm,rasp){voice({f0,fm:fm||1,dur:0.24,curve:[1.15,1.05,0.78],v:pick(['u','ah','o']),vol:0.32,rasp:rasp||0.15})}
function deathCry(f0,fm){voice({f0,fm:fm||1,dur:0.6,curve:[1.25,1.35,1.1,0.6],v:'ah',vol:0.34,rasp:0.25,vib:0.03})}
/** Each boss's voice (in stage order): pitch, mouth size, hoarseness, vowel, speaking speed, and extras (echo, tremble, wobble). */
const BVOICE=[
 {f0:92,fm:0.95,rasp:0.55,v:'ah',sp:0.55},
 {f0:118,fm:1.08,rasp:0.15,v:'e',sp:1.0},
 {f0:70,fm:0.88,rasp:0.3,v:'o',sp:0.35,echo:1},
 {f0:125,fm:1.0,rasp:0.2,v:'u',sp:0.9},
 {f0:66,fm:0.85,rasp:0.4,v:'o',sp:0.3},
 {f0:135,fm:1.05,rasp:0.25,v:'ah',sp:1.1},
 {f0:235,fm:1.22,rasp:0.08,v:'ah',sp:1.35,female:1},
 {f0:160,fm:1.1,rasp:0.35,v:'e',sp:1.4,vib:0.08},
 {f0:60,fm:0.82,rasp:0.45,v:'o',sp:0.25,trem:28}];
/** A boss's grunt when hit, and his long scream when beaten. */
function bossGrunt(i){const b=BVOICE[i];voice({f0:b.f0,fm:b.fm,dur:0.3,curve:[1.2,1.08,0.8],v:b.v,vol:0.38,rasp:b.rasp,trem:b.trem,vib:b.vib})}
function bossScream(i){const b=BVOICE[i];voice({f0:b.f0,fm:b.fm,dur:2.6,curve:[1.0,1.5,1.85,1.75,1.4,0.9,0.5],v:'ah',vol:0.45,rasp:b.rasp+0.1,vib:b.vib||0.05,vibHz:7,echo:1,trem:b.trem})}
// boss laughs (played when you lose a stage)
/** A helper: makes a list of n items using f(k) for each (k = 0, 1, 2...). */
const LRPT=(n,f)=>Array.from({length:n},(_,k)=>f(k));
/** Each boss's laugh (when you fail): his voice, plus a list of syllables (pitch, length, gap), e.g. "HA ha ha ha". */
const BLAUGH=[
 {base:{f0:92,fm:0.95,rasp:0.6},v:'ah',h:0.25,syl:[{p:1.3,d:0.22,c:[1.1,0.85],g:0.07},...LRPT(4,k=>({p:1.15-k*0.07,d:0.15,g:0.07}))]},
 {base:{f0:118,fm:1.08,rasp:0.2},v:'e',h:0.3,hf:4200,vol:0.26,syl:LRPT(4,k=>({p:1.05-k*0.02,d:0.08,g:0.13}))},
 {base:{f0:70,fm:0.88,rasp:0.35,echo:1},v:'ah',h:0.2,syl:[...LRPT(5,k=>({p:1.4+k*0.18,d:0.11,g:0.05})),{p:3.2,d:0.5,c:[1,1.15,0.7],h:0,o:{fm:1.25,rasp:0.6,vib:0.05}}]},
 {base:{f0:125,fm:1.0,rasp:0.2},v:'e',h:0.22,syl:[{p:1.1,d:0.08,g:0.3},{p:1.12,d:0.07,g:0.05},{p:1.08,d:0.07,g:0.35},{p:0.95,d:0.1,g:0.1},{p:0.85,d:0.22,c:[1,0.8],v:'u',h:0}]},
 {base:{f0:66,fm:0.85,rasp:0.35},v:'o',h:0.25,syl:[...LRPT(4,k=>({p:1.35-k*0.05,d:0.2,g:0.08})),{p:1.2,d:0.55,c:[1.1,0.95,0.7],g:0}]},
 {base:{f0:135,fm:1.05,rasp:0.25},v:'ah',h:0.3,syl:[...LRPT(6,k=>({p:k%2?1.0:1.08,d:0.09,g:k%2?0.12:0.05})),{p:1.4,d:0.7,v:'u',c:[1,1.55,1.5,1.3],h:0,o:{fm:1.3,vib:0.03}}]},
 {base:{f0:235,fm:1.22,rasp:0.06},v:'i',h:0.18,hf:4000,vol:0.28,syl:[...LRPT(5,k=>({p:1.25-k*0.05,d:0.08,g:0.05})),{p:1.1,d:0.12,v:'o',g:0.04},{p:1.0,d:0.12,v:'o',g:0.04},{p:0.9,d:0.2,v:'o',c:[1,0.85]}]},
 {base:{f0:160,fm:1.1,rasp:0.35,vib:0.06},v:'e',h:0.2,syl:[...LRPT(9,k=>({p:0.95+k*0.08,d:0.09-k*0.004,g:0.09-k*0.008,v:k%2?'ah':'e'})),{p:1.9,d:0.45,v:'i',c:[1,1.25,1.1],h:0,o:{vib:0.12,vibHz:9}}]},
 {base:{f0:60,fm:0.82,rasp:0.45,trem:28,echo:1},v:'ah',syl:[{p:1.0,d:0.38,v:'u',c:[0.8,1.15,1.1],g:0.12},{p:1.15,d:0.16,h:0.3,g:0.1},{p:1.25,d:0.16,h:0.3,g:0.1},{p:1.5,d:0.95,h:0.35,c:[1.1,1.2,1.0,0.7]}]}];
/** Plays boss i's laugh; returns how long it lasts. */
function bossLaugh(i){const Lg=BLAUGH[i];if(!Lg)return 0;let at=0;Lg.syl.forEach(s=>{const o=Object.assign({},Lg.base,s.o||{}),f0=o.f0*(s.p||1)*rand(0.97,1.03),d=s.d||0.12,hh=s.h!==0&&(Lg.h||s.h);
  setTimeout(()=>{if(hh)noise(0.045,s.hf||Lg.hf||2600,s.h||Lg.h);setTimeout(()=>voice({f0,fm:o.fm||1,dur:d,curve:s.c||[1.05,0.9],v:s.v||Lg.v||'ah',vol:s.vol||Lg.vol||0.34,rasp:o.rasp,trem:o.trem,vib:o.vib,vibHz:o.vibHz,echo:o.echo}),hh?35:0)},at*1000);at+=d+(s.g!=null?s.g:0.06)});return at}
/** The townspeople's thank-you lines: [text, is a woman, pitch, speed]. */
const CIVLINE=[['Oh, thank you!',true,1.3,1.0],['Thank you, partner!',false,1.0,1.0],['Thank you kindly!',false,0.55,0.8]];
/** A townsperson's voice settings. */
function civVP(k){const c=CIVLINE[k]||CIVLINE[1];return{f0:(c[1]?190:118)*c[2],fm:c[1]?1.2:1,rasp:c[1]?0.06:0.15}}
/** A townsperson says thank you / says a line. */
function thankYou(k,x,y){sayAt(CIVLINE[k][0],x,y,civVP(k))}
function civSay(tx,x,y,k){sayAt(tx,x,y,civVP(k==null?1:k))}

/** Horse sounds: a neigh, and a softer whinny. */
function neigh(){voice({bus:'sfx',f0:600,fm:1.7,dur:1.1,curve:[1.0,1.5,1.75,1.45,1.0,0.7],v:'e',vol:0.3,vib:0.12,vibHz:20,rasp:0.3})}
function whinny(){voice({f0:470,fm:1.6,dur:0.55,curve:[1.0,1.3,0.85],v:'e',vol:0.13,vib:0.15,vibHz:24,rasp:0.4})}
/** A townsperson cries "Oh no!". */
function ohNo(k,x,y){sayAt('Oh no!',x,y,civVP(k))}

/** Cow sounds: a happy moo (rising) and a sad moo (falling). The sound effect SFX.moo is the sad one. */
function mooHappy(){voice({bus:'sfx',f0:135,fm:0.7,dur:0.9,curve:[0.9,1.05,1.25,1.3],v:'o',vol:0.38,rasp:0.2})}
function mooSad(){voice({bus:'sfx',f0:150,fm:0.7,dur:1.1,curve:[1.25,1.1,0.85,0.65],v:'u',vol:0.38,rasp:0.3,vib:0.07})}
SFX.moo=mooSad;
/** "Yee-haw!" in the player's voice (two long rising-and-falling vowels). */
function yeeHaw(){const v=(at,o)=>setTimeout(()=>voice(Object.assign({f0:76,fm:0.94,vol:0.36,rasp:0.03},o)),at*1000);v(0,{dur:0.7,curve:[1.3,2,2.1],v:'i',vib:0.06});v(0.72,{dur:0.9,curve:[2,1.4,0.9],v:'ah'})}

/** A crow's caw (two harsh squawks). */
function caw(){voice({bus:'sfx',f0:520,fm:1.9,dur:0.22,curve:[1.25,1.0,0.8],v:'ah',vol:0.3,rasp:0.7});setTimeout(()=>voice({bus:'sfx',f0:480,fm:1.9,dur:0.28,curve:[1.2,0.95,0.7],v:'ah',vol:0.28,rasp:0.7}),230)}


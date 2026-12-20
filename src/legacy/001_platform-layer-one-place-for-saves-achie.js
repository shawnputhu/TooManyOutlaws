/* ---------- platform layer: one place for saves, achievements and leaderboards ----------
   The game only talks to Plat/Store. Today everything runs on the web adapter (localStorage).
   Steam (steamworks.js + Auto-Cloud) and iOS/Android (Capacitor + Game Center / Play Games)
   adapters slot in here later without touching game code. */
const PLATFORM=(()=>{try{const w=window;if(w.__STEAM)return'steam';if(w.Capacitor&&w.Capacitor.getPlatform){const p=w.Capacitor.getPlatform();if(p&&p!=='web')return p}}catch(e){}return'web'})();
const Store={
 get(k){try{const v=localStorage.getItem(k);return v==null?null:JSON.parse(v)}catch(e){return null}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},
 del(k){try{localStorage.removeItem(k)}catch(e){}}};
const SAVE_VERSION=2;
// upgrade older save files step by step so nobody loses progress when the format changes
function migrateSave(s){if(!s||typeof s!=='object')return null;let v=s.v|0||1;
 if(v<2){s.settings=Object.assign({music:1,sfx:1,voice:1},s.settings||{});s.daily=Object.assign({runs:{},streak:0,last:null},s.daily||{});s.ach=s.ach||{};v=2}
 s.v=SAVE_VERSION;return s}
const Plat={name:PLATFORM,
 unlock(id){/* Steam / Game Center / Play Games achievement unlock goes here */},
 submitScore(board,score){/* platform leaderboards go here (e.g. 'daily-2026-11-27') */},
 saved(){/* Steam Auto-Cloud picks up the save file on its own; mobile cloud backup hooks in here */}};

'use strict';
const W=960,H=540,cv=document.getElementById('game'),ctx=cv.getContext('2d');
let K=1;
function resize(){let P=false;try{P=isPortrait()}catch(e){}const s=(P?Math.min(innerWidth/W,innerHeight*0.6/H):Math.min(innerWidth/W,innerHeight/H))||1;cv.style.width=(W*s)+'px';cv.style.height=(H*s)+'px';K=Math.min(window.__kcap||2.5,s*(window.devicePixelRatio||1));cv.width=Math.round(W*K);cv.height=Math.round(H*K);try{padLayout()}catch(e){}}
addEventListener('resize',resize);resize();
const RYE="'Rye', Georgia, serif";
const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v;
const fmt=n=>Math.round(n).toLocaleString('en-US');
const money=n=>(n<0?'-$':'$')+fmt(Math.abs(n));


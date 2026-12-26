/* ---------- platform layer: one place for saves, achievements and leaderboards ----------
   The game only talks to Plat/Store. Today everything runs on the web adapter (localStorage).
   Steam (steamworks.js + Auto-Cloud) and iOS/Android (Capacitor + Game Center / Play Games)
   adapters slot in here later without touching game code. */
/** Which platform the game is running on: 'steam', a phone platform ('ios' / 'android' through Capacitor), or 'web'. */
const PLATFORM=(()=>{try{const w=window;if(w.__STEAM)return'steam';if(w.Capacitor&&w.Capacitor.getPlatform){const p=w.Capacitor.getPlatform();if(p&&p!=='web')return p}}catch(e){}return'web'})();
/**
 * STORE — reading and writing saved data. Today it uses the browser's localStorage (data kept on this device).
 * Values are stored as text (JSON) and turned back into objects when read. Every call is wrapped in try/catch, because
 * storage can be switched off or full (e.g. private browsing); then reads give null and writes report false, and the
 * game carries on without saving rather than crashing.
 */
const Store={
 get(k){try{const v=localStorage.getItem(k);return v==null?null:JSON.parse(v)}catch(e){return null}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},
 del(k){try{localStorage.removeItem(k)}catch(e){}}};
/** The save file's format version. When the format changes, this goes up and migrateSave upgrades old saves. */
const SAVE_VERSION=2;
// upgrade older save files step by step so nobody loses progress when the format changes
/** Upgrades an older save to the current format, one version at a time (version 1 → 2 added sound settings, the daily
 *  challenge record and achievements). Returns null for anything that isn't a save. */
function migrateSave(s){if(!s||typeof s!=='object')return null;let v=s.v|0||1;
 if(v<2){s.settings=Object.assign({music:1,sfx:1,voice:1},s.settings||{});s.daily=Object.assign({runs:{},streak:0,last:null},s.daily||{});s.ach=s.ach||{};v=2}
 s.v=SAVE_VERSION;return s}
/** PLAT — the platform hooks: achievements, leaderboards and cloud saves. Empty for now; the Steam and phone versions fill them in. */
const Plat={name:PLATFORM,
 unlock(id){/* Steam / Game Center / Play Games achievement unlock goes here */},
 submitScore(board,score){/* platform leaderboards go here (e.g. 'daily-2026-11-27') */},
 saved(){/* Steam Auto-Cloud picks up the save file on its own; mobile cloud backup hooks in here */}};

// ('use strict' here has no effect: it only works at the very top of a script, and this file is joined after others.)
'use strict';
/**
 * The game screen: W × H = 960 × 540 (every position in the game is in these units, whatever the real screen size);
 * cv = the canvas element; ctx = its drawing context.
 */
const W=960,H=540,cv=document.getElementById('game'),ctx=cv.getContext('2d');
/** K = how many real pixels one game pixel takes up (for sharp drawing on high-resolution screens). */
let K=1;
/**
 * Fits the game to the window: works out the largest size that fits (on a phone held upright, only the top 60% of the
 * height, leaving room for controls below), sets the canvas's on-screen size, and makes its pixel grid match the
 * screen's real pixels (K, capped at 2.5× to keep it fast). Then lays out the portrait-mode pads.
 */
function resize(){let P=false;try{P=isPortrait()}catch(e){}const s=(P?Math.min(innerWidth/W,innerHeight*0.6/H):Math.min(innerWidth/W,innerHeight/H))||1;cv.style.width=(W*s)+'px';cv.style.height=(H*s)+'px';K=Math.min(window.__kcap||2.5,s*(window.devicePixelRatio||1));cv.width=Math.round(W*K);cv.height=Math.round(H*K);try{padLayout()}catch(e){}}
// Refit whenever the window changes size, and once now.
addEventListener('resize',resize);
resize();
/** The Western font (Rye), with fallbacks while it loads. */
const RYE="'Rye', Georgia, serif";
/** Small helpers: rand(a, b) = a random number between a and b; pick(list) = a random item; clamp(v, a, b) = v kept between a and b. */
const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v;
/** fmt: a whole number with thousands separators (1,234). money: as dollars ("$1,234", or "-$50" below zero). */
const fmt=n=>Math.round(n).toLocaleString('en-US');
const money=n=>(n<0?'-$':'$')+fmt(Math.abs(n));


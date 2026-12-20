/* ---------- music (one track per stage, one per boss; files in audio/) ---------- */
const MUSIC_STAGE=['stage1-main-street','stage2-water-tower','stage3-church','stage4-jailhouse','stage5-cattle-ranch','stage6-train-chase','stage7-inside-the-train','stage8-canyon-bridge','stage9-hideout'];
const MUSIC_BOSS=['boss1-mad-dog','boss2-long-rifle-lou','boss3-silas-crow','boss4-deputy-dunn','boss5-cattle-baron-hoss','boss6-conductor','boss7-lily','boss8-pinhead-larry','boss9-dirty-dan'];
const MUSIC_SCREEN=[['screen-menu','Home menu'],['screen-map','Map'],['screen-victory','Victory'],['screen-loss','Loss'],['screen-shop','5 Cent Shop'],['screen-ending','Ending'],['screen-credits','Credits'],['range-practice','Range'],['range-trial','Time trial']];
const MUS={el:null,cur:null,vol:0.45};
// music goes through the Web Audio 'music' bus when possible (works on iPhone, where element.volume is ignored)
function musicVol(a){return a&&a._g?MUS.vol:MUS.vol*SAVE.settings.music}
function elVol(a){return a._g?a._g.gain.value:a.volume}
function setElVol(a,v){v=clamp(v,0,1);if(a._g)a._g.gain.value=v;else a.volume=v}
function musicRoute(a){try{audio();if(!AC||!BUS)return;const src=AC.createMediaElementSource(a),g=AC.createGain();g.gain.value=a.volume;src.connect(g);g.connect(BUS.music);a.volume=1;a._g=g}catch(e){}}
function fadeEl(a,to,dur,done){cancelAnimationFrame(a._fade);a._fading=true;const from=elVol(a),t0=performance.now();const step=()=>{const f=dur<=0?1:Math.min(1,(performance.now()-t0)/(dur*1000));try{setElVol(a,from+(to-from)*f)}catch(e){}if(f<1)a._fade=requestAnimationFrame(step);else{a._fading=false;if(done)done()}};step()}
// Mix with other audio: game music plays through the sound engine (phones treat it like game sound, not media),
// so a video or another app keeps playing. The debug music player uses a normal media element so it keeps
// playing with the screen locked and shows lock-screen controls.
function mixOn(){return!SAVE.settings||SAVE.settings.mix!==false}
const BUFC={};
function BufTrack(url){const T=this;T.url=url;T.paused=true;T.off=0;T.start=0;T.src=null;T.buf=null;T.want=false;T._h=[];T.volume=1;
 T._mu=false;audio();if(AC&&BUS){T._g=AC.createGain();T._g.gain.value=0;T._m=AC.createGain();T._g.connect(T._m);T._m.connect(BUS.music)}
 const p=BUFC[url]||(BUFC[url]=fetch(url).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))));
 p.then(b=>{T.buf=b;if(T.want)T._go()}).catch(()=>{})}
BufTrack.prototype={get muted(){return this._mu},set muted(v){this._mu=!!v;if(this._m)this._m.gain.value=v?0:1},get duration(){return this.buf?this.buf.duration:NaN},
 get currentTime(){return this.paused||!this.buf?this.off:Math.min(this.buf.duration,AC.currentTime-this.start)},
 set currentTime(v){const was=!this.paused;this._kill();this.off=v;if(was)this._go()},
 _go(){if(!this.buf||!AC||!this._g)return;this._kill();const s=AC.createBufferSource();s.buffer=this.buf;s.connect(this._g);s.onended=()=>{if(this.src===s&&!this.paused){this.paused=true;this.off=0;this.src=null;this._h.forEach(h=>h())}};s.start(0,Math.min(this.off,this.buf.duration-0.05));this.start=AC.currentTime-this.off;this.src=s;this.paused=false},
 _kill(){if(this.src){this.src.onended=null;try{this.src.stop()}catch(e){}this.src=null}},
 play(){this.want=true;if(this.paused&&this.buf)this._go();return Promise.resolve()},
 pause(){this.want=false;if(!this.paused){this.off=this.currentTime;this._kill();this.paused=true}},
 addEventListener(k,h){if(k==='ended')this._h.push(h)},removeAttribute(){},load(){this.pause();if(this._m)try{this._m.disconnect()}catch(e){}}};
function setAudioSession(t){try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}}
function mediaSessionFor(name){try{if(!('mediaSession' in navigator))return;const all=(typeof MUSIC_STAGE!=='undefined'?MUSIC_STAGE.concat(MUSIC_BOSS,MUSIC_SCREEN):[]),row=all.find(r=>r[0]===name);
 navigator.mediaSession.metadata=new MediaMetadata({title:row?row[1]:name,artist:'Too Many Outlaws soundtrack',album:'Too Many Outlaws'});
 const list=all.map(r=>r[0]),jump=d=>{const i=list.indexOf(MUS.cur);musicPlay(list[(i+d+list.length)%list.length])};
 navigator.mediaSession.setActionHandler('play',()=>{if(MUS.el)MUS.el.play()});navigator.mediaSession.setActionHandler('pause',()=>{if(MUS.el)MUS.el.pause()});
 navigator.mediaSession.setActionHandler('nexttrack',()=>jump(1));navigator.mediaSession.setActionHandler('previoustrack',()=>jump(-1))}catch(e){}}
// every music track that might still be making sound; only one may play at a time (a second copy of the same song played out of phase)
const MLIVE=new Set();
function musicKill(a){try{cancelAnimationFrame(a._fade);a._fading=false;a.pause();a.removeAttribute('src');a.load()}catch(e){}MLIVE.delete(a)}
function musicSweep(){MLIVE.forEach(t=>{if(t!==MUS.el&&!t._fading)musicKill(t)})}
function musicPlay(name){if(MUS.cur===name&&MUS.el)return;musicStop(0.8);MLIVE.forEach(t=>{if(t._name===name)musicKill(t)});const dbg=MODE==='debug';
 if(!dbg&&mixOn()){try{setAudioSession('ambient');const a=new BufTrack('audio/'+name+'.mp3');a._name=name;MLIVE.add(a);a.addEventListener('ended',()=>{if(MUS.el===a){a.currentTime=0;a._looping=false;a.play();fadeEl(a,musicVol(a),1.2)}});a.play();MUS.el=a;MUS.cur=name;fadeEl(a,musicVol(a),1.2)}catch(e){}return}
 setAudioSession(dbg?'playback':'auto');
 try{const a=new Audio('audio/'+name+'.mp3');a._name=name;MLIVE.add(a);a.loop=false;a.addEventListener('ended',()=>{if(MUS.el===a){a.currentTime=0;a._looping=false;const p=a.play();if(p&&p.catch)p.catch(()=>{});fadeEl(a,musicVol(a),1.2)}});a.volume=0;if(!dbg)musicRoute(a);else{a.setAttribute('playsinline','');mediaSessionFor(name)}a.muted=muted;const p=a.play();if(p&&p.catch)p.catch(()=>{});MUS.el=a;MUS.cur=name;fadeEl(a,musicVol(a),1.2)}catch(e){}}
function musicStop(dur){const a=MUS.el;if(!a)return;MUS.el=null;MUS.cur=null;const d=dur==null?2.5:dur;fadeEl(a,0,d,()=>musicKill(a));setTimeout(()=>{if(MUS.el!==a)musicKill(a)},d*1000+400)} // the timer stops it even if the fade stalls (e.g. while the screen switches to full screen)
document.addEventListener('fullscreenchange',()=>setTimeout(musicSweep,50));document.addEventListener('webkitfullscreenchange',()=>setTimeout(musicSweep,50));document.addEventListener('visibilitychange',()=>setTimeout(musicSweep,50));
function musicDuck(v,dur){if(MUS.el)fadeEl(MUS.el,MUS.el._g?v:v*SAVE.settings.music,dur||0.6)}
function screenTrack__core(){if(MODE==='menu'||MODE==='journal'||MODE==='daily')return'screen-menu';if(MODE==='title'||MODE==='trail')return'screen-map';if(MODE==='result')return'screen-victory';if(MODE==='fail')return'screen-loss';if(MODE==='shop'||MODE==='gunsmith')return'screen-shop';if(MODE==='loadout')return'screen-map';if(MODE==='ending')return'screen-ending';
 if(MODE==='rushResult')return RUSHRES&&RUSHRES.won?'screen-victory':'screen-loss';
 if(MODE==='play'&&G&&G.range){if(G.range.chico)return'range-trial';const m=G.range.mode;return m==='trial'||m==='count'?'range-trial':m==='over'?null:'range-practice'}return undefined}
setInterval(()=>{try{musicSweep()}catch(e){}},2000);
function musicTick(){const want=screenTrack();if(want===null){if(MUS.el)musicStop(1)}else if(want)musicPlay(want);
 const a=MUS.el;if(!a)return;a.muted=muted;
 if(isFinite(a.duration)&&a.duration>8&&!a._looping&&a.currentTime>a.duration-1.4){a._looping=true;fadeEl(a,0,1.2,()=>{if(MUS.el!==a)return;a.currentTime=0;a._looping=false;fadeEl(a,musicVol(a),1.2)})}
 if(MODE==='debug')return;
 if(PAUSED&&!a.paused)a.pause();else if(!PAUSED&&a.paused&&(want||MODE==='play'||MODE==='countdown'||MODE==='poster')){const p=a.play();if(p&&p.catch)p.catch(()=>{})}}


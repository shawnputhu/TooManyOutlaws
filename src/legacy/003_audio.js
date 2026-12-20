/* ---------- audio ---------- */
let AC=null,muted=false;
let BUS=null;
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();BUS={sfx:AC.createGain(),voice:AC.createGain(),music:AC.createGain()};BUS.sfx.connect(AC.destination);BUS.voice.connect(AC.destination);BUS.music.connect(AC.destination);applyVolumes()}catch(e){AC=null}}if(AC&&AC.state==='suspended'){try{AC.resume()}catch(e){}}return AC}
function bray(){tone(880,0.22,'sawtooth',0.09,1150);setTimeout(()=>tone(430,0.38,'sawtooth',0.11,290),250);setTimeout(()=>tone(900,0.2,'sawtooth',0.08,1150),650);setTimeout(()=>tone(420,0.4,'sawtooth',0.1,280),880)}
function busOut(k){return BUS&&BUS[k]?BUS[k]:AC.destination}
function applyVolumes(){const st=SAVE.settings;if(BUS){BUS.sfx.gain.value=st.sfx;BUS.voice.gain.value=st.voice;BUS.music.gain.value=st.music}if(typeof MUS!=='undefined'&&MUS.el&&!MUS.el._fading&&!MUS.el._g)try{MUS.el.volume=musicVol(MUS.el)}catch(e){}}
function noise(dur,freq,vol){const a=audio();if(!a||muted)return;try{const len=Math.max(1,a.sampleRate*dur|0),b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.2);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;const g=a.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(busOut('sfx'));s.start()}catch(e){}}
function tone(freq,dur,type,vol,to){const a=audio();if(!a||muted)return;try{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0008,t+dur);o.connect(g);g.connect(busOut('sfx'));o.start(t);o.stop(t+dur+0.02)}catch(e){}}
let UISHOT=-1;function uiShot(){let k;do k=Math.floor(Math.random()*5);while(k===UISHOT);UISHOT=k;
 if(k===0){noise(0.25,1800,0.5);tone(120,0.15,'square',0.2,50)}else if(k===1){noise(0.38,850,0.6);tone(85,0.28,'sine',0.45,38)}else if(k===2){noise(0.16,3200,0.42);tone(230,0.08,'square',0.16,80)}
 else if(k===3){noise(0.28,1500,0.45);tone(110,0.12,'square',0.15,50);setTimeout(()=>tone(2500,0.38,'sine',0.06,800),60)}else{noise(0.3,1100,0.5);tone(100,0.2,'sine',0.35,45);setTimeout(()=>noise(0.4,700,0.16),190)}}
function rOpen(){tone(1700,0.035,'square',0.07,1200);noise(0.07,5200,0.14)}
function rIns__core(){tone(2400+Math.random()*500,0.05,'triangle',0.08,1900);noise(0.03,6000,0.06)}
function rDone(){for(let k=0;k<5;k++)setTimeout(()=>tone(3000-k*180,0.02,'square',0.04),k*38);setTimeout(()=>{tone(900,0.05,'square',0.1,500);noise(0.06,3500,0.2)},210)}
function rClear(){tone(160,0.14,'square',0.16,90);noise(0.1,1500,0.25)}
const SFX={
 shot:()=>{noise(0.28,2600,0.55);tone(140,0.12,'triangle',0.25,60)},
 eshot:()=>noise(0.32,1100,0.4),
 click:()=>tone(1900,0.03,'square',0.06),
 empty:()=>tone(520,0.05,'square',0.09),
 hit:()=>tone(190,0.09,'triangle',0.3,90),
 hurt:()=>tone(240,0.3,'sawtooth',0.14,70),
 ping:()=>tone(2500,0.14,'sine',0.07,1500),
 bell:()=>{tone(523,1.4,'sine',0.22);tone(784,1.1,'sine',0.1)},
 boom:()=>{noise(0.7,450,0.7);tone(70,0.5,'sine',0.4,30)},
 whistle:()=>{tone(880,0.9,'square',0.05,860);tone(1100,0.9,'square',0.04,1080)},
 coin:()=>{tone(988,0.08,'square',0.07);setTimeout(()=>tone(1319,0.16,'square',0.07),80)},
 moo:()=>tone(150,0.45,'sawtooth',0.08,110),
 scrape:()=>noise(0.55,900,0.16),
 hup:()=>{noise(0.32,1500,0.12)},thud:()=>{tone(85,0.22,'sine',0.4,40);noise(0.14,500,0.3)},
 draw:()=>{tone(660,0.12,'square',0.08);setTimeout(()=>tone(990,0.2,'square',0.08),110)}
};


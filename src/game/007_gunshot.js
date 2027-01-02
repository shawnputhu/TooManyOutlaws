/* ---------- The big revolver shot (approved in the Review Hub) ----------
   One shared sound, used by High Noon's duels, Baxter's tutorial and "A Dozen 'Til You Drop". Made from scratch in code,
   so there is nothing to download. */
/**
 * gunshot(vol, opt): a big, final revolver shot (rev. 5, Jan 1), built in layers like a film gunshot, all made on the fly:
 *   1. the CRACK: a split-second burst of bright noise (the bullet leaving the barrel), pushed hard through a soft
 *      clipper so it's loud without harsh digital clipping;
 *   2. the BOOM: a deep thump whose pitch falls fast (150 → 38 Hz), plus low rumbling noise (the chest punch);
 *   3. the ECHOES: two or three slapbacks off the buildings across the street, each darker and quieter;
 *   4. the TAIL: a long reverb (a made-up 2.6 s "room" of fading noise) so the shot hangs in the air and dies slowly.
 * A compressor at the end holds it all together and keeps it loud. opt.far = a shot further off (less crack, more echo);
 * opt.tail = tail length in seconds. Everything goes to the sound-effects bus, so the volume settings still apply.
 */
function gunshot(vol,opt){const a=audio();if(!a||muted)return;opt=opt||{};vol=vol==null?1:vol;
 try{const t=a.currentTime,far=!!opt.far,tailLen=opt.tail||2.6;
  // the end of the chain: a compressor (evens out the peaks so the whole shot can be louder), into the sfx bus
  const comp=a.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;comp.attack.value=0.002;comp.release.value=0.25;comp.connect(busOut('sfx'));
  // a soft clipper (a WaveShaper with an S-shaped curve): rounds off the peaks, which makes the crack sound fatter
  const clip=a.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cv[i]=Math.tanh(x*2.6)}clip.curve=cv;clip.connect(comp);
  // the reverb tail: a convolver fed with fading noise, darker as it fades (like a big open street)
  const rev=a.createConvolver(),n=Math.floor(a.sampleRate*tailLen),ir=a.createBuffer(2,n,a.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<n;i++){const k=i/n;lp+=((Math.random()*2-1)-lp)*(0.35*(1-k)+0.02);d[i]=lp*Math.pow(1-k,3.2)}}
  rev.buffer=ir;const revG=a.createGain();revG.gain.value=(far?0.9:0.55)*vol;rev.connect(revG);revG.connect(comp);
  const noiseBuf=(dur)=>{const len=Math.max(1,a.sampleRate*dur|0),b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;return b};
  // 1. the crack
  {const s=a.createBufferSource();s.buffer=noiseBuf(0.09);const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=far?900:1800;const g=a.createGain();
   g.gain.setValueAtTime((far?0.5:1.6)*vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+(far?0.08:0.06));s.connect(hp);hp.connect(g);g.connect(clip);g.connect(rev);s.start(t);s.stop(t+0.1)}
  // 2. the boom: a falling sine thump plus low noise
  {const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(38,t+0.32);
   g.gain.setValueAtTime((far?0.45:1.0)*vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.5);o.connect(g);g.connect(clip);g.connect(rev);o.start(t);o.stop(t+0.55)}
  {const s=a.createBufferSource();s.buffer=noiseBuf(0.5);const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(1400,t);lp.frequency.exponentialRampToValueAtTime(160,t+0.45);const g=a.createGain();
   g.gain.setValueAtTime(0.9*vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.5);s.connect(lp);lp.connect(g);g.connect(clip);g.connect(rev);s.start(t);s.stop(t+0.5)}
  // 3. the echoes off the buildings: later, darker, quieter
  [[0.19,0.38,2200],[0.43,0.22,1300],[0.78,0.12,800]].forEach(([dt,v,f])=>{const s=a.createBufferSource();s.buffer=noiseBuf(0.35);const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=f;const g=a.createGain();
   g.gain.setValueAtTime(0.0001,t+dt);g.gain.linearRampToValueAtTime(v*vol*(far?1.3:1),t+dt+0.01);g.gain.exponentialRampToValueAtTime(0.001,t+dt+0.32);s.connect(lp);lp.connect(g);g.connect(comp);g.connect(rev);s.start(t+dt);s.stop(t+dt+0.36)})
 }catch(e){}}

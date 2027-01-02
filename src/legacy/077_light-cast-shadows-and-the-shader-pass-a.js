/* ---------- Light: cast shadows and the shader pass (approved Dec 20) ----------
   The sun sits high on the right of the sky in the daytime stages, so buildings and outlaws throw shadows down and to
   the left, and the walls darken on their left sides. Baked into the stage background once; outlaws' shadows are drawn
   live from their own sprites, so they move with them. */
/** The sun's direction: how far shadows lean (skew) and how flat they are (sq). lightOn: only the daytime outdoor stages (town and bridge). */
const SUNDIR={skew:0.55,sq:0.3};
function lightOn(st){return st&&(st.type==='town'||st.type==='bridge')}
/** A sprite's dark silhouette (for its shadow), made once and kept. */
const SILC=new Map();
function silOf(spr){let c=SILC.get(spr);if(c)return c;c=document.createElement('canvas');c.width=spr.width;c.height=spr.height;const g=c.getContext('2d');g.drawImage(spr,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#2a1408';g.fillRect(0,0,c.width,c.height);SILC.set(spr,c);return c}
/** A sprite's left-side shading (walls darker on their left), made once and kept. */
const SHADEC=new Map();
function shadeOf(spr){let c=SHADEC.get(spr);if(c)return c;c=document.createElement('canvas');c.width=spr.width;c.height=spr.height;const g=c.getContext('2d');g.drawImage(spr,0,0);g.globalCompositeOperation='source-in';
 const gr=g.createLinearGradient(0,0,c.width,0);gr.addColorStop(0,'rgba(30,14,4,0.34)');gr.addColorStop(0.45,'rgba(30,14,4,0.08)');gr.addColorStop(0.6,'rgba(255,240,200,0)');gr.addColorStop(1,'rgba(255,236,190,0.12)');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);SHADEC.set(spr,c);return c}
// When a stage background is made: bake the buildings' shadows and side shading into it once.
PIPES.renderBg.around('077_light-cast-shadows-and-the-shader-pass-a#181',7781,function(_rb,st,live){const c=_rb(st,live);if(!lightOn(st)||!qOn('light',true)||!st.bld||!st.bld.length)return c;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 // cast shadows on the street in front of each building, then the shaded walls
 for(const[k,bx,by,s]of st.bld){const b=BLD[k];if(!b)continue;const w=b.w*s,h=b.h*s,base=by+h,d=Math.min(70,h*0.2),sk=d*1.1;g.fillStyle='rgba(50,24,8,0.2)';g.beginPath();g.moveTo(bx+6,base);g.lineTo(bx+w-6,base);g.lineTo(bx+w-6-sk,base+d);g.lineTo(bx+6-sk,base+d);g.closePath();g.fill()}
 for(const[k,bx,by,s]of st.bld){const b=BLD[k];if(!b||!SP.bld[k])continue;g.drawImage(shadeOf(SP.bld[k]),bx,by,b.w*s,b.h*s)}
 return c});
// outlaws standing on the ground cast a stretched shadow from their own sprite
function eSpr(e){const pose=(e.patrol||e.walking)&&(e.state==='active'||e.state==='flee')?(e.fr?'walk1':'walk2'):(e.state==='active'&&e.timer<0.6?'aim':'stand');const t=(e.tall?(e.bottle?SP.enemyBNH:SP.enemyNH):(e.bottle?SP.enemyB:SP.enemy))[e.tier];return t&&t[pose]}
// Outlaws' shadows are drawn live from their current sprite (squashed and leaned to the left), so they move with them.
PIPES.drawEnemy.around('077_light-cast-shadows-and-the-shader-pass-a#182',7782,function(_de,g,e){if(G&&lightOn(G.st)&&!e.clip&&!e.prone&&!e.jumper&&(e.state==='active'||e.state==='flee'||e.state==='appear'||e.state==='hide')&&!(e.hideDist>0&&e.rise<0.98)&&qOn('light',true)){const spr=eSpr(e);if(spr){
  g.save();g.globalAlpha=0.24;g.translate(e.x,e.footY);g.transform(1,0,SUNDIR.skew,-SUNDIR.sq,0,0);if(e.dir<0)g.scale(-1,1);g.imageSmoothingEnabled=false;g.drawImage(silOf(spr),-6*e.s,-18*e.s,12*e.s,18*e.s);g.restore()}}
 return _de(g,e)});

/* ---- the shader pass: a WebGL copy of each finished frame laid over the game canvas ----
   Warm colour grade, a soft glow round the sun, soft vignette and light film grain; heat haze shimmers above the
   ground only on the sunny desert stages. Off in menus' Settings › More settings › Lighting effects, and with battery saver. */
const SHD={cv:null,gl:null,ok:null,u:{},tex:null,t0:performance.now()};
/** Should the shader pass run? (Lighting on, battery saver off, not during the opening.) */
function shdWanted(){return qOn('light',true)&&!qOn('batt',false)&&MODE!=='intro'}
/**
 * THE SHADER PASS, in simple terms: a second, invisible-to-clicks canvas sits exactly on top of the game. Each frame
 * the finished game picture is handed to the graphics card (WebGL), which runs a tiny program on every pixel at once:
 * a touch more colour, and slightly darker edges (a vignette). If the device can't do WebGL, it's simply skipped.
 */
function shdInit(){if(SHD.ok!==null)return SHD.ok;try{const c=document.createElement('canvas');c.style.cssText='position:fixed;pointer-events:none;image-rendering:pixelated;display:none';(cv.parentNode||document.body).insertBefore(c,cv.nextSibling);
 const gl=c.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl){SHD.ok=false;c.remove();return false}
 const vs='attribute vec2 p;varying vec2 v;void main(){v=p*0.5+0.5;v.y=1.0-v.y;gl_Position=vec4(p,0,1);}';
 const fs='precision mediump float;varying vec2 v;uniform sampler2D s;uniform float t,haze;uniform vec2 sun,res;float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}'+
  'void main(){vec2 uv=v;float band=smoothstep(0.28,0.44,uv.y)*(1.0-smoothstep(0.5,0.62,uv.y));'+
  'vec3 c=texture2D(s,uv).rgb;c=c*vec3(1.05,1.0,0.9)+vec3(0.02,0.008,-0.015);float l=dot(c,vec3(0.3,0.59,0.11));c=mix(vec3(l),c,1.08);'+
  'float g=exp(-length((v-sun)*vec2(1.0,res.y/res.x*1.8))*7.0);c+=vec3(1.0,0.82,0.5)*g*0.0*haze;'+
  'float vg=smoothstep(0.95,0.3,length((v-0.5)*vec2(1.0,0.9)));c*=mix(0.86,1.0,vg);c+=(h(floor(v*res)+fract(t))-0.5)*0.028;gl_FragColor=vec4(c,1.0);}';
 const mk=(ty,sr)=>{const sh=gl.createShader(ty);gl.shaderSource(sh,sr);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh};
 const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,vs));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 for(const k of['t','haze','sun','res'])SHD.u[k]=gl.getUniformLocation(pr,k);
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();SHD.ok=false;c.style.display='none'});
 Object.assign(SHD,{cv:c,gl,tex:tx,ok:true});return true}catch(e){SHD.ok=false;return false}}
/** How much heat haze to use for the stage (outdoor daytime stages only). */
function shdHaze(){if(!G||MODE!=='play')return 0;const st=G.st;if(!st)return 0;if(st.type==='chase'||st.type==='bridge'||st.type==='town')return 1;return 0}
/** Each frame: keep the top canvas lined up with the game, send it the frame, and run the shader (hidden when switched off). */
function shdFrame(){const want=shdWanted();if(!want){if(SHD.cv)SHD.cv.style.display='none';return}if(!shdInit())return;const c=SHD.cv,gl=SHD.gl;
 const r=cv.getBoundingClientRect();if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height;gl.viewport(0,0,c.width,c.height)}
 const st=c.style,L=r.left+'px',T=r.top+'px',Wd=r.width+'px',Hd=r.height+'px';if(st.left!==L)st.left=L;if(st.top!==T)st.top=T;if(st.width!==Wd)st.width=Wd;if(st.height!==Hd)st.height=Hd;
 try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,cv)}catch(e){SHD.ok=false;c.style.display='none';return}
 const hz=shdHaze();gl.uniform1f(SHD.u.t,(performance.now()-SHD.t0)/1000);gl.uniform1f(SHD.u.haze,hz);gl.uniform2f(SHD.u.sun,G&&G.st&&G.st.type==='chase'?0.79:0.75,G&&G.st&&G.st.type==='chase'?0.17:0.2);gl.uniform2f(SHD.u.res,c.width,c.height);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(st.display!=='block')st.display='block'}
// Run it after every draw (any error just skips it).
// It must be the LAST thing in the pipeline: it lays a copy of the picture over the game, so anything drawn after it can't be seen.
PIPES.render.after('077_light-cast-shadows-and-the-shader-pass-a#183',99900,function(){try{shdFrame()}catch(e){}});



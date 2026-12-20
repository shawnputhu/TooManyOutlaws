/* ---------- title screen, app icon choice, full-screen toggle ---------- */
const TITLEIMG=new Image();TITLEIMG.src='img/title.png';
const ICONS=[1,2,3,4].map(i=>{const im=new Image();im.src='img/icon'+i+'-180.png';return{i,img:im,small:'img/icon'+i+'-64.png',big:'img/icon'+i+'-180.png'}});
let SPLASH=false; // the title screen was removed (Dec 4)
function iconChoice(){const v=SAVE.settings&&SAVE.settings.icon;return v>=1&&v<=4?v:1}
// show the chosen icon as the tab icon and the home-screen icon for shortcuts added from now on
function applyIcon(){try{const ic=ICONS[iconChoice()-1];const set=(rel,href)=>{let l=document.querySelector(`link[rel="${rel}"]`);if(!l){l=document.createElement('link');l.rel=rel;document.head.appendChild(l)}l.href=href};set('icon',ic.small);set('apple-touch-icon',ic.big)}catch(e){}}
// the home-screen icon is the sunset outlaw from the app files; no in-game icon choice any more
function splashGo(){SPLASH=false;audio();if(TOUCH&&FSOK&&!FSBLOCKED&&!INSTALLED&&!windowed()&&!isFull()){GATE0=null;goFullscreen()}SFX.click()}
function drawSplash(g,label){g.fillStyle='#1e140c';g.fillRect(0,0,W,H);if(MENUBG){g.globalAlpha=0.22;g.drawImage(MENUBG,0,0);g.globalAlpha=1}
 const sh=g.createRadialGradient(300,270,60,300,270,520);sh.addColorStop(0,'rgba(255,190,90,0.18)');sh.addColorStop(1,'rgba(0,0,0,0.55)');g.fillStyle=sh;g.fillRect(0,0,W,H);
 if(TITLEIMG.complete&&TITLEIMG.naturalWidth){const h=520,w=TITLEIMG.naturalWidth*h/TITLEIMG.naturalHeight;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.shadowColor='rgba(0,0,0,0.6)';g.shadowBlur=24;g.drawImage(TITLEIMG,40,10,w,h);g.restore()}
 const p=0.75+0.25*Math.sin(performance.now()/300);g.save();g.globalAlpha=p;outlined(g,label||(TOUCH?'Tap to start':'Click or press any key'),700,300,30,'#f2c94c');g.restore();
 sans(g,'A dual six-shooter showdown',700,350,16,'#f6e7c8','center',700);
 if(TOUCH&&FSOK&&!INSTALLED&&!windowed())sans(g,'Plays full screen. You can switch it in Settings.',700,380,12,'#c9b89a','center',600);
 BTNS.push({x:0,y:0,w:W,h:H,cb:splashGo,quiet:true})}
function fsToggle(){if(isFull()){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}else{FSBLOCKED=false;goFullscreen()}}
function fsLabel(){return'Full screen: '+(isFull()?'On':'Off')}


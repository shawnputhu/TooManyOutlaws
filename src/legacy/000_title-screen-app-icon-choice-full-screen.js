/* ---------- title screen, app icon choice, full-screen toggle ---------- */
/*
 * ABOUT THE OLDER FILES (src/legacy): the game was first built as one long script, a feature at a time; each file here
 * is one of those additions, in the order they were made, joined together again by the build. They share global
 * variables freely (G = the current stage, SAVE = the save file, MODE = which screen is showing...), and later files
 * often replace or wrap functions from earlier ones. The comments describe what each piece is for; where a later file
 * changes it, the comment says so when it matters.
 */
/** The old title picture (shown on the splash screen). */
const TITLEIMG=new Image();
TITLEIMG.src='img/title.png';
/** The four app icons the player could once choose from (image, small and big sizes). */
const ICONS=[1,2,3,4].map(i=>{const im=new Image();im.src='img/icon'+i+'-180.png';return{i,img:im,small:'img/icon'+i+'-64.png',big:'img/icon'+i+'-180.png'}});
/** Whether the splash ("tap to start") screen is showing. */
let SPLASH=false; // the title screen was removed (Dec 4)
/** Which app icon the player chose (1–4; 1 if never chosen). */
function iconChoice(){const v=SAVE.settings&&SAVE.settings.icon;return v>=1&&v<=4?v:1}
// show the chosen icon as the tab icon and the home-screen icon for shortcuts added from now on
function applyIcon(){try{const ic=ICONS[iconChoice()-1];const set=(rel,href)=>{let l=document.querySelector(`link[rel="${rel}"]`);if(!l){l=document.createElement('link');l.rel=rel;document.head.appendChild(l)}l.href=href};set('icon',ic.small);set('apple-touch-icon',ic.big)}catch(e){}}
// the home-screen icon is the sunset outlaw from the app files; no in-game icon choice any more
/** Leaves the splash screen: starts the sound system (browsers only allow sound after a tap or click), and on phones
 *  goes full screen if possible, then a click sound. */
function splashGo(){SPLASH=false;audio();if(TOUCH&&FSOK&&!FSBLOCKED&&!INSTALLED&&!windowed()&&!isFull()){GATE0=null;goFullscreen()}SFX.click()}
/** The splash screen: dark background, a warm glow, the title picture, a pulsing "Tap to start" / "Click or press any
 *  key", the tagline, a note about full screen on phones; the whole screen is one big button to start. */
function drawSplash(g,label){g.fillStyle='#1e140c';g.fillRect(0,0,W,H);if(MENUBG){g.globalAlpha=0.22;g.drawImage(MENUBG,0,0);g.globalAlpha=1}
 const sh=g.createRadialGradient(300,270,60,300,270,520);sh.addColorStop(0,'rgba(255,190,90,0.18)');sh.addColorStop(1,'rgba(0,0,0,0.55)');g.fillStyle=sh;g.fillRect(0,0,W,H);
 if(TITLEIMG.complete&&TITLEIMG.naturalWidth){const h=520,w=TITLEIMG.naturalWidth*h/TITLEIMG.naturalHeight;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.shadowColor='rgba(0,0,0,0.6)';g.shadowBlur=24;g.drawImage(TITLEIMG,40,10,w,h);g.restore()}
 const p=0.75+0.25*Math.sin(performance.now()/300);g.save();g.globalAlpha=p;outlined(g,label||(TOUCH?'Tap to start':'Click or press any key'),700,300,30,'#f2c94c');g.restore();
 sans(g,'A dual six-shooter showdown',700,350,16,'#f6e7c8','center',700);
 if(TOUCH&&FSOK&&!INSTALLED&&!windowed())sans(g,'Plays full screen. You can switch it in Settings.',700,380,12,'#c9b89a','center',600);
 BTNS.push({x:0,y:0,w:W,h:H,cb:splashGo,quiet:true})}
/** Turns full screen on or off. */
function fsToggle(){if(isFull()){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}else{FSBLOCKED=false;goFullscreen()}}
/** The full-screen menu label: "Full screen: On" or "Off". */
function fsLabel(){return'Full screen: '+(isFull()?'On':'Off')}


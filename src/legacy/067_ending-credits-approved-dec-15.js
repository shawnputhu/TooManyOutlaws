/* ---------- Ending credits (approved Dec 15) ----------
   After "The End", Continue rolls the credits to "Nunchaku Sunset" by Speedy the Spider.
   The roll is timed to the song: it scrolls at whatever speed makes the last line leave as the song ends,
   then goes back to the menu (or to Debug when it was started from there). Skip ends it early. */
const CREDITS_SONG='screen-credits',CREDITS_LEN=152.8;
const CREDITS=[
 ['logo','Too Many Outlaws'],['gap',30],
 ['h','A game by'],['n','Shawn Puthukkeril'],['gap',26],
 ['h','Design, story and direction'],['n','Shawn Puthukkeril'],['gap',26],
 ['h','Built with'],['n','Claude by Anthropic'],['gap',26],
 ['h','Western lettering'],['n','Rye, by Nicole Fally (Sideshow)'],['gap',34],
 ['big','Music'],['gap',8],
 ['m','Home menu','Brownstones','Roots and Recognition'],
 ['m','Map','Cleveland Park','Roots and Recognition'],
 ['m','1 · Main Street','Piano Music in the Saloon','Piano_Music'],
 ['m','2 · Water Tower','Tumbleweed','Roots and Recognition'],
 ['m','3 · Church','Test of Time','Roots and Recognition'],
 ['m','4 · Jailhouse','Time Is Out (Instrumental)','Roots and Recognition'],
 ['m','5 · Cattle Ranch','Red Dirt','Roots and Recognition'],
 ['m','6 · Train Chase','Run Into the Sunset','SoulfulJamTracks'],
 ['m','7 · Inside the Train','The Highroller','Roots and Recognition'],
 ['m','8 · Canyon Bridge','Rider Under the Canyon Moon','Kaazoom'],
 ['m','9 · Outlaw Hideout','The Lonesome Rider','Kaazoom'],
 ['m','Mad Dog McCrae','Old Film Ragtime','MickeysCat'],
 ['m','Long Rifle Lou','Shadows of the High Sierra','Kaazoom'],
 ['m','Silas Crow','Blood Moon over Brimstone','Kaazoom'],
 ['m','Deputy Dunn','Dark Western','Roy Bush Band'],
 ['m','Cattle Baron Hoss','Cowboy Funny Hill Running','SoundtrackLegends'],
 ['m','The Conductor','Cowboy Western Background','SoulfulJamTracks'],
 ['m','Lily the Card Sharp','Bad Luck Girl (Instrumental)','Roots and Recognition'],
 ['m','Pinhead Larry','Cowboy Psy-Trance','Diogo da Silva Simões'],
 ['m','Dirty Dan','Cowboy Riddim','Splasher!'],
 ['m','Shooting Range','Printers Alley','Roots and Recognition'],
 ['m','Range trials and Chico','Cowboy in Space','Kaazoom'],
 ['m','5 Cent Shop','Lafayette St.','Roots and Recognition'],
 ['m','Victory','Western Cowboy Western Music','Hitslab'],
 ['m','Defeat','Western Cowboy Duel','Tunetank'],
 ['m','The ending','The Dust and the Divide','Kaazoom'],
 ['m','These credits','Nunchaku Sunset','Speedy The Spider'],
 ['gap',40],
 ['h','Special thanks'],['n','Everyone who rode into Dry Gulch'],['gap',60],
 ['big','Thanks for playing!'],['gap',30],['s','Dry Gulch is safe… for now.']];
function creditsHeight(){let h=0;for(const c of CREDITS)h+=c[0]==='gap'?c[1]:c[0]==='logo'?90:c[0]==='big'?54:c[0]==='m'?44:c[0]==='h'?24:c[0]==='s'?24:32;return h}
function creditsStart(){const E=ENDING;if(!E)return;E.scene=4;E.ct0=performance.now();E.cT=0;try{musicPlay(CREDITS_SONG)}catch(e){}}
function creditsLen(){try{if(MUS.el&&MUS.cur===CREDITS_SONG&&isFinite(MUS.el.duration)&&MUS.el.duration>30)return MUS.el.duration}catch(e){}return CREDITS_LEN}
function creditsTime(){const E=ENDING;try{if(MUS.el&&MUS.cur===CREDITS_SONG&&MUS.el.currentTime>0)return Math.max(E.cT,MUS.el.currentTime)}catch(e){}return E.cT}
function creditsEnd(){const E=ENDING;if(!E)return;try{musicStop(1.2)}catch(e){}if(E.debug)MODE='debug';else{MODE='menu';G=null;ENDING=null}}
function drawCredits(g){const E=ENDING,len=creditsLen(),t=creditsTime(),total=creditsHeight(),y0=H+10-Math.min(1,t/len)*(total+H/2-40);
 g.fillStyle='#1c120a';g.fillRect(0,0,W,H);const grd=g.createLinearGradient(0,0,0,H);grd.addColorStop(0,'rgba(242,140,60,0.18)');grd.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=grd;g.fillRect(0,0,W,H);
 let y=y0;for(const c of CREDITS){const k=c[0];if(k==='gap'){y+=c[1];continue}
  if(y>-80&&y<H+80){if(k==='logo')outlined(g,c[1],480,y+40,54,'#f2c94c');else if(k==='big')outlined(g,c[1],480,y+26,34,'#f2c94c');else if(k==='h')sans(g,c[1].toUpperCase(),480,y+12,12,'#c9a46a','center',800);
   else if(k==='n')txt(g,c[1],480,y+16,24,'#fff8ec');else if(k==='s')sans(g,c[1],480,y+12,14,'#f6e7c8','center',600);
   else if(k==='m'){sans(g,c[1],460,y+12,13,'#c9a46a','right',700);txt(g,c[2],500,y+12,19,'#fff8ec','left');sans(g,c[3],500,y+32,12,'#f6e7c8','left',600)}}
  y+=k==='logo'?90:k==='big'?54:k==='m'?44:k==='h'?24:k==='s'?24:32}
 const fade=(a,b)=>{const gg=g.createLinearGradient(0,a,0,b);gg.addColorStop(0,'#1c120a');gg.addColorStop(1,'rgba(28,18,10,0)');return gg};g.fillStyle=fade(0,60);g.fillRect(0,0,W,60);
 g.save();g.translate(0,H);g.scale(1,-1);g.fillStyle=fade(0,60);g.fillRect(0,0,W,60);g.restore();
 button(g,850,488,96,36,'Skip',creditsEnd,{size:15});if(t>=len-0.05)creditsEnd()}
PIPES.updEnding.around('067_ending-credits-approved-dec-15#138',6738,function(_u,rdt){const E=ENDING;if(E&&E.scene===4){E.cT+=rdt;return}return _u(rdt)});
PIPES.drawEnding.around('067_ending-credits-approved-dec-15#139',6739,function(_d,g){const E=ENDING;if(E&&E.scene===4){drawCredits(g);return}_d(g)});
PIPES.screenTrack.around('067_ending-credits-approved-dec-15#140',6740,function(_st){if(MODE==='ending'&&ENDING&&ENDING.scene===4)return CREDITS_SONG;return _st()});
if(window.__TESTMODE)Object.assign(window.__DGX,{creditsStart,creditsEnd,CREDITS,creditsHeight});


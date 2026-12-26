/* ---------- Languages (step 1): picker, string tables and one translation hook ----------
   Every word the game draws goes through the canvas text calls, so translating happens there in one place: tr(text).
   English is the key. Tables stay empty until the text is frozen near launch; until then other languages show "coming soon".
   Characters the Rye font doesn't have (Chinese, Japanese, Korean, Cyrillic) fall back to the device's own fonts automatically. */
const LANGS=[['en','English'],['zh','简体中文','Simplified Chinese'],['ru','Русский','Russian'],['ja','日本語','Japanese'],['ko','한국어','Korean'],['de','Deutsch','German'],['pt','Português (Brasil)','Portuguese'],['es','Español','Spanish']];
// I18N[code] = {exact:{'English text':'translation'}, pat:[[/regex with numbers/, 'translation with $1']]}
const I18N={zh:{exact:{},pat:[]},ru:{exact:{},pat:[]},ja:{exact:{},pat:[]},ko:{exact:{},pat:[]},de:{exact:{},pat:[]},pt:{exact:{},pat:[]},es:{exact:{},pat:[]}};
/** Is a language ready (English, the test layout, or at least 50 translated lines)? curLang = the language in use (English until yours is ready). */
function langReady(c){if(c==='en'||c==='xx')return true;const t=I18N[c];return!!t&&Object.keys(t.exact).length>50}
function curLang(){const c=SAVE&&SAVE.settings&&SAVE.settings.lang;return c&&(langReady(c)||(c==='xx'&&DBG.unlocked))?c:'en'}
// pseudo-language for testing layouts (debug only): accents and about 35% longer, so boxes that will overflow in German show up now
function pseudo(s){const m={a:'á',e:'ë',i:'ï',o:'ö',u:'ü',A:'Å',E:'É',O:'Ø',c:'ç',n:'ñ'};let o='';for(const ch of s)o+=m[ch]||ch;return'['+o+' '+'~'.repeat(Math.ceil(s.length*0.3))+']'}
/** TRSEEN = every line of text seen while recording; TRREC = recording now. */
const TRSEEN=new Set();
let TRREC=false;
/** Translates one line: an exact match from the table, else a pattern (for lines with numbers in them), else the English. */
function tr(s){if(typeof s!=='string'||!s)return s;if(TRREC&&/[A-Za-z]{2}/.test(s))TRSEEN.add(s);const c=curLang();if(c==='en')return s;if(c==='xx')return pseudo(s);
 const T=I18N[c];if(T.exact[s]!=null)return T.exact[s];for(const[re,rep]of T.pat)if(re.test(s))return s.replace(re,rep);return s}
// HOW IT TRANSLATES EVERYTHING IN ONE PLACE: the browser's own text-drawing functions are wrapped so every piece of text passes through tr() first.
{const P=CanvasRenderingContext2D.prototype,fT=P.fillText,sT=P.strokeText,mT=P.measureText;
 P.fillText=function(t,...a){return fT.call(this,tr(t),...a)};P.strokeText=function(t,...a){return sT.call(this,tr(t),...a)};P.measureText=function(t){return mT.call(this,tr(t))}}
// collect every line of text the game shows (for the translators): TMO_TEXT.start(), play through, then TMO_TEXT.copy()
window.TMO_TEXT={start(){TRREC=true;return'recording'},stop(){TRREC=false;return TRSEEN.size+' lines'},list(){return[...TRSEEN].sort()},copy(){const t=JSON.stringify([...TRSEEN].sort(),null,1);try{navigator.clipboard.writeText(t)}catch(e){}return TRSEEN.size+' lines copied'}};

/* ---- the picker, in Settings ---- */
let LANGPICK=false;
/** The rows of the language picker (plus the test layout in debug). LANGPICK = the picker is open. */
function langRows(){const L=LANGS.slice();if(DBG.unlocked)L.push(['xx','Test layout (long text)','debug']);return L}
// Adds the Language row to Settings, and draws the picker when open (languages not ready say "coming soon").
PIPES.drawSettings.around('054_languages-step-1-picker-string-tables-an#67',5467,function(_ds,g){_ds(g);
  const cur=curLang(),name=(langRows().find(l=>l[0]===cur)||LANGS[0])[1];
  sans(g,'Language',SRX,330,15,'#4a2c14','left',800);sans(g,name,SRX,350,12,'#7a5a3a','left',700);
  rr(g,SRX+SRW-96,316,96,30,15);g.fillStyle='#fff8ec';g.fill();g.lineWidth=2;g.strokeStyle='#7a4b22';g.stroke();sans(g,'Change ▸',SRX+SRW-48,331,13,'#4a2c14','center',800);
  if(!LANGPICK)return;
  g.fillStyle='rgba(20,10,4,0.55)';g.fillRect(0,0,W,H);const R=langRows(),h=70+R.length*38,y0=(H-h)/2;rr(g,300,y0,360,h,18);g.fillStyle='#f6ecd2';g.fill();g.lineWidth=4;g.strokeStyle='#7a4b22';g.stroke();
  txt(g,'Language',480,y0+30,22,'#4a2c14');
  R.forEach(([c,nat,en],i)=>{const y=y0+56+i*38,ok=langReady(c)||c==='xx',on=c===cur;rr(g,320,y,320,32,10);g.fillStyle=on?'#f2c94c':ok?'#fff8ec':'#e9dcc2';g.fill();g.lineWidth=on?3:1.5;g.strokeStyle='#7a4b22';g.stroke();
   g.save();g.font='800 15px system-ui,-apple-system,Segoe UI,sans-serif';g.textAlign='left';g.textBaseline='middle';g.fillStyle=ok?'#3a2414':'#9a8a74';
   // native names are drawn without translation
   TRLOCK=true;g.fillText(nat,336,y+16);TRLOCK=false;g.restore();
   sans(g,ok?(on?'✓':''):'coming soon',624,y+16,12,ok?'#2e6b2e':'#9a8a74','right',700)})});
/** TRLOCK = switch translation off for a moment (e.g. so language names show in their own language). */
let TRLOCK=false;
{const _tr=tr;tr=function(s){return TRLOCK?s:_tr(s)}}
// Clicks in Settings: open the picker, pick a language, close.
PIPES.settingsPress.around('054_languages-step-1-picker-string-tables-an#68',5468,function(_sp,x,y){
  if(LANGPICK){const R=langRows(),h=70+R.length*38,y0=(H-h)/2;R.forEach(([c],i)=>{const yy=y0+56+i*38;if(x>=320&&x<=640&&y>=yy&&y<=yy+32){if(langReady(c)||c==='xx'){SAVE.settings.lang=c;persist();SFX.click()}}});LANGPICK=false;return true}
  if(x>=SRX+SRW-96&&x<=SRX+SRW&&y>=316&&y<=346){LANGPICK=true;SFX.click();return true}
  return _sp(x,y)});
// Give the automated tests access to these.
if(window.__TESTMODE)Object.assign(window.__DGX,{tr,LANGS,I18N,get LANGPICK(){return LANGPICK},curLang});


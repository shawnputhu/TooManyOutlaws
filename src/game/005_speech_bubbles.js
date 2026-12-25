/* ---------- Speech bubbles: one shape for the whole game (Dec 25) ----------
   The bubble and its pointer are one outline with no seam where they meet. The outline is stroked first at twice the
   border width, then the body and the pointer are filled on top; the pointer reaches into the body, so nothing of the
   border shows between them. Text in bubbles uses the Western font (Rye). */
const SPEECH_FONT=()=>RYE;
/** Draws a bubble body (x,y,w,h, corner r) with a pointer from base points a,b to tip p. Colours: fill, border, border width. */
function speechShape(g,x,y,w,h,r,a,b,p,fill,line,lw){g.save();g.lineJoin='round';g.lineCap='round';
 const body=()=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
 const cx=x+w/2,cy=y+h/2,inn=q=>{const dx=cx-q[0],dy=cy-q[1],d=Math.hypot(dx,dy)||1,k=Math.min(10,d*0.5);return[q[0]+dx/d*k,q[1]+dy/d*k]};
 const tail=deep=>{const A=deep?inn(a):a,B=deep?inn(b):b;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(p[0],p[1]);g.lineTo(B[0],B[1]);g.closePath()};
 g.strokeStyle=line;g.lineWidth=lw*2;body();g.stroke();if(p){tail(false);g.stroke()}
 g.fillStyle=fill;body();g.fill();if(p){tail(true);g.fill()}g.restore()}
/** Pointer base points for a bubble at (x,y,w,h) pointing at (tx,ty): on the side facing the target. Returns [a,b,p] or null. */
function speechTail(x,y,w,h,tx,ty,half,maxLen,minLen){minLen=minLen==null?24:minLen;if(tx==null)return null;half=half||12;maxLen=maxLen||60;let a,b,p;
 if(ty>=y+h){const bx=Math.max(x+20+half,Math.min(x+w-20-half,tx));a=[bx-half,y+h];b=[bx+half,y+h];p=[bx+(tx-bx)*0.5,Math.min(ty,y+h+maxLen)]}
 else if(ty<=y){const bx=Math.max(x+20+half,Math.min(x+w-20-half,tx));a=[bx-half,y];b=[bx+half,y];p=[bx+(tx-bx)*0.5,Math.max(ty,y-maxLen)]}
 else if(tx<x){const by=Math.max(y+14+half*0.8,Math.min(y+h-14-half*0.8,ty));a=[x,by-half*0.8];b=[x,by+half*0.8];p=[Math.max(tx,x-maxLen),by]}
 else{const by=Math.max(y+14+half*0.8,Math.min(y+h-14-half*0.8,ty));a=[x+w,by-half*0.8];b=[x+w,by+half*0.8];p=[Math.min(tx,x+w+maxLen),by]}
 const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(Math.hypot(p[0]-mx,p[1]-my)<minLen){const ux=a[0]===b[0]?(a[0]===x?-1:1):0,uy=a[1]===b[1]?(a[1]===y?-1:1):0;p=[mx+ux*minLen+(p[0]-mx)*0.3*(ux?0:1),my+uy*minLen+(p[1]-my)*0.3*(uy?0:1)]}
 return[a,b,p]}
/** Wraps text to a pixel width in the bubble font. */
function speechWrap(g,t,mw,size){g.font=`${size}px ${SPEECH_FONT()}`;const o=[];let c='';for(const w_ of String(t).split(' ')){const n=c?c+' '+w_:w_;if(g.measureText(n).width>mw&&c){o.push(c);c=w_}else c=n}if(c)o.push(c);return o}
/** A whole bubble: body, pointer toward (tx,ty), the lines in the Western font; typed = characters shown so far (optional). */
function speechBubble(g,x,y,w,h,tx,ty,lines,size,o){o=o||{};const T=speechTail(x,y,w,h,tx,ty,o.half,o.maxLen,o.minLen);speechShape(g,x,y,w,h,o.r||14,T&&T[0],T&&T[1],T&&T[2],o.fill||'#fff8ec',o.line||'#7a4b22',o.lw||3);
 const lh=size+7;let yy=(o.textY!=null?o.textY:y+h/2-(lines.length-1)*lh/2)+1,left=o.typed==null?1e9:o.typed;
 for(const ln of lines){const s=left>=ln.length?ln:ln.slice(0,Math.max(0,left));left-=ln.length+1;txt(g,s,x+w/2-(o.next?8:0),yy,size,o.col||'#3a2414','center');yy+=lh}
 if(o.next){const bob=Math.round(Math.abs(Math.sin(performance.now()/200))*4),ax=x+w-24,ay=y+h-18+bob;const P_=[[0,0,9],[1,1,7],[2,2,5],[3,3,3],[4,4,1]];g.fillStyle='#e08a2b';for(const [dy,dx,ww] of P_)g.fillRect(ax+dx*2-9,ay+dy*2-4,ww*2,2);g.fillStyle='#7a4b22';g.fillRect(ax-9,ay-6,18,2)}}

// Too Many Outlaws service worker: game files cached for offline play, always checks for a newer game when online.
const V='dg-20261211-1553',CORE=["./", "index.html", "manifest.webmanifest", "fonts/rye.woff2", "tmo-icon-192.png", "tmo-icon-512.png", "tmo-icon-maskable-512.png", "tmo-apple-touch-icon.png", "tmo-favicon.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dg-')&&k!==V&&k!=='dg-audio').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.includes('/audio/')){ // music: cache once, play offline after
  e.respondWith(caches.open('dg-audio').then(c=>c.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&res.status===200)c.put(r,res.clone());return res}))));return}
 if(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')){ // the game itself: newest when online, cached when offline
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r)))});

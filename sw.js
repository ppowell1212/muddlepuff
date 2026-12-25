// Muddlepuff offline copy. Every game on this address has its own cache prefix: only ever touch 'muddlepuff-'.
const CACHE='muddlepuff-v1',FILES=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('muddlepuff-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
  if(q.mode==='navigate'){ // newest version when online, saved copy when offline or slow
    const saved=()=>caches.open(CACHE).then(c=>c.match('index.html'));
    const net=fetch(q,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;const k=r.clone();caches.open(CACHE).then(c=>c.put('index.html',k));return r});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>saved().then(r=>r||net)));return}
  e.respondWith(caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true})).then(r=>r||fetch(q)))});

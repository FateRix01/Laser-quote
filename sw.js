const C='lq-v7';
const FILES=['./','index.html','manifest.json'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 /* delete only this app's old caches */
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lq-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 const cache=caches.open(C);
 const hit=cache.then(c=>c.match(e.request));
 /* check the server for a newer copy */
 const net=fetch(e.request,{cache:'no-cache'});
 const saved=net.then(r=>{if(r&&r.ok){const copy=r.clone();return cache.then(c=>c.put(e.request,copy))}}).catch(()=>{});
 e.respondWith(hit.then(h=>h||net));
 /* keep the worker running until the newer copy is saved */
 e.waitUntil(saved);
});

// Offline support: use the network when it answers quickly, otherwise the saved copy.
const CACHE='catchwork-1';
const FILES=['./','play/','play/game.css','play/game.js','puzzle.js','quilt.css','site.css','site.js','manifest.webmanifest','brand/icon.svg','brand/logo.svg','icons/icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('catchwork-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!font&&u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(CACHE),old=await c.match(r,{ignoreSearch:!font});
    if(font&&old)return old;
    const net=fetch(r).then(a=>{if(a.ok||a.type==='opaque')c.put(r,a.clone());return a});
    if(!old)return net;
    net.catch(()=>{});
    return Promise.race([net,new Promise(done=>setTimeout(done,2500,old))]).catch(()=>old)})())});

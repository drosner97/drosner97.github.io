// Lets mp3.html open without a connection. Touches no other page on the site.
const CACHE='mp3-player-1',FILES=['mp3.html','mp3-icon.png'].map(f=>new URL(f,self.location).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mp3-player-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const url=e.request.url.split(/[?#]/)[0];
  if(e.request.method!=='GET'||!FILES.includes(url))return;
  const fresh=fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(CACHE)).put(url,r.clone());return r});
  e.respondWith(caches.match(url).then(hit=>hit||fresh));
  e.waitUntil(fresh.catch(()=>{}));
});

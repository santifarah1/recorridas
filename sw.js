/* Permite abrir la app sin señal. Primero busca la versión nueva; si no hay internet, usa la guardada. */
const C='recorrida-v2',F=['./','manifest.webmanifest','icono-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('recorrida-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const k=e.request.mode==='navigate'?'./':e.request;
  const red=fetch(e.request).then(r=>{if(r.ok&&!r.redirected){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(k,x)))}return r});
  const espera=new Promise(ok=>setTimeout(ok,4000)).then(()=>caches.match(k)).then(r=>r||red);
  e.respondWith(Promise.race([red,espera]).catch(()=>caches.match(k)).then(r=>r||Response.error()));
});

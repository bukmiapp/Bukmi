const C="bukmi-v67",F=["./","index.html","app.js","resumen.js","mp4-muxer.js","juegos.js","social.js","config.js","logo.png","mascota.png","celebra.png","duerme.png","icon-192.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;
 e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});

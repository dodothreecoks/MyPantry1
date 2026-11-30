const C='mypantry-v110-admin-382';
const A=['./index.html','./cloud.js?v=110','./shared.js?v=107','./notifications.js?v=56','./manifest.webmanifest','./icon-192.png','./icon-512.png','./recipe-sources.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mypantry-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const root=new URL('./',self.location.href);if(!u.href.startsWith(root.href))return;if(e.request.mode==='navigate'){e.respondWith(caches.open(C).then(c=>c.match('./index.html')).then(r=>r||fetch(e.request)));return;}if(A.some(a=>new URL(a,root).href===u.href)){e.respondWith(caches.open(C).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));}});

self.addEventListener('notificationclick',e=>{if(!e.notification.data?.mypantryLocalTest)return;e.notification.close();const url=new URL('./',self.location.href).href;e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{const c=cs.find(c=>c.url.startsWith(url));return c?c.focus():self.clients.openWindow(url)}));});

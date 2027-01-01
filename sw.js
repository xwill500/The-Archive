const CACHE='the-archive-shell-v0.3.2';
const assets=['./','./index.html','./styles.css?v=032','./manifest.webmanifest','./js/launch.js?v=032','./js/app.js?v=032','./js/model.js?v=032','./js/history.js?v=032','./js/store.js?v=032','./js/icons.js?v=032','./js/editor.js?v=032','./js/sync.js?v=032','./js/permissions.js?v=032','./js/migration.js?v=032','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('the-archive-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}if(assets.some(a=>new URL(a,self.registration.scope).href===u.href))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});

self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});

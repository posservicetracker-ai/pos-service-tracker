// KILLER Service Worker - POS Service Tracker
// Purpose: remove the old installed service worker and delete ALL its caches,
// so the phone stops showing the old cached landing page.
// Upload this as service-worker.js, open the site once, then replace it with
// the real service worker (or leave this one - it passes everything to network).
self.addEventListener('install', function(e){
  self.skipWaiting();
});
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).then(function(){
      return self.clients.claim();
    })
  );
});
self.addEventListener('fetch', function(e){
  // Pass everything straight to the network - serve nothing from cache.
  e.respondWith(fetch(e.request));
});

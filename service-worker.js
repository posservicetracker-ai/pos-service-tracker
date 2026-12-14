// Service Worker - POS Service Tracker - caches segmented files for offline
const CACHE='pos-service-tracker-v4-profit-autofit-agent';
const CORE=[
  './','./index.html','./manifest.json','./app-logo.jpg',
  './core/01-persistence.js','./core/02-balance-engine.js','./core/03-charge-rules.js','./core/04-backup-manager.js','./core/05-error-boundary.js','./core/06-offline-manager.js',
  './features/07-welcome-ui.js','./features/08-dashboard.js','./features/09-transactions.js','./features/10-reports.js','./features/11-settings.js','./features/12-guide.js','./features/13-trial-referral-paystack.js','./features/14-install-sw.js'
];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const req=e.request; if(req.url.includes('paystack')){ e.respondWith(fetch(req).catch(()=>caches.match(req))); return; } // FIX: HTML/JS are network-first - a cache-first SW served old files forever after upload.
    if(req.destination==='document' || req.url.endsWith('.js') || req.url.endsWith('.html')){ e.respondWith(fetch(req).then(r=>{ const c=r.clone(); caches.open(CACHE).then(ca=>ca.put(req,c)); return r; }).catch(()=>caches.match(req))); return; }
    e.respondWith(caches.match(req).then(c=>c||fetch(req).catch(()=>caches.match('./index.html')))); });

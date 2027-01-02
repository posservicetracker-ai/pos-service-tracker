// Service Worker - POS Service Tracker - network-first for app files, cache fallback offline
const CACHE='pos-service-tracker-v35-analytics';
const CORE=[
  './','./index.html','./app.html','./manifest.json','./app-logo.jpg',
  './core/01-persistence.js','./core/02-balance-engine.js','./core/03-charge-rules.js','./core/04-backup-manager.js','./core/05-error-boundary.js','./core/06-offline-manager.js',
  './features/07-welcome-ui.js','./features/08-dashboard.js','./features/09-transactions.js','./features/10-reports.js','./features/11-settings.js','./features/12-guide.js','./features/13-trial-referral-paystack.js','./features/14-install-sw.js','./features/15-expenses.js','./features/17-failed.js','./features/18-analytics.js','./version.json'
];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  if(req.url.includes('paystack')||req.url.includes('script.google.com')){ e.respondWith(fetch(req)); return; }
  // Network-first: always get latest app files when online, fall back to cache offline.
  e.respondWith(fetch(req).then(res=>{
    const copy=res.clone();
    caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});
    return res;
  }).catch(()=>caches.match(req).then(c=>c||caches.match('./index.html'))));
});

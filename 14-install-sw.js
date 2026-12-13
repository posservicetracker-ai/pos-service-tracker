
 // FEATURE 14: PWA Install + Service Worker offline first + Cache
 (function(){
  try{
    // Install prompt is owned by 06 OfflineManager - it sets window.deferredPrompt and window.installApp(). 14 does not capture it again, to avoid two handlers.
    window.addEventListener('appinstalled',()=>{ console.log('App installed'); try{ localStorage.setItem('pos_installed','true'); }catch(e){} });
    if('serviceWorker' in navigator && location.protocol!=='file:'){
      window.addEventListener('load',()=>{
        navigator.serviceWorker.register('./service-worker.js').then(r=>console.log('Service worker ready',r.scope)).catch(e=>console.log('SW skip isolated - app continues',e));
      });
    }
    console.log('[Feature 14] Install & Service Worker ready');
  }catch(e){ console.warn('Feature 14 isolated', e); }
})();

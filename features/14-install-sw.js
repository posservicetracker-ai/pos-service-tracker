
 // FEATURE 14: PWA Install + Service Worker offline first + Cache + GitHub Pages .nojekyll + Play Store
 (function(){
  try{
    let deferredPrompt=null;
    window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); deferredPrompt=e; window.deferredPrompt=e; console.log('Install prompt ready - 14 providers'); });
    window.addEventListener('appinstalled',()=>{ console.log('App installed - Play Store core'); try{ localStorage.setItem('pos_installed','true'); }catch(e){} });
    if('serviceWorker' in navigator && location.protocol!=='file:'){
      window.addEventListener('load',()=>{
        navigator.serviceWorker.register('./service-worker.js').then(r=>console.log('SW ready - maintaining file structures',r.scope)).catch(e=>console.log('SW skip isolated - app continues',e));
      });
    }
    console.log('[Feature 14] Install & SW Play Store + GitHub Pages ready - Maintaining existing file structures');
  }catch(e){ console.warn('Feature 14 isolated', e); }
})();

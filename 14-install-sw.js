
 // FEATURE 14: PWA Install + Service Worker + Check for Update
 (function(){
  window.PST_VERSION='2.16';
  function banner(msg){
    if(document.getElementById('pst-update-banner'))return;
    const d=document.createElement('div');d.id='pst-update-banner';
    d.style.cssText='position:fixed;left:12px;right:12px;bottom:84px;z-index:9999;background:#0f172a;color:#fff;border:2px solid #f59e0b;border-radius:16px;padding:16px;box-shadow:0 12px 30px rgba(0,0,0,.35);font-family:system-ui';
    d.innerHTML='<b style="color:#fbbf24;font-size:17px">🔄 New update available</b><p style="margin:8px 0">'+msg+'</p><p style="margin:8px 0;color:#cbd5e1;font-size:13px">Your records, balances, trial and paid access will not be cleared.</p><button id="pst-update-now" style="width:100%;padding:14px;border:0;border-radius:12px;background:#f59e0b;font-weight:800;font-size:16px;cursor:pointer">Update Now</button><button id="pst-update-later" style="width:100%;padding:11px;margin-top:8px;border:1px solid #475569;border-radius:12px;background:transparent;color:#fff;font-weight:700;cursor:pointer">Later</button>';
    document.body.appendChild(d);
    document.getElementById('pst-update-later').onclick=()=>d.remove();
    document.getElementById('pst-update-now').onclick=async()=>{
      try{ if('caches' in window){ const ks=await caches.keys(); await Promise.all(ks.map(k=>caches.delete(k))); } }catch(e){}
      try{ const r=await navigator.serviceWorker.getRegistration(); if(r) await r.update(); }catch(e){}
      location.replace(location.pathname+'?updated='+Date.now());
    };
  }
  window.checkForUpdate=async function(manual){
    if(!navigator.onLine){ if(manual)alert('You are offline.\n\nConnect to internet, then tap Check for Update again.\n\nYour records are safe.'); return; }
    try{
      const res=await fetch('./version.json?check='+Date.now(),{cache:'no-store'});
      if(!res.ok)throw new Error('no version file');
      const v=await res.json();
      if(String(v.version)!==window.PST_VERSION){ banner(v.notes||('Version '+v.version+' is ready.')); }
      else if(manual)alert('✅ You are up to date.\n\nPOS Service Tracker version '+window.PST_VERSION);
    }catch(e){ if(manual)alert('Could not check for update now. Check internet and try again.\n\nYour records are safe.'); }
  };
  try{
    window.addEventListener('appinstalled',()=>{try{localStorage.setItem('pos_installed','true')}catch(e){}});
    if('serviceWorker' in navigator && location.protocol!=='file:'){
      window.addEventListener('load',()=>{
        navigator.serviceWorker.register('./service-worker.js').then(r=>{console.log('Service worker ready',r.scope);r.update().catch(()=>{});}).catch(e=>console.log('SW skip isolated',e));
        setTimeout(()=>window.checkForUpdate(false),2500);
      });
    }
  }catch(e){console.warn('Feature 14 isolated',e)}
 })();


 // CORE 06: Offline Manager + Install + Low Battery + Service Worker + Paystack deferred
 const OfflineManager = {
  init(){
    const updateBadge=()=>{
      const badge=document.getElementById('offline-badge');
      if(!badge) return;
      if(navigator.onLine){ badge.textContent='● Online • Preview - Paid App'; badge.className='offline-no'; }
      else{ badge.textContent='● Offline Mode - All 15 Providers Work'; badge.className='offline-yes'; }
    };
    window.addEventListener('online',updateBadge); window.addEventListener('offline',updateBadge); updateBadge();
    let deferredPrompt=null;
    window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); deferredPrompt=e; window.deferredPrompt=e; });
    window.installApp=()=>{ if(deferredPrompt){ deferredPrompt.prompt(); } else { alert('Tap browser menu > Add to Home Screen / Install - Play Store version installs automatically'); } };
    if('getBattery' in navigator){
      navigator.getBattery().then(bat=>{
        const check=()=>{
          if(bat.level<0.2){
            const toast=document.createElement('div');
            toast.style.cssText='position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#dc2626;color:#fff;padding:10px 16px;border-radius:12px;font-size:13px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,0.3)';
            toast.textContent='⚠️ Low battery '+Math.round(bat.level*100)+'% - Transactions auto-saved to emergency backup';
            document.body.appendChild(toast); setTimeout(()=>toast.remove(),4000);
            try{ const cur=localStorage.getItem('pos_v11_session_tx'); if(cur) localStorage.setItem('pos_loss_tx_emergency', cur); }catch(e){}
          }
        };
        bat.addEventListener('levelchange',check);
        check();
      }).catch(()=>{});
    }
    console.log('[Core 06] Offline + Install + LowBattery + Paystack deferred ready - Paid app');
  },
  loadPaystackIfNeeded(){
    if(document.getElementById('paystack-script')) return Promise.resolve(window.PaystackPop);
    return new Promise(res=>{
      if(!navigator.onLine){ console.log('Offline - Paystack deferred - app continues'); res(null); return; }
      const s=document.createElement('script'); s.id='paystack-script'; s.src='https://js.paystack.co/v1/inline.js';
      s.onload=()=>res(window.PaystackPop); s.onerror=()=>{ console.warn('Paystack offline fail but app continues - not scamming'); res(null); };
      document.head.appendChild(s);
    });
  }
};
window.OfflineManager = OfflineManager;

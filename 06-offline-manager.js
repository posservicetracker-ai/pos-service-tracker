
 // CORE 06: Offline Manager + Install + Low Battery + Service Worker + Paystack deferred
 const OfflineManager = {
  init(){
    const updateBadge=()=>{
      const badge=document.getElementById('offline-badge');
      if(!badge) return;
      if(navigator.onLine){ badge.textContent='● Online'; badge.className='offline-no'; }
      else{ badge.textContent='● Offline'; badge.className='offline-yes'; }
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
    console.log('[Core 06] Offline + Install + LowBattery + Paystack deferred ready - ');
  },
  loadPaystackIfNeeded(){
    if(document.getElementById('paystack-script')) return Promise.resolve(window.PaystackPop);
    return new Promise(res=>{
      if(!navigator.onLine){ console.log('Offline - Paystack deferred - app continues'); res(null); return; }
      const s=document.createElement('script'); s.id='paystack-script'; s.src='https://js.paystack.co/v1/inline.js';
      s.onload=()=>res(window.PaystackPop); s.onerror=()=>{ console.warn('Paystack offline - app continues offline'); res(null); };
      document.head.appendChild(s);
    });
  }
};
window.OfflineManager = OfflineManager;
    // SUDDEN SHUTDOWN: auto-save on close / hide / switch app - no data loss
    const autoSaveNow=()=>{ try{ const s=window._appState||{}; // FIX: never wipe good data with an empty close/hide save. If _appState was never set (or is empty) do NOTHING.
      if(!s || (!s.transactions?.length && !(s.opening?.cash||s.opening?.efloat) && !s.current?.cash && !s.current?.efloat)) return; const payload={opening:s.opening, transactions:s.transactions, current:s.current, shop:s.shop}; try{ localStorage.setItem('pos_loss_tx_emergency', JSON.stringify(s.transactions||[]).slice(0,500000)); }catch(e){} try{ if(window.BackupManager) BackupManager.save(payload); }catch(e){} try{ if(window.Persistence) Persistence.save('pos_transactions', s.transactions||[]); }catch(e){} }catch(e){} };
    window.addEventListener('beforeunload', autoSaveNow);
    window.addEventListener('pagehide', autoSaveNow);
    document.addEventListener('visibilitychange', ()=>{ if(document.hidden) autoSaveNow(); });
    // HIDE SCREEN: when app goes to background / screen locks, hide balances for privacy
    const showHideScreen=()=>{ if(document.getElementById('privacy-overlay')) return; const o=document.createElement('div'); o.id='privacy-overlay'; o.style.cssText='position:fixed;inset:0;background:#ffffff;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center'; o.innerHTML='<div style="font-size:48px">🔒</div><b style="font-size:20px;color:#0f172a">POS Service Tracker</b><p style="color:#64748b;font-size:14px">Balances hidden for privacy.<br>Tap to continue.</p><button style="padding:14px 28px;background:#f59e0b;border:0;border-radius:9999px;font-weight:700;font-size:15px;cursor:pointer">Tap to Continue</button>'; o.querySelector('button').onclick=()=>o.remove(); o.onclick=()=>o.remove(); document.body.appendChild(o); };
    document.addEventListener('visibilitychange', ()=>{ if(document.hidden) showHideScreen(); });
    window.addEventListener('blur', ()=>{ /* do not auto-hide on blur - only on hidden, to avoid hiding on popup */ });

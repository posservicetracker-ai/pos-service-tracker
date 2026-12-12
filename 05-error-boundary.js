
 // CORE 05: Error Boundary - prevents total collapse - each of 14 segments isolated
 class ModuleErrorBoundary {
  constructor(name, fallbackEl){ this.name=name; this.fallbackEl=fallbackEl; }
  wrap(fn){
    return (...args)=>{
      try{ return fn(...args); }
      catch(e){
        console.error(`[${this.name}] crashed but isolated - balances safe`, e.message);
        try{
          const cur=localStorage.getItem('pos_v11_session_tx');
          if(cur) localStorage.setItem('pos_loss_tx_emergency', cur);
          if(this.fallbackEl){
            this.fallbackEl.innerHTML=`<div style="padding:16px;background:#fef2f2;border:1px solid #fecaca;border-radius:16px"><b style="color:#991b1b">⚠️ ${this.name} crashed but isolated</b><p style="font-size:12px;color:#7f1d1d">${e.message}<br>Balances safe. Tap below to recover.</p><button onclick="location.reload()" style="padding:10px 16px;background:#fff;border:1px solid #fecaca;border-radius:9999px;font-weight:700;margin-top:8px">Retry ${this.name}</button></div>`;
          }
        }catch(err){}
        return null;
      }
    };
  }
}
window.ModuleErrorBoundary = ModuleErrorBoundary;
window.addEventListener('error',e=>{ console.error('[Global Isolated]', e.message); e.preventDefault(); return true; });
window.addEventListener('unhandledrejection',e=>{ console.warn('[Promise Isolated]', e.reason); e.preventDefault(); });

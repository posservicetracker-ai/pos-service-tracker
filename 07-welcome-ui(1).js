
 // FEATURE 07: Welcome UI - WITH REAL LOGO ICON - Paid app not scamming
 window.WelcomeUI = {
  render(container){
    try{
      container.innerHTML=`
        <div style="min-height:100vh;background:linear-gradient(180deg,#1e1b4b,#312e81);display:flex;align-items:center;justify-content:center;padding:20px">
          <div style="background:rgba(255,255,255,0.08);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.1);border-radius:32px;padding:28px;max-width:380px;width:100%;text-align:center">
            <div style="width:120px;height:120px;margin:0 auto;background:radial-gradient(circle at 30% 30%,#1a1a3a,#0a0a2a);border-radius:24px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 32px rgba(251,191,36,0.5);border:1px solid rgba(251,191,36,0.3);overflow:hidden">
              <img src="./logo.jpg" alt="POS Logo" style="width:100%;height:100%;object-fit:cover;border-radius:24px"/>
            </div>
            <h1 style="color:#fff;font-size:28px;font-weight:800;margin:20px 0 8px">POS Service Tracker</h1>
            <p style="color:#c7d2fe;font-size:13px;line-height:1.5">The only tracker that survives shutdown • Restores transactions & balances • Automated Stamp Duty and VAT</p>
            <div style="margin:16px 0;background:rgba(0,0,0,0.2);border-radius:16px;padding:12px;text-align:left">
              <div style="display:flex;gap:8px;margin-bottom:8px"><span style="color:#4ade80">✓</span><span style="color:#e0e7ff;font-size:12px"><b>CBN Compliant • Accurate Profit</b><br>Profit = Agent Charge − Service Charge − VAT 7.5% − Stamp. CBN: ≥₦20,000 → ₦100 flat. Effective Apr 1 2026</span></div>
              <div style="display:flex;gap:8px;margin-bottom:8px"><span style="color:#4ade80">✓</span><span style="color:#e0e7ff;font-size:12px"><b>15 POS Providers</b><br>${ChargeRules.PROVIDERS.join(', ')}</span></div>
              <div style="display:flex;gap:8px;margin-bottom:8px"><span style="color:#4ade80">✓</span><span style="color:#e0e7ff;font-size:12px"><b>11 Transaction Types</b><br>${ChargeRules.TRANSACTION_TYPES.join(', ')}</span></div>
              <div style="display:flex;gap:8px;margin-bottom:8px"><span style="color:#4ade80">✓</span><span style="color:#e0e7ff;font-size:12px"><b>Loss Protection • Triple Backup</b><br>Auto-saves on low battery, app close, screen off. IndexedDB + localStorage</span></div>
              <div style="display:flex;gap:8px"><span style="color:#4ade80">✓</span><span style="color:#e0e7ff;font-size:12px"><b>Export & Reports</b><br>CSV, PDF, DOC, JSON, Drive backup, thermal print, daily by provider</span></div>
            </div>
            <div style="display:flex;gap:8px;justify-content:center;margin:16px 0;flex-wrap:wrap">
              <span style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.15);padding:6px 12px;border-radius:20px;color:#fff;font-size:11px;font-weight:700">💰 Cash ✓</span>
              <span style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.15);padding:6px 12px;border-radius:20px;color:#fff;font-size:11px;font-weight:700">● E-float ✓</span>
              <span style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.15);padding:6px 12px;border-radius:20px;color:#fff;font-size:11px;font-weight:700">📈 Profit ✓</span>
            </div>
            <button onclick="window.startApp()" style="background:#6366f1;color:#fff;border:0;border-radius:9999px;padding:14px 28px;font-weight:700;font-size:15px;width:100%;cursor:pointer;box-shadow:0 8px 24px rgba(99,102,241,0.4)">Continue to Dashboard • You Paid ₦2,500 →</button>
            <p style="color:rgba(255,255,255,0.4);font-size:10px;margin-top:12px">${localStorage.getItem('pst_device_id')||'DEV-Y66KI3-6680'} • Play Store Core v2.15 • With Real Logo Icon • Paid App Not Scamming</p>
          </div>
        </div>`;
    }catch(e){ console.error('Welcome UI with logo crash isolated', e); }
  }
};


 // FEATURE 08: Dashboard - FIXED toLocaleString crash + 15 providers + 11 transaction types
 window.DashboardUI = {
  render(container, state){
    try{
      const safe = (n)=>{ try{ return Number(n||0).toLocaleString(); }catch{ return '0'; } };
      const ob = state?.opening || {cash:0, efloat:0};
      const cur = state?.current || {cash:0, efloat:0};
      const total = (Number(cur.cash||0)+Number(cur.efloat||0));
      container.innerHTML=`
        <div style="background:#0f172a;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px"><div style="width:32px;height:32px;background:#1e293b;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden"><img src="./logo.jpg" style="width:100%;height:100%;object-fit:cover;border-radius:8px"/></div><b>POS Service Tracker</b><span style="margin-left:auto;background:#10b981;color:#fff;padding:2px 8px;border-radius:9999px;font-size:11px">● Online • Preview</span></div>
        <div style="background:#fde047;color:#000;font-size:11px;padding:4px 0;text-align:center;white-space:nowrap;overflow:hidden">🔁 Recovery • CBN Compliant • 15 Providers • 11 Types • Automated VAT & Stamp • Triple Backup • Paid App</div>
        <div style="padding:10px 12px;background:#ffffff;display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid #e2e8f0">
          <button onclick="window.toggleDarkMode()" id="dark-btn" style="background:#f8fafc;color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">🌙 Dark</button>
          <button onclick="window.saveAllData()" style="background:#f59e0b;color:#0f172a;border:0;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer">💾 Save</button>
          <button onclick="window.toggleSound()" id="sound-btn" style="background:#f8fafc;color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">🔊 Sound: On</button>
          <button onclick="window.refreshDashboard()" style="background:#f8fafc;color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">🔄 Refresh</button>
        </div>
        <div style="width:100%;background:#fef3c7;border:1px solid #fde68a;border-radius:12px;padding:12px;margin:12px 12px 0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
          <div><b style="font-size:15px;color:#92400e">🌅 Start New Day</b><div style="font-size:12px;color:#92400e">Clear today's transactions only. Yesterday is kept. Backup saved first.</div></div>
          <button onclick="window.startNewDay()" style="padding:12px 18px;background:#f59e0b;color:#0f172a;border:0;border-radius:9999px;font-weight:700;font-size:14px;cursor:pointer">Clear Today • Start New Day</button>
        </div>
        <div style="padding:12px;background:#0f172a;display:flex;gap:8px;flex-wrap:wrap">
          <button class="nav-pill active" data-nav="dashboard">🏠 Dashboard</button>
          <button class="nav-pill" data-nav="transactions">🧾 Transactions</button>
          <button class="nav-pill" data-nav="summary">📋 Summary</button>
          <button class="nav-pill" data-nav="reports">📊 Reports</button>
          <button class="nav-pill" data-nav="settings">⚙️ Settings</button>
          <button class="nav-pill" data-nav="guide">📖 Guide</button>
        </div>
        <div style="padding:12px;background:#f8fafc">
          <div style="background:#fff;border-radius:16px;padding:16px;display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center;border:1px solid #e2e8f0">
            <div><div style="font-size:11px;color:#64748b;font-weight:700">OPENING CASH</div><div style="font-weight:800">₦${safe(ob.cash)}</div></div>
            <div><div style="font-size:11px;color:#64748b;font-weight:700">CURRENT CASH</div><div style="font-weight:800">₦${safe(cur.cash)}</div></div>
            <div><div style="font-size:11px;color:#64748b;font-weight:700">OPENING E-FLOAT</div><div style="font-weight:800">₦${safe(ob.efloat)}</div></div>
            <div><div style="font-size:11px;color:#64748b;font-weight:700">CURRENT E-FLOAT</div><div style="font-weight:800;color:#059669">₦${safe(cur.efloat)}</div></div>
          </div>
          <div style="margin-top:12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:16px;padding:16px">
            <div style="display:flex;align-items:center;gap:10px"><div style="width:36px;height:36px;background:#10b981;border-radius:50%;display:flex;align-items:center;justify-content:center">🔵</div><div><b>Principal: ${ChargeRules.PRINCIPAL} ✓ CBN Compliant</b></div></div>
            <div style="margin-top:10px;background:#059669;color:#fff;padding:8px 12px;border-radius:9999px;font-size:12px;font-weight:700;display:inline-block">CBN Single Provider • Effective April 1, 2026 • 14 + Others = 15 Providers</div>
            <div style="margin-top:8px;font-size:11px;color:#065f46">All Providers: ${ChargeRules.PROVIDERS.join(', ')}</div>
            <div style="margin-top:6px;font-size:10px;color:#047857">Transaction Types: ${ChargeRules.TRANSACTION_TYPES.join(' • ')}</div>
          </div>
          <div style="margin-top:12px;background:#8b5cf6;color:#fff;border-radius:16px 16px 0 0;padding:10px;text-align:center;font-weight:700;letter-spacing:1px">TOTAL BALANCE • CASH + E- ₦${safe(total)}</div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-top:0;border-radius:0 0 16px 16px;padding:16px">
            <div style="display:flex;justify-content:space-between;font-size:13px"><span>Transactions today</span><b>${(state.transactions||[]).length}</b></div>
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-top:6px"><span>Total Profit</span><b style="color:#059669">₦${safe(state.totalProfit||0)}</b></div>
            <div style="display:flex;justify-content:space-between;font-size:11px;color:#64748b;margin-top:4px"><span>Shop</span><b>${(state.shop?.name||'My Shop')}</b></div>
            <div style="display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;margin-top:4px"><span>Device</span><b>${localStorage.getItem('pst_device_id')||'N/A'}</b></div>
          </div>
        </div>`;
    }catch(e){
      console.error('Dashboard crash isolated but should not happen', e);
      container.innerHTML=`<div style="padding:16px;background:#fef2f2;border:1px solid #fecaca;border-radius:16px;margin:12px"><b style="color:#991b1b">DashboardUI crashed but isolated - Balances safe</b><p style="color:#7f1d1d;font-size:13px">${e.message}<br>Tap below to recover. This proves segmented architecture prevents total collapse.</p><button onclick="location.reload()" style="padding:10px 16px;background:#fff;border:1px solid #fecaca;border-radius:9999px;font-weight:700">Retry DashboardUI</button></div>`;
    }
  }
};

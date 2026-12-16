// FEATURE 08: Dashboard - premium header, no marquee, fixed logo, menu + Start New Day
window.DashboardUI = {
  render(container, state){
    try{
      const safe = (n)=>{ try{ return Number(n||0).toLocaleString(); }catch{ return '0'; } };
      const ob = state?.opening || {cash:0, efloat:0};
      const cur = state?.current || {cash:0, efloat:0};
      const total = (Number(cur.cash||0)+Number(cur.efloat||0));
      const todayKey = new Date().toISOString().slice(0,10);
      const todayCount = (state.transactions||[]).filter(t=>String(t.ts||'').slice(0,10)===todayKey).length;
      const todayProfit = (state.transactions||[]).filter(t=>String(t.ts||'').slice(0,10)===todayKey).reduce((s,t)=>s+(Number(t.profit||0)),0);
      const dark = (typeof document!=='undefined' && document.body.classList.contains('dark-mode'));
      container.innerHTML=`
        <div style="background:#0f172a;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:12px">
          <img src="./app-logo.jpg" onerror="this.style.display='none'" alt="POS Service Tracker" style="width:42px;height:42px;border-radius:10px;object-fit:cover;border:1px solid #f59e0b"/>
          <div><div style="font-size:18px;font-weight:800;letter-spacing:.3px">POS Service Tracker</div><div style="font-size:11px;letter-spacing:2px;color:#fbbf24;font-weight:700">DIGITAL CASHBOOK FOR POS AGENT</div></div>
          <span style="margin-left:auto;background:#10b981;color:#fff;padding:3px 10px;border-radius:9999px;font-size:11px;font-weight:700">● Online</span>
        </div>
        <div style="padding:10px 12px;background:#ffffff;display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid #e2e8f0">
          <button onclick="window.toggleDarkMode()" id="dark-btn" style="background:#f8fafc;color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">${dark ? '☀️ Light' : '🌙 Dark'}</button>
          <button onclick="window.saveAllData()" style="background:#f59e0b;color:#0f172a;border:0;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer">💾 Save</button>
          <button onclick="window.toggleSound()" id="sound-btn" style="background:#f8fafc;color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">🔊 Sound: On</button>
          <button onclick="window.refreshDashboard()" style="background:#f8fafc;color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">🔄 Refresh</button>
        </div>
        <div style="background:#fef3c7;border:1px solid #fde68a;border-radius:12px;padding:12px;margin:12px 12px 0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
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
          <div style="background:#0f172a;color:#fff;border-radius:16px;padding:16px;text-align:center">
            <div style="font-size:11px;letter-spacing:2px;color:#fbbf24;font-weight:700">TOTAL CURRENT • CASH + E-FLOAT</div>
            <div style="font-size:30px;font-weight:800;margin-top:4px">₦${safe(total)}</div>
            <div style="font-size:12px;color:#94a3b8;margin-top:4px">Today's Profit: <b style="color:#34d399">₦${safe(todayProfit)}</b> • Transactions today: <b>${todayCount}</b></div>
          </div>
          <div style="background:#fff;border-radius:16px;padding:16px;display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center;border:1px solid #e2e8f0;margin-top:12px">
            <div><div style="font-size:11px;color:#64748b;font-weight:700">OPENING CASH</div><div style="font-weight:800">₦${safe(ob.cash)}</div></div>
            <div><div style="font-size:11px;color:#64748b;font-weight:700">CURRENT CASH</div><div style="font-weight:800">₦${safe(cur.cash)}</div></div>
            <div><div style="font-size:11px;color:#64748b;font-weight:700">OPENING E-FLOAT</div><div style="font-weight:800">₦${safe(ob.efloat)}</div></div>
            <div><div style="font-size:11px;color:#64748b;font-weight:700">CURRENT E-FLOAT</div><div style="font-weight:800;color:#059669">₦${safe(cur.efloat)}</div></div>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin-top:12px">
            <div style="display:flex;justify-content:space-between;font-size:13px"><span>Total transactions (all days)</span><b>${(state.transactions||[]).length}</b></div>
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-top:6px"><span>Total Profit (all days)</span><b style="color:#059669">₦${safe(state.totalProfit||0)}</b></div>
            <div style="display:flex;justify-content:space-between;font-size:11px;color:#64748b;margin-top:4px"><span>Shop</span><b>${(state.shop?.name||'My Shop')}</b></div>
            <div style="display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;margin-top:4px"><span>Device</span><b>${localStorage.getItem('pst_device_id')||'N/A'}</b></div>
          </div>
          <div style="margin-top:12px;font-size:11px;color:#64748b;line-height:1.6">Providers: ${(typeof ChargeRules!=='undefined' && ChargeRules.PROVIDERS) ? ChargeRules.PROVIDERS.join(', ') : 'Moniepoint, OPay, PalmPay, Access Closa, FirstMonie, Nomba, Kuda, FCMB, Sterling, UBA, Wema, Zenith, GTBank, Stanbic, Others'}</div>
        </div>`;
    }catch(e){
      console.error('Dashboard crash isolated', e);
      container.innerHTML=`<div style="padding:16px;background:#fef2f2;border:1px solid #fecaca;border-radius:16px;margin:12px"><b style="color:#991b1b">Dashboard could not load - balances safe</b><p style="color:#7f1d1d;font-size:13px">${e.message}</p><button onclick="location.reload()" style="padding:10px 16px;background:#fff;border:1px solid #fecaca;border-radius:10px;cursor:pointer">Reload</button></div>`;
    }
  }
};

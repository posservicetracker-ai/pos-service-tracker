
 // FEATURE 08: Dashboard - FIXED toLocaleString crash + 15 providers + 11 transaction types
 window.DashboardUI = {
  render(container, state){
    // ChargeRules fallback - Dashboard must never crash if 03 fails to load
    if(typeof window.ChargeRules==='undefined'){ window.ChargeRules={PROVIDERS:['Moniepoint','OPay','PalmPay','Access Closa','FirstMonie','Nomba','Kuda','FCMB','Sterling','UBA','Wema','Zenith','GTBank','Stanbic','Others'],PRINCIPAL:'Moniepoint',RULES:{},TRANSACTION_TYPES:['Withdrawal','Deposit','Transfer','Airtime','Data','Electricity','TV','Bills','Betting','Top Up']}; }
    try{
      const safe = (n)=>{ try{ return Number(n||0).toLocaleString(); }catch{ return '0'; } };
      const ob = state?.opening || {cash:0, efloat:0};
      // FIX v3: single source of truth - derive Current from Opening + transactions at every render.
      try{ if(window.BalanceEngine && typeof window.BalanceEngine.recalcCurrent==='function'){ const _r = window.BalanceEngine.recalcCurrent(ob, state?.transactions||[]); state.current = {cash:_r.currentCash, efloat:_r.currentEfloat}; state.totalProfit = (state.transactions||[]).reduce((s,t)=>s+(Number(t.profit||0)),0); } }catch(e){}
      const cur = state?.current || {cash:0, efloat:0};
      const total = (Number(cur.cash||0)+Number(cur.efloat||0));
      container.innerHTML=`<style>.nav-pill{box-sizing:border-box;white-space:nowrap} @media(max-width:480px){ .top-nav-menu{display:flex;flex-wrap:wrap;gap:6px!important;justify-content:center} .top-nav-menu button{font-size:11px!important;padding:6px 8px!important;flex:1 1 30%;min-width:90px} } .top-nav-menu{display:flex;gap:8px;flex-wrap:wrap;overflow-x:visible;padding:8px 0} @media(max-width:1024px){ .dash-balances{grid-template-columns:1fr 1fr!important} } @media(max-width:480px){ .dash-balances{grid-template-columns:1fr!important} }</style>
        <div style="background:#ffffff;color:#0f172a;border-bottom:2px solid #f59e0b;box-shadow:0 2px 12px rgba(15,23,42,0.06);padding:12px 16px;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><div style="display:flex;align-items:center;gap:10px"><img src="app-logo.jpg" onerror="this.style.display='none'" alt="" style="width:40px;height:40px;border-radius:10px;object-fit:cover;border:1px solid #f59e0b"><div><b style="font-size:16px">POS Service Tracker</b><div style="font-size:11px;color:#64748b">Daily Profit • Cash + E-float</div></div></div><div style="display:flex;gap:6px;margin-left:auto;flex-wrap:wrap"><button onclick="window.toggleDarkMode()" id="dark-btn" style="background:#f8fafc;color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">🌙 Auto Dark</button><button onclick="window.saveAllData()" style="background:#f59e0b;color:#0f172a;border:0;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer">💾 Save</button><button onclick="window.toggleSound()" id="sound-btn" style="background:#f8fafc;color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">🔊 Sound: On</button><button onclick="window.refreshDashboard()" style="background:#f8fafc;color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">🔄 Refresh</button></div>
        <div style="width:100%;background:#fef3c7;border:1px solid #fde68a;border-radius:12px;padding:12px;margin-top:10px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
          <div><b style="font-size:15px;color:#92400e">🌅 Start New Day</b><div style="font-size:12px;color:#92400e">Clear today's transactions only. Yesterday is kept. Backup saved first.</div></div>
          <button onclick="window.startNewDay()" style="padding:12px 18px;background:#f59e0b;color:#0f172a;border:0;border-radius:9999px;font-weight:700;font-size:14px;cursor:pointer">Clear Today • Start New Day</button>
        </div><div style="padding:12px;background:#ffffff;display:flex;gap:8px;flex-wrap:wrap;border-bottom:1px solid #e2e8f0">
          <button class="nav-pill active" data-nav="dashboard">🏠 Home</button>
          <button class="nav-pill" data-nav="transactions">🧾 Trans</button>
          <button class="nav-pill" data-nav="summary">📋 Sum</button>
          <button class="nav-pill" data-nav="reports">📊 Rep</button>
          <button class="nav-pill" data-nav="settings">⚙️ Set</button>
          <button class="nav-pill" data-nav="guide">📖 Guide</button>
        </div>
        <div style="padding:12px;background:#f8fafc">
          <div class="dash-balances" style="background:#fff;border-radius:16px;padding:16px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;text-align:center;border:1px solid #e2e8f0">
            <div><div style="font-size:11px;color:#64748b;font-weight:700">OPENING CASH</div><div style="font-weight:800">₦${safe(ob.cash)}</div></div>
            <div><div style="font-size:11px;color:#64748b;font-weight:700">CURRENT CASH</div><div style="font-weight:800">₦${safe(cur.cash)}</div></div>
            <div><div style="font-size:11px;color:#64748b;font-weight:700">OPENING E-FLOAT</div><div style="font-weight:800">₦${safe(ob.efloat)}</div></div>
            <div><div style="font-size:11px;color:#64748b;font-weight:700">CURRENT E-FLOAT</div><div style="font-weight:800;color:#059669">₦${safe(cur.efloat)}</div></div>
        </div>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin:12px 0;width:100%;box-sizing:border-box">
          <b style="font-size:14px">Daily Opening - Enter Today's Cash and E-float</b>
          <p style="font-size:12px;color:#64748b;margin:4px 0 10px">Enter each morning. This sets Opening Cash / E-float for today. It does not delete transactions.</p>
          <label style="font-size:14px;color:#334155;font-weight:600">Provider</label>
          <select id="open-provider" style="width:100%;padding:14px;border:1px solid #cbd5e1;border-radius:10px;margin:4px 0 10px;font-size:15px;box-sizing:border-box">${((window.ChargeRules&&window.ChargeRules.PROVIDERS)||['Moniepoint','OPay','PalmPay','Access Closa','FirstMonie','Nomba','Kuda','FCMB','Sterling','UBA','Wema','Zenith','GTBank','Stanbic','Others']).map(p=>`<option>${p}</option>`).join("")}</select><label style="font-size:14px;color:#334155;font-weight:600">Or type a custom provider (optional)</label><input id="open-provider-custom" type="text" placeholder="e.g. My Provider" style="width:100%;padding:14px;border:1px solid #cbd5e1;border-radius:10px;margin:4px 0 10px;font-size:15px;box-sizing:border-box"/>
          <label style="font-size:14px;color:#334155;font-weight:600">Opening Cash - cash in drawer</label>
          <input id="open-cash" type="number" placeholder="e.g. 50000" style="width:100%;padding:14px;border:1px solid #cbd5e1;border-radius:10px;margin:4px 0 10px;font-size:15px;box-sizing:border-box"/>
          <label style="font-size:14px;color:#334155;font-weight:600">Opening E-float - float in terminal</label>
          <input id="open-efloat" type="number" placeholder="e.g. 20000" style="width:100%;padding:14px;border:1px solid #cbd5e1;border-radius:10px;margin:4px 0 10px;font-size:15px;box-sizing:border-box"/>
          <button id="btn-save-opening" style="width:100%;padding:16px;background:#f59e0b;border:0;border-radius:10px;font-weight:700;font-size:15px;cursor:pointer;box-sizing:border-box">Save Today's Opening</button>
          <div id="open-msg" style="font-size:12px;color:#166534;margin-top:8px;display:none">Opening saved</div>
        </div>
          </div>
          <div style="margin-top:12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:16px;padding:16px">
            <div style="display:flex;align-items:center;gap:10px"><div style="width:36px;height:36px;background:#10b981;border-radius:50%"></div><div><b>Principal: ${(window.ChargeRules&&window.ChargeRules.PRINCIPAL)||'Moniepoint'} ✓ CBN Compliant</b></div></div>
            <div style="margin-top:10px;background:#059669;color:#fff;padding:8px 12px;border-radius:9999px;font-size:12px;font-weight:700;display:inline-block">All 15 providers supported</div>
            <div style="margin-top:8px;font-size:13px;color:#065f46">Providers can be changed in Settings.</div>
            
          </div>
          <div style="margin-top:12px;background:#8b5cf6;color:#fff;border-radius:16px 16px 0 0;padding:10px;text-align:center;font-weight:700;letter-spacing:1px">TOTAL BALANCE • CASH + E- ₦${safe(total)}</div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-top:0;border-radius:0 0 16px 16px;padding:16px">
            <div style="display:flex;justify-content:space-between;font-size:13px"><span>Transactions today</span><b>${(state.transactions||[]).length}</b></div>
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-top:6px"><span>Total Profit</span><b style="color:#059669">₦${safe(state.totalProfit||0)}</b></div>
            <div style="display:flex;justify-content:space-between;font-size:11px;color:#64748b;margin-top:4px"><span>Shop</span><b>${(state.shop?.name||'My Shop')}</b></div>
            <div style="display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;margin-top:4px"><span>Device</span><b>${localStorage.getItem('pst_device_id')||'N/A'}</b></div>
          </div>
        </div>`;
    
    try{
      const btn=document.getElementById('btn-save-opening');
      if(btn) btn.onclick=()=>{
        const cash=Number(document.getElementById('open-cash').value||0);
        const efloat=Number(document.getElementById('open-efloat').value||0);
        const prov=(document.getElementById('open-provider-custom')?.value||'').trim() || document.getElementById('open-provider').value;
        if(!state.opening) state.opening={cash:0,efloat:0};
        state.opening.cash=cash; state.opening.efloat=efloat;
        try{ localStorage.setItem('pos_opening_balances', JSON.stringify(state.opening)); localStorage.setItem('pos_opening_provider', prov); }catch(e){}
        // FIX: recalc + re-render so Opening / Current update immediately, not only after reload.
        if(window._saveOpening){ window._saveOpening({cash, efloat}); }
        else { try{ if(window.BackupManager) BackupManager.save({opening:state.opening, transactions:state.transactions, current:state.current, shop:state.shop}); }catch(e){} }
        const m=document.getElementById('open-msg'); if(m){ m.style.display='block'; m.textContent='Opening saved: '+prov+' Cash '+cash.toLocaleString()+' - E-float '+efloat.toLocaleString(); }
      };
    }catch(e){}
}catch(e){
      console.error('Dashboard crash isolated but should not happen', e);
      container.innerHTML=`<div style="padding:16px;background:#fef2f2;border:1px solid #fecaca;border-radius:16px;margin:12px"><b style="color:#991b1b">Something went wrong - Your balances are safe</b><p style="color:#7f1d1d;font-size:13px">${e.message}<br>Tap below to try again.</p><button onclick="location.reload()" style="padding:10px 16px;background:#fff;border:1px solid #fecaca;border-radius:9999px;font-weight:700">Retry</button></div>`;
    }
  }
};

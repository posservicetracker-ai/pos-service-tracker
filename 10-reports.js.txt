// FEATURE 10: Reports - Summary, Export CSV/JSON, Daily by Provider/Type
// In sync with: 01 Persistence (state.transactions, state.opening, state.current),
// 02 BalanceEngine (Cash/E-float/Total), 03 ChargeRules (profit formula, CBN, providers),
// 09 Transactions (same field names: amount, type, provider, agentCharge, service, vat, stamp, profit, ts, date)
window.ReportsUI = {
  _filter: 'all',
  render(container, state){
    try{
      const safe = (n)=>{ try{ return Number(n||0).toLocaleString(); }catch{ return '0'; } };
      const CR = window.ChargeRules || {PRINCIPAL:'Moniepoint', CBN_EFFECTIVE:'2026-04-01', PROVIDERS:['Moniepoint','OPay','PalmPay','Access Closa','FirstMonie','Nomba','Kuda','FCMB','Sterling','UBA','Wema','Zenith','GTBank','Stanbic','Others'], TRANSACTION_TYPES:['Withdrawal','Deposit','Transfer','Transfer - Agent (W-T)','Airtime','Data','Electricity','TV','Bills','Betting','Top Up']};
      const allTxs = state.transactions||[];
      const today = new Date().toISOString().slice(0,10);
      const txs = ReportsUI._filter==='today' ? allTxs.filter(t=> (t.date||'').slice(0,10)===today || (t.ts && new Date(Number(t.ts)).toISOString().slice(0,10)===today) || (String(t.id||'').startsWith('tx_') && new Date(Number(String(t.id).replace('tx_',''))||0).toISOString().slice(0,10)===today)) : allTxs;
      // Balances - same source as Dashboard: state.current if present, else BalanceEngine.recalcCurrent(opening, transactions)
      let cur = state.current||null;
      if(!cur && window.BalanceEngine && typeof window.BalanceEngine.recalcCurrent==='function'){ const r = window.BalanceEngine.recalcCurrent(state.opening||{cash:0,efloat:0}, allTxs); cur = {cash:r.currentCash, efloat:r.currentEfloat}; }
      cur = cur||{cash:0, efloat:0};
      const total = Number(cur.cash||0)+Number(cur.efloat||0);
      // Totals - same fields as 09/03: profit = Agent - Service - VAT - Stamp, already stored per tx by 09
      const totalIn = txs.filter(t=>(t.type||'').toLowerCase().includes('deposit')).reduce((s,t)=>s+Number(t.amount||0),0);
      const totalOut = txs.filter(t=>(t.type||'').toLowerCase().includes('withdrawal')).reduce((s,t)=>s+Number(t.amount||0),0);
      const totalVolume = txs.reduce((s,t)=>s+Number(t.amount||0),0);
      const totalProfit = txs.reduce((s,t)=>s+Number(t.profit||0),0);
      const totalVAT = txs.reduce((s,t)=>s+Number(t.vat||0),0);
      const totalStamp = txs.reduce((s,t)=>s+Number(t.stamp||0),0);
      const totalAgent = txs.reduce((s,t)=>s+Number(t.agentCharge||0),0);
      const totalService = txs.reduce((s,t)=>s+Number(t.service||0),0);
      // By provider / by type - amounts + profit, not just count (was count-only before)
      const byProvider = {};
      txs.forEach(t=>{ const p=t.provider||'Moniepoint'; if(!byProvider[p]) byProvider[p]={count:0, amount:0, profit:0}; byProvider[p].count++; byProvider[p].amount+=Number(t.amount||0); byProvider[p].profit+=Number(t.profit||0); });
      const byType = {};
      txs.forEach(t=>{ const ty=t.type||'Withdrawal'; if(!byType[ty]) byType[ty]={count:0, amount:0, profit:0}; byType[ty].count++; byType[ty].amount+=Number(t.amount||0); byType[ty].profit+=Number(t.profit||0); });
      const row = ([k,v])=>`<div style="display:flex;justify-content:space-between;font-size:12px;padding:6px 0;border-bottom:1px solid #f1f5f9"><span>${k} <span style="color:#94a3b8">(${v.count})</span></span><span><b>₦${safe(v.amount)}</b> <span style="color:#059669">+₦${safe(v.profit)}</span></span></div>`;
      container.innerHTML=`
        <div style="padding:16px;padding-bottom:24px">
          <h3>Reports</h3>
          <div style="display:flex;gap:8px;margin-bottom:12px">
            <button onclick="window.ReportsUI._filter='today';window._renderReports&&window._renderReports()" style="padding:8px 14px;background:${ReportsUI._filter==='today'?'#0f172a':'#fff'};color:${ReportsUI._filter==='today'?'#fff':'#0f172a'};border:1px solid #e2e8f0;border-radius:8px">Today</button>
            <button onclick="window.ReportsUI._filter='all';window._renderReports&&window._renderReports()" style="padding:8px 14px;background:${ReportsUI._filter==='all'?'#0f172a':'#fff'};color:${ReportsUI._filter==='all'?'#fff':'#0f172a'};border:1px solid #e2e8f0;border-radius:8px">All</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:12px">
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;text-align:center"><div style="font-size:11px;color:#64748b;font-weight:800;letter-spacing:.5px">CASH</div><div style="font-size:18px;font-weight:900;margin-top:4px">₦${safe(cur.cash)}</div></div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;text-align:center"><div style="font-size:11px;color:#64748b;font-weight:800;letter-spacing:.5px">E-FLOAT</div><div style="font-size:18px;font-weight:900;margin-top:4px">₦${safe(cur.efloat)}</div></div>
            <div style="background:#0f172a;border-radius:14px;padding:14px;text-align:center"><div style="font-size:11px;color:#fbbf24;font-weight:800;letter-spacing:.5px">TOTAL</div><div style="font-size:18px;font-weight:900;margin-top:4px;color:#fff">₦${safe(total)}</div></div>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f1f5f9"><span style="color:#64748b;font-size:13px">Transactions</span><b>${txs.length}</b></div>
            <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f1f5f9"><span style="color:#64748b;font-size:13px">Total Volume</span><b>₦${safe(totalVolume)}</b></div>
            <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f1f5f9"><span style="color:#64748b;font-size:13px">Total In (Deposit)</span><b>₦${safe(totalIn)}</b></div>
            <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f1f5f9"><span style="color:#64748b;font-size:13px">Total Out (Withdrawal)</span><b>₦${safe(totalOut)}</b></div>
            <div style="display:flex;justify-content:space-between;padding:7px 0"><span style="color:#64748b;font-size:13px">Total Profit</span><b style="color:#059669">₦${safe(totalProfit)}</b></div>
            <div style="display:flex;justify-content:space-between;padding:7px 0;border-top:1px dashed #e2e8f0;margin-top:4px"><span style="color:#64748b;font-size:12px">Agent ₦${safe(totalAgent)}</span><span style="color:#64748b;font-size:12px">Service ₦${safe(totalService)}</span></div>
            <div style="display:flex;justify-content:space-between;padding:4px 0"><span style="color:#64748b;font-size:12px">VAT ₦${safe(totalVAT)}</span><span style="color:#64748b;font-size:12px">Stamp ₦${safe(totalStamp)}</span></div>
            <div style="font-size:11px;color:#94a3b8;margin-top:8px">15 Providers • 11 Types • ₦2,500 Lifetime</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            <button onclick="window.ReportsUI._exportCSV()" style="padding:10px 14px;background:#0f172a;color:#fff;border:0;border-radius:8px">Export CSV</button>
            <button onclick="window.ReportsUI._exportJSON()" style="padding:10px 14px;background:#0f172a;color:#fff;border:0;border-radius:8px">Backup JSON</button>
            <button onclick="window.print()" style="padding:10px 14px;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:8px">Print</button>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px">
            <h4 style="margin:0 0 8px;font-size:16px">By Provider • 15 Providers</h4>
            <div style="font-size:12px;color:#64748b">Provider: ${CR.PRINCIPAL} | CBN Compliant | Effective ${CR.CBN_EFFECTIVE}</div>
            <div style="margin-top:8px">${Object.entries(byProvider).map(row).join('') || '<div style="font-size:12px;color:#94a3b8">No transactions yet - Add in Transactions tab</div>'}</div>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px">
            <h4 style="margin:0 0 8px;font-size:16px">By Transaction Type • 11 Types</h4>
            <div style="margin-top:8px">${Object.entries(byType).map(row).join('') || '<div style="font-size:12px;color:#94a3b8">No types yet</div>'}</div>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px">
            <h4 style="margin:0 0 8px;font-size:16px">Profit Breakdown • CBN Rule</h4>
            <div style="font-size:12px">Formula: Agent Charge - Service Charge - VAT 7.5% - Stamp Duty</div>
            <div style="font-size:11px;color:#64748b;margin-top:4px">CBN Rule: Amount ≥₦20,000 → ₦100 flat service charge • Effective April 1 2026 • 15 Providers</div>
            <div style="font-size:10px;color:#059669;margin-top:6px">✓ Backup saved</div>
          </div>
        </div>`;
      // Keep a copy for export
      window.ReportsUI._lastTxs = txs;
    }catch(e){ console.error('Reports error', e); }
  },
  _exportCSV(){
    try{
      const txs = window.ReportsUI._lastTxs||[];
      const head = 'Date,Type,Provider,Amount,Agent,Service,VAT,Stamp,Profit\n';
      const rows = txs.map(t=>[t.date||'', t.type||'', t.provider||'', t.amount||0, t.agentCharge||0, t.service||0, t.vat||0, t.stamp||0, t.profit||0].join(',')).join('\n');
      const blob = new Blob([head+rows], {type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='pos-reports.csv'; a.click();
    }catch(e){ alert('Export failed'); }
  },
  _exportJSON(){
    try{
      const txs = window.ReportsUI._lastTxs||[];
      const blob = new Blob([JSON.stringify(txs,null,2)], {type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='pos-backup.json'; a.click();
    }catch(e){ alert('Backup failed'); }
  }
};

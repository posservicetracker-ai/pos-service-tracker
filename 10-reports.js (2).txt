// FEATURE 10: Reports - Daily / Weekly / Monthly tabs + Export + by Provider + by Type
window.ReportsUI = {
  _period: 'daily',
  render(container, state){
    try{
      const safe = (n)=>{ try{ return Number(n||0).toLocaleString('en-NG'); }catch{ return '0'; } };
      const txs = state.transactions||[];
      const todayKey = new Date().toISOString().slice(0,10);
      const monthKey = todayKey.slice(0,7);
      const weekCutoff = new Date(); weekCutoff.setDate(weekCutoff.getDate() - 6);
      const weekKey = weekCutoff.toISOString().slice(0,10);
      const inPeriod = (t) => {
        const k = String(t.ts||'').slice(0,10);
        if(ReportsUI._period==='daily') return k === todayKey;
        if(ReportsUI._period==='weekly') return k >= weekKey && k <= todayKey;
        return k.slice(0,7) === monthKey;
      };
      const ptxs = txs.filter(inPeriod);
      const label = ReportsUI._period==='daily' ? 'Today' : ReportsUI._period==='weekly' ? 'Last 7 days' : 'This month';
      const totalIn = ptxs.filter(t=>(t.type||'').toLowerCase().includes('deposit')).reduce((s,t)=>s+Number(t.amount||0),0);
      const totalOut = ptxs.filter(t=>(t.type||'').toLowerCase().includes('withdrawal')).reduce((s,t)=>s+Number(t.amount||0),0);
      const totalProfit = ptxs.reduce((s,t)=>s+Number(t.profit||0),0);
      const totalVat = ptxs.reduce((s,t)=>s+Number(t.vat||0),0);
      const totalStamp = ptxs.reduce((s,t)=>s+Number(t.stamp||0),0);
      const byProvider = {};
      ptxs.forEach(t=>{ const p=t.provider||'Moniepoint'; if(!byProvider[p]) byProvider[p]={count:0,amount:0,profit:0}; byProvider[p].count++; byProvider[p].amount+=Number(t.amount||0); byProvider[p].profit+=Number(t.profit||0); });
      const byType = {};
      ptxs.forEach(t=>{ const ty=t.type||'Withdrawal'; if(!byType[ty]) byType[ty]={count:0,amount:0}; byType[ty].count++; byType[ty].amount+=Number(t.amount||0); });
      const tab = (key, txt) => `<button onclick="ReportsUI._period='${key}'; window._renderReports();" style="padding:10px 18px;border:0;border-radius:9999px;font-weight:700;font-size:13px;cursor:pointer;background:${ReportsUI._period===key?'#0f172a':'#f1f5f9'};color:${ReportsUI._period===key?'#fff':'#0f172a'}">${txt}</button>`;
      container.innerHTML=`
        <div style="padding:16px;padding-bottom:80px">
          <h3 style="margin:0 0 4px">Reports</h3>
          <p style="font-size:12px;color:#64748b;margin:0 0 12px">Daily, Weekly and Monthly totals. All periods read the same transactions as the Dashboard.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            ${tab('daily','Daily')}
            ${tab('weekly','Weekly')}
            ${tab('monthly','Monthly')}
          </div>
          <div style="background:#0f172a;color:#fff;border-radius:16px;padding:16px;margin-bottom:12px">
            <div style="font-size:11px;letter-spacing:2px;color:#fbbf24;font-weight:700">${label.toUpperCase()}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px;text-align:center">
              <div><div style="font-size:11px;color:#94a3b8">TRANSACTIONS</div><div style="font-size:20px;font-weight:800">${ptxs.length}</div></div>
              <div><div style="font-size:11px;color:#94a3b8">PROFIT</div><div style="font-size:20px;font-weight:800;color:#34d399">₦${safe(totalProfit)}</div></div>
              <div><div style="font-size:11px;color:#94a3b8">TOTAL IN (DEPOSIT)</div><div style="font-weight:800">₦${safe(totalIn)}</div></div>
              <div><div style="font-size:11px;color:#94a3b8">TOTAL OUT (WITHDRAWAL)</div><div style="font-weight:800">₦${safe(totalOut)}</div></div>
              <div><div style="font-size:11px;color:#94a3b8">VAT 7.5%</div><div style="font-weight:800">₦${safe(totalVat)}</div></div>
              <div><div style="font-size:11px;color:#94a3b8">STAMP DUTY</div><div style="font-weight:800">₦${safe(totalStamp)}</div></div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            <button onclick="window.exportCSV()" style="padding:10px 14px;background:#0f172a;color:#fff;border:0;border-radius:8px;cursor:pointer">Export CSV</button>
            <button onclick="window.exportJSON()" style="padding:10px 14px;background:#0f172a;color:#fff;border:0;border-radius:8px;cursor:pointer">Backup JSON</button>
            <button onclick="window.exportPDF()" style="padding:10px 14px;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:8px;cursor:pointer">PDF • Thermal Print</button>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px">
            <h4 style="margin:0 0 8px">By Provider • ${label}</h4>
            <div>${Object.entries(byProvider).map(([p,v])=>`<div style="display:flex;justify-content:space-between;font-size:12px;padding:6px 0;border-bottom:1px solid #f1f5f9"><span>${p} (${v.count})</span><b>₦${safe(v.amount)} • Profit ₦${safe(v.profit)}</b></div>`).join('') || '<div style="font-size:12px;color:#94a3b8">No transactions in this period yet.</div>'}</div>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px">
            <h4 style="margin:0 0 8px">By Transaction Type • ${label}</h4>
            <div>${Object.entries(byType).map(([t,v])=>`<div style="display:flex;justify-content:space-between;font-size:12px;padding:6px 0;border-bottom:1px solid #f1f5f9"><span>${t} (${v.count})</span><b>₦${safe(v.amount)}</b></div>`).join('') || '<div style="font-size:12px;color:#94a3b8">No transactions in this period yet.</div>'}</div>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px">
            <h4 style="margin:0 0 8px">Profit Breakdown</h4>
            <div style="font-size:12px">Formula: Agent Charge - Service Charge - VAT 7.5% - Stamp Duty</div>
            <div style="font-size:11px;color:#64748b;margin-top:4px">All-time transactions: ${txs.length} • All-time profit: ₦${safe(txs.reduce((s,t)=>s+Number(t.profit||0),0))}</div>
          </div>
        </div>`;
    }catch(e){ console.error('Reports crash isolated', e); }
  }
};

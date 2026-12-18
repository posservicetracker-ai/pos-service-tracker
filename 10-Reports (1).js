// FEATURE 10: Reports - Daily / Weekly / Monthly CARDS + detail + Export
window.ReportsUI = {
  _period: 'daily',
  render(container, state){
    try{
      const safe = (n)=>{ try{ return Number(n||0).toLocaleString('en-NG'); }catch{ return '0'; } };
      // Reports = audit record: active + archived (cleared) transactions, deduped.
      const _seen = new Set(); const txs = [...(state.transactions||[]), ...(state.archivedTransactions||[])]
        .filter(x=>{ const k=String(x.id||'')+'|'+String(x.ts||''); if(_seen.has(k)) return false; _seen.add(k); return true; });
      const todayKey = new Date().toISOString().slice(0,10);
      const monthKey = todayKey.slice(0,7);
      const weekCutoff = new Date(); weekCutoff.setDate(weekCutoff.getDate() - 6);
      const weekKey = weekCutoff.toISOString().slice(0,10);
      const sums = (list) => ({
        count: list.length,
        profit: list.reduce((s,t)=>s+Number(t.profit||0),0),
        tin: list.filter(t=>(t.type||'').toLowerCase().includes('deposit')).reduce((s,t)=>s+Number(t.amount||0),0),
        tout: list.filter(t=>(t.type||'').toLowerCase().includes('withdrawal')).reduce((s,t)=>s+Number(t.amount||0),0),
        vat: list.reduce((s,t)=>s+Number(t.vat||0),0),
        stamp: list.reduce((s,t)=>s+Number(t.stamp||0),0)
      });
      const dkey = (t) => (window.txDateKey ? window.txDateKey(t) : String((t.date||t.ts)||'').slice(0,10));
      const dayList = txs.filter(t=>dkey(t)===todayKey);
      const weekList = txs.filter(t=>{ const k=dkey(t); return k>=weekKey && k<=todayKey; });
      const monthList = txs.filter(t=>dkey(t).slice(0,7)===monthKey);
      const D = sums(dayList), W = sums(weekList), M = sums(monthList);
      const ptxs = ReportsUI._period==='daily' ? dayList : ReportsUI._period==='weekly' ? weekList : monthList;
      const P = sums(ptxs);
      const label = ReportsUI._period==='daily' ? 'Today' : ReportsUI._period==='weekly' ? 'Last 7 days' : 'This month';
      const byProvider = {};
      ptxs.forEach(t=>{ const p=t.provider||'Moniepoint'; if(!byProvider[p]) byProvider[p]={count:0,amount:0,profit:0}; byProvider[p].count++; byProvider[p].amount+=Number(t.amount||0); byProvider[p].profit+=Number(t.profit||0); });
      const byType = {};
      ptxs.forEach(t=>{ const ty=t.type||'Withdrawal'; if(!byType[ty]) byType[ty]={count:0,amount:0}; byType[ty].count++; byType[ty].amount+=Number(t.amount||0); });
      const card = (key, title, S, active, bg) => active
        ? `<button onclick="window._renderReports('${key}')" style="flex:1;min-width:100px;text-align:left;background:#0f172a;color:#fff;border:2px solid #f59e0b;border-radius:16px;padding:12px;cursor:pointer"><div style="font-size:11px;font-weight:800;letter-spacing:1px;color:#fbbf24">${title.toUpperCase()}</div><div style="font-size:18px;font-weight:900;margin-top:4px">₦${safe(S.profit)}</div><div style="font-size:11px;color:#cbd5e1;margin-top:2px">${S.count} transactions</div><div style="font-size:11px;color:#cbd5e1">In ₦${safe(S.tin)} • Out ₦${safe(S.tout)}</div><div style="font-size:10px;font-weight:700;margin-top:6px;color:#fbbf24">▼ OPEN</div></button>`
        : `<button onclick="window._renderReports('${key}')" style="flex:1;min-width:100px;text-align:left;background:${bg};color:#0f172a;border:2px solid #e2e8f0;border-radius:16px;padding:12px;cursor:pointer"><div style="font-size:11px;font-weight:800;letter-spacing:1px;color:#64748b">${title.toUpperCase()}</div><div style="font-size:18px;font-weight:900;margin-top:4px;color:#94a3b8">•••</div><div style="font-size:11px;color:#64748b;margin-top:2px">Hidden</div><div style="font-size:10px;font-weight:700;margin-top:6px;color:#b45309">Tap to view ›</div></button>`;
      container.innerHTML=`
        <div style="padding:16px;padding-bottom:80px">
          <h3 style="margin:0 0 4px">Reports</h3>
          <p style="font-size:12px;color:#64748b;margin:0 0 12px">Daily report is shown. Weekly and Monthly stay hidden until you tap them.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            ${card('daily','Daily',D,ReportsUI._period==='daily','#ecfdf5')}
            ${card('weekly','Weekly',W,ReportsUI._period==='weekly','#eff6ff')}
            ${card('monthly','Monthly',M,ReportsUI._period==='monthly','#f5f3ff')}
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin-bottom:12px">
            <div style="font-size:11px;letter-spacing:2px;color:#b45309;font-weight:800">${label.toUpperCase()} • DETAIL</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;text-align:center">
              <div><div style="font-size:11px;color:#64748b">TRANSACTIONS</div><div style="font-size:18px;font-weight:800">${P.count}</div></div>
              <div><div style="font-size:11px;color:#64748b">PROFIT</div><div style="font-size:18px;font-weight:800;color:#059669">₦${safe(P.profit)}</div></div>
              <div><div style="font-size:11px;color:#64748b">TOTAL IN (DEPOSIT)</div><div style="font-weight:800">₦${safe(P.tin)}</div></div>
              <div><div style="font-size:11px;color:#64748b">TOTAL OUT (WITHDRAWAL)</div><div style="font-weight:800">₦${safe(P.tout)}</div></div>
              <div><div style="font-size:11px;color:#64748b">VAT 7.5%</div><div style="font-weight:800">₦${safe(P.vat)}</div></div>
              <div><div style="font-size:11px;color:#64748b">STAMP DUTY</div><div style="font-weight:800">₦${safe(P.stamp)}</div></div>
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
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px">
            <h4 style="margin:0 0 8px">Audit Record • ${label}</h4>
            <div style="font-size:11px;color:#64748b;margin-bottom:8px">${ptxs.filter(x=>x.archived).length} cleared/archived • ${ptxs.filter(x=>!x.archived).length} active. Archived records stay here after Dashboard Clear Today. Settings Reset restarts that report period.</div>
            <div>${ptxs.slice().reverse().map(x=>`<div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;padding:6px 0;border-bottom:1px solid #f1f5f9"><span>${dkey(x)} • ${x.type||''} • ${x.provider||'Moniepoint'} ${x.archived?'<b style="color:#b45309">ARCHIVED</b>':'<b style="color:#059669">ACTIVE</b>'}</span><b>₦${safe(x.amount)} • Profit ₦${safe(x.profit)}</b></div>`).join('') || '<div style="font-size:12px;color:#94a3b8">No transactions in this period yet.</div>'}</div>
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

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

      const _empty = '<div style="text-align:center;padding:18px 10px;color:#94a3b8;font-size:13px">No transactions in this period yet.</div>';
      const _section = (kicker, title, body) => `<div style="background:#fff;border:2px solid #e2e8f0;border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 2px 10px rgba(15,23,42,.05)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">
              <div><div style="font-size:10px;font-weight:800;letter-spacing:2px;color:#b45309">${kicker}</div>
              <div style="font-size:17px;font-weight:900;color:#0f172a;margin-top:2px">${title}</div></div>
              <span style="background:#0f172a;color:#fbbf24;font-size:10px;font-weight:800;letter-spacing:1px;padding:6px 10px;border-radius:9999px;white-space:nowrap">${label.toUpperCase()}</span>
            </div>${body}</div>`;
      const _mini = (name, sub, value, valueSub) => `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px">
              <div style="font-size:14px;font-weight:800;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px">${sub}</div>
              <div style="font-size:16px;font-weight:900;color:#0f172a;margin-top:8px">₦${value}</div>
              ${valueSub?`<div style="font-size:11px;color:#059669;font-weight:700;margin-top:2px">${valueSub}</div>`:''}
            </div>`;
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
          ${_section('BREAKDOWN','By Provider', Object.keys(byProvider).length
            ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+Object.entries(byProvider).sort((a,b)=>b[1].amount-a[1].amount).map(([p,v])=>_mini(p, v.count+' transaction'+(v.count===1?'':'s'), safe(v.amount), 'Profit ₦'+safe(v.profit))).join('')+'</div>'
            : _empty)}
          ${_section('BREAKDOWN','By Transaction Type', Object.keys(byType).length
            ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+Object.entries(byType).sort((a,b)=>b[1].amount-a[1].amount).map(([t,v])=>_mini(t, v.count+' transaction'+(v.count===1?'':'s'), safe(v.amount), '')).join('')+'</div>'
            : _empty)}
          ${_section('REFERENCE / AUDIT','Audit Record',
            '<div style="display:flex;gap:8px;margin-bottom:12px"><span style="flex:1;text-align:center;background:#ecfdf5;color:#065f46;font-size:12px;font-weight:800;padding:8px;border-radius:9999px">'+ptxs.filter(x=>!x.archived).length+' ACTIVE</span><span style="flex:1;text-align:center;background:#fef3c7;color:#92400e;font-size:12px;font-weight:800;padding:8px;border-radius:9999px">'+ptxs.filter(x=>x.archived).length+' ARCHIVED</span></div>'
            + (ptxs.length ? ptxs.slice().reverse().map(x=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:8px">
                <div style="min-width:0"><div style="font-size:14px;font-weight:800;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.type||''} • ${x.provider||'Moniepoint'}</div>
                <div style="font-size:11px;color:#64748b;margin-top:2px">${dkey(x)} <span style="font-weight:800;color:${x.archived?'#b45309':'#059669'}">${x.archived?'ARCHIVED':'ACTIVE'}</span></div></div>
                <div style="text-align:right;white-space:nowrap"><div style="font-size:15px;font-weight:900;color:#0f172a">₦${safe(x.amount)}</div>
                <div style="font-size:11px;color:#059669;font-weight:700">Profit ₦${safe(x.profit)}</div></div></div>`).join('') : _empty)
            + '<div style="font-size:11px;color:#94a3b8;margin-top:4px">Weekly, Monthly and Archived records are retained here for future reference and business evaluation, even after Clear Today / Reset.</div>')}
          ${_section('HOW PROFIT IS WORKED OUT','Profit Breakdown',
            '<div style="background:#0f172a;border-radius:14px;padding:14px;text-align:center"><div style="font-size:13px;font-weight:800;color:#fff">Agent Charge − Service Charge − VAT − Stamp Duty</div>'
            + '<div style="font-size:11px;color:#cbd5e1;margin-top:6px">All-time: '+txs.length+' transactions • Profit ₦'+safe(txs.reduce((s,t)=>s+Number(t.profit||0),0))+'</div></div>')}
        </div>`;
    }catch(e){ console.error('Reports crash isolated', e); }
  }
};

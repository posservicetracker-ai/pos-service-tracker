// FEATURE 09: Transactions - 11 Types - Restored Original Charge Rule - Auto / Manual + Edit / Delete
// Auto: Service auto-calculated from ChargeRules (provider % or CBN ₦100 flat >=₦20k)
// Manual: Agent enters Service manually. VAT / Stamp / Profit still auto from original rule.
// Edit: Load transaction back into form. Delete: Remove and recalc balances.
const TransactionsUI = {
  _editId: null,
  _agentMode: 'auto', _serviceMode: 'auto',

  render(container, state, onAdd){
    const list = (state?.transactions||[]).slice().reverse();
    container.innerHTML = `
    <style>
      .pst-tx{max-width:760px;margin:0 auto;padding:18px 14px 90px;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f172a;box-sizing:border-box}
      .pst-tx *{box-sizing:border-box}
      .pst-tx-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin:4px 2px 16px}
      .pst-tx-eyebrow{font-size:10px;font-weight:800;letter-spacing:2.5px;color:#b45309;text-transform:uppercase}
      .pst-tx h2{margin:3px 0 0;font-size:28px;line-height:1.1;letter-spacing:-.5px}
      .pst-tx-sub{font-size:13px;color:#64748b;margin-top:5px}
      .pst-day{background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1px solid #fde68a;border-radius:18px;padding:14px 16px;margin-bottom:14px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;box-shadow:0 6px 18px rgba(245,158,11,.10)}
      .pst-day b{font-size:15px;color:#78350f}.pst-day span{display:block;font-size:12px;color:#92400e;margin-top:2px}
      .pst-day button{padding:11px 18px;background:#0f172a;color:#fbbf24;border:0;border-radius:999px;font-weight:800;font-size:13px;cursor:pointer;box-shadow:0 8px 18px rgba(15,23,42,.22)}
      .pst-card{background:#fff;border:1px solid #e8edf5;border-radius:24px;padding:20px;box-shadow:0 18px 45px rgba(15,23,42,.08)}
      .pst-label{display:block;font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#64748b;margin:0 0 7px}
      .pst-input{width:100%;padding:15px 16px;border:1.5px solid #dbe3ef;border-radius:14px;font-size:16px;background:#fbfcfe;color:#0f172a;outline:none;transition:.15s}
      .pst-input:focus{border-color:#f59e0b;background:#fff;box-shadow:0 0 0 4px rgba(245,158,11,.15)}
      .pst-amount{font-size:24px;font-weight:800;letter-spacing:-.3px;padding:17px 16px}
      .pst-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}
      @media(max-width:560px){.pst-grid{grid-template-columns:1fr}.pst-tx h2{font-size:24px}.pst-card{padding:16px}}
      .pst-charge{border:1px solid #e8edf5;border-radius:18px;padding:16px;margin-top:16px;background:linear-gradient(180deg,#fff,#fbfcfe)}
      .pst-charge-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}
      .pst-charge h3{margin:0;font-size:16px;letter-spacing:-.2px}
      .pst-dest{font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#b45309;background:#fef3c7;padding:5px 9px;border-radius:999px;white-space:nowrap}
      .pst-dest.blue{color:#1d4ed8;background:#dbeafe}
      .pst-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#eef2f7;border-radius:13px;padding:4px;margin-bottom:12px}
      .pst-seg button{padding:11px;border:0;border-radius:10px;background:transparent;font-weight:700;font-size:14px;color:#64748b;cursor:pointer;transition:.15s}
      .pst-seg button.active{background:#0f172a;color:#fbbf24;box-shadow:0 6px 14px rgba(15,23,42,.22)}
      .pst-note{font-size:12px;line-height:1.5;color:#64748b;margin:8px 2px 0}
      .pst-summary{margin-top:18px;border-radius:20px;overflow:hidden;border:1px solid #1e293b;background:#0f172a;color:#e2e8f0;box-shadow:0 18px 38px rgba(15,23,42,.25)}
      .pst-sum-head{display:flex;justify-content:space-between;align-items:center;padding:16px 18px 12px;border-bottom:1px solid rgba(251,191,36,.25)}
      .pst-sum-head b{color:#fbbf24;font-size:12px;letter-spacing:2.2px;text-transform:uppercase}
      .pst-sum-head span{font-size:11px;color:#94a3b8;font-weight:700}
      .pst-sum-body{padding:8px 18px 14px}
      .pst-row{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:9px 0;border-bottom:1px dashed rgba(148,163,184,.22);font-size:14px}
      .pst-row:last-child{border-bottom:0}
      .pst-row small{display:block;color:#94a3b8;font-size:11px;margin-top:2px}
      .pst-row .val{font-weight:800;color:#fff;white-space:nowrap;font-variant-numeric:tabular-nums}
      .pst-profit{display:flex;justify-content:space-between;align-items:center;gap:14px;background:linear-gradient(90deg,rgba(245,158,11,.18),rgba(74,222,128,.14));padding:15px 18px;border-top:1px solid rgba(251,191,36,.3)}
      .pst-profit small{display:block;color:#cbd5e1;font-size:11px;margin-top:2px}
      .pst-profit .amt{font-size:26px;font-weight:900;color:#4ade80;letter-spacing:-.5px;white-space:nowrap;font-variant-numeric:tabular-nums}
      .pst-save{width:100%;margin-top:18px;padding:17px;border:0;border-radius:16px;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#451a03;font-weight:900;font-size:17px;cursor:pointer;box-shadow:0 14px 28px rgba(245,158,11,.32)}
      .pst-cancel{display:none;width:100%;margin-top:10px;padding:13px;background:#fff;border:1.5px solid #dbe3ef;border-radius:14px;font-weight:800;color:#334155;cursor:pointer}
      .pst-list-head{display:flex;justify-content:space-between;align-items:center;margin:24px 2px 12px}
      .pst-list-head h3{margin:0;font-size:18px}.pst-count{font-size:11px;font-weight:800;color:#b45309;background:#fef3c7;border-radius:999px;padding:5px 10px}
      .pst-item{background:#fff;border:1px solid #e8edf5;border-radius:18px;padding:16px;margin-bottom:10px;box-shadow:0 8px 22px rgba(15,23,42,.05)}
      .pst-item-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
      .pst-item-top b{font-size:15px}.pst-item-top .amt{font-size:17px;font-weight:900;white-space:nowrap}
      .pst-meta{color:#64748b;font-size:12px;line-height:1.65;margin-top:7px}
      .pst-meta b{color:#16a34a}
      .pst-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:13px}
      .pst-actions button{padding:11px;border-radius:12px;font-weight:800;cursor:pointer}
      .pst-edit{background:#0f172a;color:#fbbf24;border:0}.pst-del{background:#fff1f2;color:#be123c;border:1px solid #fecdd3}
      .pst-empty{background:#fff;border:1.5px dashed #cbd5e1;border-radius:18px;padding:28px;text-align:center;color:#64748b;font-size:14px}
    </style>
    <div class="pst-tx">
      <div class="pst-tx-head"><div><div class="pst-tx-eyebrow">POS Service Tracker</div><h2>Add Transaction</h2><div class="pst-tx-sub">Enter amount, confirm charges, save.</div></div></div>
      <div class="pst-day"><div><b>Start New Day</b><span>Clear today's transactions only. Yesterday is kept.</span></div><button onclick="window.startNewDay()">Clear Today</button></div>
      <div class="pst-card">
        <label class="pst-label">Amount (₦)</label>
        <input id="tx-amount" class="pst-input pst-amount" type="number" inputmode="numeric" placeholder="0"/>
        <div class="pst-grid">
          <div><label class="pst-label">Transaction Type</label><select id="tx-type" class="pst-input">
            <option>Withdrawal</option><option>Deposit</option><option>Transfer</option><option>Transfer - Agent (W-T)</option><option>Airtime</option><option>Data</option><option>Electricity</option><option>TV</option><option>Bills</option><option>Betting</option><option>Top Up</option>
          </select></div>
          <div><label class="pst-label">Provider</label><select id="tx-provider" class="pst-input">
            <option>Moniepoint</option><option>OPay</option><option>PalmPay</option><option>Access Closa</option><option>FirstMonie</option><option>Nomba</option><option>Kuda</option><option>FCMB</option><option>Sterling</option><option>UBA</option><option>Wema</option><option>Zenith</option><option>GTBank</option><option>Stanbic</option><option>Others</option>
          </select></div>
        </div>

        <div class="pst-charge">
          <div class="pst-charge-top"><h3>Agent Charge</h3><span class="pst-dest" id="tx-agent-dest">To E-float</span></div>
          <div class="pst-seg"><button id="btn-agent-auto" type="button" class="active">Auto</button><button id="btn-agent-manual" type="button">Manual</button></div>
          <input id="tx-agent" class="pst-input" type="number" inputmode="numeric" placeholder="Agent charge (₦)"/>
          <p class="pst-note" id="tx-agent-note">Auto: filled by rule. You may overwrite it; overwritten Auto still goes to E-float.</p>
        </div>

        <div class="pst-charge">
          <div class="pst-charge-top"><h3>Service Provider Charge</h3><span class="pst-dest blue">From E-float</span></div>
          <div class="pst-seg"><button id="btn-service-auto" type="button" class="active">Auto</button><button id="btn-service-manual" type="button">Manual</button></div>
          <input id="tx-service-manual" class="pst-input" type="number" inputmode="numeric" placeholder="Service provider charge (₦)"/>
          <p class="pst-note" id="tx-service-note">Auto: provider rule / CBN ₦100 flat from ₦20,000.</p>
        </div>

        <div id="tx-preview" class="pst-summary"></div>
        <button id="btn-add-tx" class="pst-save">Save Transaction</button>
        <button id="btn-cancel-edit" class="pst-cancel">Cancel Edit</button>
      </div>

      <div class="pst-list-head"><h3>Today Transactions</h3><span class="pst-count">${list.length} record${list.length===1?'':'s'}</span></div>
      <div id="tx-list">${list.length ? list.map(t=>`
        <div class="pst-item">
          <div class="pst-item-top"><b>${t.type}<br><span style="color:#64748b;font-size:12px;font-weight:600">${String(t.provider||'').trim()}</span></b><span class="amt">₦${Number(t.amount||0).toLocaleString()}</span></div>
          <div class="pst-meta">Agent ₦${Number(t.agentCharge||0).toLocaleString()} (${t.agentMode||'manual'}) • Service ₦${Number(t.service||0).toLocaleString()} (${t.serviceMode||t.mode||'auto'})<br>VAT ₦${Number(t.vat||0).toLocaleString()} • Stamp ₦${Number(t.stamp||0).toLocaleString()} • Profit <b>₦${Number(t.profit||0).toLocaleString()}</b></div>
          <div class="pst-actions"><button class="pst-edit" data-edit="${t.id||t.ts}">Edit</button><button class="pst-del" data-del="${t.id||t.ts}">Delete</button></div>
        </div>`).join('') : '<div class="pst-empty">No transactions yet today.<br>Your first saved transaction will appear here.</div>'}
      </div>
    </div>
    `;
    const paint=(id,on)=>{document.getElementById(id).classList.toggle('active',!!on);};
    const setAgentMode=(m)=>{TransactionsUI._agentMode=m;paint('btn-agent-auto',m==='auto');paint('btn-agent-manual',m==='manual');document.getElementById('tx-agent-dest').textContent=m==='auto'?'To E-float':'To Cash on Hand';
      document.getElementById('tx-agent-note').textContent=m==='auto'?'Auto: filled by rule. You may overwrite it; overwritten Auto still goes to E-float.':'Manual: enter cash collected from customer. Manual Agent Charge goes to Cash on Hand.';
      if(m==='auto') delete document.getElementById('tx-agent').dataset.userEdited; updatePreview();};
    const setServiceMode=(m)=>{TransactionsUI._serviceMode=m;paint('btn-service-auto',m==='auto');paint('btn-service-manual',m==='manual');
      const el=document.getElementById('tx-service-manual'); el.readOnly=(m==='auto'); el.style.background=m==='auto'?'#f1f5f9':'#fff';
      document.getElementById('tx-service-note').textContent=m==='auto'?'Auto: provider rule / CBN ₦100 flat from ₦20,000. Service comes from E-float.':'Manual: enter exact amount provider charged. Service comes from E-float.';
      updatePreview();};

    const updatePreview = () => {
      const amt = Number(document.getElementById('tx-amount').value||0);
      const type = document.getElementById('tx-type').value;
      const provider = document.getElementById('tx-provider').value.trim();
      const agentEl=document.getElementById('tx-agent');
      if(TransactionsUI._agentMode==='auto' && amt>0 && !agentEl.dataset.userEdited) agentEl.value=ChargeRules.getAgentCharge(amt,type);
      const agent=Number(agentEl.value||0);
      const serviceEl=document.getElementById('tx-service-manual');
      if(TransactionsUI._serviceMode==='auto') serviceEl.value=amt>0?ChargeRules.getServiceCharge(amt,provider):'';
      const service=Number(serviceEl.value||0);
      const vat=ChargeRules.calcVAT(agent-service,type);
      const stamp=ChargeRules.calcStamp(amt,type);
      const profit=ChargeRules.calcProfit(agent,service,vat,stamp);
      const n=v=>'₦'+Number(v||0).toLocaleString();
      const row=(label,sub,val)=>'<div class="pst-row"><div>'+label+(sub?'<small>'+sub+'</small>':'')+'</div><span class="val">'+val+'</span></div>';
      document.getElementById('tx-preview').innerHTML=
        '<div class="pst-sum-head"><b>Transaction Summary</b><span>'+type+' • '+provider+'</span></div>'+
        '<div class="pst-sum-body">'+
        row('Amount','',n(amt))+
        row('Agent Charge',TransactionsUI._agentMode+' • to '+(TransactionsUI._agentMode==='auto'?'E-float':'Cash on Hand'),n(agent))+
        row('Service Provider Charge',TransactionsUI._serviceMode+' • from E-float','− '+n(service))+
        row('VAT','','− '+n(vat))+
        row('Stamp Duty','','− '+n(stamp))+
        '</div>'+
        '<div class="pst-profit"><div><b>Profit</b><small>'+n(agent)+' − '+n(service)+' − '+n(vat)+' − '+n(stamp)+'</small></div><span class="amt">'+n(profit)+'</span></div>';
      return {service,vat,stamp,profit,agent};
    };
    document.getElementById('btn-agent-auto').onclick=()=>setAgentMode('auto');
    document.getElementById('btn-agent-manual').onclick=()=>setAgentMode('manual');
    document.getElementById('btn-service-auto').onclick=()=>setServiceMode('auto');
    document.getElementById('btn-service-manual').onclick=()=>setServiceMode('manual');
    ['tx-amount','tx-type','tx-provider','tx-agent','tx-service-manual'].forEach(id=>{
      const el=document.getElementById(id);
      el.addEventListener('input',()=>{if(id==='tx-agent'&&TransactionsUI._agentMode==='auto')el.dataset.userEdited='1';updatePreview();});
      el.addEventListener('change',updatePreview);
    });

    // Save / Update
    document.getElementById('btn-add-tx').onclick = () => {
      const amt = Number(document.getElementById('tx-amount').value||0);
      if(!amt) return alert('Enter amount');
      const calc = updatePreview();
      const tx = {
        id: TransactionsUI._editId || ('tx_'+Date.now()),
        amount: amt,
        type: document.getElementById('tx-type').value,
        provider: document.getElementById('tx-provider').value,
        agentCharge: Number(document.getElementById('tx-agent').value||0),
        service: calc.service, vat: calc.vat, stamp: calc.stamp, profit: calc.profit,
        agentMode: TransactionsUI._agentMode, serviceMode: TransactionsUI._serviceMode, mode: TransactionsUI._agentMode,
        ts: Date.now(),
        date: new Date().toISOString().slice(0,10)
      };
      const _beep=()=>{ try{ if(window.playTxSound) window.playTxSound(); }catch(e){} };
      const _persist=()=>{ try{ if(window.BackupManager) BackupManager.save({opening:state.opening,transactions:state.transactions,archivedTransactions:state.archivedTransactions||[],current:state.current,shop:state.shop}); }catch(e){} };
      if(TransactionsUI._editId){
        const i=(state.transactions||[]).findIndex(x=>String(x.id||x.ts)===String(TransactionsUI._editId));
        if(i===-1){ alert('Edit failed: transaction not found. Refresh and try again.'); return; }
        const orig=state.transactions[i];
        state.transactions[i]={...orig,...tx,id:orig.id||tx.id,ts:orig.ts,date:orig.date};
        TransactionsUI._editId=null; _persist(); _beep();
        TransactionsUI.render(container,state,onAdd);
        alert('Transaction updated. Balances recalculated.');
        return;
      }
      if(typeof onAdd==='function'){ onAdd(tx); }
      else { state.transactions.push(tx); _persist(); _beep(); TransactionsUI.render(container,state,onAdd); }
    };
    document.getElementById('btn-cancel-edit').onclick = () => {
      TransactionsUI._editId = null;
      document.getElementById('btn-add-tx').textContent = 'Save Transaction';
      document.getElementById('btn-cancel-edit').style.display = 'none';
      document.getElementById('tx-amount').value=''; document.getElementById('tx-agent').value='';
      const m = document.getElementById('tx-service-manual'); if(m) m.value='';
      setAgentMode('auto'); setServiceMode('auto');
    };

    // Edit / Delete
    container.querySelectorAll('[data-edit]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-edit');
        const tx = (state?.transactions||[]).find(x => String(x.id||x.ts)===String(id));
        if(!tx) return;
        TransactionsUI._editId = tx.id || tx.ts;
        document.getElementById('tx-amount').value = tx.amount;
        document.getElementById('tx-type').value = tx.type;
        document.getElementById('tx-provider').value = tx.provider;
        setAgentMode(tx.agentMode || 'manual'); setServiceMode(tx.serviceMode || tx.mode || 'auto');
        document.getElementById('tx-agent').value = tx.agentCharge;
        if(TransactionsUI._agentMode==='auto') document.getElementById('tx-agent').dataset.userEdited='1';
        document.getElementById('tx-service-manual').value = tx.service || '';
        document.getElementById('btn-add-tx').textContent = 'Update Transaction';
        document.getElementById('btn-cancel-edit').style.display = 'block';
        updatePreview();
        window.scrollTo({top:0, behavior:'smooth'});
      };
    });
    container.querySelectorAll('[data-del]').forEach(btn => {
      btn.onclick = () => {
        if(!confirm('Delete this transaction? Balances will recalculate.')) return;
        const id = btn.getAttribute('data-del');
        const before=(state.transactions||[]).length;
        state.transactions=(state.transactions||[]).filter(x=>String(x.id||x.ts)!==String(id));
        state.archivedTransactions=(state.archivedTransactions||[]).filter(x=>String(x.id||x.ts)!==String(id));
        if(state.transactions.length===before){ alert('Delete failed: transaction not found. Refresh and try again.'); return; }
        try{ if(window.BackupManager) BackupManager.save({opening:state.opening,transactions:state.transactions,archivedTransactions:state.archivedTransactions,current:state.current,shop:state.shop}); }catch(e){}
        try{ if(window.playTxSound) window.playTxSound(); }catch(e){}
        TransactionsUI.render(container,state,onAdd);
        alert('Transaction deleted. Balances recalculated.');
      };
    });
    setAgentMode(TransactionsUI._agentMode); setServiceMode(TransactionsUI._serviceMode);
  }
};
window.TransactionsUI = TransactionsUI;

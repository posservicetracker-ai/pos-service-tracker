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
      <div style="max-width:768px;margin:0 auto;padding:12px">
        <h2 style="margin:0 0 12px">Add Transaction</h2>
        <div style="background:#fef3c7;border:1px solid #fde68a;border-radius:12px;padding:12px;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
          <div><b style="font-size:14px;color:#92400e">🌅 Start New Day</b><div style="font-size:12px;color:#92400e">Clear today's transactions only. Yesterday is kept.</div></div>
          <button onclick="window.startNewDay()" style="padding:10px 16px;background:#f59e0b;border:0;border-radius:9999px;font-weight:700;font-size:13px;cursor:pointer">Clear Today • Start New Day</button>
        </div>
        <div style="background:#fff;border:1px solid #eee;border-radius:12px;padding:14px">
          <label style="font-size:12px;color:#666">Amount (₦)</label>
          <input id="tx-amount" type="number" placeholder="e.g. 5000" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;margin:4px 0 12px;font-size:16px"/>

          <label style="font-size:12px;color:#666">Type (11)</label>
          <select id="tx-type" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;margin:4px 0 12px">
            <option>Withdrawal</option><option>Deposit</option><option>Transfer</option>
            <option>Transfer - Agent (W-T)</option><option>Airtime</option><option>Data</option>
            <option>Electricity</option><option>TV</option><option>Bills</option>
            <option>Betting</option><option>Top Up</option>
          </select>

          <label style="font-size:12px;color:#666">Provider (15)</label>
          <select id="tx-provider" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;margin:4px 0 12px">
            <option> Moniepoint</option><option> OPay</option><option>PalmPay</option><option>Access Closa</option>
            <option>FirstMonie</option><option>Nomba</option><option>Kuda</option><option> FCMB</option>
            <option> Sterling</option><option>UBA</option><option> Wema</option><option> Zenith</option>
            <option> GTBank</option><option> Stanbic</option><option>Others</option>
          </select>

          <div style="border:1px solid #fde68a;background:#fffbeb;border-radius:12px;padding:12px;margin-bottom:12px">
            <b style="font-size:14px">Agent Charge</b>
            <div style="display:flex;gap:8px;margin:8px 0">
              <button id="btn-agent-auto" type="button" style="flex:1;padding:10px;border-radius:8px;border:1px solid #f59e0b;background:#f59e0b;font-weight:700">Auto</button>
              <button id="btn-agent-manual" type="button" style="flex:1;padding:10px;border-radius:8px;border:1px solid #ddd;background:#fff;font-weight:600">Manual</button>
            </div>
            <input id="tx-agent" type="number" placeholder="Agent charge (₦)" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;font-size:16px"/>
            <p id="tx-agent-note" style="font-size:11px;color:#666;margin:6px 0 0">Auto: filled by rule. You may overwrite it; overwritten Auto still goes to E-float.</p>
          </div>

          <div style="border:1px solid #dbeafe;background:#eff6ff;border-radius:12px;padding:12px;margin-bottom:12px">
            <b style="font-size:14px">Service Provider Charge</b>
            <div style="display:flex;gap:8px;margin:8px 0">
              <button id="btn-service-auto" type="button" style="flex:1;padding:10px;border-radius:8px;border:1px solid #2563eb;background:#2563eb;color:#fff;font-weight:700">Auto</button>
              <button id="btn-service-manual" type="button" style="flex:1;padding:10px;border-radius:8px;border:1px solid #ddd;background:#fff;font-weight:600">Manual</button>
            </div>
            <input id="tx-service-manual" type="number" placeholder="Service provider charge (₦)" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;font-size:16px"/>
            <p id="tx-service-note" style="font-size:11px;color:#666;margin:6px 0 0">Auto: provider rule / CBN ₦100 flat from ₦20,000. Service comes from E-float.</p>
          </div>

          <div id="tx-preview" style="background:#0f172a;color:#fff;border:2px solid #f59e0b;border-radius:14px;padding:14px;font-size:14px;line-height:1.7;margin-bottom:12px">
            <b style="color:#fbbf24;font-size:15px">Transaction Summary</b><br>Select type and enter amount.
          </div>

          <button id="btn-add-tx" style="width:100%;padding:14px;background:#f59e0b;border:0;border-radius:10px;font-weight:700;font-size:16px">Save Transaction</button>
          <button id="btn-cancel-edit" style="display:none;width:100%;margin-top:8px;padding:10px;background:#fff;border:1px solid #ddd;border-radius:10px;font-weight:600">Cancel Edit</button>
        </div>

        <h3 style="margin:16px 0 8px">Today Transactions</h3>
        <div id="tx-list">${list.length ? list.map(t=>`
          <div style="background:#fff;border:1px solid #eee;border-radius:10px;padding:10px;margin-bottom:8px;font-size:13px">
            <div style="display:flex;justify-content:space-between"><b>${t.type} • ${t.provider}</b><b>₦${Number(t.amount||0).toLocaleString()}</b></div>
            <div style="color:#666;font-size:12px;margin-top:4px">Type: ${t.type} • Agent ₦${Number(t.agentCharge||0).toLocaleString()} • Service ₦${Number(t.service||0).toLocaleString()} • VAT ₦${Number(t.vat||0).toLocaleString()} • Stamp ₦${Number(t.stamp||0).toLocaleString()} • Profit ₦${Number(t.profit||0).toLocaleString()} • Agent ${t.agentMode||'manual'} • Service ${t.serviceMode||t.mode||'auto'}</div>
            <div style="display:flex;gap:8px;margin-top:8px">
              <button data-edit="${t.id||t.ts}" style="flex:1;padding:8px;background:#fff;border:1px solid #ddd;border-radius:8px;font-weight:600">Edit</button>
              <button data-del="${t.id||t.ts}" style="flex:1;padding:8px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:8px;font-weight:600">Delete</button>
            </div>
          </div>`).join('') : '<div style="color:#666;font-size:13px">No transactions yet</div>'}
        </div>
      </div>
    `;

    const paint=(id,on,color)=>{const e=document.getElementById(id);e.style.background=on?color:'#fff';e.style.color=on&&color==='#2563eb'?'#fff':'#111';e.style.fontWeight=on?'700':'600';};
    const setAgentMode=(m)=>{TransactionsUI._agentMode=m;paint('btn-agent-auto',m==='auto','#f59e0b');paint('btn-agent-manual',m==='manual','#f59e0b');
      document.getElementById('tx-agent-note').textContent=m==='auto'?'Auto: filled by rule. You may overwrite it; overwritten Auto still goes to E-float.':'Manual: enter cash collected from customer. Manual Agent Charge goes to Cash on Hand.';
      if(m==='auto') delete document.getElementById('tx-agent').dataset.userEdited; updatePreview();};
    const setServiceMode=(m)=>{TransactionsUI._serviceMode=m;paint('btn-service-auto',m==='auto','#2563eb');paint('btn-service-manual',m==='manual','#2563eb');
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
      document.getElementById('tx-preview').innerHTML=
        '<b style="color:#fbbf24;font-size:15px">Transaction Summary</b><br>'+
        'Type: <b>'+type+'</b> • Provider: <b>'+provider+'</b><br>'+
        'Amount: <b>'+n(amt)+'</b><br>'+
        'Agent Charge ('+TransactionsUI._agentMode+'): <b>'+n(agent)+'</b> → '+(TransactionsUI._agentMode==='auto'?'E-float':'Cash on Hand')+'<br>'+
        'Service Provider Charge ('+TransactionsUI._serviceMode+'): <b>'+n(service)+'</b> → from E-float<br>'+
        'VAT: '+n(vat)+' • Stamp Duty: '+n(stamp)+'<br>'+
        'Profit: <b style="color:#4ade80">'+n(profit)+'</b> <span style="color:#cbd5e1">('+n(agent)+' − '+n(service)+' − '+n(vat)+' − '+n(stamp)+')</span>';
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

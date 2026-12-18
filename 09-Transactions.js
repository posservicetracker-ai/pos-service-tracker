// FEATURE 09: Transactions - 11 Types - Restored Original Charge Rule - Auto / Manual + Edit / Delete
// Auto: Service auto-calculated from ChargeRules (provider % or CBN ₦100 flat >=₦20k)
// Manual: Agent enters Service manually. VAT / Stamp / Profit still auto from original rule.
// Edit: Load transaction back into form. Delete: Remove and recalc balances.
const TransactionsUI = {
  _editId: null,
  _mode: 'auto', // 'auto' | 'manual'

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

          <label style="font-size:12px;color:#666">Charge Mode</label>
          <div style="display:flex;gap:8px;margin:4px 0 12px">
            <button id="btn-mode-auto" type="button" style="flex:1;padding:10px;border-radius:8px;border:1px solid #f59e0b;background:#f59e0b;font-weight:700">Auto</button>
            <button id="btn-mode-manual" type="button" style="flex:1;padding:10px;border-radius:8px;border:1px solid #ddd;background:#fff;font-weight:600">Manual</button>
          </div>
          <p id="tx-mode-note" style="font-size:11px;color:#666;margin:-6px 0 10px">Auto: Service auto from provider rule / CBN ₦100 flat ≥₦20,000.</p>

          <div id="tx-manual-wrap" style="display:none">
            <label style="font-size:12px;color:#666">Service Charge (₦) - Manual - what provider charged you</label>
            <input id="tx-service-manual" type="number" placeholder="e.g. 25" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;margin:4px 0 12px"/>
          </div>

          <label style="font-size:12px;color:#666">Agent Charge - Auto in Auto mode, editable</label>
          <input id="tx-agent" type="number" placeholder="e.g. 100" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;margin:4px 0 12px"/>

          <div id="tx-preview" style="background:#f9fafb;border-radius:8px;padding:10px;font-size:13px;color:#333;margin-bottom:12px">
            Transaction Summary: select type and enter amount
          </div>

          <button id="btn-add-tx" style="width:100%;padding:14px;background:#f59e0b;border:0;border-radius:10px;font-weight:700;font-size:16px">Save Transaction</button>
          <button id="btn-cancel-edit" style="display:none;width:100%;margin-top:8px;padding:10px;background:#fff;border:1px solid #ddd;border-radius:10px;font-weight:600">Cancel Edit</button>
        </div>

        <h3 style="margin:16px 0 8px">Today Transactions</h3>
        <div id="tx-list">${list.length ? list.map(t=>`
          <div style="background:#fff;border:1px solid #eee;border-radius:10px;padding:10px;margin-bottom:8px;font-size:13px">
            <div style="display:flex;justify-content:space-between"><b>${t.type} • ${t.provider}</b><b>₦${Number(t.amount||0).toLocaleString()}</b></div>
            <div style="color:#666;font-size:12px;margin-top:4px">Type: ${t.type} • Agent ₦${Number(t.agentCharge||0).toLocaleString()} • Service ₦${Number(t.service||0).toLocaleString()} • VAT ₦${Number(t.vat||0).toLocaleString()} • Stamp ₦${Number(t.stamp||0).toLocaleString()} • Profit ₦${Number(t.profit||0).toLocaleString()} • ${t.mode||'auto'}</div>
            <div style="display:flex;gap:8px;margin-top:8px">
              <button data-edit="${t.id||t.ts}" style="flex:1;padding:8px;background:#fff;border:1px solid #ddd;border-radius:8px;font-weight:600">Edit</button>
              <button data-del="${t.id||t.ts}" style="flex:1;padding:8px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:8px;font-weight:600">Delete</button>
            </div>
          </div>`).join('') : '<div style="color:#666;font-size:13px">No transactions yet</div>'}
        </div>
      </div>
    `;

    const setMode = (m) => {
      TransactionsUI._mode = m;
      document.getElementById('btn-mode-auto').style.background = m==='auto' ? '#f59e0b' : '#fff';
      document.getElementById('btn-mode-manual').style.background = m==='manual' ? '#f59e0b' : '#fff';
      document.getElementById('tx-manual-wrap').style.display = m==='manual' ? 'block' : 'none';
      document.getElementById('tx-mode-note').textContent = m==='auto'
        ? 'Auto: Service auto from provider rule / CBN ₦100 flat ≥₦20,000.'
        : 'Manual: You enter Service. VAT / Stamp / Profit still auto from original rule.';
      updatePreview();
    };

    const updatePreview = () => {
      const amt = Number(document.getElementById('tx-amount').value||0);
      const type = document.getElementById('tx-type').value;
      const provider = document.getElementById('tx-provider').value;
      if(TransactionsUI._mode==='auto' && amt>0 && typeof ChargeRules.getAgentCharge==='function'){
        const suggested = ChargeRules.getAgentCharge(amt, type);
        const agentEl = document.getElementById('tx-agent');
        if(agentEl && !agentEl.dataset.userEdited) agentEl.value = suggested;
      }
      const agent = Number(document.getElementById('tx-agent').value||0);
      // ORIGINAL CHARGE RULE RESTORED
      const service = TransactionsUI._mode==='manual'
        ? Number(document.getElementById('tx-service-manual').value||0)
        : ChargeRules.getServiceCharge(amt, provider); // CBN ₦100 flat >=₦20k else provider %
      const vat = ChargeRules.calcVAT(agent - service, type);
      const stamp = ChargeRules.calcStamp(amt, type);
      const profit = ChargeRules.calcProfit(agent, service, vat, stamp);
      document.getElementById('tx-preview').textContent =
        `${type} • ${provider} • Amount ₦${amt.toLocaleString()} • Agent ₦${agent.toLocaleString()} • Service ₦${service.toLocaleString()} • VAT ₦${vat.toLocaleString()} • Stamp ₦${stamp.toLocaleString()} • Profit ₦${profit.toLocaleString()}`;
      return {service, vat, stamp, profit};
    };

    document.getElementById('btn-mode-auto').onclick = () => setMode('auto');
    document.getElementById('btn-mode-manual').onclick = () => setMode('manual');
    ['tx-amount','tx-type','tx-provider','tx-agent','tx-service-manual'].forEach(id => {
      const el = document.getElementById(id);
      if(el){ el.addEventListener('input', ()=>{ if(id==='tx-agent') el.dataset.userEdited='1'; updatePreview(); }); el.addEventListener('change', updatePreview); }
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
        mode: TransactionsUI._mode,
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
      setMode('auto');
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
        document.getElementById('tx-agent').value = tx.agentCharge;
        setMode(tx.mode || 'auto');
        const m = document.getElementById('tx-service-manual'); if(m) m.value = tx.service || '';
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
    setMode(TransactionsUI._mode);
  }
};
window.TransactionsUI = TransactionsUI;

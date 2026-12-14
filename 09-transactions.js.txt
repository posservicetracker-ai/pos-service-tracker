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
      <div style="max-width:768px;margin:0 auto;padding:14px">
        <div style="background:#0f172a;border-radius:14px;padding:16px;margin-bottom:14px"><h2 style="margin:0;color:#fff;font-size:22px">Add Transaction</h2><p style="margin:4px 0 0;color:#cbd5e1;font-size:14px">Enter the amount. Charges fill themselves. You can type over either charge.</p></div>
        
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:18px;box-shadow:0 2px 12px rgba(15,23,42,.05)">
          <label style="font-size:15px;color:#0f172a;font-weight:700">Amount (₦)</label>
          <input id="tx-amount" type="number" placeholder="e.g. 5000" style="width:100%;padding:16px;border:1px solid #cbd5e1;border-radius:12px;margin:6px 0 14px;font-size:17px;font-weight:600"/>

          <label style="font-size:15px;color:#0f172a;font-weight:700">Type (11)</label>
          <select id="tx-type" style="width:100%;padding:16px;border:1px solid #cbd5e1;border-radius:12px;margin:6px 0 14px;font-size:16px">
            <option>Withdrawal</option><option>Deposit</option><option>Transfer</option>
            <option>Transfer - Agent (W-T)</option><option>Airtime</option><option>Data</option>
            <option>Electricity</option><option>TV</option><option>Bills</option>
            <option>Betting</option><option>Top Up</option>
          </select>

          <label style="font-size:15px;color:#0f172a;font-weight:700">Provider (15)</label>
          <select id="tx-provider" style="width:100%;padding:16px;border:1px solid #cbd5e1;border-radius:12px;margin:6px 0 14px;font-size:16px">
            <option> Moniepoint</option><option> OPay</option><option>PalmPay</option><option>Access Closa</option>
            <option>FirstMonie</option><option>Nomba</option><option>Kuda</option><option> FCMB</option>
            <option> Sterling</option><option>UBA</option><option> Wema</option><option> Zenith</option>
            <option> GTBank</option><option> Stanbic</option><option>Others</option>
          </select>

          <label style="font-size:15px;color:#0f172a;font-weight:700">Charge Mode</label>
          <div style="display:flex;gap:8px;margin:4px 0 12px">
            <button id="btn-mode-auto" type="button" style="flex:1;padding:14px;border-radius:12px;font-size:16px;border:1px solid #f59e0b;background:#f59e0b;font-weight:700">Auto</button>
            <button id="btn-mode-manual" type="button" style="flex:1;padding:14px;border-radius:12px;font-size:16px;border:1px solid #ddd;background:#fff;font-weight:600">Manual</button>
          </div>
          <p id="tx-mode-note" style="font-size:14px;color:#475569;margin:-4px 0 12px;line-height:1.5">Auto: Service auto from provider rule / CBN ₦100 flat ≥₦20,000.</p>

          <label style="font-size:15px;color:#0f172a;font-weight:700">Agent Charge (₦) <span id="tx-agent-tag" style="color:#059669;font-size:13px">• Auto</span></label>
          <p style="font-size:13px;color:#64748b;margin:2px 0 6px">Paid by customer in CASH — goes to Cash on Hand.</p>
          <input id="tx-agent" type="number" placeholder="Auto fills it — or type over it" style="width:100%;padding:16px;border:1px solid #cbd5e1;border-radius:12px;margin:6px 0 14px;font-size:17px;font-weight:600"/>

          <label style="font-size:15px;color:#0f172a;font-weight:700">Service Charge (₦) <span id="tx-service-tag" style="color:#059669;font-size:13px">• Auto</span></label>
          <p style="font-size:13px;color:#64748b;margin:2px 0 6px">What the provider charged you — comes out of E-float.</p>
          <input id="tx-service-manual" type="number" placeholder="Auto fills it — or type over it" readonly style="width:100%;padding:16px;border:1px solid #cbd5e1;border-radius:12px;margin:6px 0 14px;font-size:17px;font-weight:600;background:#f8fafc"/>

          <div id="tx-preview" style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:14px;font-size:15px;color:#065f46;margin-bottom:14px;font-weight:600;line-height:1.6">
            Service: ₦0 • VAT: ₦0 • Stamp: ₦0 • Profit: ₦0
          </div>

          <button id="btn-add-tx" style="width:100%;padding:17px;background:#f59e0b;border:0;border-radius:12px;font-weight:800;font-size:17px">Save Transaction</button>
          <button id="btn-cancel-edit" style="display:none;width:100%;margin-top:8px;padding:10px;background:#fff;border:1px solid #ddd;border-radius:10px;font-weight:600">Cancel Edit</button>
        </div>

        <h3 style="margin:16px 0 8px">Today Transactions</h3>
        <div id="tx-list">${list.length ? list.map(t=>`
          <div style="background:#fff;border:1px solid #eee;border-radius:10px;padding:10px;margin-bottom:8px;font-size:13px">
            <div style="display:flex;justify-content:space-between"><b>${t.type} • ${t.provider}</b><b>₦${Number(t.amount||0).toLocaleString()}</b></div>
            <div style="color:#666;font-size:12px;margin-top:4px">Agent ₦${Number(t.agentCharge||0).toLocaleString()} • Service ₦${Number(t.service||0).toLocaleString()} • VAT ₦${Number(t.vat||0).toLocaleString()} • Stamp ₦${Number(t.stamp||0).toLocaleString()} • Profit ₦${Number(t.profit||0).toLocaleString()} • ${t.mode||'auto'}</div>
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
      const svc=document.getElementById('tx-service-manual');
      if(svc){ svc.readOnly=(m==='auto'); svc.style.background=m==='auto'?'#f8fafc':'#fff'; }
      const at=document.getElementById('tx-agent-tag'); if(at) at.textContent=m==='auto'?'• Auto':'• Manual';
      const st=document.getElementById('tx-service-tag'); if(st) st.textContent=m==='auto'?'• Auto':'• Manual';
      const ag=document.getElementById('tx-agent'); if(ag && m==='auto') delete ag.dataset.userEdited;
      if(svc && m==='auto') delete svc.dataset.userEdited;
      document.getElementById('tx-mode-note').textContent = m==='auto'
        ? 'Auto: Service auto from provider rule / CBN ₦100 flat ≥₦20,000.'
        : 'Manual: You enter Service. VAT / Stamp / Profit still auto from original rule.';
      updatePreview();
    };

    const updatePreview = () => {
      const amt = Number(document.getElementById('tx-amount').value||0);
      const type = document.getElementById('tx-type').value;
      const provider = document.getElementById('tx-provider').value;
      const key = amt+'|'+type+'|'+provider;
      if(TransactionsUI._mode==='auto' && amt>0 && typeof ChargeRules.getAgentCharge==='function'){
        const agentEl = document.getElementById('tx-agent');
        if(agentEl && TransactionsUI._lastAutoKey!==key){ agentEl.value = ChargeRules.getAgentCharge(amt, type); delete agentEl.dataset.userEdited; TransactionsUI._lastAutoKey = key; }
      }
      const agent = Number(document.getElementById('tx-agent').value||0);
      // ORIGINAL CHARGE RULE RESTORED
      const service = TransactionsUI._mode==='manual'
        ? Number(document.getElementById('tx-service-manual').value||0)
        : ChargeRules.getServiceCharge(amt, provider); // CBN ₦100 flat >=₦20k else provider %
      if(TransactionsUI._mode==='auto'){ const se=document.getElementById('tx-service-manual'); if(se) se.value = service; }
      const vat = ChargeRules.calcVAT(agent - service, type);
      const stamp = ChargeRules.calcStamp(amt, type);
      const profit = ChargeRules.calcProfit(agent, service, vat, stamp);
      document.getElementById('tx-preview').textContent =
        `Service: ₦${service.toLocaleString()} • VAT: ₦${vat.toLocaleString()} • Stamp: ₦${stamp.toLocaleString()} • Profit: ₦${profit.toLocaleString()}`;
      return {service, vat, stamp, profit};
    };

    document.getElementById('btn-mode-auto').onclick = () => setMode('auto');
    document.getElementById('btn-mode-manual').onclick = () => setMode('manual');
    ['tx-amount','tx-type','tx-provider','tx-agent','tx-service-manual'].forEach(id => {
      const el = document.getElementById(id);
      if(el){ el.addEventListener('input', ()=>{ if(id==='tx-agent'||id==='tx-service-manual') el.dataset.userEdited='1'; updatePreview(); }); el.addEventListener('change', updatePreview); }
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
      if(typeof onAdd==='function' && !TransactionsUI._editId){ onAdd(tx); }
      else if(TransactionsUI._editId && window._updateTx) window._updateTx(tx);
      else if(window._addTx) window._addTx(tx);
      else { try{ localStorage.setItem('pos_transactions', JSON.stringify([...(state?.transactions||[]), tx])); }catch(e){} }
      TransactionsUI._editId = null; TransactionsUI._lastAutoKey = '';
    };
    document.getElementById('btn-cancel-edit').onclick = () => {
      TransactionsUI._editId = null; TransactionsUI._lastAutoKey = '';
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
        if(window._deleteTx) window._deleteTx(id);
      };
    });
    setMode(TransactionsUI._mode);
  }
};
window.TransactionsUI = TransactionsUI;

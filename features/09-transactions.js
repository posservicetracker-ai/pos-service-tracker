// FEATURE 09 v6.1 PHONE-FIRST: Transactions - Auto / Manual Service + Auto / By Hand Agent + Edit / Delete
// PHONE FIRST: single column, every card 100% width. No side-by-side grid - this app is used on phones.
// Agent: TWO modes. Auto = rule fills it every time, field locked. By Hand = you type it, app never overwrites.
// Old userEdited lock DELETED - it froze Agent after one hand entry.
// Auto: Service auto-calculated from ChargeRules (provider % or CBN ₦100 flat >=₦20k)
// Manual: Agent enters Service manually. VAT / Stamp / Profit still auto from original rule.
// Edit: Load transaction back into form. Delete: Remove and recalc balances.
const TransactionsUI = {
  _editId: null,
  _mode: 'auto', // 'auto' | 'manual' (Service)
  _agentMode: 'auto', // 'auto' | 'hand' (Agent - NEW v6)

  render(container, state, onAdd){
    const list = (state?.transactions||[]).slice().reverse();
    container.innerHTML = `
      <div style="width:100%;max-width:100%;margin:0;padding:12px;padding-bottom:110px;box-sizing:border-box">
        <h2 style="margin:0 0 12px">Add Transaction</h2>
        <div style="background:#fef3c7;border:1px solid #fde68a;border-radius:12px;padding:12px;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
          <div><b style="font-size:14px;color:#92400e">🌅 Start New Day</b><div style="font-size:12px;color:#92400e">Clear today's transactions only. Yesterday is kept.</div></div>
          <button onclick="window.startNewDay()" style="padding:10px 16px;background:#f59e0b;border:0;border-radius:9999px;font-weight:700;font-size:13px;cursor:pointer">Clear Today • Start New Day</button>
        </div>
        <div style="background:#fff;border:1px solid #eee;border-radius:12px;padding:14px;width:100%;box-sizing:border-box">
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
            <option>Moniepoint</option><option>OPay</option><option>PalmPay</option><option>Access Closa</option>
            <option>FirstMonie</option><option>Nomba</option><option>Kuda</option><option>FCMB</option>
            <option>Sterling</option><option>UBA</option><option>Wema</option><option> Zenith</option>
            <option>GTBank</option><option>Stanbic</option><option>Others</option>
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

          <label style="font-size:12px;color:#666">Agent Charge - how do you want it?</label>
          <div style="display:flex;gap:8px;margin:4px 0 8px">
            <button id="btn-agent-auto" type="button" style="flex:1;padding:12px;border-radius:8px;border:1px solid #f59e0b;background:#f59e0b;font-weight:700">Auto - rule fills it</button>
            <button id="btn-agent-hand" type="button" style="flex:1;padding:12px;border-radius:8px;border:1px solid #ddd;background:#fff;font-weight:600">By Hand - I type it</button>
          </div>
          <p id="tx-agent-note" style="font-size:11px;color:#666;margin:0 0 8px">Auto: Agent fills itself from the rule when you enter Amount. You cannot type over it.</p>
          <label style="font-size:12px;color:#666">Agent Charge (₦)</label>
          <input id="tx-agent" type="number" placeholder="Auto fills it - or switch to By Hand and type" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;margin:4px 0 12px;box-sizing:border-box"/>

          <div id="tx-preview" style="background:#fef3c7;border:2px solid #f59e0b;border-radius:8px;padding:12px;font-size:14px;font-weight:700;color:#0f172a;margin-bottom:12px;box-sizing:border-box">
            Agent: ₦0 • Service: ₦0 • VAT: ₦0 • Stamp: ₦0 • Profit: ₦0
          </div>

          <button id="btn-add-tx" style="width:100%;padding:14px;background:#f59e0b;border:0;border-radius:10px;font-weight:700;font-size:16px">Save Transaction</button>
          <button id="btn-cancel-edit" style="display:none;width:100%;margin-top:8px;padding:10px;background:#fff;border:1px solid #ddd;border-radius:10px;font-weight:600">Cancel Edit</button>
        </div>

        <h3 style="margin:16px 0 8px">Today Transactions</h3>
        <div id="tx-list">${list.length ? list.map(t=>`
          <div style="background:#fff;border:1px solid #eee;border-radius:10px;padding:10px;margin-bottom:8px;font-size:13px;width:100%;box-sizing:border-box">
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
      document.getElementById('tx-manual-wrap').style.display = m==='manual' ? 'block' : 'none';
      document.getElementById('tx-mode-note').textContent = m==='auto'
        ? 'Auto: Service auto from provider rule / CBN ₦100 flat ≥₦20,000.'
        : 'Manual: You enter Service. VAT / Stamp / Profit still auto from original rule.';
      updatePreview();
    };

    // v6: two honest Agent modes. Auto = rule fills it EVERY time, field locked.
    // By Hand = your typed value, app NEVER overwrites it. No hidden lock anywhere.
    const setAgentMode = (m) => {
      TransactionsUI._agentMode = m;
      const autoBtn = document.getElementById('btn-agent-auto');
      const handBtn = document.getElementById('btn-agent-hand');
      const agentEl = document.getElementById('tx-agent');
      if(autoBtn) autoBtn.style.background = m==='auto' ? '#f59e0b' : '#fff';
      if(handBtn) handBtn.style.background = m==='hand' ? '#f59e0b' : '#fff';
      if(agentEl){ agentEl.readOnly = (m==='auto'); agentEl.style.background = m==='auto' ? '#f8fafc' : '#fff'; if(m==='auto') agentEl.value=''; }
      const note = document.getElementById('tx-agent-note');
      if(note) note.textContent = m==='auto'
        ? 'Auto: Agent fills itself from the rule when you enter Amount. You cannot type over it.'
        : 'By Hand: Type the Agent charge yourself. The app will use exactly what you typed.';
      updatePreview();
    };
    const updatePreview = () => {
      const amt = Number(document.getElementById('tx-amount').value||0);
      const type = document.getElementById('tx-type').value;
      const provider = (document.getElementById('tx-provider').value||'').trim();
      if(TransactionsUI._agentMode==='auto' && amt>0 && typeof ChargeRules.getAgentCharge==='function'){
        const suggested = ChargeRules.getAgentCharge(amt, type);
        const agentEl = document.getElementById('tx-agent');
        if(agentEl) agentEl.value = suggested; // v6: Auto ALWAYS refills. No lock.
      }
      const agent = Number(document.getElementById('tx-agent').value||0);
      // ORIGINAL CHARGE RULE RESTORED
      const service = TransactionsUI._mode==='manual'
        ? Number(document.getElementById('tx-service-manual').value||0)
        : ChargeRules.getServiceCharge(amt, provider); // CBN ₦100 flat >=₦20k else provider %
      const vat = ChargeRules.calcVAT(agent - service, type);
      const stamp = ChargeRules.calcStamp(amt, type);
      const profit = ChargeRules.calcProfit(agent, service, vat, stamp);
      const _prev = document.getElementById('tx-preview');
      if(TransactionsUI._agentMode==='hand' && !agent && amt>0){
        _prev.textContent = 'By Hand: type your Agent charge above, then Profit will show here.';
      } else {
        _prev.textContent = `Agent: ₦${agent.toLocaleString()} • Service: ₦${service.toLocaleString()} • VAT: ₦${vat.toLocaleString()} • Stamp: ₦${stamp.toLocaleString()} • Profit: ₦${profit.toLocaleString()}`;
      }
      return {service, vat, stamp, profit};
    };

    document.getElementById('btn-agent-auto').onclick = () => { setAgentMode('auto'); setTimeout(updatePreview, 30); };
    document.getElementById('btn-agent-hand').onclick = () => setAgentMode('hand');
    document.getElementById('btn-mode-auto').onclick = () => setMode('auto');
    document.getElementById('btn-mode-manual').onclick = () => setMode('manual');
    ['tx-amount','tx-type','tx-provider','tx-agent','tx-service-manual'].forEach(id => {
      const el = document.getElementById(id);
      if(el){ el.addEventListener('input', updatePreview); el.addEventListener('change', updatePreview); }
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
        provider: (document.getElementById('tx-provider').value||'').trim(),
        agentMode: TransactionsUI._agentMode,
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
      TransactionsUI._editId = null;
    };
    document.getElementById('btn-cancel-edit').onclick = () => {
      TransactionsUI._editId = null;
      document.getElementById('btn-add-tx').textContent = 'Save Transaction';
      document.getElementById('btn-cancel-edit').style.display = 'none';
      document.getElementById('tx-amount').value=''; document.getElementById('tx-agent').value=''; setAgentMode('auto');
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
        setAgentMode(tx.agentMode || 'auto');
        if((tx.agentMode||'auto')==='hand') document.getElementById('tx-agent').value = tx.agentCharge;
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
    // FIX v6.1: ALWAYS open on Auto. Old code remembered By Hand forever, so once you
    // tapped By Hand one time, Transactions opened on By Hand every time after -
    // and Agent never filled again. By Hand is now a per-visit choice only.
    TransactionsUI._agentMode = 'auto';
    setMode(TransactionsUI._mode);
    setAgentMode('auto');
  }
};
window.TransactionsUI = TransactionsUI;

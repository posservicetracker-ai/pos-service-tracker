// FEATURE 09 v7.1 - ORIGINAL RULE RESTORED:
// ONE Charge Mode - Auto / Manual - applies to BOTH Provider (Service) AND Agent.
// Auto: BOTH auto-fill from the rule. Manual overwrite Auto: in Auto mode you can
//   still type over EITHER field, and what you typed STICKS (per-field, with a badge).
//   Tap 'Reset to Auto values' to let the rule fill both again.
// Manual: you type BOTH charges by hand, no auto-fill at all.
// Money reality (Nigeria POS): Agent charge is paid by customer IN CASH -> goes to Cash on Hand.
//   Service charge is what the provider takes -> comes out of E-float. Engine (02) already does this:
//   Withdrawal: Cash = -Amount + Agent, E-float = +Amount - Service. Profit = Agent - Service - VAT - Stamp.
const TransactionsUI = {
  _editId: null,
  _mode: 'auto', // 'auto' | 'manual' - ONE mode for BOTH charges (original rule)
  _agentOver: false,   // true when user typed over the Auto Agent value
  _serviceOver: false, // true when user typed over the Auto Service value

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
          <p id="tx-mode-note" style="font-size:11px;color:#666;margin:-6px 0 10px">Auto: BOTH charges fill themselves - Agent from the agent rule, Service from provider rule / CBN ₦100 flat ≥₦20,000. You can still type over either one - what you type sticks.</p>

          <label style="font-size:12px;color:#666">Agent Charge (₦) <span id="tx-agent-badge" style="font-size:11px;font-weight:700;color:#059669">• Auto</span></label>
          <div style="font-size:11px;color:#666;margin:2px 0 4px">Paid by customer in CASH - goes to Cash on Hand.</div>
          <input id="tx-agent" type="number" placeholder="Auto fills it - or type over it" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;margin:4px 0 12px;box-sizing:border-box;font-size:16px"/>

          <label style="font-size:12px;color:#666">Service Charge (₦) - what provider charged you <span id="tx-service-badge" style="font-size:11px;font-weight:700;color:#059669">• Auto</span></label>
          <div style="font-size:11px;color:#666;margin:2px 0 4px">Taken by provider - comes out of E-float.</div>
          <input id="tx-service" type="number" placeholder="Auto fills it - or type over it" style="width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;margin:4px 0 8px;box-sizing:border-box;font-size:16px"/>
          <button id="btn-reset-auto" type="button" style="display:none;width:100%;padding:10px;background:#fff;border:1px solid #f59e0b;color:#92400e;border-radius:8px;font-weight:700;font-size:13px;margin-bottom:12px">↺ Reset both to Auto values</button>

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

    const badge = (el, over, manual) => { if(!el) return; el.textContent = manual ? '• You type' : (over ? '• You typed - sticks' : '• Auto'); el.style.color = (over||manual) ? '#b45309' : '#059669'; };
    const setMode = (m) => {
      // FIX v7.1: tapping Auto means "fill BOTH from the rule again". Old code kept a hidden
      // overwrite flag forever, so once you typed in Agent, Auto never refilled it again
      // while Service kept refilling - exactly the "only provider fees fill" bug.
      if(m==='auto'){ TransactionsUI._agentOver = false; TransactionsUI._serviceOver = false; }
      TransactionsUI._mode = m;
      document.getElementById('btn-mode-auto').style.background = m==='auto' ? '#f59e0b' : '#fff';
      document.getElementById('btn-mode-manual').style.background = m==='manual' ? '#f59e0b' : '#fff';
      document.getElementById('tx-mode-note').textContent = m==='auto'
        ? 'Auto: BOTH charges fill themselves - Agent from the agent rule, Service from provider rule / CBN ₦100 flat ≥₦20,000. You can still type over either one - what you type sticks.'
        : 'Manual: You type BOTH charges by hand. No auto-fill. VAT / Stamp / Profit still auto from original rule.';
      updatePreview();
    };
    const resetOverwrites = () => {
      TransactionsUI._agentOver = false; TransactionsUI._serviceOver = false;
      updatePreview();
    };
    // ORIGINAL RULE: in Auto, refill ONLY a field the user has NOT typed over.
    // In Manual, never auto-fill - both fields are the user's own numbers.
    const updatePreview = () => {
      const amt = Number(document.getElementById('tx-amount').value||0);
      const type = document.getElementById('tx-type').value;
      const provider = (document.getElementById('tx-provider').value||'').trim();
      const agentEl = document.getElementById('tx-agent');
      const serviceEl = document.getElementById('tx-service');
      const manual = TransactionsUI._mode==='manual';
      if(!manual && amt>0 && typeof ChargeRules.getAgentCharge==='function' && !TransactionsUI._agentOver){
        agentEl.value = ChargeRules.getAgentCharge(amt, type);
      }
      if(!manual && amt>0 && !TransactionsUI._serviceOver){
        serviceEl.value = ChargeRules.getServiceCharge(amt, provider);
      }
      const agent = Number(agentEl.value||0);
      const service = Number(serviceEl.value||0);
      const vat = ChargeRules.calcVAT(agent - service, type);
      const stamp = ChargeRules.calcStamp(amt, type);
      const profit = ChargeRules.calcProfit(agent, service, vat, stamp);
      badge(document.getElementById('tx-agent-badge'), TransactionsUI._agentOver, manual);
      badge(document.getElementById('tx-service-badge'), TransactionsUI._serviceOver, manual);
      const resetBtn = document.getElementById('btn-reset-auto');
      if(resetBtn) resetBtn.style.display = (!manual && (TransactionsUI._agentOver || TransactionsUI._serviceOver)) ? 'block' : 'none';
      document.getElementById('tx-preview').textContent =
        `Agent: ₦${agent.toLocaleString()} • Service: ₦${service.toLocaleString()} • VAT: ₦${vat.toLocaleString()} • Stamp: ₦${stamp.toLocaleString()} • Profit: ₦${profit.toLocaleString()}`;
      return {service, vat, stamp, profit, agent};
    };

    document.getElementById('btn-mode-auto').onclick = () => setMode('auto');
    document.getElementById('btn-mode-manual').onclick = () => setMode('manual');
    document.getElementById('btn-reset-auto').onclick = () => resetOverwrites();
    ['tx-amount','tx-type','tx-provider'].forEach(id => {
      const el = document.getElementById(id);
      if(el){ el.addEventListener('input', updatePreview); el.addEventListener('change', updatePreview); }
    });
    // Typing over a field in Auto mode = Manual overwrite Auto. It STICKS until Reset.
    // (Old bug was a hidden lock with no reset. Now the badge shows it and Reset clears it.)
    ['tx-agent','tx-service'].forEach(id => {
      const el = document.getElementById(id);
      if(el) el.addEventListener('input', () => {
        if(TransactionsUI._mode==='auto'){
          // Typing a number = overwrite that sticks. Clearing the field = "fill it again".
          if(id==='tx-agent') TransactionsUI._agentOver = el.value !== '';
          if(id==='tx-service') TransactionsUI._serviceOver = el.value !== '';
        }
        updatePreview();
      });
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
        agentCharge: Number(document.getElementById('tx-agent').value||0),
        service: calc.service, vat: calc.vat, stamp: calc.stamp, profit: calc.profit,
        mode: TransactionsUI._mode,
        agentOver: !!TransactionsUI._agentOver, serviceOver: !!TransactionsUI._serviceOver,
        ts: Date.now(),
        date: new Date().toISOString().slice(0,10)
      };
      if(typeof onAdd==='function' && !TransactionsUI._editId){ onAdd(tx); }
      else if(TransactionsUI._editId && window._updateTx) window._updateTx(tx);
      else if(window._addTx) window._addTx(tx);
      else { try{ localStorage.setItem('pos_transactions', JSON.stringify([...(state?.transactions||[]), tx])); }catch(e){} }
      TransactionsUI._editId = null;
      TransactionsUI._agentOver = false; TransactionsUI._serviceOver = false;
      document.getElementById('tx-amount').value=''; document.getElementById('tx-agent').value=''; document.getElementById('tx-service').value='';
      setMode('auto');
    };
    document.getElementById('btn-cancel-edit').onclick = () => {
      TransactionsUI._editId = null;
      document.getElementById('btn-add-tx').textContent = 'Save Transaction';
      document.getElementById('btn-cancel-edit').style.display = 'none';
      document.getElementById('tx-amount').value=''; document.getElementById('tx-agent').value=''; document.getElementById('tx-service').value='';
      TransactionsUI._agentOver = false; TransactionsUI._serviceOver = false;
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
        TransactionsUI._agentOver = !!tx.agentOver; TransactionsUI._serviceOver = !!tx.serviceOver;
        document.getElementById('tx-agent').value = tx.agentCharge;
        document.getElementById('tx-service').value = tx.service || '';
        setMode(tx.mode || 'auto');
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

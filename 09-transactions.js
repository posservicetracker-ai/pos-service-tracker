// FEATURE 09: Transactions - 11 Types - Restored Original Charge Rule - Auto / Manual + Edit / Delete
// Auto: Service auto-calculated from ChargeRules (provider % or CBN ₦100 flat >=₦20k)
// Manual: Agent enters Service manually. VAT / Stamp / Profit still auto from original rule.
// Edit: Load transaction back into form. Delete: Remove and recalc balances.
const TransactionsUI = {
  _editId: null,
  _mode: 'auto', // Service Charge mode: 'auto' | 'manual'
  _agentMode: 'auto', // Agent Charge mode: 'auto' | 'manual' - SEPARATE from Service

  render(container, state, onAdd){
    // FIX: fresh form starts in Auto. _mode / _lastAutoKey used to survive leaving
    // Transactions, so buttons said Auto while code was still Manual, and a repeated
    // amount matched a stale _lastAutoKey and skipped the Agent fill.
    TransactionsUI._mode = 'auto';
    TransactionsUI._agentMode = 'auto';
    TransactionsUI._lastAutoKey = '';
    const list = (state?.transactions||[]).slice().reverse();
    container.innerHTML = `
      <div style="max-width:768px;margin:0 auto;padding:14px">
        <div style="background:#0f172a;border-radius:14px;padding:16px;margin-bottom:14px"><h2 style="margin:0;color:#fff;font-size:22px">Add Transaction</h2></div>
        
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
            <option>Moniepoint</option><option>OPay</option><option>PalmPay</option><option>Access Closa</option>
            <option>FirstMonie</option><option>Nomba</option><option>Kuda</option><option>FCMB</option>
            <option>Sterling</option><option>UBA</option><option>Wema</option><option>Zenith</option>
            <option>GTBank</option><option>Stanbic</option><option>Others</option>
          </select>

          <label style="font-size:15px;color:#0f172a;font-weight:700">Agent Charge Mode</label>
          <div style="display:flex;gap:8px;margin:4px 0 12px">
            <button id="btn-agent-auto" type="button" style="flex:1;padding:14px;border-radius:12px;font-size:16px;border:1px solid #f59e0b;background:#f59e0b;font-weight:700">Auto</button>
            <button id="btn-agent-manual" type="button" style="flex:1;padding:14px;border-radius:12px;font-size:16px;border:1px solid #ddd;background:#fff;font-weight:600">Manual</button>
          </div>
          

          <label style="font-size:15px;color:#0f172a;font-weight:700">Agent Charge (₦) <span id="tx-agent-tag" style="color:#059669;font-size:13px">• Auto</span></label>
          
          <input id="tx-agent" type="number" placeholder="Auto fills it" readonly style="width:100%;padding:16px;border:1px solid #cbd5e1;border-radius:12px;margin:6px 0 14px;font-size:17px;font-weight:600;background:#f8fafc"/>

          <label style="font-size:15px;color:#0f172a;font-weight:700">Service Charge Mode</label>
          <div style="display:flex;gap:8px;margin:4px 0 12px">
            <button id="btn-mode-auto" type="button" style="flex:1;padding:14px;border-radius:12px;font-size:16px;border:1px solid #f59e0b;background:#f59e0b;font-weight:700">Auto</button>
            <button id="btn-mode-manual" type="button" style="flex:1;padding:14px;border-radius:12px;font-size:16px;border:1px solid #ddd;background:#fff;font-weight:600">Manual</button>
          </div>
          

          <label style="font-size:15px;color:#0f172a;font-weight:700">Service Charge (₦) <span id="tx-service-tag" style="color:#059669;font-size:13px">• Auto</span></label>
          
          <input id="tx-service-manual" type="number" placeholder="Auto fills it" readonly style="width:100%;padding:16px;border:1px solid #cbd5e1;border-radius:12px;margin:6px 0 14px;font-size:17px;font-weight:600;background:#f8fafc"/>

          <div id="tx-preview" style="background:#0f172a;border-radius:16px;padding:16px;margin-bottom:14px;color:#e2e8f0;box-shadow:0 4px 16px rgba(15,23,42,.25)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
              <span style="font-size:11px;letter-spacing:2px;color:#fbbf24;font-weight:800">TRANSACTION SUMMARY</span>
              <span id="tx-pv-dest" style="font-size:11px;color:#94a3b8;font-weight:700">Agent → E-float</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:14px;padding:7px 0;border-bottom:1px solid #1e293b"><span style="color:#94a3b8">Agent Charge</span><b id="tx-pv-agent">₦0</b></div>
            <div style="display:flex;justify-content:space-between;font-size:14px;padding:7px 0;border-bottom:1px solid #1e293b"><span style="color:#94a3b8">Service Charge</span><b id="tx-pv-service">₦0</b></div>
            <div style="display:flex;justify-content:space-between;font-size:14px;padding:7px 0;border-bottom:1px solid #1e293b"><span style="color:#94a3b8">VAT</span><b id="tx-pv-vat">₦0</b></div>
            <div style="display:flex;justify-content:space-between;font-size:14px;padding:7px 0"><span style="color:#94a3b8">Stamp Duty</span><b id="tx-pv-stamp">₦0</b></div>
            <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #334155;margin-top:8px;padding-top:12px"><span style="font-size:14px;color:#cbd5e1;font-weight:700">Profit</span><b id="tx-pv-profit" style="font-size:21px;color:#fbbf24">₦0</b></div>
          </div>

          <button id="btn-add-tx" style="width:100%;padding:17px;background:#f59e0b;border:0;border-radius:12px;font-weight:800;font-size:17px">Save Transaction</button>
          <button id="btn-cancel-edit" style="display:none;width:100%;margin-top:8px;padding:10px;background:#fff;border:1px solid #ddd;border-radius:10px;font-weight:600">Cancel Edit</button>
        </div>

        <h3 style="margin:16px 0 8px">Today Transactions</h3>
        <div id="tx-list">${list.length ? list.map(t=>`
          <div style="background:#fff;border:1px solid #eee;border-radius:10px;padding:10px;margin-bottom:8px;font-size:13px">
            <div style="display:flex;justify-content:space-between"><b>${t.type} • ${t.provider}</b><b>₦${Number(t.amount||0).toLocaleString()}</b></div>
            <div style="color:#666;font-size:12px;margin-top:4px">Agent ₦${Number(t.agentCharge||0).toLocaleString()} → ${((t.agentMode||'manual')==='auto'?'E-float':'Cash')} • Service ₦${Number(t.service||0).toLocaleString()} • VAT ₦${Number(t.vat||0).toLocaleString()} • Stamp ₦${Number(t.stamp||0).toLocaleString()} • Profit ₦${Number(t.profit||0).toLocaleString()} • ${t.mode||'auto'}</div>
            <div style="display:flex;gap:8px;margin-top:8px">
              <button data-edit="${t.id||t.ts}" style="flex:1;padding:8px;background:#fff;border:1px solid #ddd;border-radius:8px;font-weight:600">Edit</button>
              <button data-del="${t.id||t.ts}" style="flex:1;padding:8px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:8px;font-weight:600">Delete</button>
            </div>
          </div>`).join('') : '<div style="color:#666;font-size:13px">No transactions yet</div>'}
        </div>
      </div>
    `;

    const setMode = (m) => { // Service Charge Mode only - Agent has its own setAgentMode
      TransactionsUI._mode = m;
      document.getElementById('btn-mode-auto').style.background = m==='auto' ? '#f59e0b' : '#fff';
      document.getElementById('btn-mode-manual').style.background = m==='manual' ? '#f59e0b' : '#fff';
      const svc=document.getElementById('tx-service-manual');
      if(svc){ svc.readOnly=false; svc.style.background=m==='auto'?'#f8fafc':'#fff'; svc.placeholder=m==='auto'?'Auto fills it - type over it to set it yourself':'Type your Service Charge'; }
      const st=document.getElementById('tx-service-tag'); if(st) st.textContent=m==='auto'?'• Auto':'• Manual';
      if(svc && m==='auto') delete svc.dataset.userEdited;
      const nm2=document.getElementById('tx-mode-note'); if(nm2) nm2.textContent = m==='auto' ? 'Auto: Service fills itself.' : 'Manual: You enter the Service Charge.';
      updatePreview();
    };

    const setAgentMode = (m) => { // Agent Charge Mode - its OWN Auto / Manual box
      TransactionsUI._agentMode = m;
      document.getElementById('btn-agent-auto').style.background = m==='auto' ? '#f59e0b' : '#fff';
      document.getElementById('btn-agent-manual').style.background = m==='manual' ? '#f59e0b' : '#fff';
      const ag=document.getElementById('tx-agent');
      if(ag){ ag.readOnly=false; ag.style.background=m==='auto'?'#f8fafc':'#fff'; ag.placeholder=m==='auto'?'Auto fills it - type over it to set it yourself':'Type your Agent Charge'; }
      const at=document.getElementById('tx-agent-tag'); if(at) at.textContent=m==='auto'?'• Auto':'• Manual';
      if(ag && m==='auto') delete ag.dataset.userEdited;
      // v17: helper notes removed - destination is shown in the premium preview below.
      const nm=document.getElementById('tx-agent-mode-note'); if(nm) nm.textContent = m==='auto' ? 'Auto charge goes to E-float.' : 'Manual charge goes to Cash on Hand.';
      updatePreview();
    };


    // BUILT-IN CHARGE TABLE (v15): 09 no longer depends on core/03 for Agent.
    // If core/03 on the site is old and has no getAgentCharge, the old code silently
    // left Agent at ₦0 while Service still filled. These locals are the same table
    // as core/03, and are used whenever core/03 is missing or lacks a function.
    const _hasRules = () => (typeof ChargeRules !== 'undefined' && ChargeRules);
    const agentChargeOf = (amt, type) => {
      const r = _hasRules();
      if (r && typeof r.getAgentCharge === 'function') { try { return r.getAgentCharge(amt, type); } catch(e){} }
      amt = Number(amt || 0); if (!amt) return 0;
      if (type === 'Withdrawal') return Math.max(100, Math.ceil(amt / 5000) * 100);
      if (type === 'Transfer' || type === 'Transfer - Agent (W-T)') return 100;
      if (type === 'Deposit') return 50;
      return 0;
    };
    const serviceChargeOf = (amt, provider) => {
      const r = _hasRules();
      if (r && typeof r.getServiceCharge === 'function') { try { return r.getServiceCharge(amt, provider); } catch(e){} }
      amt = Number(amt || 0); if (amt >= 20000) return 100;
      const pct = { 'Moniepoint': 0.5, 'OPay': 0.5, 'PalmPay': 0.5, 'Access Closa': 0.6, 'FirstMonie': 0.5, 'Nomba': 0.5, 'Kuda': 0.4, 'FCMB': 0.6, 'Sterling': 0.5, 'UBA': 0.7, 'Wema': 0.5, 'Zenith': 0.6, 'GTBank': 0.6, 'Stanbic': 0.5, 'Others': 0.5 }[provider] ?? 0.5;
      return amt * pct / 100;
    };
    const vatOf = (base, type) => {
      const r = _hasRules();
      if (r && typeof r.calcVAT === 'function') { try { return r.calcVAT(base, type); } catch(e){} }
      if (['Airtime','Data','Deposit','Bills','Electricity','TV','Bills Payment','Withdrawal'].includes(type)) return 0;
      return Number(base || 0) * 0.075;
    };
    const stampOf = (amt, type) => {
      const r = _hasRules();
      if (r && typeof r.calcStamp === 'function') { try { return r.calcStamp(amt, type); } catch(e){} }
      const isTransfer = type === 'Transfer' || (type || '').includes('Agent') || (type || '').includes('W-T');
      return (isTransfer && Number(amt || 0) >= 10000) ? 50 : 0;
    };
    const profitOf = (agent, service, vat, stamp) => {
      const r = _hasRules();
      if (r && typeof r.calcProfit === 'function') { try { return r.calcProfit(agent, service, vat, stamp); } catch(e){} }
      return Number(agent || 0) - Number(service || 0) - Number(vat || 0) - Number(stamp || 0);
    };

    const updatePreview = (fromAgent) => {
      const amt = Number(document.getElementById('tx-amount').value||0);
      const type = document.getElementById('tx-type').value;
      const provider = (document.getElementById('tx-provider').value||'').trim();
      // v19 RULE: Auto Charge Amount = Auto-filled OR Overwritten -> E-float.
      // Typing over an Auto charge overwrites the AMOUNT but the charge stays
      // Auto (it does not flip to Manual), so it still goes to E-float.
      // An overwritten value sticks until the Auto button is tapped again,
      // which clears the overwrite and refills from the rule.
      // v15: Agent refills from the BUILT-IN table - no longer gated on core/03.
      // If core/03 is old/missing, the note says so once, but Agent still fills.
      if (typeof ChargeRules === 'undefined' || typeof ChargeRules.getAgentCharge !== 'function') {
        const n = document.getElementById('tx-agent-mode-note');
        if (n && !n.dataset.fallback) { n.dataset.fallback = '1'; n.textContent += ' (Built-in rule in use.)'; }
      }
      if(!fromAgent && TransactionsUI._agentMode==='auto' && amt>0){
        const agentEl = document.getElementById('tx-agent');
        if(agentEl && !agentEl.dataset.userEdited){ agentEl.value = agentChargeOf(amt, type); }
      }
      const agent = Number(document.getElementById('tx-agent').value||0);
      // ORIGINAL CHARGE RULE RESTORED
      const svcEl = document.getElementById('tx-service-manual');
      // v19: same overwrite rule for Service - a typed-over Auto Service keeps
      // the typed amount instead of being recomputed from the rule.
      const service = (TransactionsUI._mode==='manual' || (svcEl && svcEl.dataset.userEdited))
        ? Number(svcEl ? svcEl.value : 0)
        : serviceChargeOf(amt, provider); // CBN ₦100 flat >=₦20k else provider %
      if(TransactionsUI._mode==='auto' && svcEl && !svcEl.dataset.userEdited){ svcEl.value = service; }
      const vat = vatOf(agent - service, type);
      const stamp = stampOf(amt, type);
      const profit = profitOf(agent, service, vat, stamp);
      const setPv = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setPv('tx-pv-agent', '₦' + agent.toLocaleString());
      setPv('tx-pv-service', '₦' + service.toLocaleString());
      setPv('tx-pv-vat', '₦' + vat.toLocaleString());
      setPv('tx-pv-stamp', '₦' + stamp.toLocaleString());
      const pvProfit = document.getElementById('tx-pv-profit');
      if (pvProfit) { pvProfit.textContent = '₦' + profit.toLocaleString(); pvProfit.style.color = profit < 0 ? '#f87171' : '#fbbf24'; }
      setPv('tx-pv-dest', 'Agent → ' + (TransactionsUI._agentMode === 'auto' ? 'E-float' : 'Cash on Hand'));
      return {service, vat, stamp, profit};
    };

    document.getElementById('btn-agent-auto').onclick = () => setAgentMode('auto');
    document.getElementById('btn-agent-manual').onclick = () => setAgentMode('manual');
    document.getElementById('btn-mode-auto').onclick = () => setMode('auto');
    document.getElementById('btn-mode-manual').onclick = () => setMode('manual');
    ['tx-amount','tx-type','tx-provider','tx-agent','tx-service-manual'].forEach(id => {
      const el = document.getElementById(id);
      if(el){ el.addEventListener('input', ()=>{ if(id==='tx-agent'||id==='tx-service-manual') el.dataset.userEdited='1'; updatePreview(id==='tx-agent'); }); el.addEventListener('change', ()=>updatePreview(false)); }
    });

    setAgentMode('auto');
    setMode('auto');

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
        agentMode: TransactionsUI._agentMode,
        serviceMode: TransactionsUI._mode,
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
      setAgentMode('auto');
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
        setAgentMode(tx.agentMode || tx.mode || 'auto');
        setMode(tx.serviceMode || tx.mode || 'auto');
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
    setAgentMode(TransactionsUI._agentMode);
    setMode(TransactionsUI._mode);
  }
};
window.TransactionsUI = TransactionsUI;

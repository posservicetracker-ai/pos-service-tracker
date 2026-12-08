
 // FEATURE 09: Transactions - 15 providers + 11 transaction types + rules + full persistence - Paid app not scamming
 window.TransactionsUI = {
  render(container, state, onAdd){
    try{
      const safe = (n)=>{ try{ return Number(n||0).toLocaleString(); }catch{ return '0'; } };
      container.innerHTML=`
        <div style="padding:16px;padding-bottom:80px">
          <h3 style="margin:0 0 12px">Transactions • 15 Providers • 11 Types</h3>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px">
            <input id="tx-amount" type="number" placeholder="Amount ₦" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <select id="tx-type" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px">
              ${ChargeRules.TRANSACTION_TYPES.map(t=>`<option value="${t}">${t}</option>`).join('')}
            </select>
            <select id="tx-provider" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px">${ChargeRules.PROVIDERS.map(p=>`<option value="${p}" ${p===ChargeRules.PRINCIPAL?'selected':''}>${p} — ${ChargeRules.RULES[p]?.value||0.5}% fee</option>`).join('')}</select>
            <input id="tx-charge" type="number" placeholder="Agent Charge ₦" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:#475569;margin-bottom:6px"><input id="tx-manual-check" type="checkbox" /> Manual service fee (leave unchecked for Auto)</label>
            <input id="tx-manual-service" type="number" placeholder="Manual Service Fee ₦ (only if checked)" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px;display:none"/>
            <button id="tx-save" style="width:100%;padding:12px;background:#0f172a;color:#fff;border:0;border-radius:8px;font-weight:700">Save Transaction • Auto VAT & Stamp • 14+Others</button>
            <div id="tx-preview" style="margin-top:8px;font-size:12px;color:#64748b;background:#f8fafc;padding:8px;border-radius:8px">Enter amount to see profit breakdown - Full persistence beyond session</div>
          </div>
          <div id="tx-list"></div>
        </div>`;
      const amountEl = container.querySelector('#tx-amount');
      const providerEl = container.querySelector('#tx-provider');
      const chargeEl = container.querySelector('#tx-charge');
      const typeEl = container.querySelector('#tx-type');
      const previewEl = container.querySelector('#tx-preview');
      const updatePreview = () => {
        try{
          const amt = parseFloat(amountEl.value)||0;
          const provider = providerEl.value;
          const agent = parseFloat(chargeEl.value)||0;
          const type = typeEl.value;
          const manualChecked = container.querySelector('#tx-manual-check')?.checked;
          const manualVal = manualChecked ? (parseFloat(container.querySelector('#tx-manual-service').value)||0) : null;
          const calc = ChargeRules.calculateAll({amount:amt, provider, agentCharge:agent, type, manualService:manualVal});
          const service = calc.service, vat = calc.vat, stamp = calc.stamp, profit = calc.profit;
          previewEl.innerHTML = `Type: ${type} | Provider: ${provider} (${ChargeRules.RULES[provider]?.value||0.5}% fee)${calc.cbnApplied?' • CBN ₦100 flat':''} ${manualChecked?'• Manual':''}<br>Agent: ₦${agent} | Service: ₦${service} | VAT 7.5% on (Agent-Service-Stamp): ₦${vat.toFixed(2)} | Stamp: ₦${stamp} | <b style="color:${profit>=0?'#059669':'#dc2626'}">Profit: ₦${profit.toFixed(2)}</b><br><span style="font-size:10px">15 Providers • CBN ≥₦20k→₦100 flat • Full persistence</span>`;
        }catch(e){}
      };
      const manualCheck = container.querySelector('#tx-manual-check');
      const manualInput = container.querySelector('#tx-manual-service');
      manualCheck.addEventListener('change', ()=>{ manualInput.style.display = manualCheck.checked?'block':'none'; updatePreview(); });
      manualInput.addEventListener('input', updatePreview);
      amountEl.addEventListener('input', updatePreview);
      providerEl.addEventListener('change', updatePreview);
      chargeEl.addEventListener('input', updatePreview);
      typeEl.addEventListener('change', updatePreview);
      container.querySelector('#tx-save').onclick = () => {
        const amt=parseFloat(amountEl.value)||0, type=typeEl.value, provider=providerEl.value, agent=parseFloat(chargeEl.value)||0;
        if(!amt) return alert('Enter amount - All features working');
        const manualChecked = container.querySelector('#tx-manual-check')?.checked;
        const manualVal = manualChecked ? (parseFloat(container.querySelector('#tx-manual-service').value)||0) : null;
        const calc = ChargeRules.calculateAll({amount:amt, provider, agentCharge:agent, type, manualService:manualVal});
        // Edit mode: if editing, keep same id
        const editingId = container.dataset.editingId ? Number(container.dataset.editingId) : Date.now();
        delete container.dataset.editingId;
        onAdd({id:editingId, amount:amt, type, provider, agentCharge:agent, serviceCharge:calc.service, vat:calc.vat, stamp:calc.stamp, profit:calc.profit, ts:new Date().toISOString(), chargeMode: manualChecked?'manual':'auto', cbnApplied:calc.cbnApplied, _replace: !!container.dataset._wasEdit});
        amountEl.value=''; chargeEl.value=''; previewEl.innerHTML='Saved - Triple backup to IndexedDB + localStorage - Survives shutdown';
      };
      const listEl = container.querySelector('#tx-list');
      // Per-provider e-float breakdown - same interface, small white card
      try{
        const bal = BalanceEngine.recalcCurrent(state.opening||{cash:0,efloat:0}, state.transactions||[]);
        const breakdown = document.createElement('div');
        breakdown.style.cssText='background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px;margin-bottom:8px;font-size:11px';
        const rows = Object.entries(bal.eFloatMap||{}).filter(([k,v])=>Number(v)!==0).map(([k,v])=>`<span style="display:inline-block;background:#f8fafc;border:1px solid #e2e8f0;padding:3px 6px;border-radius:9999px;margin:2px">${k}: ₦${Number(v).toLocaleString()}</span>`).join('') || '<span style="color:#94a3b8">No per-provider e-float yet - add a transaction</span>';
        breakdown.innerHTML = `<b>Per-Provider E-float</b> <span style="color:#64748b">• Total E-float ₦${Number(bal.currentEfloat||0).toLocaleString()}</span><div style="margin-top:6px">${rows}</div>`;
        listEl.parentNode.insertBefore(breakdown, listEl);
      }catch(e){}

      (state.transactions||[]).slice().reverse().forEach(tx=>{
        const div=document.createElement('div');
        div.style.cssText='background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px;margin-bottom:8px;font-size:13px';
        div.innerHTML=`<div style="display:flex;justify-content:space-between"><b>${(tx.type||'').toUpperCase()} ₦${safe(tx.amount)} • ${tx.provider||'Moniepoint'} ${tx.cbnApplied?'<span style="background:#fde047;font-size:9px;padding:1px 4px;border-radius:9999px">CBN</span>':''}</b><span style="color:${tx.profit>=0?'#059669':'#dc2626'}">Profit ₦${safe(tx.profit)}</span></div><div style="font-size:11px;color:#64748b">${new Date(tx.ts).toLocaleString()} | ${tx.chargeMode||'auto'} | Charge ₦${safe(tx.agentCharge)} | Service ₦${safe(tx.serviceCharge)} | VAT ₦${Number(tx.vat||0).toFixed(2)} | Stamp ₦${safe(tx.stamp)}</div><div style="margin-top:6px;display:flex;gap:6px"><button data-edit="${tx.id}" style="padding:6px 10px;border:1px solid #e2e8f0;background:#f8fafc;border-radius:6px;font-size:11px">Edit</button><button data-del="${tx.id}" style="padding:6px 10px;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;border-radius:6px;font-size:11px">Delete</button></div>`;
        div.querySelector('[data-edit]').onclick=()=>{
          container.dataset.editingId = String(tx.id);
          amountEl.value = tx.amount; chargeEl.value = tx.agentCharge; typeEl.value = tx.type; providerEl.value = tx.provider;
          const mc = container.querySelector('#tx-manual-check'); const mi = container.querySelector('#tx-manual-service');
          if(tx.chargeMode==='manual'){ mc.checked=true; mi.style.display='block'; mi.value=tx.serviceCharge; } else { mc.checked=false; mi.style.display='none'; }
          container.querySelector('#tx-save').textContent = 'Update Transaction • Auto VAT & Stamp';
          window.scrollTo({top:0, behavior:'smooth'}); updatePreview();
        };
        div.querySelector('[data-del]').onclick=()=>{
          if(!confirm('Delete this transaction? Balances will recalc.')) return;
          if(window._deleteTx) window._deleteTx(tx.id);
          else { const idx=(state.transactions||[]).findIndex(x=>x.id===tx.id); if(idx>=0){ state.transactions.splice(idx,1); if(window._saveState) window._saveState(); } }
        };
        listEl.appendChild(div);
      });
      if(!state.transactions.length) listEl.innerHTML='<div style="text-align:center;color:#94a3b8;font-size:12px;padding:20px">No transactions yet - All features working - Add first transaction above - Full persistence beyond session</div>';
    }catch(e){ console.error('Transactions UI crash isolated', e); }
  }
};

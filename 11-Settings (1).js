
 // FEATURE 11: Settings - Opening balances, Shop info, 15 Providers config, Delete All Data Play Store compliance - 
 window.SettingsUI = {
  render(container, state, onSaveOpening){
    try{
      const safe = (n)=>{ try{ return Number(n||0).toLocaleString(); }catch{ return '0'; } };
      container.innerHTML=`
        <div style="padding:16px;padding-bottom:80px">
          <h3>Settings</h3>
          <div style="background:#fef3c7;border:1px solid #fde68a;border-radius:12px;padding:12px;margin-bottom:12px">
            <button id="lock-opening-btn" style="width:100%;padding:12px;background:#0f172a;color:#fff;border:0;border-radius:10px;font-weight:700;font-size:14px;cursor:pointer">🔓 Opening & Provider Rules Unlocked — Tap to Lock</button>
            <div id="lock-note" style="font-size:12px;color:#92400e;margin-top:8px">Unlocked: opening balances and provider fees can be edited.</div>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 8px">Opening Balances</h4>
            <input id="open-cash" type="number" value="${state.opening?.cash||0}" placeholder="Opening Cash" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <input id="open-efloat" type="number" value="${state.opening?.efloat||0}" placeholder="Opening E-float" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <button id="save-open" style="width:100%;padding:12px;background:#0f172a;color:#fff;border:0;border-radius:8px;font-weight:700">Save Balances</button>
            <div style="font-size:11px;color:#64748b;margin-top:6px">Current: Cash ₦${safe(state.current?.cash||0)} • E-float ₦${safe(state.current?.efloat||0)} • Total ₦${safe((Number(state.current?.cash||0)+Number(state.current?.efloat||0)))} • Full persistence</div>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 8px">Shop Info</h4>
            <input id="shop-name" placeholder="Shop Name" value="${state.shop?.name||''}" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <input id="shop-address" placeholder="Address" value="${state.shop?.address||''}" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <button id="save-shop" style="width:100%;padding:10px;background:#f1f5f9;border:0;border-radius:8px;font-weight:600">Save Shop Info</button>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 8px">15 POS Providers • Edit Fees</h4>
            <div id="provider-fee-list" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">${(window.ChargeRules&&window.ChargeRules.PROVIDERS||['Moniepoint','OPay','PalmPay','Access Closa','FirstMonie','Nomba','Kuda','FCMB','Sterling','UBA','Wema','Zenith','GTBank','Stanbic','Others']).map(p=>`<label style="font-size:11px;color:#475569;display:flex;align-items:center;justify-content:space-between;gap:6px;background:#f8fafc;border:1px solid #e2e8f0;padding:6px 8px;border-radius:8px">${p}<input data-provider-fee="${p}" type="number" step="0.1" value="${(window.ChargeRules&&window.ChargeRules.RULES||{})[p]?.value||0.5}" style="width:60px;padding:4px;border:1px solid #e2e8f0;border-radius:6px;text-align:right"/> %</label>`).join('')}</div>
            <button id="save-fees" style="width:100%;padding:10px;background:#0f172a;color:#fff;border:0;border-radius:8px;font-weight:600;margin-bottom:8px">Save Provider Fees</button>
            <div style="font-size:11px;color:#64748b">Transaction Types: ${Array.isArray((window.ChargeRules&&window.ChargeRules.TRANSACTION_TYPES||['Withdrawal','Deposit','Transfer'])) && typeof (window.ChargeRules&&window.ChargeRules.TRANSACTION_TYPES||['Withdrawal','Deposit','Transfer'])[0]==='object' ? (window.ChargeRules&&window.ChargeRules.TRANSACTION_TYPES||['Withdrawal','Deposit','Transfer']).map(x=>x.label).join(', ') : (window.ChargeRules&&window.ChargeRules.TRANSACTION_TYPES||['Withdrawal','Deposit','Transfer']).join(', ')}</div>
            <div style="font-size:11px;color:#64748b;margin-top:4px">CBN Compliant • Principal ${((window.ChargeRules&&window.ChargeRules.PRINCIPAL)||'Moniepoint')}</div>
          </div>
          
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 8px">Reset Transactions by Period</h4>
            <p style="font-size:13px;color:#64748b;margin:0 0 12px">Reset clears that period from Dashboard only. Weekly, Monthly and Archived reports retain the transactions for future reference and business evaluation. A backup is saved before reset.</p>
            <button onclick="window.resetTransactions('daily')" style="width:100%;padding:14px;background:#fef3c7;color:#92400e;border:1px solid #fde68a;border-radius:10px;margin-bottom:8px;font-weight:700;font-size:14px;cursor:pointer">Reset Daily — Today only</button>
            <button onclick="window.resetTransactions('weekly')" style="width:100%;padding:14px;background:#dbeafe;color:#1e40af;border:1px solid #bfdbfe;border-radius:10px;margin-bottom:8px;font-weight:700;font-size:14px;cursor:pointer">Reset Weekly — Last 7 days</button>
            <button onclick="window.resetTransactions('monthly')" style="width:100%;padding:14px;background:#ede9fe;color:#5b21b6;border:1px solid #ddd6fe;border-radius:10px;font-weight:700;font-size:14px;cursor:pointer">Reset Monthly — This month</button>
            <div id="reset-msg" style="font-size:13px;color:#166534;margin-top:8px;display:none"></div>
          </div>
<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 8px">Data & Backup</h4>
            <button id="backup-now" style="width:100%;padding:10px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;border-radius:8px;margin-bottom:8px;font-weight:600">Backup Now</button>
            <button onclick="window.deleteAllDataPreservingTrial()" style="width:100%;padding:10px;background:#fef2f2;color:#991b1b;border:1px solid #fecaca;border-radius:8px;margin-bottom:8px">Delete All Data</button><button onclick="window.restorePaidAccess && window.restorePaidAccess()" style="width:100%;padding:10px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;border-radius:8px;margin-bottom:8px">Restore Paid Access (already paid)</button><div style="font-size:11px;color:#64748b;margin-top:2px">Deletes balances, transactions and archive. Trial start, paid status, device ID and referral code are preserved — Delete All Data does NOT restart your trial.</div>
            <div style="font-size:11px;color:#64748b">This app is a tracker only, not a financial institution. Your data is stored on your device.</div>
            <div style="font-size:10px;color:#94a3b8;margin-top:6px">Last save: ${localStorage.getItem('pos_last_save_ts')?new Date(parseInt(localStorage.getItem('pos_last_save_ts'))).toLocaleString():'Never'} • Device: ${localStorage.getItem('pst_device_id')||'N/A'} • Referral: ${localStorage.getItem('pos_my_ref_code')||'N/A'}</div>
          </div>
        </div>`;
      container.querySelector('#save-open').onclick=()=>{
        if(localStorage.getItem('pos_opening_locked')==='1'){ alert('Locked — unlock in Settings to edit opening balances.'); return; }
        const cash=parseFloat(container.querySelector('#open-cash').value)||0;
        const efloat=parseFloat(container.querySelector('#open-efloat').value)||0;
        onSaveOpening({cash, efloat, efloatByProvider: state.opening?.efloatByProvider||{}});
      };
      container.querySelector('#save-fees').onclick=()=>{
        if(localStorage.getItem('pos_opening_locked')==='1'){ alert('Locked — unlock in Settings to edit provider fees.'); return; }
        const fees={};
        container.querySelectorAll('[data-provider-fee]').forEach(inp=>{ fees[inp.dataset.providerFee]=parseFloat(inp.value)||0.5; (window.ChargeRules&&window.ChargeRules.RULES||{})[inp.dataset.providerFee].value=parseFloat(inp.value)||0.5; });
        try{ localStorage.setItem('pos_provider_fees', JSON.stringify(fees)); }catch(e){}
        if(window._saveProviderFees) window._saveProviderFees(fees);
        alert('Provider fees saved - will apply to new transactions (CBN ≥₦20k still ₦100 flat)');
      };
      container.querySelector('#save-shop').onclick=()=>{
        const name=container.querySelector('#shop-name').value;
        const address=container.querySelector('#shop-address').value;
        const shop={name, address, ts:Date.now()};
        try{ localStorage.setItem('pos_shop_info', JSON.stringify(shop)); }catch(e){}
        if(window._saveShop) window._saveShop(shop);
        alert('Shop info saved.');
      };
      container.querySelector('#backup-now').onclick=()=>{
        if(window._backupNow) window._backupNow();
        alert('Backup saved.');
      };
      // LOCK: opening balances + provider fees. Stored, survives reload. Blocks accidental edits.
      const applyOpeningLock = ()=>{
        const locked = localStorage.getItem('pos_opening_locked')==='1';
        container.querySelectorAll('#open-cash, #open-efloat, [data-provider-fee]').forEach(el=>{ el.disabled = locked; el.style.opacity = locked ? .5 : 1; });
        ['save-open','save-fees'].forEach(id=>{ const b=container.querySelector('#'+id); if(b){ b.disabled=locked; b.style.opacity=locked?.5:1; } });
        const lb=container.querySelector('#lock-opening-btn'); if(lb) lb.textContent = locked ? '🔒 Opening & Provider Rules Locked — Tap to Unlock' : '🔓 Opening & Provider Rules Unlocked — Tap to Lock';
        const ln=container.querySelector('#lock-note'); if(ln) ln.textContent = locked ? 'Locked: opening balances and provider fees cannot be changed by mistake. Unlock to edit.' : 'Unlocked: opening balances and provider fees can be edited.';
      };
      container.querySelector('#lock-opening-btn').onclick=()=>{
        const locked = localStorage.getItem('pos_opening_locked')==='1';
        if(locked){ if(!confirm('Unlock opening balances and provider fees for editing?')) return; localStorage.setItem('pos_opening_locked','0'); }
        else { localStorage.setItem('pos_opening_locked','1'); }
        applyOpeningLock();
      };
      applyOpeningLock();
    }catch(e){ console.error('Settings crash isolated', e); }
  }
};

// FIX 2: Delete All Data — double-confirm + backup first + NEVER wipe trial/paid/device.
// Old code did localStorage.clear(), which recreated pos_trial_start on reload = fresh trial.
// Preserved keys: pos_trial_start, pst_trial_start, pos_trial_migrated, pos_trial_extension_until,
// pos_paid, pst_device_id, pos_device_id, plus referral identity (pos_my_ref_code, pos_referred_by).
window.deleteAllDataPreservingTrial = async function(){
  try{
    if(!confirm('Delete all data? Balances, transactions and archive will be erased. This cannot be undone.')) return;
    if(!confirm('Are you sure? This is the second confirmation. Your trial and paid status will NOT restart.')) return;
    // Backup first (best effort) so a mistaken delete can be recovered from device backup.
    try{ if(window.BackupManager && window._appState){ await window.BackupManager.save({opening:window._appState.opening, transactions:window._appState.transactions, archivedTransactions:window._appState.archivedTransactions||[], current:window._appState.current, shop:window._appState.shop}); } }catch(e){}
    const PRESERVE = ['pos_trial_start','pst_trial_start','pos_trial_migrated','pos_trial_extension_until','pos_paid','pos_trial_active','pst_device_id','pos_device_id','pos_my_ref_code','pos_referred_by'];
    const kept = {};
    PRESERVE.forEach(k=>{ try{ const v=localStorage.getItem(k); if(v!==null) kept[k]=v; }catch(e){} });
    localStorage.clear();
    Object.keys(kept).forEach(k=>{ try{ localStorage.setItem(k, kept[k]); }catch(e){} });
    try{ indexedDB.deleteDatabase('pos_tracker_offline_db'); }catch(e){}
    location.reload();
  }catch(e){ console.error('Delete All Data failed', e); alert('Delete failed - try Refresh, then try again.'); }
};

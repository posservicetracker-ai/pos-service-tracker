
 // FEATURE 11: Settings - Opening balances, Shop info, 15 Providers config, Delete All Data Play Store compliance - 
 window.SettingsUI = {
  render(container, state, onSaveOpening){
    try{
      const safe = (n)=>{ try{ return Number(n||0).toLocaleString(); }catch{ return '0'; } };
      container.innerHTML=`
        <div style="padding:16px;padding-bottom:24px;max-width:768px;margin:0 auto">
          <div style="background:#0f172a;border-radius:14px;padding:16px;margin-bottom:14px"><h3 style="margin:0;color:#fff;font-size:22px">Settings</h3><p style="margin:4px 0 0;color:#cbd5e1;font-size:14px">Your shop, your balances, your provider fees.</p></div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 12px;font-size:18px">01 — Opening Balances</h4><label style="font-size:15px;font-weight:700">Opening Cash — cash in drawer (₦)</label>
            <input id="open-cash" type="number" value="${state.opening?.cash||0}" placeholder="e.g. 50000" style="width:100%;padding:16px;font-size:16px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <label style="font-size:15px;font-weight:700;display:block;margin-top:12px">Opening E-float — float in terminal (₦)</label><input id="open-efloat" type="number" value="${state.opening?.efloat||0}" placeholder="e.g. 20000" style="width:100%;padding:16px;font-size:16px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <button id="save-open" style="width:100%;padding:16px;background:#0f172a;color:#fff;border:0;border-radius:12px;font-weight:800;font-size:16px;margin-top:12px">Save Balances</button>
            <div style="font-size:11px;color:#64748b;margin-top:6px">Current: Cash ₦${safe(state.current?.cash||0)} • E-float ₦${safe(state.current?.efloat||0)} • Total ₦${safe((Number(state.current?.cash||0)+Number(state.current?.efloat||0)))} • Full persistence</div>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 12px;font-size:18px">02 — Shop Info</h4>
            <input id="shop-name" placeholder="Shop Name" value="${state.shop?.name||''}" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <input id="shop-address" placeholder="Address" value="${state.shop?.address||''}" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px"/>
            <button id="save-shop" style="width:100%;padding:16px;background:#f1f5f9;border:0;border-radius:12px;font-weight:700;font-size:16px">Save Shop Info</button>
          </div>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 12px;font-size:18px">03 — 15 POS Providers • Edit Fees</h4><p style="font-size:14px;color:#64748b;margin:0 0 12px">Service charge % per provider. CBN ₦100 flat still applies at ₦20,000 and above.</p>
            <div id="provider-fee-list" style="display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:8px">${(window.ChargeRules&&window.ChargeRules.PROVIDERS||['Moniepoint','OPay','PalmPay','Access Closa','FirstMonie','Nomba','Kuda','FCMB','Sterling','UBA','Wema','Zenith','GTBank','Stanbic','Others']).map(p=>`<label style="font-size:15px;font-weight:600;color:#0f172a;display:flex;align-items:center;justify-content:space-between;gap:6px;background:#f8fafc;border:1px solid #e2e8f0;padding:12px 14px;border-radius:12px">${p}<input data-provider-fee="${p}" type="number" step="0.1" value="${(window.ChargeRules&&window.ChargeRules.RULES||{})[p]?.value||0.5}" style="width:90px;padding:10px;font-size:16px;border:1px solid #e2e8f0;border-radius:6px;text-align:right"/> %</label>`).join('')}</div>
            <button id="save-fees" style="width:100%;padding:10px;background:#0f172a;color:#fff;border:0;border-radius:8px;font-weight:600;margin-bottom:8px">Save Provider Fees</button>
            <div style="font-size:11px;color:#64748b">Transaction Types: ${Array.isArray((window.ChargeRules&&window.ChargeRules.TRANSACTION_TYPES||['Withdrawal','Deposit','Transfer'])) && typeof (window.ChargeRules&&window.ChargeRules.TRANSACTION_TYPES||['Withdrawal','Deposit','Transfer'])[0]==='object' ? (window.ChargeRules&&window.ChargeRules.TRANSACTION_TYPES||['Withdrawal','Deposit','Transfer']).map(x=>x.label).join(', ') : (window.ChargeRules&&window.ChargeRules.TRANSACTION_TYPES||['Withdrawal','Deposit','Transfer']).join(', ')}</div>
            <div style="font-size:11px;color:#64748b;margin-top:4px">CBN Compliant • Principal ${((window.ChargeRules&&window.ChargeRules.PRINCIPAL)||'Moniepoint')}</div>
          </div>
          
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 12px;font-size:18px">04 — Reset Transactions by Period</h4>
            <p style="font-size:13px;color:#64748b;margin:0 0 12px">Reset only the transactions in that period. Other periods are kept. A backup is saved before reset.</p>
            <button onclick="window.resetTransactions('daily')" style="width:100%;padding:14px;background:#fef3c7;color:#92400e;border:1px solid #fde68a;border-radius:10px;margin-bottom:8px;font-weight:700;font-size:14px;cursor:pointer">Reset Daily — Today only</button>
            <button onclick="window.resetTransactions('weekly')" style="width:100%;padding:14px;background:#dbeafe;color:#1e40af;border:1px solid #bfdbfe;border-radius:10px;margin-bottom:8px;font-weight:700;font-size:14px;cursor:pointer">Reset Weekly — Last 7 days</button>
            <button onclick="window.resetTransactions('monthly')" style="width:100%;padding:14px;background:#ede9fe;color:#5b21b6;border:1px solid #ddd6fe;border-radius:10px;font-weight:700;font-size:14px;cursor:pointer">Reset Monthly — This month</button>
            <div id="reset-msg" style="font-size:13px;color:#166534;margin-top:8px;display:none"></div>
          </div>
<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px">
            <h4 style="margin:0 0 8px">Data & Backup</h4>
            <button id="backup-now" style="width:100%;padding:10px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;border-radius:8px;margin-bottom:8px;font-weight:600">Backup Now</button>
            <button onclick="if(confirm('Delete all data? All balances, transactions AND your referral code will be erased. This cannot be undone. Write down your referral code first if you are a marketer.')){localStorage.clear(); try{indexedDB.deleteDatabase('pos_tracker_offline_db');}catch(e){} location.reload();}" style="width:100%;padding:10px;background:#fef2f2;color:#991b1b;border:1px solid #fecaca;border-radius:8px;margin-bottom:8px">Delete All Data</button>
            <div style="font-size:11px;color:#64748b">This app is a tracker only, not a financial institution. Your data is stored on your device.</div>
            <div style="font-size:10px;color:#94a3b8;margin-top:6px">Last save: ${localStorage.getItem('pos_last_save_ts')?new Date(parseInt(localStorage.getItem('pos_last_save_ts'))).toLocaleString():'Never'} • Device: ${localStorage.getItem('pst_device_id')||'N/A'} • Referral: ${localStorage.getItem('pos_my_ref_code')||'N/A'}</div>
          </div>
        </div>`;
      container.querySelector('#save-open').onclick=()=>{
        const cash=parseFloat(container.querySelector('#open-cash').value)||0;
        const efloat=parseFloat(container.querySelector('#open-efloat').value)||0;
        onSaveOpening({cash, efloat});
      };
      container.querySelector('#save-fees').onclick=()=>{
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
    }catch(e){ console.error('Settings crash isolated', e); }
  }
};

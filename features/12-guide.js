
 // FEATURE 12: Guide
 window.GuideUI = {
 render(container){
  try{
   container.innerHTML=`
    <div style="padding:16px;padding-bottom:24px;max-width:768px;margin:0 auto">
     <div style="background:#0f172a;border-radius:14px;padding:16px;margin-bottom:14px"><h3 style="margin:0;color:#fff;font-size:22px">Guide</h3><p style="margin:4px 0 0;color:#cbd5e1;font-size:14px">How your cashbook works, in plain language.</p></div>
     <div style="display:grid;gap:12px">
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 1</div><b style="font-size:16px">Opening Balances:</b><p style="margin:6px 0 0;color:#334155"> Enter cash and e-float at start of day. Locked after save. Your data is saved automatically.</p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 2</div><b style="font-size:16px">Transactions - 15 Providers + 11 Types:</b><p style="margin:6px 0 0;color:#334155"> Providers: ${(window.ChargeRules||{PROVIDERS:['Moniepoint','OPay','PalmPay','Access Closa','FirstMonie','Nomba','Kuda','FCMB','Sterling','UBA','Wema','Zenith','GTBank','Stanbic','Others'],TRANSACTION_TYPES:['Withdrawal','Deposit','Transfer','Transfer - Agent (W-T)','Airtime','Data','Electricity','TV','Bills','Betting','Top Up']}).PROVIDERS.join(', ')}. Types: ${(window.ChargeRules||{TRANSACTION_TYPES:['Withdrawal','Deposit','Transfer','Transfer - Agent (W-T)','Airtime','Data','Electricity','TV','Bills','Betting','Top Up']}).TRANSACTION_TYPES.join(', ')}. Withdrawal = cash out, e-float in. Deposit = cash in, e-float out. Transfer - Agent W-T = special. Airtime/Data/Electricity/TV/Bills/Betting = cash in. Top Up = e-float in.</p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 3</div><b style="font-size:16px">CBN Rule - 15 Providers:</b><p style="margin:6px 0 0;color:#334155"> Amount ≥₦20,000 → ₦100 flat service charge. Effective April 1, 2026. Principal: Moniepoint ✓ CBN Compliant. Each provider has % rule, but CBN flat overrides.</p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 4</div><b style="font-size:16px">Profit Formula:</b><p style="margin:6px 0 0;color:#334155"> Agent Charge - Service Charge - VAT - Stamp Duty. Stamp Duty is ₦50 if amount is ₦10,000 or more and type is Transfer / Agent. VAT applies only where the rules say so - no VAT on Withdrawal, Deposit, Airtime, Data, Bills, Electricity or TV.</p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 5</div><b style="font-size:16px">Offline & Loss Protection:</b><p style="margin:6px 0 0;color:#334155"> Works offline. Your records are saved automatically, even if the app closes unexpectedly. Auto-saves on low battery, app close and screen off.</p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 6</div><b style="font-size:16px">Trial & Paid:</b><p style="margin:6px 0 0;color:#334155"> 3-day free trial, then unlock via Paystack (deferred if offline). Your license is tied to your device. ₦2,500 Lifetime. Paystack loads only if online, deferred if offline - app continues.</p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 7</div><b style="font-size:16px">Referral:</b><p style="margin:6px 0 0;color:#334155"> Your code ${localStorage.getItem('pos_my_ref_code')||'POS-XXXX'} - share ?ref=CODE link, earn ₦400 per referral. Referred by: ${localStorage.getItem('pos_referred_by')||'None'}. </p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 8</div><b style="font-size:16px">Install & PWA:</b><p style="margin:6px 0 0;color:#334155"> For best experience, install to home screen. Works offline.</p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 9</div><b style="font-size:16px">Anti-Clone & Play Store Compliance:</b><p style="margin:6px 0 0;color:#334155"> Your license is tied to your device. Use Delete All Data in Settings to erase your data. This app is a tracker only, not a financial institution.</p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 10</div><b style="font-size:16px">Export & Reports:</b><p style="margin:6px 0 0;color:#334155"> CSV export, JSON backup, and Print. Daily by provider + by type breakdown. Total balance = cash + e-float. </p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 11</div><b style="font-size:16px">Reliability:</b><p style="margin:6px 0 0;color:#334155"> If one section has a problem, the rest of the app keeps working.</p></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;line-height:1.6;font-size:15px"><div style="font-size:12px;font-weight:800;letter-spacing:1px;color:#d97706">STEP 12</div><b style="font-size:16px">What is included:</b><p style="margin:6px 0 0;color:#334155"> 15 providers, 11 transaction types, charges, Guide, trial, referral, backup, shop info, reports and export. Shop info, transactions and balances are all saved.</p></div>
     </div>
     <div style="margin-top:12px;background:#0f172a;color:#fff;border-radius:12px;padding:16px;font-size:15px;line-height:1.7">
      <b style="font-size:16px">Checklist</b><br>
      ✓ 15 Providers • CBN Compliant • Effective Apr 1 2026<br>
      ✓ 11 Transaction Types: Withdrawal, Deposit, Transfer, Agent W-T, Airtime, Data, Electricity, TV, Bills, Betting, Top Up<br>
      ✓ Backup saved automatically<br>
      ✓ VAT 7.5% + Stamp Duty automated • CBN ≥₦20k → ₦100 flat<br>
      ✓ Offline first • Low battery <20% auto-save • Install prompt<br>
      ✓ Delete All Data compliance • Shop info Saved<br>
      
      ✓ Trial 3-day • Referral ?ref=CODE ₦400 • Paystack deferred offline<br>
      ✓ Device license<br>
      
      ✓ ₦2,500 Lifetime<br>
     </div>
    </div>`;
  }catch(e){ console.error('Guide crash isolated', e); }
 }
};

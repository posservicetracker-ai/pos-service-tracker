
 // FEATURE 12: Guide
 window.GuideUI = {
 render(container){
  try{
   container.innerHTML=`
    <div style="padding:16px;padding-bottom:80px">
     <h3>Guide</h3>
     <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;line-height:1.6;font-size:13px">
      <p><b>1. Opening Balances:</b> Enter cash and e-float at start of day. Locked after save. Your data is saved automatically.</p>
      <p><b>2. Transactions - 15 Providers + 11 Types:</b> Providers: ${(window.ChargeRules||{PROVIDERS:['Moniepoint','OPay','PalmPay','Access Closa','FirstMonie','Nomba','Kuda','FCMB','Sterling','UBA','Wema','Zenith','GTBank','Stanbic','Others'],TRANSACTION_TYPES:['Withdrawal','Deposit','Transfer','Transfer - Agent (W-T)','Airtime','Data','Electricity','TV','Bills','Betting','Top Up']}).PROVIDERS.join(', ')}. Types: ${(window.ChargeRules||{TRANSACTION_TYPES:['Withdrawal','Deposit','Transfer','Transfer - Agent (W-T)','Airtime','Data','Electricity','TV','Bills','Betting','Top Up']}).TRANSACTION_TYPES.join(', ')}. Withdrawal = cash out, e-float in. Deposit = cash in, e-float out. Transfer - Agent W-T = special. Airtime/Data/Electricity/TV/Bills/Betting = cash in. Top Up = e-float in.</p>
      <p><b>3. CBN Rule - 15 Providers:</b> Amount ≥₦20,000 → ₦100 flat service charge. Effective April 1, 2026. Principal: Moniepoint ✓ CBN Compliant. Each provider has % rule, but CBN flat overrides.</p>
      <p><b>4. Profit Formula:</b> Agent Charge - Service Charge - VAT - Stamp Duty. Stamp Duty is ₦50 if amount is ₦10,000 or more and type is Transfer / Agent. VAT applies only where the rules say so - no VAT on Withdrawal, Deposit, Airtime, Data, Bills, Electricity or TV.</p>
      <p><b>5. Offline & Loss Protection:</b> Works offline. Your records are saved automatically, even if the app closes unexpectedly. Auto-saves on low battery, app close and screen off.</p>
      <p><b>6. Trial & Paid:</b> 3-day free trial, then unlock via Paystack (deferred if offline). Your license is tied to your device. ₦2,500 Lifetime. Paystack loads only if online, deferred if offline - app continues.</p>
      <p><b>7. Referral:</b> Your code ${localStorage.getItem('pos_my_ref_code')||'POS-XXXX'} - share ?ref=CODE link, earn ₦400 per referral. Referred by: ${localStorage.getItem('pos_referred_by')||'None'}. </p>
      <p><b>8. Install & PWA:</b> For best experience, install to home screen. Works offline.</p>
      <p><b>9. Anti-Clone & Play Store Compliance:</b> Your license is tied to your device. Use Delete All Data in Settings to erase your data. This app is a tracker only, not a financial institution.</p>
      <p><b>10. Export & Reports:</b> CSV export, JSON backup, and Print. Daily by provider + by type breakdown. Total balance = cash + e-float. </p>
      <p><b>11. Reliability:</b> If one section has a problem, the rest of the app keeps working.</p>
      <p><b>12. What is included:</b> 15 providers, 11 transaction types, charges, Guide, trial, referral, backup, shop info, reports and export. Shop info, transactions and balances are all saved.</p>
     </div>
     <div style="margin-top:12px;background:#0f172a;color:#fff;border-radius:12px;padding:16px;font-size:12px">
      <b>Checklist:</b><br>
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

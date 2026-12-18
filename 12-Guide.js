// FEATURE 12: Guide - reflects current app features
window.GuideUI = {
 render(container){
  try{
   const providers=(window.ChargeRules||{PROVIDERS:['Moniepoint','OPay','PalmPay','Access Closa','FirstMonie','Nomba','Kuda','FCMB','Sterling','UBA','Wema','Zenith','GTBank','Stanbic','Others']}).PROVIDERS.join(', ');
   const types=(window.ChargeRules||{TRANSACTION_TYPES:['Withdrawal','Deposit','Transfer','Transfer - Agent (W-T)','Airtime','Data','Electricity','TV','Bills','Betting','Top Up']}).TRANSACTION_TYPES.join(', ');
   const sec=(n,title,body)=>`<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-bottom:10px"><div style="font-size:10px;font-weight:800;letter-spacing:2px;color:#b45309">STEP ${n}</div><b style="font-size:15px;color:#0f172a">${title}</b><div style="font-size:13px;line-height:1.6;color:#334155;margin-top:4px">${body}</div></div>`;
   container.innerHTML=`
    <div style="padding:16px;padding-bottom:80px">
     <h3 style="margin:0 0 4px">Guide</h3>
     <p style="font-size:12px;color:#64748b;margin:0 0 12px">How POS Service Tracker works today, feature by feature.</p>
     ${sec(1,'Daily Opening & Multi-Terminal E-float','Each morning enter Opening Cash (total in drawer) and Opening E-float <b>per terminal</b>: select provider, enter its E-float, save, repeat for the next terminal. Dashboard <b>Terminal E-float Balances</b> shows each terminal current balance, today movement, and low/negative warning. Individual balances add up to Closing E-float. Lock opening balances in Settings to prevent accidental edit.')}
     ${sec(2,'Add Transaction - Auto & Manual',`15 providers: ${providers}. 11 types: ${types}. <b>Auto</b> fills Agent and Service charges from the rule; type over Agent Charge and your figure sticks. <b>Manual</b> lets you enter the exact Service Charge the provider took. Profit shows before you save, and a sound confirms saving (toggle in menu).`)}
     ${sec(3,'Edit & Delete','In Transactions list, tap <b>Edit</b> to load a transaction back into the form, change it, tap <b>Update Transaction</b> - it stays on its original day. Tap <b>Delete</b> and confirm to remove it. Balances and profit recalculate immediately.')}
     ${sec(4,'Charges, VAT, Stamp & Profit','Service Charge: provider % rule, with CBN flat ₦100 at ₦20,000 and above. Stamp Duty ₦50 on Transfer of ₦10,000+. No VAT on Withdrawal, Deposit, Airtime, Data, Electricity, TV or Bills. <b>Profit = Agent Charge − Service Charge − VAT − Stamp Duty.</b>')}
     ${sec(5,'Dashboard','Opening / Closing Cash and E-float, Total Current Balance, Today Profit, Terminal E-float Balances, and Today At A Glance. Menu has Dark Mode, Save, Sound and Refresh. Balances hide when you leave the app, tap to continue.')}
     ${sec(6,'Reports - Daily, Weekly, Monthly, Archive','Reports opens on <b>Daily</b>. Weekly and Monthly stay hidden until tapped. By Provider, By Transaction Type and Audit Record follow the period you opened. <b>Weekly, Monthly and Archived records retain transactions for future reference and business evaluation</b>, even after Clear Today or Reset. Export CSV (includes archived), Backup JSON, or Print.')}
     ${sec(7,'Clear Today & Reset','<b>Clear Today / Start New Day</b> and <b>Settings Reset Daily, Weekly, Monthly</b> clear Dashboard for a fresh start and save a backup first. They do <b>not</b> erase report history: cleared transactions move to Archived and remain in Reports. Only Delete on a transaction, or Delete All Data in Settings, removes records permanently.')}
     ${sec(8,'Backup, Auto-Save & Recovery','Data auto-saves on every transaction, every 30 seconds, on app close / hide / screen lock, and on low battery. Backup is kept on the device in more than one place, so reopening after sudden shutdown recovers your balances and transactions. Use Settings Backup Now and Reports Backup JSON for your own extra copy.')}
     ${sec(9,'Trial, Payment & Marketer','3-day free trial, then ₦2,500 lifetime via Paystack when online. Marketers earn ₦400 per sale through their referral link; registration is on the website Become a Marketer page. Your code: <b>'+(localStorage.getItem('pos_my_ref_code')||'POS-XXXX')+'</b>')}
     ${sec(10,'Install, Offline & Privacy','Install to home screen for best use. Works offline; records stay on your device. This is a digital cashbook, not a bank or payment app. Delete All Data in Settings erases everything on the device.')}
     <div style="background:#0f172a;color:#fff;border-radius:16px;padding:16px;font-size:12px;line-height:1.8">
      <b style="color:#fbbf24">CHECKLIST</b><br>
      ✓ 15 providers • 11 transaction types • Multi-terminal E-float<br>
      ✓ Auto / Manual charges • Edit & Delete • Sound confirmation<br>
      ✓ Daily report first • Weekly / Monthly on tap • Archive retained<br>
      ✓ Auto-save • Backup • Recovery after shutdown • Works offline<br>
      ✓ 3-day trial • ₦2,500 lifetime • Marketer ₦400 per sale
     </div>
    </div>`;
  }catch(e){ console.error('Guide crash isolated', e); }
 }
};

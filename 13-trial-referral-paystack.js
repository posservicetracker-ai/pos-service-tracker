
 // FEATURE 13: Trial 3-day, Referral ?ref=CODE ₦400, Paystack deferred, Anti-Clone, Low Battery, Code maps
 (function(){
  try{
    const TRIAL_MS = 3*24*60*60*1000;
    if(!localStorage.getItem('pos_trial_start')){
      localStorage.setItem('pos_trial_start', Date.now().toString());
      localStorage.setItem('pst_trial_start', Date.now().toString());
      localStorage.setItem('pos_trial_active','true');
    }
    try{
      const p=new URLSearchParams(location.search);
      const r=p.get('ref'); if(r){ localStorage.setItem('pos_referred_by', r.toUpperCase()); }
      if(!localStorage.getItem('pos_my_ref_code')) localStorage.setItem('pos_my_ref_code','POS'+Math.random().toString(36).substr(2,5).toUpperCase());
      if(!localStorage.getItem('pst_device_id')) localStorage.setItem('pst_device_id','DEV-'+Math.random().toString(36).substr(2,9).toUpperCase());
      if(!localStorage.getItem('pos_device_id')) localStorage.setItem('pos_device_id', localStorage.getItem('pst_device_id'));
      if(!localStorage.getItem('pos_code_account_map')) localStorage.setItem('pos_code_account_map', JSON.stringify({}));
      if(!localStorage.getItem('pos_code_email_map')) localStorage.setItem('pos_code_email_map', JSON.stringify({}));
      if(!localStorage.getItem('pos_paystack_queue')) localStorage.setItem('pos_paystack_queue', JSON.stringify([]));
      if(!localStorage.getItem('pos_paid')) localStorage.setItem('pos_paid', 'false');
    }catch(e){}
    window.isTrialActive = ()=>{ try{ if(localStorage.getItem('pos_paid')==='true') return true; const s=Number(localStorage.getItem('pos_trial_start')||Date.now()); return (Date.now()-s) < TRIAL_MS; }catch(e){ return true; } };
    window.trialDaysLeft = ()=>{ try{ const s=Number(localStorage.getItem('pos_trial_start')||Date.now()); return Math.max(0, Math.ceil((TRIAL_MS-(Date.now()-s))/(24*60*60*1000))); }catch(e){ return 3; } };
    console.log('[Feature 13] Trial/Referral/Paystack ready');
  }catch(e){ console.warn('Feature 13 isolated crash', e); }
})();

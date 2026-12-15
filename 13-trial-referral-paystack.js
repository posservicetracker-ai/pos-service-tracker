// FEATURE 13: Trial 3-day + 2-day grace (tap-only), Referral ?ref=CODE N400, Paystack deferred
// Trial starts ONLY on Start Trial tap. Grace = 2 days after the 3-day trial.
// On paid unlock, call window.recordPaidSale() - it writes pos_paid_ref,
// pushes one entry to pos_paystack_queue, and increments that marketer in pos_marketers (same key).
(function(){
  try{
    const TRIAL_MS = 3*24*60*60*1000;
    const GRACE_MS = 2*24*60*60*1000;
    const TOTAL_MS = TRIAL_MS + GRACE_MS; // 5 days total access
    const SHEET_WEBHOOK = 'https://script.google.com/macros/s/AKfycbyCNHECkjJZ-IRugQWPO0kIUDfZ_sufn2bFCsthFsBGlwtUTDJMBbSR3wZmi_NhE3a0fQ/exec'; // v25 automation: paste your Google Apps Script web app URL here (see apps-script.js). Until then the register + app fall back to localStorage 'pos_sheet_webhook'.
function sheetURL(){ return (SHEET_WEBHOOK.indexOf('PASTE')===-1?SHEET_WEBHOOK:localStorage.getItem('pos_sheet_webhook')||''); }
    try{
      const p=new URLSearchParams(location.search);
      const r=p.get('ref');
      if(r && !localStorage.getItem('pos_referred_by') && r.toUpperCase()!==String(localStorage.getItem('pos_my_ref_code')||'').toUpperCase()){
        localStorage.setItem('pos_referred_by', r.toUpperCase());
      } // first referrer only
      if(!localStorage.getItem('pos_my_ref_code')) localStorage.setItem('pos_my_ref_code','POS'+Math.random().toString(36).substr(2,5).toUpperCase());
      if(!localStorage.getItem('pst_device_id')) localStorage.setItem('pst_device_id','DEV-'+Math.random().toString(36).substr(2,9).toUpperCase());
      if(!localStorage.getItem('pos_device_id')) localStorage.setItem('pos_device_id', localStorage.getItem('pst_device_id'));
      if(!localStorage.getItem('pos_code_account_map')) localStorage.setItem('pos_code_account_map', JSON.stringify({}));
      if(!localStorage.getItem('pos_code_email_map')) localStorage.setItem('pos_code_email_map', JSON.stringify({}));
      if(!localStorage.getItem('pos_paystack_queue')) localStorage.setItem('pos_paystack_queue', JSON.stringify([]));
      if(!localStorage.getItem('pos_marketers')) localStorage.setItem('pos_marketers', JSON.stringify([]));
      if(!localStorage.getItem('pos_paid')) localStorage.setItem('pos_paid', 'false');
    }catch(e){}
    window.startTrial = function(){
      try{
        if(localStorage.getItem('pos_trial_start')) return false; // already started - never restart
        const now = Date.now().toString();
        localStorage.setItem('pos_trial_start', now);
        localStorage.setItem('pst_trial_start', now);
        localStorage.setItem('pos_trial_active','true');
        return true;
      }catch(e){ return false; }
    };
    window.trialPhase = function(){
      try{
        if(localStorage.getItem('pos_paid')==='true') return 'paid';
        const s = Number(localStorage.getItem('pos_trial_start')||0);
        if(!s) return 'not_started';
        const el = Date.now()-s;
        if(el < TRIAL_MS) return 'trial';
        if(el < TOTAL_MS) return 'grace';
        return 'expired';
      }catch(e){ return 'not_started'; }
    };
    window.isTrialActive = function(){
      try{ if(localStorage.getItem('pos_paid')==='true') return true; return window.trialPhase()==='trial' || window.trialPhase()==='grace'; }catch(e){ return false; }
    };
    window.trialDaysLeft = function(){
      try{
        const s = Number(localStorage.getItem('pos_trial_start')||0);
        if(!s) return 0;
        return Math.max(0, Math.ceil((TOTAL_MS-(Date.now()-s))/(24*60*60*1000)));
      }catch(e){ return 0; }
    };
    // Call this ONCE when Paystack confirms payment / lifetime unlock.
    window.recordPaidSale = function(paystackRef){
      try{
        if(localStorage.getItem('pos_paid')==='true' && localStorage.getItem('pos_paid_ref')) return false; // already recorded
        const ref = (localStorage.getItem('pos_referred_by')||'').toUpperCase();
        localStorage.setItem('pos_paid','true');
        if(ref) localStorage.setItem('pos_paid_ref', ref);
        // 1) Queue for admin / payout
        let q=[]; try{ q=JSON.parse(localStorage.getItem('pos_paystack_queue')||'[]'); }catch(e){ q=[]; }
        if(ref) q.push({referrer:ref, buyer_device:localStorage.getItem('pst_device_id')||'', amount:2500, status:'pending_moniepoint_payout', paystack_ref:paystackRef||localStorage.getItem('last_paystack_ref')||'', date:new Date().toISOString()});
        localStorage.setItem('pos_paystack_queue', JSON.stringify(q));
        // 2) Increment marketer in the SAME shared key the register + admin files use
        if(ref){
          let list=[]; try{ list=JSON.parse(localStorage.getItem('pos_marketers')||'[]'); }catch(e){ list=[]; }
          const m = list.find(x=>String(x.code||'').toUpperCase()===ref);
          if(m){
            m.sales = (Number(m.sales)||0)+1;
            m.owed = (Number(m.owed)||0)+400;
            localStorage.setItem('pos_marketers', JSON.stringify(list));
            // keep the account map in sync so admin can see where to pay
            let map={}; try{ map=JSON.parse(localStorage.getItem('pos_code_account_map')||'{}'); }catch(e){ map={}; }
            if(m.accNo) map[ref]=m.accNo;
            localStorage.setItem('pos_code_account_map', JSON.stringify(map));
          }
        }
        // v25 automation: send this sale to the Google Sheet bridge (once - this function already blocks re-recording)
        try{
          const wh=sheetURL();
          if(wh && ref){ fetch(wh,{method:'POST',mode:'no-cors',body:JSON.stringify({type:'sale',code:ref,paystack_ref:paystackRef||localStorage.getItem('last_paystack_ref')||'',amount:2500,date:new Date().toISOString()})}); }
        }catch(e){}
        return true;
      }catch(e){ console.warn('recordPaidSale isolated', e); return false; }
    };
    // v20: landing checkout hands off here - app.html?paid=1&payref=PAYSTACKREF&ref=CODE
    // The ?ref=CODE at the top already stored the referrer, so this records
    // the sale against that marketer. Guarded inside recordPaidSale: a
    // refresh or second visit does NOT count the sale twice.
    try{
      const pp=new URLSearchParams(location.search);
      if(pp.get('paid')==='1'){
        const payref = pp.get('payref')||'';
        window.recordPaidSale(payref);
        // v21: show the buyer their receipt + one-tap WhatsApp confirmation
        // to the owner, so the marketer gets credited in the admin.
        if(payref && localStorage.getItem('pos_receipt_banner_for')!==payref){
          localStorage.setItem('pos_receipt_banner_for', payref);
          const showBanner = () => {
            try{
              const ref = (localStorage.getItem('pos_referred_by')||'').toUpperCase();
              const div = document.createElement('div');
              div.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;z-index:9999;background:#0f172a;color:#fff;border:2px solid #f59e0b;border-radius:14px;padding:16px;font-size:15px;line-height:1.5;box-shadow:0 8px 30px rgba(0,0,0,.35)';
              const msg = 'POS Service Tracker payment confirmed. Paystack ref: '+payref+'. Marketer code: '+(ref||'none')+'. Please credit my marketer.';
              div.innerHTML = '<b style="color:#f59e0b">Payment confirmed - lifetime unlocked.</b><br>Marketer code: <b>'+(ref||'none')+'</b><br>Paystack ref: <b>'+payref+'</b><br><span style="font-size:13px;color:#cbd5e1">Send this confirmation so your marketer gets their \u20A6400.</span><br><a href="https://wa.me/2349078753836?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener" style="display:inline-block;margin-top:10px;background:#25D366;color:#fff;padding:12px 16px;border-radius:10px;font-weight:800;text-decoration:none">Send Confirmation on WhatsApp</a> <button id="pos-receipt-close" style="margin-left:8px;background:transparent;color:#fff;border:1px solid #64748b;padding:12px 14px;border-radius:10px;cursor:pointer">Close</button>';
              document.body.appendChild(div);
              document.getElementById('pos-receipt-close').onclick = () => div.remove();
            }catch(e){}
          };
          if(document.body) showBanner(); else document.addEventListener('DOMContentLoaded', showBanner);
        }
      }
    }catch(e){}
    console.log('[Feature 13] Trial/Referral/Paystack ready');
  }catch(e){ console.warn('Feature 13 isolated crash', e); }
})();

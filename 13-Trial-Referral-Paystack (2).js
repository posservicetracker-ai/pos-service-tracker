
 // FEATURE 13: Trial 3-day, Referral ?ref=CODE ₦400, Paystack deferred, Anti-Clone, Low Battery, Code maps
 (function(){
  try{
    const TRIAL_MS = 3*24*60*60*1000;
    const _hadTrialStart = !!localStorage.getItem('pos_trial_start');
    if(!localStorage.getItem('pos_trial_start')){
      localStorage.setItem('pos_trial_start', Date.now().toString());
      localStorage.setItem('pst_trial_start', Date.now().toString());
      localStorage.setItem('pos_trial_active','true');
    }
    try{
      const p=new URLSearchParams(location.search);
      const r=p.get('ref'); if(r && !localStorage.getItem('pos_referred_by') && r.toUpperCase()!==String(localStorage.getItem('pos_my_ref_code')||'').toUpperCase()){ localStorage.setItem('pos_referred_by', r.toUpperCase()); } // first referrer only
      if(!localStorage.getItem('pos_my_ref_code')) localStorage.setItem('pos_my_ref_code','POS'+Math.random().toString(36).substr(2,5).toUpperCase());
      if(!localStorage.getItem('pst_device_id')) localStorage.setItem('pst_device_id','DEV-'+Math.random().toString(36).substr(2,9).toUpperCase());
      if(!localStorage.getItem('pos_device_id')) localStorage.setItem('pos_device_id', localStorage.getItem('pst_device_id'));
          // One-time soft landing: old users whose trial/grace already expired before this update
    // get 24 hours from first open after the update, with countdown, before lock.
    // New users and users still inside trial get no extension, ever.
    try{
      if(!localStorage.getItem('pos_trial_migrated')){
        const _s=Number(localStorage.getItem('pos_trial_start')||0);
        const _expired=_hadTrialStart && _s && (Date.now()-_s)>=TRIAL_MS;
        if(_expired && localStorage.getItem('pos_paid')!=='true'){
          localStorage.setItem('pos_trial_extension_until', String(Date.now()+24*60*60*1000));
          localStorage.setItem('pos_trial_migrated','extension-granted');
        } else {
          localStorage.setItem('pos_trial_migrated', _hadTrialStart?'active-no-extension':'new-user');
        }
      }
    }catch(e){}
    if(!localStorage.getItem('pos_code_account_map')) localStorage.setItem('pos_code_account_map', JSON.stringify({}));
      if(!localStorage.getItem('pos_code_email_map')) localStorage.setItem('pos_code_email_map', JSON.stringify({}));
      if(!localStorage.getItem('pos_paystack_queue')) localStorage.setItem('pos_paystack_queue', JSON.stringify([]));
      if(!localStorage.getItem('pos_paid')) localStorage.setItem('pos_paid', 'false');
    }catch(e){}
    window.isTrialActive = ()=>{ try{ if(localStorage.getItem('pos_paid')==='true') return true; const ext=Number(localStorage.getItem('pos_trial_extension_until')||0); if(ext && Date.now()<ext) return true; const s=Number(localStorage.getItem('pos_trial_start')||Date.now()); return (Date.now()-s) < TRIAL_MS; }catch(e){ return true; } }; window.trialEndTime = ()=>{ try{ const s=Number(localStorage.getItem('pos_trial_start')||Date.now()); const ext=Number(localStorage.getItem('pos_trial_extension_until')||0); return Math.max(s+TRIAL_MS, ext); }catch(e){ return Date.now()+TRIAL_MS; } };
    window.trialDaysLeft = ()=>{ try{ const s=Number(localStorage.getItem('pos_trial_start')||Date.now()); return Math.max(0, Math.ceil((TRIAL_MS-(Date.now()-s))/(24*60*60*1000))); }catch(e){ return 3; } };

    // ---- Paystack checkout + paywall (wired 2026-12-15) ----
    const PAYSTACK_PUBLIC_KEY = 'pk_live_3f897a50eab98084c4a3c52908f0c685c1e9ff7a';
    const PAY_AMOUNT_KOBO = 250000; // ₦2,500 lifetime
    
    window.restorePaidAccess = async function(){
      const code=(prompt('Enter Restore Code from Admin (example RST-AB12CD).\n\nNo code? WhatsApp 0907 875 3836 with your Paystack receipt email/reference.')||'').trim().toUpperCase();
      if(!code) return;
      const cb='posRestoreCb'+Date.now();
      const done=(d)=>{try{delete window[cb];}catch(e){}
        if(!d||d.error){alert((d&&d.error)||'Network error. Connect to internet and try again.');return;}
        localStorage.setItem('pos_paid','true');localStorage.setItem('pos_paid_restored_at',new Date().toISOString());
        alert('Paid access restored on this device.');location.reload();};
      window[cb]=done;
      const sc=document.createElement('script');
      sc.src='https://script.google.com/macros/s/AKfycbyCNHECkjJZ-IRugQWPO0kIUDfZ_sufn2bFCsthFsBGlwtUTDJMBbSR3wZmi_NhE3a0fQ/exec?action=redeemRestore&callback='+cb+'&code='+encodeURIComponent(code)+'&t='+Date.now();
      sc.onerror=()=>done(null);
      setTimeout(()=>{if(window[cb])done(null);},15000);
      document.head.appendChild(sc);
    };
    window.payWithPaystack = async function(email){
      try{
        if(localStorage.getItem('pos_paid')==='true'){ alert('Already activated on this device.'); location.reload(); return; }
        if(!navigator.onLine){ alert('Connect to the internet to pay. Your records are safe.'); return; }
        if(location.protocol==='file:' || location.protocol==='content:'){ alert('Paystack needs HTTPS.\n\nOpen the app via:\nhttps://posservicetracker-ai.github.io/pos-service-tracker/'); return; }
        let em = (email||'').trim();
        if(!em){ const inp=document.getElementById('pos-pay-email'); if(inp) em=inp.value.trim(); }
        if(!em){ em = prompt('Enter your email for the payment receipt','buyer@posservicetracker.app') || ''; em=em.trim(); }
        if(!em || em.indexOf('@')===-1){ alert('Enter a valid email to continue.'); return; }
        try{ localStorage.setItem('pos_buyer_email', em); }catch(e){}
        let Pop = window.PaystackPop;
        if(!Pop && window.OfflineManager && OfflineManager.loadPaystackIfNeeded){ try{ Pop = await OfflineManager.loadPaystackIfNeeded(); }catch(e){} }
        if(!Pop){ alert('Could not load Paystack. Check your internet and try again.'); return; }
        let refBy=''; try{ refBy=localStorage.getItem('pos_referred_by')||''; }catch(e){}
        const refInp=document.getElementById('pos-pay-ref');
        if(refInp){ refBy=refInp.value.trim().toUpperCase(); }
        else {
          const entered=prompt('Referral code (optional)\n\nIf a marketer introduced you to this app, enter their code so they earn their ₦400. Leave blank if none.', refBy);
          if(entered===null) return; // cancelled
          refBy=entered.trim().toUpperCase();
        }
        if(refBy && !/^[A-Z0-9-]{4,20}$/.test(refBy)){ alert('That referral code does not look correct. Check it, or leave it blank.'); return; }
        try{ if(refBy) localStorage.setItem('pos_referred_by',refBy); }catch(e){}
        let myCode=''; try{ myCode=localStorage.getItem('pos_my_ref_code')||''; }catch(e){}
        const handler = Pop.setup({
          key: PAYSTACK_PUBLIC_KEY, email: em, amount: PAY_AMOUNT_KOBO, currency: 'NGN',
          ref: 'PST_' + Date.now() + '_' + Math.random().toString(36).slice(2,6).toUpperCase(),
          metadata: { custom_fields: [
            {display_name:'Referral Code', variable_name:'referral_code', value: refBy},
            {display_name:'My Code', variable_name:'my_code', value: myCode}
          ]},
          callback: function(res){
            try{
              localStorage.setItem('pos_paid','true');
              localStorage.setItem('pos_paid_ref', res.reference);
              localStorage.setItem('pos_paid_at', new Date().toISOString());
              localStorage.setItem('pro_unlocked','true');
              localStorage.setItem('pro_unlocked_direct','true');
              if(refBy){
                const q=JSON.parse(localStorage.getItem('pos_paystack_queue')||'[]');
                q.push({referredBy: refBy, amount: 400, ref: res.reference, date: new Date().toISOString(), status: 'pending'});
                localStorage.setItem('pos_paystack_queue', JSON.stringify(q));
                try{ fetch('https://script.google.com/macros/s/AKfycbyCNHECkjJZ-IRugQWPO0kIUDfZ_sufn2bFCsthFsBGlwtUTDJMBbSR3wZmi_NhE3a0fQ/exec',{method:'POST',mode:'no-cors',keepalive:true,body:JSON.stringify({type:'sale',code:refBy,paystack_ref:res.reference,amount:2500,commission:400,date:new Date().toISOString()})}); }catch(e){}
              }
              const w=document.getElementById('pos-paywall'); if(w) w.remove();
            }catch(e){}
            alert('Payment successful: ' + res.reference + ' - PRO unlocked for life on this device.');
            location.reload();
          },
          onClose: function(){ console.log('Paystack closed'); }
        });
        handler.openIframe();
      }catch(e){ alert('Payment could not start: ' + e.message); }
    };
    window.showPaywall = function(){
      if(document.getElementById('pos-paywall')) return;
      const savedEmail = (()=>{ try{ return localStorage.getItem('pos_buyer_email')||''; }catch(e){ return ''; } })();
      const div=document.createElement('div');
      div.id='pos-paywall';
      div.style.cssText='position:fixed;inset:0;z-index:99999;background:#ffffff;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto';
      div.innerHTML = '<div style="max-width:380px;width:100%;text-align:center;color:#0f172a">'
        + '<div style="font-size:44px">🔒</div>'
        + '<h2 style="font-size:24px;margin:12px 0 6px">Your free trial has ended</h2>'
        + '<p style="color:#475569;font-size:13px;line-height:1.5">Your 3-day free trial is over. Your records are safe — they are still on this device. Unlock lifetime access to keep using the app.</p>'
        + '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:14px;margin:16px 0;text-align:left">'
        + '<div style="font-size:12px;color:#64748b">Lifetime access</div>'
        + '<div style="font-size:28px;font-weight:800">₦2,500 <span style="font-size:13px;font-weight:600;color:#64748b">one-time</span></div>'
        + '<div style="font-size:12px;color:#475569;margin-top:4px">All 15 providers • 11 transaction types • Reports • Offline-first</div></div>'
        + '<input id="pos-pay-email" type="email" placeholder="Your email for the receipt" value="'+savedEmail.replace(/"/g,'&quot;')+'" style="width:100%;padding:12px;border:1px solid #e2e8f0;border-radius:12px;font-size:14px;margin-bottom:10px">'
        + '<label style="display:block;text-align:left;font-size:12px;font-weight:700;color:#334155;margin:4px 0 6px">Referral code (optional)</label>'
        + '<input id="pos-pay-ref" type="text" placeholder="e.g. POSRSW24" value="'+(localStorage.getItem('pos_referred_by')||'').replace(/"/g,'&quot;')+'" style="width:100%;padding:12px;border:1px solid #e2e8f0;border-radius:12px;font-size:14px;margin-bottom:6px;text-transform:uppercase">'
        + '<p style="font-size:12px;color:#64748b;text-align:left;margin:0 0 12px">If a marketer introduced you, enter their code so they earn ₦400.</p>'
        + '<button onclick="window.payWithPaystack()" style="background:#6366f1;color:#fff;border:0;border-radius:9999px;padding:14px 28px;font-weight:700;font-size:15px;width:100%;cursor:pointer">Pay ₦2,500 with Paystack</button>'
        + '<button onclick="window.restorePaidAccess()" style="background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:9999px;padding:12px 20px;font-weight:600;font-size:13px;width:100%;cursor:pointer;margin-top:10px">I already paid — restore with code</button>'
        + '<p style="font-size:12px;color:#64748b;margin-top:14px">Paystack needs internet. Having trouble? <a href="https://wa.me/2349078753836?text='+encodeURIComponent('Hello, my trial ended and I need help paying ₦2,500 for POS Service Tracker')+'">WhatsApp 09078753836</a></p>'
        + '</div>';
      document.body.appendChild(div);
    };
    window.checkTrialGate = function(){
      try{
        if(window.isTrialActive()){ const w=document.getElementById('pos-paywall'); if(w) w.remove(); return true; }
        window.showPaywall(); return false;
      }catch(e){ return true; }
    };
    window.renderTrialBanner = function(){
      try{
        if(localStorage.getItem('pos_paid')==='true' || !window.isTrialActive()){ const b=document.getElementById('pos-trial-banner'); if(b) b.remove(); return; }
        let b=document.getElementById('pos-trial-banner');
        if(!b){
          b=document.createElement('div'); b.id='pos-trial-banner';
          b.style.cssText='position:sticky;top:0;z-index:99999;background:linear-gradient(90deg,#0f172a,#1e293b);color:#fff;padding:10px 14px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-bottom:2px solid #f59e0b;box-shadow:0 8px 20px rgba(15,23,42,.25)';
          if(document.body) document.body.insertBefore(b, document.body.firstChild);
        }
        const start=Number(localStorage.getItem('pos_trial_start')||Date.now());
        const end=window.trialEndTime(); const left=Math.max(0,end-Date.now());
        const d=Math.floor(left/86400000),h=Math.floor(left%86400000/3600000),m=Math.floor(left%3600000/60000),s=Math.floor(left%60000/1000);
        const pad=n=>String(n).padStart(2,'0');
        const urgent=left<86400000;
        const endTxt=new Date(end).toLocaleString('en-NG',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
        const inExt=Number(localStorage.getItem('pos_trial_extension_until')||0)>Date.now() && (Date.now()-start)>=TRIAL_MS;
        b.innerHTML='<span><b style="color:#fbbf24">'+(inExt?'FINAL 24 HOURS':'FREE TRIAL')+'</b> &nbsp;<b style="font-variant-numeric:tabular-nums;color:'+(urgent?'#fca5a5':'#fff')+'">'+d+'d '+pad(h)+'h '+pad(m)+'m '+pad(s)+'s left</b><span style="color:#cbd5e1"> &nbsp;• ends '+endTxt+'</span></span><button onclick="window.payWithPaystack()" style="background:#f59e0b;color:#451a03;border:0;padding:8px 16px;border-radius:999px;font-weight:900;font-size:12px;cursor:pointer">Buy Now ₦2,500</button>';
      }catch(e){}
    };
    if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded', window.renderTrialBanner); }
    else { try{ window.renderTrialBanner(); }catch(e){} }
    setInterval(()=>{ try{ window.renderTrialBanner(); if(!window.isTrialActive()) window.checkTrialGate(); }catch(e){} }, 1000); try{ window.checkTrialGate(); }catch(e){}
    console.log('[Feature 13] Trial/Referral/Paystack ready');
  }catch(e){ console.warn('Feature 13 isolated crash', e); }
})();

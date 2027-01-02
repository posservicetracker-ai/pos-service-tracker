// FEATURE 18: Anonymous usage counter v2.17 - installs / daily active / trial / paid
// Privacy: NO name, phone, email, location, transaction amounts or balances.
// Only: random anonymous device id, date, app version, event, status (trial/paid/expired).
// Works offline: events queue in localStorage and send once when online. App never waits for it.
(function(){
  try{
    var VERSION='2.17';
    var ENDPOINT='https://script.google.com/macros/s/AKfycbyCNHECkjJZ-IRugQWPO0kIUDfZ_sufn2bFCsthFsBGlwtUTDJMBbSR3wZmi_NhE3a0fQ/exec';
    function id(){
      try{
        var v=localStorage.getItem('pst_device_id')||localStorage.getItem('pos_device_id');
        if(!v){ v='DEV-'+Math.random().toString(36).slice(2,11).toUpperCase(); localStorage.setItem('pst_device_id',v); localStorage.setItem('pos_device_id',v); }
        return v;
      }catch(e){ return 'DEV-UNKNOWN'; }
    }
    function status(){
      try{ if(localStorage.getItem('pos_paid')==='true') return 'paid'; }catch(e){}
      try{ var s=Number(localStorage.getItem('pos_trial_start')||0); if(s && Date.now()-s>3*24*60*60*1000) return 'trial_expired'; }catch(e){}
      return 'trial';
    }
    function queue(){
      try{ return JSON.parse(localStorage.getItem('pst_analytics_queue')||'[]'); }catch(e){ return []; }
    }
    function saveQueue(q){ try{ localStorage.setItem('pst_analytics_queue',JSON.stringify(q.slice(-50))); }catch(e){} }
    function send(ev){
      var q=queue(); var d=new Date().toISOString().slice(0,10); if(q.some(function(x){return x.event===ev && x.date===d;})) { flush(); return; } q.push({device:id(),date:new Date().toISOString().slice(0,10),version:VERSION,event:ev,status:status(),ts:Date.now()}); saveQueue(q); flush();
    }
    var flushing=false;
    function flush(){
      if(flushing || !navigator.onLine) return; flushing=true;
      var q=queue(); if(!q.length){ flushing=false; return; }
      var ev=q[0];
      var u=ENDPOINT+'?action=analytics&device='+encodeURIComponent(ev.device)+'&date='+encodeURIComponent(ev.date)+'&version='+encodeURIComponent(ev.version)+'&event='+encodeURIComponent(ev.event)+'&status='+encodeURIComponent(ev.status);
      fetch(u,{method:'GET',mode:'no-cors',cache:'no-store',keepalive:true}).then(function(){ var q2=queue(); q2.shift(); saveQueue(q2); flushing=false; if(q2.length) flush(); }).catch(function(){ flushing=false; });
    }
    window.PSTAnalytics={send:send,flush:flush,status:status};
    // First open = install / first use. Sent once per device.
    try{ if(!localStorage.getItem('pst_analytics_first')){ localStorage.setItem('pst_analytics_first',String(Date.now())); send('first_open'); } }catch(e){}
    // Daily active: once per day per device.
    try{ var today=new Date().toISOString().slice(0,10); if(localStorage.getItem('pst_analytics_day')!==today){ localStorage.setItem('pst_analytics_day',today); send('daily_active'); } }catch(e){}
    // Paid transition: once, when paid first becomes true.
    function checkPaid(){ try{ if(localStorage.getItem('pos_paid')==='true' && !localStorage.getItem('pst_analytics_paid')){ localStorage.setItem('pst_analytics_paid','1'); send('paid'); } }catch(e){} }
    checkPaid(); setInterval(checkPaid,30000);
    window.addEventListener('online',flush);
    setTimeout(flush,3000);
  }catch(e){ console.warn('Analytics isolated',e); }
})();


// FEATURE 17: Failed Transactions ONLY - isolated. No Cash/E-float/Profit effect.
window.FailedUI={
 load(){try{return JSON.parse(localStorage.getItem('pst_failed_transactions_v1')||'[]')}catch(e){return[]}},
 save(x){try{localStorage.setItem('pst_failed_transactions_v1',JSON.stringify(x))}catch(e){}},
 esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))},
 render(container,state){
  const fmt=n=>'₦'+Number(n||0).toLocaleString('en-NG'); const list=this.load(); let armed=null;
  const pending=list.filter(x=>x.status==='Pending').length, resolved=list.filter(x=>x.status==='Resolved'||x.status==='Retried OK').length;
  container.innerHTML=`<div style="padding:16px;padding-bottom:90px;max-width:760px;margin:0 auto">
  <button data-nav="dashboard" style="padding:10px 16px;border:1px solid #e2e8f0;background:#fff;border-radius:999px;font-weight:700;cursor:pointer">← Home</button>
  <div style="display:flex;align-items:center;gap:12px;margin:14px 0 4px"><img src="./app-logo.jpg" style="width:52px;height:52px;object-fit:cover;border-radius:14px"><div><h2 style="margin:0">Failed Transactions</h2><small style="color:#b45309;font-weight:800">POS SERVICE TRACKER</small></div></div>
  <p style="background:#fff3cd;color:#4a3500;padding:12px;border-radius:12px;font-weight:700">⚠ Failed records do NOT affect Cash, E-float or Profit.</p>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin:12px 0">
   <div style="background:#0f172a;color:#fff;border-radius:14px;padding:14px;text-align:center"><b style="font-size:24px;color:#fbbf24;display:block">${list.length}</b>Total</div>
   <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;text-align:center"><b style="font-size:24px;display:block">${pending}</b>Pending</div>
   <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;text-align:center"><b style="font-size:24px;color:#059669;display:block">${resolved}</b>Resolved</div></div>
  ${[['Transfer','Customer debited, receiver not credited','Failed Transfer'],['Withdrawal','Network timeout','Failed Withdrawal'],['Airtime/Data','Network / provider failed','Failed Airtime / Data']].map(q=>`<button class="fail-quick" data-type="${q[0]}" data-reason="${q[1]}" style="width:100%;text-align:left;background:#fff;border:0;border-left:8px solid #d32f2f;border-radius:16px;padding:18px;margin:8px 0;font-size:19px;font-weight:800;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.12)">❌ ${q[2]}<small style="display:block;font-weight:400;color:#555;margin-top:5px">${q[1]}</small></button>`).join('')}
  <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin:14px 0">
   <h3 style="margin-top:0">Add Failed Record</h3>
   <label><b>Type</b></label><select id="fail-type" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px"><option>Transfer</option><option>Withdrawal</option><option>Airtime/Data</option><option>Deposit</option><option>Bills</option></select>
   <label><b>Provider</b></label><select id="fail-provider" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px"><option>Moniepoint</option><option>OPay</option><option>PalmPay</option><option>Kuda</option><option>FirstBank</option><option>Access</option><option>GTB</option><option>Other</option></select>
   <label><b>Amount ₦</b></label><input id="fail-amt" type="number" inputmode="numeric" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px">
   <label><b>Customer Name</b></label><input id="fail-customer" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px">
   <label><b>Customer Phone</b></label><input id="fail-phone" inputmode="tel" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px">
   <label><b>Reference</b></label><input id="fail-ref" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px">
   <label><b>Reason</b></label><input id="fail-reason" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px">
   <label><b>Note</b></label><input id="fail-note" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 12px;font-size:16px">
   <button id="fail-add" style="width:100%;padding:15px;background:#0f172a;color:#fbbf24;border:2px solid #f59e0b;border-radius:12px;font-weight:800;font-size:16px;cursor:pointer">Save Failed Record</button>
  </div>
  <div id="fail-list">${list.length?list.map(x=>`<div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin-bottom:10px"><b>${this.esc(x.type)} — ${fmt(x.amount)}</b> <span style="background:#ffe08a;padding:4px 10px;border-radius:20px;font-weight:700;font-size:12px">${this.esc(x.status)}</span><br><br>${this.esc(x.provider)} • ${this.esc(x.reason)}<br>${this.esc(x.customer)} ${this.esc(x.phone)}<br><small>${new Date(x.createdAt).toLocaleString()}${x.reference?' • Ref: '+this.esc(x.reference):''}</small>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${['Pending','Retried OK','Resolved'].map(s=>`<button data-status="${s}" data-id="${x.id}" style="padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#eef3fb;font-weight:700;cursor:pointer">${s}</button>`).join('')}<button data-del="${x.id}" style="padding:10px 12px;border-radius:10px;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;font-weight:700;cursor:pointer">Delete</button></div></div>`).join(''):'<div style="background:#fff;border-radius:16px;padding:16px">No failed records yet.</div>'}</div></div>`;
  container.querySelectorAll('.fail-quick').forEach(b=>b.onclick=()=>{document.getElementById('fail-type').value=b.dataset.type;document.getElementById('fail-reason').value=b.dataset.reason;document.getElementById('fail-amt').focus();});
  document.getElementById('fail-add').onclick=()=>{const x=this.load();x.unshift({id:Date.now().toString(36),createdAt:new Date().toISOString(),status:'Pending',type:document.getElementById('fail-type').value,provider:document.getElementById('fail-provider').value,amount:document.getElementById('fail-amt').value,customer:document.getElementById('fail-customer').value,phone:document.getElementById('fail-phone').value,reference:document.getElementById('fail-ref').value,reason:document.getElementById('fail-reason').value,note:document.getElementById('fail-note').value});this.save(x);this.render(container,state);if(window.bindNav)window.bindNav();};
  container.querySelectorAll('[data-status]').forEach(b=>b.onclick=()=>{const x=this.load();const r=x.find(v=>String(v.id)===b.dataset.id);if(r)r.status=b.dataset.status;this.save(x);this.render(container,state);if(window.bindNav)window.bindNav();});
  container.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(armed!==b.dataset.del){armed=b.dataset.del;b.textContent='Tap again to Delete';b.style.background='#b71c1c';b.style.color='#fff';setTimeout(()=>{if(armed===b.dataset.del)this.render(container,state)},4000);return;}this.save(this.load().filter(v=>String(v.id)!==b.dataset.del));this.render(container,state);if(window.bindNav)window.bindNav();});
 }
};


// FEATURE 15: POS Expenses ONLY - simple, isolated. Merchant Mode is NOT here.
// Storage: localStorage pos_expenses = [{id,date,cat,amt,from,note}]
// Paid From: Cash / E-float only (matches live app balances). No Bank.
window.ExpensesUI={
 CATS:['Transport','Data / Airtime','Rent','Electricity / Fuel','Bank Charges','POS Paper / Printing','Food / Personal','Staff / Assistant','Other'],
 load(){ try{return JSON.parse(localStorage.getItem('pos_expenses')||'[]')}catch(e){return[]} },
 save(x){ try{localStorage.setItem('pos_expenses',JSON.stringify(x))}catch(e){} },
 today(){return new Date().toISOString().slice(0,10)},
 todayTotals(){
   let cash=0,efloat=0,total=0; const t=this.today();
   this.load().forEach(e=>{ if(e.date===t){ total+=+e.amt||0; if(e.from==='E-float') efloat+=+e.amt||0; else cash+=+e.amt||0; }});
   return {cash,efloat,total};
 },
 render(container,state){
  const fmt=n=>'₦'+Number(n||0).toLocaleString('en-NG');
  const todayTx=(state?.transactions||[]).filter(tx=>String(tx.date||'').slice(0,10)===this.today());
  const profit=todayTx.reduce((s,tx)=>s+Number(tx.profit||0),0);
  const tt=this.todayTotals();
  const list=this.load();
  container.innerHTML=`<div style="padding:16px;padding-bottom:90px;max-width:760px;margin:0 auto">
   <button data-nav="dashboard" style="padding:10px 16px;border:1px solid #e2e8f0;background:#fff;border-radius:999px;font-weight:700;cursor:pointer">← Home</button>
   <h2 style="margin:14px 0 4px">POS Expenses</h2>
   <p style="color:#64748b;margin:0 0 14px">Money you spend to run the POS. Simple: Category, Amount, Paid From.</p>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
    <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px"><small>Today's POS Profit</small><b style="display:block;font-size:20px;color:#059669">${fmt(profit)}</b></div>
    <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px"><small>Today's Expenses</small><b style="display:block;font-size:20px;color:#dc2626">${fmt(tt.total)}</b></div>
    <div style="background:#0f172a;color:#fff;border-radius:14px;padding:14px;grid-column:1/-1"><small>Net Profit Today</small><b style="display:block;font-size:24px;color:#fbbf24">${fmt(profit-tt.total)}</b></div>
   </div>
   <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin-bottom:12px">
    <h3 style="margin-top:0">Add Expense</h3>
    <label><b>Date</b></label><input id="exp-date" type="date" value="${this.today()}" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px">
    <label><b>Category</b></label><select id="exp-cat" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px">${this.CATS.map(c=>`<option>${c}</option>`).join('')}</select>
    <label><b>Amount ₦</b></label><input id="exp-amt" type="number" inputmode="numeric" placeholder="e.g. 1000" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px">
    <label><b>Paid From</b></label><select id="exp-from" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 10px;font-size:16px"><option>Cash</option><option>E-float</option></select>
    <label><b>Note (optional)</b></label><input id="exp-note" type="text" style="width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;margin:6px 0 12px;font-size:16px">
    <button id="exp-add" style="width:100%;padding:15px;background:#f59e0b;border:0;border-radius:12px;font-weight:800;font-size:16px;cursor:pointer">Add Expense</button>
   </div>
   <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px">
    <h3 style="margin-top:0">Expenses</h3>
    ${list.length?list.map(e=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #eef2f7"><span><b>${e.cat}</b><br><small style="color:#64748b">${e.date} • ${e.from}${e.note?' • '+e.note:''}</small></span><span style="text-align:right"><b>${fmt(e.amt)}</b><br><button data-del="${e.id}" style="margin-top:4px;padding:6px 10px;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;border-radius:999px;font-weight:700;cursor:pointer">Delete</button></span></div>`).join(''):'<p style="color:#64748b">No expenses yet.</p>'}
   </div></div>`;
  document.getElementById('exp-add').onclick=()=>{
    const amt=Number(document.getElementById('exp-amt').value||0);
    if(!amt||amt<=0){alert('Enter amount');return;}
    const x=this.load();
    x.unshift({id:Date.now(),date:document.getElementById('exp-date').value||this.today(),cat:document.getElementById('exp-cat').value,amt,from:document.getElementById('exp-from').value,note:document.getElementById('exp-note').value.trim()});
    this.save(x); this.render(container,state);
    if(window.bindNav) window.bindNav();
  };
  container.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
    if(!confirm('Delete this expense? Money will return to Cash/E-float.'))return;
    this.save(this.load().filter(e=>String(e.id)!==b.getAttribute('data-del')));
    this.render(container,state); if(window.bindNav) window.bindNav();
  });
 }
};

 // CORE 02: Balance Engine - Cash + E-float + Total + Recalc for 11 transaction types
 const BalanceEngine = {
  safe(n){ try{ return Number(n||0); }catch{ return 0; } },
  calcTotal(cash, efloat){ try{ return this.safe(cash)+this.safe(efloat); }catch{ return 0; } },
  recalcCurrent(opening, transactions){
    try{
      let cash=this.safe(opening?.cash);
      // Multi-terminal: opening.efloatByProvider = {Moniepoint:.., OPay:..}
      const efloatMap={}, efloatOpening={}, efloatMovement={};
      const openMap = (opening && opening.efloatByProvider) || {};
      Object.keys(openMap).forEach(k=>{ const name=String(k).trim(); if(name){ efloatOpening[name]=this.safe(openMap[k]); efloatMap[name]=this.safe(openMap[k]); efloatMovement[name]=0; } });
      let efloat=this.safe(opening?.efloat);
      // Legacy single opening not yet split by terminal: keep it visible as
      // Unassigned so individual balances always sum to Closing E-float.
      const splitSum=Object.values(efloatMap).reduce((s,v)=>s+v,0);
      if(Math.abs(efloat-splitSum)>0.001){ efloatOpening['Unassigned']=(efloatOpening['Unassigned']||0)+(efloat-splitSum); efloatMap['Unassigned']=(efloatMap['Unassigned']||0)+(efloat-splitSum); efloatMovement['Unassigned']=efloatMovement['Unassigned']||0; }
      (transactions||[]).forEach(tx=>{
        const amt=this.safe(tx.amount);
        const type=(tx.type||'').toLowerCase();
        // Agent Auto (including overwritten Auto) goes to E-FLOAT.
        // Agent Manual goes to CASH ON HAND. Service is paid from E-FLOAT.
        // Legacy records without agentMode keep old cash behaviour.
        // Profit = Agent - Service - VAT - Stamp, Total = Opening Total + sum(Profit).
        const agent=this.safe(tx.agentCharge);
        const service=this.safe(tx.service);
        const vat=this.safe(tx.vat);
        const stamp=this.safe(tx.stamp);
        const feeNet = agent - vat - stamp;
        const cashFee = tx.agentMode==='auto' ? 0 : feeNet;
        const efloatFee = tx.agentMode==='auto' ? feeNet : 0;
        const efloatBefore = efloat;
        if(type.includes('withdrawal')){ cash += -amt + cashFee; efloat += amt + efloatFee - service; }
        else if(type.includes('deposit')){ cash += amt + cashFee; efloat += -amt + efloatFee - service; }
        else if(type.includes('transfer') && type.includes('agent')){ cash += -amt + cashFee; efloat += amt + efloatFee - service; }
        else if(type.includes('transfer')){ cash += amt + cashFee; efloat += -amt + efloatFee - service; }
        else if(['airtime','data','electricity','tv','bills','betting'].some(t=>type.includes(t))){ cash += amt + cashFee; efloat += -amt + efloatFee - service; }
        else if(type.includes('top up')){ cash += cashFee; efloat += amt + efloatFee - service; }
        else { cash += cashFee; efloat += efloatFee - service; }
        const prov=String(tx.provider||'Moniepoint').trim()||'Moniepoint';
        if(!(prov in efloatMap)){ efloatMap[prov]=0; efloatOpening[prov]=0; efloatMovement[prov]=0; }
        const delta=efloat-efloatBefore; efloatMap[prov]+=delta; efloatMovement[prov]+=delta;
      });
      return {currentCash:cash, currentEfloat:efloat, total:cash+efloat, eFloatMap:efloatMap, efloatByProvider:efloatMap, efloatOpeningByProvider:efloatOpening, efloatMovementByProvider:efloatMovement};
    }catch(e){ return {currentCash:0, currentEfloat:0, total:0, eFloatMap:{}}; }
  }
};
window.BalanceEngine = BalanceEngine;

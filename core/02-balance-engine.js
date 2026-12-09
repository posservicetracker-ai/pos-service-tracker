 // CORE 02: Balance Engine - Cash + E-float + Total + Recalc for 11 transaction types
 const BalanceEngine = {
  safe(n){ try{ return Number(n||0); }catch{ return 0; } },
  calcTotal(cash, efloat){ try{ return this.safe(cash)+this.safe(efloat); }catch{ return 0; } },
  recalcCurrent(opening, transactions){
    try{
      let cash=this.safe(opening?.cash), efloatMap={};
      const providers = ['moniepoint','opay','palmpay','access_closa','firstmonie','nomba','kuda','fcmb','sterling','uba','wema','zenith','gtbank','stanbic','others'];
      providers.forEach(p=> efloatMap[p]=this.safe(opening?.[p]||0));
      let efloat=this.safe(opening?.efloat);
      (transactions||[]).forEach(tx=>{
        const amt=this.safe(tx.amount);
        const type=(tx.type||'').toLowerCase();
        // ORIGINAL LOGIC RESTORED: Agent Charge is collected in CASH (as agents do), Service is paid from E-FLOAT.
        // Profit = Agent - Service - VAT - Stamp, Total = Opening Total + sum(Profit).
        const agent=this.safe(tx.agentCharge);
        const service=this.safe(tx.service);
        const vat=this.safe(tx.vat);
        const stamp=this.safe(tx.stamp);
        const cashFee = agent - vat - stamp; // what stays in drawer after VAT/Stamp
        if(type.includes('withdrawal')){ cash += -amt + cashFee; efloat += amt - service; }
        else if(type.includes('deposit')){ cash += amt + cashFee; efloat += -amt - service; }
        else if(type.includes('transfer') && type.includes('agent')){ cash += -amt + cashFee; efloat += amt - service; }
        else if(type.includes('transfer')){ cash += amt + cashFee; efloat += -amt - service; }
        else if(['airtime','data','electricity','tv','bills','betting'].some(t=>type.includes(t))){ cash += amt + cashFee; efloat += -amt - service; }
        else if(type.includes('top up')){ cash += cashFee; efloat += amt - service; }
        else { cash += cashFee; efloat += -service; }
      });
      return {currentCash:cash, currentEfloat:efloat, total:cash+efloat, eFloatMap:efloatMap};
    }catch(e){ return {currentCash:0, currentEfloat:0, total:0, eFloatMap:{}}; }
  }
};
window.BalanceEngine = BalanceEngine;

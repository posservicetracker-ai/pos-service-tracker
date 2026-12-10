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
        if(type.includes('withdrawal')){ cash-=amt; efloat+=amt; }
        else if(type.includes('deposit')){ cash+=amt; efloat-=amt; }
        else if(type.includes('transfer') && type.includes('agent')){ efloat+=amt; cash-=amt; }
        else if(type.includes('transfer')){ cash+=amt; efloat-=amt; }
        else if(['airtime','data','electricity','tv','bills','betting'].some(t=>type.includes(t))){ cash+=amt; efloat-=amt; }
        else if(type.includes('top up')){ efloat+=amt; }
      });
      return {currentCash:cash, currentEfloat:efloat, total:cash+efloat, eFloatMap:efloatMap};
    }catch(e){ return {currentCash:0, currentEfloat:0, total:0, eFloatMap:{}}; }
  }
};
window.BalanceEngine = BalanceEngine;

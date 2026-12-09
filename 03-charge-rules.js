 // CORE 03: Charge Rules - 14 Providers + Others = 15 + CBN + VAT + Stamp + All transaction types rules
 const ChargeRules = {
  PROVIDERS: ['Moniepoint','OPay','PalmPay','Access Closa','FirstMonie','Nomba','Kuda','FCMB','Sterling','UBA','Wema','Zenith','GTBank','Stanbic','Others'],
  PROVIDERS_KEYS: ['moniepoint','opay','palmpay','access_closa','firstmonie','nomba','kuda','fcmb','sterling','uba','wema','zenith','gtbank','stanbic','others'],
  PRINCIPAL: 'Moniepoint',
  CBN_EFFECTIVE: '2026-04-01',
  RULES: {
    'Moniepoint': {type:'percent', value:0.5},
    'OPay': {type:'percent', value:0.5},
    'PalmPay': {type:'percent', value:0.5},
    'Access Closa': {type:'percent', value:0.6},
    'FirstMonie': {type:'percent', value:0.5},
    'Nomba': {type:'percent', value:0.5},
    'Kuda': {type:'percent', value:0.4},
    'FCMB': {type:'percent', value:0.6},
    'Sterling': {type:'percent', value:0.5},
    'UBA': {type:'percent', value:0.7},
    'Wema': {type:'percent', value:0.5},
    'Zenith': {type:'percent', value:0.6},
    'GTBank': {type:'percent', value:0.6},
    'Stanbic': {type:'percent', value:0.5},
    'Others': {type:'percent', value:0.5}
  },
  TRANSACTION_TYPES: ['Withdrawal','Deposit','Transfer','Transfer - Agent (W-T)','Airtime','Data','Electricity','TV','Bills','Betting','Top Up'],
  NO_VAT_TYPES: ['Airtime','Data','Deposit','Bills','Electricity','TV','Bills Payment','Withdrawal'],
  getAgentCharge(amount, type='Withdrawal'){
    try{
      amount=Number(amount||0);
      if(!amount) return 0;
      if(type==='Withdrawal') return Math.max(100, Math.ceil(amount/5000)*100);
      if(type==='Transfer' || type==='Transfer - Agent (W-T)') return 100;
      if(type==='Deposit') return 50;
      return 0;
    }catch{return 0;}
  },
  getServiceCharge(amount, provider='Moniepoint'){
    try{
      amount=Number(amount||0);
      if(amount>=20000) return 100;
      const rule=this.RULES[provider]||{type:'percent',value:0.5};
      if(rule.type==='flat') return rule.value;
      return amount*rule.value/100;
    }catch{return 0;}
  },
  calcVAT(profit, type='Withdrawal'){
    try{
      if(this.NO_VAT_TYPES.includes(type)) return 0;
      return Number(profit||0)*0.075;
    }catch{return 0;}
  },
  calcStamp(amount, type='Withdrawal'){
    try{
      const isTransfer = type==='Transfer' || type.includes('Agent') || type.includes('W-T');
      if(!isTransfer) return 0;
      return Number(amount||0)>=10000?50:0;
    }catch{return 0;}
  },
  calcProfit(agent,service,vat,stamp, type='Withdrawal'){
    try{ return Number(agent||0)-Number(service||0)-Number(vat||0)-Number(stamp||0); }catch{return 0;}
  },
  getBillConfig(type){ return {type:'%', pct:'2', flat:'0'}; }
};
window.ChargeRules = ChargeRules;

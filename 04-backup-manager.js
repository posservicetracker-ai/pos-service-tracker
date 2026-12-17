
 // CORE 04: Backup Manager - IndexedDB backup
 const BackupManager = {
  KEYS: ['pos_transactions','pos_v11_session_tx','pos_last_good_transactions','pos_loss_tx_emergency','pos_opening_balances','pos_pending_restore','pos_shop_info','pos_providers_config','pos_daily_balances'],
  DB_NAME: 'pos_tracker_offline_db',
  STORE: 'transactions',
  initDB: () => new Promise(res=>{
    try{
      if(!window.indexedDB){ res(null); return; }
      const req=indexedDB.open('pos_tracker_offline_db',2);
      req.onupgradeneeded=e=>{
        const db=e.target.result;
        if(!db.objectStoreNames.contains('transactions')) db.createObjectStore('transactions',{keyPath:'id'});
        if(!db.objectStoreNames.contains('providers')) db.createObjectStore('providers',{keyPath:'id'});
        if(!db.objectStoreNames.contains('daily')) db.createObjectStore('daily',{keyPath:'id'});
      };
      req.onsuccess=e=>res(e.target.result); req.onerror=()=>res(null);
    }catch{ res(null); }
  }),
  save: async (payload)=>{
    try{
      // Audit archive must survive EVERY save, even call sites that omit it.
      if(!payload.archivedTransactions && window._appState && Array.isArray(window._appState.archivedTransactions)) payload = {...payload, archivedTransactions: window._appState.archivedTransactions};
      if(payload.archivedTransactions) try{ localStorage.setItem('pos_archived_transactions', JSON.stringify(payload.archivedTransactions)); }catch(e){}
      const json=JSON.stringify(payload);
      localStorage.setItem('pos_transactions', json);
      localStorage.setItem('pos_v11_session_tx', json);
      localStorage.setItem('pos_last_good_transactions', json);
      localStorage.setItem('pos_loss_tx_emergency', json.slice(0,500000));
      if(payload.opening) localStorage.setItem('pos_opening_balances', JSON.stringify(payload.opening));
      if(payload.shop) localStorage.setItem('pos_shop_info', JSON.stringify(payload.shop));
      localStorage.setItem('pos_last_save_ts', Date.now().toString());
    }catch(e){ console.warn('Backup LS quota isolated', e); }
    try{
      const db=await BackupManager.initDB();
      if(db){
        const tx=db.transaction(['transactions'],'readwrite');
        tx.objectStore('transactions').put({id:'current', data:payload, ts:Date.now()});
      }
    }catch(e){ console.warn('Backup IDB isolated', e); }
  },
  restore: async ()=>{
    try{
      const db=await BackupManager.initDB();
      if(db){
        const data=await new Promise(r=>{
          const tx=db.transaction('transactions','readonly');
          const req=tx.objectStore('transactions').get('current');
          req.onsuccess=()=>r(req.result?.data||null); req.onerror=()=>r(null);
          // dayReset: a cleared day (opening 0, no transactions) is VALID - accept it,
          // do not fall through to older backups and resurrect a cleared opening.
        });
        if(data){ if(!data.archivedTransactions){ try{ const a=localStorage.getItem('pos_archived_transactions'); if(a) data.archivedTransactions=JSON.parse(a)||[]; }catch(e){} } return data; }
      }
    }catch(e){}
    for(let k of BackupManager.KEYS){
      try{
        const v=localStorage.getItem(k);
        if(v){
          const parsed=JSON.parse(v);
          if(parsed && (parsed.dayReset || parsed.transactions || Array.isArray(parsed) || parsed.opening)) {
            if(Array.isArray(parsed)) return {transactions:parsed};
            return parsed;
          }
        }
      }catch(e){}
    }
    return null;
  }
};
window.BackupManager = BackupManager;

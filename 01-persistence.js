
// CORE 01: Persistence - 29 keys + triple backup + full persistence beyond session - PAID APP CORE
// Keys: pos_welcome_completed, pos_final_welcome_done, showWelcome, isFirstVisit, pos_paid_features_seen, pos_opening_balances, pos_transactions, pos_v11_session_tx, pos_last_good_transactions, pos_loss_tx_emergency, pos_pending_restore, pos_shop_info, pos_trial_start, pst_trial_start, pos_trial_active, pos_referred_by, pos_my_ref_code, pst_device_id, pos_device_id, pos_paystack_queue, pos_code_account_map, pos_code_email_map, pos_paid, pos_providers_config, pos_last_save_ts, pos_installed, pos_daily_balances, pos_pro_bills_*
const Persistence = {
  KEYS: ["isFirstVisit", "last_paystack_ref", "pos_code_account_map", "pos_deleted_at", "pos_final_welcome_done", "pos_loss_count", "pos_my_ref_code", "pos_opening_balances", "pos_paid", "pos_paid_features_seen", "pos_paid_features_seen_final", "pos_paid_features_seen_v2", "pos_paid_ref", "pos_paystack_queue", "pos_pending_restore", "pos_play_clean_done_at", "pos_referred_by", "pos_transactions", "pos_trial_active", "pos_trial_expired", "pos_trial_start", "pos_trial_start_time", "pos_welcome_completed", "pro_unlocked", "pro_unlocked_direct", "pst_activation_code", "pst_device_id", "pst_trial_start", "showWelcome"],
  save(key, value) {
    try {
      const v = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(key, v);
      if(key.includes('transaction') || key.includes('tx') || key.includes('Transaction')) {
        localStorage.setItem('pos_v11_session_tx', v);
        localStorage.setItem('pos_last_good_transactions', v);
        localStorage.setItem('pos_loss_tx_emergency', v.slice(0,500000));
      }
      localStorage.setItem('pos_last_save_ts', Date.now().toString());
    } catch(e){ console.warn('Persistence save isolated', key, e.message); }
  },
  get(key, def=null) {
    try {
      const v = localStorage.getItem(key);
      if(v===null) return def;
      try{ return JSON.parse(v); }catch{ return v; }
    } catch{ return def; }
  },
  init() {
    try {
      if(!localStorage.getItem('pos_trial_start')) {
        localStorage.setItem('pos_trial_start', Date.now().toString());
        localStorage.setItem('pst_trial_start', Date.now().toString());
        localStorage.setItem('pos_trial_active','true');
      }
      try {
        const p=new URLSearchParams(location.search);
        const r=p.get('ref'); if(r) localStorage.setItem('pos_referred_by', r.toUpperCase());
        if(!localStorage.getItem('pos_my_ref_code')) localStorage.setItem('pos_my_ref_code','POS'+Math.random().toString(36).substr(2,5).toUpperCase());
        if(!localStorage.getItem('pst_device_id')) localStorage.setItem('pst_device_id','DEV-'+Math.random().toString(36).substr(2,9).toUpperCase());
        if(!localStorage.getItem('pos_device_id')) localStorage.setItem('pos_device_id', localStorage.getItem('pst_device_id'));
        if(!localStorage.getItem('pos_code_account_map')) localStorage.setItem('pos_code_account_map', JSON.stringify({}));
        if(!localStorage.getItem('pos_code_email_map')) localStorage.setItem('pos_code_email_map', JSON.stringify({}));
        if(!localStorage.getItem('pos_paystack_queue')) localStorage.setItem('pos_paystack_queue', JSON.stringify([]));
      } catch(e){}
      console.log('[Core 01] Persistence 29 keys full persistence beyond session - Paid app');
    } catch(e){ console.warn('Persistence init isolated', e); }
  }
};
window.Persistence = Persistence;
Persistence.init();

# POS Service Tracker

> **Offline-first tracker for POS agents in Nigeria that survives sudden shutdown.**
> Track Airtime, Data, Transfer, Withdrawal, Deposit, Bills & Electricity in one place — even offline.
> No more paper book. No more lost profit.

🌐 **Live:** https://posservicetracker-ai.github.io/pos-service-tracker/
📱 **Install:** Open site → Add to Home Screen → Opens as standalone app with gold logo

---

## 🚀 What’s New (Premium Landing)

- **Gold POS Logo** in sticky header (original app logo)
- **Real App Screenshots** — Dashboard, Daily Entry, Reports, Logo (no filename text)
- **3 Days Trial + 2 Days Grace** — Starts only when user taps Start Trial, amber countdown
- **Mobile Perfect** — 390px viewport = 390px scroll, 0px overflow, 100/100 visual, 44px touch targets
- **Admin Password Hidden** — No visible default, placeholder only
- **Professional Copy** — No unprofessional notes, no duplications

---

## ✨ Features

- **Offline-First** — Works without data. Auto-save on every transaction.
- **Survives Shutdown** — Phone off, app killed, electricity cut, battery dead — data restored on launch.
- **CBN Single Provider Compliant** — Effective April 1, 2026. CBN Single Provider selector: **Moniepoint, OPay, PalmPay, FirstMonie, Nomba, UBA, Access Closa, Kuda + Others** (14 + Others).
- **Auto VAT & Stamp Duty** — VAT = Fee × 7.5% only for Transfer. No VAT for Airtime, Data, Deposit, Bills, Withdrawal.
- **Daily Profit Report** — Profit, charges, VAT, stamp duty, cash + e-float balance at a glance.
- **Install in 10 Secs** — PWA, no Play Store needed. Standalone display, auto-fit desktop / tablet / phone.
- **Electricity Safe** — No data loss when electricity cuts light or phone dies.

---

## 💳 Pricing

| Plan | Price | Notes |
|------|-------|-------|
| **Lifetime** | **₦2,500 one-time** | Flat, no subscription |
| **Referral Earn** | **₦400 per sale** | Via Moniepoint within 24h after verification |
| **Free Trial** | 3 days full + 2 days grace | Starts only on Start Trial tap |

**Pay with Paystack** — Secure. `https://js.paystack.co/v1/inline.js`. Buyer pays ₦2,500 → queue `pos_paystack_queue` → status `pending_moniepoint_payout`.

Refund Policy: **No refund after successful activation and installation. Refund after verification of non-activation within 5 days.**

---

## 🤝 Become a Marketer - Earn ₦400 / Sale

Anyone can become a marketer — POS agent or not.

- Self-register in 1 minute — auto-generates code `POS+5 chars`
- WhatsApp share auto-injects code `?ref=CODE`
- Storage: `pos_marketers`, `pos_code_account_map` synced with Main App
- **Marketer Dashboard** — Sales × ₦400, Leaderboard, live tracking
- **Admin Dashboard** — Payout tracker, Mark Paid, Export CSV, password hidden
- Paid directly to your **Moniepoint** account within 24h

**How marketers run (internal):** Field system Mon-Fri — Ring Road, Ugbowo clusters, QR demo. **Not public on landing.**

---

## 📲 How to Use

1. **Try:** Open live site → Tap Start Trial → 3 days full + 2 days grace countdown
2. **Install:** Tap Download App / Add to Home Screen → Opens as standalone PWA with gold logo
3. **Track:** Add transactions daily — Airtime, Data, Transfer, Withdrawal, Deposit, Bills & Electricity
4. **Check Profit:** View daily profit, charges, VAT, e-float, cash balance
5. **Pay:** After grace → Paywall → Pay ₦2,500 via Paystack → Lifetime access

---

## 📂 Files in this Repo

| File | What it is |
|------|------------|
| `index.html` | Premium landing — Header with logo, Hero, Screenshots, Pricing, Become Marketer, Dashboards, Privacy/Terms |
| `app.html` | Main App — Paystack sale + PWA install + 3+2 grace logic |
| `manifest.json` | PWA manifest — Makes app installable, standalone, gold logo icons |
| `service-worker.js` | Offline cache — `pos-tracker-v1` |
| `app-logo.jpg` | Gold terminal original app logo |
| `marketer-register.html` | Public — Marketer self-registration (auto code) |
| `marketing-codes.html` | Private / Admin Only — Password protected |

---

## 🔧 Tech Setup

- **Paystack Live:** Replace `YOUR_PUBLIC_KEY` with `pk_live_...` in `index.html` and `app.html`
- **GA4:** Replace `G-XXXXXXXXXX` with real ID or remove
- **PWA Installable:** Requires HTTPS (GitHub Pages provides), manifest + service worker + 192/512 icons
- **Storage Keys:** `pos_trial_start` / `pst_trial_start` synced, `pos_marketers`, `pos_code_account_map`, `pos_paystack_queue`

---

## 📞 Official

- 📧 Email: posservicetracker@gmail.com
- 💬 WhatsApp: 09078753836 — https://wa.me/2349078753836
- 📘 Facebook: https://www.facebook.com/share/19oKRkWZEB/ (share code 19oKRkWZEB)
- 📸 Instagram: https://instagram.com/posservicetracker.official
- ▶️ YouTube: https://www.youtube.com/@posservicetracker.official

Built in Nigeria, for Nigerian POS agents. **Offline-first. No internet needed. No data loss when electricity cuts light.**

© POS Service Tracker

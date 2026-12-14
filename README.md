# POS Service Tracker

**Digital Cashbook for POS Agents**

POS Service Tracker is an offline-first cashbook for POS agents in Nigeria. It records
withdrawals, deposits, transfers, airtime, data, electricity, TV, bills, betting and
top-ups, and keeps Cash on Hand, E-float, Profit, VAT and Stamp Duty correct even if the
phone shuts down suddenly.

Live site: https://posservicetracker-ai.github.io/pos-service-tracker/

---

## What the app does

- **Daily Opening** — enter Opening Cash and Opening E-float each morning. Saving it
  updates Current balances at once, without a reload.
- **Transactions** — phone-first entry with Auto and Manual charge modes for Agent
  Charge and Service Charge. Manual entries stick; Auto refills from the charge rules.
- **Dashboard** — Current Cash, Current E-float, Total Current and Today's Profit at
  the top, plus a short menu: Home / Trans / Sum / Rep / Set / Guide.
- **Reports** — daily, weekly and monthly summaries.
- **Start New Day** — clears today only and resets Opening and Closing to ₦0.
  Yesterday's records are kept.
- **Data safety** — auto-save, recovery and refresh that keep saved transactions.
  Only **Delete All Data** removes everything.
- **Installable** — install as an app (PWA) from the landing page, or continue in
  the browser.

## Providers and transaction types

- **15 providers**, including Moniepoint, OPay, PalmPay, Access Closa, FirstMonie,
  Nomba, Kuda, FCMB, Sterling, UBA, Wema, Zenith, GTBank, Stanbic and Others, plus
  a custom provider option.
- **11 transaction types**: Withdrawal, Deposit, Transfer, Airtime, Data,
  Electricity, TV, Bills, Betting, Top Up, Transfer to Agent.

## How charges work

- **Agent Charge** — what the agent earns on a transaction.
- **Service Charge** — what the provider charges. It comes out of E-float.
- **Profit = Agent Charge − Service Charge − VAT − Stamp Duty.**
- **VAT** applies only where the rules say so. Withdrawal, Deposit, Airtime, Data
  and Bills Payment carry no VAT and no Stamp Duty.
- **Moniepoint withdrawal rule** — 0.5% for ₦1,000 to below ₦20,000, and ₦100 flat
  from ₦20,000 (CBN flat charge).
- **Example** — Withdrawal ₦10,000, Moniepoint, Auto: Agent ₦200, Service ₦50,
  Profit ₦150.

## Cash-flow rule

Where the Agent Charge goes depends on its own mode:

| Agent Charge mode | Goes to |
| --- | --- |
| Auto | E-float |
| Manual | Cash on Hand |

The Service Charge always comes out of E-float. VAT and Stamp Duty come out of
Cash on Hand. The Total never changes because of the mode — only the split
between Cash and E-float changes.

**Example** — Opening Cash ₦500,000, E-float ₦300,000, Withdrawal ₦10,000,
Agent ₦200, Service ₦50, Profit ₦150:

| Mode | Cash | E-float | Total |
| --- | --- | --- | --- |
| Auto — Agent to E-float | ₦490,000 | ₦310,150 | ₦800,150 |
| Manual — Agent to Cash | ₦490,200 | ₦309,950 | ₦800,150 |

## Trial and pricing

- **3-day free trial**, plus 2 days grace. The trial starts only when the user taps
  **Start Trial**.
- **Lifetime access: ₦2,500** (one-time payment).
- Payment is handled through Paystack on the landing page.

## Marketer program

- Marketers are not POS agents. Registration stays on the landing page and the
  admin dashboard — not inside the agent app.
- Marketer codes follow the format **POS + 5 characters**.
- Marketers earn **₦400 per sale**.
- A visitor who arrives with a marketer link (`?ref=CODE`) is forwarded to the app
  with the same code, so the sale is recorded against that marketer.

## Files in this update

```
index.html                  Landing page (Privacy Policy and Terms of Use included)
app.html                    Main app
service-worker.js           Offline support and cache
core/
  01-persistence.js         Saving and loading data
  02-balance-engine.js      Cash, E-float, Total and the cash-flow rule
  03-charge-rules.js        Agent and Service charge rules
  04-backup-manager.js      Backup and restore
  06-offline-manager.js     Offline handling and shutdown safety
features/
  07-welcome-ui.js          Welcome screen
  08-dashboard.js           Dashboard and Daily Opening
  09-transactions.js        Transaction entry and summary
  10-reports.js            Reports
  11-settings.js            Settings
  12-guide.js              In-app guide
  13-trial-referral-paystack.js   Trial, referral and Paystack
  14-install-sw.js          Install prompt and service worker wiring
marketer-register.html      Marketer registration (linked from the landing page)
marketing-codes.html        Admin dashboard and code generator (kept private, unlinked)
```

The app is segmented on purpose: each file owns one job, so one fault does not
take down the whole app. Keep the folder and file names exactly as shown —
all lower-case, no spaces, no `(1)`.

## Uploading to GitHub Pages

1. Open the repository on GitHub.
2. For each file you are updating: **delete the old file first, then upload the
   new one.** Do not upload over a file, and do not upload a file named with
   `(1)` or a capital letter.
3. Wait 2–3 minutes for GitHub Pages to pick up the change.

## Testing after an upload

1. Open a **brand-new Incognito window**.
2. Hard refresh with **Ctrl + Shift + R**.
3. Check the landing page: header, logo, Get Started, Privacy Policy and
   Terms of Use.
4. Check the app: Welcome screen with Cash / E-float / Profit cards and
   **Continue to Dashboard**.
5. Check the Dashboard: **Save Today's Opening** updates the top balances at
   once, with no reload.
6. Check Transactions: ₦10,000 Withdrawal, Moniepoint, both charges Auto —
   the Transaction Summary shows Agent ₦200, Service ₦50, Profit ₦150.

## Privacy and Terms

- The app works offline. Transaction data stays on the device.
- The Privacy Policy and Terms of Use are on the landing page (`index.html`).

## Support

- **WhatsApp:** 0907 875 3836
- **Email:** posservicetracker@gmail.com
- **Facebook:** POS Service Tracker
- **Instagram:** @posservicetracker.official
- **YouTube:** @posservicetracker.official

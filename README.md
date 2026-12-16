<div align="center">

<img src="assets/emblem.svg" width="96" alt="Masrofi logo">

# Masrofi · مصروفي
**عينٌ على كل جنيه · Keep an eye on every pound**

Bilingual (Arabic / English) personal finance web app. No backend, no keys, installable as a PWA.

`HTML` `CSS` `JavaScript` `Bootstrap 5` `Leaflet` `Chart.js` `SweetAlert2`

</div>

![Dashboard](screenshots/dashboard.png)

## العربية
**مصروفي** تطبيق ويب لإدارة المصاريف الشخصية بالعربي والإنجليزي: سجّل دخلك ومصروفاتك، وحدد ميزانيات وأهداف، وتابع المحافظ والفواتير والمهام، واعرف أسعار العملات وأقرب ATM وبنك. كل البيانات محفوظة في متصفحك، ولا يحتاج خادماً ولا مفاتيح.

مشروع تدريب **NTI · Creativa**. وصف المشروع بالعربي في [`PROJECT_AR.md`](PROJECT_AR.md) وسيناريو العرض في [`DEMO_AR.md`](DEMO_AR.md) وشرح الكود في [`WALKTHROUGH.md`](WALKTHROUGH.md).

## Features
| Area | What you get |
|---|---|
| **Accounts** | Local sign-in (email + password hash), several accounts per browser, optional PIN lock, demo account |
| **Dashboard** | Net balance, monthly income/expense, savings rate, bills that need action, 6-month chart, a smart sentence comparing this month with last month |
| **Transactions** | Add / edit / delete, filters, CSV export and **CSV import**, **quick add** (repeat last or frequent expenses), automatic currency conversion |
| **Wallets** | Cash, bank, card + your own; balances, default wallet for new transactions, transfers between wallets |
| **Budgets** | Monthly limit per category, progress bar, **alert at 80%**, suggestion from history |
| **Goals** | Savings targets with projected completion date |
| **Recurring** | Bills and recurring income (salary is recorded automatically), mark-as-paid |
| **Reports** | Monthly report and **yearly report**, comparison with the previous period, print / PDF, CSV |
| **Currency** | Converter, live rates, 30-day trend chart |
| **Map** | Nearest ATM / bank / exchange, **live search with suggestions**, saved places, directions, accurate **My location** with fallbacks |
| **Tasks** | Side panel with priority, status, filters and sorting, auto tasks from bills |
| **Look & feel** | Light/dark, glass mode, 4 accent colors, session timer, RTL/LTR, responsive down to phones |
| **PWA** | Installable, works offline, bill reminders (notifications while the app is open) |
| **Accessibility** | Audited with axe-core (WCAG 2 A/AA), keyboard focus ring, labelled controls, reduced-motion support |

| Wallets | Budgets | Yearly report |
|---|---|---|
| ![Wallets](screenshots/wallets.png) | ![Budgets](screenshots/budgets.png) | ![Yearly report](screenshots/report-yearly.png) |

## Demo account
Press **Open the demo account (KOTB)** on the sign-in screen, or use:

| Email | Password |
|---|---|
| `kotb-masrofi@example.com` | `Masrofi2027!` |

It loads sample transactions, budgets, goals, bills, wallets and tasks. Your own account stays separate.

## Project structure
```
index.html              page shell, loads everything below
manifest.webmanifest    PWA metadata (name, icons, colors)
sw.js                   service worker: offline cache
css/                    style.css (theme, glass, layout) + Bootstrap 5 (LTR/RTL) + Font Awesome
js/
  core.js               texts (AR/EN), state, categories, currencies
  data.js               API calls, local cache, demo data
  shell.js              login, navigation, command palette (Ctrl K)
  pages-money.js        transactions, budgets, goals
  pages-more.js         recurring, reports, currency, map, settings
  ui.js                 top bar, profile menu, tasks panel
  extras.js             quick add, CSV import, budget alert, tour
  wallets.js            wallets, yearly report, bill reminders
  mapx.js               live place search, My location
  a11y.js               accessibility helpers
  main.js               starts the app
assets/                 logo and PWA icons
webfonts/               Font Awesome fonts
screenshots/            images used in this README
```
More detail: [`WALKTHROUGH.md`](WALKTHROUGH.md).

## APIs
All free and keyless: open.er-api.com, fawazahmed0 currency API, Frankfurter, Photon, Overpass, ipwho.is / geojs.io / ipapi.co, OpenStreetMap and Esri tiles. Endpoints, fields, caching and fallbacks are in [`API_DOCS.md`](API_DOCS.md).

## Data & privacy
Everything is stored in your browser (`localStorage`). Nothing is sent to a server of this project. The PIN lock and the sign-in are **local convenience features, not real security**: anyone with access to the browser profile can read the stored data. Use *Settings → Backup* to export your data.

## Known limitations
- Bill reminders work while the app is open; true background push needs a server.
- Free public map servers can be slow or busy; the app caches results and tries alternatives.
- Accurate location needs browser permission and `https` / `localhost`.
- Data is per browser; use the backup to move it.

## Credits
[Bootstrap](https://getbootstrap.com/) · [Font Awesome Free](https://fontawesome.com/) · [Leaflet](https://leafletjs.com/) · [Chart.js](https://www.chartjs.org/) · [SweetAlert2](https://sweetalert2.github.io/) · map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · tiles © Esri when opened as a local file · rates from open.er-api.com (attribution required) and fawazahmed0/currency-api.

---
Built as a training project by **KOTB** (NTI · Creativa).

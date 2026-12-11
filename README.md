# RoomieOS

**Everything your shared home needs, in one place.**

RoomieOS is a complete shared-household management platform - expenses,
settlements, recurring bills, chores, groceries, shared inventory,
maintenance tracking, a shared calendar, notifications, an activity feed,
analytics, and budgeting - built as a frontend-only React app. There is no
backend: it's architected so a real one can be dropped in later without
touching the UI.

## Screenshots

| Landing | Dashboard |
| --- | --- |
| ![Landing](docs/screenshots/01-landing.png) | ![Dashboard](docs/screenshots/02-dashboard.png) |

| Analytics | Settlements |
| --- | --- |
| ![Analytics](docs/screenshots/03-analytics.png) | ![Settlements](docs/screenshots/04-settlements.png) |

## Features

- **Simulated authentication** - signup, login, logout, "forgot password"
  (demo reset flow), session persistence, protected routes
- **Onboarding** - create a household or join one by invite code, add
  roommates, set preferences
- **Household roles** - Owner / Admin / Member, enforced in the UI
  (`utils/permissions.js`), not just decorative badges
- **Expenses** - equal / exact / percentage / share-based splitting, with a
  debt-simplifying settlement engine (see below)
- **Settlements** - live balances, minimal-transaction suggestions, manual
  payment recording, history
- **Recurring bills** - rent, internet, electricity; due-date tracking;
  marking a bill paid auto-creates a linked Expense and advances it to its
  next cycle
- **Chores** - one-off or weekly-rotating, with ad-hoc reassignment
  overrides that don't break the rotation
- **Groceries & shared inventory** - a shopping list plus long-running stock
  levels (available / low / out)
- **Maintenance tracking** - reported → assigned → in progress → resolved
- **Shared calendar** - bills, one-off chore due dates, and maintenance
  reports in one month view, plus this week's chore rotation
- **Analytics** - category breakdown, 3-month spending trend, per-member
  contribution, budget usage - charted with Recharts
- **Notifications** - stored, actionable notifications plus computed
  reminders (due-soon/overdue bills, overdue chores) that never go stale
- **Activity feed**, **member profiles**, **global search**, **light/dark
  theme**, **responsive layout** (sidebar on desktop, bottom nav on mobile),
  **data export**, **household reset/delete**, loading/empty/error states
  throughout

## Tech stack

React 19 + Vite, JavaScript, React Router, React Context, Recharts,
hand-rolled CSS design system (no UI framework), Vitest for unit tests.
No backend, no database, no third-party auth - `localStorage` only.

## Architecture

```
src/
├── components/
│   ├── common/       Button, Card, Modal, Toast, icons, route guards, ...
│   ├── layout/        Sidebar, Topbar, MobileBottomNav, SearchModal, ...
│   ├── auth/, dashboard/, expenses/, bills/, chores/, maintenance/
├── pages/             One file per route (Dashboard.jsx, Expenses.jsx, ...)
├── context/           AuthContext, HouseholdContext, ToastContext
├── hooks/             useExpenses, useBills, useChores, ... + useLocalStorage
├── services/          One module per domain - the ONLY code that touches
│                      storageService. Pure business logic + validation.
├── utils/             calculations.js, validators.js, formatters.js, ...
└── data/demoData.js   Seeds a full realistic demo household
```

**Why this shape:** UI components never touch `localStorage` directly.
They call a **hook** (`useExpenses()`), which calls a **service**
(`expenseService.createExpense()`), which calls **storageService**'s
generic CRUD helpers. Business rules (split validation, bill-to-expense
linking, chore rotation math, debt simplification) live in `services/` and
`utils/`, not in components. Swapping `storageService` for real API calls
later touches ~12 files, not 70.

## Core calculation logic

`utils/calculations.js` does all money math in **integer paise** to avoid
floating-point drift, and implements:

- **Split resolution** (`getExpenseSharesPaise`) - equal/percentage/shares
  use a largest-remainder distribution so shares always sum exactly to the
  total; exact splits are validated to sum to the total up front.
- **Balance computation** (`computeBalances`) - for every member:
  `balance = amountPaid − amountOwed`, adjusted for recorded settlements.
- **Debt simplification** (`simplifyDebts`) - a greedy
  largest-creditor/largest-debtor match that reduces N-way debts to a
  near-minimal set of "A pays B" transactions.

Example: A, B, C split a ₹3,000 dinner equally, A paid. Balances come out
`A: +2000, B: -1000, C: -1000`; simplification suggests `B → A ₹1,000` and
`C → A ₹1,000`. This is unit-tested in `utils/calculations.test.js`.

## Authentication approach

There is no backend, so `services/authService.js` stores plain-string
passwords in `localStorage` purely to simulate a real signup → login →
session → logout flow end to end. **This is explicitly not
production-secure authentication** - the Login/Signup pages say so, and
the code comments in `authService.js` say so. The rest of the app only
talks to `AuthContext`, never to `authService` or `localStorage` directly,
so replacing this with real JWT/OAuth/a backend call is a one-file change.

## LocalStorage approach

`services/storageService.js` is the only file that calls
`localStorage.getItem/setItem`. Every domain gets its own namespaced key
(`roomieos_expenses`, `roomieos_bills`, ...) rather than one giant blob, with
generic `getAll/insert/update/remove/query` helpers on top. Reads go through
a small simulated-latency wrapper so loading skeletons have a genuine (if
brief) purpose instead of being decorative.

## Demo data

Click **"Try demo household"** on the landing page or login screen to seed
a full household - 4 roommates, ~2 months of varied expenses (hitting every
split method and category), bills in every due-date state, chores mid
rotation, a mixed grocery list, inventory at every stock level, maintenance
issues across every status, and a populated activity/notification feed.
See `src/data/demoData.js`.

## Development

```bash
npm install
npm run dev      # start the dev server
npm run test     # run the calculation-engine test suite
npm run lint      # lint
npm run build     # production build
```

## Deployment

Deployed on Vercel from this repo. To redeploy: `vercel --prod` from this
directory.

## Future: connecting a real backend

```
React Frontend  →  API  →  Backend  →  Database
```

`localStorage` now, a real database later - without a UI rewrite:

1. Replace `storageService.js`'s functions with `fetch` calls to your API.
2. Replace `authService.js`'s functions with real auth calls (JWT/OAuth/
   Firebase/Supabase/custom).
3. Everything above that layer - hooks, context, pages, components - is
   unchanged, because none of it knows `localStorage` exists.

## What this project demonstrates

React component architecture and composition · React Router + protected
routes · Context API for cross-cutting state · a service-layer boundary
that decouples business logic from storage · CRUD across ten+ domains ·
an expense-splitting and debt-simplification algorithm · recurring-event
and rotation scheduling logic · form validation · data modeling · role-based
UI · responsive layout · error/empty/loading states · charting · and a
concrete plan for connecting a real backend without rewriting the frontend.

---

© 2026 Kantapalli Sobhana Aishwarya. All rights reserved. You're welcome to study this code and reuse small parts with credit; copying the whole project or submitting it as your own work is not permitted. See [LICENSE](LICENSE).

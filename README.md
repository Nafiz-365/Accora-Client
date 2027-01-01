# Accora — Frontend

**Live App:** https://accora-client-inky.vercel.app  
**Backend API:** https://accora-server.onrender.com ([Health Check](https://accora-server.onrender.com/api/health))

Accora is a modern, double-entry general ledger and accounting web application built with **Next.js 16 (App Router, Turbopack)**, **React 19**, **TypeScript**, and **Tailwind CSS 4**. It pairs with the separate Express/MongoDB backend ([`accora-server`](../accora-server/README.md)) through a secure same-origin Backend-for-Frontend (BFF) proxy.

---

## Features

- **Public Landing Page & Motion UI:** Editorial hero with scroll parallax, interactive double-entry preview card (Journal, Trial Balance, and Balance Sheet), sticky 3-step workflow section, responsive swipeable feature carousel, scroll-linked reading progress bar, and light/dark theme toggle.
- **Authentication:** Email/password sign-up and sign-in powered by **Better Auth** with MongoDB adapter and JWT plugin, plus password strength feedback and profile name updates.
- **Chart of Accounts:** Create, search, and filter accounts across Asset, Liability, Equity, Revenue, and Expense classifications with live calculated balances and normal-side indicators.
- **Journal & Adjusting Entries:** Separate regular and period-end adjusting workflows with account autocomplete (`cmdk`), real-time double-entry balance validation, edit/delete with confirmation dialog, and duplicate-submit protection.
- **Financial Reports:** Print-ready **General Ledger**, **Trial Balance** (sortable/filterable), **Income Statement**, and **Balance Sheet** with reconciliation checks and hide/show detail toggles.
- **Multi-Currency Reporting:** 144 unique reporting currencies with static USD-relative conversion rates and consistent 2-decimal `Intl.NumberFormat` formatting.
- **Responsive Shell:** Collapsible desktop sidebar, right-side mobile drawer, `Ctrl+B` sidebar shortcut, `⌘K` command palette, `sonner` toast notifications, and hydration-safe `localStorage` persistence for theme and currency.

---

## Technology Stack

| Layer                 | Technology                                                                         |
| --------------------- | ---------------------------------------------------------------------------------- |
| Framework             | Next.js `16.5.1` (App Router, Turbopack, `reactCompiler: true`)                    |
| UI & Language         | React `19.3.1`, TypeScript `^5` (`strict: true`)                                   |
| Styling               | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `tw-animate-css`                  |
| Component Primitives  | Base UI (`@base-ui/react`), shadcn (`base-nova`), `class-variance-authority`, `cn` |
| Motion & Interactions | `framer-motion` (`LazyMotion` + `<m.*>`), `embla-carousel-react`, `cmdk`, `sonner` |
| Icons                 | `lucide-react` `^1.98.0`                                                           |
| Auth & Database       | `better-auth`, `@better-auth/mongo-adapter`, `mongodb`                             |
| Linting               | ESLint `^9.39.5`, `eslint-config-next` `16.5.1`                                    |
| Fonts                 | DM Sans, IBM Plex Mono, Plus Jakarta Sans, Lora (`next/font/google`)               |

---

## Application Routes

| Route                       | Access    | Purpose                                                                               |
| --------------------------- | --------- | ------------------------------------------------------------------------------------- |
| `/`                         | Public    | Marketing landing page & interactive preview                                          |
| `/sign-in`                  | Public    | Email/password sign-in                                                                |
| `/sign-up`                  | Public    | Account registration                                                                  |
| `/dashboard`                | Protected | Financial overview, accounting equation check, net income trend chart, recent entries |
| `/accounting`               | Protected | Chart of accounts management & live balances                                          |
| `/journal`                  | Protected | Regular double-entry journal entries                                                  |
| `/journal/adjusting`        | Protected | Period-end adjusting entries                                                          |
| `/reports`                  | Protected | Redirects to `/reports/ledger`                                                        |
| `/reports/ledger`           | Protected | General Ledger with expandable account history                                        |
| `/reports/trial-balance`    | Protected | Trial Balance with search, filter, and multi-column sorting                           |
| `/reports/income-statement` | Protected | Revenue, Expenses, Net Income/Loss & margins                                          |
| `/reports/balance-sheet`    | Protected | Assets vs. Liabilities & Equity position                                              |

Legacy flat URLs (`/adjusting`, `/ledger`, `/trial`, `/income`, `/balance`) redirect to their current section-prefix routes in `next.config.ts`.

---

## Architecture & Data Flow

```text
Browser (React 19)
  │
  ├──► src/proxy.ts                  Redirects unauthenticated app-route requests to /sign-in
  ├──► /api/auth/[...all]            Better Auth endpoints (MongoDB + JWT + /api/auth/jwks)
  └──► /api/backend/[...path]        Same-origin BFF proxy
          1. Validates CSRF origin on mutating requests
          2. Verifies Better Auth session & mints signed JWT
          3. Forwards Bearer JWT to Express API (API_BASE_URL/api/*)
          4. Retries localhost -> 127.0.0.1 fallback on Windows IPv6 issues
```

### Key Directories

```text
src/
├── proxy.ts                  # Route protection proxy
├── app/
│   ├── (app)/                # Authenticated routes wrapped in AppLayout
│   ├── api/auth/[...all]/    # Better Auth route handler
│   ├── api/backend/[...path]/# BFF proxy to accora-server
│   ├── sign-in/, sign-up/    # Auth entry points
│   ├── globals.css           # Tailwind 4 tokens, dark theme, print styles
│   ├── layout.tsx            # Fonts, AppProviders, AppToaster
│   ├── not-found.tsx         # 404 page
│   └── page.tsx              # Public LandingPage
├── components/
│   ├── accounting/           # Chart of accounts view
│   ├── auth/                 # Split-screen AuthPage
│   ├── common/               # AppLayout, Sidebar, CompanyHeader, LandingPage, FeatureCarousel, Footer
│   ├── dashboard/            # Dashboard, StatCard, NetIncomeTrendChart (custom SVG)
│   ├── journal/              # Journal, JournalEntryForm, JournalList
│   ├── reports/              # GeneralLedger, TrialBalance, IncomeStatement, BalanceSheet
│   ├── settings/             # CurrencySelector, UserProfile, UserSettings
│   └── ui/                   # Base UI / shadcn primitives
├── context/                  # AuthContext, CurrencyContext, LedgerContext
├── hooks/                    # use-mobile, use-tab-nav, use-theme
└── lib/                      # accounting, api, auth, auth-client, currency-data,
                              # journal-entry-totals, routes, storage-sync, types, utils
```

---

## Requirements

- **Node.js** `20.19` or newer
- **npm**
- **MongoDB** (local instance or MongoDB Atlas)
- Running instance of the **`accora-server`** backend

---

## Local Setup

1. **Install dependencies:**

    ```powershell
    npm ci
    ```

2. **Configure environment variables:**

    ```powershell
    Copy-Item .env.example .env
    ```

    Fill in the required values in `.env`. Never commit `.env` or share secret values.

3. **Start the backend (`accora-server`)** first — see its [README](../accora-server/README.md):

    ```powershell
    cd ..\accora-server
    npm ci
    npm run dev
    ```

4. **Start the frontend:**
    ```powershell
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

| Variable                   | Required    | Default                 | Description                                                                 |
| -------------------------- | ----------- | ----------------------- | --------------------------------------------------------------------------- |
| `MONGODB_URI`              | Yes         | —                       | MongoDB connection string used by Better Auth (uses the `accora` database). |
| `BETTER_AUTH_SECRET`       | Yes         | —                       | Signing/encryption secret (minimum 32 characters). Server-only.             |
| `BETTER_AUTH_URL`          | Recommended | `http://localhost:3000` | Canonical frontend URL / JWT issuer.                                        |
| `NEXT_PUBLIC_APP_URL`      | Recommended | `http://localhost:3000` | Public origin for the Better Auth client and trusted origins.               |
| `API_BASE_URL`             | Recommended | `http://localhost:8000` | Server-side backend origin used by the BFF proxy.                           |
| `NEXT_PUBLIC_API_BASE_URL` | Optional    | `http://localhost:8000` | Reserved mirror of backend URL (browser calls go through `/api/backend`).   |
| `GOOGLE_CLIENT_ID`         | Optional    | —                       | Reserved for Google OAuth (not currently enabled in code).                  |
| `GOOGLE_CLIENT_SECRET`     | Optional    | —                       | Reserved for Google OAuth (not currently enabled in code).                  |

---

## Accounting Behavior

- Journal entries require **at least 2 valid lines**, each with a finite positive amount on **either** debit or credit (never both).
- Total debits must equal total credits within `< 0.01` (a difference of `0.01` or more is rejected both client-side and server-side).
- Regular and adjusting entries are fetched and stored separately, then combined in balance calculations, General Ledger, Trial Balance, and performance charts.
- Data is **user-scoped** (`ownerId` from the verified Better Auth JWT).
- Default chart of accounts (`143` accounts) is seeded automatically on first login without overwriting existing codes.
- All amounts are entered in **USD**; selecting another currency converts displayed figures using static rates in `src/lib/currency-data.ts`.

---

## Scripts & Verification

```powershell
npm run dev          # Start development server on :3000
npm run lint         # Run ESLint (includes React Compiler rules as errors)
npx tsc --noEmit     # Run TypeScript type checker
npm run build        # Production build (Turbopack + TypeScript check; no ESLint)
npm start            # Serve production build
```

Full local verification sequence:

```powershell
npm run lint && npx tsc --noEmit && npm run build
```

---

## Deployment Checklist (e.g., Vercel)

1. Configure all required environment variables (`MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `API_BASE_URL`) with production HTTPS origins.
2. Ensure the backend's `CLIENT_URL` matches the deployed frontend origin exactly (used for CORS and JWT JWKS/issuer verification).
3. Confirm `API_BASE_URL` is reachable from the frontend server and `GET <backend-url>/api/health` returns `{ "status": "ok" }`.
4. Confirm `.env`, `node_modules/`, and `.playwright-mcp/` are **not** committed to Git (if previously tracked, remove with `git rm -r --cached`).
5. Keep **Turbopack** enabled — this project uses `@tailwindcss/turbopack` rather than PostCSS.
6. Smoke test sign-up/sign-in, account creation, balanced entry save/edit/delete, and financial statement rendering in production.

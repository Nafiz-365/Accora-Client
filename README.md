<div align="center">

# Accora

**A modern, double-entry general ledger and accounting platform built for clarity, accuracy, and speed.**

<p>
  <img src="https://img.shields.io/badge/Next.js-16.5-0F172A?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16.5" />
  <img src="https://img.shields.io/badge/React-19.3-0F172A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19.3" />
  <img src="https://img.shields.io/badge/TypeScript-5-0F172A?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS 4.3" />
  <img src="https://img.shields.io/badge/Better_Auth-JWT_%2B_JWKS-14B8A6?style=flat-square" alt="Better Auth JWT + JWKS" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-14B8A6?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
</p>

<p>
  <a href="https://accora-client-inky.vercel.app"><strong>Live Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="https://accora-server.onrender.com/api/health"><strong>API Health</strong></a>
  &nbsp;·&nbsp;
  <a href="../accora-server/README.md"><strong>Backend Docs (accora-server)</strong></a>
  &nbsp;·&nbsp;
  <a href="#quick-start"><strong>Quick Start</strong></a>
</p>

<br />

<img src="docs/screenshots/hero-landing.png" alt="Accora landing page with interactive double-entry preview" width="100%" />

</div>

---

## Why Accora

Accora pairs a calm, print-ready financial workspace with strict double-entry accounting rules and a hardened Backend-for-Frontend (BFF) architecture. Every transaction is validated client-side **and** server-side before hitting MongoDB, and browser clients never handle raw API tokens.

| Capability | What It Delivers |
| --- | --- |
| **Strict Double-Entry Engine** | Requires ≥ 2 valid lines per entry, single-sided debit or credit amounts, and balanced totals within `< 0.01` on both frontend and backend. |
| **143 Pre-Seeded Accounts** | Automatically seeds a complete Chart of Accounts (Assets, Liabilities, Equity, Revenue, Expenses — including contra-accounts) on first login without overwriting custom codes. |
| **Real-Time Financial Statements** | Instant General Ledger, Trial Balance, Income Statement, and Balance Sheet derived from a single source of truth, complete with reconciliation checks and print CSS. |
| **144 Reporting Currencies** | Enter transactions in USD and convert displayed figures dynamically across 144 currencies with locale-aware `Intl.NumberFormat` formatting. |
| **Secure BFF + Tenant Isolation** | Better Auth sessions + server-side JWT minting forwarded to `accora-server`, where every query and line-level account lookup is scoped by `ownerId`. |
| **Modern Developer Experience** | Next.js 16 App Router (Turbopack, React Compiler), TypeScript `strict: true`, Base UI primitives, `⌘K` command palette, `Ctrl+B` sidebar, and dark/light themes. |

---

## Product Tour

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/landing-trial-balance-preview.png" alt="Interactive Trial Balance preview on the landing page" width="100%" />
      <br />
      <sub><strong>Interactive Preview</strong> — Explore live double-entry Journal, Trial Balance, and Balance Sheet previews before signing in.</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/sign-in.png" alt="Accora split-screen sign-in page" width="100%" />
      <br />
      <sub><strong>Authentication</strong> — Split-screen sign-in and registration powered by Better Auth with password strength feedback and theme toggle.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/chart-of-accounts.png" alt="Chart of Accounts directory with filters and live balances" width="100%" />
      <br />
      <sub><strong>Chart of Accounts</strong> — Create, search, and filter accounts across all five classifications with normal-side indicators and live balances.</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/general-ledger.png" alt="General Ledger summary strip and expandable account history" width="100%" />
      <br />
      <sub><strong>General Ledger</strong> — Summary strip with active account totals, search/type filters, expandable transaction history, and print mode.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/trial-balance.png" alt="Trial Balance showing reconciled debits and credits" width="100%" />
      <br />
      <sub><strong>Trial Balance</strong> — Multi-column sorting, type filtering, and instant reconciliation badge verifying total debits equal total credits.</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/balance-sheet.png" alt="Balance Sheet statement of financial position" width="100%" />
      <br />
      <sub><strong>Balance Sheet</strong> — Side-by-side Assets vs. Liabilities &amp; Equity view with live accounting equation check and hide/show detail toggle.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/workspace-settings.png" alt="Workspace Settings dialog in light mode with currency selector" width="70%" />
      <br />
      <sub><strong>Multi-Currency &amp; Light Mode</strong> — Switch reporting currency across 144 locales and toggle dark/light obsidian and slate palettes with hydration-safe persistence.</sub>
    </td>
  </tr>
</table>

---

## System Architecture

Accora separates the Next.js frontend from the standalone Express/MongoDB API ([`accora-server`](../accora-server/README.md)). All browser requests stay **same-origin**:

```mermaid
flowchart LR
    Browser["Browser (React 19)"] --> Proxy["src/proxy.ts (Route Guard)"]
    Proxy --> Auth["/api/auth/* (Better Auth + JWKS)"]
    Proxy --> BFF["/api/backend/* (CSRF + JWT Proxy)"]
    BFF -->|Bearer JWT| API["accora-server (Express 4)"]
    API --> DB[("MongoDB Atlas (accora)")]
    Auth --> DB
```

1. **`src/proxy.ts`** redirects unauthenticated requests on `/dashboard`, `/accounting`, `/journal`, and `/reports` to `/sign-in`.
2. **`/api/auth/[...all]`** handles Better Auth sign-up/sign-in, MongoDB session persistence, and exposes `/api/auth/jwks` for token verification.
3. **`/api/backend/[...path]`** checks CSRF origins on mutating requests, validates the session, mints a signed JWT, and proxies to `API_BASE_URL/api/*` (with an automatic `localhost` → `127.0.0.1` IPv6 fallback on Windows).
4. **`accora-server`** verifies the JWT via `jose` against the frontend's JWKS endpoint and enforces strict `ownerId` scoping on every MongoDB operation.

---

## Application Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Editorial landing page, interactive preview, workflow & feature carousel |
| `/sign-in` · `/sign-up` | Public | Email/password authentication with Better Auth |
| `/dashboard` | Protected | Financial overview, accounting equation check, net income trend chart & recent entries |
| `/accounting` | Protected | Chart of Accounts management, filtering, and live balances |
| `/journal` | Protected | Regular double-entry journal entries with autocomplete & validation |
| `/journal/adjusting` | Protected | Period-end adjusting entries workflow |
| `/reports` | Protected | Redirects to `/reports/ledger` |
| `/reports/ledger` | Protected | Print-ready General Ledger with expandable account history |
| `/reports/trial-balance` | Protected | Sortable, filterable Trial Balance with reconciliation status |
| `/reports/income-statement` | Protected | Revenue, Expenses, Net Income/Loss, and profit/expense ratios |
| `/reports/balance-sheet` | Protected | Assets vs. Liabilities & Equity position with variance check |

> Legacy flat URLs (`/adjusting`, `/ledger`, `/trial`, `/income`, `/balance`) redirect to their section-prefix routes in `next.config.ts`.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Language** | Next.js `16.5.1` (App Router, Turbopack, `reactCompiler: true`), React `19.3.1`, TypeScript `^5` (`strict: true`) |
| **Styling & Motion** | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `tw-animate-css`, `framer-motion` (`LazyMotion` + `<m.*>`), `embla-carousel-react` |
| **UI Primitives** | Base UI (`@base-ui/react`), shadcn (`base-nova`), `cmdk`, `sonner`, `lucide-react` `^1.98.0`, `class-variance-authority`, `cn` |
| **Typography** | DM Sans, IBM Plex Mono, Plus Jakarta Sans, Lora via `next/font/google` |
| **Auth & Data** | `better-auth`, `@better-auth/mongo-adapter`, `mongodb` |
| **Quality** | ESLint `^9.39.5`, `eslint-config-next` `16.5.1` (React Compiler rules enforced as errors) |

---

## Project Structure

```text
Accora-Client/
├── docs/
│   └── screenshots/          # Curated README images (excluded from Vercel public assets)
├── public/images/            # Landing page marketing assets (WebP)
└── src/
    ├── proxy.ts              # Authenticated route protection proxy
    ├── app/
    │   ├── (app)/            # Protected routes sharing AppLayout
    │   ├── api/auth/         # Better Auth + JWKS endpoint
    │   ├── api/backend/      # Same-origin BFF proxy to accora-server
    │   ├── sign-in/, sign-up/# Auth entry pages
    │   ├── globals.css       # Tailwind 4 tokens, dark mode & print CSS
    │   ├── layout.tsx        # Google Fonts, AppProviders & AppToaster
    │   └── page.tsx          # Public LandingPage
    ├── components/
    │   ├── accounting/       # Chart of Accounts view
    │   ├── auth/             # Split-screen AuthPage
    │   ├── common/           # AppLayout, Sidebar, CompanyHeader, LandingPage, Footer
    │   ├── dashboard/        # Dashboard, StatCard & custom SVG NetIncomeTrendChart
    │   ├── journal/          # Journal, JournalEntryForm & JournalList
    │   ├── reports/          # GeneralLedger, TrialBalance, IncomeStatement & BalanceSheet
    │   ├── settings/         # CurrencySelector, UserProfile & UserSettings
    │   └── ui/               # Base UI / shadcn primitives
    ├── context/              # AuthContext, CurrencyContext & LedgerContext
    ├── hooks/                # use-mobile, use-tab-nav & use-theme
    └── lib/                  # accounting, api, auth, auth-client, currency-data,
                              # journal-entry-totals, routes, storage-sync, types & utils
```

---

## Quick Start

### Prerequisites

- **Node.js** `20.19` or newer
- **npm**
- **MongoDB** (local instance or MongoDB Atlas)
- Running instance of the companion backend **[`accora-server`](../accora-server/README.md)**

### 1. Install Dependencies

```bash
npm ci
```

### 2. Configure Environment Variables

```powershell
# PowerShell
Copy-Item .env.example .env
```

```bash
# macOS / Linux / Git Bash
cp .env.example .env
```

Fill in the required variables in `.env` (never commit `.env` or share secret values).

### 3. Start the Backend (`accora-server`)

```bash
cd ../accora-server
npm ci
npm run dev
```

### 4. Start the Frontend

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGODB_URI` | Yes | — | MongoDB connection string used by Better Auth (`accora` database). |
| `BETTER_AUTH_SECRET` | Yes | — | Server-only signing/encryption secret (minimum 32 characters). |
| `BETTER_AUTH_URL` | Recommended | `http://localhost:3000` | Canonical frontend URL / JWT issuer claim. |
| `NEXT_PUBLIC_APP_URL` | Recommended | `http://localhost:3000` | Public origin for the Better Auth client and `trustedOrigins`. |
| `API_BASE_URL` | Recommended | `http://localhost:8000` | Server-only backend origin used by `/api/backend/[...path]`. |
| `NEXT_PUBLIC_API_BASE_URL` | Optional | `http://localhost:8000` | Reserved mirror of the backend URL (browser calls stay same-origin). |
| `GOOGLE_CLIENT_ID` | Optional | — | Reserved for Google OAuth (not currently enabled in code). |
| `GOOGLE_CLIENT_SECRET` | Optional | — | Reserved for Google OAuth (not currently enabled in code). |

---

## Accounting & Security Guarantees

- **Balanced entries enforced end-to-end:** At least 2 valid lines per entry; each line must hold a finite positive amount on *either* debit or credit (never both); `|totalDebits - totalCredits| < 0.01`.
- **Single source of truth:** Regular and adjusting entries are fetched separately and combined inside pure helpers (`calculateBalances`, `calculateTrialBalance`, `calculateIncomeStatement`) to keep every report synchronized.
- **No raw API tokens in the browser:** Sessions remain HTTP-only via Better Auth while the BFF proxy mints and attaches short-lived Bearer JWTs server-side.
- **Tenant isolation:** Every read, write, delete, and journal line account lookup in `accora-server` is filtered by `ownerId` from the verified JWT `sub` claim.
- **Safe deletion & race-free seeding:** Accounts referenced by journal entries cannot be deleted (`409 Conflict`). Default accounts seed idempotently without overwriting existing codes.
- **Hydration-safe client preferences:** Theme and reporting currency are persisted to `localStorage` and read via `useSyncExternalStore`.

---

## Scripts & Verification

```bash
npm run dev          # Start development server on :3000
npm run lint         # Run ESLint (React Compiler rules enforced as errors)
npx tsc --noEmit     # Run TypeScript type checker
npm run build        # Production build (Turbopack + TypeScript check; no ESLint)
npm start            # Serve production build
```

Run the full local verification sequence before deploying:

```bash
npm run lint && npx tsc --noEmit && npm run build
```

---

## Deployment Checklist (Vercel)

1. Set `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, and `API_BASE_URL` to production HTTPS values.
2. Ensure the backend's `CLIENT_URL` matches the deployed frontend origin exactly (no trailing slash) for CORS and JWT issuer/JWKS verification.
3. Verify `GET <backend-url>/api/health` returns `{ "status": "ok" }`.
4. Confirm `.env`, `node_modules/`, and local test artifacts are excluded from Git.
5. Keep **Turbopack** enabled (`@tailwindcss/turbopack` replaces PostCSS).
6. Smoke test sign-up/sign-in, account creation, balanced entry save/edit/delete, and financial statements in production.

---

<div align="center">

**[Live App](https://accora-client-inky.vercel.app)** &nbsp;·&nbsp; **[API Health](https://accora-server.onrender.com/api/health)** &nbsp;·&nbsp; **[Backend Repository (`accora-server`)](../accora-server/README.md)**

</div>

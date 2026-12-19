# Accora

Accora is a double-entry accounting application with a Next.js frontend and a
separate Express/MongoDB API. It supports account management, regular and
adjusting journal entries, account activity, trial balance, and financial
statements.

The repositories are maintained separately:

- **Frontend:** this repository
- **Backend:** `accora-server` (the sibling repository in the default local
  setup; see its [README](../accora-server/README.md))

## Features

- Email and password sign-up/sign-in.
- User-scoped chart of accounts and journal entries.
- Separate regular and adjusting entries.
- Double-entry validation before an entry is saved.
- Dashboard, General Ledger, Trial Balance, Income Statement, and Balance
  Sheet views.
- Currency selection and light/dark theme.
- Responsive application shell and public landing page.

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/sign-in`, `/sign-up` | Authentication |
| `/dashboard` | Accounting overview |
| `/accounting` | Chart of accounts |
| `/journal` | Regular journal entries |
| `/journal/adjusting` | Adjusting journal entries |
| `/reports/ledger` | General Ledger |
| `/reports/trial-balance` | Trial Balance |
| `/reports/income-statement` | Income Statement |
| `/reports/balance-sheet` | Balance Sheet |

`/reports` redirects to the General Ledger.

## Technology

- Next.js 16 App Router, React 19, and TypeScript
- Better Auth with MongoDB and its JWT plugin
- Tailwind CSS 4 and Base UI-based components
- Express and MongoDB accounting API in the separate backend repository

## Requirements

- Node.js 20.19 or newer
- npm
- MongoDB, either a local instance or a hosted deployment
- The Accora backend repository for accounting data

## Local development

The frontend and backend use the same MongoDB database name (`accora`), but
Better Auth and accounting records use separate collections. Keep each
repository's `.env` file private.

1. Install frontend dependencies:

   ```powershell
   npm ci
   ```

2. Create the frontend environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Configure the variables described in
   [Environment configuration](#environment-configuration). Set
   `BETTER_AUTH_SECRET` to a secure secret of at least 32 characters.

4. In a separate terminal, install and configure the backend using its
   [setup instructions](../accora-server/README.md). Start it first:

   ```powershell
   cd ..\accora-server
   npm ci
   npm run dev
   ```

5. From this repository, start Next.js:

   ```powershell
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

The backend defaults to port `8000`; the frontend BFF uses
`http://localhost:8000` unless `API_BASE_URL` is set.

## Environment configuration

Copy `.env.example` to `.env`. Never commit `.env` or expose its values in
logs, screenshots, support requests, or source code.

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection used by Better Auth. The backend uses the same cluster URI for accounting data. |
| `BETTER_AUTH_SECRET` | Yes | Better Auth signing/encryption secret; must be at least 32 characters. Keep it on the frontend server only. |
| `BETTER_AUTH_URL` | Recommended | Canonical Better Auth URL; defaults to `NEXT_PUBLIC_APP_URL` or `http://localhost:3000`. |
| `NEXT_PUBLIC_APP_URL` | Recommended | Public frontend origin used by the auth client and trusted-origin configuration. Defaults to `http://localhost:3000`. |
| `API_BASE_URL` | No | Backend origin used server-side by the BFF. Defaults to `http://localhost:8000`. |

For deployment, configure the public URL consistently in `BETTER_AUTH_URL`,
`NEXT_PUBLIC_APP_URL`, and the backend's `CLIENT_URL`. Configure
`API_BASE_URL` to the reachable backend origin. Use HTTPS in production and
store secrets in the hosting platform's secret manager.

## Architecture and data flow

1. The browser uses Better Auth endpoints hosted by Next.js.
2. Accounting requests go to the same-origin `/api/backend/*` route; browser
   code must not call the Express server directly.
3. The BFF checks the Better Auth session, requests a signed JWT, and forwards
   the request with a bearer token.
4. Express verifies the JWT against the Better Auth JWKS endpoint and scopes
   accounts and entries to the authenticated user.
5. MongoDB stores authentication data and accounting data in the `accora`
   database.

The App Router pages are under `src/app/`. Shared application state lives in
`src/context/`; typed API access lives in `src/lib/api.ts`; the backend proxy
is `src/app/api/backend/[...path]/route.ts`. Canonical routes are defined in
`src/lib/routes.ts`.

## Accounting behavior and data notes

- Journal entries must contain at least two lines. Each line has one positive
  debit or credit amount, and total debits must equal total credits to within
  less than one cent; a difference of one cent is rejected by the backend.
- Regular and adjusting entries are stored separately and remain distinct in
  reporting.
- Accounts and journal entries are scoped to a Better Auth user. The current
  model is user-scoped; it does not provide a separate organization or
  multi-company ledger boundary.
- Financial reports are derived from the accounts and journal-entry data
  available to the signed-in user. Verify opening balances and account
  classifications before relying on reports for operational or statutory
  accounting.
- The default chart of accounts is seeded on a per-user basis. Seeding adds
  missing default account codes; it does not overwrite existing accounts.

## Verification

Run these commands from the frontend repository root:

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

The repository currently has no automated frontend test suite or CI workflow.
The production build includes TypeScript checking, but does not run ESLint.
See the backend README for its syntax check.

## Production checklist

Before deploying, verify all of the following in the target environment:

- Frontend and backend environment variables are set to the production
  origins and correct MongoDB cluster.
- `BETTER_AUTH_SECRET` is strong, private, and at least 32 characters.
- The deployed frontend can reach the backend through `API_BASE_URL`.
- The backend can retrieve the frontend JWKS and MongoDB is reachable.
- The backend `CLIENT_URL` allows the canonical frontend origin.
- HTTPS, database access controls, backups, and monitoring are configured.
- Sign-up/sign-in, protected API requests, account creation, balanced journal
  entry save/edit/delete, and report calculations pass a production smoke
  test using a dedicated test user.
- Opening balances and representative accounting scenarios are reconciled
  against trusted source records.

Passing local lint, type-check, and build commands alone does not establish
production readiness.

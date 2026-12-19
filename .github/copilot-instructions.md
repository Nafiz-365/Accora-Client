# Accora Copilot Instructions

## Project summary

Accora is a Next.js 16.5 App Router frontend for a double-entry general ledger.
It manages accounts, regular and adjusting journal entries, balances, trial
balance, and financial statements.

The Express/MongoDB backend is in the separate folder
`C:\Users\hp\Desktop\accora-server` (entry point `index.js`). Frontend code
must call the Next.js BFF at `/api/backend`; do not call the Express server
directly from browser code. When changing backend behavior, make backend
changes in `accora-server` and verify with `npm run check`.

This file incorporates the repository's existing [AGENTS.md](../AGENTS.md) and
[README.md](../README.md) guidance.

## Commands

Run commands from the Accora repository root.

- `npm run dev` - start Next.js on port 3000.
- `npm run lint` - run the complete ESLint configuration. The script is bare
  `eslint`; it has no file-argument forwarding.
- `npx tsc --noEmit` - run the TypeScript checker.
- `npm run build` - run `next build` with Turbopack. The build runs TypeScript
  checking but does not run ESLint.
- `npm start` - serve a completed Next.js build.

There is currently no test framework, test script, test directory, or CI
configuration. There is therefore no single-test command. Use the local
full verification sequence: `npm run lint` followed by `npx tsc --noEmit`,
then `npm run build`.

Run the separate backend on port 8000:

```powershell
cd C:\Users\hp\Desktop\accora-server
npm run dev
```

The frontend BFF defaults to `http://localhost:8000`. Set `API_BASE_URL` in
the frontend `.env` to change it. MongoDB and JWT settings belong in
`accora-server/.env`; never commit or print `.env` values.

## Architecture

### Routing and application shell

- App Router routes live under `src/app/(app)/` and use section-prefix URLs:
  `/dashboard`, `/accounting`, `/journal`, `/journal/adjusting`, and
  `/reports/{ledger,trial-balance,income-statement,balance-sheet}`.
- `/` is the public Accora landing page; `/reports` redirects to
  `/reports/ledger`.
- Old flat URLs such as `/ledger`, `/trial`, `/income`, and `/balance` are
  redirected in `next.config.ts`.
- Route URLs and tab IDs are centralized in `src/lib/routes.ts`:
  `AUTH_HREFS`, `PUBLIC_HREFS`, `TAB_HREFS`, and `tabFromPathname`. Do not
  introduce hardcoded navigation paths in components.
- `src/app/(app)/layout.tsx` wraps every app route in
  `src/components/common/AppLayout.tsx`. `AppLayout` owns the Sidebar,
  CompanyHeader, Footer, active-route derivation, and tab navigation.
- Root providers live in `src/components/common/AppProviders.tsx`, mounted in
  `src/app/layout.tsx`: `AuthProvider`, `LedgerProvider`, and
  `CurrencyProvider`.
- Route files should remain thin: consume context hooks and pass props to
  domain components.

### State and data flow

- `src/context/LedgerContext.tsx` owns accounts, journal entries, adjusting
  entries, journal/account form state, entry CRUD, and derived balances,
  income-statement values, and trial-balance rows.
- `src/context/AuthContext.tsx` owns the in-memory session user. Authentication
  restore and `AuthPage` are available at `/sign-in` and `/sign-up`.
  Successful authentication returns users to `/`, where authenticated users
  can open the dashboard. `src/proxy.ts` redirects unauthenticated app-route
  requests to sign-in.
- `src/context/CurrencyContext.tsx` owns the selected currency and formatting.
- `src/hooks/use-theme.ts` owns the persisted light/dark theme.
- Persisted browser values use `createStorageStore` in
  `src/lib/storage-sync.ts` and `useSyncExternalStore` to remain hydration-safe.
  Do not replace this pattern with direct state hydration from an effect.
- Shared domain types and component prop contracts belong in `src/lib/types.ts`.

### API and backend boundary

- `src/lib/api.ts` is the typed API client and uses `/api/backend` through the
  same-origin BFF. The BFF validates the Better Auth session, obtains a signed
  JWT, and adds `Authorization: Bearer <jwt>` for protected backend calls.
- `src/app/api/backend/[...path]/route.ts` forwards requests to
  `API_BASE_URL` (default `http://localhost:8000`), forwards the Authorization
  header, blocks mutating cross-origin requests, and retries
  `localhost` through `127.0.0.1`.
- The BFF maps browser paths such as `/api/backend/accounts` to the accounting
  backend's `/api/accounts` contract. Better Auth is mounted separately at
  `/api/auth/*`; its MongoDB connection and secret belong in the frontend
  `.env`, while `CLIENT_URL` in the backend `.env` points to the frontend for
  JWKS verification.
- Keep business API access behind this BFF and typed API modules. Do not add
  browser calls to a direct Express origin or unrelated fetch helpers.
- API journal line IDs and numeric fields may arrive as strings. Follow existing
  coercion patterns: `parseInt(String(accountId), 10)` for IDs and
  `parseFloat(String(value)) || 0` for amounts.

### UI and styling

- Components use Base UI through `@base-ui/react` and repository shadcn
  primitives in `src/components/ui/`; do not replace them with Radix imports.
- The `cn` utility package supplies `cn`; it is normally imported from `"cn"`.
- Tailwind 4 is CSS-first. Theme tokens are in `src/app/globals.css` under
  `@theme inline`; there is no `tailwind.config.*`.
- The brand shell uses shadcn's sidebar primitive, `SidebarProvider`, and
  `SidebarInset`.
- Fonts are DM Sans, IBM Plex Mono, and Plus Jakarta Sans and are exposed as
  `--font-sans`, `--font-mono`, and `--font-display`.
- `reactCompiler: true` is enabled in `next.config.ts`, with React Compiler
  lint rules treated as errors.

## Repository conventions

- Use `sonner` toasts for success/error feedback. Do not use native `alert()`
  or `confirm()`. Use `src/components/ui/dialog.tsx` for destructive-action
  confirmation.
- Group feature UI under `src/components/common`, `auth`, `dashboard`,
  `journal`, `reports`, `accounting`, or `settings`. Put route-independent
  helpers in `src/lib/` using kebab-case filenames.
- Keep shared API/domain types and cross-component prop contracts in
  `src/lib/types.ts` unless a type is unambiguously local to one component.
- Never fabricate fallback financial or API data. Render server data or an
  explicit empty/error state.
- Preserve double-entry behavior: account entries must balance before save,
  and journal and adjusting entries must be kept in their separate collections.
- For navigation changes, update `TAB_HREFS` and `tabFromPathname`, plus
  `src/components/common/Sidebar.tsx` if the route should appear in the shell.
- Use the existing external-store pattern for localStorage-backed theme,
  currency, and similar hydration-sensitive values. Avoid mutating refs or
  module state in render and avoid direct `setState` calls in effects.
- `/sign-in` and `/sign-up` are standalone Better Auth entry points.
  `src/proxy.ts` redirects unauthenticated app-route requests to sign-in, while
  the BFF and backend continue to verify protected API requests. Sign-out
  redirects to `/sign-in` after clearing ledger and auth state. Successful
  sign-in and sign-up return to the public landing page, which links
  authenticated users to the dashboard.

## Working with Next.js

This project uses Next.js 16.5 and may contain APIs or conventions that differ
from older Next.js versions. Before changing Next.js APIs, routing, caching,
server/client boundaries, or build behavior, read the relevant guide under
`node_modules/next/dist/docs/` resolved from this repository.

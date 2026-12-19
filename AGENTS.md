<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Accora

Next.js 16.5 frontend for a double-entry general ledger / accounting app. The
Express/MongoDB API lives in the separate `C:\Users\hp\Desktop\accora-server`
folder — this frontend talks to it only through the BFF proxy. Ported from the
original Vite + React SPA and restructured to the Salonique-Client conventions.

## Documentation

- Use this file for repository-specific coding guidance. Frontend setup,
  environment variables, routes, architecture, and deployment checks are
  documented in `README.md`; the separate API repository maintains its own
  `README.md`.
- When changing the frontend/backend contract, authentication flow,
  environment variables, or supported commands, update the README and
  `.env.example` in the repository that owns the change.
- Never add real environment values, credentials, or personal data to
  documentation. A successful local build alone is not evidence of production
  readiness.

## Commands

- `npm run dev` — dev server on :3000
- `npm run lint` — ESLint (bare `eslint`; config is `eslint.config.mjs`; takes no file args)
- `npx tsc --noEmit` — typecheck (there is no `typecheck` script)
- `npm run build` — `next build` (Turbopack); runs the TypeScript checker but **does not run ESLint** (Next 16 dropped build-time linting)
- There is **no test suite and no CI** (`.github/` absent). Full verification is local, in order: `npm run lint` → `npx tsc --noEmit` → `npm run build`.
- The build loads `.env` at the root (gitignored; `.env.local` also honored). Never commit or print its values — env var names are in `.env.example`.

Gotchas:

- The backend and BFF use port 8000 by default; `next dev` uses port 3000.
  The BFF target is `API_BASE_URL` (default `http://localhost:8000`).
- **React Compiler lint rules are errors**, not warnings (`eslint-config-next` enables `eslint-plugin-react-hooks`' compiler rules: `immutability`, `set-state-in-effect`, `set-state-in-render`, `refs`, `purity`, `globals`, `use-memo`, `preserve-manual-memoization`, `rules-of-hooks` → error; only `exhaustive-deps` and a few are warns). Lint fails if you: call `setState` directly inside an effect, mutate a ref or module-level variable, or access a `useState` value before its declaration. Declare state before effects that use it. Hydrate persisted values (theme, currency) with `useSyncExternalStore` — see `src/lib/storage-sync.ts`.
- React Compiler is enabled (`reactCompiler: true` in `next.config.ts`) along with the Turbopack `@tailwindcss/turbopack` CSS loader.

## Architecture

- **Routing**: real App Router routes under the `(app)` route group with **section prefixes** — `/dashboard`, `/accounting`, `/journal`, `/journal/adjusting`, and `/reports/{ledger,trial-balance,income-statement,balance-sheet}` (`/reports` redirects to `/reports/ledger`). `/` is the public Accora landing page, with sign-in and sign-up links. URLs are centralized in `src/lib/routes.ts` (`AUTH_HREFS`, `PUBLIC_HREFS`, `TAB_HREFS`, `tabFromPathname`) — no hardcoded navigation paths in components. The group's `src/app/(app)/layout.tsx` wraps **every** app page in `AppLayout` (`src/components/common/` — sidebar + header/navbar + footer shell; active item derived from `usePathname()`, nav pushes URLs via `useTabNav()`), so pages are thin `useLedger()` wiring with no shell boilerplate. Global client providers (`AppProviders`: Auth, Ledger, Currency) are mounted in the root layout so pages call `useLedger()`/`useAuth()` directly. State that once lived in a root `App.tsx` now lives in `src/context/LedgerContext.tsx` (accounts, entries, balances, form state, save/delete actions) and `src/context/AuthContext.tsx` (session user).
- **BFF proxy**: `src/app/api/backend/[...path]/route.ts` validates the Better
  Auth session, obtains a JWT, and forwards it to the Accora Express API
  (`API_BASE_URL`, default `http://localhost:8000`). It checks mutating request
  origins and retries `localhost` through `127.0.0.1`.
- **Auth**: Better Auth runs in Next.js with the MongoDB adapter and JWT plugin.
  The Express backend verifies those signed tokens against the frontend's
  `/api/auth/jwks` endpoint.
- **State/UI**: `src/context/CurrencyContext.tsx` is the currency store (`useCurrency()` hook). Theme (`.dark` class on `<html>`) and currency are external stores via `useSyncExternalStore` (`src/lib/storage-sync.ts`) to stay hydration-safe. Components use Base UI (`@base-ui/react`) — `src/components/ui/*` — **not Radix**; `cn` is imported from the package `"cn"`. The shell sidebar is the shadcn `sidebar` primitive (`src/components/ui/sidebar.tsx`, with `sheet`/`tooltip`/`skeleton` deps): `SidebarProvider` + `SidebarInset` in `AppLayout`, nav content in `src/components/common/Sidebar.tsx`, `SidebarTrigger` in the navbar (mobile drawer + desktop collapse, Ctrl+B).
- **Tailwind 4 is CSS-first**: no `tailwind.config.*` — theme tokens live in `src/app/globals.css` (`@theme inline`), with Accora brand colors (teal `#14B8A6` primary, light `#F8FAFC` / dark `#0B0F17`) mapped onto shadcn CSS variables. shadcn (`components.json`, style `base-nova`) generates into `src/components/ui`.
- **Fonts**: DM Sans / IBM Plex Mono / Plus Jakarta Sans via `next/font/google` → `--font-dm-sans`, `--font-plex-mono`, `--font-jakarta` (mapped to `--font-sans/mono/display`).

## Conventions (do not regress)

- **No native `alert()`/`confirm()`** anywhere — use `sonner` toasts for feedback and `Dialog` from `src/components/ui/dialog.tsx` for confirmations.
- **Authentication**: `/sign-in` and `/sign-up` use `AuthPage` and Better Auth.
  Successful sign-in and sign-up return to the public landing page, which
  shows a dashboard link for authenticated users. `src/proxy.ts` redirects
  unauthenticated app-route requests to sign-in; accounting APIs also verify
  the session/JWT. Sign-out clears the session and ledger state.
- Domain-grouped components: `src/components/common/`, `auth/`, `dashboard/`, `journal/`, `reports/`, `accounting/`, `settings/`; shared types + prop contracts in `src/lib/types.ts`; shared helpers in `src/lib/` (kebab-case).
- Never fabricate API fallback data — show server data or an error state.
- Never commit `.env` / `.env.local`; never print secret values.
- API numbers arrive as strings on journal-entry lines (`debit`/`credit`/`accountId`) — coerce with `parseFloat(String(x))` / `parseInt(String(x), 10)`.

## Cross-repo

Backend changes belong in `C:\Users\hp\Desktop\accora-server`. Configure its
`.env` from `.env.example`; ledger MongoDB settings belong there, while the
Better Auth secret belongs in the frontend `.env`. Verify backend syntax with
`npm run check` from that folder. The old `accounting-app\backend` is
reference-only.

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

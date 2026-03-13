# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Commands

```bash
npm run dev          # Start dev server on port 5000 (serves both API + client via Vite middleware)
npm run build        # Build: Vite for client, esbuild for server → dist/
npm run start        # Run production build
npm run check        # TypeScript type check (run before committing)
npm run db:push      # Apply schema changes to Neon PostgreSQL — DESTRUCTIVE, run /db-review first
```

No test framework is installed yet. See `.claude/agents/qa-testing.md` for setup instructions (Vitest recommended).

---

## Architecture

### Request Flow
```
Browser → Vite (dev) / Express static (prod)
        → Express (port 5000) → routes.ts → storage.ts → Drizzle ORM → Neon PostgreSQL
```

The server is a single Express process that serves both the REST API and the React SPA. In development, Vite runs as middleware (hot reload). In production, `dist/` static files are served. There is no separate frontend server.

### Key Structural Rules

**Database access is always through `server/storage.ts`** — routes.ts never imports `db` directly. `storage.ts` exports an `IStorage` interface and a `DrizzleStorage` class implementing it. This separation is important.

**Shared schema** — `shared/schema.ts` is the single source of truth for both the DB tables (Drizzle) and runtime validation (Zod). Types are inferred from schemas, not hand-written. Import types like `Transaction`, `SavingsGoal`, `User` from here.

**TanStack Query fetch convention** — `queryKey` arrays are the URL: `["/api/transactions"]`. The global `queryFn` in `queryClient.ts` joins the key and fetches it. Mutations must call `queryClient.invalidateQueries` after success.

**Multi-tenancy** — every table storing user data has a `userId` column. Every query must filter by `req.user.id`. Missing this = IDOR vulnerability.

### Frontend Structure
```
client/src/
├── pages/       # One file per route (dashboard, income-expenses, savings, goals, calculator, invoices, subscription, admin, auth-page, landing-page…)
├── components/  # Shared components; ui/ contains shadcn primitives (do not modify)
├── hooks/       # Custom hooks (use-auth.ts is the auth context)
└── lib/
    ├── i18n.ts         # ALL translations — 3 objects: he{}, en{}, ru{} — add keys to all 3
    ├── queryClient.ts  # TanStack Query client + apiRequest() helper
    └── protected-route.tsx
```

### Backend Structure
```
server/
├── routes.ts       # All API endpoint handlers (single file)
├── auth.ts         # Passport local strategy, session config, hashPassword/comparePasswords
├── storage.ts      # IStorage interface + DrizzleStorage (all DB queries here)
├── objectStorage.ts # Google Cloud Storage for file attachments
└── index.ts        # Express setup, middleware, server listen
```

---

## Critical Conventions

### UI
- All modal/dialog backgrounds: `bg-white dark:bg-gray-900` — never transparent
- Mobile navigation: `<MobileTabs>` (bottom bar); Desktop: `<AppSidebar>` (left sidebar)
- Hebrew (`he`) is RTL — use `rtl:` Tailwind variants; test all layouts in RTL
- All user-visible strings via `const { t } = useTranslation()` — keys added to all 3 locales in `i18n.ts`
- Icons: Lucide React only

### Forms
React Hook Form + Zod resolver using schemas from `shared/schema.ts`. Validation errors shown inline, not as toasts.

### Auth
`useAuth()` hook (React Context) provides `{ user, isLoading, loginMutation, logoutMutation, registerMutation }`. Always check `isLoading` before rendering auth-dependent content. Server-side: `if (!req.user) return res.status(401).json(...)` is required on every protected route.

### Adding a new feature (full-stack checklist)
1. Add table/columns to `shared/schema.ts` + export insert schema + types
2. Add CRUD methods to `IStorage` interface in `storage.ts`, implement in `DrizzleStorage`
3. Add routes in `routes.ts` (auth check + userId scope on every route)
4. Run `/db-review` then `npm run db:push`
5. Add query/mutation in a custom hook or page component using TanStack Query
6. Add translation keys to all 3 locales in `i18n.ts`
7. Run `npm run check`

### Freemium limits
Usage counters (`transactionCount`, `savingsGoalCount`, etc.) live on the `users` table. Check them before create operations; return `{ message: "upgrade_required" }` with 403 if exceeded. Active Stripe subscription or unexpired trial bypasses all limits. Components: `<PremiumGate>`, `<UpgradeModal>`, `<UsageLimitWarning>`.

---

## Environment Variables Required
```
DATABASE_URL          # Neon PostgreSQL connection string
SESSION_SECRET        # Express session signing key (32+ chars)
STRIPE_SECRET_KEY     # Stripe secret (optional — disables payments if missing)
STRIPE_WEBHOOK_SECRET # For webhook signature verification
RESEND_API_KEY        # For transactional email
FROM_EMAIL            # Sender address (e.g. noreply@smartbudgetglobal.com)
GOOGLE_CLOUD_*        # GCS credentials for file attachments
```

---

## Agent Routing

Specialized subagents are configured in `.claude/agents/`:

| Need | Agent |
|---|---|
| Feature planning, roadmap, pricing | `product-strategy` |
| UI components, layout, conversion | `ux-ui` |
| React architecture, hooks, performance | `frontend-architect` |
| API endpoints, DB schema, integrations | `backend-architect` |
| Security audit, IDOR, auth review | `security-review` |
| Writing tests, coverage | `qa-testing` |
| Metrics, funnels, monetization | `analytics-monetization` |

Slash commands: `/ux-audit`, `/feature-spec`, `/security-scan`, `/db-review`, `/growth-content`

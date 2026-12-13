@AGENTS.md
@HANDOVER.md

# NEET Companion

NEET UG counselling dashboard: public site + rank/college predictors, student dashboard (`/app`), admin
panel (`/admin`). Read these before building a screen:

- `NEET-Companion-Plan.md`: product, roles, plans, the 16 settled decisions (§11). Don't re-ask them.
- `design/00`–`04`: routes, every screen's spec (S0–S14 student, A1–A18 admin, P1–P8 public), shared rules,
  predictor formulas (04 §6). `design/05-tech-stack.md`: stack and theme.
- Wireframes: https://claude.ai/artifact/KWp3ALFJ6FM6c5LgSAhuTf (source in `design/wireframes/project/`).
  Placeholder pages name their spec id, e.g. `S3`.

## Stack

Next.js 16 (App Router, **Cache Components on**), React 19, Tailwind 4 via the Turbopack loader (no PostCSS),
shadcn/ui (`base-nova`, Base UI, so no `asChild`: style links with `buttonVariants()`), Prisma 7 + Neon
adapter, Neon Auth (Google + email). Same setup as `../hemm`; check there first for auth/Prisma patterns.

## Rules

- **Theme:** colours live only in `app/globals.css` as `--ac-*` (AI Compass palette, from `../ai-dashboard`).
  shadcn variables map onto them. In markup use `bg-brand`, `bg-brand-soft`, `text-brand`, `bg-surface`,
  `bg-surface-2`, `border-border-strong`, `text-subtle`, `success`/`warn`/`danger`/`info` (+`-soft`, `warn-fg`).
  Muted text is `text-muted-foreground` (shadcn's `muted` is a background). No raw hex in components.
  Chance badges: good = success-soft/success, may = warn-soft/warn-fg, tough = surface-2/fg.
- **Shared UI** lives in `components/shared/` (chance badge, stat card, empty state, page header, locked
  teaser, data table); see them all at `/dev/ui` in dev. Admin lists: one `"use client"` columns file per
  list using `useAppTable` from `components/shared/data-table/table-hook.ts` (TanStack Table **v9**).
- **Access:** only `lib/access` decides what a plan unlocks (`getAccess(userId).can/limit`). Check before
  querying, so locked data never reaches the browser. Feature keys: `lib/access/features.ts`.
- **Auth:** `proxy.ts` is an optimistic gate only. Every page and Server Action calls `requireUser()` /
  `requireStaff()` (`lib/auth/user.ts`). proxy lets `next-action` POSTs through (hemm gotcha).
- **Cache Components:** anything reading the session, cookies, `usePathname`/`useSearchParams` or params
  must sit inside `<Suspense>`; never await the session at the top of a layout. Docs:
  `node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md`.
  The `[neon-auth] Cookie validation error … during prerendering` log lines at build are expected noise.
- **Staff writes** call `audit()` (`lib/audit.ts`). Imports never delete rows: publish/rollback flips
  `ImportBatch.isActive`, then recompute `ClosingRankSummary` for that scope.
- **Predictor maths** is in `lib/predictor/` (pure functions). Thresholds and year weights come from
  `PredictorSettings`, never hard-coded.
- **Formatting:** `lib/format.ts`: Indian digit grouping, dates in IST (`12 Aug 2027, 5:00 PM`).
- **Mock mode:** pages, components and actions read and write only through `lib/data/*`; never import
  `lib/mock` (allowed importers are listed in `MOCKDATA.md`). Update `MOCKDATA.md` in the same change as
  any mock. Every `lib/data` function starts with `await live()`, so its callers render inside `<Suspense>`.
- No invented stats or college data: real data comes only from admin imports of official PDFs. Use
  `[PLACEHOLDER]` text in UI copy where a real number is pending.
- **Every commit is authored as `isg32-dev <sapanworkacc10@gmail.com>`** (set in this repo's local git
  config; check `git config user.email` before committing, and pass `--author` if it differs).
- Commit/push only when asked. Never print connection strings or keys. `.env*` is git-ignored except
  `.env.example`.

## Commands

```bash
npm run dev            # needs .env.development.local (Neon dev branch) + Neon Auth vars
npm run dev:mock       # whole site on in-memory demo data + mock login, no env needed (MOCKDATA.md)
npm run build:mock && npm run start:mock   # same, production build (vercel.json deploys this)
npm run build
npm run lint
npm run typecheck
npm test               # vitest: lib/import + lib/predictor (no database needed)
npm run db:migrate     # dev branch; PRISMA_TARGET=production npm run db:deploy for prod
npm run db:seed        # plans + feature defaults, states, 6 counsellings, predictor settings
npm run admin:promote -- you@example.com [--super]
```

## Not set up yet

GitHub remote, Neon project (Singapore, Neon Auth on, real Google OAuth app), Vercel project (`sin1`),
first migration, Cloudinary, Resend, YouTube API key. Every screen is built, but only on mock data:
in real mode every `lib/data/*` call throws until it is wired to Prisma.
Build plan with milestone status: `design/06-build-plan.md`.

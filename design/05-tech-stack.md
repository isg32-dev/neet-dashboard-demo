# 05 · Tech stack

Picked to match the other projects in `websites/` (Next.js 16 + Neon + Vercel + Cloudinary), so the team
reuses what it already knows: hemm's auth setup, shiabazaar/adornn-v2's Excel import, ai-dashboard's
admin CMS patterns. Anything new is only added where this product needs something those don't have.

## The stack at a glance

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router, Server Components, Server Actions), React 19, TypeScript | Same as every other project. One app serves all three surfaces: public site, `/app`, `/admin`. |
| UI | **shadcn/ui** components + Tailwind 4, Geist font, themed with the **AI Compass tokens** (see "Theme" below) | shadcn gives the component behaviour (dialogs, dropdowns, tables). AI Compass's tokens give the look, so both products feel like siblings. |
| Tables | shadcn Data Table (**TanStack Table**) | Seat status, cutoffs, predictor results, admin lists: sorting, filters, column toggles, pagination. |
| Forms | **react-hook-form + zod** (zod also validates Server Action input) | One schema per form, shared between the browser and the server. |
| Charts | shadcn Charts (**Recharts**) | Admin usage charts, the cutoff trend on College detail, the marks-vs-rank curve. |
| Database | **Neon Postgres**, region **ap-southeast-1 (Singapore)** | Closest Neon region to India. A Neon branch per feature for testing data imports safely. |
| ORM | **Prisma 7** (as in hemm), plus raw SQL (TypedSQL) for the predictor queries | Prisma for normal CRUD. The college predictor's weighted 3-year closing rank is a single hand-written SQL query. |
| Auth | **Neon Auth** (Better Auth underneath): Google + email/password, email verification, password reset | Already working in hemm and shiabazaar. Our own `User` row holds role (student/admin/super admin), plan and profile. |
| Hosting | **Vercel**, functions pinned to **`sin1`** (next to the DB) | Same as everything else. Preview deploys for every branch. |
| Images | **Cloudinary** | College photos, ebook covers, webinar banners. |
| Ebook PDFs | **Cloudinary with `authenticated` delivery**, served through our own route that checks the plan | Locked files are never publicly reachable. Read in-app with **pdf.js** (react-pdf); downloads only where the plan allows. |
| Email | **Resend** + React Email templates | Announcement alerts, the nightly digest, application reminders, "Plan activated". Neon Auth sends its own verify/reset emails. |
| Scheduled jobs | **Vercel Cron** → protected route handlers | Nightly digest (21:00 IST), plan-expiry checks, application deadline reminders, the YouTube availability check. |
| Excel import | **exceljs** (already used in shiabazaar/adornn-v2) | Downloadable templates, parse → preview → publish/rollback, as in the Import preview wireframe. |
| Rich text | **Tiptap** (stored as JSON, rendered on the server) | Announcement and application body text, college notes. |
| Video | **YouTube embeds** (`youtube-nocookie.com`) + **YouTube Data API v3** | Paste a playlist URL in admin → its videos import automatically. The nightly check flags removed videos (the "2 videos unavailable" card). |
| Analytics | **Vercel Analytics** + our own events table | Our own events drive the admin usage numbers (predictions run, ebook opens, video plays). |
| Errors | **Sentry** (free tier) | Know about failed imports and cron jobs before students report them. |
| Rate limiting | **Upstash Redis** (`@upstash/ratelimit`) on the public predictors | The public rank predictor needs no login, so it's the one place a bot could hammer us. |

Nothing here needs a paid tier for launch except possibly Resend, once alert volume grows.

## Theme (from `../ai-dashboard`)

Copy the token block from `ai-dashboard/app/globals.css` as-is: `:root` light values, the dark values under `prefers-color-scheme` and `[data-theme="dark"]`, and the `@theme inline` mapping. Then point shadcn's own variables at those tokens (`--primary: var(--brand)`, `--background: var(--bg)`, `--card: var(--surface)`, `--muted: var(--surface-2)`, `--border: var(--border)`, `--ring: var(--brand)`, `--destructive: var(--danger)`, `--radius: 0.75rem`).

- Colours: indigo brand `#4f46e5` (dark `#8b83ff`), page background `#f6f6fb`, white surfaces, ink text `#14142b`, muted `#6a6a86`.
- Shapes: cards 16px, buttons and inputs 12px, pills fully round. Buttons are 40px tall (32px small) and inputs 40–44px.
- Active nav item: `brand-soft` background with `brand` text. Hero and CTA panels are solid brand colour with white text.
- Chance badges: Good = `success-soft`/`success`, May get = `accent-soft` plus a darker amber text (`--accent-fg #9a5b00`, a token added for contrast), Tough = `surface-2`/`fg`.
- Light and dark mode, with the theme saved before first paint (AI Compass's `themeScript` in `app/layout.tsx`).

The wireframes on the canvas already use these tokens.

## How the plan rules map onto the code

- **One place for access rules.** `lib/access.ts` reads the Plans & access table (stored in the DB and edited by a super admin) and answers `can(user, feature)` and `limit(user, feature)`. Every page, Server Action and API route asks it. Nothing hard-codes plan names.
- **Locked data never reaches the browser.** Server Components decide what to fetch, so a Free user's Seat Status page renders the teaser from a few sample rows. The real query never runs.
- **Gates.** `proxy.ts` gates `/app/*` (signed in) and `/admin/*` (staff), and every Server Action checks again (hemm's `requireUser()` / `requireAdmin()` pattern, including its `next-action` bypass gotcha).
- **Admin edits are audited.** One `AuditLog` row per write (who, what, before/after), shown as the "History" footer on every edit page.
- **Imports are versioned.** Each publish creates an `ImportBatch`. Cutoff rows point to their batch, so rollback just switches the active batch for that scope (counselling + year + round + course). Nothing is deleted.
- **Predictor speed.** Precompute the weighted closing rank per college/seat type/category/round into a summary table when an import is published. Each prediction is then a single indexed query, not a 3-year scan.
- **Times and numbers.** Store UTC, show IST. Format with `Intl` `en-IN` (Indian digit grouping).

## Folder shape (one Next app)

```
app/
  (public)/            landing, rank-predictor, college-predictor, pricing, auth pages, static pages
  app/                 student dashboard (home, predictors, seat-status, colleges, shortlist, ...)
  admin/               admin panel
  api/                 auth proxy, ebook file route, cron routes, YouTube import
components/ui/         shadcn components (generated)
components/            shared blocks: sidebars, top bar, chance badge, locked teaser, data tables
lib/                   db, auth, access, predictor, import, email, youtube, audit
prisma/                schema + migrations
emails/                React Email templates
```

## Environments

- **Neon branches:** `production` and `dev`, with `.env.development.local` pointing at `dev`, as in hemm. Imports get tested on a throwaway branch first.
- **Vercel:** production on `main`, previews on every branch.
- **Secrets** live only in `.env.local` and Vercel env. Never commit them. Anything `proxy.ts` imports must be a *non-sensitive* Vercel env var (hemm gotcha #1).

## Still to set up before building

1. Create the git repo and GitHub remote for `neet-dashboard`.
2. Create the Neon project (Singapore) with Neon Auth turned on, plus a real Google OAuth app (not Neon's shared dev keys).
3. Set up a Resend account and verify the sending domain, which needs the final domain name.
4. Get a YouTube Data API key from a Google Cloud project.
5. Set up the Cloudinary account, either a new one or the existing one with a separate folder.

# HANDOVER — NEET Companion (`neet-dashboard/`)

Written 2026-12-03 at the end of the first working session (29 Nov – 3 Dec 2026). A fresh session should
read this, then `CLAUDE.md` (rules + commands), then the doc for whatever it is building. Everything
below the "Where things are" table is context that exists **only** here.

## 1. What this is

A NEET UG counselling companion modelled on Careers360's MBBS Companion (careers360.com/mbbs-companion),
NEET only, plus:
- a **rank predictor** (like medicine.careers360.com/neet-rank-predictor),
- a **college predictor** (like medicine.careers360.com/nta-neet-all-india-college-predictor; the user
  called it optional, but it is in the MVP),
- YouTube video/playlist linking, ebook sharing,
- an **admin panel** to manage all data and accounts.

Three surfaces in one Next app: public site, student dashboard `/app`, admin `/admin`.

## 2. Where things are

| What | Where |
|---|---|
| Product plan, roles, plans, the **16 settled decisions** (§11, don't re-ask) | `NEET-Companion-Plan.md` |
| Routes + access per role, user journeys | `design/00-flow-and-navigation.md` |
| Screen specs: public P1–P8, student S0–S14, admin A1–A18 | `design/01`, `02`, `03` |
| Shared components, locked-feature pattern, notifications, data rules, **predictor formulas (§6)** | `design/04-shared-components-and-rules.md` |
| Stack + theme | `design/05-tech-stack.md` |
| Wireframe canvas (22 artboards, clickable in Play mode) | https://claude.ai/artifact/KWp3ALFJ6FM6c5LgSAhuTf — source `design/wireframes/project/` |
| Pre-theme (zinc/shadcn) wireframes + the script that converted them | `design/wireframes/archive/` |
| Captions of the Careers360 walkthrough video (youtu.be/nhRBwhEHJPw) the plan §1 was built from | `design/reference/careers360-neet-companion-walkthrough.en.vtt` |
| App rules and commands | `CLAUDE.md` |

## 3. State right now

- **Git:** local repo, branch `main`, two commits: `435ae2c` (plan, design, scaffold) and the M1 + M2
  commit after it (import pipeline, shared UI, this handover, design/06).
  No GitHub remote. Every commit is authored as `isg32-dev <sapanworkacc10@gmail.com>` (repo-local git config, rule in
  CLAUDE.md; set 2026-12-13, earlier commits used the previous author).
- **App (updated 2026-12-12):** every public, student and admin screen is built and works in **mock
  mode** (`npm run dev:mock`, mock login with personas, in-memory data, fixed clock 20 Jul 2027). It is
  all **uncommitted**. `MOCKDATA.md` lists every mock and what replaces it; design/06 "M2½ notes" lists the
  checks run. Lint, `tsc`, `npm test` (64), `build:mock` and the real-mode build (65 routes) pass. Real
  mode still has no data: `lib/data/*` throws until wired to Prisma (M3+).
- **Vercel (2026-12-13):** the user deployed and the default `npm run build` failed (no Neon Auth env).
  `vercel.json` now builds `build:mock` (region `sin1`); `APP_MODE` is baked in at build time, so the
  deploy needs no env vars. Switch `buildCommand` to `npm run build` at M3. Mock state is per serverless
  instance, so edits on the deployed demo may not stick across requests.
- **Not provisioned:** Neon project, Neon Auth, Google OAuth app, Vercel project, Cloudinary, Resend,
  YouTube API key. No migration has been created or run.
- **Last thing the user asked:** "create mock login and complete the whole ui website … keep it tracked in
  mockdata markdown". Done; not committed. Earlier answer on Neon + GitHub was **"Not yet"**: still don't
  start either without a fresh go-ahead.

## 4. Decisions made in this session (beyond plan §11)

- **Design language history:** PlutoSolve design system → **rejected** by the user → shadcn/ui zinc →
  then "bring in the theme from `../ai-dashboard`". **Current = shadcn components + AI Compass tokens**
  (indigo `#4f46e5`, bg `#f6f6fb`, 16px cards, 12px controls, light + dark). Don't drift back to zinc.
- **Stack** (design/05): Next 16 + Cache Components, shadcn `base-nova` (Base UI), Prisma **7.10.1** +
  Neon adapter, Neon Auth (Google + email), Neon in **ap-southeast-1**, Vercel `sin1`, Cloudinary
  (authenticated delivery for locked ebook PDFs), Resend + React Email, Vercel Cron, exceljs, Tiptap,
  YouTube Data API v3, Sentry, Upstash rate-limit on public predictors.
- **Theme in code:** raw palette `--ac-*` in `app/globals.css` → shadcn vars mapped onto it → extra
  utilities (`bg-brand`, `bg-brand-soft`, `text-subtle`, `warn`/`success`/`danger`/`info` + `-soft`,
  `warn-fg`). Name clash to remember: shadcn `muted` is a background; muted *text* is
  `text-muted-foreground`; AI Compass's amber is called `warn` (shadcn owns `accent`).
- shadcn `button`, `input`, `select`, `card` were edited to AI Compass sizes (40px buttons, 32px sm,
  rounded-2xl cards). Re-running `shadcn add --overwrite` on those will undo it.
  `button.tsx` also wraps `buttonVariants` in `cn()` (otherwise a `<Link>` styled as an outline button
  lost its border: base `border-transparent` won). `popover` was added for the chance badge.

## 5. Open questions for the user (ask, don't assume)

1. **Which Neon account** — the root `HANDOVER.md` lists two `neon` CLI configs (default = Keshav's,
   personal = `--config-dir ~/.config/neonctl-personal`). Not decided for this project.
2. GitHub repo name/owner and Vercel project — not created; user said "not yet".
3. **Final domain** (needed for Resend sender + Neon Auth trusted domains).
4. **Plan prices** — still `[PRICE]` in the wireframes/seed (`displayPrice: null` for Predictor/Companion).
5. Real Google OAuth app (don't launch on Neon's shared dev keys, see hemm).

## 6. Not verified

- The wireframe canvas after the AI Compass retheme was never opened/looked at (the canvas rules say
  don't check unless asked). Wireframe dark mode is untested.
- No `/app` or `/admin` screen has been seen running (needs a working login). Only `/`, `/login` were
  viewed in the browser, light and dark.
- Plan §1's description of the Careers360 predictor **results layout** came from summarised web fetches,
  so it may not match the real site exactly.

- `exceljs` has only run under vitest (plain Node). No route imports `lib/import` yet, so whether it
  bundles under Turbopack in a route handler / Server Action is unchecked. **M5 entry check**; if it
  fails, try `serverExternalPackages: ["exceljs"]` first.
- No real MCC/state result file has been through `parseSheet`. See the M5 entry checks in design/06.

## 7. What's next

**The build plan is `design/06-build-plan.md`** (milestones M1–M9 with status). It supersedes the
notes below for ordering. **M1 (data pipeline without a database) is done** (2026-12-03): Excel templates, parsing and validation in
`lib/import`, the summary builder in `lib/predictor/summary.ts`, vitest with 58 tests (`npm test`). **Next is
M2 (shared UI pieces)**, which also needs no database. M3 (provisioning) waits for the user.
**M2 is done too** (2026-12-03): `components/shared/` (chance badge, stat card, empty state, page header,
locked teaser, TanStack v9 data table), gallery at `/dev/ui`. See design/06 "M2 notes". With M1 and M2
done, everything left that needs no database is drawing the missing wireframes; the next build step is
**M3 (provisioning)**, which needs the user's go-ahead and the §5 answers.

Other options the user may pick instead:

- **Provision** (needs go-ahead + answers from §5): GitHub remote, Neon project (Singapore, Neon Auth on),
  `.env.local` / `.env.development.local` like hemm, `npm run db:migrate` (first migration), `db:seed`,
  sign in once, `npm run admin:promote -- <email> --super`, Vercel project pinned to `sin1`.
- **Wireframe the rest** — not drawn yet: onboarding (S0), pricing (P4), verify email / reset password,
  announcements feed, notifications, profile, my plan, webinars, college search, prediction history;
  admin students list, staff, bulk assign, colleges, counsellings, seat matrix, marks-vs-rank, predictor
  settings, applications/ebooks/videos/webinars editors, site content, emails, settings. No mobile layouts.
- **Build real screens** — suggested order: Home (S1), College predictor (S2), Admin cutoff import
  (A7/A10). Most other screens reuse their patterns. See design/06 for the milestone order.

## 8. Gotchas learnt this session

**App / build**
- `next build` and `next dev` fail without Neon Auth env (`Missing required config: cookies.secret`).
  Until Neon exists, run them with **dummy values** (not secrets, nothing real):
  ```bash
  NEON_AUTH_BASE_URL=https://example.invalid/auth NEON_AUTH_COOKIE_SECRET=dummy-build-secret-dummy-build-secret-00 DATABASE_URL=postgresql://u:p@example.invalid/db npm run build
  ```
  To just look at the site, use `npm run dev:mock` (mock mode; real mode has no data until M3, every
  `lib/data` call throws). Never put dummies in
  `.env.development.local`: `neon link` writes `.env.local`, and a dummy dev file would override it.
- `[neon-auth] Cookie validation error … during prerendering` lines in build output are expected noise.
- Cache Components is on (scaffold default). Session reads, `usePathname`, `useSearchParams` and params
  must be inside `<Suspense>`; `SidebarNav` already wraps its own `usePathname` for that reason.
- `npm view prisma version` says 8.0.0-rc — that's the `latest` tag pointing at an RC. Stay on 7.10.x.
- `@neondatabase/auth` 0.7.0-beta has the same API as hemm's 0.5 (`createNeonAuth`, `.handler()`,
  `.middleware()`, `getSession()`).
- When building forgot-password: Neon Auth's endpoint is **`request-password-reset`**, not
  `forget-password` (hemm `CLAUDE.md` gotcha, cost them two days).
- `lib/db.ts` / `lib/auth/server.ts` must **not** import `server-only`: `proxy.ts` imports them and isn't a
  react-server context. `lib/auth/user.ts`, `lib/access`, `lib/audit.ts` do use it.
- Vitest 5 needs `@types/node` ≥22 (bumped from the scaffold's 20; Node runtime is 22). Its config is
  `vitest.config.mts` (`.ts` triggers an ESM warning). Tests only cover `lib/**`.
- **TanStack Table is v9** (not v8): `createTableHook`/`useAppTable`, features registered via
  `tableFeatures({...})`, `<table.FlexRender>`. Its docs ship in `node_modules/@tanstack/*/skills/`.
- Screenshots without the desktop preview: `npm i playwright-core@1.55.0` in the scratchpad and launch
  `~/.cache/ms-playwright/chromium_headless_shell-1194/chrome-linux/headless_shell` as `executablePath`;
  `colorScheme: "dark"` switches the theme. View `/dev/ui` (no login needed).
- `next dev` re-adds the block in `AGENTS.md`; commit it rather than fighting it.
- shadcn CLI 4.23: `init -t next -b base -p nova` (the preset is `nova`, the resulting style is
  `base-nova`). Base UI has no `asChild`; style a `<Link>` with `buttonVariants()`.
- The desktop app's browser preview reads `.claude/launch.json` from its scratch-workspace folder, not
  from this repo. Don't commit a `.claude/launch.json` here for it.

**Wireframe canvas (artifact `KWp3ALFJ6FM6c5LgSAhuTf`)**
- It was created from a design-canvas Artifact **type**. Files are served as `project/<Name>.dc.html` +
  `project/canvas.json`, published with root `design/wireframes`. The artifact tools changed between
  sessions (now the `claude-artifacts` server): **list the artifact's files before republishing**, and
  publish one changed file at a time, as before. Re-read the artifact first if anyone may have edited it.
- File format: `<x-dc>` with a `<helmet>` (styles/fonts), markup using `<sc-for list= as=>`,
  `<sc-if value=>`, `<dc-import name="StudentSidebar" active=… plan=… hint-size=…>`, and a
  `<script type="text/x-dc" data-dc-script data-props='{…}'>` holding `class Component extends DCLogic`
  with `renderVals()`. `canvas.json` is v3: pages (public / student / admin / components), boards 1280
  wide with `expand: "fill"` and `is_interactive`.
- Shared pieces: `StudentSidebar` (props `active`, `plan` = companion/predictor/free), `StudentTopbar`
  (`title`, `crumb`, `planChip`), `AdminSidebar` (`active`). Change those and every board updates.
- Colours in the boards are `var(--…)` tokens injected into each helmet (same palette as the app).
- Rules followed: no emoji (one slipped in once and was fixed), unknown real numbers as `[n]`,
  `[PRICE]`, `[College]`; sample ranks/dates are illustrative only.

## 9. Session history (short)

1. Watched the Careers360 "NEET Companion 2026" walkthrough via captions (yt-dlp needed
   `player_client=web_safari`); decoded the reference sites into plan §1.
2. Wrote the plan; four interview rounds settled the 16 decisions (plan §11).
3. Wrote design specs 00–04; drew 22 wireframes (shadcn zinc), then retheme to AI Compass.
4. Picked the stack (design/05); scaffolded the app; committed locally (`435ae2c`).

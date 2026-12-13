# 06 · Build plan (MVP)

Turns plan §10's MVP row into ordered milestones. Database-free work comes first, because Neon, GitHub
and Vercel aren't provisioned yet (the user said "not yet"; see HANDOVER §5). Every milestone lists the
specs it covers, what "done" means, and what it's waiting on.

Status: ✅ done · 🟡 in progress · ⬜ not started · ⛔ blocked

| # | Milestone | Specs | Done when | Blocked on | Status |
|---|---|---|---|---|---|
| M1 | **Data pipeline without a database:** Excel templates, parsing and validation for cutoff, seat-matrix and marks-rank files. A builder that turns cutoff rows into `ClosingRankSummary` rows. Unit tests for `lib/predictor` and `lib/import`. | A7–A10, 04 §5–6 | `npm test` passes. The validator reproduces every rule in A10 (errors, warnings, unmatched). Tests follow the spec text. | — | ✅ |
| M2 | **Shared UI pieces:** chance badge, locked teaser, page header, empty state, data table (TanStack), stat card. | 04 §1–3, wireframes | Used by at least one placeholder page. They match the canvas in light and dark mode. | — | ✅ |
| M2½ | **Mock-mode UI (user request):** every public, student and admin screen built on in-memory mock data behind `APP_MODE=mock`, with a mock login. Tracked in `MOCKDATA.md`. | all P, S, A | `npm run dev:mock` shows a working site; `build:mock` and the real-mode build both pass. | — | ✅ |
| M3 | **Provisioning:** GitHub remote, Neon project (Singapore, Neon Auth on), env files, first migration, seed, working sign-in, promote a super admin, Vercel `sin1`. | design/05 | A real sign-in reaches `/app`. A super admin reaches `/admin`. | User go-ahead plus HANDOVER §5 answers (which Neon account, domain, Google OAuth) | ⛔ |
| M4 | **Admin reference data:** counsellings with their rounds, seat types and categories (A6), and the college master with codes, fees and aliases (A5). Audit log on every write. | A5, A6 | Admins can create and edit both. Each edit shows in History. | M3 | ⬜ |
| M5 | **Imports end to end:** upload, preview, match/create colleges, publish, rollback, recompute the summary. Browse views for cutoffs, seats and marks-rank. | A7–A10 | A real MCC PDF-derived Excel file goes in and out, and rollback restores the previous state exactly. | M1, M4 | ⬜ |
| M6 | **Predictors:** rank predictor (public P2 and in-app S2), college predictor (S2 plus the P3 sign-up wall), prediction history. Predictor settings (A11). | P2, P3, S2, A11 | Results match a hand calculation on a known dataset. Plan limits are applied on the server. | M5 | ⬜ |
| M7 | **Student core and plans:** onboarding S0, Home S1, colleges S4/S5, profile, my plan with upgrade request. Admin: students A2, plans & access A4, single and bulk plan assignment. | S0, S1, S4, S5, S13, S14, A1–A4 | A Free student requests an upgrade, an admin assigns Companion, and the student's locks open. | M3, M6 | ⬜ |
| M8 | **Content:** announcements, applications (with reminders), ebooks (Cloudinary authenticated PDFs plus the reader), videos and playlists (YouTube import). Admin editors and student pages. | S8–S11, A12–A15 | Each kind of content can be published by an admin and seen by the right plans only. | M3 (+ Cloudinary, YouTube key) | ⬜ |
| M9 | **Launch:** Resend emails (verify, plan activated, alerts, digest), Vercel Cron jobs, rate limiting on public predictors, Sentry, production env, legal pages. | 04 §4, P8 | Production deploy on the final domain. | M3–M8, domain | ⬜ |

## M1 notes (done 2026-12-03)

- `lib/import/columns.ts`: template columns per import kind, plus header aliases (`Institute code`,
  `Quota`, `Allotted category`, `PH`, `AIR`).
- `lib/import/excel.ts`: `buildTemplate()` (Data sheet with an example row, plus a "How to fill" sheet)
  and `parseSheet()` (reads the first sheet, keeps spreadsheet row numbers, reports missing and unknown
  columns).
- `lib/import/validate.ts`: `validateCutoffs`, `validateSeatMatrix`, `validateMarksRank`. Every row goes
  into exactly one of errors, unmatched, warnings or valid. Publishable = valid + warnings. Stored as
  `ImportBatch.report` in M5.
- `lib/predictor/summary.ts`: `buildSummaries()` turns active cutoffs into `ClosingRankSummary` rows.
  C is the latest main round that has data. Keys with only stray-round data are left out. If a year and
  round repeat, the larger closing rank is kept.
- Tests: `npm test` runs vitest with 58 tests. A deliberately broken Good threshold made two tests fail,
  as it should.
- Seed year weights now follow `LATEST_DATA_YEAR` (2026) in `lib/predictor/defaults.ts`, not today's date.
- Decision taken (check with the user if it matters): "latest main round" means the latest round with
  data for that college, seat type and category, not per student.

## M2 notes (done 2026-12-03)

All in `components/shared/`. Gallery of every piece: `/dev/ui` (dev only; production serves a 404).
- `chance-badge.tsx`: colour + word; the reason opens on hover **or tap** (Base UI Popover with
  `openOnHover`, because Base UI tooltips are turned off on touch) and is in the accessible name.
- `stat-card.tsx`: `StatCard` + `StatGrid` (Indian grouping; strings like `[TOTAL]` pass through).
- `empty-state.tsx`: icon + line + one action; `variant="soon"` is the "No data yet" state.
- `page-header.tsx`: crumb, title, description, actions. The shell's top bar only holds the user menu.
- `locked.tsx`: `LockCard`, `LockedTeaser` (safe teaser + empty blurred rows + card), `LockedMoreRow`
  (takes a count, never rows). "Request upgrade" links to My plan until M7 wires the action.
- `data-table/`: TanStack Table **v9** (`createTableHook` in `table-hook.ts`: sorting ascending-first,
  column visibility, row selection, `getRowId` = row.id) + `DataTable` view (bulk bar, column chooser,
  CSV export, ⋯ row menu via `actionsColumn`, `selectColumn`). Column defs hold functions, so each list
  has its own small `"use client"` file; the server page passes plain rows (see
  `app/admin/students/students-table.tsx`). CSV escaping is `lib/csv.ts` (tested; neutralises `=`/`+`/`@`
  formulas, BOM for Excel).
- Used by: S4 `/app/seat-status` (locked teaser with `[TOTAL]` stats; no `getAccess` until M7) and A2
  `/admin/students` (table with zero rows → empty state).
- Checked in a headless browser (light + dark): sort, select + bulk bar, column hide, CSV download,
  badge popover. `/app` and `/admin` pages themselves still can't be viewed without a login.
- Export uses the selected rows when any are selected ("Export 3"), otherwise all loaded rows.
- Nullable sortable columns map `null` → `undefined` in the accessor: TanStack's `sortUndefined: "last"`
  ignores `null` (checked: nulls sorted first before the fix).
- S4 shows the locked view to **every** plan until M7 adds `getAccess()`. Harmless now (no sign-in), but
  fix it in M7 before real students use it.
- Later: CSV export only covers loaded rows; big lists (students) need a server export. Filter bar,
  compare tray, shortlist star and the locked-action popover are not built (not in M2's list).

## M2½ notes: mock-mode UI (done 2026-12-12)

- Seam: pages/actions → `lib/data/*` → `lib/mock/*` in mock mode; `live()` throws in real mode. Wiring
  M3–M9 means rewriting `lib/data/*` bodies against Prisma; the screens, actions and access checks stay.
  `MOCKDATA.md` is the checklist.
- The screens now exist, so M4–M8 shrink to "wire the data functions + real uploads/emails/YouTube".
  Screen polish found while building: admin editors live at `?edit=` on their list page.
- Checks run (2026-12-12, after the last code change): `npm run lint`, `npm run typecheck`, `npm test`
  (64), `build:mock` and the real-mode build (dummy env), both exit 0 with 65 routes. Playwright on
  `start:mock`: 16 public/auth routes anonymous (+ a 404), all 21 `/app` routes incl. detail pages as
  Free, Predictor and Companion, onboarding as a new student, 31 `/admin` routes as admin (staff and
  settings correctly bounce to `/admin`), 5 super-admin-only screens. No page errors, no hydration
  errors. Write flows: contact form → admin Messages, maintenance banner on/off, admin application →
  student list, public college count wall → sign-up → onboarding → college predictor with the inputs,
  import upload → match → publish → roll back (dev).
- Dark mode spot-checked (landing, marks vs rank, announcement editor). Not checked: mobile widths,
  keyboard-only use of the editors.

## M5 entry checks (before building the import screens)

1. **Look at one real official result file** (MCC and one state). The A7 template assumes an admin has
   already reduced the PDF to opening and closing ranks per college × quota × category × PwD. If the
   official files are per-candidate allotment lists, add a pure grouping step in `lib/import` (group,
   then take the min and max rank). Also check whether PwD and quota appear as their own columns or are
   folded into the category or quota text (e.g. "OBC PwD").
2. ~~**Check that exceljs works inside Next**~~ **Done 2026-12-12:** `uploadImportAction` and
   `buildTemplateAction` (Server Actions) run exceljs fine under Turbopack in `next dev`, and both
   `next build`s pass without `serverExternalPackages`. Tested end to end: template download → filled
   file upload → preview (errors block Publish, unmatched code matched by hand) → publish → roll back.

## Out of MVP (plan §10)

- **v1:** seat status explorer, shortlist and compare, webinars, online checkout, more states.
- **v2:** SMS/WhatsApp notifications, reviews, choice-list builder, peer tracker, analytics.

> **Open question for the user:** plan §10 puts seat status, shortlist and compare in v1. But the
> Plans & access table and the wireframes make them the main reason to buy the Predictor plan. If the
> MVP ships without them, the Predictor plan unlocks little beyond full predictor results. Should they
> move into the MVP? Not decided; §10's order stands until the user answers.

## Rules for every milestone

- Follow `CLAUDE.md`: theme tokens only, `lib/access` checks before any query, `requireUser` or
  `requireStaff` in every page and action, `audit()` on staff writes.
- `lib/import` and `lib/predictor` stay pure (no Prisma client imports), so their tests need no database.
- Test fixtures use obviously fake values (`TEST01`, small ranks) and live only in test files. Real data
  comes only from official PDFs imported by admins.
- After each milestone, run lint, typecheck, tests and the dummy-env build, then update this table.

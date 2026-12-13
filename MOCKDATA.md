# MOCKDATA.md — mock data register

Everything fake in NEET Companion, so wiring the real backend (Neon + Prisma, Neon Auth, Cloudinary,
Resend, YouTube API) is a checklist. **Update this file in the same change that adds, moves or replaces
any mock.** Status: `mocked` · `wired` · `removed`.

## How mock mode works

- `npm run dev:mock` (also `build:mock`, `start:mock`) sets `APP_MODE=mock`. No other env is needed:
  `next.config.ts` inlines `APP_MODE` at build time, and in mock mode `lib/auth/server.ts` / `lib/db.ts`
  load with `MOCK_PLACEHOLDERS` (`lib/mode.ts`). `npm run dev` without the flag runs the real Neon Auth +
  Prisma paths (needs `.env*`).
- **Vercel:** `vercel.json` sets `buildCommand: npm run build:mock` and region `sin1`, so a deploy is the
  demo with no env vars. When the real backend is wired (M3), change `buildCommand` back to
  `npm run build` and add the Neon env vars in the Vercel project.
- The switch is `lib/mode.ts` (`isMock`). It is read only on the server.
- **All mock data lives in `lib/mock/*`** (every file starts with `// MOCK — see MOCKDATA.md`). Pages,
  components and Server Actions never import `lib/mock`; they call `lib/data/*`, whose signatures are
  what the Prisma version will keep. Wiring = rewriting `lib/data/*` bodies.
- `lib/data/runtime.ts`: `live()` starts every data read. It calls `connection()` (mock state is mutable,
  so reads are request-time under Cache Components; callers render inside `<Suspense>`) and **throws in
  real mode**, so an unwired function can never silently show demo data. `now()` is the mock clock.
- **Mock "now"** is fixed at **20 Jul 2027, 10:00 IST** (`lib/mock/clock.ts`), mid counselling season,
  so deadlines, countdowns and "closing soon" look right. Real code uses `new Date()`.
- **State** is one in-memory object on `globalThis` (`lib/mock/store.ts`). Edits (shortlist, admin
  publishes, imports…) persist until the server restarts. On a serverless host each instance has its
  own copy, so treat a deployed mock build as a read-mostly demo.
- Random data uses a seeded PRNG (`lib/mock/random.ts`), so every run produces the same data.
- `STORE_VERSION` in `lib/mock/store.ts`: bump it after changing a seed file and a running dev server
  re-seeds on the next request (otherwise the old `globalThis` copy survives hot reloads).
- Turbopack dev sometimes keeps a stale copy of an edited module (seen: "x is not a function" right
  after adding an export; a hydration diff right after editing a shared component). Restart the dev
  server before chasing it; the production build (`build:mock` + `start:mock`) is the reference.

Check (should list only `lib/data/*`, `lib/access/index.ts`, `lib/actions/session.ts` and
`components/auth/auth-entry.tsx`, `components/shell/demo-bar.tsx`):

```bash
grep -rln "lib/mock" app components lib | grep -v "^lib/mock/"
```

## Data rules for the demo

- **Colleges are fictional** (invented names such as "Northfield Government Medical College", codes
  `MOCK001`…, `UP-MOCK001`…, fictional cities "Demonagar/Testpur/Sampleganj/Mockpuram" for the
  AIIMS/JIPMER-type entries). No real college is ever shown next to an invented cutoff, fee or seat count.
- **Real reference data** is used as-is: states, the six counsellings, rounds, seat types, categories
  (`lib/reference.ts`, shared with `prisma/seed.ts`).
- Plan prices stay `[PRICE]`; the "Colleges covered" landing stat stays `[PLACEHOLDER]`. No testimonials
  (fake ones would be fabricated reviews), so the section is hidden, as the spec says when there are none.
- Every student, staff member, message, announcement and date is invented; titles end in "(demo)".
- One real video is linked: the public Careers360 walkthrough (`nhRBwhEHJPw`), credited as *Curated*,
  with YouTube's own thumbnail. Other videos have no YouTube id and show a "demo player" placeholder
  (with their thumbnail as the poster).
- **Thumbnails** for ebooks, videos and webinars are 29 openly licensed stock photos (CC0, public domain,
  CC BY, CC BY-SA) found through Openverse, cropped to 3:4 / 16:9 and stored in `public/mock/thumbs/`
  (1.6 MB). The register with creator, licence and source link is `lib/mock/thumbs.ts`; `/credits`
  (linked from the public footer) gives the attribution CC BY / BY-SA require. Generic study/desk/medical
  shots only: no real institutions, logos or named people. Content without a thumbnail falls back to
  the generated colour cover.
- A visible "Demo mode" strip sits on every `/app` and `/admin` page (`components/shell/demo-bar.tsx`).

## 1. Mock auth

| Piece | File | Mock behaviour | Real replacement | Status |
|---|---|---|---|---|
| Session | `lib/data/session.ts` | httpOnly cookie `neet_mock_user` = user id (+ `_role` hint for proxy) | Neon Auth session → `User` row (`lib/auth/user.ts` real branch) | mocked |
| `getCurrentUser()` | `lib/auth/user.ts` | `isMock` → `getMockSessionUser()` | existing Neon Auth + Prisma upsert | mocked |
| `proxy.ts` gate | `proxy.ts` | `isMock` → cookie check, `/admin` needs staff role hint | existing `auth.getSession()` + `db.user` lookup | mocked |
| Login / sign-up | `components/auth/mock-login.tsx`, `lib/actions/session.ts` | Persona picker (Free / Predictor / Companion / New student / Admin / Super admin); email form accepts any email + 8-char password; unknown email → new Free student → onboarding. "Continue with Google" signs in a demo Google student | `components/auth/auth-form.tsx` (Neon Auth). Delete the mock files | mocked |
| Demo bar | `components/shell/demo-bar.tsx`, `demo-switcher.tsx` | Switch persona and the student's plan instantly | Delete | mocked |
| Verify email / reset password | `components/auth/simple-auth-forms.tsx` | Any 6-digit code; any token | Neon Auth OTP + `request-password-reset` (see HANDOVER gotcha) | mocked |
| `getAccess()` | `lib/access/index.ts` | Plan from mock subscriptions, grants from mock store (editable in A4) | existing Prisma branch | mocked |
| `audit()` | `lib/audit.ts` | Appends to mock audit list | `AuditLog` table | mocked |

## 2. Data seam: `lib/data/*`

| Functions | File | Mock source | Real source | Wiring notes | Status |
|---|---|---|---|---|---|
| `getStates` `getCounsellings` `getCounselling` `getCutoffYears` | `catalog.ts` | `lib/reference.ts` + store | `State`, `Counselling` + `Round`, `SeatType`, `Category`; years = distinct `Cutoff.year` | Admin A6 edits counsellings | mocked |
| `listColleges` `getCollegeBySlug/ById` `getCollegesByIds` `searchAll` | `catalog.ts` | `seed-academic.ts` (44 fictional colleges) | `College`, `CollegeCode`, `CollegeFee` | Search → Postgres trigram on name/aliases/city | mocked |
| `getCollegeCutoffs` `getCollegeSeats` `exploreCutoffs` `getSeatTotals` | `catalog.ts` | generated cutoffs (~13k rows, 2024–2026, R1–R3 + stray) and 2026 seat matrix | `Cutoff`, `SeatMatrix` (active batches only) | Explorer needs an index on (counselling, year, round, seatType, category, pwd, course) | mocked |
| `getPredictorSettings` `getMarksRank` `runRankPrediction` | `predictor.ts` | invented score→rank curves 2024–2026 | `PredictorSettings`, `MarksRankYear/Point` | Uses the real `lib/predictor/rank.ts` | mocked |
| `runCollegePrediction` `countCollegeMatches` | `predictor.ts` | `buildSummaries()` over mock cutoffs, cached per counselling+course | `ClosingRankSummary` (precomputed on publish) | Uses real `chanceFor` + thresholds; plan limit applied server-side | mocked |
| profile, plan, predictions, shortlist, compare, notifications | `student.ts` | `seed-people.ts` (4 personas + 36 students) | `Profile`, `Subscription`, `UpgradeRequest`, `Prediction`, `ShortlistItem`, `Notification`; compare tray → cookie or table | `setPlanForDemo` is demo-only (delete) | mocked |
| announcements, applications, ebooks, videos, playlists, webinars | `content.ts` | `seed-content.ts` | matching content tables; reads/reminders/watched need join tables | Locked items are stripped server-side: `EbookView.fileUrl` and video `youtubeId` are `null` without access. `fileUrl` / webinar `slidesUrl` = `public/mock/sample-ebook.pdf` (real: Cloudinary authenticated URL) | mocked |
| dashboard, students, staff, plans & grants, colleges, counsellings, data browse, imports, site, settings, emails, audit | `admin.ts` | store | all admin tables | Import publish/rollback keep snapshots in memory; real = `ImportBatch.isActive` flip + summary recompute | mocked |

## 3. Mock behaviour (not data)

| Behaviour | Where | Now | Real |
|---|---|---|---|
| Emails (activation, reminders, digest, test sends) | actions | Toast says "email sent (demo)"; an in-app notification is created | Resend + React Email, Vercel Cron |
| YouTube fetch / re-sync | `saveVideo`, `resyncVideos` | Title etc. typed by admin; re-sync reports unavailable ones | YouTube Data API v3 |
| File uploads (ebook PDF, covers, photos) | admin forms | Not stored; ebooks use the sample PDF | Cloudinary |
| Thumbnails | `ThumbPicker` (`components/admin/thumb-picker.tsx`), `getImageLibrary()` | Admin picks from the stock library, "Generated", or (videos) "From YouTube" = `i.ytimg.com/vi/<id>/hqdefault.jpg`. Save actions accept only library files or that YouTube URL. Locked videos lose a YouTube thumbnail (it contains the id) | Cloudinary upload widget; add the Cloudinary host to `images.remotePatterns` in `next.config.ts`; YouTube API fills the video thumbnail; delete `lib/mock/thumbs.ts`, `public/mock/thumbs/`, `/credits` |
| Payments | — | Upgrade requests only (as in the MVP spec) | unchanged in MVP |
| Excel import (A7–A10) | `uploadImportAction` → `lib/import` | **Real** parsing + validation (exceljs runs fine inside a Server Action under Turbopack, dev and build); only the storage is mock | `ImportBatch` rows + `isActive` flip, `ClosingRankSummary` recompute |
| Unmatched college → "Create new" | import preview | Links to `/admin/colleges/new`; matching an existing college is stored on the batch | `CollegeCode` row for that counselling |
| Maintenance banner | `components/shell/maintenance-banner.tsx` | Reads mock settings (A18) | `Settings` row; cache with a tag |
| Sign-up hand-offs | `components/auth/mock-login.tsx` (`landingFor`), `lib/actions/session.ts` | `?plan=` → `/app/plan?highlight=`; `?from=college&rank=…` → onboarding `?next=` → `/app/predictors/college?…`; `?from=rank` → rank predictor | Same logic must move to the real `auth-form.tsx` callback URL |

## 4. Screens built on mock data

Every route in `design/00` renders real UI on the mock data; none is a placeholder any more.

| Surface | Routes |
|---|---|
| Public (P1–P8) | `/` (quick rank box, plan cards, FAQ), `/rank-predictor` (`?score=` computes on the server), `/college-predictor` (real match count + blurred wall), `/pricing`, `/privacy` `/terms` `/refund` `/disclaimer`, `/contact` (form → admin Messages), `/login` `/signup` `/forgot-password` `/reset-password` `/verify-email` |
| Student (S0–S14) | `/app`, onboarding, predictors (rank, college, history), seat status, colleges + detail, shortlist, compare, applications (list + calendar), announcements, ebooks + reader, videos + player + playlists, webinars + detail, notifications, profile, my plan |
| Admin (A1–A18) | dashboard, students + detail, staff (S), plans & access (S), bulk assign, colleges + edit/new, counsellings, cutoffs, seat matrix, marks vs rank, imports + preview, predictor settings (S edits), announcements, applications, ebooks, videos & playlists, webinars, site content (landing / FAQs / pages & texts / emails), settings + audit log (S only) |

Admin list pages use `?edit=<id>` / `?edit=new` for their editor (`?playlist=` on videos) instead of
separate routes; the real build can keep that.

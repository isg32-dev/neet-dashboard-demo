# 00 · Page flow & navigation

Part of the NEET Companion design spec. Read [../NEET-Companion-Plan.md](../NEET-Companion-Plan.md) first for scope and decisions.

| File | Covers |
|---|---|
| **00-flow-and-navigation.md** (this) | Every route, who can open it, the layout shells, and how pages link together |
| [01-public-pages.md](01-public-pages.md) | Landing, free predictors, login/sign-up, legal |
| [02-student-dashboard.md](02-student-dashboard.md) | Every page a logged-in student sees |
| [03-admin-panel.md](03-admin-panel.md) | Every page in the admin panel |
| [04-shared-components-and-rules.md](04-shared-components-and-rules.md) | Reusable components, the locked-feature pattern, states, alerts, business rules |

**How each page is described:** Purpose → Access → Layout (top to bottom) → Functions (every button or control and what it does) → States (loading, empty, error, locked) → Links out.

---

## 1. The three shells (layouts)

| Shell | Used by | Structure |
|---|---|---|
| **Public shell** | Public pages | Top nav (logo · Rank Predictor · College Predictor · Pricing · FAQ · **Log in** / **Get started**), content, footer (About, Contact, Privacy, Terms, Refund policy, Disclaimer) |
| **Student shell** | `/app/*` | **Left sidebar** (desktop) or **bottom tab bar plus a "More" drawer** (mobile) · top bar (page title, global college search, 🔔 notifications bell with unread count, avatar menu) · content area |
| **Admin shell** | `/admin/*` | Left sidebar grouped into sections · top bar (breadcrumbs, "View as student" link, staff avatar menu) · content area. Desktop-first; usable on tablet |

### Student sidebar (in order)
```
🏠 Home
🎯 Predictors          ▸ Rank Predictor · College Predictor
🪑 Seat Status
🏛️ Colleges            ▸ Search · My Shortlist · Compare
📅 Applications
📣 Announcements
📚 Ebooks
▶️ Videos
🎥 Webinars
──────────
👤 Profile & Settings
💳 My Plan
```
Items the student's plan doesn't include still show, with a 🔒 icon. Clicking one opens the page in its **locked state**, which describes the feature and how to upgrade (see 04 §2). We never hide features: seeing them is what makes students upgrade.

**Mobile bottom bar:** Home · Predictors · Colleges · Updates (Announcements + Applications as tabs) · More.

### Admin sidebar (in order)
```
📊 Dashboard
── PEOPLE ──        Students · Staff (super admin) · Plans & Access (super admin edits; admin assigns)
── DATA ──          Colleges · Counsellings · Cutoffs · Seat Matrix · Marks vs Rank · Predictor Settings · Import History
── CONTENT ──       Announcements · Applications · Ebooks · Videos · Webinars
── SITE ──          Landing Content · FAQs · Email Templates · Settings (super admin)
```

---

## 2. Every route

Access key: **V** visitor · **F** Free · **P** Predictor plan · **C** Companion · **A** Admin · **S** Super admin. 🔒 = opens in its locked state for that role.

### Public
| Route | Page | V | Logged-in student |
|---|---|:-:|---|
| `/` | Landing | ✅ | Redirects to `/app` (with a "Go to dashboard" banner if they arrived from a link) |
| `/rank-predictor` | Free rank predictor | ✅ | ✅ (result is also saved to their profile) |
| `/college-predictor` | College predictor form → login wall | form only | Redirects to `/app/predictors/college` |
| `/pricing` | Plans & comparison | ✅ | ✅ (shows "Current plan" on theirs) |
| `/login` · `/signup` | Auth | ✅ | Redirect to `/app` |
| `/verify-email` | Email code or link screen | ✅ | — |
| `/forgot-password` · `/reset-password` | Password reset (email accounts only) | ✅ | — |
| `/privacy` `/terms` `/refund` `/disclaimer` `/contact` | Static pages | ✅ | ✅ |

### Student (`/app`)
| Route | Page | F | P | C |
|---|---|:-:|:-:|:-:|
| `/app/onboarding` | First-login profile wizard | ✅ | ✅ | ✅ |
| `/app` | Home | ✅ (cut down) | ✅ | ✅ |
| `/app/predictors/rank` | Rank predictor | ✅ | ✅ | ✅ |
| `/app/predictors/college` | College predictor (form + results) | partial (AIQ, top 5 per chance group) | ✅ | ✅ |
| `/app/predictors/history` | Saved predictions | ✅ | ✅ | ✅ |
| `/app/seat-status` | Seat counts + cutoff explorer | 🔒 | ✅ | ✅ |
| `/app/colleges` | College search / directory | ✅ basic | ✅ | ✅ |
| `/app/colleges/[slug]` | College detail | basic tabs | ✅ | ✅ |
| `/app/shortlist` | My Shortlist | 🔒 | ✅ | ✅ |
| `/app/compare` | Compare (up to 4) | 🔒 | ✅ | ✅ |
| `/app/applications` | Applications & deadlines | ✅ | ✅ | ✅ |
| `/app/announcements` | Announcements feed | ✅ | ✅ | ✅ |
| `/app/ebooks` | Ebook library | samples only | 🔒 (samples) | ✅ |
| `/app/ebooks/[slug]` | Ebook reader | per item | per item | ✅ |
| `/app/videos` | Videos & playlists | free-tagged | free-tagged | ✅ |
| `/app/videos/[id]` · `/app/videos/playlist/[id]` | Player | per item | per item | ✅ |
| `/app/webinars` · `/app/webinars/[id]` | Webinars | 🔒 | 🔒 | ✅ |
| `/app/notifications` | All notifications | ✅ | ✅ | ✅ |
| `/app/profile` | Profile & settings | ✅ | ✅ | ✅ |
| `/app/plan` | My plan / upgrade | ✅ | ✅ | ✅ |

### Admin (`/admin`)
| Route | Page | A | S |
|---|---|:-:|:-:|
| `/admin` | Dashboard | ✅ | ✅ |
| `/admin/students` · `/admin/students/[id]` | Student list / detail | ✅ | ✅ |
| `/admin/staff` | Staff accounts | — | ✅ |
| `/admin/plans` | Plans & feature access | view | ✅ |
| `/admin/plans/assign` | Bulk plan assignment | ✅ | ✅ |
| `/admin/colleges` · `/new` · `/[id]` | College master | ✅ | ✅ |
| `/admin/counsellings` · `/[id]` | Counsellings, rounds, seat types | ✅ | ✅ |
| `/admin/data/cutoffs` | Cutoff data (browse + import) | ✅ | ✅ |
| `/admin/data/seat-matrix` | Seat matrix (browse + import) | ✅ | ✅ |
| `/admin/data/marks-rank` | Marks vs rank tables | ✅ | ✅ |
| `/admin/data/imports` · `/[id]` | Import history, preview & publish | ✅ | ✅ |
| `/admin/predictor-settings` | Chance thresholds, years used | view | ✅ |
| `/admin/announcements` · `/new` · `/[id]` | Announcements | ✅ | ✅ |
| `/admin/applications` · `/new` · `/[id]` | Applications | ✅ | ✅ |
| `/admin/ebooks` · `/new` · `/[id]` | Ebooks | ✅ | ✅ |
| `/admin/videos` · `/new` · `/[id]` | Videos & playlists | ✅ | ✅ |
| `/admin/webinars` · `/new` · `/[id]` | Webinars | ✅ | ✅ |
| `/admin/site/landing` · `/admin/site/faqs` | Public site content | ✅ | ✅ |
| `/admin/site/emails` | Email templates | view | ✅ |
| `/admin/settings` | Global settings, audit log | — | ✅ |

---

## 3. Main journeys

### 3.1 Visitor → paying student
```mermaid
flowchart LR
  L[Landing /] -->|Try rank predictor| RP[/rank-predictor/]
  L -->|Get started| SU[/signup/]
  RP -->|Result shown: rank range| CTA{"See your colleges"}
  CTA --> SU
  CP[/college-predictor/] -->|Fills form → Predict| WALL[Login wall: sign up to see colleges]
  WALL --> SU
  SU -->|Google or email + code| OB[/app/onboarding/]
  OB -->|Prefilled from the predictor they just used| H[/app Home, Free plan/]
  H -->|Clicks 🔒 feature| LOCK[Locked state → Upgrade]
  LOCK --> PLAN[/app/plan/]
  PLAN -->|Request upgrade| REQ[Request sent to admin]
  REQ -->|Admin assigns plan| H2[Home, full access + email 'Plan activated']
```
> **Inputs carry over:** whatever a visitor enters in a public predictor (score, rank, category…) is kept through sign-up and pre-fills onboarding and the predictor. The visitor never types the same thing twice.

### 3.2 Daily check-in (Companion student)
```mermaid
flowchart LR
  E[Email alert: 'UP counselling registration open'] --> AN[/app/announcements/:id highlighted/]
  H[/app Home/] --> AN
  AN -->|Official link| EXT[Official site, new tab]
  H -->|Closing soon card| AP[/app/applications/]
  AP -->|Add to my deadlines| H
```

### 3.3 College research
```mermaid
flowchart LR
  CPR[College predictor results] -->|☆ Shortlist| SL[/app/shortlist/]
  SS[Seat status → cutoff explorer] -->|☆ Shortlist| SL
  CS[College search] -->|Open| CD[/app/colleges/:slug/]
  CPR -->|Open college| CD
  CD -->|☆ / + Compare| SL
  SL -->|Select 2–4 → Compare| CMP[/app/compare/]
  CMP -->|Open college| CD
```

### 3.4 Admin data loop
```mermaid
flowchart LR
  T[Download Excel template] --> FILL[Fill from official PDF]
  FILL --> UP[Upload on Cutoffs / Seat matrix / Marks-rank]
  UP --> PRE[Import preview: rows OK / warnings / errors]
  PRE -->|Fix & re-upload| UP
  PRE -->|Publish| LIVE[Data live → predictors, seat status, college pages update]
  LIVE -->|Optional| NOTIFY[Announcement: 'Round 2 cutoffs added']
  LIVE -->|Mistake?| ROLL[Import history → Roll back]
```

### 3.5 Admin content loop
```mermaid
flowchart LR
  N[New announcement / application] --> F[Form: title, tags, link, dates, plans]
  F -->|Save draft| D[Draft]
  F -->|Publish ✓ Notify students| P[Published]
  P --> FEED[Students' feed + 🔔 badge]
  P --> MAIL[Email to students whose preferred states match]
```

### 3.6 Plan assignment (no checkout in MVP)
```mermaid
flowchart LR
  S1[Student clicks 'Request upgrade' on /app/plan] --> Q[Admin dashboard: 'Upgrade requests' queue]
  S2[Payment received offline / batch list] --> BA[/admin/plans/assign: paste emails/]
  Q --> SD[/admin/students/:id → Assign plan/]
  SD --> ACT[Plan active until expiry date]
  BA --> ACT
  ACT --> EM[Email 'Your Companion plan is active']
  ACT -->|7 days before expiry| WARN[Reminder email + banner]
  ACT -->|Expiry| DOWN[Back to Free, data kept]
```

---

## 4. Redirect & guard rules

| Situation | What happens |
|---|---|
| Not logged in, opens `/app/*` | → `/login?next=<that page>`. After login, back to that page |
| Logged in, profile not complete | Any `/app/*` page → `/app/onboarding` (can skip once; then a reminder banner) |
| Student opens a 🔒 page | Page renders in its **locked state** (never a 404 or a redirect) |
| Student opens `/admin/*` | 404 (don't reveal the admin panel exists) |
| Admin opens a super-admin page | "You don't have access to this page" with a back link |
| Staff account opens `/app` | Allowed, using a "View as student" mode with a plan switcher (to check how locked states look) |
| Plan expires while student is using the app | On the next page load, a banner says "Your plan ended on [date]". Locked items show as 🔒 again. Shortlist and history are kept |
| Content unpublished while someone has it open | Reloading shows "This item is no longer available" + back link |

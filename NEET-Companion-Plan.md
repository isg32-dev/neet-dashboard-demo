# NEET Companion: Plan & Structure (Phase 1, conceptual)

> Built from three sources: the Careers360 walkthrough video (its captions), the `mbbs-companion` sales page, and the NEET rank and college predictor pages.
> No tech choices here. This covers **what** the product is, **how it is organised**, and **how the parts connect**.

---

## 1. What Careers360 has actually built

Their site looks huge because it mixes three different things on one page: **marketing**, **SEO articles**, and **the product**. Remove the first two and the product is small and easy to follow.

| Layer | What it is | Do we need it? |
|---|---|---|
| **Sales page** (`/mbbs-companion`) | Hero, stats, comparison table, 3 pricing plans, testimonials, FAQ | Yes, a simple version |
| **Free tools** (rank / college predictor pages) | A short form plus a long SEO article: marks-vs-rank tables, cutoffs, FAQs, news feed | Yes (tools). The SEO text is optional |
| **The paid Companion dashboard** (the screen shown in the video) | The real product | **Yes. This is the core** |
| Physical "Almanac" book | A printed guide shipped to the student's address | Optional. We could offer it as a downloadable ebook |

### What the video shows inside the paid dashboard
1. **Onboarding pop-up**: the student enters a shipping address for the Almanac book.
2. **Home / overview**
   - The student's **predicted NEET rank** (carried over if they used the rank predictor earlier)
   - **Predicted colleges**, split into chance buckets: **Good chance / May get (stray round) / Tough**, with a count in each
   - **Upcoming counselling schedule** card
   - **Closing applications** card (deadlines coming up soon)
   - **Latest announcements**: each item links straight to the official registration or notice page
3. **Ebooks**: state-wise PDFs covering rules, eligibility, reservation and quotas, and fees. Students view or download them.
4. **Webinars**: upcoming live sessions with experts (Q&A) and recordings of past ones, grouped by year.
5. **Seat Status**
   - All-India totals, then a **state-wise table** of colleges and seats (e.g. Maharashtra: 418 colleges, 36,876 seats)
   - **Seat allotment / cutoff explorer** with filters: Counselling (All India / a state) → Round (1, 2, 3, Special Stray, Stray, Stray 2) → Seat type (AIQ, Deemed, Central, ESIC, DU, AMU, NRI, AIIMS-NRI, Jamia-NRI) → PwD (Y/N) → Category
   - Result rows: college, **closing rank per year and round**, total seats, a **Shortlist** button
   - **My Shortlist** view. Clicking a college opens its **detail page** (about, fees, reviews)
6. **Applications Open**: lists of recently opened, closing soon, state counselling and All-India counselling applications, filterable by state. Each shows its open and close dates.
7. **Recommended tools**: Rank Predictor, College Predictor (All-India plus each state), College Compare, College Reviews.

### Extras the sales page adds
- Pricing tiers: **Predictor only (₹799)**, **Companion (₹999)**, **1-on-1 Counselling (₹14,999)**
- Marketing names for modules: *Mentor Connect* (webinars), *Seat Optimizer* (choice-list builder), *Peer Tracker* (how your rank compares with other users)
- Email and SMS updates, a document checklist, chat support

### The predictors
- **Rank predictor**: input is **NEET score only**, plus phone and email verified by OTP. Output is an **estimated All India Rank (as a range) and percentile**. Method: look the score up in previous years' **marks-vs-rank** tables and adjust for the number of candidates and exam difficulty.
- **College predictor**: input is **All India Rank, seat type/quota, PwD, category**, plus phone. Output is a list of colleges with an admission chance for each, based on **3+ years of closing ranks** by round, quota and category. There are separate predictors for All-India, each state, and AYUSH.

> Both predictors are simply **lookups against historical data that admins upload**. They are not real AI. That makes them easy for us to build, as long as the admin panel lets someone load the data.

---

## 2. Our product: 3 surfaces

```
┌──────────────────────┐   ┌─────────────────────────────┐   ┌──────────────────────┐
│  PUBLIC SITE         │   │  STUDENT DASHBOARD          │   │  ADMIN PANEL         │
│  (anyone)            │   │  (logged-in, plan-gated)    │   │  (staff only)        │
│                      │   │                             │   │                      │
│ • Landing / pricing  │──▶│ • Home overview             │◀──│ • Manage all content │
│ • Free rank predictor│   │ • Predictors (full)         │   │ • Manage data tables │
│ • Free college pred. │   │ • Seat status & cutoffs     │   │ • Manage users/plans │
│   (teaser results)   │   │ • Shortlist / compare       │   │ • Announcements      │
│ • Login / signup     │   │ • Applications & deadlines  │   │ • Analytics          │
│                      │   │ • Announcements             │   │                      │
│                      │   │ • Ebooks                    │   │                      │
│                      │   │ • Videos & playlists  ★new  │   │                      │
│                      │   │ • Webinars                  │   │                      │
│                      │   │ • Profile / settings        │   │                      │
└──────────────────────┘   └─────────────────────────────┘   └──────────────────────┘
                 ▲ every number, list and file the student sees comes from the admin panel ▲
```

---

## 3. Roles

| Role | Can do |
|---|---|
| **Visitor** | See the landing page and use the free predictors (limited results) |
| **Free student** | Account, saved predictions, limited dashboard |
| **Paid student** (per plan) | Full dashboard. Access to each feature depends on the plan |
| **Admin** | All content and data: ebooks, videos, webinars, announcements, applications, colleges, cutoff/seat/marks-rank uploads, assigning plans to users |
| **Super admin** | Everything, plus staff accounts, plan definitions and settings |

*(Separate Editor and Data-manager roles can be added later if the team grows.)*

> Access is decided **per feature**, not just "paid vs free". Example: the Predictor plan unlocks predictors only, while the Companion plan unlocks everything. Admins set this mapping.

---

## 4. Student dashboard: modules

| # | Module | What it does | Fed by (admin) |
|---|---|---|---|
| 1 | **Home** | Predicted rank, college chance buckets, upcoming schedule, closing deadlines, latest announcements, "continue watching" | Everything below |
| 2 | **Rank Predictor** | Score → rank range and percentile. Saved to the student's profile | Marks-vs-rank tables |
| 3 | **College Predictor** | Rank + category + quota + state + PwD → colleges in Good / May get / Tough buckets. Per counselling type (AIQ, each state, Deemed, Central, AYUSH*) | Cutoff data, college master |
| 4 | **Seat Status** | State-wise count of colleges and seats. Cutoff explorer with filters (counselling → round → seat type → PwD → category) | Seat matrix, cutoff data |
| 5 | **Colleges** | College detail page (about, fees, seats, cutoffs, location, type, reviews). **Shortlist** and **Compare** (side by side) | College master |
| 6 | **Applications & Deadlines** | Open / closing soon / upcoming, filtered by All India or state, with official links and dates | Applications |
| 7 | **Announcements** | Feed of news, each linking to the official page. Filter by state. Read/unread | Announcements |
| 8 | **Ebooks** | State-wise and topic-wise library. View or download | Ebooks |
| 9 | **Videos** ★ | YouTube **playlists** and single videos grouped by topic or state, played inside our page | Videos / playlists |
| 10 | **Webinars** | Upcoming (join link, reminder) and past recordings | Webinars |
| 11 | **Profile** | Score, rank, category, domicile state, PwD, preferred states, plan, notification preferences | User |

\* AYUSH, BDS and nursing can come later. Start with MBBS (and maybe BDS).

**Later (nice to have):** choice-list builder ("Seat Optimizer"), peer comparison ("Peer Tracker"), document checklist, college reviews written by students, a notifications centre (email / SMS / WhatsApp).

---

## 5. Admin panel: modules

| Admin module | Manages |
|---|---|
| **Dashboard** | Signups, paid users, predictor usage, popular content |
| **Users & accounts** | Search, view and edit students. Assign or extend plans. Block. Reset. Export |
| **Staff & roles** | Admin accounts and their permissions (editor / data manager / super admin) |
| **Plans & access** | Plans (name, price, validity) → which features each unlocks. **Assign or extend a plan for a user or a batch** (expiry date, note). Checkout and coupons come later |
| **Colleges** | College master: name, state, city, type (Govt/Private/Deemed/Central/AIIMS…), courses, fees, seats, images, about |
| **Counsellings** | Counselling bodies (MCC-AIQ, each state…), their rounds, and their seat types/quotas |
| **Cutoff data** | Upload closing ranks per **year × counselling × round × quota × category × PwD × college** (spreadsheet import) |
| **Seat matrix** | Seats per college, quota and category, per year (spreadsheet import) |
| **Marks-vs-rank** | Score→rank table per year, total candidates (spreadsheet import) |
| **Predictor settings** | Rules for the chance buckets (e.g. "Good" if student rank ≤ X% of closing rank), which years count and how much |
| **Applications** | Name, counselling or state, open and close dates, official link, status |
| **Announcements** | Title, state/counselling tag, link, date, pinned, publish/unpublish |
| **Ebooks** | Upload PDF, cover, category or state, which plans can see it |
| **Videos & playlists** | Paste a YouTube video or playlist link, give it a title, category, order and plan access |
| **Webinars** | Schedule, join link, recording link, speaker |
| **Site content** | Landing page text, FAQs, testimonials, pricing display |

Every content item has the same controls: **draft / published**, **which plans can see it**, **tags (state, counselling, topic)**, **display order**.

---

## 6. Core data (conceptual, not a database design)

```
User ──has── Profile (score, rank, category, state, PwD)
  │──has── Subscription ──of── Plan ──unlocks── Features
  │──has── Predictions (rank results, college results)
  └──has── Shortlist ──of── College

College ──belongs to── State
   └──has many── Cutoff rows (year, counselling, round, quota, category, PwD, closing rank)
   └──has many── Seat rows   (year, quota, category, seats)

Counselling (MCC-AIQ / State X) ──has── Rounds, Seat types
MarksRank table (year → score → rank)

Content: Announcement · Application · Ebook · Video/Playlist · Webinar
   └─ each tagged with: state, counselling, topic, plans allowed
```

**Key point:** the **College × Cutoff × Counselling** data drives Seat Status, the College Predictor, college pages, compare and the home-page buckets. Getting this structure right is the most important part of the project.

---

## 7. How the predictors work (logic only)

**Rank predictor**
1. The student enters a score.
2. Find that score in the last 2–3 years of marks-vs-rank tables.
3. Scale for this year's number of candidates (optional) → give a **rank range** (low to high) and a percentile.
4. Save it to the profile, which pre-fills the college predictor.

**College predictor**
1. Inputs: rank, category, PwD, domicile state, counselling (AIQ / state), course.
2. For each college and seat type the student is eligible for, get the past closing ranks for that category.
3. Compare the student's rank with those closing ranks:
   - **Good chance**: rank clearly better than the closing rank in round 1 or 2
   - **May get**: close to the closing rank, or only within it in later or stray rounds
   - **Tough**: worse than every past closing rank
4. Show the colleges grouped by bucket, with filters (state, type, fees) and Shortlist / Compare buttons.
5. The bucket thresholds are **set by admins** (Predictor settings).

**Free vs paid:** visitors see a teaser (e.g. the rank range and the top 5 colleges). Logged-in or paid students see the full list, every counselling and saved results.

---

## 8. Main flows

1. **Visitor → free predictor → teaser → sign up (Google/email) → request or get a plan from an admin → dashboard** (checkout replaces the admin step later)
2. **First login onboarding:** profile (score, category, domicile state, PwD, course MBBS/BDS) → home
3. **Daily use:** home → new announcement → official site; or → applications closing soon
4. **College research:** seat status / predictor → filter → shortlist → compare → college page
5. **Learning:** ebooks / videos / webinars by state or topic
6. **Admin content loop:** an editor posts an announcement or application → it appears instantly in the students' feed (optionally with a notification)
7. **Admin data loop:** a data manager uploads a new round's cutoff spreadsheet → predictors and seat status update automatically

---

## 9. Page list (sitemap)

**Public**
- `/` Landing (hero, features, pricing, FAQ, testimonials)
- `/rank-predictor` · `/college-predictor` (free versions)
- `/login` · `/signup` · `/forgot-password`
- `/pricing` (or a section of the landing page) · `/checkout`

**Student** (`/app/...`)
- `home` · `profile` · `onboarding`
- `rank-predictor` · `college-predictor` (+ `/college-predictor/:counselling`)
- `seat-status` · `cutoffs`
- `colleges/:id` · `shortlist` · `compare`
- `applications` · `announcements`
- `ebooks` · `videos` (+ `/videos/playlist/:id`) · `webinars`

**Admin** (`/admin/...`)
- `dashboard`
- `users` · `staff` · `plans`
- `colleges` · `counsellings` · `cutoffs` · `seat-matrix` · `marks-rank` · `predictor-settings`
- `applications` · `announcements` · `ebooks` · `videos` · `webinars`
- `site-content` · `settings`

---

## 10. Suggested build order

| Phase | Scope |
|---|---|
| **MVP** | Google/email accounts and roles, plans assigned by admins with plan-based access, admin panel for colleges, cutoffs, seat matrix and marks-rank (MBBS + BDS, 3 years), rank predictor, AIQ + 5-state college predictors, home, announcements, applications, ebooks, videos |
| **v1** | Seat status explorer, shortlist and compare, webinars, online checkout and payments, more states |
| **v2** | Notifications (email/SMS/WhatsApp), reviews, choice-list builder, peer tracker, analytics |

---

## 11. Decisions (settled)

| # | Topic | Decision | What it changes |
|---|---|---|---|
| 1 | **Data source** | Official MCC and state counselling PDFs, **last 3 years**, entered by our team | The admin import tools (cutoffs, seat matrix, marks-vs-rank) are MVP-critical. Spreadsheet templates plus a validation preview before publishing |
| 2 | **Counsellings at launch** | **MCC AIQ + 5 states** (proposed: UP, Maharashtra, Karnataka, Rajasthan, Tamil Nadu; to be confirmed) | Counselling master starts with 6 entries. State college predictors are in the MVP for these 5. Other states are added later through the admin panel, with no rebuild |
| 3 | **Courses** | **MBBS + BDS** | Every college, cutoff and seat row carries a course field. Predictors and seat status get a course filter. AYUSH later |
| 4 | **Monetisation** | **Paid plans, assigned manually by admins.** No checkout in the MVP | "Plans & access" in the MVP has no payment gateway. Admins grant or extend a plan per user (or in bulk), with an expiry date and a note (e.g. "paid offline"). Checkout moves to v1/v2 |
| 5 | **Physical book** | **Ebook only** | No address pop-up and no shipping. The "Almanac" is a pinned ebook in the library |
| 6 | **Login** | **Google sign-in + email** (no phone OTP) | Sign-up with Google or with email (and a verification link or code). Free predictors on the public site ask for login or email instead of phone OTP. Phone stays an optional profile field |
| 7 | **Language** | **English only** | No translation layer needed |
| 8 | **Videos** | **Our channel + curated videos from other creators** | Each video or playlist has a source (ours / curated), topic and state tags, and plan access. Curated items are embedded YouTube links (we don't host or re-upload them) |

### Interview round 2 (settled)

| # | Topic | Decision | What it changes |
|---|---|---|---|
| 9 | **The 5 states** | **Uttar Pradesh, Maharashtra, Karnataka, Rajasthan, Tamil Nadu** | Seed the counselling master with these, plus MCC AIQ |
| 10 | **Plans** | **Free / Predictor / Companion** | See the access table below |
| 11 | **Logged-out teaser** | **Rank only.** College results need an account | The public rank predictor shows the full rank range. The public college predictor form leads to a login wall before results |
| 12 | **Alerts** | **In-app + email** | Unread badges in the dashboard, plus email alerts or digests filtered by each student's preferred states. Students set their preferences in their profile. Admin gets a "notify students" checkbox on announcements and applications |
| 13 | **Admin team** | **Small team (2–5), shared roles** | Two staff roles are enough: **Admin** (all content and data) and **Super admin** (adds staff, plans and settings). Editor and data-manager roles can be split out later |
| 14 | **Student data visibility** | **Admins can view, not edit** | The admin user page shows the student's profile, saved predictions and shortlist (read-only) |
| 15 | **Reviews** | **v2** | College pages launch without reviews |
| 16 | **Name** | **"NEET Companion" stays the working name** | Branding is decided in the design phase |

### Plan → feature access (draft)

| Feature | Visitor | Free | Predictor | Companion |
|---|:-:|:-:|:-:|:-:|
| Rank predictor | ✅ | ✅ (saved) | ✅ | ✅ |
| College predictor results | ❌ | Top 5 per chance group, AIQ only | ✅ Full, AIQ + 5 states | ✅ Full |
| Seat status / cutoff explorer | ❌ | ❌ | ✅ | ✅ |
| Shortlist & compare | ❌ | ❌ | ✅ | ✅ |
| College pages | Basic | Basic | Full | Full |
| Announcements & applications | ❌ | ✅ (in-app) | ✅ | ✅ + email alerts |
| Ebooks | ❌ | 1–2 sample ebooks | ❌ | ✅ |
| Videos | ❌ | Free-tagged videos | Free-tagged videos | ✅ All |
| Webinars | ❌ | ❌ | ❌ | ✅ |

*The ✅/❌ cells are a starting proposal. Admins can change them in Plans & access.*

---

## 12. Next phase (design): ✅ drafted in [design/](design/00-flow-and-navigation.md)
For each page in §9: its purpose, components, every action and its result, empty, loading and error states, what each role sees, and the page-to-page flow diagram. Start with **Home**, the **College Predictor** and the **Admin Cutoffs upload**, because everything else reuses their patterns.

## 13. Tech stack: ✅ picked in [design/05-tech-stack.md](design/05-tech-stack.md)
Next.js 16 + shadcn/ui (themed with the AI Compass tokens from `../ai-dashboard`) on Vercel (`sin1`), Neon Postgres (Singapore) with Prisma 7 and Neon Auth, Cloudinary for images and locked ebook PDFs, Resend for email, Vercel Cron for digests and reminders, exceljs for cutoff imports, YouTube Data API for playlists.

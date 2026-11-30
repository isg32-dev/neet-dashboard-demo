# 03 · Admin panel (`/admin`)

Shell: **Admin shell** (see [00](00-flow-and-navigation.md) §1). Roles: **A** Admin · **S** Super admin (decision: small team, shared roles).

**Shared patterns (used on every content page)**
- **List page:** search · filters · sortable table · checkbox column for bulk actions (Publish / Unpublish / Delete / Change tags) · **+ New** button · pagination · status chips (Draft / Scheduled / Published / Archived).
- **Edit page:** form on the left · **live preview** on the right (shows how a student sees it) · sticky footer with **Save draft** · **Publish** (or **Schedule** with a date and time) · **Unpublish** · **Delete** (soft delete; it can be restored from the "Trash" filter for 30 days).
- **Common fields on every content item:** Tags: counselling/state (multi), topic (multi), course (MBBS/BDS/both) · **Visible to plans** (checkboxes: Free / Predictor / Companion) · Display order · Pinned (yes/no).
- **Audit:** every create, edit, publish and delete is logged with who did it and when (shown at the bottom of each edit page; the full log is in Settings).
- **Unsaved changes** warning; autosave of drafts every 30 s.

---

## A1 · Dashboard `/admin`
**Cards (top row):** Total students · New this week · Paid (P / C split) · Plans expiring in 7 days · Pending **upgrade requests** · Unread **contact messages**.
**Panels**
1. **Upgrade requests queue:** student, requested plan, contact preference, message, date · **Assign** (opens the assign drawer, see A2) · **Dismiss** (with a reason).
2. **Data health:** for each counselling × course: whether cutoff data exists for the last 3 years and rounds (✅ or ⚠️ missing), and when it was last updated. Clicking a cell → the matching Cutoffs view.
3. **Content needing attention:** applications whose end date has passed but are still "Open" · broken YouTube links · drafts older than 7 days.
4. **Usage (last 30 days):** predictions run · most viewed colleges · top announcements by clicks · ebook opens · video plays.
5. **Contact messages** (from `/contact`): list · mark handled · reply (opens an email to them).

---

## A2 · Students `/admin/students`
**List:** search (name, email, phone) · filters: plan, expiry (within 7 / 30 days, expired), domicile state, category, NEET year, sign-up date, sign-in method, blocked · columns: name, email, plan, expiry, state, rank, last active, joined.
**Bulk actions:** Assign / extend plan · Send email (from a template) · Export CSV · Block.

### Student detail `/admin/students/[id]`
| Section | Content | Actions |
|---|---|---|
| Header | Name, email, sign-in method, joined, last active, status | **Block / Unblock** · **Send password reset** (email accounts) · **View as this student** (read-only, logged) |
| Plan | Current plan, start, expiry, who assigned it, note | **Assign plan** drawer: plan · start date (default today) · expiry (date or "plan default") · note ("Paid ₹999 via UPI, ref …") · ✓ Send activation email → Save. **Extend** · **Revoke** (with a reason) |
| Plan history | Every change with who, when, note | — |
| Profile | All their profile fields | Read-only (decision) |
| Predictions | Rank and college prediction history (inputs + result summary) | Read-only |
| Shortlist | Ordered list + notes | Read-only |
| Requests & messages | Upgrade requests, contact messages | Mark handled |

---

## A3 · Staff `/admin/staff` (S only)
List: name, email, role (Admin / Super admin), last active, status. **Invite staff** (email + role → an invite email; they sign in with Google or email) · change role · deactivate. A super admin can't remove themselves, and there must always be at least one super admin.

## A4 · Plans & access `/admin/plans`
**A: view only · S: edit.**
1. **Plans table:** Free / Predictor / Companion (plans can be added later). Fields: name, short description, display price (text, e.g. "₹999"), default validity (a number of days *or* a fixed end date, e.g. 31 Dec 2027), visible on the pricing page (Y/N), order, bullet points shown on the pricing card.
2. **Feature access matrix:** rows = features (from the list in the plan doc, plus limits like "College predictor: number of results shown"), columns = plans. Cells are a ✅ / ❌ checkbox, or a number or option for limits (e.g. Free: "Top 5 per chance group", "AIQ only"). **Save** shows a confirmation that lists the changes ("Free loses: Ebooks samples").
3. Changes apply to everyone on that plan straight away.

### A4b · Bulk assign `/admin/plans/assign`
Paste emails (one per line) or upload a CSV → choose plan, start, expiry, note → **Preview** (matched accounts ✅ / emails with no account ⚠️, with the option to send them an invite) → **Assign**.

---

## A5 · Colleges `/admin/colleges`
**List:** search · filters: state, type, course, has-cutoffs (Y/N), published · columns: name, city, state, type, MBBS seats, BDS seats, cutoffs ✅/⚠️, updated.
**Actions:** + New · **Import colleges (Excel)** · Export · bulk publish.

### College edit `/admin/colleges/[id]`
| Group | Fields |
|---|---|
| Identity | Name, short name/aliases (e.g. "MAMC", used in search), slug, **college code** (the official MCC or state code, used to match imports), logo, photos |
| Location | State, city, address, map link |
| Classification | Type (Govt / Private / Deemed / Central University / AIIMS / JIPMER / ESIC / AFMC…), courses offered (MBBS/BDS), established year, affiliated university, NIRF rank (optional) |
| Fees | One row per quota (Govt / Management / NRI / Deemed…): tuition per year, hostel, other, bond amount and years, stipend. Plus the year these fees apply to |
| Facts | Total beds, hostel available, website, phone, email |
| About | Rich text |
| Data (read-only panels) | Seat matrix rows and cutoff rows linked to this college, with links to edit them in Data |

**Rules:** the college code must be unique per counselling. Imports match on code first, then on exact name, otherwise the row goes to the "unmatched" list in the import preview.

---

## A6 · Counsellings `/admin/counsellings`
**Purpose:** sets up which counsellings exist and what each one's rounds, seat types and categories are. The filters students see in S3 and S4 come from here.
**List:** MCC AIQ, UP, Maharashtra, Karnataka, Rajasthan, Tamil Nadu (seeded) · + New (a new state later).
**Edit:**
- Name, short code, level (All India / State), state, official website, active (Y/N), courses.
- **Rounds** (ordered list): R1, R2, R3, Special stray, Stray, Stray 2… Each round has a name and an order. Rounds can differ by year.
- **Seat types / quotas** (list): e.g. for AIQ: AIQ 15%, Deemed, Central Univ (DU/BHU/AMU/Jamia), ESIC IP, AIIMS, JIPMER, NRI… Each has a name and code and "requires domicile? Y/N".
- **Categories used** (General, EWS, OBC-NCL, SC, ST, plus state-specific ones), each with a PwD variant (yes/no).
- **Eligibility notes:** who can apply, shown under the counselling picker in the predictor.

---

## A7 · Data: Cutoffs `/admin/data/cutoffs`
**Purpose:** closing ranks. These feed the college predictor, the seat status explorer and the college pages.
**Browse view:** filters: counselling · year · round · course · seat type · category · PwD · college · columns: college, quota, category, PwD, opening rank, **closing rank**, round, year, source, import batch. Rows can be edited inline (the change is logged), with a bulk delete.
**Import (the main way data gets in):**
1. **Download template** (an Excel file; its columns depend on the chosen counselling: college code, college name, course, seat type, category, PwD, opening rank, closing rank).
2. Choose **counselling, year, round, course** (applies to the whole file), plus a source note ("MCC R2 2026 result PDF").
3. **Upload** → the **Import preview** (A10).

## A8 · Data: Seat matrix `/admin/data/seat-matrix`
The same as A7, but the rows are: college, course, seat type, category, PwD, **seats**, year. These feed the S4 totals, the college Seats tab and the "seats in quota" numbers in predictor results.

## A9 · Data: Marks vs rank `/admin/data/marks-rank`
Per year: total candidates, qualifying cutoffs per category, and the table of **score → All India rank** (import from Excel or edit inline). A chart shows the curve for each year, overlaid. Toggle: "Use this year in the rank predictor".

## A10 · Imports `/admin/data/imports` and preview `/[id]`
**History list:** type (cutoffs / seats / marks-rank / colleges), counselling, year, round, rows, uploaded by, date, status (Preview / Published / Rolled back).
**Preview page:**
- Summary: **1,204 rows · 1,180 ✅ valid · 18 ⚠️ warnings · 6 ❌ errors**.
- Tabs: Errors (must be fixed: missing college, rank not a number, unknown category) · Warnings (can be published anyway: closing rank < opening rank, more than ±50% change from last year, duplicate rows) · Unmatched colleges (**Match** to an existing college or **Create** a new one) · Valid rows.
- "This will **replace** existing data for MCC AIQ · 2026 · R2 · MBBS (1,150 rows)" or "**add** new data".
- Actions: **Publish** (blocked while there are errors) · **Download error report** · **Discard**.
- After publishing: **Roll back** restores the data exactly as it was before.

## A11 · Predictor settings `/admin/predictor-settings` (A view · S edit)
- **Years used** in the college predictor (e.g. 2024, 2025, 2026) and the weight of each (default: latest = 50%, previous = 30%, oldest = 20%).
- **Chance thresholds** (see 04 §6.2): Good if the student's rank ≤ X% of the weighted closing rank (default 90%) · May get up to Y% (default 115%) or within a stray-round closing rank · otherwise Tough.
- **Rank predictor:** years used, margin of the ± range.
- **Test panel:** enter a sample profile → see the results the algorithm gives, before saving. Saving logs the change.

---

## A12 · Announcements `/admin/announcements`
**Fields:** title · summary (≤200 characters, shown on cards) · full text (rich text) · category (Notice / Result / Schedule change / Seat matrix / General) · official link · attachments (PDF) · tags (counselling/state, course) · visible to plans · pinned · publish now / schedule · ✓ **Notify students** (sends an in-app notification plus email to students who chose those states and "Instant"; the rest get it in the daily digest).
**List columns:** title, tags, status, published at, views, link clicks, notified (Y/N).
**Rule:** the notification is sent once, on the first publish. Editing later doesn't send it again unless "Re-notify" is ticked.

## A13 · Applications `/admin/applications`
**Fields:** title · counselling · course · type (Registration / Choice filling / Result / Reporting / Document verification / Schedule / Other) · **start date and time** · **end date and time** (optional for results) · official link · note · visible to plans · ✓ Notify on publish.
**Status is automatic:** Upcoming (before start) → Open → Closing soon (≤7 days to the end) → Closed (after the end). Admin can override it to "Extended" with a new end date, which notifies students who set "Remind me".
**Shortcut:** **Duplicate** (e.g. copy R1 Registration → R2 and change the dates).

## A14 · Ebooks `/admin/ebooks`
**Fields:** title · cover image (auto-made from page 1 if none is uploaded) · PDF upload (max size TBD) · description · topic · state tags · course · visible to plans (+ "free sample" flag) · **Allow download** (Y/N) · version note ("Updated with 2026 fees"). Replacing the PDF keeps the same link, and the "New/Updated" badge shows again.
**List columns:** title, tags, plans, opens, downloads, updated.

## A15 · Videos & playlists `/admin/videos`
**Add a video:** paste a YouTube URL → the title, thumbnail, duration and channel are fetched automatically (all editable) → source (**Ours** / **Curated**) · our own notes/description · topic · state tags · visible to plans (+ "free" flag) · order.
**Add a playlist:** paste a YouTube playlist URL → its videos are imported in order · or build a **custom playlist** by picking videos already in the library and dragging them into order · title, cover, tags, plans.
**Sync:** "Re-sync from YouTube" button (for a playlist that gets new videos) · a weekly automatic check flags videos that were removed or made private.
**List columns:** thumbnail, title, source, channel, tags, plans, plays, status (OK / ⚠️ unavailable).

## A16 · Webinars `/admin/webinars`
**Fields:** title · description · speaker (name, photo, bio) · date and time · duration · join link (Zoom/Meet/YouTube Live) · status (Scheduled / Live / Ended) · recording URL (YouTube, added after it ends) · slides (PDF) · visible to plans · ✓ Notify (on publish + reminder 1 hour before).
**After it ends:** the "Add recording" prompt shows on the dashboard until it's filled in.

---

## A17 · Site content
- **Landing** `/admin/site/landing`: edit the hero text, stats, feature cards, "how it works", counselling badges, testimonials (name, photo, text, college, order, visible), the final CTA.
- **FAQs** `/admin/site/faqs`: question, answer, page (Landing / Rank predictor / College predictor / Pricing), order.
- **Static pages:** privacy, terms, refund, disclaimer, contact (rich text).
- **Empty-state texts:** the "nothing open right now" messages and similar.
- **Email templates** `/admin/site/emails` (S edits): verify email, welcome, plan activated, plan expiring, plan expired, announcement alert, deadline reminder, daily digest, webinar reminder, password reset. Each has a subject, a body with placeholders ({{name}}, {{plan}}, {{expiry}}…) and **Send test to me**.

## A18 · Settings `/admin/settings` (S only)
Site name, logo, support email and phone · current NEET year / counselling season (sets the defaults everywhere) · daily digest send time · default plan validity · maintenance banner (text + on/off) · **Audit log** (filterable by staff member, entity, action, date; exportable).

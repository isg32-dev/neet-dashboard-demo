# 02 · Student dashboard (`/app`)

Shell: **Student shell** (see [00](00-flow-and-navigation.md) §1). Plan key: **F** Free · **P** Predictor · **C** Companion. The locked state for each page is defined in [04](04-shared-components-and-rules.md) §2.

**Top bar (every page)**
| Control | Does |
|---|---|
| Global search | Type-ahead over colleges (name, city, state), ebooks, videos and announcements. Results are grouped by type. Enter → `/app/colleges?q=` |
| 🔔 Bell | Dropdown with the latest 10 notifications (unread ones are bold) + "Mark all read" + "See all" → `/app/notifications` |
| Avatar menu | Profile · My plan · Help/Contact · Log out |
| Plan chip | "Free" / "Predictor" / "Companion · till 31 Dec". Clicking → `/app/plan` |

---

## S0 · Onboarding `/app/onboarding`
**Purpose:** collect the profile details that make predictions and alerts personal. Shown on first login.
**Layout:** a 3-step wizard with a progress bar. Anything the student entered in a public predictor is pre-filled.

| Step | Fields |
|---|---|
| 1 · About your NEET | NEET year (default: current), NEET score (or "I don't know yet"), All India Rank (optional; "Not out yet" toggle), Course interest (MBBS / BDS / both) |
| 2 · Eligibility | Category (General / EWS / OBC-NCL / SC / ST), PwD (No / Yes), Domicile state (dropdown, all states), Gender (needed for some state quotas) |
| 3 · Preferences | Preferred counselling states (multi-select, includes "All India"), Email alerts: Instant / Daily digest / Off, Phone (optional, "for support only") |

**Functions:** **Next** / **Back** · **Skip for now** (only allowed once; Home then shows a "Complete your profile" banner) · **Finish** → saves → `/app`. If they have a score but no rank, the rank is estimated automatically and marked "estimated".

---

## S1 · Home `/app`
**Purpose:** a single screen that answers: "Where do I stand, and what do I need to do now?"
**Access:** all plans. Blocks a plan doesn't include show as compact locked cards.

**Layout (desktop: 2 columns; mobile: stacked in this order)**
1. **Greeting + profile summary strip:** "Hi Aarav 👋 · Score 612 · Rank ~9,800 (estimated) · OBC-NCL · Domicile UP". An **Edit** link goes to the profile.
   - If the profile is incomplete → a yellow banner: "Add your rank to get college predictions" → onboarding.
   - If the plan expires in ≤7 days → a banner: "Your Companion plan ends on 31 Dec" → My plan.
2. **My rank card:** the rank range, the percentile and the date it was predicted. Buttons: **Re-predict** → S2 · **Enter actual rank** (once results are out).
3. **My college chances card** (from the latest college prediction for their default counselling):
   - Three numbers with colour bars: **Good: 24 · May get: 31 · Tough: 58**. Clicking a number → S3 results filtered to that group.
   - A switch for the counselling (AIQ / their domicile state / other preferred states).
   - **F:** AIQ only; numbers show, plus a "see the full list" upsell.
   - No prediction yet → "Predict my colleges" button.
4. **Deadlines card:** the next 5 dates from Applications that match their preferred counsellings, sorted by date. Each shows a countdown ("closes in 2 days", red when ≤3 days) → S7. Shows "No upcoming deadlines" when empty.
5. **Counselling schedule card:** the current round per counselling they follow (e.g. "MCC AIQ: Round 2 choice filling · 12–16 Aug"). Data comes from Applications items of type *schedule*.
6. **Latest announcements:** 5 items (unread dot, state tag, date) → S8 / the official link. "View all".
7. **Continue learning** (C): the last opened ebook or video and a new webinar. F/P: 2 free videos.
8. **My shortlist preview** (P/C): the top 5 shortlisted colleges with their chance badge → S6.

**Functions:** every card header has a "View all" link to its page. The cards are fixed (not customisable) in v1.
**Empty / first-visit state:** a checklist card replaces 3–8 until they're done: ☐ Complete profile ☐ Predict rank ☐ Predict colleges ☐ Shortlist 3 colleges ☐ Choose alert states.

---

## S2 · Rank predictor `/app/predictors/rank`
Same as the public P2 ([01](01-public-pages.md)), with these differences:
- The inputs are pre-filled from the profile.
- The result is **saved automatically** to history and updates the "My rank" card on Home.
- An extra button: **Use this rank for college prediction** → S3 pre-filled.
- **Enter my actual rank** field (after NEET results come out). Saving it sets the profile rank to "official", and from then on every college prediction uses it.

---

## S3 · College predictor `/app/predictors/college`
**Purpose:** the core paid feature. Rank + eligibility → colleges grouped by chance.
**Access:** F = MCC AIQ only, top 5 colleges per chance group, the rest blurred behind an upsell · P/C = everything.

**Layout**
1. **Input panel** (collapsible once there are results; pre-filled from the profile):
   - Rank (or a score that gets converted) · Course (MBBS/BDS) · **Counselling** (MCC AIQ / UP / MH / KA / RJ / TN; the states P/C only) · Category · PwD · Domicile state · Gender (if the chosen state's rules need it)
   - Under the counselling: an info line explaining the quotas included, e.g. AIQ: "15% All India Quota in govt colleges, Deemed, Central (DU/BHU/AMU…), ESIC, AIIMS & JIPMER".
   - **Predict** button.
2. **Summary bar:** "Showing 113 colleges for Rank 9,800 · OBC-NCL · MCC AIQ · MBBS", with three tabs: **Good (24) · May get (31) · Tough (58)**.
3. **Filter bar:** State (multi) · College type (Govt / Private / Deemed / Central / AIIMS / ESIC…) · Quota / seat type · Max annual fee (slider) · Search by name. Sort: Best chance · Closing rank · Fee (low → high) · Name.
4. **Results list** (cards on mobile, a table on desktop). Each row shows:
   - College name, city and state, type badge
   - **Chance badge** (Good / May get / Tough) + the reason in one line, e.g. "2025 R2 closing rank 11,240 for OBC"
   - Closing rank for the last 3 years (the latest round they reached, or R1 if they're within the R1 closing rank)
   - Annual tuition fee, total seats in this quota
   - Actions: **☆ Shortlist** · **+ Compare** · **Open** (→ S5)
5. **Disclaimer footer:** "Predictions are based on official past cutoffs and may change this year."

**Functions**
| Control | Does |
|---|---|
| Predict | Runs the calculation (04 §6.2) → saves to history (only the inputs and counts, not the whole list) → updates the Home card |
| Group tab | Switches the list. Each group keeps its own scroll position |
| Filters / sort | Apply instantly. Saved in the URL so the view can be shared or bookmarked |
| ☆ Shortlist | Toggles. A toast appears: "Added to shortlist · View". F → locked prompt |
| + Compare | Adds to the compare tray (bottom bar, max 4). The tray has a **Compare now** button → S6b |
| Expand a row | Shows a mini table: closing rank per round (R1, R2, R3, stray) for each of the 3 years, for their category |
| Download PDF (C) | A report of the current results |
| Upsell row (F) | "**89 more colleges** match your rank → Upgrade" |

**States:** no rank → a prompt to enter a rank or score. No data for the chosen counselling/course → "Cutoffs for this counselling aren't available yet". Zero colleges in every group → "No matches. Try a different course or counselling."

---

## S3b · Prediction history `/app/predictors/history`
A list of past rank and college predictions (date, inputs, result summary). Clicking one re-runs it with those inputs (on current data). Each can be deleted.

---

## S4 · Seat status `/app/seat-status`
**Purpose:** "How many seats exist, and what did each college close at?" This is the seat-status screen from the reference video.
**Access:** P/C. F = locked state (with a real totals strip as a teaser).

**Layout**
1. **Year selector** (default: latest) · **Course** (MBBS / BDS).
2. **All-India totals strip:** total colleges · total seats · Govt seats · Private seats · Deemed/Central seats.
3. **State-wise table:** State · Colleges · Total seats · Govt · Private · AIQ share. Sortable. Clicking a state filters part 4 to it.
4. **Cutoff explorer** (the main tool)
   - Filters, in this order: **Counselling** → **Round** (R1, R2, R3, Special stray, Stray…, the options depend on the counselling) → **Seat type / quota** (depends on the counselling: AIQ, Deemed, Central, ESIC, DU, AMU, BHU, NRI, IP… for AIQ; state quota, management, NRI… for states) → **PwD** → **Category** → **Apply**
   - Results table: College · State · Type · Closing rank (for the selected year and round) · Same round in the previous 2 years · Seats in this quota · ☆ Shortlist
   - Toggle: "Show only colleges where I have a chance" (uses their rank)
   - Pagination (25 per page) + "Download CSV" (C)
5. Link: "Need a personalised list? → College predictor".

**Functions:** filters reset the ones after them when they change (e.g. a new counselling resets round and seat type). **Apply** updates the table and the URL. Clicking a college name → S5.

---

## S5 · Colleges

### S5a · College search `/app/colleges`
Search bar plus filters: State · Type · Course · Fee range · Seats · Ownership. Grid or list of college cards (name, city, type, MBBS/BDS seats, fee, NIRF rank if there is one, the student's chance badge if they have a prediction). Sort: Name · Fee · Seats · Chance. Each card has ☆ and + Compare. Pagination.

### S5b · College detail `/app/colleges/[slug]`
**Header:** name, logo or photo, city and state, type badges (Govt / AIIMS / Deemed…), year founded, affiliated university, website link, ☆ Shortlist, + Compare, and **"Your chance: May get (AIQ)"** if they have a prediction.

**Tabs**
| Tab | Content | Plan |
|---|---|---|
| Overview | About text, key facts (seats, fee, hostel, bond, stipend), location map link, contact | All |
| Seats | Seat matrix: course × quota × category for the latest year | P/C (F: totals only) |
| Cutoffs | Closing ranks per counselling × round × category × year; a small trend chart of the R1 closing rank over 3 years | P/C (F: last year's AIQ R1 General only) |
| Fees | Tuition, hostel, other, bond/penalty, per quota (Govt / management / NRI) | All |
| Resources | Ebooks and videos tagged with this college or its state | per item |
| Reviews | *v2* | — |

**Functions:** tab state is kept in the URL (`?tab=cutoffs`). The Cutoffs tab has its own counselling and category filters, defaulting to the student's own.

### S6 · My Shortlist `/app/shortlist`
**Access:** P/C.
**Layout:** a table of shortlisted colleges: drag handle (to reorder = their own priority list), college, state, type, chance badge (from their latest prediction), last closing rank, fee, a notes field (free text, e.g. "Ask about bond"), remove.
**Functions:** drag to reorder (saved instantly) · edit a note (saved on blur) · select 2–4 → **Compare** · **Download as PDF** (C) · "Add more" → S3.
**Empty:** "Your shortlist is empty. Shortlist colleges from the predictor or seat status."
> This ordered list is the start of the v2 "choice-list builder".

### S6b · Compare `/app/compare?ids=a,b,c`
**Access:** P/C. Up to 4 columns.
**Rows:** Type · Location · Founded · MBBS/BDS seats · Annual fee (by quota) · Hostel fee · Bond · Closing rank (last 3 years, the student's category, AIQ or state) · Their chance · Hospital beds (if available) · NIRF.
**Functions:** remove a column (×) · add a column (search box) · "Highlight differences" toggle · Share link.

---

## S7 · Applications & deadlines `/app/applications`
**Purpose:** every counselling registration, choice-filling window and result date in one place. This is "Applications Open" from the reference video.
**Access:** all plans.

**Layout**
1. Tabs: **Open now** · **Closing soon** (≤7 days) · **Upcoming** · **Closed**.
2. Filters: Counselling (All India / each state, defaulting to their preferred states) · Type (Registration / Choice filling / Result / Reporting / Document verification / Other).
3. List of cards: counselling badge, title (e.g. "UP NEET UG Round 1 Registration"), **start → end date**, countdown, status chip (Open / Closing soon / Upcoming / Closed), a short note, **Official link ↗**, **🔔 Remind me** (C: email the day before it closes; F/P: in-app reminder only).
4. A switch at the top for **calendar view**: a month grid with dots on dates; clicking a day lists its items.

**Functions:** Remind me toggles per item. The official link opens in a new tab (clicks are counted for admin stats).
**Empty:** "Nothing open right now. Schedules usually come out after NEET results." Admin can edit this text.

---

## S8 · Announcements `/app/announcements`
**Purpose:** the latest-updates feed.
**Layout:** filters (Counselling / state, Category: Notice · Result · Schedule change · Seat matrix · General) · "Unread only" toggle · a feed of cards: pinned ones first, then newest first. Each card: title, date, state or counselling tag, 2-line summary, **Read more** (expands the full text in place), **Official link ↗**, attachments (PDF) if any.
**Functions:** opening a card marks it read · "Mark all read" · items can be shared via a link (`/app/announcements?id=`).
**Deep link:** an alert email links to `?id=` → the page scrolls to that card, expands it and highlights it.

---

## S9 · Ebooks `/app/ebooks`
**Access:** C gets everything. F/P get the items an admin has marked "free sample" (e.g. 1–2). Every other card shows with a 🔒.
**Layout:** a pinned "NEET Almanac 2027" banner (C) · filters: State · Topic (Eligibility, Reservation & quotas, Fees, Counselling process, Documents, College guides) · search · a grid of covers (title, state tag, pages, updated date, "New" badge if updated in the last 14 days).
**Detail `/app/ebooks/[slug]`:** a reader inside the page (page navigation, zoom, full screen) + **Download** (if the admin allows it for this ebook) + a "Related" list.
**Functions:** recently opened ebooks show first under "Continue reading".

---

## S10 · Videos `/app/videos`
**Purpose:** YouTube playlists and videos from our own channel and curated from others.
**Access:** C gets everything. F/P get the videos marked "free".
**Layout**
1. **Continue watching** row (last played).
2. **Playlists** row: cards (thumbnail, title, video count, source badge: *Ours* / *Curated · ChannelName*).
3. Filters: Topic · State · Source (Ours / Curated) · search.
4. A grid of single videos (thumbnail, title, duration, channel, tags).

**Player `/app/videos/[id]`:** the embedded YouTube player, title, channel (with a credit link to their channel for curated videos), our own description or notes, tags, "Related" list, and **Mark as watched**.
**Playlist `/app/videos/playlist/[id]`:** the player + an ordered list of the playlist's videos on the side; the next one starts automatically. Clicking a list item plays it. Watched items get a ✓.
**Rule:** a video is always embedded from YouTube, never downloaded or re-hosted. If the YouTube video becomes unavailable → show "This video is no longer available on YouTube", and admin sees a "broken" flag.

---

## S11 · Webinars `/app/webinars`
**Access:** C only.
**Layout:** **Upcoming** (date and time, speaker, topic, **Add to calendar** (.ics file), **Join** (becomes active 15 minutes before the start), **Remind me**) · **Past recordings** grouped by year (thumbnail → player, the same component as Videos) · filters: Topic · Year.
**Detail `/app/webinars/[id]`:** description, speaker bio, join link or recording, attached slides (PDF).

---

## S12 · Notifications `/app/notifications`
A list of every notification: new announcement matching their states, deadline reminder, plan activated or expiring, new ebook/video/webinar. Each has an icon, text, time, a link, and read/unread. Filters: All / Unread. "Mark all read".

---

## S13 · Profile & settings `/app/profile`
**Sections**
1. **Personal:** name, email (read-only; shows "Google" or "Email" as the sign-in method), phone (optional), photo.
2. **NEET details:** year, score, rank (with an "official / estimated" tag), course interest.
3. **Eligibility:** category, PwD, domicile, gender. A warning says that changing these re-runs predictions on the next visit.
4. **Preferences:** preferred counselling states · email alerts (Instant / Daily digest / Off) per type (Announcements, Deadlines, New content, Plan).
5. **Security:** change password (email accounts) · connect Google · log out of all devices.
6. **Danger zone:** Delete my account (confirm by typing DELETE; personal data is removed within 30 days).

**Functions:** each section has its own **Save** button. Unsaved changes trigger a warning when leaving the page.

## S14 · My plan `/app/plan`
**Layout:** current plan card (name, start date, expiry date, features included) · the plan comparison table (same as P4) · **Request upgrade** form (plan, preferred contact: email or phone, an optional message) → it shows up in the admin queue · after a request: "Request sent on 12 Aug · Our team will contact you", plus **Cancel request** · history of past plans.

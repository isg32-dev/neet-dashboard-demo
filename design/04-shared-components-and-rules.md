# 04 · Shared components, states & business rules

---

## 1. Shared components

| Component | Used in | Behaviour |
|---|---|---|
| **Chance badge** | S1, S3, S5, S6, S6b | Good (green) · May get (amber) · Tough (red/grey). It always shows its colour **and** a word, never colour alone. Hover or tap shows the reason ("2025 R2 closing 11,240") |
| **College row / card** | S3, S4, S5a, S6 | Name, location, type badge, key number, chance badge, ☆, +Compare, Open. The table layout on desktop becomes a card on mobile |
| **Shortlist star ☆** | everywhere a college appears | Toggles on and off. Shows a toast with Undo. If the plan doesn't include it → the locked prompt (§2) |
| **Compare tray** | S3, S4, S5 | Sticky bottom bar with up to 4 college chips, a × on each, and **Compare now**. It's kept while the student moves between pages. Adding a 5th → "Remove one to add another" |
| **Filter bar** | S3, S4, S5a, S7, S8, S9, S10, admin lists | The chosen filters show as chips with a × each, plus "Clear all". Filters are saved in the URL. On mobile they open in a bottom sheet with an **Apply** button |
| **Counselling picker** | S3, S4, S7, S8, admin | A dropdown grouped by All India / State, with each counselling's info line under it |
| **Countdown chip** | S1, S7 | "Closes in 2 d 4 h". Red when ≤3 days, grey when closed |
| **Tag chips** | content cards | State, counselling, topic. Clicking one filters by it |
| **Content card** | S9, S10, S11 | Thumbnail or cover, title, tags, a "New" badge, and a 🔒 overlay when locked |
| **Player** | S10, S11 | Embedded YouTube player, related list, "watched" progress |
| **PDF reader** | S9, S11 | Page navigation, zoom, full screen, download (if allowed) |
| **Empty state** | every list | Icon + one line explaining it + one action button. Text can be edited in admin |
| **Toast** | everywhere | Success / error message at the bottom centre. Disappears after 4 s; Undo where it makes sense |
| **Confirm dialog** | destructive actions | States what will happen ("Delete 3 announcements?"). Deleting something important needs the name typed in |
| **Admin data table** | all admin lists | Sortable columns, column chooser, bulk-select checkboxes, row actions in a "⋯" menu, CSV export |
| **Rich text editor** | admin | Headings, bold, lists, links, tables, images. Pasting from a PDF or Word is cleaned up automatically |
| **Import preview** | A7–A10 | See A10 |

## 2. Locked-feature pattern (how upsell works)
When a feature isn't included in the student's plan:
- **Nav item:** shown with 🔒. It is never hidden.
- **Whole page locked (e.g. S4 for Free):** the page header still shows → a **teaser** (real, safe-to-show data: e.g. the totals strip, or the first 3 rows) → a lock card: feature name, 3 benefit bullets, "Included in **Predictor** and **Companion**", **See plans** → S14 (with that plan highlighted), and **Request upgrade**.
- **Partly locked (e.g. S3 results for Free):** the first N items are shown, then an upsell row "**89 more** colleges → Upgrade". The rest are never sent to the browser (they aren't just blurred), so they can't be revealed by inspecting the page.
- **Locked action (☆ for Free):** a small popover: "Shortlisting is part of the Predictor plan · See plans".
- **Locked content item (ebook or video):** a card with a 🔒 overlay. Opening it shows the cover, description and the lock card, never the file or video.

## 3. Standard page states
| State | Pattern |
|---|---|
| Loading | Skeleton placeholders shaped like the content (no spinners on full pages). Buttons show an inline spinner and are disabled while they work |
| Empty | §1 empty state |
| Error (couldn't load) | "Something went wrong" + **Retry**. The rest of the page keeps working |
| No data yet (admin hasn't uploaded it) | A friendly "Coming soon" with the editable text. Admin sees ⚠️ in Data health |
| Offline (mobile) | A top banner "You're offline". Already-loaded pages still show |
| Form errors | Shown inline under the field + a summary at the top for long forms. Focus jumps to the first error |
| Unsaved changes | A warning when leaving the page |

## 4. Notifications & alerts
| Event | In-app 🔔 | Email | Who gets it |
|---|:-:|:-:|---|
| Announcement published with ✓Notify | ✅ | Instant or digest (per student) | Students whose preferred states/counsellings match the tags, and whose plan can see it |
| Application opens / ends in 1 day | ✅ | ✅ (C, if they set "Remind me") | Same matching rule. F/P get in-app only |
| Application extended | ✅ | ✅ | Anyone who set "Remind me" on it |
| New ebook / video / webinar | ✅ | in the digest | Plans that can see it |
| Webinar starts in 1 hour | ✅ | ✅ | C who set "Remind me" |
| Plan activated / expiring in 7 days / expired | ✅ | ✅ | That student |
| Upgrade request received | — | ✅ (to the support inbox) | Staff |

**Daily digest:** one email at the admin-set time, listing everything from the last 24 hours that matches the student's states. Not sent if there's nothing new. Every email has an "Unsubscribe / manage alerts" link that goes to the Profile preferences.

## 5. Data rules
- **Course** (MBBS/BDS) is on every college, cutoff, seat and content item.
- **Year** means the counselling year (e.g. "2026" = data from NEET 2026 counselling).
- A **cutoff row** = counselling + year + round + course + college + seat type + category + PwD → opening and closing rank. One file upload replaces all the rows for one counselling + year + round + course combination.
- **Official links** are always shown with ↗ and open in a new tab. We don't copy official PDFs; we link to them (admins may attach our own summary PDF).
- **Student data:** staff can view a student's profile, predictions and shortlist but can't change them. A deleted account removes personal data, while the anonymous usage counts stay.
- **Plan check happens on the server** for every protected data request, not only in the interface.
- **Timezone:** everything is stored and shown in IST.

## 6. Predictor logic (rules the design depends on)

### 6.1 Rank predictor
1. For each year enabled in A9, find the rank for the student's score (if the exact score isn't in the table, estimate it from the two nearest scores).
2. Scale each year's rank by `this year's expected candidates ÷ that year's candidates` (if this year's count isn't set, skip this step).
3. **Expected rank** = the weighted average (weights from A11). **Range** = expected ± the margin set in A11, rounded to the nearest 100.
4. **Percentile** ≈ `(1 − expected rank ÷ total candidates) × 100`.
5. **Category rank** (optional) = estimated from the category's share in the marks-rank data. If there's no data for that category, this line is hidden.

### 6.2 College predictor
For each (college, seat type) in the chosen counselling + course that the student is **eligible** for (seat types that require domicile → only if the domicile matches; PwD seats → only if PwD = yes):
1. Get the closing rank for the student's **category (+PwD)** in each enabled year, for **R1, R2, R3 and the stray rounds** separately.
2. **Weighted closing rank** for each round type = the weighted average across years (years with no data are skipped and the weights re-scaled).
3. Chance, using the student's rank *r* and the latest *main* round's weighted closing rank *C* (the latest of R1–R3 they qualify in):
   - **Good**: *r* ≤ Good% × *C* (default 90%)
   - **May get**: *r* ≤ MayGet% × *C* (default 115%) **or** *r* ≤ the weighted stray-round closing rank
   - **Tough**: everything else, as long as at least one year has data. Colleges with no data for that category are left out of the results, with a footnote count: "12 colleges have no past data for your category"
4. Every result stores a **reason**: the closing rank and round behind the badge.
5. Results are sorted by chance group, then by *C* (the most competitive first).
6. The thresholds are changeable only in A11 by a super admin, and every change is logged.

> These rules are deliberately simple and explainable, so a student (and the admin) can always see *why* a college shows as "May get".

## 7. Copy & tone
- Use the student's own words: "Can I get this college?", not "Admission probability index".
- Always show dates as `12 Aug 2027, 5:00 PM`, and ranks with Indian digit grouping (1,05,000).
- Every prediction shows the disclaimer line, which is short and always visible.

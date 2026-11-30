# 01 · Public pages

Shell: **Public shell** (see [00](00-flow-and-navigation.md) §1). Every page is mobile-first: most students will use a phone.

---

## P1 · Landing `/`
**Purpose:** explain the product in under 30 seconds and send visitors to a free predictor or to sign-up.
**Access:** everyone. Logged-in students are redirected to `/app`.
**Content source:** all text, stats, FAQs and testimonials are editable in Admin → Site (`/admin/site/landing`, `/admin/site/faqs`).

**Layout (top → bottom)**
1. **Hero**: headline, sub-line, two buttons: **Predict my rank (free)** and **Get started**. On the side, a mock-up of the Home dashboard.
2. **Quick rank box**: a single "Enter your NEET score" field plus a **Predict** button. It sends the visitor to `/rank-predictor?score=…` and shows the result there right away.
3. **Trust stats** (admin-set): e.g. colleges covered, years of data, counsellings covered.
4. **What you get**: one card per module (Predictors, Seat status, Deadlines, Announcements, Ebooks, Videos, Webinars). Each card has an icon, two lines of text and a small screenshot.
5. **How it works**: 3 steps: Enter score → See your colleges → Track every counselling.
6. **Counsellings covered**: badges for MCC AIQ, UP, MH, KA, RJ, TN, with "More states coming".
7. **Pricing preview**: the 3 plan cards (same component as `/pricing`) plus a "Compare plans" link.
8. **Testimonials**: carousel (admin-managed; hidden if there are none).
9. **FAQ**: accordion (admin-managed).
10. **Final CTA band**: **Get started free**.

**Functions**
| Control | Does |
|---|---|
| Predict my rank (free) | → `/rank-predictor` |
| Quick rank box → Predict | Checks the score (0–720, whole number) → `/rank-predictor?score=X`, which shows the result immediately |
| Get started | → `/signup` |
| Plan card → Choose | Not logged in → `/signup?plan=<id>`. After sign-up the student lands on `/app/plan` with that plan highlighted |
| FAQ item | Expands or collapses. Only one open at a time |

---

## P2 · Rank predictor (public) `/rank-predictor`
**Purpose:** a free, no-login hook. Score in, rank range out.
**Access:** everyone. If logged in, the result is also saved to their prediction history.

**Layout**
1. Title + one line explaining the method ("based on the official marks-vs-rank data from the last 3 years").
2. **Form card**
   - **NEET score** (number, 0–720). *Required*
   - **Category** (General / EWS / OBC-NCL / SC / ST), *optional*. Fills in the category rank estimate
   - **PwD** (No / Yes), *optional*
   - **Predict** button
3. **Result card** (appears below the form; the page scrolls to it)
   - **Expected All India Rank: 18,400 – 22,100** (big)
   - Expected percentile: ~98.9
   - Expected category rank range (if a category was chosen)
   - "How we calculated this" expander: a small table showing this score's rank in each of the last 3 years
   - **Confidence note**: e.g. "Ranks can shift ±10% depending on this year's total candidates."
   - **CTA box:** "See which colleges you can get at this rank → **Sign up free**". Logged in: **See my colleges** → `/app/predictors/college` prefilled
   - **Share**: copies a link (no personal data in it, only the score)
4. **Reference section**: marks-vs-rank table for the latest year (collapsible, searchable). Data comes from Marks vs Rank in admin.
5. FAQ (rank-predictor FAQs, admin-managed and tagged "rank").

**Functions**
| Control | Does |
|---|---|
| Predict | Checks inputs → calculates (04 §6.1) → shows the result card. The inputs are kept in the session so sign-up can pre-fill them |
| Change score | Editing the form and pressing Predict again replaces the result |
| Sign up free (CTA) | → `/signup?from=rank`. The prediction is saved to the account once it's created |
| See my colleges (logged in) | → `/app/predictors/college?rank=<mid of range>&category=…` |

**States:** score out of range → inline error "Enter a score between 0 and 720". If no marks-vs-rank data has been published → the form is disabled with "Rank predictor will be available soon" (admin-editable text).

---

## P3 · College predictor (public) `/college-predictor`
**Purpose:** collect inputs and push the visitor to sign up (decision: no college results without login).
**Access:** everyone. Logged in → redirect to `/app/predictors/college`.

**Layout**
1. Title + "Covers MCC All India Quota and UP, Maharashtra, Karnataka, Rajasthan, Tamil Nadu counselling".
2. **Form card** (the same fields as the dashboard version; see [02](02-student-dashboard.md) S3):
   - Rank *or* score toggle (score → rank is converted automatically using the rank predictor)
   - Course (MBBS / BDS)
   - Counselling (MCC AIQ / a state)
   - Category · PwD · Domicile state (needed for state counselling)
   - **Show my colleges**
3. **Blurred preview**: a fake results list under a blur, with a card on top: "**42 colleges** match your rank. Sign up free to see them." The count is real and calculated; the college names are not shown.
4. Buttons: **Continue with Google** · **Sign up with email** · "Already have an account? Log in".
5. Section: "What you'll see": chance groups explained (Good / May get / Tough) with a sample image.

**Functions**
| Control | Does |
|---|---|
| Show my colleges | Checks inputs → works out the match count only → shows the blurred preview + the login wall. Inputs are kept for after sign-up |
| Continue with Google / Sign up | → sign-up flow. Once it's done, → `/app/predictors/college` with the inputs filled in and the results shown (Free plan: AIQ, top 5 per chance group) |

---

## P4 · Pricing `/pricing`
**Purpose:** compare the plans.
**Layout**
1. 3 plan cards: **Free**, **Predictor**, **Companion**. Each shows: name, price (admin-set; can be "₹0"), validity (e.g. "till Dec 2027 counselling ends"), 5–7 feature bullets, and a button.
2. **Full comparison table**: every feature (rows) × plans (columns). Built from Plans & Access in admin, so it always matches what each plan actually unlocks.
3. "How to buy" note (MVP): "Click Request, and our team will contact you to complete payment." The text is admin-editable.
4. Plan FAQs.

**Functions**
| Control | Visitor | Logged-in student |
|---|---|---|
| Free → Get started | → `/signup` | Disabled, "Current plan" |
| Predictor / Companion → Request | → `/signup?plan=<id>` | → `/app/plan` with the request form open for that plan |

---

## P5 · Sign up `/signup` · Log in `/login`
**Purpose:** create an account or log in. Decision: Google or email, no phone OTP.

**Sign up layout**
1. **Continue with Google** (big, first).
2. Divider "or".
3. Email + Password (min 8 chars, strength hint) + Full name.
4. Checkbox: "I agree to the Terms and Privacy Policy" (required). Checkbox: "Email me counselling updates" (on by default; can be changed later in Profile).
5. **Create account** → `/verify-email`.
6. Link: "Already have an account? Log in".
7. If there's a `?plan=` or `?from=` value: a small banner "You'll continue to the Companion plan after sign-up" or "Your rank prediction will be saved".

**Log in layout:** Continue with Google · Email + Password · **Log in** · "Forgot password?" · "New here? Sign up".

**Functions & rules**
| Case | Result |
|---|---|
| Google, new user | Account created (email already verified) → `/app/onboarding` |
| Google, existing user | → `next` page or `/app` |
| Email sign-up | → `/verify-email` (6-digit code sent; the link in the email works too) |
| Email already registered | Inline: "An account with this email exists. Log in instead?" |
| Same email used for Google and for email/password | The accounts are linked: either method opens the same account |
| Wrong password | "Email or password is incorrect" (never say which one). After 5 failed tries in 15 min → 15-min cool-down |
| Account blocked by admin | "Your account is disabled. Contact support." |

## P6 · Verify email `/verify-email`
6-digit code input (paste fills all boxes) · **Verify** · "Resend code" (available after 60 s; max 5 per hour) · "Wrong email? Change it". On success → `/app/onboarding`.

## P7 · Forgot / reset password
`/forgot-password`: email field → always shows "If an account exists, we've sent a reset link" (doesn't reveal whether the email is registered). `/reset-password?token=`: new password ×2 → "Password updated" → `/login`. The link expires after 1 hour. A Google-only account gets an email that says "You sign in with Google" instead.

## P8 · Static pages
`/privacy`, `/terms`, `/refund`, `/disclaimer`, `/contact`. Text is managed in Admin → Site. The disclaimer is important: it must say predictions are estimates based on official past data and that we are not affiliated with NTA, MCC or state authorities. `/contact` has a form (name, email, message) whose messages go to the admin dashboard's "Messages" list and to the support email.

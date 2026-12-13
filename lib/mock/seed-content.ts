// MOCK — see MOCKDATA.md
/**
 * Demo content: announcements, applications, ebooks, videos, webinars, site text, settings, email
 * templates and import history. Dates are relative to MOCK_NOW. Titles describe the usual counselling
 * steps but every date and detail is invented; nothing here is an official notice.
 */
import type {
  Announcement,
  Application,
  EmailTemplate,
  Ebook,
  ImportBatch,
  Playlist,
  Settings,
  SiteContent,
  Video,
  Webinar,
} from "@/lib/data/types";
import { DISCLAIMER } from "@/lib/site";
import { daysFromNow } from "./clock";
import { stockThumb } from "./thumbs";

const ALL = ["free", "predictor", "companion"] as const;
const lorem = (topic: string) =>
  `This is a demo announcement about ${topic}. In the real app an admin writes the full text here, usually summarising the official notice and linking to the PDF on the counselling website.\n\nKey points (demo):\n- Check the official website for the final schedule.\n- Keep your documents ready before the window opens.\n- Dates in this demo are invented.`;

export function seedAnnouncements(): Announcement[] {
  const a = (
    id: string,
    title: string,
    summary: string,
    category: Announcement["category"],
    counsellings: string[],
    day: number,
    extra: Partial<Announcement> = {},
  ): Announcement => ({
    id,
    title,
    summary,
    body: lorem(title.toLowerCase()),
    category,
    officialUrl: counsellings.includes("MCC_AIQ") ? "https://mcc.nic.in/" : null,
    attachments: category === "seat_matrix" ? [{ name: "seat-matrix-demo.pdf", url: "/mock/sample-ebook.pdf" }] : [],
    counsellings,
    plans: [...ALL],
    pinned: false,
    status: "published",
    publishedAt: daysFromNow(day, 17),
    views: 200 + Math.abs(day) * 37,
    clicks: 40 + Math.abs(day) * 9,
    notified: true,
    ...extra,
  });
  return [
    a("ann-1", "MCC Round 1 choice filling is open (demo)", "Choice filling and locking for Round 1 AIQ, Deemed and Central seats is open until 22 Jul (demo dates).", "schedule", ["MCC_AIQ"], 0, { pinned: true }),
    a("ann-2", "MCC Round 1 seat matrix published (demo)", "The provisional seat matrix for Round 1 is out. Check seats per college and quota.", "seat_matrix", ["MCC_AIQ"], -1),
    a("ann-3", "UP NEET UG registration opens (demo)", "Registration for UP state quota counselling opens on 22 Jul. Domicile certificate required.", "notice", ["UP"], -1),
    a("ann-4", "Maharashtra merit list released (demo)", "The state merit list for MBBS/BDS has been published. Check your state merit number.", "result", ["MH"], -2),
    a("ann-5", "Karnataka document verification schedule (demo)", "Document verification slots for KEA counselling run from 18 to 26 Jul (demo).", "schedule", ["KA"], -3),
    a("ann-6", "Rajasthan fee structure for private colleges (demo)", "The state has published the fee structure for private and NRI seats for 2027.", "general", ["RJ"], -4),
    a("ann-7", "Tamil Nadu rank list date announced (demo)", "The TN medical rank list will be released on 24 Jul (demo date).", "notice", ["TN"], -5),
    a("ann-8", "MCC: change in Round 1 result date (demo)", "The Round 1 result date has moved by one day. Reporting dates shift accordingly.", "schedule", ["MCC_AIQ"], -6),
    a("ann-9", "Deemed university fee deposit rules (demo)", "Candidates choosing Deemed seats pay a higher security deposit at registration.", "general", ["MCC_AIQ"], -8),
    a("ann-10", "UP: list of documents for verification (demo)", "Bring originals and two copies of each document to the verification centre.", "notice", ["UP"], -9),
    a("ann-11", "NEET UG 2027 result: what to do next (demo)", "Your next steps after the result: predict rank, list colleges, register for counselling.", "result", ["MCC_AIQ", "UP", "MH", "KA", "RJ", "TN"], -30),
    a("ann-12", "KA: draft seat matrix (draft, not published)", "Draft for staff only.", "seat_matrix", ["KA"], 2, { status: "draft", publishedAt: null, views: 0, clicks: 0, notified: false }),
  ];
}

export function seedApplications(): Application[] {
  const p = (
    id: string,
    title: string,
    counselling: string,
    type: Application["type"],
    start: number,
    end: number | null,
    note: string,
    extra: Partial<Application> = {},
  ): Application => ({
    id,
    title,
    counselling,
    course: "both",
    type,
    startsAt: daysFromNow(start, 10),
    endsAt: end == null ? null : daysFromNow(end, 17),
    officialUrl: counselling === "MCC_AIQ" ? "https://mcc.nic.in/" : null,
    note,
    plans: [...ALL],
    extended: false,
    published: true,
    clicks: 120 + Math.abs(start) * 11,
    ...extra,
  });
  return [
    p("app-1", "MCC Round 1 registration (demo)", "MCC_AIQ", "registration", -8, -1, "Registration and fee payment for Round 1."),
    p("app-2", "MCC Round 1 choice filling (demo)", "MCC_AIQ", "choice_filling", -5, 2, "Fill and lock choices before the deadline."),
    p("app-3", "MCC Round 1 result (demo)", "MCC_AIQ", "result", 4, null, "Provisional allotment result."),
    p("app-4", "MCC Round 1 reporting (demo)", "MCC_AIQ", "reporting", 5, 11, "Report to the allotted college with documents."),
    p("app-5", "MCC Round 2 registration (demo)", "MCC_AIQ", "registration", 15, 20, "Fresh registration allowed for Round 2."),
    p("app-6", "UP NEET UG registration (demo)", "UP", "registration", 2, 9, "Domicile certificate needed for state quota."),
    p("app-7", "UP document verification (demo)", "UP", "documents", 10, 15, "At notified district centres."),
    p("app-8", "Maharashtra registration (demo)", "MH", "registration", -6, 1, "Online registration and document upload.", { extended: true }),
    p("app-9", "Maharashtra Round 1 choice filling (demo)", "MH", "choice_filling", 6, 10, "Preference form for state quota seats."),
    p("app-10", "Karnataka document verification (demo)", "KA", "documents", -2, 6, "Slot-based verification."),
    p("app-11", "Karnataka option entry (demo)", "KA", "choice_filling", 8, 13, "Enter and order your options."),
    p("app-12", "Rajasthan registration (demo)", "RJ", "registration", -3, 4, "Registration and fee payment."),
    p("app-13", "Rajasthan merit list (demo)", "RJ", "result", 7, null, "Provisional merit list."),
    p("app-14", "Tamil Nadu application (demo)", "TN", "registration", -12, -4, "Online application for state quota."),
    p("app-15", "Tamil Nadu rank list (demo)", "TN", "result", 4, null, "Rank list release."),
    p("app-16", "Tamil Nadu counselling Round 1 (demo)", "TN", "choice_filling", 12, 17, "Online counselling round 1."),
    p("app-17", "MCC Round 1 schedule (demo)", "MCC_AIQ", "schedule", -8, 11, "Round 1: registration → choice filling → result → reporting."),
    p("app-18", "UP Round 1 schedule (demo)", "UP", "schedule", 2, 20, "Round 1 runs from registration to reporting."),
    p("app-19", "MCC mop-up registration (draft)", "MCC_AIQ", "registration", 40, 45, "Draft.", { published: false }),
  ];
}

export function seedEbooks(): Ebook[] {
  const e = (id: string, title: string, topic: Ebook["topic"], states: string[], extra: Partial<Ebook>): Ebook => ({
    id,
    slug: id.replace("eb-", ""),
    title,
    description: `A demo ebook about ${title.toLowerCase()}. In the real app this is a PDF uploaded by an admin.`,
    topic,
    states,
    course: "both",
    plans: ["companion"],
    freeSample: false,
    allowDownload: true,
    pinned: false,
    pages: 24,
    versionNote: "Updated for 2027 (demo)",
    updatedAt: daysFromNow(-20),
    opens: 340,
    downloads: 90,
    status: "published",
    hue: 250,
    thumbnail: stockThumb(id),
    ...extra,
  });
  return [
    e("eb-neet-almanac-2027", "NEET Almanac 2027", "Counselling process", [], { pinned: true, pages: 180, hue: 245, updatedAt: daysFromNow(-4) }),
    e("eb-aiq-explained", "MCC AIQ counselling explained", "Counselling process", [], { freeSample: true, plans: [...ALL], pages: 32, hue: 210 }),
    e("eb-reservation-guide", "Reservation and quotas guide", "Reservation & quotas", [], { pages: 28, hue: 160, updatedAt: daysFromNow(-9) }),
    e("eb-up-state-quota", "Uttar Pradesh state quota guide", "Eligibility", ["UP"], { pages: 40, hue: 20 }),
    e("eb-mh-state-quota", "Maharashtra state quota guide", "Eligibility", ["MH"], { pages: 44, hue: 30, updatedAt: daysFromNow(-2) }),
    e("eb-ka-state-quota", "Karnataka state quota guide", "Eligibility", ["KA"], { pages: 38, hue: 340 }),
    e("eb-fees-2027", "Fees across private and deemed colleges", "Fees", [], { pages: 60, hue: 120, allowDownload: false }),
    e("eb-documents-checklist", "Documents checklist", "Documents", [], { freeSample: true, plans: [...ALL], pages: 12, hue: 280 }),
    e("eb-choice-filling", "Choice filling strategy", "Counselling process", [], { pages: 26, hue: 190, updatedAt: daysFromNow(-30) }),
    e("eb-tn-college-guide", "Tamil Nadu college guide", "College guides", ["TN"], { pages: 70, hue: 60 }),
  ];
}

export function seedVideos(): { videos: Video[]; playlists: Playlist[] } {
  const v = (id: string, title: string, topic: Video["topic"], source: Video["source"], extra: Partial<Video> = {}): Video => ({
    id,
    title,
    youtubeId: null,
    channel: source === "ours" ? "NEET Companion" : "Demo Channel",
    source,
    durationSec: 600,
    topic,
    states: [],
    free: false,
    plans: ["companion"],
    notes: "Demo notes. In the real app an admin writes a short summary of the video here.",
    plays: 500,
    status: "ok",
    publishedAt: daysFromNow(-10),
    hue: 250,
    thumbnail: stockThumb(id),
    ...extra,
  });
  const videos: Video[] = [
    // A real, public walkthrough video, credited to its channel (curated).
    v("vid-c360", "NEET Companion walkthrough (Careers360)", "Counselling process", "curated", { youtubeId: "nhRBwhEHJPw", thumbnail: "https://i.ytimg.com/vi/nhRBwhEHJPw/hqdefault.jpg", channel: "Careers360", free: true, plans: [...ALL], durationSec: 1260, hue: 220, plays: 1800, notes: "A walkthrough of a counselling companion product, curated as an example." }),
    v("vid-1", "How MCC counselling works, start to finish", "Counselling process", "ours", { free: true, plans: [...ALL], durationSec: 845, hue: 255, plays: 2400 }),
    v("vid-2", "Choice filling: ordering your colleges", "Choice filling", "ours", { durationSec: 1120, hue: 200, publishedAt: daysFromNow(-3) }),
    v("vid-3", "AIQ vs state quota explained", "Counselling process", "ours", { free: true, plans: [...ALL], durationSec: 690, hue: 170 }),
    v("vid-4", "Documents you need for verification", "Documents", "ours", { durationSec: 540, hue: 30 }),
    v("vid-5", "Deemed universities: fees and seats", "College reviews", "ours", { durationSec: 930, hue: 300 }),
    v("vid-6", "UP counselling walkthrough", "Counselling process", "ours", { states: ["UP"], durationSec: 1010, hue: 15 }),
    v("vid-7", "Maharashtra counselling walkthrough", "Counselling process", "ours", { states: ["MH"], durationSec: 980, hue: 40 }),
    v("vid-8", "Karnataka KEA option entry", "Choice filling", "ours", { states: ["KA"], durationSec: 760, hue: 330 }),
    v("vid-9", "What your rank means for AIQ", "Results", "ours", { durationSec: 480, hue: 140 }),
    v("vid-10", "Stray vacancy round: should you wait?", "Strategy", "ours", { durationSec: 720, hue: 100 }),
    v("vid-11", "Bond rules in government colleges", "College reviews", "curated", { channel: "Demo Channel", durationSec: 650, hue: 280 }),
    v("vid-12", "Old counselling FAQ (removed from YouTube)", "Strategy", "curated", { status: "unavailable", durationSec: 400, hue: 0, plays: 80 }),
  ];
  const playlists: Playlist[] = [
    { id: "pl-1", title: "MCC counselling, step by step", videoIds: ["vid-1", "vid-3", "vid-2", "vid-4"], source: "ours", channel: "NEET Companion", plans: ["companion"], hue: 250 },
    { id: "pl-2", title: "State counselling walkthroughs", videoIds: ["vid-6", "vid-7", "vid-8"], source: "ours", channel: "NEET Companion", plans: ["companion"], hue: 25 },
    { id: "pl-3", title: "Strategy and colleges", videoIds: ["vid-9", "vid-10", "vid-5", "vid-11"], source: "ours", channel: "NEET Companion", plans: ["companion"], hue: 150 },
  ];
  return { videos, playlists };
}

export function seedWebinars(): Webinar[] {
  const w = (id: string, title: string, day: number, hour: number, extra: Partial<Webinar> = {}): Webinar => ({
    id,
    title,
    description: `Demo webinar: ${title}. Live Q&A at the end.`,
    topic: "Counselling",
    speaker: { name: "Dr. Demo Speaker", bio: "Counselling mentor (fictional speaker for demo data)." },
    startsAt: daysFromNow(day, hour),
    durationMin: 60,
    joinUrl: "https://example.com/join-demo",
    recordingYoutubeId: null,
    hasRecording: day < 0,
    slides: day < 0,
    plans: ["companion"],
    status: "published",
    thumbnail: stockThumb(id),
    ...extra,
  });
  return [
    w("web-1", "State quota vs AIQ: which to prioritise", 1, 19),
    w("web-2", "Round 1 result: next steps", 4, 18, { topic: "Results" }),
    w("web-3", "Choice filling clinic", 9, 19, { topic: "Choice filling" }),
    w("web-4", "Understanding your NEET rank", -25, 19, { topic: "Results" }),
    w("web-5", "Documents and verification", -40, 18, { topic: "Documents" }),
    w("web-6", "Deemed vs private colleges", -60, 19, { topic: "Colleges" }),
    w("web-7", "Last year's stray round, explained", -300, 19, { topic: "Strategy" }),
  ];
}

export function seedSite(): SiteContent {
  return {
    hero: {
      badge: "NEET UG counselling 2027",
      headline: "Know your rank, your colleges and every deadline.",
      sub: "Predict your rank, see which MBBS and BDS colleges you can get across MCC and state counselling, and get alerts before every round.",
    },
    stats: [
      { label: "Colleges covered", value: "[PLACEHOLDER]" },
      { label: "Years of cutoff data", value: "3" },
      { label: "Counsellings", value: "6" },
    ],
    features: [
      { title: "Rank & college predictors", text: "Score to rank, then rank to colleges, grouped by your chance.", icon: "target" },
      { title: "Seat status", text: "Seats and closing ranks for every college, round and quota.", icon: "table" },
      { title: "Deadlines", text: "Every registration and choice-filling window in one list.", icon: "calendar" },
      { title: "Announcements", text: "Official updates for the counsellings you follow.", icon: "megaphone" },
      { title: "Ebooks", text: "State quota guides, fees and document checklists.", icon: "book" },
      { title: "Videos & webinars", text: "Step-by-step walkthroughs and live Q&A sessions.", icon: "play" },
    ],
    steps: [
      { title: "Enter your score", text: "Get your expected All India Rank in seconds." },
      { title: "See your colleges", text: "Good, May get and Tough, for each counselling." },
      { title: "Track every round", text: "Deadlines, announcements and reminders." },
    ],
    finalCta: "Start free. Upgrade when you need the full list.",
    howToBuy: "Click Request and our team will contact you to complete payment.",
    faqs: [
      { id: "faq-1", page: "landing", q: "Is the rank predictor free?", a: "Yes. The rank predictor and a preview of the college predictor are free for everyone." },
      { id: "faq-2", page: "landing", q: "Where does the data come from?", a: "From official counselling result PDFs published by MCC and the state authorities, imported by our team." },
      { id: "faq-3", page: "landing", q: "Which counsellings are covered?", a: "MCC All India Quota and the state counsellings of UP, Maharashtra, Karnataka, Rajasthan and Tamil Nadu." },
      { id: "faq-4", page: "rank", q: "How accurate is the rank range?", a: "It is based on the last three years of marks-vs-rank data. Ranks can shift depending on this year's candidates." },
      { id: "faq-5", page: "pricing", q: "How do I pay?", a: "Click Request on a plan. Our team contacts you to complete payment, then activates your plan." },
      { id: "faq-6", page: "college", q: "What do Good, May get and Tough mean?", a: "Good: your rank is well inside last years' closing ranks. May get: close to the closing rank. Tough: beyond it." },
    ],
    pages: {
      privacy: "Demo privacy policy. The real text is written by the team and edited in Admin → Site content.",
      terms: "Demo terms of use. The real text is written by the team and edited in Admin → Site content.",
      refund: "Demo refund policy. The real text is written by the team and edited in Admin → Site content.",
      disclaimer: `${DISCLAIMER} NEET Companion is not affiliated with NTA, MCC or any state counselling authority.`,
      contact: "Questions about plans or data? Send us a message and we reply within one working day (demo).",
    },
    emptyTexts: {
      applications: "Nothing open right now. Schedules usually come out after NEET results.",
      announcements: "No announcements for your counsellings yet.",
      rankPredictorSoon: "Rank predictor will be available soon.",
    },
  };
}

export function seedSettings(): Settings {
  return {
    siteName: "NEET Companion",
    supportEmail: "support@demo.test",
    supportPhone: "+91 00000 00000",
    neetYear: 2027,
    digestTime: "07:00",
    defaultValidityDays: 180,
    maintenance: { on: false, text: "We are updating cutoff data. Some pages may be slow." },
  };
}

export function seedEmailTemplates(): EmailTemplate[] {
  const t = (key: string, name: string, subject: string, body: string): EmailTemplate => ({ key, name, subject, body });
  return [
    t("verify", "Verify email", "Your NEET Companion code: {{code}}", "Hi {{name}},\n\nYour verification code is {{code}}. It expires in 10 minutes."),
    t("welcome", "Welcome", "Welcome to NEET Companion", "Hi {{name}},\n\nStart by predicting your rank: {{link}}"),
    t("plan_activated", "Plan activated", "Your {{plan}} plan is active", "Hi {{name}},\n\nYour {{plan}} plan is active until {{expiry}}."),
    t("plan_expiring", "Plan expiring", "Your {{plan}} plan ends on {{expiry}}", "Hi {{name}},\n\nYour plan ends soon. Reply to renew."),
    t("plan_expired", "Plan expired", "Your {{plan}} plan has ended", "Hi {{name}},\n\nYou are back on the Free plan."),
    t("announcement", "Announcement alert", "{{title}}", "Hi {{name}},\n\n{{summary}}\n\nRead more: {{link}}"),
    t("deadline", "Deadline reminder", "Closes tomorrow: {{title}}", "Hi {{name}},\n\n{{title}} closes on {{end}}. Official link: {{link}}"),
    t("digest", "Daily digest", "Your counselling updates for {{date}}", "Hi {{name}},\n\n{{items}}"),
    t("webinar", "Webinar reminder", "Starting in 1 hour: {{title}}", "Hi {{name}},\n\nJoin here: {{link}}"),
    t("password_reset", "Password reset", "Reset your password", "Hi {{name}},\n\nReset your password: {{link}} (valid for 1 hour)."),
  ];
}

export function seedImports(): ImportBatch[] {
  const b = (id: string, kind: ImportBatch["kind"], counselling: string | null, year: number, rows: number, by: string, day: number, extra: Partial<ImportBatch> = {}): ImportBatch => ({
    id,
    kind,
    counselling,
    year,
    round: kind === "cutoff" ? "R1–STRAY" : null,
    course: kind === "marks_rank" ? null : "MBBS",
    source: "Demo data generated for the mock build",
    rows,
    valid: rows,
    warnings: 0,
    errors: 0,
    unmatched: 0,
    uploadedBy: by,
    createdAt: daysFromNow(day),
    status: "published",
    report: null,
    ...extra,
  });
  return [
    b("imp-1", "marks_rank", null, 2026, 117, "u-kabir", -30),
    b("imp-2", "cutoff", "MCC_AIQ", 2026, 5400, "u-meera", -12),
    b("imp-3", "seat_matrix", "MCC_AIQ", 2026, 480, "u-meera", -12),
    b("imp-4", "cutoff", "UP", 2026, 980, "u-tara", -10),
    b("imp-5", "cutoff", "MH", 2026, 1020, "u-tara", -9, { warnings: 6 }),
    b("imp-6", "cutoff", "KA", 2025, 860, "u-meera", -60, { status: "rolled_back" }),
  ];
}

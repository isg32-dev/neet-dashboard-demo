// MOCK — see MOCKDATA.md
/** Fictional students and staff, their plans, profiles, predictions, shortlists and requests. */
import type { PlanSlug } from "@/lib/access/features";
import type {
  AuditEntry,
  ContactMessage,
  Notification,
  Prediction,
  Profile,
  ShortlistItem,
  Subscription,
  UpgradeRequest,
  User,
} from "@/lib/data/types";
import { daysFromNow } from "./clock";
import { rng } from "./random";

/** Personas offered on the mock login screen. */
export const PERSONAS = [
  { id: "u-aarav", label: "Free student", hint: "Aarav · score 612 · UP · OBC-NCL" },
  { id: "u-diya", label: "Predictor student", hint: "Diya · rank 14,250 · MH · EWS" },
  { id: "u-rohan", label: "Companion student", hint: "Rohan · rank 4,820 · KA · plan ends in 5 days" },
  { id: "u-ishaan", label: "New student", hint: "Ishaan · just signed up, onboarding not done" },
  { id: "u-meera", label: "Admin", hint: "Meera · staff" },
  { id: "u-kabir", label: "Super admin", hint: "Kabir · can edit plans, staff, settings" },
] as const;

const FIRST = ["Ananya", "Vihaan", "Saanvi", "Arjun", "Myra", "Kabir", "Aadhya", "Reyansh", "Kiara", "Atharv", "Ira", "Shaurya", "Navya", "Ayaan", "Prisha", "Dhruv", "Anika", "Krish", "Riya", "Advait", "Sara", "Yash", "Tanvi", "Aryan", "Meher", "Om", "Pari", "Rudra", "Siya", "Veer", "Zoya", "Neil", "Avni", "Kian", "Trisha", "Aarush"];
const LAST = ["Sharma", "Patel", "Reddy", "Nair", "Iyer", "Gupta", "Singh", "Khan", "Das", "Joshi", "Kulkarni", "Menon", "Rao", "Yadav", "Chauhan", "Pillai", "Bose", "Mishra"];
const STATE_CODES = ["UP", "MH", "KA", "RJ", "TN"];
const CATS = ["GN", "EWS", "OBC-NCL", "SC", "ST"];

const profile = (userId: string, p: Partial<Profile>): Profile => ({
  userId,
  neetYear: 2027,
  score: null,
  rank: null,
  rankKind: null,
  course: "MBBS",
  category: "GN",
  pwd: false,
  domicile: null,
  gender: null,
  preferredCounsellings: ["MCC_AIQ"],
  alerts: "instant",
  alertTypes: { announcements: true, deadlines: true, content: true, plan: true },
  onboarded: true,
  skippedOnboarding: false,
  ...p,
});

export function seedPeople() {
  const r = rng(7);
  const users: User[] = [
    { id: "u-aarav", email: "aarav@demo.test", name: "Aarav Sharma", role: "student", method: "google", phone: null, blocked: false, joinedAt: daysFromNow(-34), lastActiveAt: daysFromNow(0) },
    { id: "u-diya", email: "diya@demo.test", name: "Diya Patel", role: "student", method: "email", phone: "+91 00000 11111", blocked: false, joinedAt: daysFromNow(-51), lastActiveAt: daysFromNow(-1) },
    { id: "u-rohan", email: "rohan@demo.test", name: "Rohan Verma", role: "student", method: "google", phone: null, blocked: false, joinedAt: daysFromNow(-120), lastActiveAt: daysFromNow(0) },
    { id: "u-ishaan", email: "ishaan@demo.test", name: "Ishaan Gupta", role: "student", method: "email", phone: null, blocked: false, joinedAt: daysFromNow(0), lastActiveAt: daysFromNow(0) },
    { id: "u-meera", email: "meera@demo.test", name: "Meera Iyer", role: "admin", method: "google", phone: null, blocked: false, joinedAt: daysFromNow(-200), lastActiveAt: daysFromNow(0) },
    { id: "u-kabir", email: "kabir@demo.test", name: "Kabir Singh", role: "super_admin", method: "google", phone: null, blocked: false, joinedAt: daysFromNow(-240), lastActiveAt: daysFromNow(0) },
    { id: "u-tara", email: "tara@demo.test", name: "Tara Menon", role: "admin", method: "email", phone: null, blocked: false, joinedAt: daysFromNow(-90), lastActiveAt: daysFromNow(-6) },
  ];
  const profiles: Profile[] = [
    profile("u-aarav", { score: 612, rank: 17800, rankKind: "estimated", category: "OBC-NCL", domicile: "UP", gender: "male", preferredCounsellings: ["MCC_AIQ", "UP"] }),
    profile("u-diya", { score: 598, rank: 14250, rankKind: "official", category: "EWS", domicile: "MH", gender: "female", preferredCounsellings: ["MCC_AIQ", "MH", "KA"], alerts: "digest" }),
    profile("u-rohan", { score: 655, rank: 4820, rankKind: "official", category: "GN", domicile: "KA", gender: "male", preferredCounsellings: ["MCC_AIQ", "KA", "TN"], course: "both" }),
    profile("u-ishaan", { onboarded: false }),
  ];
  const subscriptions: Subscription[] = [
    { id: "sub-1", userId: "u-diya", plan: "predictor", startsAt: daysFromNow(-40), endsAt: daysFromNow(160), assignedBy: "u-meera", note: "Paid via UPI (demo)", revokedAt: null, revokeReason: null },
    { id: "sub-2", userId: "u-rohan", plan: "companion", startsAt: daysFromNow(-115), endsAt: daysFromNow(5), assignedBy: "u-kabir", note: "Paid via bank transfer (demo)", revokedAt: null, revokeReason: null },
  ];

  // 36 more fictional students
  for (let i = 0; i < 36; i++) {
    const id = `u-s${i + 1}`;
    const first = FIRST[i % FIRST.length]!;
    const last = r.pick(LAST);
    const joined = -r.int(1, 150);
    users.push({
      id,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@demo.test`,
      name: `${first} ${last}`,
      role: "student",
      method: r.chance(0.6) ? "google" : "email",
      phone: r.chance(0.3) ? `+91 00000 ${String(20000 + i)}` : null,
      blocked: i === 7,
      joinedAt: daysFromNow(joined),
      lastActiveAt: daysFromNow(Math.min(0, joined + r.int(0, 140))),
    });
    const score = r.int(380, 690);
    profiles.push(
      profile(id, {
        score,
        rank: r.chance(0.8) ? Math.round(Math.exp(13.5 - (score - 380) / 52)) : null,
        rankKind: r.chance(0.5) ? "official" : "estimated",
        category: r.pick(CATS),
        domicile: r.pick(STATE_CODES),
        gender: r.chance(0.5) ? "female" : "male",
        onboarded: r.chance(0.9),
      }),
    );
    const roll = r.next();
    const plan: PlanSlug | null = roll < 0.55 ? null : roll < 0.8 ? "predictor" : "companion";
    if (plan)
      subscriptions.push({
        id: `sub-${subscriptions.length + 1}`,
        userId: id,
        plan,
        startsAt: daysFromNow(joined + 1),
        endsAt: daysFromNow(i % 9 === 0 ? r.int(1, 7) : i % 11 === 0 ? -r.int(1, 20) : r.int(30, 170)),
        assignedBy: r.pick(["u-meera", "u-kabir", "u-tara"]),
        note: "Paid (demo)",
        revokedAt: null,
        revokeReason: null,
      });
  }

  const upgradeRequests: UpgradeRequest[] = [
    { id: "req-1", userId: "u-s2", plan: "companion", contact: "phone", message: "Want ebooks for MH counselling.", createdAt: daysFromNow(-1, 18), status: "pending", handledNote: null },
    { id: "req-2", userId: "u-s5", plan: "predictor", contact: "email", message: "", createdAt: daysFromNow(-2, 11), status: "pending", handledNote: null },
    { id: "req-3", userId: "u-s9", plan: "companion", contact: "email", message: "Paid by UPI, ref in email.", createdAt: daysFromNow(0, 8), status: "pending", handledNote: null },
    { id: "req-4", userId: "u-s14", plan: "predictor", contact: "phone", message: "", createdAt: daysFromNow(-6), status: "assigned", handledNote: "Assigned Predictor" },
  ];

  const predictions: Prediction[] = [
    { id: "pr-1", userId: "u-aarav", kind: "rank", createdAt: daysFromNow(-3, 21), inputs: { score: 612, category: "OBC-NCL", pwd: false }, summary: { low: 16300, high: 19300, expected: 17800, percentile: 99.2 } },
    { id: "pr-2", userId: "u-aarav", kind: "college", createdAt: daysFromNow(-3, 21, 5), inputs: { rank: 17800, course: "MBBS", counselling: "MCC_AIQ", category: "OBC-NCL", pwd: false, domicile: "UP" }, summary: { good: 0, may: 0, tough: 0 } },
    { id: "pr-3", userId: "u-diya", kind: "college", createdAt: daysFromNow(-2, 19), inputs: { rank: 14250, course: "MBBS", counselling: "MH", category: "EWS", pwd: false, domicile: "MH" }, summary: { good: 0, may: 0, tough: 0 } },
    { id: "pr-4", userId: "u-rohan", kind: "rank", createdAt: daysFromNow(-20), inputs: { score: 655, category: "GN", pwd: false }, summary: { low: 3600, high: 6600, expected: 5100, percentile: 99.8 } },
    { id: "pr-5", userId: "u-rohan", kind: "college", createdAt: daysFromNow(-1, 20), inputs: { rank: 4820, course: "MBBS", counselling: "MCC_AIQ", category: "GN", pwd: false, domicile: "KA" }, summary: { good: 0, may: 0, tough: 0 } },
  ];

  const shortlist: ShortlistItem[] = [
    { userId: "u-diya", collegeId: "col-010", order: 1, note: "Ask about bond", addedAt: daysFromNow(-2) },
    { userId: "u-diya", collegeId: "col-011", order: 2, note: "", addedAt: daysFromNow(-2) },
    { userId: "u-diya", collegeId: "col-034", order: 3, note: "Fees too high?", addedAt: daysFromNow(-1) },
    { userId: "u-rohan", collegeId: "col-015", order: 1, note: "First choice", addedAt: daysFromNow(-5) },
    { userId: "u-rohan", collegeId: "col-008", order: 2, note: "", addedAt: daysFromNow(-5) },
    { userId: "u-rohan", collegeId: "col-027", order: 3, note: "Hostel?", addedAt: daysFromNow(-4) },
    { userId: "u-rohan", collegeId: "col-037", order: 4, note: "", addedAt: daysFromNow(-3) },
  ];

  const notifications: Notification[] = [];
  for (const uid of ["u-aarav", "u-diya", "u-rohan"]) {
    notifications.push(
      { id: `n-${uid}-1`, userId: uid, kind: "deadline", text: "MCC Round 1 choice filling closes in 2 days", href: "/app/applications", createdAt: daysFromNow(0, 8), readAt: null },
      { id: `n-${uid}-2`, userId: uid, kind: "announcement", text: "New: MCC Round 1 seat matrix published", href: "/app/announcements?id=ann-2", createdAt: daysFromNow(-1, 17), readAt: null },
      { id: `n-${uid}-3`, userId: uid, kind: "content", text: "New video: How choice filling works", href: "/app/videos", createdAt: daysFromNow(-3, 12), readAt: daysFromNow(-2) },
      { id: `n-${uid}-4`, userId: uid, kind: "webinar", text: "Webinar tomorrow: State quota vs AIQ", href: "/app/webinars", createdAt: daysFromNow(-4, 10), readAt: daysFromNow(-4) },
    );
  }
  notifications.push({ id: "n-rohan-plan", userId: "u-rohan", kind: "plan", text: "Your Companion plan ends in 5 days", href: "/app/plan", createdAt: daysFromNow(0, 9), readAt: null });
  notifications.push({ id: "n-diya-plan", userId: "u-diya", kind: "plan", text: "Predictor plan activated", href: "/app/plan", createdAt: daysFromNow(-40), readAt: daysFromNow(-40) });

  const contactMessages: ContactMessage[] = [
    { id: "msg-1", name: "Neha (demo)", email: "neha@demo.test", message: "Does the predictor cover Karnataka private colleges?", createdAt: daysFromNow(0, 9), handled: false },
    { id: "msg-2", name: "Parent of a student (demo)", email: "parent@demo.test", message: "How do I pay for the Companion plan?", createdAt: daysFromNow(-1, 15), handled: false },
    { id: "msg-3", name: "Sameer (demo)", email: "sameer@demo.test", message: "Found a typo in the UP ebook.", createdAt: daysFromNow(-5), handled: true },
  ];

  const audit: AuditEntry[] = [
    { id: "au-1", actorId: "u-kabir", action: "assign_plan", entity: "Subscription", entityId: "sub-2", summary: "Assigned Companion to Rohan Verma", at: daysFromNow(-115) },
    { id: "au-2", actorId: "u-meera", action: "assign_plan", entity: "Subscription", entityId: "sub-1", summary: "Assigned Predictor to Diya Patel", at: daysFromNow(-40) },
    { id: "au-3", actorId: "u-meera", action: "publish", entity: "ImportBatch", entityId: "seed-MCC_AIQ-2026", summary: "Published MCC AIQ 2026 cutoffs (demo)", at: daysFromNow(-12) },
    { id: "au-4", actorId: "u-tara", action: "publish", entity: "Announcement", entityId: "ann-2", summary: "Published “MCC Round 1 seat matrix”", at: daysFromNow(-1, 17) },
  ];

  return { users, profiles, subscriptions, upgradeRequests, predictions, shortlist, notifications, contactMessages, audit };
}

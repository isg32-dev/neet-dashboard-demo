/**
 * Shapes returned by lib/data/*. They mirror the Prisma models closely enough that wiring the database
 * only changes function bodies, not callers (see MOCKDATA.md). Dates are Date objects on the server;
 * convert to ISO strings before passing to client components.
 */
import type { PlanSlug } from "@/lib/access/features";
import type { Chance } from "@/lib/predictor/chance";

export type Role = "student" | "admin" | "super_admin";
export type Course = "MBBS" | "BDS";
export type CollegeType = "govt" | "private" | "deemed" | "central" | "aiims" | "jipmer" | "esic";

export const COLLEGE_TYPE_LABEL: Record<CollegeType, string> = {
  govt: "Govt",
  private: "Private",
  deemed: "Deemed",
  central: "Central Univ",
  aiims: "AIIMS",
  jipmer: "JIPMER",
  esic: "ESIC",
};

export type State = { code: string; name: string };

export type Counselling = {
  code: string;
  name: string;
  short: string;
  kind: "aiq" | "state";
  stateCode: string | null;
  officialUrl: string | null;
  active: boolean;
  courses: Course[];
  note: string;
  rounds: { code: string; name: string; isStray: boolean; order: number }[];
  seatTypes: { code: string; name: string; requiresDomicile: boolean }[];
  categories: { code: string; name: string }[];
};

export type CollegeFee = { quota: string; tuition: number; hostel: number; other: number };

export type College = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  /** counselling code → that counselling's college code (used to match imports). */
  codes: Record<string, string>;
  type: CollegeType;
  stateCode: string;
  city: string;
  address: string;
  established: number;
  university: string;
  nirf: number | null;
  beds: number | null;
  hostel: boolean;
  website: string;
  phone: string;
  email: string;
  courses: Course[];
  seats: Record<Course, number>;
  fees: CollegeFee[];
  feesYear: number;
  bond: { amount: number; years: number } | null;
  stipend: number | null;
  about: string;
  published: boolean;
  updatedAt: Date;
};

export type Cutoff = {
  id: string;
  counselling: string;
  year: number;
  round: string;
  course: Course;
  collegeId: string;
  seatType: string;
  category: string;
  pwd: boolean;
  opening: number | null;
  closing: number;
  batchId: string;
};

export type SeatRow = {
  id: string;
  counselling: string;
  year: number;
  course: Course;
  collegeId: string;
  seatType: string;
  category: string;
  pwd: boolean;
  seats: number;
  batchId: string;
};

export type MarksRankYear = {
  year: number;
  totalCandidates: number;
  useInPredictor: boolean;
  qualifying: { category: string; percentile: number; score: string }[];
  points: { score: number; rank: number }[];
};

export type PredictorSettings = {
  yearWeights: Record<string, number>;
  goodPct: number;
  mayPct: number;
  rankMargin: number;
  rankYears: number[];
  expectedCandidates: number | null;
  disclaimer: string;
};

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  method: "google" | "email";
  phone: string | null;
  blocked: boolean;
  joinedAt: Date;
  lastActiveAt: Date;
};

export type Profile = {
  userId: string;
  neetYear: number;
  score: number | null;
  rank: number | null;
  rankKind: "official" | "estimated" | null;
  course: "MBBS" | "BDS" | "both";
  category: string;
  pwd: boolean;
  domicile: string | null;
  gender: "female" | "male" | "other" | null;
  preferredCounsellings: string[];
  alerts: "instant" | "digest" | "off";
  alertTypes: { announcements: boolean; deadlines: boolean; content: boolean; plan: boolean };
  onboarded: boolean;
  skippedOnboarding: boolean;
};

export type Subscription = {
  id: string;
  userId: string;
  plan: PlanSlug;
  startsAt: Date;
  endsAt: Date | null;
  assignedBy: string | null;
  note: string;
  revokedAt: Date | null;
  revokeReason: string | null;
};

export type PlanInfo = {
  slug: PlanSlug;
  name: string;
  description: string;
  displayPrice: string | null;
  validity: string;
  visible: boolean;
  bullets: string[];
};

export type UpgradeRequest = {
  id: string;
  userId: string;
  plan: PlanSlug;
  contact: "email" | "phone";
  message: string;
  createdAt: Date;
  status: "pending" | "assigned" | "dismissed" | "cancelled";
  handledNote: string | null;
};

export type RankInputs = { score: number; category: string | null; pwd: boolean };
export type CollegeInputs = { rank: number; course: Course; counselling: string; category: string; pwd: boolean; domicile: string | null };

export type Prediction =
  | { id: string; userId: string; kind: "rank"; createdAt: Date; inputs: RankInputs; summary: { low: number; high: number; expected: number; percentile: number | null } }
  | { id: string; userId: string; kind: "college"; createdAt: Date; inputs: CollegeInputs; summary: Record<Chance, number> };

export type ShortlistItem = { userId: string; collegeId: string; order: number; note: string; addedAt: Date };

export type NotificationKind = "announcement" | "deadline" | "plan" | "content" | "webinar";
export type Notification = { id: string; userId: string; kind: NotificationKind; text: string; href: string; createdAt: Date; readAt: Date | null };

export type ContentStatus = "draft" | "scheduled" | "published" | "archived";

export type AnnouncementCategory = "notice" | "result" | "schedule" | "seat_matrix" | "general";
export const ANNOUNCEMENT_CATEGORY_LABEL: Record<AnnouncementCategory, string> = {
  notice: "Notice",
  result: "Result",
  schedule: "Schedule change",
  seat_matrix: "Seat matrix",
  general: "General",
};

export type Announcement = {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: AnnouncementCategory;
  officialUrl: string | null;
  attachments: { name: string; url: string }[];
  counsellings: string[];
  plans: PlanSlug[];
  pinned: boolean;
  status: ContentStatus;
  publishedAt: Date | null;
  views: number;
  clicks: number;
  notified: boolean;
};

export type ApplicationType = "registration" | "choice_filling" | "result" | "reporting" | "documents" | "schedule" | "other";
export const APPLICATION_TYPE_LABEL: Record<ApplicationType, string> = {
  registration: "Registration",
  choice_filling: "Choice filling",
  result: "Result",
  reporting: "Reporting",
  documents: "Document verification",
  schedule: "Schedule",
  other: "Other",
};

export type Application = {
  id: string;
  title: string;
  counselling: string;
  course: Course | "both";
  type: ApplicationType;
  startsAt: Date;
  endsAt: Date | null;
  officialUrl: string | null;
  note: string;
  plans: PlanSlug[];
  extended: boolean;
  published: boolean;
  clicks: number;
};

export type ApplicationStatus = "upcoming" | "open" | "closing" | "closed";

export const EBOOK_TOPICS = ["Eligibility", "Reservation & quotas", "Fees", "Counselling process", "Documents", "College guides"] as const;

export type Ebook = {
  id: string;
  slug: string;
  title: string;
  description: string;
  topic: (typeof EBOOK_TOPICS)[number];
  states: string[];
  course: Course | "both";
  plans: PlanSlug[];
  freeSample: boolean;
  allowDownload: boolean;
  pinned: boolean;
  pages: number;
  versionNote: string;
  updatedAt: Date;
  opens: number;
  downloads: number;
  status: ContentStatus;
  /** Gradient seed for the generated cover (used when there is no thumbnail). */
  hue: number;
  /** Cover image (3:4). Null → generated cover. */
  thumbnail: string | null;
};

export const VIDEO_TOPICS = ["Counselling process", "Choice filling", "Documents", "College reviews", "Strategy", "Results"] as const;

export type Video = {
  id: string;
  title: string;
  youtubeId: string | null;
  channel: string;
  source: "ours" | "curated";
  durationSec: number;
  topic: (typeof VIDEO_TOPICS)[number];
  states: string[];
  free: boolean;
  plans: PlanSlug[];
  notes: string;
  plays: number;
  status: "ok" | "unavailable";
  publishedAt: Date;
  hue: number;
  /** 16:9 image. YouTube videos default to YouTube's own thumbnail. Null → generated cover. */
  thumbnail: string | null;
};

export type Playlist = { id: string; title: string; videoIds: string[]; source: "ours" | "curated"; channel: string; plans: PlanSlug[]; hue: number };

export type Webinar = {
  id: string;
  title: string;
  description: string;
  topic: string;
  speaker: { name: string; bio: string };
  startsAt: Date;
  durationMin: number;
  joinUrl: string;
  recordingYoutubeId: string | null;
  hasRecording: boolean;
  slides: boolean;
  plans: PlanSlug[];
  status: ContentStatus;
  /** 16:9 image. Null → generated cover. */
  thumbnail: string | null;
};

export type ContactMessage = { id: string; name: string; email: string; message: string; createdAt: Date; handled: boolean };

export type ImportKind = "cutoff" | "seat_matrix" | "marks_rank";
export type ImportBatch = {
  id: string;
  kind: ImportKind;
  counselling: string | null;
  year: number;
  round: string | null;
  course: Course | null;
  source: string;
  rows: number;
  valid: number;
  warnings: number;
  errors: number;
  unmatched: number;
  uploadedBy: string;
  createdAt: Date;
  status: "preview" | "published" | "rolled_back" | "discarded";
  /** Stored validation report (Preview from lib/import), for uploaded batches. */
  report: unknown;
};

export type AuditEntry = { id: string; actorId: string; action: string; entity: string; entityId: string | null; summary: string; at: Date };

export type Faq = { id: string; q: string; a: string; page: "landing" | "rank" | "college" | "pricing" };

export type SiteContent = {
  hero: { headline: string; sub: string; badge: string };
  stats: { label: string; value: string }[];
  features: { title: string; text: string; icon: string }[];
  steps: { title: string; text: string }[];
  finalCta: string;
  howToBuy: string;
  faqs: Faq[];
  pages: Record<"privacy" | "terms" | "refund" | "disclaimer" | "contact", string>;
  emptyTexts: { applications: string; announcements: string; rankPredictorSoon: string };
};

export type Settings = {
  siteName: string;
  supportEmail: string;
  supportPhone: string;
  neetYear: number;
  digestTime: string;
  defaultValidityDays: number;
  maintenance: { on: boolean; text: string };
};

export type EmailTemplate = { key: string; name: string; subject: string; body: string };

export type CurrentUser = { id: string; email: string; name: string | null; role: Role };

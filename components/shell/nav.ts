import type { Feature } from "@/lib/access/features";

export type NavItem = { href: string; label: string; icon: string; feature?: Feature; spec: string };
export type NavGroup = { label?: string; items: NavItem[] };

/** Student sidebar (wireframe: StudentSidebar). `feature` shows a lock when the plan lacks it. */
export const STUDENT_NAV: NavGroup[] = [
  {
    items: [
      { href: "/app", label: "Home", icon: "house", spec: "S1" },
      { href: "/app/predictors/college", label: "Predictors", icon: "target", spec: "S2" },
      { href: "/app/seat-status", label: "Seat status", icon: "table", feature: "seat_status", spec: "S3" },
      { href: "/app/colleges", label: "Colleges", icon: "building", spec: "S4" },
      { href: "/app/shortlist", label: "Shortlist", icon: "star", feature: "shortlist_compare", spec: "S6" },
      { href: "/app/compare", label: "Compare", icon: "columns", feature: "shortlist_compare", spec: "S7" },
    ],
  },
  {
    label: "Updates",
    items: [
      { href: "/app/applications", label: "Applications", icon: "calendar", spec: "S8" },
      { href: "/app/announcements", label: "Announcements", icon: "megaphone", spec: "S9" },
    ],
  },
  {
    label: "Learn",
    items: [
      { href: "/app/ebooks", label: "Ebooks", icon: "book", feature: "ebooks", spec: "S10" },
      { href: "/app/videos", label: "Videos", icon: "play", spec: "S11" },
      { href: "/app/webinars", label: "Webinars", icon: "video", feature: "webinars", spec: "S12" },
    ],
  },
];

export const ADMIN_NAV: NavGroup[] = [
  { label: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: "gauge", spec: "A1" }] },
  {
    label: "People",
    items: [
      { href: "/admin/students", label: "Students", icon: "users", spec: "A2" },
      { href: "/admin/staff", label: "Staff", icon: "shield", spec: "A3" },
      { href: "/admin/plans", label: "Plans & access", icon: "key", spec: "A4" },
    ],
  },
  {
    label: "Data",
    items: [
      { href: "/admin/colleges", label: "Colleges", icon: "building", spec: "A5" },
      { href: "/admin/counsellings", label: "Counsellings", icon: "layers", spec: "A6" },
      { href: "/admin/data/cutoffs", label: "Cutoffs", icon: "table", spec: "A7" },
      { href: "/admin/data/seat-matrix", label: "Seat matrix", icon: "grid", spec: "A8" },
      { href: "/admin/data/marks-rank", label: "Marks vs rank", icon: "chart", spec: "A9" },
      { href: "/admin/data/imports", label: "Import history", icon: "upload", spec: "A10" },
      { href: "/admin/predictor-settings", label: "Predictor settings", icon: "sliders", spec: "A11" },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/announcements", label: "Announcements", icon: "megaphone", spec: "A12" },
      { href: "/admin/applications", label: "Applications", icon: "calendar", spec: "A13" },
      { href: "/admin/ebooks", label: "Ebooks", icon: "book", spec: "A14" },
      { href: "/admin/videos", label: "Videos", icon: "play", spec: "A15" },
      { href: "/admin/webinars", label: "Webinars", icon: "video", spec: "A16" },
    ],
  },
  {
    label: "Site",
    items: [
      { href: "/admin/site/landing", label: "Site content", icon: "file", spec: "A17" },
      { href: "/admin/settings", label: "Settings", icon: "settings", spec: "A18" },
    ],
  },
];

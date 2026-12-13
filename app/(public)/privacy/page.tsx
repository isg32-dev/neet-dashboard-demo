import type { Metadata } from "next";

import { StaticPage } from "@/components/public/static-page";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return <StaticPage title="Privacy policy" page="privacy" />;
}

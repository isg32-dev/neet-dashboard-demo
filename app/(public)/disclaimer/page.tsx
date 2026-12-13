import type { Metadata } from "next";

import { StaticPage } from "@/components/public/static-page";

export const metadata: Metadata = { title: "Disclaimer" };

export default function Page() {
  return <StaticPage title="Disclaimer" page="disclaimer" />;
}

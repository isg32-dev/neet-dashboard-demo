import type { Metadata } from "next";

import { StaticPage } from "@/components/public/static-page";

export const metadata: Metadata = { title: "Refund policy" };

export default function Page() {
  return <StaticPage title="Refund policy" page="refund" />;
}

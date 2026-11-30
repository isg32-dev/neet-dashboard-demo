import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";

export const metadata: Metadata = { title: "Site content" };

export default function SitecontentPage() {
  return <Placeholder title="Site content" spec="A17" />;
}

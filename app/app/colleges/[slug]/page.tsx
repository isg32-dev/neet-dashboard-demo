import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";

export const metadata: Metadata = { title: "College" };

export default function CollegePage() {
  return <Placeholder title="College" spec="S5" />;
}

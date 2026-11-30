import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";

export const metadata: Metadata = { title: "My shortlist" };

export default function MyshortlistPage() {
  return <Placeholder title="My shortlist" spec="S6" />;
}

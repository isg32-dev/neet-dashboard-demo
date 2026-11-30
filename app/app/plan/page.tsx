import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";

export const metadata: Metadata = { title: "My plan" };

export default function MyplanPage() {
  return <Placeholder title="My plan" spec="S14" />;
}

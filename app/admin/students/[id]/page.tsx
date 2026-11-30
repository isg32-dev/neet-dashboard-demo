import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";

export const metadata: Metadata = { title: "Student" };

export default function StudentPage() {
  return <Placeholder title="Student" spec="A2 (detail)" />;
}

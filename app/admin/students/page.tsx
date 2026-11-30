import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";

export const metadata: Metadata = { title: "Students" };

export default function StudentsPage() {
  return <Placeholder title="Students" spec="A2" />;
}

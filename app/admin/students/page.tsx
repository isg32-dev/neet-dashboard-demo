import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { StudentsTable } from "./students-table";

export const metadata: Metadata = { title: "Students" };

/** A2. Rows load from the database in M7 (after provisioning); until then the list is empty. */
export default function StudentsPage() {
  return (
    <>
      <PageHeader title="Students" description="Search, filter and manage student accounts and plans. Spec A2." />
      <StudentsTable rows={[]} />
    </>
  );
}

import type { Metadata } from "next";

import { StaticPage } from "@/components/public/static-page";

export const metadata: Metadata = { title: "Terms of use" };

export default function Page() {
  return <StaticPage title="Terms of use" page="terms" />;
}

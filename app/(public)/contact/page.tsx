import type { Metadata } from "next";

import { ContactForm } from "@/components/public/contact-form";
import { StaticPage } from "@/components/public/static-page";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Contact us" };

export default function Page() {
  return (
    <StaticPage title="Contact us" page="contact">
      <Card className="p-5"><ContactForm /></Card>
    </StaticPage>
  );
}

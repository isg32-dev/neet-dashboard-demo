"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toCsv, type CsvValue } from "@/lib/csv";

/** Client-side CSV download of rows the server already sent (the plan check happened on the server). */
export function CsvButton({ filename, headers, rows, label = "Download CSV" }: { filename: string; headers: string[]; rows: CsvValue[][]; label?: string }) {
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => {
        const url = URL.createObjectURL(new Blob([toCsv(headers, rows)], { type: "text/csv" }));
        const a = Object.assign(document.createElement("a"), { href: url, download: filename });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }}
    >
      <Download /> {label}
    </Button>
  );
}

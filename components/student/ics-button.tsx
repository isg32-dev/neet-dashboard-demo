"use client";

import { CalendarPlus } from "lucide-react";

import { Button } from "@/components/ui/button";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** "Add to calendar": builds a one-event .ics file in the browser. */
export function IcsButton({ id, title, start, minutes, url }: { id: string; title: string; start: string; minutes: number; url: string }) {
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => {
        const s = new Date(start);
        const e = new Date(s.getTime() + minutes * 60000);
        const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NEET Companion//Webinars//EN", "BEGIN:VEVENT", `UID:${id}@neet-companion`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(s)}`, `DTEND:${stamp(e)}`, `SUMMARY:${title.replace(/[,;]/g, " ")}`, `URL:${url}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
        const href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
        const a = Object.assign(document.createElement("a"), { href, download: `${id}.ics` });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(href), 1000);
      }}
    >
      <CalendarPlus /> Add to calendar
    </Button>
  );
}

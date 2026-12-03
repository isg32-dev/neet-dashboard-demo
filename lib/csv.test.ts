import { describe, expect, it } from "vitest";

import { csvField, toCsv } from "./csv";

describe("csvField", () => {
  it("quotes commas, quotes and line breaks", () => {
    expect(csvField("a,b")).toBe('"a,b"');
    expect(csvField('say "hi"')).toBe('"say ""hi"""');
    expect(csvField("two\nlines")).toBe('"two\nlines"');
  });
  it("neutralises spreadsheet formulas in text", () => {
    expect(csvField("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvField("+91 98")).toBe("'+91 98");
    expect(csvField("@x")).toBe("'@x");
  });
  it("keeps negative numbers numeric", () => {
    expect(csvField(-12)).toBe("-12");
  });
  it("writes empty for null, undefined and non-finite numbers", () => {
    expect([csvField(null), csvField(undefined), csvField(NaN)]).toEqual(["", "", ""]);
  });
  it("writes booleans as Yes/No and dates as ISO", () => {
    expect(csvField(true)).toBe("Yes");
    expect(csvField(new Date("2026-08-12T11:30:00Z"))).toBe("2026-08-12T11:30:00.000Z");
  });
});

describe("toCsv", () => {
  it("starts with a BOM, uses CRLF and puts headers first", () => {
    expect(toCsv(["Name", "Rank"], [["Test, College", 500]])).toBe('﻿Name,Rank\r\n"Test, College",500\r\n');
  });
});

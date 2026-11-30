import { describe, expect, it } from "vitest";
import { csvCell, safeCsvFilename, toCsv } from "@/lib/api/csv";

describe("CSV export safety", () => {
  it("escapes quotes, commas and newlines", () => {
    expect(csvCell('hello, "world"')).toBe('"hello, ""world"""');
    expect(csvCell("line\nbreak")).toBe('"line\nbreak"');
    expect(csvCell(null)).toBe("");
  });

  it("prevents spreadsheet formula injection", () => {
    expect(csvCell("=1+1")).toBe("'=1+1");
    expect(csvCell("+SUM(A1)")).toBe("'+SUM(A1)");
    expect(csvCell("-2+3")).toBe("'-2+3");
    expect(csvCell("@cmd")).toBe("'@cmd");
    expect(csvCell("\tmalicious")).toBe("'\tmalicious");
  });

  it("builds a header row and safe rows", () => {
    const csv = toCsv(
      [
        { key: "email", label: "Email" },
        { key: "name", label: "Name" },
      ],
      [{ email: "=HYPERLINK(evil)", name: 'A, "B"' }],
    );

    expect(csv.split("\r\n")[0]).toBe("Email,Name");
    expect(csv).toContain("'=HYPERLINK(evil)");
    expect(csv).toContain('"A, ""B"""');
  });

  it("creates a dated filename", () => {
    expect(safeCsvFilename("glowratio-waitlist")).toMatch(
      /^glowratio-waitlist-\d{4}-\d{2}-\d{2}\.csv$/,
    );
  });
});

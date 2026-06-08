import { generateBugReport } from "../src/report.js";
import { describe, it, expect } from "vitest";

describe("generateBugReport", () => {
  it("returns valid markdown with expected sections", async () => {
    const report = await generateBugReport();
    expect(report).toContain("## System Summary");
    expect(report).toContain("## Diagnostic Results");
    expect(report).toContain("## Reproduction Checklist");
    expect(report).toContain("## Environment Summary");
  });

  it("does not include raw API key values", async () => {
    const report = await generateBugReport();
    // Should not contain patterns like "key: sk-abc123" or "token=secret123"
    const apiKeyPattern = /(?:api[_-]?key|token|secret)\s*[:=]\s*\S{10,}/gi;
    const matches = report.match(apiKeyPattern);
    if (matches) {
      // If any match exists, it must contain [REDACTED]
      matches.forEach((m) => {
        expect(m.toLowerCase()).toContain("[redacted]");
      });
    }
  });

  it("includes Node.js version and platform info", async () => {
    const report = await generateBugReport();
    expect(report).toContain(process.version);
    expect(report).toContain(process.platform);
  });

  it("includes timestamp", async () => {
    const report = await generateBugReport();
    // ISO timestamp pattern
    expect(report).toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });
});

#!/usr/bin/env tsx
import { Command } from "commander";
import { runAllChecks } from "./checks.js";
import { generateBugReport } from "./report.js";

const program = new Command();

program
  .name("local-ai-doctor")
  .description("Local AI environment health checker")
  .version("0.0.1");

program
  .command("check")
  .description("Run all environment health checks")
  .option("-o, --output <format>", "Output format: table (default) or json", "table")
  .action(async (opts) => {
    const results = await runAllChecks();
    if (opts.output === "json") {
      console.log(JSON.stringify(results, null, 2));
      return;
    }
    results.forEach((r) => {
      const icon = r.passed ? "✅" : "❌";
      console.log(`${icon} ${r.name}: ${r.details}`);
    });
  });

program
  .command("bug-report")
  .description("Generate a ready-to-paste GitHub bug report")
  .argument("[file]", "Output file (default: stdout)")
  .option("-o, --output <file>", "Output file path")
  .action(async (file, opts) => {
    const outputPath = file || opts.output;
    const report = await generateBugReport();
    if (outputPath) {
      await Bun.write(outputPath, report);
      console.log(`Bug report written to ${outputPath}`);
    } else {
      console.log(report);
    }
  });

program.parse();

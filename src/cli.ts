#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runDefaultChecks } from './checks.js';
import { summarizeResults, toConsoleReport, toMarkdownReport } from './report.js';

interface CliOptions {
  markdownPath?: string;
  json: boolean;
  help: boolean;
}

async function main(argv: string[]): Promise<number> {
  const options = parseArgs(argv);

  if (options.help) {
    console.log(helpText());
    return 0;
  }

  const results = await runDefaultChecks();
  const summary = summarizeResults(results);

  if (options.json) {
    console.log(JSON.stringify({ summary, results }, null, 2));
  } else {
    console.log(toConsoleReport(results));
  }

  if (options.markdownPath) {
    const outputPath = resolve(options.markdownPath);
    await writeFile(
      outputPath,
      toMarkdownReport(results, { appName: 'Local AI Doctor', generatedAt: new Date() }),
      'utf8'
    );
    console.log(`\nMarkdown report written to ${outputPath}`);
  }

  return summary.fail > 0 ? 1 : 0;
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = { json: false, help: false };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--json') {
      options.json = true;
    } else if (arg === '--markdown' || arg === '-m') {
      const value = argv[index + 1];
      if (!value) {
        throw new Error('--markdown requires a file path');
      }
      options.markdownPath = value;
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function helpText(): string {
  return `Local AI Doctor\n\nDiagnose your local AI development setup in one command.\n\nUsage:\n  local-ai-doctor [options]\n\nOptions:\n  --json              Print machine-readable JSON\n  -m, --markdown PATH Write a Markdown report\n  -h, --help          Show help\n`;
}

main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });

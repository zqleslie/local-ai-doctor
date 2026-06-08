import type { CheckResult, CheckStatus, ReportOptions, Summary } from './types.js';

const ICONS: Record<CheckStatus, string> = {
  pass: '✅',
  warn: '⚠️',
  fail: '❌',
  skipped: '⏭️'
};

export function summarizeResults(results: CheckResult[]): Summary {
  return results.reduce<Summary>(
    (summary, result) => {
      summary[result.status] += 1;
      return summary;
    },
    { pass: 0, warn: 0, fail: 0, skipped: 0 }
  );
}

export function toConsoleReport(results: CheckResult[]): string {
  const summary = summarizeResults(results);
  const lines = [
    'Local AI Doctor',
    `Result: ${summary.pass} passed, ${summary.warn} warnings, ${summary.fail} failed, ${summary.skipped} skipped`,
    ''
  ];

  for (const result of results) {
    lines.push(`${ICONS[result.status]} ${result.label}: ${result.message}`);
    if (result.suggestion) {
      lines.push(`   Fix: ${result.suggestion}`);
    }
  }

  return lines.join('\n');
}

export function toMarkdownReport(results: CheckResult[], options: ReportOptions): string {
  const summary = summarizeResults(results);
  const lines = [
    `# ${options.appName} Report`,
    '',
    `Generated at: ${options.generatedAt.toISOString()}`,
    '',
    '## Summary',
    '',
    `- Passed: ${summary.pass}`,
    `- Warnings: ${summary.warn}`,
    `- Failed: ${summary.fail}`,
    `- Skipped: ${summary.skipped}`,
    '',
    '## Checks',
    '',
    '| Status | Check | Message | Suggestion |',
    '| --- | --- | --- | --- |'
  ];

  for (const result of results) {
    lines.push(
      `| ${ICONS[result.status]} | ${escapeTable(result.label)} | ${escapeTable(result.message)} | ${escapeTable(result.suggestion ?? '')} |`
    );
  }

  lines.push('');
  return lines.join('\n');
}

function escapeTable(value: string): string {
  return value.split('|').join('\\|').split('\n').join(' ');
}

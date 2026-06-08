import { describe, expect, it } from 'vitest';
import { summarizeResults, toMarkdownReport } from '../src/report.js';
import type { CheckResult } from '../src/types.js';

const results: CheckResult[] = [
  { id: 'git', label: 'Git', status: 'pass', message: 'git version 2.50.1' },
  { id: 'docker', label: 'Docker', status: 'fail', message: 'Docker is not running', suggestion: 'Start Docker Desktop and retry.' },
  { id: 'openai-key', label: 'OPENAI_API_KEY', status: 'warn', message: 'Missing optional key', suggestion: 'Set it only if you use OpenAI.' }
];

describe('reporting', () => {
  it('summarizes pass, warn, and fail counts', () => {
    expect(summarizeResults(results)).toEqual({ pass: 1, warn: 1, fail: 1, skipped: 0 });
  });

  it('renders a markdown report with suggestions', () => {
    const markdown = toMarkdownReport(results, { appName: 'Local AI Doctor', generatedAt: new Date('2026-01-02T03:04:05Z') });

    expect(markdown).toContain('# Local AI Doctor Report');
    expect(markdown).toContain('| ❌ | Docker | Docker is not running | Start Docker Desktop and retry. |');
    expect(markdown).toContain('Generated at: 2026-01-02T03:04:05.000Z');
  });
});

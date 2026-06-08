export type CheckStatus = 'pass' | 'warn' | 'fail' | 'skipped';

export interface CheckResult {
  id: string;
  label: string;
  status: CheckStatus;
  message: string;
  suggestion?: string;
}

export interface Summary {
  pass: number;
  warn: number;
  fail: number;
  skipped: number;
}

export interface ReportOptions {
  appName: string;
  generatedAt: Date;
}

export type PortProbe = (port: number) => Promise<boolean>;

export type CommandRunner = (command: string, args: string[]) => Promise<{
  ok: boolean;
  stdout: string;
  stderr: string;
}>;

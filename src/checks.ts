import { execFile } from 'node:child_process';
import * as net from 'node:net';
import * as os from 'node:os';
import { promisify } from 'node:util';
import type { CheckResult, CommandRunner, PortProbe } from './types.js';

const execFileAsync = promisify(execFile);

export const DEFAULT_ENV_VARS = [
  'OPENAI_API_KEY',
  'ANTHROPIC_API_KEY',
  'OPENROUTER_API_KEY',
  'GEMINI_API_KEY',
  'GROQ_API_KEY',
  'HF_TOKEN'
];

export const DEFAULT_PORTS = [3000, 5173, 8000, 8080, 11434];

export async function defaultCommandRunner(command: string, args: string[]) {
  const attempts = [
    () => execFileAsync(command, args, { timeout: 5_000 }),
    () => execFileAsync('bash', ['-lc', [command, ...args].map(shellQuote).join(' ')], { timeout: 5_000 })
  ];

  let lastError: { stdout?: string; stderr?: string; message?: string } | undefined;

  for (const attempt of attempts) {
    try {
      const { stdout, stderr } = await attempt();
      return { ok: true, stdout: String(stdout).trim(), stderr: String(stderr).trim() };
    } catch (error) {
      lastError = error as { stdout?: string; stderr?: string; message?: string };
    }
  }

  return {
    ok: false,
    stdout: String(lastError?.stdout ?? '').trim(),
    stderr: String(lastError?.stderr ?? lastError?.message ?? '').trim()
  };
}

export async function checkCommand(
  label: string,
  command: string,
  args: string[],
  suggestion: string,
  runner: CommandRunner = defaultCommandRunner
): Promise<CheckResult> {
  const candidates = command.endsWith('.cmd') ? [command] : [command, `${command}.cmd`];

  for (const candidate of candidates) {
    const result = await runner(candidate, args);
    if (result.ok) {
      return {
        id: `cmd:${command}`,
        label,
        status: 'pass',
        message: firstLine(result.stdout) || 'Installed'
      };
    }
  }

  return {
    id: `cmd:${command}`,
    label,
    status: 'fail',
    message: 'Not found or not working',
    suggestion
  };
}

export async function checkEnvVars(
  names: string[] = DEFAULT_ENV_VARS,
  env: NodeJS.ProcessEnv = process.env
): Promise<CheckResult[]> {
  return names.map((name) => {
    const configured = Boolean(env[name]?.trim());
    return {
      id: `env:${name}`,
      label: name,
      status: configured ? 'pass' : 'warn',
      message: configured ? 'Configured' : 'Missing optional key',
      suggestion: configured ? undefined : `Set ${name} only if your local AI stack uses this provider.`
    };
  });
}

export async function checkPorts(ports: number[] = DEFAULT_PORTS, probe: PortProbe = isPortInUse): Promise<CheckResult[]> {
  const results = await Promise.all(
    ports.map(async (port) => {
      const busy = await probe(port);
      return {
        id: `port:${port}`,
        label: `Port ${port}`,
        status: busy ? 'warn' : 'pass',
        message: busy ? 'Port is already in use' : 'Port is available',
        suggestion: busy ? `Stop the process using port ${port}, or configure your app to use a different port.` : undefined
      } satisfies CheckResult;
    })
  );

  return results;
}

export async function checkSystem(): Promise<CheckResult> {
  return {
    id: 'system:os',
    label: 'Operating system',
    status: 'pass',
    message: `${os.type()} ${os.release()} (${os.platform()} ${os.arch()})`
  };
}

export async function runDefaultChecks(): Promise<CheckResult[]> {
  const commandChecks = await Promise.all([
    checkCommand('Git', 'git', ['--version'], 'Install Git and make sure it is available in PATH.'),
    checkCommand('Node.js', 'node', ['--version'], 'Install Node.js 20+ from https://nodejs.org/.'),
    checkCommand('npm', 'npm', ['--version'], 'Install npm with Node.js or use a compatible package manager.'),
    checkCommand('Python', 'python', ['--version'], 'Install Python 3.11+ and make sure it is available in PATH.'),
    checkCommand('Docker', 'docker', ['--version'], 'Install Docker Desktop, start it, and retry.')
  ]);

  return [await checkSystem(), ...commandChecks, ...(await checkEnvVars()), ...(await checkPorts())];
}

export async function isPortInUse(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once('error', () => resolve(true));
    server.once('listening', () => {
      server.close(() => resolve(false));
    });

    server.listen(port, '127.0.0.1');
  });
}

function firstLine(value: string): string {
  return value.split(/\r?\n/).find(Boolean) ?? '';
}

function shellQuote(value: string): string {
  return `'${value.split("'").join("'\\''")}'`;
}

import { describe, expect, it } from 'vitest';
import { checkCommand, checkEnvVars, checkPorts } from '../src/checks.js';
import type { CommandRunner, PortProbe } from '../src/types.js';

describe('checks', () => {
  it('warns when optional AI provider env vars are missing', async () => {
    const results = await checkEnvVars(['OPENAI_API_KEY', 'ANTHROPIC_API_KEY'], {});

    expect(results).toEqual([
      expect.objectContaining({ id: 'env:OPENAI_API_KEY', status: 'warn', label: 'OPENAI_API_KEY' }),
      expect.objectContaining({ id: 'env:ANTHROPIC_API_KEY', status: 'warn', label: 'ANTHROPIC_API_KEY' })
    ]);
  });

  it('passes when an env var is present without leaking its secret value', async () => {
    const results = await checkEnvVars(['OPENAI_API_KEY'], { OPENAI_API_KEY: 'sk-secret-value' });

    expect(results[0]).toMatchObject({ id: 'env:OPENAI_API_KEY', status: 'pass', message: 'Configured' });
    expect(JSON.stringify(results)).not.toContain('sk-secret-value');
  });

  it('reports busy and free ports using an injectable probe', async () => {
    const probe: PortProbe = async (port) => port === 3000;
    const results = await checkPorts([3000, 11434], probe);

    expect(results).toEqual([
      expect.objectContaining({ id: 'port:3000', status: 'warn', message: 'Port is already in use' }),
      expect.objectContaining({ id: 'port:11434', status: 'pass', message: 'Port is available' })
    ]);
  });

  it('falls back to a .cmd executable on Windows-style commands', async () => {
    const calls: string[] = [];
    const runner: CommandRunner = async (command) => {
      calls.push(command);
      return command === 'npm.cmd'
        ? { ok: true, stdout: '11.13.0', stderr: '' }
        : { ok: false, stdout: '', stderr: 'ENOENT' };
    };

    const result = await checkCommand('npm', 'npm', ['--version'], 'Install npm.', runner);

    expect(calls).toEqual(['npm', 'npm.cmd']);
    expect(result).toMatchObject({ id: 'cmd:npm', status: 'pass', message: '11.13.0' });
  });
});

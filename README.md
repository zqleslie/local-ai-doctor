# Local AI Doctor

Diagnose your local AI stack before it breaks.

Local AI Doctor is an open-source CLI that checks the common things that break local AI and agent app setups: Git, Node.js, npm, Python, Docker, provider API key environment variables, and common development ports.

It is built for developers, OSS contributors, and maintainers who need a quick, shareable environment report before debugging an issue.

## Why this exists

A lot of users fail before they even reach the app: missing dependencies, broken PATH, Docker not running, missing API keys, or port conflicts. Local AI Doctor gives them one command that produces a clear checklist and optional Markdown report.

## Features

- Checks OS information
- Checks Git, Node.js, npm, Python, and Docker availability
- Checks common AI provider env vars without leaking secret values
- Checks common local AI/dev ports: 3000, 5173, 8000, 8080, 11434
- Prints a readable terminal report
- Can export Markdown for GitHub issues
- Can output JSON for automation
- Tested with Vitest

## Quick start

```bash
npm install
npm run build
node dist/cli.js
```

During development:

```bash
npm run dev
npm test
npm run build
```

Export a Markdown report:

```bash
node dist/cli.js --markdown report.md
```

Output JSON:

```bash
node dist/cli.js --json
```

## Example output

```text
Local AI Doctor
Result: 8 passed, 6 warnings, 1 failed, 0 skipped

✅ Operating system: Windows_NT 10.0.19045 (win32 x64)
✅ Git: git version 2.50.1
✅ Node.js: v24.16.0
❌ Docker: Not found or not working
   Fix: Install Docker Desktop, start it, and retry.
⚠️ OPENAI_API_KEY: Missing optional key
   Fix: Set OPENAI_API_KEY only if your local AI stack uses this provider.
⚠️ Port 3000: Port is already in use
   Fix: Stop the process using port 3000, or configure your app to use a different port.
```

## Roadmap

- Add presets for popular AI apps: Ollama, Open WebUI, Hermes Agent, ComfyUI
- Detect uv, pnpm, bun, and WSL-specific issues
- Add log collection with secret redaction
- Add GitHub issue template generation
- Add Electron desktop UI after the CLI is stable

## Contributing

Bug reports and pull requests are welcome. Please include:

1. Your OS
2. Command you ran
3. Output from `local-ai-doctor --markdown report.md`
4. What you expected to happen
5. What actually happened

## License

MIT

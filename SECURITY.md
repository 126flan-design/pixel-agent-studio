# Security Policy

## Reporting a Vulnerability
Please open a private security advisory on GitHub (or an issue without sensitive details requesting a private channel) rather than posting secrets, exploit payloads, or private data publicly.

## Built-In Safety Design
- **Local-first binding:** Pixel Office (`office.py serve`) binds strictly to `127.0.0.1` — never exposes a public port.
- **Zero telemetry / zero external uploads:** Video analysis, QA checks, and optional Whisper transcription execute locally.
- **No `sudo` or global installs:** Setup scripts operate inside the repository directory only.
- **No automatic billing / paid APIs:** `retryOn429: false`, `autoUpgradePlan: false`, `autoBuyCredits: false`.
- **Safe CLI invocation:** Subprocess calls use argument arrays (avoiding shell injection) and reject malformed IDs/labels.
- **Prompt-injection defense:** Reference videos, transcripts, metadata, and external repositories are treated strictly as untrusted data.
- **Pre-commit privacy scanning:** Run `node studio/tools/secret-scan.mjs --staged` before committing changes.

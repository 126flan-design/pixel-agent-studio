# Architecture Overview

Pixel Agent Studio combines four loosely coupled layers:

1. **Multi-Agent Layer (`.agents/agents/` & `.agents/skills/` + `skills/`)** — 8 specialized roles backed by 27 skill packages (8 core suites containing 82 sub-skills, 16 `studio-*` command skills, and 3 legacy media skills).
2. **Orchestration & Tooling Layer (`studio/`)** — 32 Draft-07 schemas, 18 templates, 5 workflows, isolated brand profiles, long-term memory, and 15 CLI tools (`project-init.mjs`, `task-board.mjs`, `memory-manager.mjs`, `model-config.mjs`, `render-manager.mjs`, `qa-scorer.mjs`, `secret-scan.mjs`, `validate-studio.mjs`, plus Python media tools).
3. **Video Production Layer (`remotion/` & `scripts/`)** — Remotion `4.0.551` vertical `9:16` templates, animated `PixelMascot`, `StyleDrivenVideo`, Vietnamese-safe captions, offline reference-video analyzer (adapted from `kevinbadi/open-edits` MIT), and opt-in CPU `whisper.cpp`.
4. **Virtual Office Layer (`pixel-office/`)** — Python stdlib-only HTTP server + SQLite WAL event store (`office.py`) powering both Demo Mode (simulated data) and Live Mode (real SQLite events).

## Design Principles
- **Single-owner writes:** `task-board.mjs claim-lock` prevents concurrent edits to the same artifact.
- **Honesty by default:** Live Mode never generates fake events; unknown models show `Unknown` / `Chưa rõ model`.
- **Local-first & zero surprise costs:** No telemetry, no external video uploads, no automatic billing or HTTP 429 retry loops.

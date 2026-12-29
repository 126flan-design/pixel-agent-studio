<div align="center">

<img src="assets/logo.png" alt="Pixel Agent Studio Logo" width="120" />

<br />

<img src="assets/banner.png" alt="Pixel Agent Studio Banner" width="100%" />

# Pixel Agent Studio

**An open-source multi-agent video production studio featuring 8 specialized AI agents, reusable skills, automated video editing and a real-time pixel art virtual office.**

[English](./README.md) | [Tiếng Việt](./README.vi.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-7754EA.svg)](./LICENSE)
[![Python 3.9+](https://img.shields.io/badge/Python-3.9%2B-3776AB.svg)](https://www.python.org/)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933.svg)](https://nodejs.org/)
[![Remotion 4.0](https://img.shields.io/badge/Remotion-4.0.551-0B84F3.svg)](https://www.remotion.dev/)
[![Platforms](https://img.shields.io/badge/Platforms-Linux%20%7C%20macOS%20%7C%20Windows%20%7C%20WSL2-329D87.svg)](./docs/installation.md)
[![CI](https://github.com/126flan-design/pixel-agent-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/126flan-design/pixel-agent-studio/actions/workflows/ci.yml)

<br />

<img src="assets/office-preview.gif" alt="Pixel Agent Studio Virtual Office Demo" width="90%" />

*Studio 08 running in Demo Mode (simulated 8-agent workflow including Quality Controller rejection & revision return).*

</div>

---

## 1. Introduction

**Pixel Agent Studio** turns vertical short-form video creation into a structured, observable multi-agent production pipeline. Instead of relying on one giant prompt, work is delegated across **8 specialized AI roles** backed by **27 reusable skill packages (82 sub-skills)**, **Remotion `4.0.551` templates**, local media/QA tools, and a cozy **Studio 08 pixel art virtual office** powered by Python's standard library and SQLite.

## 2. Why Pixel Agent Studio?

- **Structured team instead of chaotic prompts:** Each agent owns distinct files and cannot silently overwrite another role's work.
- **Observable collaboration:** Watch real task handoffs (`Sent` vs `Received`), blocked states, and revision loops inside Pixel Office.
- **Honest by design:** Live Mode never invents fake events; unverified models display `Unknown` / `Chưa rõ model`.
- **Beginner-friendly onboarding:** Try the virtual office in **Quick Demo** mode with Python 3.9+ stdlib alone — zero API keys, zero `npm install`, zero `sudo`.
- **Local-first privacy:** Reference analysis, QA checks, and optional Whisper transcription stay on your machine.

## 3. Features

- **8 Custom AI Agents** (`.agents/agents/*.md`) configured for Antigravity with safe YAML frontmatter.
- **27 Skill Packages** registered via `.agents/skills.json`: **8 core suites (82 sub-skills)** + **16 `studio-*` command skills** + **3 legacy media skills**.
- **Studio 08 Pixel Office (`pixel-office/`)**: Dual **Demo Mode** & **Live Mode**, bilingual **EN / VI** UI, Play/Pause/Restart/Speed (`0.5×–4×`), role + model displayed on the **same line**.
- **Flexible Model Tier Presets** (`default`, `gemini-only`, `low-quota`, `high-quality`, `custom`).
- **Remotion `9:16` Video Engine (`remotion/`)**: `StudioShowcaseDemo`, `StyleDrivenVideo`, animated `PixelMascot`, and Vietnamese-diacritic-safe captions.
- **Offline Reference Analyzer** (`scripts/analyze-reference.py`), adapted cleanly from `kevinbadi/open-edits` (MIT License).
- **Independent QA Gate**: 100-point rubric, 9 zero-tolerance blocking defects, max 3 automatic revision loops.
- **Safety & Privacy Scanner** (`studio/tools/secret-scan.mjs`) + **GitHub Actions CI**.

## 4. Live Demo or Local Demo

Try Pixel Office locally with **zero API keys** or AI calls:

```bash
git clone https://github.com/126flan-design/pixel-agent-studio.git
cd pixel-agent-studio
bash scripts/start.sh --mode demo   # macOS / Linux / WSL2
# or on Windows PowerShell:
powershell -File scripts/start.ps1 -Mode demo
```

Open `http://localhost:8765` in your browser. View release notes and download the source archive from [GitHub Release v1.0.0](https://github.com/126flan-design/pixel-agent-studio/releases/tag/v1.0.0) (direct ZIP: [v1.0.0.zip](https://github.com/126flan-design/pixel-agent-studio/archive/refs/tags/v1.0.0.zip)).

## 5. Screenshots

| Office Overview (Demo Mode) | Mid-Handoff Animation |
| :---: | :---: |
| ![Office Overview](assets/office-overview.png) | ![Agent Handoff](assets/agent-handoff.png) |

| Quality Review & Revision Return | Live Mode (Real SQLite Events) |
| :---: | :---: |
| ![Quality Review](assets/quality-review.png) | ![Live Dashboard](assets/live-dashboard.png) |

## 6. Meet the 8 Agents

| # | Agent ID | Default Tier | Role | Key Outputs |
|---:|---|---|---|---|
| 01 | `executive-producer` | `inherit` | Sole coordinator, brief, task board & delivery | `production-brief.md`, `task-board.json`, `final-delivery-report.md` |
| 02 | `film-director` | `pro` | Reference analysis, storyboard, shot list & direction | `director-treatment.md`, `storyboard.json`, `filming-guide.md`, `style.json` |
| 03 | `viral-strategist` | `pro` | Audience insight, 10 hooks, retention & SEO | `audience-insight.md`, `hook-candidates.json`, `retention-plan.json` |
| 04 | `creative-writer` | `pro` | Storytelling concepts, 9-column script & captions text | `creative-concepts.md`, `script-final.md`, `voiceover-script.txt` |
| 05 | `visual-director` | `flash` | Footage intake, quality checks, palette & typography | `asset-manifest.json`, `selected-clips.json`, `missing-shots.md` |
| 06 | `sound-designer` | `flash` | Local Whisper captions, `-14..-16 LUFS`, ducking & SFX | `transcript.json`, `captions.srt`, `audio-timeline.json` |
| 07 | `video-editor` | `pro` | Remotion React/TS compositions, transitions & render | `edit-decision-list.json`, `preview-v1.mp4`, `final.mp4` |
| 08 | `quality-controller` | `pro` | Independent 100-pt QA audit & revision requests | `qa-report.md`, `quality-score.json`, `revision-requests.json` |

## 7. How It Works

1. Provide a **brief** (and optionally raw videos, voiceover audio, or a reference clip).
2. **`executive-producer`** initializes an isolated `projects/<id>/` folder and assigns tasks via `task-board.json`.
3. Specialists work in phases (**Research → Script → Storyboard → Production → Rough Cut → Post → QA → Delivery**), using single-owner file locks (`claim-lock`).
4. Each agent emits real status events (`start`, `update`, `sent`, `received`, `blocked`, `error`, `done`) to `pixel-office/backend/office.py`.
5. **`quality-controller`** independently scores the rendered video and returns revision tasks if any defect is found (up to **3 automatic rounds**).

## 8. System Architecture

```mermaid
flowchart LR
  User["Creator (Brief & Media)"] --> EP["executive-producer"]
  EP --> Agents[".agents/ (8 Agents + 27 Skills)"]
  Agents --> Studio["studio/ (Schemas, Locks, CLI, Memory)"]
  Studio --> Remotion["remotion/ & scripts/ (Render, Style, QA)"]
  Agents -->|office.py emit| SQLite[("events.sqlite (WAL)")]
  SQLite -->|1s poll| Office["Pixel Office UI (Studio 08)"]
```

## 9. Agent Collaboration

```mermaid
sequenceDiagram
  participant EP as Producer
  participant VS as Strategist
  participant CW as Writer
  participant FD as Director
  participant VD as Visuals/Sound
  participant VE as Editor
  participant QC as QA Review
  EP->>VS: production-brief.md (sent)
  VS->>CW: hook-candidates.json (sent)
  CW->>FD: script-final.md (sent)
  FD->>VD: shot-list.csv (sent)
  VD->>VE: selected-clips & captions (sent)
  VE->>QC: preview-v1.mp4 (sent)
  QC-->>VE: revision-requests.json (if defect)
  VE->>QC: preview-v2.mp4 (re-submit)
  QC->>EP: final-approval.json (95–100 PASS)
```

## 10. Pixel Office

- **Demo Mode (`--mode demo`)**: Runs immediately without API keys or real AI calls. Banner explicitly states **simulated data**. Controls: **Play/Pause**, **Restart**, **Speed (`0.5×–4×`)**, **EN / VI**.
- **Live Mode (`--mode live`)**: Reads strictly from `pixel-office/backend/events.sqlite` via `127.0.0.1:8765`. Shows **multi-project selector**, **Sent vs Received** distinction, **blocked/error alerts**, **last updated timestamp**, **Offline** indicator, and **zero fabricated events** when empty.

See [`docs/pixel-office.md`](./docs/pixel-office.md) and [`docs/live-integration.md`](./docs/live-integration.md).

## 11. Quick Start

```bash
git clone https://github.com/126flan-design/pixel-agent-studio.git
cd pixel-agent-studio

# macOS / Linux / WSL2
bash scripts/setup.sh --mode demo
bash scripts/start.sh --mode demo

# Windows PowerShell
powershell -File scripts/setup.ps1 -Mode demo
powershell -File scripts/start.ps1 -Mode demo
```

## 12. Installation

| Mode | Requirements | Command (Linux/macOS/WSL2) | Command (Windows PowerShell) |
|---|---|---|---|
| **A. Quick Demo** (Pixel Office only) | Python 3.9+ (stdlib) | `bash scripts/setup.sh --mode demo` | `powershell -File scripts/setup.ps1 -Mode demo` |
| **B. Full Studio** (+ Remotion & CLI) | Python 3.9+, Node.js 20+ | `bash scripts/setup.sh --mode full` | `powershell -File scripts/setup.ps1 -Mode full` |
| **B+ Opt-in Whisper** | Above + local build tools | `bash scripts/setup.sh --mode full --with-whisper` | `powershell -File scripts/setup.ps1 -Mode full -WithWhisper` |

No `sudo`, no global installs, no PowerShell execution-policy edits, and no automatic downloads of large Whisper models. See [`docs/installation.md`](./docs/installation.md).

## 13. Model Configuration

Antigravity Custom Subagents accept generic model tier enums (`inherit`, `pro`, `flash`, `flash_lite`) rather than vendor-specific model names. Switch presets safely anytime:

```bash
node studio/tools/model-config.mjs list
node studio/tools/model-config.mjs apply --preset gemini-only
node studio/tools/model-config.mjs apply --preset low-quota
node studio/tools/model-config.mjs apply --preset high-quality
node studio/tools/model-config.mjs apply --preset custom --set creative-writer=pro --set visual-director=flash
```

See [`docs/model-configuration.md`](./docs/model-configuration.md).

## 14. Usage Examples

- **Basic Project Brief & Task Board:** [`examples/basic-project/`](./examples/basic-project/)
- **Style-Driven Remotion Props:** [`examples/video-editing/`](./examples/video-editing/)
- **Live Mode Event Simulator (for plumbing tests):** [`examples/pixel-office-demo/`](./examples/pixel-office-demo/)
- **Reference Style Preset Sample:** [`examples/reference-analysis/`](./examples/reference-analysis/)

## 15. Example Prompts

Ready-to-paste bilingual (EN + VI) prompts under [`examples/prompts/`](./examples/prompts/):

1. [`01-start-studio.md`](./examples/prompts/01-start-studio.md) · 2. [`02-generate-ideas.md`](./examples/prompts/02-generate-ideas.md) · 3. [`03-write-script.md`](./examples/prompts/03-write-script.md) · 4. [`04-analyze-reference.md`](./examples/prompts/04-analyze-reference.md) · 5. [`05-edit-video.md`](./examples/prompts/05-edit-video.md)
6. [`06-create-animation.md`](./examples/prompts/06-create-animation.md) · 7. [`07-review-video.md`](./examples/prompts/07-review-video.md) · 8. [`08-revise-video.md`](./examples/prompts/08-revise-video.md) · 9. [`09-open-pixel-office.md`](./examples/prompts/09-open-pixel-office.md) · 10. [`10-full-production.md`](./examples/prompts/10-full-production.md)

## 16. Supported Platforms

| Platform | Setup Script | Test Status |
|---|---|---|
| **Linux** (Ubuntu 24.04) | `scripts/setup.sh` | Verified in local tests & GitHub Actions CI |
| **macOS** | `scripts/setup.sh` | Not tested in this Linux release environment |
| **Windows PowerShell** | `scripts/setup.ps1` | Not tested in this Linux release environment |
| **WSL2** | `scripts/setup.sh` | Not tested separately |

## 17. System Requirements

- **Quick Demo:** Python `3.9+` with built-in `sqlite3`, modern browser, ~20 MB free disk.
- **Full Studio:** Python `3.9+`, Node.js `20.19+`, npm, FFmpeg/FFprobe (bundled with Remotion compositor or installed locally), 4+ CPU cores & 8 GB RAM recommended. Optional: `Pillow`, `PyAV` for frame/audio QA contact sheets.

## 18. Limitations

- **Not free of AI quotas:** Source code is MIT-licensed and Demo Mode requires zero API keys, but running the 8 AI agents requires your own Antigravity/AI provider quota.
- **Commercial Remotion License:** Free for individuals and organizations with ≤3 employees; larger commercial teams require a paid Remotion Company License (see [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)).
- **Model ID transparency:** Antigravity frontmatter only supports tier enums (`inherit`/`pro`/`flash`/`flash_lite`), and shell subagents may not verify exact vendor model IDs — Pixel Office shows `Unknown` / `Chưa rõ model` when unverified.
- **Skills packaging:** Contains **27 real skill packages** (8 core bundles = 82 sub-skills + 16 `studio-*` command skills + 3 legacy skills), consolidated rather than 37 separate files.
- **Live agent testing scope:** Real two-agent handoff (`creative-writer` → `film-director`) was verified on the private source workspace prior to sanitization; this public release CI runs automated unit, HTTP, schema, secret-scan, and lint tests without live AI calls.
- **Vietnamese Whisper accuracy:** Optional local `whisper.cpp` integration has not yet been benchmarked on real user-supplied Vietnamese voiceover recordings.

## 19. Roadmap

- Cross-platform automated CI matrix (macOS & Windows PowerShell).
- Additional reusable Remotion motion templates & Lottie/2.5D storytelling scenes.
- Optional SQLite event export (JSON/CSV) and timeline scrubber inside Pixel Office.
- Community-contributed brand presets and skill packs.

## 20. Contributing

Contributions are welcome! Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`SECURITY.md`](./SECURITY.md) before opening a Pull Request.

## 21. Credits

- Reference-analysis methodology adapted from **`kevinbadi/open-edits`** (MIT License).
- Built on **Remotion**, **Python stdlib**, **SQLite**, **whisper.cpp** (opt-in), **Be Vietnam Pro**, and **Montserrat** (SIL OFL-1.1). Full attributions in [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

## 22. License

Original code, agent definitions, templates, and documentation are licensed under the **[MIT License](./LICENSE)**. Third-party dependencies, models, fonts, and binaries remain under their own respective licenses listed in [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

## 23. Author

**Lê Hữu Đức** — [@126flan-design](https://github.com/126flan-design)

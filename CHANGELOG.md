# Changelog

All notable changes to **Pixel Agent Studio** are documented here.

## [1.0.0] - 2026-12-29
### Added
- **8 Specialized AI Agents** under `.agents/agents/` (`executive-producer`, `film-director`, `viral-strategist`, `creative-writer`, `visual-director`, `sound-designer`, `video-editor`, `quality-controller`) with Antigravity-compatible YAML frontmatter and Pixel Office reporting protocol.
- **27 Skill Packages** (8 core domain suites containing **82 sub-skills** + **16 `studio-*` command skills** + **3 legacy media skills**).
- **Pixel Office (`pixel-office/`)** featuring the Studio 08 pastel pixel-art virtual office, **Demo Mode** (bilingual EN/VI simulated 8-agent workflow with QC rejection & revision loop, Play/Pause/Restart/Speed), **Live Mode** (real-time SQLite WAL event polling, zero fabricated events, Sent vs Received tracking, offline detection), and stdlib-only Python backend (`office.py`).
- **Flexible Model Presets** (`default`, `gemini-only`, `low-quota`, `high-quality`, `custom`) via `studio/tools/model-config.mjs`.
- **Reusable Remotion `4.0.551` Templates** (`remotion/`) including `StudioShowcaseDemo`, `StyleDrivenVideo`, animated `PixelMascot`, and Vietnamese-safe typography components.
- **Cross-Platform Setup & Verification Scripts** (`setup.sh`, `setup.ps1`, `start.sh`, `start.ps1`, `verify.py`) supporting Quick Demo (Python stdlib only) and Full Installation with opt-in Whisper.cpp setup.
- **Studio CLI Toolchain & Governance**: 32 Draft-07 schemas, 18 templates, 5 workflows, 15 tools (including `secret-scan.mjs`), 10 bilingual prompt examples, 11 documentation guides, MIT `LICENSE`, `THIRD_PARTY_NOTICES.md`, and GitHub Actions CI.

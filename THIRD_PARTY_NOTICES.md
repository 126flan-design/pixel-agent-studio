# Third-Party Notices & License Attributions

**Pixel Agent Studio** uses open-source software, methodologies, fonts, and optional speech-recognition tools. The repository's MIT License applies **only** to original code authored by the project creator; third-party items remain under their own licenses listed below.

---

## 1. Adapted Reference-Analysis Methodology
- **`kevinbadi/open-edits` (`skills/reverse-engineer/`)** — **MIT License**
  - Source: `https://github.com/kevinbadi/open-edits`
  - Adapted cleanly offline in `scripts/analyze-reference.py` and `skills/reverse-engineer-style/SKILL.md` for Remotion + Pillow + local CPU workflows.
  - No uncontrolled `install.sh` execution, no automatic `yt-dlp` updates, no English-only Whisper dependency, and no macOS-only font assumptions.

## 2. Remotion Ecosystem (`4.0.551`)
- **Remotion License** (`remotion`, `@remotion/cli`, `@remotion/transitions`, compositor binaries):
  - Free for individuals, non-profits, evaluation, and for-profit organizations with up to 3 employees. Larger commercial organizations require a paid Remotion Company License (`https://www.remotion.dev/license`).
- **MIT-Licensed Remotion Packages**: `@remotion/captions`, `@remotion/google-fonts`, `@remotion/motion-blur`, `@remotion/zod-types`, `@remotion/eslint-config-flat`.
- **Bundled FFmpeg / FFprobe** (inside Remotion compositor packages or user-installed on `PATH`): **LGPL 2.1+ / GPL** depending on build configuration. Not redistributed directly inside this Git repository.

## 3. Optional Local Speech Recognition (Opt-In Only)
- **`whisper.cpp`** (`v1.5.5`) — **MIT License** (ggml authors). Not bundled in Git; downloaded optionally via `scripts/setup-whisper-cpp.mjs`.
- **OpenAI Whisper multilingual `small` model (`ggml-small.bin`)** — **MIT License** (OpenAI). Not bundled in Git; users opt in with `--with-whisper` / `-WithWhisper`.

## 4. Fonts & Typography
- **Be Vietnam Pro** (`vietnamese` + `latin` subsets) — **SIL Open Font License 1.1 (OFL-1.1)** via `@remotion/google-fonts`.
- **Montserrat** (`vietnamese` + `latin` subsets) — **SIL Open Font License 1.1 (OFL-1.1)** via `@remotion/google-fonts`.
- **System Fallbacks (Linux):** `DejaVu Sans`, `Liberation Sans` (no macOS-only fonts required).

## 5. JavaScript & Python Dependencies
| Package | License | Notes |
|---|---|---|
| `react` / `react-dom` | MIT | UI rendering inside Remotion |
| `typescript` | Apache-2.0 | Static typing |
| `zod` | MIT | Runtime props validation |
| `ajv` (`6.x`) | MIT | Draft-07 JSON Schema validator |
| `js-yaml` | MIT | Frontmatter YAML parser |
| `eslint` | MIT | Code linting |
| Python 3.9+ stdlib (`sqlite3`, `http.server`, etc.) | PSF License | Powers Pixel Office (`office.py`) with zero `pip` deps |
| `Pillow` (optional) | MIT-CMU | Reference frame analysis & QA contact sheets |
| `PyAV` (optional) | BSD-3-Clause | Native `blackdetect` / `freezedetect` / `ebur128` QA |

## 6. AI Platform & Model Usage Notice
Using the 8 AI agents with Google Antigravity or another AI coding assistant requires your own account quota or provider plan. This repository **never** bundles API keys, **never** invokes paid TTS/video APIs automatically, and **never** enables billing overages.

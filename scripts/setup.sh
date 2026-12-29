#!/usr/bin/env bash
# Pixel Agent Studio setup script (macOS / Linux / WSL2)
# Idempotent, zero sudo, zero global installs, opt-in Whisper download only.
set -euo pipefail

MODE="demo"
WITH_WHISPER=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode)
      MODE="${2:-demo}"
      shift 2
      ;;
    --with-whisper)
      WITH_WHISPER=1
      shift
      ;;
    -h|--help)
      echo "Usage: bash scripts/setup.sh [--mode demo|full] [--with-whisper]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "==> Pixel Agent Studio Setup (mode=${MODE})"
python3 scripts/verify.py --mode "$MODE"

if [[ "$MODE" == "full" ]]; then
  echo "==> Installing local Node.js dependencies (no sudo, no global packages)..."
  npm install --no-audit --no-fund
  echo "==> Validating studio schemas, agents, and skills..."
  node studio/tools/validate-studio.mjs
  if [[ "$WITH_WHISPER" -eq 1 ]]; then
    echo "==> Opt-in Whisper.cpp setup requested..."
    node scripts/setup-whisper-cpp.mjs
  else
    echo "==> Skipping Whisper model download (pass --with-whisper to opt in later)."
  fi
else
  echo "==> Quick Demo mode ready (Python stdlib only — no npm install or AI model required)."
fi

echo "==> Setup complete! Start Pixel Office with:"
echo "    bash scripts/start.sh --mode ${MODE}"

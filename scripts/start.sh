#!/usr/bin/env bash
# Start Pixel Agent Studio Virtual Office locally (127.0.0.1 only).
set -euo pipefail

MODE="demo"
PORT="8765"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode) MODE="${2:-demo}"; shift 2 ;;
    --port) PORT="${2:-8765}"; shift 2 ;;
    -h|--help)
      echo "Usage: bash scripts/start.sh [--mode demo|live] [--port 8765]"
      exit 0
      ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

exec python3 pixel-office/backend/office.py serve --mode "$MODE" --port "$PORT"

# Troubleshooting

- **Port `8765` already in use:** Start Pixel Office on another port:
  `bash scripts/start.sh --mode demo --port 8766` (or `-Port 8766` on Windows).
- **`python3` not found on Windows:** Use `py` or `python`; `scripts/setup.ps1` and `scripts/start.ps1` detect both automatically.
- **Pixel Office shows `Offline · Cached data`:** Confirm `office.py serve` is still running in its terminal and no local firewall/proxy is blocking `127.0.0.1:8765`.
- **Agents show `Unknown` / `Chưa rõ model`:** Expected behavior when runtime model identity cannot be verified automatically — Pixel Office refuses to guess model names.
- **`ffmpeg` / `ffprobe` missing during Quick Demo:** Expected! Quick Demo needs only Python 3.9+ stdlib. Run `bash scripts/setup.sh --mode full` (or install FFmpeg) for video editing/QA.
- **Vietnamese diacritics clipped:** Keep `lineHeight >= 1.35`, `overflow: visible`, and use `Be Vietnam Pro` / `Montserrat`.

# Installation Guide

Pixel Agent Studio provides two clean installation modes with **zero `sudo`**, **zero global installs**, and **zero PowerShell execution-policy changes**.

## Mode A — Quick Demo (Python stdlib only)
Runs the Studio 08 Pixel Art Virtual Office in Demo Mode and Live Mode with zero npm installs or AI models:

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

## Mode B — Full Installation (Agents + Studio CLI + Remotion)
Requires **Node.js 20+** and **Python 3.9+**:

```bash
# macOS / Linux / WSL2
bash scripts/setup.sh --mode full

# Windows PowerShell
powershell -File scripts/setup.ps1 -Mode full
```

## Optional Local Whisper.cpp (Opt-In Only)
Large speech-recognition models are **never downloaded automatically**. Opt in explicitly when you want offline Vietnamese/multilingual word-level captions:

```bash
bash scripts/setup.sh --mode full --with-whisper
# or on Windows:
powershell -File scripts/setup.ps1 -Mode full -WithWhisper
```

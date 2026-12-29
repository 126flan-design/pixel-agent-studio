# Quick Start (5 Minutes)

1. Clone the repository:
   ```bash
   git clone https://github.com/126flan-design/pixel-agent-studio.git
   cd pixel-agent-studio
   ```
2. Verify prerequisites:
   ```bash
   python3 scripts/verify.py --mode demo
   ```
3. Launch the Pixel Art Virtual Office in Demo Mode:
   ```bash
   bash scripts/start.sh --mode demo
   ```
4. Open `http://localhost:8765` in your browser.
5. Toggle **EN / VI**, pause/restart/speed up (`0.5×–4×`), or click any of the 8 characters to watch the simulated workflow including Quality Controller rejection & revision return!

To switch to **Live Mode**, click **LIVE** in the header (or pass `--mode live`) and emit real events with `python3 pixel-office/backend/office.py emit ...`.

# Pixel Office (Studio 08)

`pixel-office/` implements the **Studio 08** pastel pixel-art virtual office with zero external Python packages (`sqlite3` + `http.server` stdlib only).

## Visual Design
- Logical resolution `480×310` scaled `4×` to `1920×1240` HTML5 `<canvas>` with crisp pixel art.
- 8 unique chibi characters seated at dedicated desks with animated monitors, coffee mugs, keyboards, walking aisle paths, flying gold handoff folders, speech bubbles, and live status dots.
- Every desk nameplate and sidebar button displays **Role · Model** on the **same line**.

## Modes
- **Demo Mode (`--mode demo`)**: Clear amber banner indicating **simulated data**. Runs immediately without API keys or real AI calls. Supports **Play/Pause**, **Restart**, and **Speed (`0.5×`, `1×`, `2×`, `4×`)**, including a full 8-agent loop where Quality Controller rejects a draft (red alert) and returns it to Video Editor for revision.
- **Live Mode (`--mode live`)**: Clear green banner indicating **real SQLite events**. Polls `/events` every 1 second, supports multi-project filtering, distinguishes **Sent** vs **Received**, highlights blocked/error states, shows last updated time, displays **Offline** when disconnected, and emits **zero fake events** when empty.
- **Language Toggle (`EN` | `VI`)**: Switch the entire UI between English and Vietnamese anytime.

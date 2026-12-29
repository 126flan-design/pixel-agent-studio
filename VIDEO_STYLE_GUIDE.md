# VIDEO_STYLE_GUIDE.md — Pixel Agent Studio

Brand-neutral quality guide for vertical short-form videos (`9:16`, TikTok / Reels / Shorts).

## 1. Technical Baseline
- **Resolution:** `1080 × 1920` (`9:16` vertical)
- **Frame Rate:** `30 FPS`
- **Codec / Format:** `H.264`, `yuv420p`, `AAC` audio (when present), `MP4` container (`CRF 18` for final export)
- **Preview First:** Render `scale=0.5` (`540 × 960`) for fast review before Full HD export

## 2. Vertical Safe Zones (`1080 × 1920`)
Keep faces, key props, headlines, and captions inside the unobstructed area:
- **Top margin:** `>= 150 px`
- **Right margin:** `>= 160 px` (action buttons)
- **Left margin:** `>= 60 px`
- **Bottom margin:** `>= 380 px` (captions, handle, progress bar)
- **Visual center axis:** `x ≈ 490 px` (not `540 px`, because the right margin is wider)

## 3. Typography & Vietnamese Diacritics Safety
- **Title Font:** `Be Vietnam Pro` (weights `600–900`, `vietnamese` + `latin` subsets)
- **Body / Caption Font:** `Montserrat` (weights `500–800`, `vietnamese` + `latin` subsets)
- **Linux Fallbacks:** `DejaVu Sans`, `Liberation Sans`
- **Diacritic Safety:** `lineHeight >= 1.35` (`1.40` for titles), `overflow: "visible"`, vertical padding `>= 10 px`. Avoid stacked `ALL CAPS` multi-line captions that clip tone marks.
- **Line Limit:** Maximum `2` balanced lines per caption cue.

## 4. Audio Targets
- **Integrated Loudness:** `-14` to `-16 LUFS`
- **True Peak:** `<= -1.0 dBTP`
- **Music Ducking:** Smooth ducking ramp (`~8 frames`) under spoken voiceover so consonants stay crisp.
- **Rights:** Use only user-supplied or properly licensed music and SFX.

## 5. Creative Guardrails
- No static PowerPoint-style slides; combine purposeful motion, camera drift, and scene changes.
- No fake mobile app UI mockups presented as real recordings.
- No excessive zoom spam, unmotivated transitions, or visual clutter.
- Keep brand palettes strictly isolated via `studio/brands/<brand-id>.json`.

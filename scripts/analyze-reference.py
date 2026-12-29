#!/usr/bin/env python3
"""
analyze-reference.py — Local offline reference video reverse-engineer for pixel-agent-studio.
Adapted from the reverse-engineering methodology of kevinbadi/open-edits (MIT License)
and rebuilt cleanly for Remotion (bundled FFmpeg/FFprobe), Pillow (PIL), and CPU Whisper.cpp.

Security guarantees:
- 100% local & offline (never uploads videos, never downloads external videos, no paid APIs).
- Read-only on input video (never deletes or overwrites original assets).
- No sudo, no OpenCV/NumPy required.

Usage:
  python3 scripts/analyze-reference.py --file <local-video.mp4> --slug <style-slug> [--title "Style Name"] [--transcribe] [--lang vi]
"""
from __future__ import annotations

import argparse
import colorsys
import datetime as dt
import json
import math
import os
import shutil
import statistics
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path
from typing import Any

from PIL import Image, ImageChops, ImageDraw, ImageStat

PROJECT_ROOT = Path(__file__).resolve().parent.parent


def run_remotion_bin(tool: str, args: list[str], check: bool = True) -> subprocess.CompletedProcess:
    local_bin = shutil.which(tool)
    if not local_bin:
        rem_dir = PROJECT_ROOT / "node_modules" / "@remotion"
        exe = f"{tool}.exe" if os.name == "nt" else tool
        if rem_dir.exists():
            matches = sorted(rem_dir.glob(f"compositor-*/{exe}"))
            if matches:
                local_bin = str(matches[0])
    cmd = [local_bin, *args] if local_bin else ["npx", "remotion", tool, *args]
    res = subprocess.run(cmd, cwd=str(PROJECT_ROOT), capture_output=True, text=True)
    if check and res.returncode != 0:
        raise RuntimeError(f"{tool} failed: {(res.stderr or res.stdout).strip()[-800:]}")
    return res


def probe_video(video_path: Path) -> dict[str, Any]:
    res = run_remotion_bin(
        "ffprobe",
        [
            "-v",
            "error",
            "-show_entries",
            "stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt:format=duration,size,bit_rate",
            "-of",
            "json",
            str(video_path),
        ],
    )
    data = json.loads(res.stdout)
    streams = data.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), {})
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)
    num_s, den_s = (v.get("r_frame_rate", "30/1").split("/") + ["1"])[:2]
    fps = round(float(num_s) / max(1.0, float(den_s)), 3)
    width = int(v.get("width") or 1080)
    height = int(v.get("height") or 1920)
    duration = round(float(data.get("format", {}).get("duration") or 0.0), 3)

    gcd = math.gcd(width, height) or 1
    aspect_ratio = f"{width // gcd}:{height // gcd}"
    if abs((width / max(1, height)) - (9 / 16)) < 0.03:
        aspect_ratio = "9:16"
    elif abs((width / max(1, height)) - (16 / 9)) < 0.03:
        aspect_ratio = "16:9"

    return {
        "file": str(video_path),
        "width": width,
        "height": height,
        "aspectRatio": aspect_ratio,
        "orientation": "portrait" if height > width else ("square" if height == width else "landscape"),
        "fps": fps,
        "durationSec": duration,
        "videoCodec": v.get("codec_name"),
        "pixFmt": v.get("pix_fmt"),
        "hasAudio": a is not None,
        "audioCodec": a.get("codec_name") if a else None,
    }


def extract_sampled_frames(video_path: Path, out_dir: Path, sample_fps: float, max_width: int) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    pattern = str(out_dir / "f_%05d.png")
    run_remotion_bin(
        "ffmpeg",
        [
            "-y",
            "-v",
            "error",
            "-i",
            str(video_path),
            "-vf",
            f"scale={max_width}:-2",
            "-r",
            str(sample_fps),
            pattern,
        ],
    )
    return sorted(out_dir.glob("f_*.png"))


def image_l1_diff(img_a: Image.Image, img_b: Image.Image) -> float:
    diff = ImageChops.difference(img_a, img_b)
    stat = ImageStat.Stat(diff)
    return sum(stat.mean) / max(1, len(stat.mean))


def histogram_distance(img_a: Image.Image, img_b: Image.Image) -> float:
    ha = img_a.histogram()
    hb = img_b.histogram()
    sa = sum(ha) or 1
    sb = sum(hb) or 1
    return 0.5 * sum(abs(a / sa - b / sb) for a, b in zip(ha, hb))


def estimate_camera_motion(gray_a: Image.Image, gray_b: Image.Image) -> tuple[str, float, float, float]:
    """
    Lightweight pure-PIL camera movement estimator (zero OpenCV/NumPy):
    1. Tests translational shift (dx, dy) via central crop SAD matching.
    2. Tests subtle zoom-in vs zoom-out by comparing scaled center crop.
    Returns (label, dx, dy, zoom_delta).
    """
    w, h = gray_a.size
    margin = max(6, min(w, h) // 12)
    base_box = (margin, margin, w - margin, h - margin)
    crop_a = gray_a.crop(base_box)
    cw, ch = crop_a.size

    # Zero-shift baseline
    best_dx, best_dy = 0, 0
    zero_err = image_l1_diff(crop_a, gray_b.crop(base_box))
    best_err = zero_err

    # Coarse search for pan/tilt
    for dy in (-4, -2, 0, 2, 4):
        for dx in (-4, -2, 0, 2, 4):
            if dx == 0 and dy == 0:
                continue
            box_b = (margin + dx, margin + dy, margin + dx + cw, margin + dy + ch)
            if box_b[0] < 0 or box_b[1] < 0 or box_b[2] > w or box_b[3] > h:
                continue
            err = image_l1_diff(crop_a, gray_b.crop(box_b))
            if err + 0.15 < best_err:
                best_err = err
                best_dx, best_dy = dx, dy

    # Zoom-in / Zoom-out probe (3% scale test)
    zm = max(2, int(min(w, h) * 0.03))
    zoom_in_b = gray_b.crop((zm, zm, w - zm, h - zm)).resize((w, h), Image.Resampling.BILINEAR)
    zoom_out_a = gray_a.crop((zm, zm, w - zm, h - zm)).resize((w, h), Image.Resampling.BILINEAR)
    err_zoom_in = image_l1_diff(gray_a.crop(base_box), zoom_in_b.crop(base_box))
    err_zoom_out = image_l1_diff(zoom_out_a.crop(base_box), gray_b.crop(base_box))

    zoom_delta = 0.0
    label = "static"
    if err_zoom_in + 0.35 < best_err and err_zoom_in < err_zoom_out:
        label = "zoom-in"
        zoom_delta = 0.03
    elif err_zoom_out + 0.35 < best_err and err_zoom_out < err_zoom_in:
        label = "zoom-out"
        zoom_delta = -0.03
    elif abs(best_dx) >= 2 and abs(best_dx) >= abs(best_dy):
        label = "pan-right" if best_dx > 0 else "pan-left"
    elif abs(best_dy) >= 2:
        label = "tilt-down" if best_dy > 0 else "tilt-up"
    elif zero_err >= 1.2:
        label = "subtle-drift"

    return label, float(best_dx), float(best_dy), zoom_delta


def classify_transition(
    cut_idx: int,
    diffs: list[float],
    lumas: list[float],
    hist_dists: list[float],
    dx_list: list[float],
    dy_list: list[float],
) -> str:
    lo = max(0, cut_idx - 2)
    hi = min(len(lumas) - 1, cut_idx + 2)
    window_lumas = lumas[lo : hi + 1]
    if min(window_lumas) < 18.0:
        return "fade-to-black"
    if max(window_lumas) > 245.0 and (max(window_lumas) - min(window_lumas)) > 35.0:
        return "flash-or-fade-white"

    # Multi-frame gradual blend -> crossfade/dissolve
    adj_diffs = diffs[max(0, cut_idx - 2) : min(len(diffs), cut_idx + 3)]
    elevated = sum(1 for d in adj_diffs if d > 6.5)
    if elevated >= 3 and (cut_idx < len(dx_list) and abs(dx_list[cut_idx]) < 2 and abs(dy_list[cut_idx]) < 2):
        return "crossfade-dissolve"

    # Strong directional shift across cut -> slide/wipe
    if cut_idx < len(dx_list) and (abs(dx_list[cut_idx]) >= 3 or abs(dy_list[cut_idx]) >= 3):
        return "slide-or-wipe"

    if cut_idx < len(hist_dists) and hist_dists[cut_idx] > 0.35:
        return "hard-cut"
    return "match-or-soft-cut"


def analyze_color_grading(rgb_frames: list[Image.Image]) -> dict[str, Any]:
    if not rgb_frames:
        return {}

    # Combine sampled frames into a single mosaic strip for fast median-cut quantization
    step = max(1, len(rgb_frames) // 20)
    picked = rgb_frames[::step][:20]
    tw, th = picked[0].size
    strip = Image.new("RGB", (tw * len(picked), th))
    for i, im in enumerate(picked):
        strip.paste(im, (i * tw, 0))

    quant = strip.quantize(colors=8, method=Image.Quantize.MEDIANCUT)
    pal_raw = quant.getpalette() or []
    counts = quant.getcolors(maxcolors=256) or []
    total_px = sum(c for c, _ in counts) or 1
    counts.sort(key=lambda x: -x[0])

    palette = []
    for cnt, idx in counts[:8]:
        r, g, b = pal_raw[idx * 3 : idx * 3 + 3]
        palette.append(
            {
                "hex": f"#{r:02X}{g:02X}{b:02X}",
                "rgb": [r, g, b],
                "sharePct": round(100.0 * cnt / total_px, 1),
            }
        )

    # Global brightness, contrast, saturation, warmth & 3-way split tone
    small_strip = strip.resize((min(320, strip.width), max(40, int(strip.height * min(320, strip.width) / max(1, strip.width)))))
    pixels = list(
        small_strip.get_flattened_data()
        if hasattr(small_strip, "get_flattened_data")
        else small_strip.getdata()
    )
    lumas = []
    sats = []
    warmths = []
    shadows = [[], [], []]
    midtones = [[], [], []]
    highlights = [[], [], []]

    for r, g, b in pixels:
        y = 0.299 * r + 0.587 * g + 0.114 * b
        lumas.append(y)
        _, s, _ = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
        sats.append(s * 100.0)
        warmths.append(r - b)
        bucket = shadows if y < 75 else (highlights if y > 185 else midtones)
        bucket[0].append(r)
        bucket[1].append(g)
        bucket[2].append(b)

    def avg_hex(bucket: list[list[int]]) -> str | None:
        if not bucket[0]:
            return None
        return "#{:02X}{:02X}{:02X}".format(
            int(statistics.mean(bucket[0])),
            int(statistics.mean(bucket[1])),
            int(statistics.mean(bucket[2])),
        )

    b_mean = statistics.mean(lumas) if lumas else 128.0
    c_std = statistics.pstdev(lumas) if len(lumas) > 1 else 40.0
    s_mean = statistics.mean(sats) if sats else 30.0
    w_mean = statistics.mean(warmths) if warmths else 0.0

    temp_label = "warm" if w_mean > 14 else ("cool" if w_mean < -14 else "neutral")
    # Mild CSS filter approximation for Remotion grading presets
    css_bright = round(max(0.85, min(1.18, 0.92 + (b_mean / 255.0) * 0.16)), 2)
    css_contrast = round(max(0.9, min(1.22, 0.92 + (c_std / 85.0) * 0.22)), 2)
    css_sat = round(max(0.8, min(1.3, 0.85 + (s_mean / 100.0) * 0.45)), 2)

    return {
        "dominantPalette": palette,
        "brightnessMean": round(b_mean, 1),
        "contrastStd": round(c_std, 1),
        "saturationMeanPct": round(s_mean, 1),
        "warmthDeltaRB": round(w_mean, 1),
        "temperature": temp_label,
        "toneTints": {
            "shadows": avg_hex(shadows),
            "midtones": avg_hex(midtones),
            "highlights": avg_hex(highlights),
        },
        "remotionCssFilter": f"brightness({css_bright}) contrast({css_contrast}) saturate({css_sat})",
    }


def analyze_composition_and_captions(rgb_frames: list[Image.Image], sample_fps: float) -> tuple[dict[str, Any], dict[str, Any]]:
    if not rgb_frames:
        return {}, {}

    w, h = rgb_frames[0].size
    # Compute 3x3 visual contrast/detail heatmap across sampled frames
    grid_energy = [[0.0] * 3 for _ in range(3)]
    step = max(1, len(rgb_frames) // 25)
    sampled = rgb_frames[::step][:25]

    for im in sampled:
        gray = im.convert("L")
        for gy in range(3):
            for gx in range(3):
                box = (
                    int(gx * w / 3),
                    int(gy * h / 3),
                    int((gx + 1) * w / 3),
                    int((gy + 1) * h / 3),
                )
                st = ImageStat.Stat(gray.crop(box))
                grid_energy[gy][gx] += st.stddev[0]

    n_s = max(1, len(sampled))
    grid_energy = [[round(v / n_s, 1) for v in row] for row in grid_energy]

    top_e = statistics.mean(grid_energy[0])
    mid_e = statistics.mean(grid_energy[1])
    bot_e = statistics.mean(grid_energy[2])

    if mid_e >= top_e and mid_e >= bot_e:
        layout_type = "center-hero-with-safe-margins"
    elif top_e > mid_e and bot_e > mid_e:
        layout_type = "top-headline-and-lower-caption"
    elif top_e > bot_e * 1.3:
        layout_type = "top-heavy-editorial"
    else:
        layout_type = "lower-third-focal"

    # Caption band activity (TikTok safe lower band: y = 58%..82%)
    cap_box = (int(w * 0.08), int(h * 0.58), int(w * 0.86), int(h * 0.82))
    cap_diffs = []
    prev_cap = None
    cap_bright_samples = []
    for im in rgb_frames:
        c = im.crop(cap_box)
        if prev_cap is not None:
            cap_diffs.append(image_l1_diff(prev_cap, c))
        prev_cap = c
        cap_bright_samples.append(ImageStat.Stat(c.convert("L")).mean[0])

    cap_changes = 0
    last_change_idx = -10
    for idx, d in enumerate(cap_diffs):
        if d > 3.2 and idx - last_change_idx >= max(2, int(sample_fps * 0.5)):
            cap_changes += 1
            last_change_idx = idx

    dur_sec = max(0.5, len(rgb_frames) / sample_fps)
    cap_changes_per_min = round(cap_changes / dur_sec * 60.0, 1)

    composition = {
        "gridDetail3x3": grid_energy,
        "zoneEnergy": {
            "top": round(top_e, 1),
            "middle": round(mid_e, 1),
            "bottom": round(bot_e, 1),
        },
        "inferredLayout": layout_type,
        "tiktokSafeZoneComplianceHint": "Check frames/shots_00.jpg and frames/dense_open.jpg against 150px top, 160px right, 380px bottom safe zones.",
    }

    typography = {
        "captionZoneNormalized": {"xStart": 0.08, "xEnd": 0.86, "yStart": 0.58, "yEnd": 0.82},
        "captionZoneChangeEvents": cap_changes,
        "captionZoneChangesPerMin": cap_changes_per_min,
        "captionZoneMeanBrightness": round(statistics.mean(cap_bright_samples), 1) if cap_bright_samples else None,
        "defaultVietnameseFonts": {
            "title": "Be Vietnam Pro",
            "bodyAndCaptions": "Montserrat",
        },
        "maxCaptionLines": 2,
        "visualInspectionNotes": {
            "fontStyle": "TODO: inspect frames/hook.jpg & frames/dense_open.jpg",
            "captionAnimation": "TODO: pop / spring-slide / word-highlight",
            "textColorAndBg": "TODO: verify exact caption foreground/background contrast",
        },
    }
    return composition, typography


def analyze_audio_and_sfx(
    video_path: Path,
    cuts_sec: list[float],
    out_dir: Path,
    run_whisper: bool,
    lang: str,
) -> dict[str, Any]:
    wav_path = out_dir / "audio" / "track16k.wav"
    wav_path.parent.mkdir(parents=True, exist_ok=True)
    run_remotion_bin(
        "ffmpeg",
        [
            "-y",
            "-v",
            "error",
            "-i",
            str(video_path),
            "-vn",
            "-ac",
            "1",
            "-ar",
            "16000",
            "-c:a",
            "pcm_s16le",
            str(wav_path),
        ],
    )

    with wave.open(str(wav_path), "rb") as wf:
        sr = wf.getframerate()
        nframes = wf.getnframes()
        raw = wf.readframes(nframes)

    samples = struct.unpack(f"<{nframes}h", raw) if nframes > 0 else ()
    if not samples:
        return {"hasAudio": False}

    # 50ms window RMS dBFS envelope
    win = max(1, int(sr * 0.05))
    rms_db = []
    peak_amp = max(abs(s) for s in samples) or 1
    peak_dbfs = round(20.0 * math.log10(peak_amp / 32768.0), 1)

    total_sq = 0.0
    for i in range(0, len(samples), win):
        chunk = samples[i : i + win]
        if not chunk:
            continue
        sq = sum(s * s for s in chunk)
        total_sq += sq
        r = math.sqrt(sq / len(chunk)) / 32768.0
        db = 20.0 * math.log10(max(r, 1e-6))
        rms_db.append(db)

    overall_rms = math.sqrt(total_sq / len(samples)) / 32768.0
    overall_dbfs = round(20.0 * math.log10(max(overall_rms, 1e-6)), 1)

    active_db = sorted(d for d in rms_db if d > -55.0)
    if len(active_db) >= 4:
        p50 = active_db[int(len(active_db) * 0.5)]
        p95 = active_db[min(len(active_db) - 1, int(len(active_db) * 0.95))]
        dyn_range = round(p95 - p50, 1)
    else:
        dyn_range = 0.0

    # Silence/pause runs (< -38 dBFS for >= 0.35s = 7 windows of 50ms)
    pauses = []
    run = 0
    for d in rms_db:
        if d < -38.0:
            run += 1
        else:
            if run >= 7:
                pauses.append(round(run * 0.05, 2))
            run = 0
    if run >= 7:
        pauses.append(round(run * 0.05, 2))

    # SFX / transient peak detection: > +7 dB jump above trailing local median
    sfx_hits = []
    last_hit = -1.0
    for i in range(6, len(rms_db)):
        t_sec = round(i * 0.05, 2)
        bg = statistics.median(rms_db[i - 6 : i])
        if rms_db[i] > -28.0 and (rms_db[i] - bg) >= 7.0 and (t_sec - last_hit) >= 0.25:
            sfx_hits.append(t_sec)
            last_hit = t_sec

    dur_sec = max(0.5, len(samples) / sr)
    synced_cuts = sum(1 for c in cuts_sec if any(abs(c - h) <= 0.20 for h in sfx_hits))
    sync_rate = round(100.0 * synced_cuts / max(1, len(cuts_sec)), 1) if cuts_sec else None

    audio_info: dict[str, Any] = {
        "hasAudio": True,
        "rmsDbfs": overall_dbfs,
        "peakDbfs": peak_dbfs,
        "dynamicRangeDb": dyn_range,
        "mixStyle": "compressed-loud-tiktok" if dyn_range < 8.0 else "dynamic",
        "pausesOver0_35s": len(pauses),
        "longestPauseSec": max(pauses) if pauses else 0.0,
        "sfxOrBeatTransients": len(sfx_hits),
        "sfxHitsPerMin": round(len(sfx_hits) / dur_sec * 60.0, 1),
        "sfxHitTimestampsSec": sfx_hits[:40],
        "cutToAudioTransientSyncPct": sync_rate,
    }

    if run_whisper:
        script = PROJECT_ROOT / "scripts" / "transcribe-vi.mjs"
        if script.exists():
            r = subprocess.run(
                ["node", str(script), str(wav_path), "--out", str(out_dir / "audio"), "--lang", lang],
                cwd=str(PROJECT_ROOT),
                capture_output=True,
                text=True,
            )
            if r.returncode == 0:
                words_file = out_dir / "audio" / "captions-words.json"
                if words_file.exists():
                    caps = json.loads(words_file.read_text(encoding="utf-8"))
                    words = [c for c in caps if c.get("text", "").strip()]
                    if words:
                        span = max(0.5, (words[-1]["endMs"] - words[0]["startMs"]) / 1000.0)
                        audio_info["speechWords"] = len(words)
                        audio_info["speechWpm"] = round(len(words) / span * 60.0, 1)
                        audio_info["transcriptPreview"] = " ".join(c["text"].strip() for c in words[:30])

    return audio_info


def make_contact_sheet(
    items: list[tuple[Path, str]],
    out_path: Path,
    portrait: bool,
    cols: int,
) -> str:
    if not items:
        return ""
    tw, th = (180, 320) if portrait else (320, 180)
    rows = math.ceil(len(items) / cols)
    sheet = Image.new("RGB", (tw * cols, th * rows), (18, 18, 22))
    draw = ImageDraw.Draw(sheet)

    for idx, (img_path, label) in enumerate(items):
        r, c = divmod(idx, cols)
        im = Image.open(img_path).convert("RGB")
        im.thumbnail((tw, th), Image.Resampling.LANCZOS)
        ox = c * tw + (tw - im.width) // 2
        oy = r * th + (th - im.height) // 2
        sheet.paste(im, (ox, oy))
        draw.rectangle([c * tw + 2, r * th + 2, c * tw + tw - 2, r * th + 22], fill=(15, 15, 20))
        draw.text((c * tw + 6, r * th + 5), label[:26], fill=(255, 232, 102))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, quality=88)
    return str(out_path)


def generate_skill_md(style: dict[str, Any], style_dir: Path) -> str:
    src = style["source"]
    shots = style["shots"]
    rhythm = style["rhythm"]
    cam = style["cameraMovement"]
    trans = style["transitionsAndMotion"]
    color = style["colorGrading"]
    audio = style["audioAndSfx"]
    typo = style["typographyAndCaptions"]
    layout = style["compositionAndLayout"]
    today = dt.date.today().isoformat()

    pal_str = " ".join(f"`{p['hex']}` ({p['sharePct']}%)" for p in color.get("dominantPalette", [])[:6])
    trans_summary = ", ".join(f"{k}: {v}" for k, v in trans.get("transitionCounts", {}).items()) or "none"
    cam_summary = ", ".join(f"{k}: {v}" for k, v in cam.get("motionCounts", {}).items()) or "static"

    return f"""---
name: {style["slug"]}-style
description: Áp dụng phong cách dựng "{style["title"]}" (reverse-engineered ngày {today} từ {src["file"]}) bằng Remotion, đồng bộ nhịp cắt {shots["shotLenMedianSec"]}s/cảnh, màu sắc, chuyển động camera và phụ đề tiếng Việt chuẩn TikTok.
---

# Phong Cách Dựng: {style["title"]} (`{style["slug"]}`)

- **Nguồn phân tích:** `{src["file"]}` ({src["width"]}x{src["height"]}, {src["aspectRatio"]}, {src["fps"]} FPS, {src["durationSec"]}s)
- **File cấu hình máy đọc:** `{style_dir / "style.json"}`
- **Nguyên tắc:** Chỉ học ngôn ngữ dựng (nhịp, bố cục, ánh sáng, chuyển cảnh, typography); **KHÔNG** sao chép footage, nhạc bản quyền, logo hay giao diện app giả.

---

## 1. Chỉ Số Đo Đạc Thực Tế (Target Metrics)

| Hạng mục | Giá trị đo được |
| --- | --- |
| Số cảnh (Shots) | {shots["shotCount"]} cảnh ({shots["cutsPerMin"]} cuts/phút) |
| Thời lượng cảnh (Median / Mean) | {shots["shotLenMedianSec"]}s / {shots["shotLenMeanSec"]}s (p10: {shots["shotLenP10Sec"]}s, p90: {shots["shotLenP90Sec"]}s) |
| Tỷ lệ cảnh ngắn < 1s / dài > 3s | {shots["under1sPct"]}% / {shots["over3sPct"]}% |
| Nhịp dựng tổng thể | `{rhythm["pacingTier"]}` — Visual events: {rhythm["visualEventsPerMin"]}/phút (cách nhau ~{rhythm["eventGapMedianSec"]}s) |
| Độ tĩnh tối đa | {rhythm["longestStaticSec"]}s (số đoạn tĩnh >= 1.5s: {rhythm["nearStaticOver1_5s"]}) |
| Camera movement | {cam_summary} (motion mean diff: {cam["motionMeanDiff"]}) |
| Transitions | {trans_summary} |
| Bảng màu chủ đạo | {pal_str} |
| Color grading | Brightness {color.get("brightnessMean")}, Contrast {color.get("contrastStd")}, Saturation {color.get("saturationMeanPct")}%, Temp `{color.get("temperature")}` (`{color.get("remotionCssFilter")}`) |
| Bố cục & Layout | `{layout.get("inferredLayout")}` (Energy Top/Mid/Bot: {layout.get("zoneEnergy", {}).get("top")}/{layout.get("zoneEnergy", {}).get("middle")}/{layout.get("zoneEnergy", {}).get("bottom")}) |
| Âm thanh & SFX | {"RMS " + str(audio.get("rmsDbfs")) + " dBFS, Dynamic " + str(audio.get("dynamicRangeDb")) + " dB, SFX hits: " + str(audio.get("sfxHitsPerMin")) + "/phút" if audio.get("hasAudio") else "Video mẫu không có track âm thanh (silent)"} |

---

## 2. Quy Tắc Dựng Remotion Tự Động

1. **Canvas & Xuất file:** `1080x1920`, `30 FPS`, `H.264 (yuv420p)`, thời lượng bám sát voiceover thực tế.
2. **Nhịp cắt & Visual Events:** Giữ nhịp cắt trung bình quanh **{shots["shotLenMedianSec"]}s** (sai lệch <= 25% khi kiểm tra bằng `scripts/compare-preview.mjs`); bổ sung chuyển động/element mới mỗi **~{rhythm["eventGapMedianSec"]}s** để khung hình không bị chết cứng.
3. **Camera & Motion:** Ưu tiên nhóm chuyển động chủ đạo `{cam["dominantMotion"]}` kết hợp spring tự nhiên (`SPRING_PRESETS`) và motion blur vừa phải cho chi tiết chuyển động nhanh.
4. **Typography & Phụ đề Tiếng Việt:**
   - Tiêu đề: **`{typo["defaultVietnameseFonts"]["title"]}`** (`lineHeight >= 1.40`, `overflow: visible`).
   - Phụ đề: **`{typo["defaultVietnameseFonts"]["bodyAndCaptions"]}`** (`lineHeight >= 1.35`, tối đa **2 dòng**, nằm gọn trong vùng an toàn TikTok).
   - Đồng bộ từng từ từ `scripts/transcribe-vi.mjs` (Whisper.cpp CPU `small`).
5. **Âm thanh:** Áp dụng audio ducking tự động (`calculateAudioDuckingVolume`) khi có voiceover, gắn SFX đúng frame nhấn chuyển cảnh.

---

## 3. Kiểm Tra Thị Giác Bắt Buộc (Contact Sheets)

Trước khi chốt bản dựng, Agent mở xem trực tiếp các ảnh contact sheet đã trích xuất tại `{style_dir / "frames"}`:
- `frames/hook.jpg` — kiểm tra 3 giây đầu (hook mở màn).
- `frames/shots_00.jpg` — kiểm tra bố cục từng cảnh, màu sắc và vùng an toàn.
- `frames/dense_open.jpg` — kiểm tra kiểu chữ, animation phụ đề và hiệu ứng chuyển cảnh.

Ghi chú bổ sung sau khi xem sheet:
- Kiểu chữ & animation phụ đề thực tế: `{typo["visualInspectionNotes"]["fontStyle"]}` / `{typo["visualInspectionNotes"]["captionAnimation"]}`
- Kiểm chứng sai lệch sau render preview bằng:
  ```bash
  node scripts/compare-preview.mjs --style styles/{style["slug"]}/style.json --preview out/previews/<ten-preview>.mp4
  ```
"""


def main() -> None:
    ap = argparse.ArgumentParser(description="Analyze a local reference video and export style.json + SKILL.md.")
    ap.add_argument("--file", required=True, help="Path to local reference video")
    ap.add_argument("--slug", required=True, help="Kebab-case style slug (saved to styles/<slug>/)")
    ap.add_argument("--title", default=None, help="Human-readable style title")
    ap.add_argument("--out", default=None, help="Custom output directory (default: styles/<slug>)")
    ap.add_argument("--sample-fps", type=float, default=5.0, help="Frame sampling FPS for analysis (default: 5)")
    ap.add_argument("--cut-threshold", type=float, default=22.0, help="L1 RGB cut threshold (default: 22.0)")
    ap.add_argument("--transcribe", action="store_true", help="Also run local CPU Whisper.cpp if audio exists")
    ap.add_argument("--lang", default="vi", help="Whisper language code (default: vi)")
    args = ap.parse_args()

    video_path = Path(args.file).expanduser().resolve()
    if not video_path.is_file():
        sys.exit(f"[analyze-reference] File not found: {video_path}")

    out_dir = Path(args.out).resolve() if args.out else (PROJECT_ROOT / "styles" / args.slug)
    out_dir.mkdir(parents=True, exist_ok=True)
    title = args.title or args.slug.replace("-", " ").title()

    print(f"[analyze-reference] Probing {video_path}...", flush=True)
    source = probe_video(video_path)
    portrait = source["orientation"] == "portrait"
    sample_fps = max(2.0, min(10.0, args.sample_fps))

    with tempfile.TemporaryDirectory(prefix="sample-brand_ref_") as tmp_str:
        tmp_dir = Path(tmp_str)
        print(f"[analyze-reference] Extracting analysis frames at {sample_fps} fps...", flush=True)
        frame_paths = extract_sampled_frames(video_path, tmp_dir / "frames", sample_fps=sample_fps, max_width=160)
        if not frame_paths:
            sys.exit("[analyze-reference] No frames could be extracted from video.")

        rgb_frames = [Image.open(p).convert("RGB") for p in frame_paths]
        gray_frames = [im.convert("L") for im in rgb_frames]

        diffs: list[float] = [0.0]
        hist_dists: list[float] = [0.0]
        lumas: list[float] = [ImageStat.Stat(gray_frames[0]).mean[0]]
        motions: list[str] = ["static"]
        dx_list: list[float] = [0.0]
        dy_list: list[float] = [0.0]
        zoom_list: list[float] = [0.0]

        for i in range(1, len(rgb_frames)):
            diffs.append(image_l1_diff(rgb_frames[i - 1], rgb_frames[i]))
            hist_dists.append(histogram_distance(rgb_frames[i - 1], rgb_frames[i]))
            lumas.append(ImageStat.Stat(gray_frames[i]).mean[0])
            mlabel, dx, dy, zd = estimate_camera_motion(gray_frames[i - 1], gray_frames[i])
            motions.append(mlabel)
            dx_list.append(dx)
            dy_list.append(dy)
            zoom_list.append(zd)

        # 1. Shot detection (combine strong RGB diff OR major histogram jump)
        cuts_idx: list[int] = []
        min_gap_frames = max(2, int(sample_fps * 0.4))
        for i in range(1, len(diffs)):
            is_cut = (diffs[i] >= args.cut_threshold) or (hist_dists[i] >= 0.34 and diffs[i] >= 12.0)
            if is_cut:
                # Pick local peak within neighborhood
                if not cuts_idx or (i - cuts_idx[-1]) >= min_gap_frames:
                    cuts_idx.append(i)
                elif diffs[i] > diffs[cuts_idx[-1]]:
                    cuts_idx[-1] = i

        cuts_sec = [round(idx / sample_fps, 2) for idx in cuts_idx]
        edges_idx = [0, *cuts_idx, len(rgb_frames)]
        dur = source["durationSec"]

        shot_records = []
        transition_counts: dict[str, int] = {}
        motion_counts: dict[str, int] = {}

        for s_i in range(len(edges_idx) - 1):
            a_i = edges_idx[s_i]
            b_i = edges_idx[s_i + 1]
            if b_i <= a_i:
                continue
            start_s = round(a_i / sample_fps, 2)
            end_s = round(min(dur, b_i / sample_fps), 2)
            if s_i == len(edges_idx) - 2:
                end_s = dur
            length_s = round(max(0.1, end_s - start_s), 2)
            mid_i = min(len(rgb_frames) - 1, (a_i + b_i) // 2)

            shot_motions = motions[a_i + 1 : b_i] or ["static"]
            dom_motion = max(set(shot_motions), key=shot_motions.count)
            motion_counts[dom_motion] = motion_counts.get(dom_motion, 0) + 1

            trans_in = "start" if s_i == 0 else classify_transition(a_i, diffs, lumas, hist_dists, dx_list, dy_list)
            if trans_in != "start":
                transition_counts[trans_in] = transition_counts.get(trans_in, 0) + 1

            mid_im = rgb_frames[mid_i]
            mid_stat = ImageStat.Stat(mid_im)
            r_m, g_m, b_m = [int(x) for x in mid_stat.mean[:3]]
            mid_gray_stat = ImageStat.Stat(gray_frames[mid_i])
            shot_diff_slice = diffs[a_i + 1 : b_i] or [0.0]

            shot_records.append(
                {
                    "index": s_i + 1,
                    "startSec": start_s,
                    "endSec": end_s,
                    "durationSec": length_s,
                    "midSec": round((start_s + end_s) / 2.0, 2),
                    "midFrameIdx": mid_i,
                    "transitionIn": trans_in,
                    "cameraMotion": dom_motion,
                    "motionScore": round(statistics.mean(shot_diff_slice), 2),
                    "avgHex": f"#{r_m:02X}{g_m:02X}{b_m:02X}",
                    "brightness": round(mid_gray_stat.mean[0], 1),
                    "contrast": round(mid_gray_stat.stddev[0], 1),
                }
            )

        lens = [s["durationSec"] for s in shot_records]
        lens_sorted = sorted(lens)
        pct = lambda p: lens_sorted[min(len(lens_sorted) - 1, int(p * (len(lens_sorted) - 1)))] if lens_sorted else 0.0
        med_len = round(statistics.median(lens), 2) if lens else dur

        # 2. Visual events (motion graphics / element landings inside shots)
        nz_diffs = [d for d in diffs[1:] if d > 0.2]
        med_diff = statistics.median(nz_diffs) if nz_diffs else 0.5
        ev_thr = max(2.2, 2.2 * med_diff)
        events_sec: list[float] = []
        last_ev = -1.0
        for i in range(1, len(diffs) - 1):
            t_s = round(i / sample_fps, 2)
            if diffs[i] > ev_thr and diffs[i] >= diffs[i - 1] and diffs[i] >= diffs[i + 1] and (t_s - last_ev) >= 0.35:
                events_sec.append(t_s)
                last_ev = t_s

        ev_gaps = [b - a for a, b in zip([0.0, *events_sec], [*events_sec, dur])]
        # Near-static stretches
        static_runs = []
        s_run = 0
        for d in diffs[1:]:
            if d < 0.8:
                s_run += 1
            else:
                if s_run:
                    static_runs.append(round(s_run / sample_fps, 2))
                s_run = 0
        if s_run:
            static_runs.append(round(s_run / sample_fps, 2))

        pacing_tier = (
            "hyper-fast"
            if med_len < 1.2
            else ("fast" if med_len < 2.5 else ("moderate" if med_len < 4.5 else "cinematic-slow"))
        )

        # 3. Color grading, composition, captions
        print("[analyze-reference] Analyzing color grading, composition & caption band...", flush=True)
        color_grading = analyze_color_grading(rgb_frames)
        composition, typography = analyze_composition_and_captions(rgb_frames, sample_fps)

        # 4. Audio & SFX rhythm
        audio_and_sfx: dict[str, Any] = {"hasAudio": False}
        if source["hasAudio"]:
            print("[analyze-reference] Analyzing audio dynamics & SFX transients...", flush=True)
            audio_and_sfx = analyze_audio_and_sfx(video_path, cuts_sec, out_dir, args.transcribe, args.lang)

        # 5. Contact sheets (higher-res thumbnails via Pillow for visual review)
        print("[analyze-reference] Building Pillow contact sheets...", flush=True)
        hi_frames_dir = tmp_dir / "hi_frames"
        hi_paths = extract_sampled_frames(video_path, hi_frames_dir, sample_fps=sample_fps, max_width=240)
        sheets: list[str] = []

        if hi_paths:
            shot_items = [
                (
                    hi_paths[min(len(hi_paths) - 1, s["midFrameIdx"])],
                    f"#{s['index']} {s['startSec']:.1f}s ({s['durationSec']:.1f}s) {s['cameraMotion']}",
                )
                for s in shot_records
            ]
            s_sheet = make_contact_sheet(shot_items, out_dir / "frames" / "shots_00.jpg", portrait, cols=5 if portrait else 4)
            if s_sheet:
                sheets.append(os.path.relpath(s_sheet, out_dir))

            hook_n = min(len(hi_paths), int(3.0 * sample_fps))
            hook_items = [(hi_paths[i], f"{i / sample_fps:.2f}s") for i in range(hook_n)]
            h_sheet = make_contact_sheet(hook_items, out_dir / "frames" / "hook.jpg", portrait, cols=5)
            if h_sheet:
                sheets.append(os.path.relpath(h_sheet, out_dir))

            step_2fps = max(1, int(round(sample_fps / 2.0)))
            dense_n = min(len(hi_paths), int(20.0 * sample_fps))
            dense_items = [(hi_paths[i], f"{i / sample_fps:.1f}s") for i in range(0, dense_n, step_2fps)]
            d_sheet = make_contact_sheet(dense_items, out_dir / "frames" / "dense_open.jpg", portrait, cols=5 if portrait else 4)
            if d_sheet:
                sheets.append(os.path.relpath(d_sheet, out_dir))

        for s in shot_records:
            s.pop("midFrameIdx", None)

        dom_motion_global = max(motion_counts, key=motion_counts.get) if motion_counts else "subtle-drift"
        dom_transition_global = max(transition_counts, key=transition_counts.get) if transition_counts else "fade"
        top_palette = color_grading.get("dominantPalette", [])
        primary_hex = top_palette[0]["hex"] if top_palette else "#7754EA"
        accent_hex = top_palette[1]["hex"] if len(top_palette) > 1 else "#FFFFFF"

        style_obj: dict[str, Any] = {
            "schemaVersion": "1.0.0",
            "slug": args.slug,
            "title": title,
            "analyzedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
            "source": source,
            "shots": {
                "shotCount": len(shot_records),
                "cutsSec": cuts_sec,
                "cutsPerMin": round(len(cuts_sec) / max(0.5, dur) * 60.0, 1),
                "shotLenMedianSec": med_len,
                "shotLenMeanSec": round(statistics.mean(lens), 2) if lens else dur,
                "shotLenP10Sec": round(pct(0.1), 2),
                "shotLenP90Sec": round(pct(0.9), 2),
                "under1sPct": round(100.0 * sum(1 for x in lens if x < 1.0) / max(1, len(lens)), 1),
                "over3sPct": round(100.0 * sum(1 for x in lens if x > 3.0) / max(1, len(lens)), 1),
                "items": shot_records,
            },
            "rhythm": {
                "pacingTier": pacing_tier,
                "visualEventsCount": len(events_sec),
                "visualEventsPerMin": round(len(events_sec) / max(0.5, dur) * 60.0, 1),
                "eventGapMedianSec": round(statistics.median(ev_gaps), 2) if ev_gaps else dur,
                "eventTimestampsSec": events_sec[:50],
                "nearStaticOver1_5s": sum(1 for r in static_runs if r >= 1.5),
                "longestStaticSec": max(static_runs) if static_runs else 0.0,
            },
            "cameraMovement": {
                "dominantMotion": dom_motion_global,
                "motionCounts": motion_counts,
                "motionMeanDiff": round(statistics.mean(diffs[1:]), 2) if len(diffs) > 1 else 0.0,
                "avgZoomSignal": round(statistics.mean(zoom_list[1:]), 4) if len(zoom_list) > 1 else 0.0,
            },
            "transitionsAndMotion": {
                "dominantTransition": dom_transition_global,
                "transitionCounts": transition_counts,
                "layeredMotionGraphicsRatio": round(len(events_sec) / max(1, len(shot_records)), 2),
            },
            "typographyAndCaptions": typography,
            "audioAndSfx": audio_and_sfx,
            "colorGrading": color_grading,
            "compositionAndLayout": composition,
            "contactSheets": sheets,
            "remotionPreset": {
                "width": 1080,
                "height": 1920,
                "fps": 30,
                "targetShotDurationSec": med_len,
                "defaultTransition": dom_transition_global,
                "transitionDurationFrames": 14 if "fade" in dom_transition_global or "slide" in dom_transition_global else 0,
                "cameraDriftIntensity": 0.9 if dom_motion_global != "static" else 0.25,
                "enableMotionBlur": pacing_tier in ("hyper-fast", "fast"),
                "primaryColor": primary_hex,
                "accentColor": accent_hex,
                "cssColorFilter": color_grading.get("remotionCssFilter", "none"),
                "titleFont": "Be Vietnam Pro",
                "captionFont": "Montserrat",
                "maxCaptionLines": 2,
                "audioDucking": {
                    "baseVolume": 0.35,
                    "duckedVolume": 0.12,
                    "rampFrames": 8,
                },
            },
        }

        style_json_path = out_dir / "style.json"
        style_json_path.write_text(json.dumps(style_obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

        skill_md_path = out_dir / "SKILL.md"
        skill_md_path.write_text(generate_skill_md(style_obj, out_dir), encoding="utf-8")

        print(f"[analyze-reference] Done!")
        print(f"  - style.json : {style_json_path}")
        print(f"  - SKILL.md   : {skill_md_path}")
        print(f"  - sheets     : {', '.join(sheets)}")


if __name__ == "__main__":
    main()

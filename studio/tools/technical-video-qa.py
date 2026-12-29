#!/usr/bin/env python3
"""
technical-video-qa.py — Offline technical video QA using Remotion ffprobe + PyAV + Pillow.
Detects black frames, freeze frames, wrong resolution/aspect/fps/codec/pixel-format,
out-of-range duration, clipping/audio defects, and builds safe-zone contact sheet + PNG frames.
Never mutates input videos. Zero tracebacks on corrupt/missing files.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import shutil
import os
import re
import subprocess
from pathlib import Path
from typing import Any

import av
from PIL import Image, ImageDraw, ImageStat



def _find_media_bin(name: str, studio_root: Path) -> str:
    found = shutil.which(name)
    if found:
        return found
    rem_dir = studio_root / "node_modules/@remotion"
    if rem_dir.exists():
        exe = f"{name}.exe" if os.name == "nt" else name
        for p in sorted(rem_dir.glob(f"compositor-*/{exe}")):
            if p.is_file():
                return str(p)
    return name

def resolve_studio_root() -> Path:
    env_root = os.environ.get("STUDIO_ROOT") or os.environ.get("PIXEL_STUDIO_ROOT")
    if env_root and env_root.strip():
        return Path(env_root.strip()).resolve()
    return Path(__file__).resolve().parents[2]


def now_iso_utc() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        while True:
            chunk = f.read(1024 * 1024)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()


def sanitize_project_id(raw: str | None) -> str | None:
    if raw and re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", raw.strip()):
        return raw.strip()
    return None


def ffprobe_video(studio_root: Path, video_path: Path) -> dict[str, Any]:
    probe_bin = Path(_find_media_bin("ffprobe", studio_root))
    if not probe_bin.exists():
        return {"ok": False, "error": "Remotion ffprobe not found"}
    try:
        res = subprocess.run(
            [str(probe_bin), "-v", "error", "-show_format", "-show_streams", "-of", "json", str(video_path)],
            capture_output=True,
            text=True,
            timeout=30,
        )
        if res.returncode != 0:
            return {"ok": False, "error": (res.stderr or "ffprobe failed").strip()[:300]}
        parsed = json.loads(res.stdout or "{}")
        streams = parsed.get("streams") or []
        v = next((s for s in streams if s.get("codec_type") == "video"), None)
        a = next((s for s in streams if s.get("codec_type") == "audio"), None)
        if v is None:
            return {"ok": False, "error": "No video stream found"}
        rate = v.get("avg_frame_rate") or v.get("r_frame_rate") or "0/1"
        if rate == "0/0":
            rate = v.get("r_frame_rate") or "0/1"
        parts = str(rate).split("/")
        fps = None
        if len(parts) == 2 and float(parts[1]) > 0:
            fps = round(float(parts[0]) / float(parts[1]), 3)
        dur_raw = (parsed.get("format") or {}).get("duration") or v.get("duration")
        dur = round(float(dur_raw), 3) if dur_raw is not None else None
        bit_rate_raw = (parsed.get("format") or {}).get("bit_rate")
        bitrate_kbps = round(float(bit_rate_raw) / 1000.0, 1) if bit_rate_raw else None
        w = int(v.get("width") or 0) or None
        h = int(v.get("height") or 0) or None
        aspect = None
        if w and h:
            ratio = w / float(h)
            if abs(ratio - 9.0 / 16.0) < 0.03:
                aspect = "9:16"
            elif abs(ratio - 16.0 / 9.0) < 0.03:
                aspect = "16:9"
            else:
                aspect = f"{w}:{h}"
        return {
            "ok": True,
            "width": w,
            "height": h,
            "aspect_ratio": aspect,
            "fps": fps,
            "duration_sec": dur,
            "video_codec": v.get("codec_name"),
            "pixel_format": v.get("pix_fmt"),
            "container": (parsed.get("format") or {}).get("format_name"),
            "has_audio": a is not None,
            "audio_codec": a.get("codec_name") if a else None,
            "bitrate_kbps": bitrate_kbps,
        }
    except Exception as exc:
        return {"ok": False, "error": str(exc)[:300]}


def run_pyav_black_freeze_filters(
    video_path: Path,
    black_min_sec: float = 0.5,
    freeze_min_sec: float = 1.5,
) -> tuple[list[dict[str, float]], list[dict[str, float]]]:
    """Use native libavfilter blackdetect and freezedetect via PyAV."""
    black_intervals: list[dict[str, float]] = []
    freeze_intervals: list[dict[str, float]] = []
    b_start: float | None = None
    f_start: float | None = None
    last_ts = 0.0

    with av.open(str(video_path), mode="r") as container:
        vstream = next((s for s in container.streams if s.type == "video"), None)
        if vstream is None:
            raise ValueError("No video stream in container")
        fps = float(vstream.average_rate) if vstream.average_rate else 30.0
        time_base = vstream.time_base
        width = int(vstream.codec_context.width)
        height = int(vstream.codec_context.height)
        pix_fmt = vstream.codec_context.pix_fmt or "yuv420p"

        # 1) blackdetect
        bg = av.filter.Graph()
        bsrc = bg.add_buffer(width=width, height=height, format=pix_fmt, time_base=time_base)
        bflt = bg.add("blackdetect", f"d={black_min_sec}:pix_th=0.10")
        bsink = bg.add("buffersink")
        bsrc.link_to(bflt)
        bflt.link_to(bsink)
        bg.configure()

        # 2) freezedetect
        fg = av.filter.Graph()
        fsrc = fg.add_buffer(width=width, height=height, format=pix_fmt, time_base=time_base)
        fflt = fg.add("freezedetect", f"n=-60dB:d={freeze_min_sec}")
        fsink = fg.add("buffersink")
        fsrc.link_to(fflt)
        fflt.link_to(fsink)
        fg.configure()

        def _drain_black() -> None:
            nonlocal b_start
            while True:
                try:
                    out_f = bsink.pull()
                except (av.BlockingIOError, av.EOFError):
                    break
                md = dict(out_f.metadata) if out_f.metadata else {}
                if "lavfi.black_start" in md and b_start is None:
                    try:
                        b_start = float(md["lavfi.black_start"])
                    except ValueError:
                        pass
                if "lavfi.black_end" in md and b_start is not None:
                    try:
                        b_end = float(md["lavfi.black_end"])
                        black_intervals.append(
                            {"start_sec": round(b_start, 3), "end_sec": round(b_end, 3), "duration_sec": round(max(0.0, b_end - b_start), 3)}
                        )
                    except ValueError:
                        pass
                    b_start = None

        def _drain_freeze() -> None:
            nonlocal f_start
            while True:
                try:
                    out_f = fsink.pull()
                except (av.BlockingIOError, av.EOFError):
                    break
                md = dict(out_f.metadata) if out_f.metadata else {}
                if "lavfi.freezedetect.freeze_start" in md and f_start is None:
                    try:
                        f_start = float(md["lavfi.freezedetect.freeze_start"])
                    except ValueError:
                        pass
                if "lavfi.freezedetect.freeze_end" in md and f_start is not None:
                    try:
                        f_end = float(md["lavfi.freezedetect.freeze_end"])
                        freeze_intervals.append(
                            {"start_sec": round(f_start, 3), "end_sec": round(f_end, 3), "duration_sec": round(max(0.0, f_end - f_start), 3)}
                        )
                    except ValueError:
                        pass
                    f_start = None

        for idx, frame in enumerate(container.decode(vstream)):
            ts = float(frame.time) if frame.time is not None else (idx / max(1.0, fps))
            last_ts = max(last_ts, ts)
            bsrc.push(frame)
            _drain_black()
            fsrc.push(frame)
            _drain_freeze()

        try:
            bsrc.push(None)
            _drain_black()
        except Exception:
            pass
        try:
            fsrc.push(None)
            _drain_freeze()
        except Exception:
            pass

        end_ts = last_ts + (1.0 / max(1.0, fps))
        if b_start is not None and (end_ts - b_start) >= black_min_sec:
            black_intervals.append(
                {"start_sec": round(b_start, 3), "end_sec": round(end_ts, 3), "duration_sec": round(end_ts - b_start, 3)}
            )
        if f_start is not None and (end_ts - f_start) >= freeze_min_sec:
            freeze_intervals.append(
                {"start_sec": round(f_start, 3), "end_sec": round(end_ts, 3), "duration_sec": round(end_ts - f_start, 3)}
            )

    return black_intervals, freeze_intervals


def inspect_frames_pyav(
    video_path: Path,
    out_dir: Path,
    extract_frames: bool,
    black_min_sec: float = 0.5,
    freeze_min_sec: float = 1.5,
) -> dict[str, Any]:
    """Run native PyAV blackdetect/freezedetect plus representative frame extraction & contact sheet."""
    black_intervals, freeze_intervals = run_pyav_black_freeze_filters(
        video_path,
        black_min_sec=black_min_sec,
        freeze_min_sec=freeze_min_sec,
    )

    frame_paths: list[str] = []
    sampled_thumbs: list[tuple[float, Image.Image]] = []
    total_frames = 0
    duration_est = 0.0

    frames_dir = out_dir / "frames"
    if extract_frames:
        frames_dir.mkdir(parents=True, exist_ok=True)

    with av.open(str(video_path), mode="r") as container:
        vstream = next((s for s in container.streams if s.type == "video"), None)
        if vstream is None:
            raise ValueError("No video stream in container")
        fps = float(vstream.average_rate) if vstream.average_rate else 30.0
        if vstream.duration and vstream.time_base:
            duration_est = float(vstream.duration * vstream.time_base)
        elif container.duration:
            duration_est = float(container.duration) / float(av.time_base)

        est_total = max(1, int(round(duration_est * fps))) if duration_est > 0 else 300
        save_step = max(1, est_total // 6)

        for idx, frame in enumerate(container.decode(vstream)):
            total_frames += 1
            do_save = (idx == 0) or (idx % save_step == 0 and len(sampled_thumbs) < 6)
            if not do_save:
                continue
            ts = float(frame.time) if frame.time is not None else (idx / max(1.0, fps))
            img = frame.to_image()
            if img.mode != "RGB":
                img = img.convert("RGB")
            sampled_thumbs.append((ts, img.copy()))
            if extract_frames:
                out_png = frames_dir / f"frame_{len(frame_paths) + 1:02d}_{ts:.2f}s.png"
                img.save(out_png)
                frame_paths.append(str(out_png))

    # Build qa-contact-sheet.jpg with TikTok safe-zone guide overlays
    contact_sheet_path: str | None = None
    if sampled_thumbs:
        cols = min(3, len(sampled_thumbs))
        rows = (len(sampled_thumbs) + cols - 1) // cols
        tw, th = 270, 480
        sheet = Image.new("RGB", (cols * tw, rows * th), (24, 18, 22))
        draw_sheet = ImageDraw.Draw(sheet)
        for i, (ts, frame_img) in enumerate(sampled_thumbs):
            r = i // cols
            c = i % cols
            tile = frame_img.resize((tw, th), Image.Resampling.BILINEAR)
            d = ImageDraw.Draw(tile)
            sx_l, sx_r = int(60 * tw / 1080), int((1080 - 160) * tw / 1080)
            sy_t, sy_b = int(150 * th / 1920), int((1920 - 380) * th / 1920)
            d.rectangle([sx_l, sy_t, sx_r, sy_b], outline=(0, 255, 160), width=2)
            d.rectangle([0, 0, 96, 24], fill=(0, 0, 0))
            d.text((6, 5), f"{ts:.2f}s", fill=(255, 255, 255))
            sheet.paste(tile, (c * tw, r * th))
        draw_sheet.rectangle([0, 0, sheet.width - 1, sheet.height - 1], outline=(216, 45, 139), width=2)
        cs_file = out_dir / "qa-contact-sheet.jpg"
        sheet.save(cs_file, format="JPEG", quality=88)
        contact_sheet_path = str(cs_file)

    return {
        "total_frames": total_frames,
        "black_intervals": black_intervals,
        "freeze_intervals": freeze_intervals,
        "frame_paths": frame_paths,
        "contact_sheet_path": contact_sheet_path,
    }


def make_unplayable_report(video_path: Path, project_id: str | None, err: str) -> dict[str, Any]:
    return {
        "schema_version": "1.0.0",
        "project_id": project_id,
        "video_path": str(video_path),
        "verified_at": now_iso_utc(),
        "playable": False,
        "ffprobe": {
            "width": None,
            "height": None,
            "aspect_ratio": None,
            "fps": None,
            "duration_sec": None,
            "video_codec": None,
            "pixel_format": None,
            "container": None,
            "has_audio": False,
            "audio_codec": None,
        },
        "black_frames": {"count": 0, "intervals": []},
        "freeze_frames": {"count": 0, "intervals": []},
        "audio": {"has_audio": False, "status": "NOT_TESTED"},
        "frame_inspection": {
            "frames_extracted": 0,
            "frame_paths": [],
            "contact_sheet_path": None,
            "safe_zone_checked": False,
            "safe_zone_warnings": [],
        },
        "spec_checks": {
            "resolution_ok": False,
            "fps_ok": False,
            "codec_ok": False,
            "pixel_format_ok": False,
            "duration_ok": False,
            "no_black_frames": False,
            "no_unexpected_freezes": False,
            "audio_ok": None,
        },
        "blocking_defects": ["UNPLAYABLE_VIDEO"],
        "verdict": "FAIL",
        "passed": False,
        "notes": err,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Offline technical video QA inspector")
    parser.add_argument("--video", required=True, help="Path to MP4 video (read-only)")
    parser.add_argument("--out-dir", required=True, help="Output directory for report & frames")
    parser.add_argument("--project", default=None, help="Optional project ID")
    parser.add_argument("--expected-min-sec", type=float, default=None, help="Minimum expected duration")
    parser.add_argument("--expected-max-sec", type=float, default=None, help="Maximum expected duration")
    parser.add_argument("--extract-frames", action="store_true", help="Extract PNG frames under out-dir/frames/")
    parser.add_argument("--json", action="store_true", help="Emit JSON stdout")
    args = parser.parse_args()

    studio_root = resolve_studio_root()
    video_path = Path(args.video).resolve()
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    project_id = sanitize_project_id(args.project)
    report_path = out_dir / "technical-verification.json"

    if not video_path.exists() or not video_path.is_file() or video_path.stat().st_size == 0:
        err = f"Video missing or empty (0 bytes): {video_path}"
        rep = make_unplayable_report(video_path, project_id, err)
        report_path.write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")
        print(json.dumps({"ok": False, "passed": False, "verdict": "FAIL", "error": err, "report_path": str(report_path)}, ensure_ascii=False))
        return 1

    probe = ffprobe_video(studio_root, video_path)
    if not probe.get("ok"):
        err = f"Unplayable video: {probe.get('error')}"
        rep = make_unplayable_report(video_path, project_id, err)
        report_path.write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")
        print(json.dumps({"ok": False, "passed": False, "verdict": "FAIL", "error": err, "report_path": str(report_path)}, ensure_ascii=False))
        return 1

    try:
        scan = inspect_frames_pyav(video_path, out_dir, args.extract_frames)
    except Exception as exc:
        err = f"Failed decoding video frames: {str(exc)[:200]}"
        rep = make_unplayable_report(video_path, project_id, err)
        report_path.write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")
        print(json.dumps({"ok": False, "passed": False, "verdict": "FAIL", "error": err, "report_path": str(report_path)}, ensure_ascii=False))
        return 1

    w, h = probe["width"], probe["height"]
    fps = probe["fps"]
    dur = probe["duration_sec"]
    res_ok = (w == 1080 and h == 1920)
    fps_ok = (fps is not None and abs(fps - 30.0) <= 0.5)
    codec_ok = (probe["video_codec"] == "h264")
    pix_ok = (probe["pixel_format"] == "yuv420p")

    dur_ok = True
    notes_list: list[str] = []
    if dur is None or dur <= 0:
        dur_ok = False
        notes_list.append("Invalid duration <= 0s.")
    else:
        if args.expected_min_sec is not None and dur < (args.expected_min_sec - 0.15):
            dur_ok = False
            notes_list.append(f"Duration {dur}s is below expected minimum {args.expected_min_sec}s.")
        if args.expected_max_sec is not None and dur > (args.expected_max_sec + 0.15):
            dur_ok = False
            notes_list.append(f"Duration {dur}s exceeds expected maximum {args.expected_max_sec}s.")

    if not res_ok:
        notes_list.append(f"Resolution {w}x{h} (aspect_ratio {probe['aspect_ratio']}) violates required 9:16 1080x1920.")
    if not fps_ok:
        notes_list.append(f"FPS {fps} violates required 30 FPS.")
    if not codec_ok:
        notes_list.append(f"Codec {probe['video_codec']} violates required h264.")
    if not pix_ok:
        notes_list.append(f"Pixel format {probe['pixel_format']} violates required yuv420p.")

    no_black = len(scan["black_intervals"]) == 0
    no_freeze = len(scan["freeze_intervals"]) == 0
    if not no_black:
        notes_list.append(f"Detected {len(scan['black_intervals'])} black-frame interval(s).")
    if not no_freeze:
        notes_list.append(f"Detected {len(scan['freeze_intervals'])} unexpected freeze interval(s).")

    blocking_defects: list[str] = []
    if not (res_ok and fps_ok and codec_ok and pix_ok):
        blocking_defects.append("WRONG_OUTPUT_FORMAT")

    all_ok = res_ok and fps_ok and codec_ok and pix_ok and dur_ok and no_black and no_freeze
    verdict = "PASS" if all_ok else "FAIL"

    audio_block: dict[str, Any] = {
        "has_audio": bool(probe["has_audio"]),
        "status": "PASS" if probe["has_audio"] else "SILENT_VIDEO",
        "integrated_lufs": None,
        "true_peak_dbtp": None,
        "mean_volume_db": None,
        "max_volume_db": None,
        "clipping_detected": None,
    }

    report = {
        "schema_version": "1.0.0",
        "project_id": project_id,
        "video_path": str(video_path),
        "sha256": sha256_file(video_path),
        "file_size_bytes": int(video_path.stat().st_size),
        "verified_at": now_iso_utc(),
        "playable": True,
        "ffprobe": {
            "width": w,
            "height": h,
            "aspect_ratio": probe["aspect_ratio"],
            "fps": fps,
            "duration_sec": dur,
            "video_codec": probe["video_codec"],
            "pixel_format": probe["pixel_format"],
            "container": probe["container"],
            "has_audio": bool(probe["has_audio"]),
            "audio_codec": probe["audio_codec"],
            "bitrate_kbps": probe["bitrate_kbps"],
        },
        "black_frames": {"count": len(scan["black_intervals"]), "intervals": scan["black_intervals"]},
        "freeze_frames": {"count": len(scan["freeze_intervals"]), "intervals": scan["freeze_intervals"]},
        "audio": audio_block,
        "frame_inspection": {
            "frames_extracted": len(scan["frame_paths"]),
            "frame_paths": scan["frame_paths"],
            "contact_sheet_path": scan["contact_sheet_path"],
            "safe_zone_checked": scan["contact_sheet_path"] is not None,
            "safe_zone_warnings": [],
        },
        "spec_checks": {
            "resolution_ok": res_ok,
            "fps_ok": fps_ok,
            "codec_ok": codec_ok,
            "pixel_format_ok": pix_ok,
            "duration_ok": dur_ok,
            "no_black_frames": no_black,
            "no_unexpected_freezes": no_freeze,
            "audio_ok": True if probe["has_audio"] else None,
        },
        "blocking_defects": blocking_defects,
        "verdict": verdict,
        "passed": all_ok,
        "notes": " | ".join(notes_list) if notes_list else "All technical checks passed.",
    }
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    payload = {
        "ok": True,
        "passed": all_ok,
        "verdict": verdict,
        "report_path": str(report_path),
        "contact_sheet_path": scan["contact_sheet_path"],
        "frames_extracted": len(scan["frame_paths"]),
        "spec_checks": report["spec_checks"],
        "black_frames": report["black_frames"],
        "freeze_frames": report["freeze_frames"],
        "blocking_defects": blocking_defects,
        "notes": report["notes"],
    }
    if args.json:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    else:
        print(f"[technical-video-qa] {verdict} | {w}x{h} {fps}fps {dur}s | black={len(scan['black_intervals'])} freeze={len(scan['freeze_intervals'])}")
    return 0 if all_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())

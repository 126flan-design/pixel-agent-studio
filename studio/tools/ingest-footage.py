#!/usr/bin/env python3
"""
ingest-footage.py — Offline footage ingestion, quality analysis, duplicate detection,
and Branch A/B recommendation for Pixel Agent Studio v1.0.0.

Uses ONLY Python 3.12 stdlib + PyAV + Pillow + Remotion bundled ffprobe.
Never mutates original input files. Never runs shell commands with untrusted input.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import shutil
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

import av
from PIL import Image, ImageFilter, ImageStat

VIDEO_EXTENSIONS = {".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi"}
IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}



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


def load_cache(cache_path: Path) -> dict[str, Any]:
    if not cache_path.exists():
        return {"schema_version": "1.0.0", "namespace": "footage", "updated_at": now_iso_utc(), "entries": {}}
    try:
        data = json.loads(cache_path.read_text(encoding="utf-8"))
        if isinstance(data, dict) and isinstance(data.get("entries"), dict):
            return data
    except Exception:
        pass
    return {"schema_version": "1.0.0", "namespace": "footage", "updated_at": now_iso_utc(), "entries": {}}


def save_cache(cache_path: Path, data: dict[str, Any]) -> None:
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    data["updated_at"] = now_iso_utc()
    tmp = cache_path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp, cache_path)


def ffprobe_media(studio_root: Path, file_path: Path) -> dict[str, Any]:
    ffprobe_bin = Path(_find_media_bin("ffprobe", studio_root))
    if not ffprobe_bin.exists():
        return {"ok": False, "error": "ffprobe binary not found"}
    try:
        res = subprocess.run(
            [str(ffprobe_bin), "-v", "error", "-show_format", "-show_streams", "-of", "json", str(file_path)],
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
        fps = None
        if v:
            rate = v.get("avg_frame_rate") or v.get("r_frame_rate") or "0/1"
            if rate == "0/0":
                rate = v.get("r_frame_rate") or "0/1"
            parts = str(rate).split("/")
            if len(parts) == 2:
                num, den = float(parts[0]), float(parts[1])
                if den > 0:
                    fps = round(num / den, 3)
        dur_raw = (parsed.get("format") or {}).get("duration") or (v or {}).get("duration")
        duration = round(float(dur_raw), 3) if dur_raw is not None else None
        return {
            "ok": v is not None,
            "width": int(v["width"]) if v and v.get("width") else None,
            "height": int(v["height"]) if v and v.get("height") else None,
            "fps": fps,
            "duration_sec": duration,
            "codec": (v or {}).get("codec_name"),
            "has_audio": a is not None,
            "error": None if v is not None else "No video stream found",
        }
    except Exception as exc:
        return {"ok": False, "error": str(exc)[:300]}


def compute_dhash(img: Image.Image) -> str:
    gray = img.convert("L").resize((9, 8), Image.Resampling.BILINEAR)
    px = list(gray.tobytes())
    bits = []
    for row in range(8):
        offset = row * 9
        for col in range(8):
            bits.append("1" if px[offset + col] < px[offset + col + 1] else "0")
    return f"{int(''.join(bits), 2):016x}"


def analyze_video_frames(file_path: Path) -> dict[str, Any]:
    """Decode sampled frames with PyAV + Pillow for sharpness, brightness, contrast, stability, and shots."""
    sharpness_vals: list[float] = []
    brightness_vals: list[float] = []
    contrast_vals: list[float] = []
    motion_diffs: list[float] = []
    detected_shots: list[dict[str, float]] = []
    prev_thumb: Image.Image | None = None
    first_hash: str | None = None
    shot_start = 0.0
    last_ts = 0.0
    sampled = 0
    duration_est = 0.0

    with av.open(str(file_path), mode="r") as container:
        vstream = next((s for s in container.streams if s.type == "video"), None)
        if vstream is None:
            raise ValueError("No video stream in container")
        fps = float(vstream.average_rate) if vstream.average_rate else 30.0
        step = max(1, int(round(fps / 4.0)))  # ~4 fps sampling
        if vstream.duration and vstream.time_base:
            duration_est = float(vstream.duration * vstream.time_base)
        elif container.duration:
            duration_est = float(container.duration) / float(av.time_base)

        frame_idx = 0
        for frame in container.decode(vstream):
            if frame_idx % step == 0:
                ts = float(frame.time) if frame.time is not None else (frame_idx / max(1.0, fps))
                last_ts = max(last_ts, ts)
                img = frame.to_image()
                if img.mode != "RGB":
                    img = img.convert("RGB")
                small = img.resize((180, 320), Image.Resampling.BILINEAR) if img.height >= img.width else img.resize((320, 180), Image.Resampling.BILINEAR)
                if first_hash is None:
                    first_hash = compute_dhash(small)

                gray = small.convert("L")
                stat_g = ImageStat.Stat(gray)
                brightness_vals.append(float(stat_g.mean[0]))
                contrast_vals.append(float(stat_g.stddev[0]))

                edges = gray.filter(ImageFilter.FIND_EDGES)
                edge_stat = ImageStat.Stat(edges)
                sharpness_vals.append(float(edge_stat.stddev[0]))

                thumb = gray.resize((64, 64), Image.Resampling.BILINEAR)
                if prev_thumb is not None:
                    a = thumb.tobytes()
                    b = prev_thumb.tobytes()
                    diff = sum(abs(x - y) for x, y in zip(a, b)) / float(len(a))
                    motion_diffs.append(diff)
                    if diff > 32.0 and (ts - shot_start) >= 0.35:
                        detected_shots.append({"start_sec": round(shot_start, 3), "end_sec": round(ts, 3)})
                        shot_start = ts
                prev_thumb = thumb
                sampled += 1
                if sampled >= 120:  # Cap for CPU safety
                    break
            frame_idx += 1

    end_time = round(max(duration_est, last_ts), 3)
    if end_time > shot_start:
        detected_shots.append({"start_sec": round(shot_start, 3), "end_sec": end_time})

    if sampled == 0:
        raise ValueError("Decoded 0 video frames")

    sharpness = round(sum(sharpness_vals) / len(sharpness_vals), 2)
    brightness = round(sum(brightness_vals) / len(brightness_vals), 2)
    contrast = round(sum(contrast_vals) / len(contrast_vals), 2)
    mean_motion = (sum(motion_diffs) / len(motion_diffs)) if motion_diffs else 0.0
    # Lower erratic jumps => higher stability score
    if len(motion_diffs) >= 2:
        jump_var = sum(abs(motion_diffs[i] - motion_diffs[i - 1]) for i in range(1, len(motion_diffs))) / (len(motion_diffs) - 1)
    else:
        jump_var = 0.0
    stability = round(max(0.0, min(100.0, 100.0 - jump_var * 2.0)), 1)

    return {
        "sharpness_score": sharpness,
        "brightness_mean": brightness,
        "contrast_std": contrast,
        "stability_score": stability,
        "mean_motion": round(mean_motion, 2),
        "perceptual_hash": first_hash,
        "detected_shots": detected_shots,
        "sampled_frames": sampled,
    }


def classify_defects_and_quality(
    probe: dict[str, Any],
    metrics: dict[str, Any],
) -> tuple[list[str], str, str, bool]:
    defects: list[str] = []
    w = probe.get("width") or 0
    h = probe.get("height") or 0

    if w > 0 and h > 0:
        if min(w, h) < 480:
            defects.append("LOW_RESOLUTION")
        if w > h * 1.05:
            defects.append("WRONG_ORIENTATION")

    sharpness = metrics["sharpness_score"]
    brightness = metrics["brightness_mean"]
    stability = metrics["stability_score"]

    if sharpness < 6.0:
        defects.append("BLURRY")
    if brightness < 35.0:
        defects.append("UNDEREXPOSED")
    elif brightness > 235.0:
        defects.append("OVEREXPOSED")
    if stability < 35.0:
        defects.append("SHAKY")

    has_audio = bool(probe.get("has_audio"))
    classification = "a-roll" if has_audio else "b-roll"
    if len(defects) == 0:
        rating = "EXCELLENT" if (w >= 1080 and h >= 1920 and sharpness >= 12.0) else "GOOD"
        recommended = True
    elif any(d in defects for d in ("CORRUPTED_STREAM",)):
        rating = "UNUSABLE"
        classification = "unusable"
        recommended = False
    elif len(defects) == 1 and defects[0] in ("WRONG_ORIENTATION", "LOW_RESOLUTION"):
        rating = "ACCEPTABLE"
        recommended = True
    else:
        rating = "POOR"
        recommended = False

    return defects, classification, rating, recommended


def build_missing_shots_md(project_id: str, total_files: int, usable_count: int, corrupt_count: int) -> str:
    if total_files == 0:
        return (
            f"# Danh Sách Cảnh Quay Còn Thiếu — Dự Án `{project_id}`\n\n"
            "> **Nhánh A — Chưa có video thô (`raw-videos/` trống):** Hệ thống **không** tự bịa footage.\n\n"
            "## Đề xuất quay bổ sung để dựng TikTok 9:16 (1080×1920, 30 FPS)\n\n"
            "| Scene | Vai trò | Loại cảnh gợi ý | Thời lượng | Ghi chú ánh sáng & khung hình |\n"
            "|---|---|---|---|---|\n"
            "| S1 | Hook (0–3s) | A-roll cận mặt / hành động mở màn | 2.5–3.0s | Ánh sáng rõ mặt, chừa vùng an toàn trên 150px / dưới 380px |\n"
            "| S2 | Bối cảnh / Vấn đề | B-roll thao tác thực tế | 3.0–4.0s | Quay dọc 9:16, giữ tay ổn định hoặc tripod |\n"
            "| S3 | Giải pháp / Câu chuyện | A-roll chia sẻ trải nghiệm thật | 3.0–4.0s | Thu âm gần mic, hạn chế tiếng ồn nền |\n"
            "| S4 | Payoff & CTA | A-roll / Insert sản phẩm thật | 2.5–3.0s | Không tự tạo UI giả; dùng screen recording thật nếu cần |\n\n"
            "Sau khi bổ sung video vào `projects/" + project_id + "/input/raw-videos/`, chạy lại:\n"
            "```bash\n"
            f"python3 studio/tools/ingest-footage.py --project {project_id} --json\n"
            "```\n"
        )
    return (
        f"# Báo Cáo Kiểm Kê Cảnh Quay — Dự Án `{project_id}`\n\n"
        f"- Tổng số file video thô đã kiểm kê (chỉ đọc): **{total_files}**\n"
        f"- Clip đạt chuẩn khuyến nghị sử dụng: **{usable_count}**\n"
        f"- Clip lỗi / không phát được: **{corrupt_count}**\n\n"
        "## Hành động tiếp theo\n\n"
        + (
            "- Bổ sung hoặc quay lại các clip bị đánh dấu `CORRUPTED_STREAM`, `BLURRY`, `UNDEREXPOSED` hoặc `SHAKY`.\n"
            if (corrupt_count > 0 or usable_count < total_files)
            else "- Đã đủ footage hợp lệ để chuyển sang Phase 4 (Production). Không chỉnh sửa file gốc.\n"
        )
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Offline footage ingestion and quality analysis")
    parser.add_argument("--project", required=True, help="Project ID slug")
    parser.add_argument("--input-dir", default=None, help="Optional override input directory (read-only)")
    parser.add_argument("--json", action="store_true", help="Emit structured JSON stdout")
    args = parser.parse_args()

    studio_root = resolve_studio_root()
    project_id = args.project.strip()
    project_dir = studio_root / "projects" / project_id
    if not project_dir.exists():
        payload = {"ok": False, "code": "PROJECT_NOT_FOUND", "error": f"Project directory not found: {project_dir}"}
        print(json.dumps(payload, ensure_ascii=False))
        return 1

    input_dir = Path(args.input_dir).resolve() if args.input_dir else (project_dir / "input" / "raw-videos")
    source_dir_str = (
        os.path.relpath(input_dir, project_dir).replace(os.sep, "/")
        if str(input_dir).startswith(str(project_dir))
        else str(input_dir)
    )
    analysis_dir = project_dir / "analysis"
    analysis_dir.mkdir(parents=True, exist_ok=True)

    video_files: list[Path] = []
    if input_dir.exists() and input_dir.is_dir():
        for entry in sorted(input_dir.iterdir()):
            if entry.is_file() and entry.suffix.lower() in VIDEO_EXTENSIONS:
                video_files.append(entry)

    now = now_iso_utc()
    cache_path = studio_root / "studio" / "memory" / ".cache" / "footage.json"
    cache = load_cache(cache_path)
    entries_cache: dict[str, Any] = cache.setdefault("entries", {})
    cache_dirty = False
    all_from_cache = len(video_files) > 0

    assets: list[dict[str, Any]] = []
    metrics_items: list[dict[str, Any]] = []
    selected_clips: list[dict[str, Any]] = []
    hash_to_ids: dict[str, list[str]] = {}

    for idx, vf in enumerate(video_files, start=1):
        asset_id = f"AST-{idx:03d}"
        stat = vf.stat()
        rel_path = (
            os.path.relpath(vf, project_dir).replace(os.sep, "/")
            if str(vf).startswith(str(project_dir))
            else str(vf)
        )
        file_hash = sha256_file(vf)
        cache_key = f"{file_hash}:{stat.st_size}"

        cached = entries_cache.get(cache_key)
        if isinstance(cached, dict) and isinstance(cached.get("probe"), dict) and isinstance(cached.get("metrics"), dict):
            probe = cached["probe"]
            metrics = cached["metrics"]
            defects = list(cached.get("defects", []))
            classification = str(cached.get("classification", "unusable"))
            rating = str(cached.get("quality_rating", "UNRATED"))
            recommended = bool(cached.get("recommended", False))
            err_note = cached.get("notes")
        else:
            all_from_cache = False
            probe = ffprobe_media(studio_root, vf)
            if not probe.get("ok") or stat.st_size == 0:
                metrics = {
                    "sharpness_score": 0.0,
                    "brightness_mean": 0.0,
                    "contrast_std": 0.0,
                    "stability_score": 0.0,
                    "mean_motion": 0.0,
                    "perceptual_hash": None,
                    "detected_shots": [],
                    "sampled_frames": 0,
                }
                defects = ["CORRUPTED_STREAM"]
                classification = "unusable"
                rating = "UNUSABLE"
                recommended = False
                err_note = f"Corrupt or unplayable video: {probe.get('error') or '0-byte file'}"
            else:
                try:
                    metrics = analyze_video_frames(vf)
                    defects, classification, rating, recommended = classify_defects_and_quality(probe, metrics)
                    err_note = None
                except Exception as exc:
                    metrics = {
                        "sharpness_score": 0.0,
                        "brightness_mean": 0.0,
                        "contrast_std": 0.0,
                        "stability_score": 0.0,
                        "mean_motion": 0.0,
                        "perceptual_hash": None,
                        "detected_shots": [],
                        "sampled_frames": 0,
                    }
                    defects = ["CORRUPTED_STREAM"]
                    classification = "unusable"
                    rating = "UNUSABLE"
                    recommended = False
                    err_note = f"Failed decoding video frames: {str(exc)[:200]}"
            entries_cache[cache_key] = {
                "sha256": file_hash,
                "size": stat.st_size,
                "mtimeMs": stat.st_mtime * 1000.0,
                "probe": probe,
                "metrics": metrics,
                "defects": defects,
                "classification": classification,
                "quality_rating": rating,
                "recommended": recommended,
                "notes": err_note,
                "cached_at": now,
            }
            cache_dirty = True

        hash_to_ids.setdefault(file_hash, []).append(asset_id)

        w = probe.get("width")
        h = probe.get("height")
        resolution = f"{w}x{h}" if (w and h) else None
        dur = probe.get("duration_sec")
        usable_range = {"start_sec": 0.0, "end_sec": float(dur)} if (dur is not None and dur >= 0 and rating != "UNUSABLE") else None

        role_val = "a-roll" if classification == "a-roll" else ("b-roll" if classification == "b-roll" else "unclassified")
        summary_txt = (
            f"Corrupt/unplayable clip ({vf.name}); excluded from recommended takes."
            if rating == "UNUSABLE"
            else f"Video clip {vf.name} ({resolution or 'unknown'}, {dur if dur is not None else '?'}s, {classification})"
        )

        asset_obj: dict[str, Any] = {
            "asset_id": asset_id,
            "filename": vf.name,
            "path": rel_path,
            "duration_sec": float(dur) if dur is not None else None,
            "resolution": resolution,
            "fps": float(probe["fps"]) if probe.get("fps") is not None else None,
            "content_summary": summary_txt,
            "quality_rating": rating,
            "usable_range": usable_range,
            "usage_rights": "user-provided-unverified",
            "asset_type": "video",
            "role": role_val,
            "sha256": file_hash,
            "size_bytes": int(stat.st_size),
            "codec": probe.get("codec"),
            "has_audio": bool(probe.get("has_audio")),
            "originals_mutated": False,
        }
        if err_note:
            asset_obj["notes"] = err_note
        assets.append(asset_obj)

        metric_obj: dict[str, Any] = {
            "asset_id": asset_id,
            "path": rel_path,
            "classification": classification,
            "sharpness_score": float(metrics["sharpness_score"]),
            "brightness_mean": float(min(255.0, max(0.0, metrics["brightness_mean"]))),
            "contrast_std": float(metrics["contrast_std"]),
            "stability_score": float(min(100.0, max(0.0, metrics["stability_score"]))),
            "defects": list(dict.fromkeys(defects)),
            "detected_shots": metrics["detected_shots"],
            "perceptual_hash": metrics["perceptual_hash"],
            "recommended": recommended,
        }
        if err_note:
            metric_obj["notes"] = err_note
        metrics_items.append(metric_obj)

    duplicate_groups = [ids for ids in hash_to_ids.values() if len(ids) >= 2]
    dup_id_set = {aid for group in duplicate_groups for aid in group[1:]}
    for m_item in metrics_items:
        if m_item["asset_id"] in dup_id_set and "DUPLICATE" not in m_item["defects"]:
            m_item["defects"].append("DUPLICATE")
            m_item["recommended"] = False

    usable_count = sum(1 for m in metrics_items if m["recommended"])
    corrupt_count = sum(1 for m in metrics_items if "CORRUPTED_STREAM" in m["defects"])

    clip_idx = 1
    for a_item, m_item in zip(assets, metrics_items):
        if m_item["recommended"] and a_item["duration_sec"] and a_item["duration_sec"] > 0:
            selected_clips.append(
                {
                    "clip_id": f"CLIP-{clip_idx:03d}",
                    "asset_id": a_item["asset_id"],
                    "scene_id": f"S{clip_idx}",
                    "role": "a-roll" if m_item["classification"] == "a-roll" else "b-roll",
                    "in_sec": 0.0,
                    "out_sec": float(a_item["duration_sec"]),
                    "selection_reason": f"Recommended take ({a_item['quality_rating']}, sharpness={m_item['sharpness_score']}, stability={m_item['stability_score']})",
                }
            )
            clip_idx += 1

    if cache_dirty:
        save_cache(cache_path, cache)

    branch_rec = "A_FILMING_GUIDE" if (len(assets) == 0 or usable_count == 0) else "B_FOOTAGE_READY"

    manifest = {
        "schema_version": "1.0.0",
        "project_id": project_id,
        "generated_at": now,
        "source_dir": source_dir_str,
        "asset_count": len(assets),
        "branch_recommendation": branch_rec,
        "assets": assets,
    }
    footage_analysis = {
        "schema_version": "1.0.0",
        "project_id": project_id,
        "analyzed_at": now,
        "total_files": len(assets),
        "from_cache": all_from_cache,
        "items": metrics_items,
        "duplicate_groups": duplicate_groups,
    }
    selected = {
        "schema_version": "1.0.0",
        "project_id": project_id,
        "generated_at": now,
        "clips": selected_clips,
        "unfulfilled_scene_ids": [] if usable_count >= 1 else ["S1", "S2", "S3", "S4"],
    }
    missing_md = build_missing_shots_md(project_id, len(assets), usable_count, corrupt_count)

    (analysis_dir / "asset-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (analysis_dir / "footage-analysis.json").write_text(json.dumps(footage_analysis, ensure_ascii=False, indent=2), encoding="utf-8")
    (analysis_dir / "selected-clips.json").write_text(json.dumps(selected, ensure_ascii=False, indent=2), encoding="utf-8")
    (analysis_dir / "missing-shots.md").write_text(missing_md, encoding="utf-8")

    result = {
        "ok": True,
        "project_id": project_id,
        "source_dir": source_dir_str,
        "asset_count": len(assets),
        "usable_count": usable_count,
        "corrupt_count": corrupt_count,
        "duplicate_groups": duplicate_groups,
        "branch_recommendation": branch_rec,
        "from_cache": all_from_cache,
        "outputs": [
            f"projects/{project_id}/analysis/asset-manifest.json",
            f"projects/{project_id}/analysis/footage-analysis.json",
            f"projects/{project_id}/analysis/selected-clips.json",
            f"projects/{project_id}/analysis/missing-shots.md",
        ],
    }
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(f"[ingest-footage] {project_id}: {len(assets)} clips ({usable_count} usable, {corrupt_count} corrupt) -> {branch_rec}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

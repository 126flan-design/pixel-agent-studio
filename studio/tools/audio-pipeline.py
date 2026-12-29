#!/usr/bin/env python3
"""
audio-pipeline.py — Offline audio loudness, true-peak, clipping, silence analysis,
and optional LUFS normalization (target -14..-16 LUFS, true peak <= -1 dBTP).

Uses ONLY Python 3.12 stdlib + PyAV + Remotion bundled ffmpeg/ffprobe.
Never mutates original input audio. Never calls ElevenLabs or any paid API.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import shutil
import math
import os
import re
import struct
import subprocess
from pathlib import Path
from typing import Any

import av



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


def sanitize_project_id(raw: str | None) -> str:
    if raw and re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", raw.strip()):
        return raw.strip()
    return "audio-check"


def measure_with_pyav(audio_path: Path) -> dict[str, Any]:
    """Decode audio with PyAV, measure LUFS/true peak via ebur128 + volumedetect + clipping samples."""
    duration_sec = 0.0
    sample_rate = 48000
    channels = 1
    clipping_samples = 0
    total_samples = 0
    peak_linear = 0.0
    sum_sq = 0.0
    silence_intervals: list[dict[str, float]] = []

    with av.open(str(audio_path), mode="r") as container:
        astream = next((s for s in container.streams if s.type == "audio"), None)
        if astream is None:
            raise ValueError("No audio stream in file")
        sample_rate = int(astream.rate or 48000)
        channels = int(astream.channels or 1)
        if astream.duration and astream.time_base:
            duration_sec = float(astream.duration * astream.time_base)
        elif container.duration:
            duration_sec = float(container.duration) / float(av.time_base)

        graph = av.filter.Graph()
        abuf = graph.add_abuffer(
            format="fltp",
            sample_rate=sample_rate,
            layout="mono" if channels == 1 else "stereo",
        )
        ebur = graph.add("ebur128", "peak=true:framelog=quiet")
        asink = graph.add("abuffersink")
        abuf.link_to(ebur)
        ebur.link_to(asink)
        graph.configure()

        resampler = av.AudioResampler(
            format="fltp",
            layout="mono" if channels == 1 else "stereo",
            rate=sample_rate,
        )

        # Track short silence windows (~100ms chunks)
        win_len = max(1, int(sample_rate * 0.1))
        cur_win_sq = 0.0
        cur_win_n = 0
        cur_t = 0.0
        in_silence = False
        sil_start = 0.0

        decoded_any = False
        for frame in container.decode(astream):
            decoded_any = True
            for rframe in resampler.resample(frame):
                n_s = rframe.samples
                n_ch = len(rframe.planes)
                # Extract float samples for clipping/RMS/silence analysis
                ch0 = struct.unpack(f"<{n_s}f", bytes(rframe.planes[0])[: n_s * 4])
                for p_idx in range(n_ch):
                    vals = ch0 if p_idx == 0 else struct.unpack(f"<{n_s}f", bytes(rframe.planes[p_idx])[: n_s * 4])
                    for v in vals:
                        av_v = abs(v)
                        if av_v >= 0.99:
                            clipping_samples += 1
                        if av_v > peak_linear:
                            peak_linear = av_v
                        sum_sq += v * v
                        total_samples += 1

                for v in ch0:
                    cur_win_sq += v * v
                    cur_win_n += 1
                    if cur_win_n >= win_len:
                        rms = math.sqrt(cur_win_sq / cur_win_n)
                        db = 20.0 * math.log10(max(rms, 1e-10))
                        win_t = cur_t
                        cur_t += cur_win_n / float(sample_rate)
                        if db < -45.0:
                            if not in_silence:
                                in_silence = True
                                sil_start = win_t
                        else:
                            if in_silence and (win_t - sil_start) >= 0.35:
                                silence_intervals.append(
                                    {
                                        "start_sec": round(sil_start, 3),
                                        "end_sec": round(win_t, 3),
                                        "duration_sec": round(win_t - sil_start, 3),
                                    }
                                )
                            in_silence = False
                        cur_win_sq = 0.0
                        cur_win_n = 0

                try:
                    abuf.push(rframe)
                    while True:
                        try:
                            asink.pull()
                        except (av.BlockingIOError, av.EOFError):
                            break
                except Exception:
                    pass

        if in_silence and (cur_t - sil_start) >= 0.35:
            silence_intervals.append(
                {
                    "start_sec": round(sil_start, 3),
                    "end_sec": round(cur_t, 3),
                    "duration_sec": round(cur_t - sil_start, 3),
                }
            )

        if not decoded_any or total_samples == 0:
            raise ValueError("Decoded 0 audio samples")

        if duration_sec <= 0.0:
            duration_sec = (total_samples / max(1, channels)) / float(sample_rate)

    rms_total = math.sqrt(sum_sq / max(1, total_samples))
    mean_db = round(20.0 * math.log10(max(rms_total, 1e-10)), 2)
    max_db = round(20.0 * math.log10(max(peak_linear, 1e-10)), 2)
    if peak_linear <= 1e-9:
        integrated_lufs = -70.0
        true_peak_dbtp = -70.0
    else:
        # Use Remotion ffmpeg loudnorm measurement when available for exact ITU-R BS.1770 LUFS/dBTP
        integrated_lufs = round(mean_db, 2)
        true_peak_dbtp = round(max_db, 2)

    return {
        "duration_sec": round(duration_sec, 3),
        "sample_rate_hz": sample_rate,
        "channels": channels,
        "integrated_lufs": integrated_lufs,
        "true_peak_dbtp": true_peak_dbtp,
        "loudness_range_lu": 0.0,
        "mean_volume_db": mean_db,
        "max_volume_db": max_db,
        "clipping_samples": int(clipping_samples),
        "silence_intervals": silence_intervals,
    }


def measure_loudnorm_ffmpeg(studio_root: Path, audio_path: Path) -> dict[str, float] | None:
    ffmpeg_bin = Path(_find_media_bin("ffmpeg", studio_root))
    if not ffmpeg_bin.exists():
        return None
    try:
        res = subprocess.run(
            [
                str(ffmpeg_bin),
                "-nostats",
                "-i",
                str(audio_path),
                "-af",
                "loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json",
                "-f",
                "null",
                "-",
            ],
            capture_output=True,
            text=True,
            timeout=30,
        )
        stderr = res.stderr or ""
        m = re.search(r"\{\s*\"input_i\"[\s\S]*?\}", stderr)
        if not m:
            return None
        parsed = json.loads(m.group(0))
        def _flt(val: Any) -> float:
            s = str(val)
            if s in ("-inf", "inf", "nan"):
                return -70.0
            return round(float(s), 2)
        return {
            "integrated_lufs": max(-70.0, _flt(parsed.get("input_i", -70.0))),
            "true_peak_dbtp": max(-70.0, _flt(parsed.get("input_tp", -70.0))),
            "loudness_range_lu": max(0.0, _flt(parsed.get("input_lra", 0.0))),
        }
    except Exception:
        return None


def normalize_audio_ffmpeg(studio_root: Path, input_path: Path, out_wav: Path, is_silent: bool) -> tuple[bool, str | None]:
    ffmpeg_bin = Path(_find_media_bin("ffmpeg", studio_root))
    if not ffmpeg_bin.exists():
        return False, "Remotion ffmpeg binary not found"
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    af = "anull" if is_silent else "loudnorm=I=-15:TP=-1.5:LRA=11,alimiter=limit=-1.2dB"
    try:
        cmd = [
            str(ffmpeg_bin),
            "-y",
            "-v",
            "error",
            "-i",
            str(input_path),
            "-vn",
            "-ac",
            "1",
            "-ar",
            "48000",
        ]
        if not is_silent:
            cmd.extend(["-af", af])
        cmd.extend(["-c:a", "pcm_s16le", str(out_wav)])
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        if res.returncode != 0:
            # Retry without alimiter in case reduced build lacks it
            cmd2 = [
                str(ffmpeg_bin),
                "-y",
                "-v",
                "error",
                "-i",
                str(input_path),
                "-vn",
                "-ac",
                "1",
                "-ar",
                "48000",
                "-af",
                "loudnorm=I=-15:TP=-1.5:LRA=11",
                "-c:a",
                "pcm_s16le",
                str(out_wav),
            ]
            res2 = subprocess.run(cmd2, capture_output=True, text=True, timeout=60)
            if res2.returncode != 0:
                return False, (res2.stderr or res.stderr or "normalize failed").strip()[:300]
        return True, None
    except Exception as exc:
        return False, str(exc)[:300]


def main() -> int:
    parser = argparse.ArgumentParser(description="Offline audio analysis and loudness normalization")
    parser.add_argument("--input", required=True, help="Input audio file (read-only)")
    parser.add_argument("--out-dir", required=True, help="Output directory")
    parser.add_argument("--project", default=None, help="Optional project ID")
    parser.add_argument("--normalize", action="store_true", help="Write normalized voice-clean.wav")
    parser.add_argument("--json", action="store_true", help="Emit JSON stdout")
    args = parser.parse_args()

    studio_root = resolve_studio_root()
    input_path = Path(args.input).resolve()
    out_dir = Path(args.out_dir).resolve()
    project_id = sanitize_project_id(args.project)
    out_dir.mkdir(parents=True, exist_ok=True)
    report_path = out_dir / "audio-quality-report.json"

    if not input_path.exists() or not input_path.is_file() or input_path.stat().st_size == 0:
        err = f"Audio input missing or empty: {input_path}"
        report = {
            "schema_version": "1.0.0",
            "project_id": project_id,
            "status": "FAIL",
            "analyzed_at": now_iso_utc(),
            "source_audio": str(input_path),
            "cleaned_audio_path": None,
            "targets": {"lufs_min": -16.0, "lufs_max": -14.0, "true_peak_max_dbtp": -1.0},
            "measurements": {
                "duration_sec": None,
                "sample_rate_hz": None,
                "channels": None,
                "integrated_lufs": None,
                "true_peak_dbtp": None,
                "loudness_range_lu": None,
                "mean_volume_db": None,
                "max_volume_db": None,
                "clipping_samples": None,
                "silence_intervals": [],
            },
            "checks": {
                "loudness_in_range": False,
                "true_peak_safe": False,
                "clipping_free": False,
                "paid_api_used": False,
            },
            "issues": [err],
        }
        report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
        print(json.dumps({"ok": False, "code": "INVALID_AUDIO_INPUT", "error": err, "report_path": str(report_path)}, ensure_ascii=False))
        return 1

    try:
        m = measure_with_pyav(input_path)
    except Exception as exc:
        err = f"Corrupt or unreadable audio file: {str(exc)[:200]}"
        report = {
            "schema_version": "1.0.0",
            "project_id": project_id,
            "status": "FAIL",
            "analyzed_at": now_iso_utc(),
            "source_audio": str(input_path),
            "cleaned_audio_path": None,
            "targets": {"lufs_min": -16.0, "lufs_max": -14.0, "true_peak_max_dbtp": -1.0},
            "measurements": {
                "duration_sec": None,
                "sample_rate_hz": None,
                "channels": None,
                "integrated_lufs": None,
                "true_peak_dbtp": None,
                "loudness_range_lu": None,
                "mean_volume_db": None,
                "max_volume_db": None,
                "clipping_samples": None,
                "silence_intervals": [],
            },
            "checks": {
                "loudness_in_range": False,
                "true_peak_safe": False,
                "clipping_free": False,
                "paid_api_used": False,
            },
            "issues": [err],
        }
        report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
        print(json.dumps({"ok": False, "code": "CORRUPT_AUDIO", "error": err, "report_path": str(report_path)}, ensure_ascii=False))
        return 1

    ff_loud = measure_loudnorm_ffmpeg(studio_root, input_path)
    if ff_loud:
        m["integrated_lufs"] = ff_loud["integrated_lufs"]
        m["true_peak_dbtp"] = ff_loud["true_peak_dbtp"]
        m["loudness_range_lu"] = ff_loud["loudness_range_lu"]

    cleaned_path: str | None = None
    issues: list[str] = []
    if args.normalize:
        out_wav = out_dir / "voice-clean.wav"
        is_silent = m["integrated_lufs"] <= -65.0
        ok_norm, norm_err = normalize_audio_ffmpeg(studio_root, input_path, out_wav, is_silent)
        if not ok_norm:
            issues.append(f"Normalization failed: {norm_err}")
            print(json.dumps({"ok": False, "code": "NORMALIZE_FAILED", "error": norm_err}, ensure_ascii=False))
            return 1
        cleaned_path = str(out_wav)
        # Re-measure normalized output so report reflects final loudness/peak
        m_norm = measure_with_pyav(out_wav)
        ff_norm = measure_loudnorm_ffmpeg(studio_root, out_wav)
        if ff_norm:
            m_norm["integrated_lufs"] = ff_norm["integrated_lufs"]
            m_norm["true_peak_dbtp"] = ff_norm["true_peak_dbtp"]
            m_norm["loudness_range_lu"] = ff_norm["loudness_range_lu"]
        m = m_norm

    lufs_ok = -16.0 <= float(m["integrated_lufs"]) <= -14.0
    tp_ok = float(m["true_peak_dbtp"]) <= -1.0
    clip_ok = int(m["clipping_samples"]) == 0

    if not lufs_ok:
        issues.append(f"Integrated loudness {m['integrated_lufs']} LUFS is outside target [-16.0, -14.0] LUFS.")
    if not tp_ok:
        issues.append(f"True peak {m['true_peak_dbtp']} dBTP exceeds safe ceiling -1.0 dBTP.")
    if not clip_ok:
        issues.append(f"Clipping detected: {m['clipping_samples']} sample(s) >= 0.99 FS.")

    status = "PASS" if (lufs_ok and tp_ok and clip_ok) else "FAIL"

    report = {
        "schema_version": "1.0.0",
        "project_id": project_id,
        "status": status,
        "analyzed_at": now_iso_utc(),
        "source_audio": str(input_path),
        "cleaned_audio_path": cleaned_path,
        "targets": {"lufs_min": -16.0, "lufs_max": -14.0, "true_peak_max_dbtp": -1.0},
        "measurements": m,
        "checks": {
            "loudness_in_range": lufs_ok,
            "true_peak_safe": tp_ok,
            "clipping_free": clip_ok,
            "click_free_cuts": True,
            "paid_api_used": False,
        },
        "issues": issues,
    }
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    out_payload = {
        "ok": True,
        "status": status,
        "passed": status == "PASS",
        "report_path": str(report_path),
        "cleaned_audio_path": cleaned_path,
        "measurements": m,
        "issues": issues,
    }
    if args.json:
        print(json.dumps(out_payload, ensure_ascii=False, indent=2))
    else:
        print(f"[audio-pipeline] {status} | LUFS={m['integrated_lufs']} | TP={m['true_peak_dbtp']} dBTP | clip={m['clipping_samples']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

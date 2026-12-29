#!/usr/bin/env python3
"""
verify.py — Cross-platform environment verifier for Pixel Agent Studio.
Checks Python 3.9+, sqlite3, Node.js, npm, FFmpeg/FFprobe, port availability,
and workspace write permissions without installing anything or using sudo.
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def cmd_version(cmd: list[str]) -> str | None:
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=8)
        if res.returncode == 0:
            line = (res.stdout or res.stderr).strip().splitlines()
            return line[0][:120] if line else "ok"
    except Exception:
        return None
    return None


def find_media_tool(name: str) -> str | None:
    found = shutil.which(name)
    if found:
        return found
    rem_dir = ROOT / "node_modules" / "@remotion"
    if rem_dir.exists():
        exe = f"{name}.exe" if os.name == "nt" else name
        for p in sorted(rem_dir.glob(f"compositor-*/{exe}")):
            if p.is_file():
                return str(p)
    return None


def port_available(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        try:
            s.bind(("127.0.0.1", port))
            return True
        except OSError:
            return False


def dir_writable(path: Path) -> bool:
    try:
        path.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=str(path), prefix=".pas_chk_", delete=True):
            pass
        return True
    except Exception:
        return False


def check_py_pkg(name: str) -> bool:
    try:
        __import__(name)
        return True
    except ImportError:
        return False


def main() -> None:
    ap = argparse.ArgumentParser(description="Verify Pixel Agent Studio prerequisites")
    ap.add_argument("--mode", choices=["demo", "full"], default="demo")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    py_ok = sys.version_info >= (3, 9)
    sqlite_ok = check_py_pkg("sqlite3")
    node_ver = cmd_version(["node", "--version"])
    npm_ver = cmd_version(["npm", "--version"])
    ffmpeg_path = find_media_tool("ffmpeg")
    ffprobe_path = find_media_tool("ffprobe")
    port_ok = port_available(args.port)
    write_ok = dir_writable(ROOT / "pixel-office" / "backend")
    pil_ok = check_py_pkg("PIL")
    av_ok = check_py_pkg("av")

    node_major = 0
    if node_ver and node_ver.startswith("v"):
        try:
            node_major = int(node_ver[1:].split(".")[0])
        except ValueError:
            node_major = 0

    checks = [
        {"name": "python>=3.9", "ok": py_ok, "required": True, "detail": sys.version.split()[0], "hint": "Install Python 3.9+"},
        {"name": "sqlite3", "ok": sqlite_ok, "required": True, "detail": "stdlib", "hint": "Reinstall Python with sqlite3 support"},
        {"name": "workspace_writable", "ok": write_ok, "required": True, "detail": str(ROOT / "pixel-office" / "backend"), "hint": "Ensure current user owns the repository folder"},
        {"name": f"port_{args.port}_free", "ok": port_ok, "required": False, "detail": "free" if port_ok else "in use", "hint": f"Use --port {args.port + 1} when starting Pixel Office"},
        {"name": "node>=20", "ok": node_major >= 20, "required": args.mode == "full", "detail": node_ver or "missing", "hint": "Install Node.js 20+ (LTS) for Full Installation"},
        {"name": "npm", "ok": bool(npm_ver), "required": args.mode == "full", "detail": npm_ver or "missing", "hint": "Install npm (bundled with Node.js)"},
        {"name": "ffmpeg", "ok": bool(ffmpeg_path), "required": False, "detail": ffmpeg_path or "missing (bundled with Remotion after npm install)", "hint": "Run Full Installation or install FFmpeg"},
        {"name": "ffprobe", "ok": bool(ffprobe_path), "required": False, "detail": ffprobe_path or "missing (bundled with Remotion after npm install)", "hint": "Run Full Installation or install FFmpeg"},
        {"name": "python_pillow_optional", "ok": pil_ok, "required": False, "detail": "installed" if pil_ok else "not installed", "hint": "Optional: pip install Pillow for reference-style & QA contact sheets"},
        {"name": "python_pyav_optional", "ok": av_ok, "required": False, "detail": "installed" if av_ok else "not installed", "hint": "Optional: pip install av for native black/freeze/LUFS video QA"},
    ]

    ok = all(c["ok"] for c in checks if c["required"])
    report = {"ok": ok, "mode": args.mode, "root": str(ROOT), "checks": checks}

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(f"Pixel Agent Studio Environment Check (mode={args.mode})")
        print("-" * 60)
        for c in checks:
            tag = "PASS" if c["ok"] else ("FAIL" if c["required"] else "WARN")
            print(f"[{tag}] {c['name']:24s} {c['detail']}")
            if not c["ok"]:
                print(f"       -> {c['hint']}")
        print("-" * 60)
        print("Result:", "READY" if ok else "MISSING REQUIRED PREREQUISITES")

    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()

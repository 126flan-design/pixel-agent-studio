#!/usr/bin/env python3
"""Test helper that emits labeled test events into Pixel Office SQLite."""
import argparse
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
OFFICE_PY = ROOT / "pixel-office/backend/office.py"

EVENTS = [
    ("executive-producer", "start", "TEST Intake brief", None),
    ("executive-producer", "sent", "TEST brief.md", "creative-writer"),
    ("creative-writer", "received", "TEST brief.md", None),
    ("creative-writer", "update", "TEST Drafted opening hook", None),
    ("creative-writer", "sent", "TEST script.md", "film-director"),
    ("film-director", "received", "TEST script.md", None),
    ("film-director", "done", "TEST Approved shot plan", None),
    ("executive-producer", "done", "TEST Pipeline test done", None),
]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", default="simulated-test-01")
    ap.add_argument("--delay", type=float, default=1.2)
    ap.add_argument("--db", default=None)
    args = ap.parse_args()

    for actor, kind, task, target in EVENTS:
        cmd = [sys.executable, str(OFFICE_PY), "emit", args.project, actor, kind, task]
        if target:
            cmd += ["--to", target]
        if args.db:
            cmd += ["--db", args.db]
        subprocess.run(cmd, check=True)
        print(f"emitted: {actor} {kind} {task}")
        time.sleep(max(0.0, args.delay))

if __name__ == "__main__":
    main()

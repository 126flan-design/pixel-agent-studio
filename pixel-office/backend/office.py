#!/usr/bin/env python3
"""
Pixel Agent Studio — Pixel Office Backend (Python 3.9+ standard library only).

Explicit event tracking via local SQLite (WAL mode). No transcripts, secrets,
API keys, or fabricated Live Mode events. Binds strictly to 127.0.0.1.

Subcommands:
  serve [--port 8765] [--mode demo|live] [--db <path>]
  emit <project> <actor> <kind> <task> [--to <target>] [--model <model>] [--db <path>]
  projects [--db <path>]
  status [--project <id>] [--db <path>]
  reset --yes [--db <path>]
"""
from __future__ import annotations

import argparse
import json
import os
import sqlite3
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Optional
from urllib.parse import parse_qs, urlparse

BACKEND_DIR = Path(__file__).resolve().parent
OFFICE_ROOT = BACKEND_DIR.parent
FRONTEND_DIR = OFFICE_ROOT / "frontend"
DEMO_FILE = OFFICE_ROOT / "demo" / "demo-scenario.json"
DEFAULT_DB = BACKEND_DIR / "events.sqlite"

ACTORS = [
    "executive-producer",
    "viral-strategist",
    "creative-writer",
    "film-director",
    "visual-director",
    "sound-designer",
    "video-editor",
    "quality-controller",
]

KINDS = ["start", "update", "sent", "received", "blocked", "done", "error"]

STATIC_FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/styles.css": ("styles.css", "text/css; charset=utf-8"),
    "/app.js": ("app.js", "application/javascript; charset=utf-8"),
}

# Runtime state configured in main() or tests
DB_PATH: Path = DEFAULT_DB
DEFAULT_MODE: str = "demo"


def connect_db(db_path: Optional[Path] = None) -> sqlite3.Connection:
    target = Path(db_path or DB_PATH)
    target.parent.mkdir(parents=True, exist_ok=True)
    cx = sqlite3.connect(str(target), timeout=10)
    cx.execute("PRAGMA journal_mode=WAL")
    cx.execute("PRAGMA busy_timeout=8000")
    cx.execute(
        """
        CREATE TABLE IF NOT EXISTS events(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ts INTEGER NOT NULL,
            project TEXT NOT NULL,
            actor INTEGER NOT NULL,
            kind TEXT NOT NULL,
            task TEXT NOT NULL,
            target INTEGER,
            model TEXT NOT NULL DEFAULT ''
        )
        """
    )
    cx.execute("CREATE INDEX IF NOT EXISTS idx_events_project ON events(project, id)")
    return cx


def validate_emit(
    project: str,
    actor: str,
    kind: str,
    task: str,
    target: Optional[str] = None,
    model: str = "",
) -> None:
    if actor not in ACTORS:
        raise ValueError(f"Unknown actor '{actor}'. Expected one of: {', '.join(ACTORS)}")
    if kind not in KINDS:
        raise ValueError(f"Unknown kind '{kind}'. Expected one of: {', '.join(KINDS)}")
    if (kind == "sent") != bool(target):
        raise ValueError("Only 'sent' requires --to with a target agent.")
    if target is not None:
        if target not in ACTORS:
            raise ValueError(f"Unknown target '{target}'.")
        if target == actor:
            raise ValueError("Target agent must differ from actor.")
    if not project or not project.strip() or len(project) > 80:
        raise ValueError("Project label must be 1..80 non-empty characters.")
    if not task or not task.strip() or len(task) > 180:
        raise ValueError("Task label must be 1..180 non-empty characters.")
    if len(model or "") > 60:
        raise ValueError("Model label must be <= 60 characters.")


def record_event(
    project: str,
    actor: str,
    kind: str,
    task: str,
    target: Optional[str] = None,
    model: str = "",
    db_path: Optional[Path] = None,
    ts: Optional[int] = None,
) -> int:
    validate_emit(project, actor, kind, task, target=target, model=model)
    with connect_db(db_path) as cx:
        cur = cx.execute(
            "INSERT INTO events(ts, project, actor, kind, task, target, model) VALUES(?,?,?,?,?,?,?)",
            (
                int(ts if ts is not None else time.time()),
                project.strip(),
                ACTORS.index(actor),
                kind,
                task.strip(),
                ACTORS.index(target) if target else None,
                (model or "").strip(),
            ),
        )
        cx.commit()
        return int(cur.lastrowid)


def fetch_events(
    project: Optional[str] = None,
    limit: int = 1500,
    db_path: Optional[Path] = None,
) -> list[dict]:
    cap = max(1, min(int(limit), 1500))
    with connect_db(db_path) as cx:
        cx.row_factory = sqlite3.Row
        if project:
            rows = cx.execute(
                "SELECT * FROM events WHERE project = ? ORDER BY id DESC LIMIT ?",
                (project, cap),
            ).fetchall()
        else:
            rows = cx.execute(
                "SELECT * FROM events ORDER BY id DESC LIMIT ?",
                (cap,),
            ).fetchall()
    return [dict(r) for r in reversed(rows)]


def fetch_projects(db_path: Optional[Path] = None) -> list[dict]:
    with connect_db(db_path) as cx:
        cx.row_factory = sqlite3.Row
        rows = cx.execute(
            """
            SELECT project, COUNT(*) AS event_count, MAX(ts) AS last_ts, MAX(id) AS last_id
            FROM events
            GROUP BY project
            ORDER BY last_id DESC
            """
        ).fetchall()
    return [dict(r) for r in rows]


class OfficeHandler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:  # noqa: A002
        return

    def _send(self, code: int, body: bytes, content_type: str) -> None:
        self.send_response(code)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.end_headers()
        self.wfile.write(body)

    def _send_json(self, code: int, payload) -> None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self._send(code, data, "application/json; charset=utf-8")

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        route = parsed.path
        qs = parse_qs(parsed.query)

        if route in STATIC_FILES:
            fname, mime = STATIC_FILES[route]
            fp = FRONTEND_DIR / fname
            if not fp.is_file():
                self._send_json(404, {"error": f"Missing frontend file: {fname}"})
                return
            self._send(200, fp.read_bytes(), mime)
            return

        if route == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return

        if route == "/events":
            proj = (qs.get("project") or [None])[0]
            self._send_json(200, fetch_events(project=proj))
            return

        if route == "/api/events":
            proj = (qs.get("project") or [None])[0]
            raw_limit = (qs.get("limit") or ["1500"])[0]
            try:
                lim = int(raw_limit)
            except ValueError:
                self._send_json(400, {"error": "Invalid limit parameter"})
                return
            self._send_json(200, {"ok": True, "events": fetch_events(project=proj, limit=lim)})
            return

        if route == "/api/projects":
            self._send_json(200, {"ok": True, "projects": fetch_projects()})
            return

        if route == "/api/health":
            self._send_json(
                200,
                {
                    "ok": True,
                    "default_mode": DEFAULT_MODE,
                    "server_ts": int(time.time()),
                    "actors": ACTORS,
                },
            )
            return

        if route == "/api/demo":
            if not DEMO_FILE.is_file():
                self._send_json(404, {"error": "Demo scenario missing"})
                return
            self._send(200, DEMO_FILE.read_bytes(), "application/json; charset=utf-8")
            return

        self._send_json(404, {"error": "Not found"})


def create_server(port: int = 8765, db_path: Optional[Path] = None, mode: str = "demo") -> ThreadingHTTPServer:
    global DB_PATH, DEFAULT_MODE
    if db_path is not None:
        DB_PATH = Path(db_path)
    DEFAULT_MODE = "live" if mode == "live" else "demo"
    connect_db(DB_PATH).close()
    return ThreadingHTTPServer(("127.0.0.1", port), OfficeHandler)


def main() -> None:
    global DB_PATH, DEFAULT_MODE
    os.umask(0o077)
    parser = argparse.ArgumentParser(description="Pixel Agent Studio — Pixel Office Server & Event CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_serve = sub.add_parser("serve", help="Start local Pixel Office HTTP server (127.0.0.1 only)")
    p_serve.add_argument("--port", type=int, default=8765)
    p_serve.add_argument("--mode", choices=["demo", "live"], default="demo")
    p_serve.add_argument("--db", default=str(DEFAULT_DB))

    p_emit = sub.add_parser("emit", help="Append an explicit real agent event to SQLite")
    p_emit.add_argument("project")
    p_emit.add_argument("actor", choices=ACTORS)
    p_emit.add_argument("kind", choices=KINDS)
    p_emit.add_argument("task")
    p_emit.add_argument("--to", choices=ACTORS)
    p_emit.add_argument("--model", default="")
    p_emit.add_argument("--db", default=str(DEFAULT_DB))

    p_proj = sub.add_parser("projects", help="List projects tracked in SQLite")
    p_proj.add_argument("--db", default=str(DEFAULT_DB))

    p_stat = sub.add_parser("status", help="Show latest reported status per agent")
    p_stat.add_argument("--project", default=None)
    p_stat.add_argument("--db", default=str(DEFAULT_DB))

    p_reset = sub.add_parser("reset", help="Clear all SQLite events (requires --yes)")
    p_reset.add_argument("--yes", action="store_true", required=True)
    p_reset.add_argument("--db", default=str(DEFAULT_DB))

    args = parser.parse_args()
    DB_PATH = Path(args.db).resolve()

    if args.cmd == "serve":
        DEFAULT_MODE = args.mode
        srv = create_server(port=args.port, db_path=DB_PATH, mode=args.mode)
        print(f"Pixel Agent Studio Office (mode={args.mode}) http://localhost:{srv.server_port}", flush=True)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down Pixel Office.", flush=True)
        finally:
            srv.server_close()
        return

    if args.cmd == "emit":
        try:
            row_id = record_event(
                project=args.project,
                actor=args.actor,
                kind=args.kind,
                task=args.task,
                target=args.to,
                model=args.model,
                db_path=DB_PATH,
            )
            print(f"OK (id={row_id})")
        except ValueError as exc:
            parser.error(str(exc))
        return

    if args.cmd == "projects":
        print(json.dumps(fetch_projects(db_path=DB_PATH), ensure_ascii=False, indent=2))
        return

    if args.cmd == "status":
        rows = fetch_events(project=args.project, limit=1500, db_path=DB_PATH)
        latest = {}
        for r in rows:
            latest[ACTORS[r["actor"]]] = {
                "project": r["project"],
                "kind": r["kind"],
                "task": r["task"],
                "target": ACTORS[r["target"]] if r["target"] is not None else None,
                "model": r["model"] or "unknown",
                "ts": r["ts"],
            }
        print(json.dumps(latest, ensure_ascii=False, indent=2))
        return

    if args.cmd == "reset":
        with connect_db(DB_PATH) as cx:
            cx.execute("DELETE FROM events")
            cx.commit()
        print("OK (events cleared)")


if __name__ == "__main__":
    main()

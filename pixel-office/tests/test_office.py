#!/usr/bin/env python3
"""Unit and integration tests for Pixel Office backend (stdlib only)."""
from __future__ import annotations

import concurrent.futures
import json
import subprocess
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from pathlib import Path

OFFICE_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = OFFICE_DIR / "backend"
sys.path.insert(0, str(BACKEND_DIR))

import office  # noqa: E402


class TestPixelOffice(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.db_path = Path(self.tmp.name) / "events.sqlite"
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_01_concurrent_8_and_16_events(self) -> None:
        script = str(BACKEND_DIR / "office.py")

        def emit_one(args):
            subprocess.run(
                [sys.executable, script, "emit", *args, "--db", str(self.db_path)],
                check=True,
                stdout=subprocess.DEVNULL,
            )

        with concurrent.futures.ThreadPoolExecutor(8) as pool:
            list(pool.map(emit_one, [("p-conc", a, "start", "T01 concurrent check") for a in office.ACTORS]))

        # Extra 16 concurrent updates
        tasks = [("p-conc", office.ACTORS[i % 8], "update", f"U{i}") for i in range(16)]
        with concurrent.futures.ThreadPoolExecutor(8) as pool:
            list(pool.map(emit_one, tasks))

        rows = office.fetch_events(project="p-conc", db_path=self.db_path)
        self.assertEqual(len(rows), 24)

    def test_02_sent_vs_received_and_multi_project_isolation(self) -> None:
        office.record_event("proj-a", "creative-writer", "start", "T01 script", db_path=self.db_path)
        office.record_event("proj-a", "creative-writer", "sent", "T01 script.md", target="film-director", db_path=self.db_path)
        office.record_event("proj-a", "film-director", "received", "T01 script.md", db_path=self.db_path)
        office.record_event("proj-b", "video-editor", "blocked", "T02 missing footage", db_path=self.db_path)

        a_rows = office.fetch_events(project="proj-a", db_path=self.db_path)
        b_rows = office.fetch_events(project="proj-b", db_path=self.db_path)
        self.assertEqual(len(a_rows), 3)
        self.assertEqual(len(b_rows), 1)
        self.assertEqual(a_rows[1]["kind"], "sent")
        self.assertEqual(a_rows[1]["target"], office.ACTORS.index("film-director"))
        self.assertEqual(a_rows[2]["kind"], "received")
        self.assertEqual(a_rows[2]["actor"], office.ACTORS.index("film-director"))

        projs = office.fetch_projects(db_path=self.db_path)
        self.assertEqual({p["project"] for p in projs}, {"proj-a", "proj-b"})

    def test_03_invalid_input_rejection(self) -> None:
        with self.assertRaises(ValueError):
            office.record_event("p1", "creative-writer", "sent", "missing target", db_path=self.db_path)
        with self.assertRaises(ValueError):
            office.record_event("p1", "creative-writer", "sent", "self target", target="creative-writer", db_path=self.db_path)
        with self.assertRaises(ValueError):
            office.record_event("p1", "creative-writer", "update", "unexpected target", target="film-director", db_path=self.db_path)
        with self.assertRaises(ValueError):
            office.record_event(" ", "creative-writer", "start", "empty project", db_path=self.db_path)
        with self.assertRaises(ValueError):
            office.record_event("p1", "creative-writer", "start", "x" * 181, db_path=self.db_path)
        with self.assertRaises(ValueError):
            office.record_event("p1", "creative-writer", "start", "ok", model="m" * 61, db_path=self.db_path)

    def test_04_http_server_live_empty_and_demo_routes(self) -> None:
        srv = office.create_server(port=0, db_path=self.db_path, mode="live")
        thread = threading.Thread(target=srv.serve_forever, daemon=True)
        thread.start()
        base = f"http://127.0.0.1:{srv.server_port}"
        try:
            html = self.opener.open(base + "/").read().decode("utf-8")
            self.assertIn("canvas", html)
            self.assertIn("Pixel", html)
            self.assertEqual(self.opener.open(base + "/styles.css").status, 200)
            self.assertEqual(self.opener.open(base + "/app.js").status, 200)

            health = json.loads(self.opener.open(base + "/api/health").read())
            self.assertTrue(health["ok"])
            self.assertEqual(health["default_mode"], "live")

            # Live Mode MUST return empty array when DB has zero real events
            events = json.loads(self.opener.open(base + "/events").read())
            self.assertEqual(events, [])

            demo = json.loads(self.opener.open(base + "/api/demo").read())
            self.assertTrue(demo["simulated"])
            self.assertGreaterEqual(len(demo["steps"]), 20)
            self.assertTrue(any(s["actor"] == 7 and s["kind"] == "blocked" for s in demo["steps"]))
            self.assertTrue(any(s["actor"] == 7 and s["kind"] == "sent" and s.get("target") == 6 for s in demo["steps"]))

            with self.assertRaises(urllib.error.HTTPError) as ctx:
                self.opener.open(base + "/does-not-exist")
            self.assertEqual(ctx.exception.code, 404)
        finally:
            srv.shutdown()
            srv.server_close()

    def test_05_demo_scenario_bilingual_integrity(self) -> None:
        demo_path = OFFICE_DIR / "demo" / "demo-scenario.json"
        data = json.loads(demo_path.read_text(encoding="utf-8"))
        self.assertTrue(data["simulated"])
        for step in data["steps"]:
            self.assertIn(step["actor"], range(8))
            self.assertIn(step["kind"], office.KINDS)
            self.assertIn("en", step["task"])
            self.assertIn("vi", step["task"])
            if step["kind"] == "sent":
                self.assertIn("target", step)
                self.assertNotEqual(step["target"], step["actor"])


if __name__ == "__main__":
    unittest.main()

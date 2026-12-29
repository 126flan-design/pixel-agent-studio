# Live Mode Integration Guide

Connect any real AI agent or script to Pixel Office using the shared SQLite event store (`pixel-office/backend/events.sqlite`).

## CLI Contract
```bash
python3 pixel-office/backend/office.py emit <project-id> <actor> <kind> "<task>" [--to <target>] [--model "<verified-model>"]
```

- Valid `actor` / `target`: `executive-producer`, `viral-strategist`, `creative-writer`, `film-director`, `visual-director`, `sound-designer`, `video-editor`, `quality-controller`.
- Valid `kind`: `start`, `update`, `sent`, `received`, `blocked`, `done`, `error`.
- `--to <target>` is **required** when `kind == "sent"` and forbidden for other kinds; `target != actor`.
- Length limits: `project <= 80`, `task <= 180`, `model <= 60`.
- **Single database rule:** Always point all agents/worktrees to the same `pixel-office/backend/office.py` (or pass `--db <shared-path>`).

## Antigravity Lifecycle Hooks Note
Antigravity `.agents/hooks.json` payloads only provide common metadata (`conversationId`, `workspacePaths`, `transcriptPath`, `artifactDirectoryPath`, `modelName`, `lastUserInput`, `hookEventName`, `cwd`) — they do **not** expose which Custom Subagent role, `project_id`, or handoff target (`--to`) is active. Therefore Pixel Agent Studio uses explicit reporting commands inside each `.agents/agents/*.md` instead of speculative hooks.

## Utility Commands
```bash
python3 pixel-office/backend/office.py projects
python3 pixel-office/backend/office.py status --project my-proj
python3 pixel-office/backend/office.py reset --yes
```

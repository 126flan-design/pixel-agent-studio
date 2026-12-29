# Meet the 8 AI Agents

Every agent under `.agents/agents/<id>.md` contains valid Antigravity YAML frontmatter (`inherit | pro | flash`, no unmapped `tools:` field), exclusive output ownership, coordination rules, error handling, and Pixel Office Live Mode reporting (`pixel-office/backend/office.py emit`).

| # | Agent ID | Default Tier | Primary Role | Core Outputs |
|---:|---|---|---|---|
| 01 | `executive-producer` | `inherit` | Sole coordinator, brief, planning, conflict resolution, delivery | `production-brief.md`, `production-plan.json`, `task-board.json`, `final-delivery-report.md` |
| 02 | `film-director` | `pro` | Reference analysis (14 traits), storytelling, storyboard, shot list | `director-treatment.md`, `storyboard.json`, `shot-list.csv`, `filming-guide.md`, `style.json` |
| 03 | `viral-strategist` | `pro` | Audience insight, 10 hooks, retention risk map, A/B tests, SEO | `audience-insight.md`, `hook-candidates.json`, `retention-plan.json`, `viral-strategy.md` |
| 04 | `creative-writer` | `pro` | Concepts, 7 story structures, 9-column script, VO text | `creative-concepts.md`, `script-v1.md`, `script-final.md`, `voiceover-script.txt` |
| 05 | `visual-director` | `flash` | Footage ingestion, quality checks, A/B-roll, palette, typography | `asset-manifest.json`, `footage-analysis.json`, `selected-clips.json`, `missing-shots.md` |
| 06 | `sound-designer` | `flash` | Local Whisper transcription, loudness (`-14..-16 LUFS`), ducking, SFX | `transcript.json`, `captions.srt`, `captions.json`, `audio-timeline.json` |
| 07 | `video-editor` | `pro` | Remotion React/TS compositions, transitions, captions, render | `edit-decision-list.json`, `timeline.json`, `preview-v1.mp4`, `final.mp4` |
| 08 | `quality-controller` | `pro` | Independent 100-point rubric review, 9 blocking veto defects | `qa-report.md`, `quality-score.json`, `revision-requests.json`, `final-approval.json` |

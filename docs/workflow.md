# 10-Phase Production Workflow

Reference machine-readable pipeline: `studio/workflows/production-pipeline.json`.

| Phase | Name | Lead | Key Gate |
|---|---|---|---|
| `PHASE 0` | INTAKE | `executive-producer` | Valid slug ID, load brand & memory |
| `PHASE 1` | RESEARCH & IDEATION | `executive-producer` | No fabricated stats or footage |
| `PHASE 2` | CREATIVE DEVELOPMENT | `creative-writer` | Brand compliance check |
| `PHASE 3` | PRE-PRODUCTION | `film-director` | **Branch A** (filming guide) or **Branch B** (footage curation) |
| `PHASE 4` | PRODUCTION | `video-editor` | Atomic `claim-lock` / `release-lock` |
| `PHASE 5` | ROUGH CUT | `video-editor` | Low-res preview (`scale=0.5`) |
| `PHASE 6` | POST-PRODUCTION | `video-editor` | Safe zones, diacritics, `-14..-16 LUFS` |
| `PHASE 7` | INDEPENDENT REVIEW | `quality-controller` | 100-pt rubric, 9 veto defects, max **3 loops** |
| `PHASE 8` | FINAL DELIVERY | `executive-producer` | Never auto-posts to TikTok |
| `PHASE 9` | CONTINUOUS IMPROVEMENT | `executive-producer` | Confirmed lessons only (`--confirmed`) |

## Quota Recovery (HTTP 429)
1. Stop retrying immediately (`retryOn429: false`).
2. Save checkpoint: `node studio/tools/task-board.mjs quota-pause --project <id> --reason "HTTP 429" --json`.
3. Resume later: `node studio/tools/studio-cli.mjs studio-resume --project <id> --clear-quota --json`.

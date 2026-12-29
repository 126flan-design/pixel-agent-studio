# Reusable Skills Inventory

Pixel Agent Studio ships **27 real skill packages** registered via `.agents/skills.json`:

- **8 Core Domain Suites (82 sub-skills total)** under `.agents/skills/`:
  - `production-management` (8 sub-skills)
  - `film-direction` (10 sub-skills)
  - `viral-strategy` (10 sub-skills)
  - `creative-writing` (10 sub-skills)
  - `visual-production` (11 sub-skills)
  - `sound-production` (11 sub-skills)
  - `video-editing` (12 sub-skills)
  - `quality-control` (10 sub-skills)
- **16 Command Skills** under `.agents/skills/studio-*/`:
  `studio-start`, `studio-idea`, `studio-viral`, `studio-script`, `studio-director`, `studio-analyze`, `studio-footage`, `studio-audio`, `studio-edit`, `studio-review`, `studio-revise`, `studio-render`, `studio-learn`, `studio-status`, `studio-resume`, `studio-auto`.
- **3 Legacy Media Skills** under `skills/`:
  `transcribe-vietnamese`, `reverse-engineer-style`, `style-driven-production`.

Run `node studio/tools/validate-studio.mjs --json` to verify all frontmatter fields, repo-root `//` links, and metadata token budgets.

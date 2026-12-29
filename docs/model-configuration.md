# Flexible Model Configuration

Antigravity Custom Subagents accept generic model tier enums in YAML frontmatter (`inherit`, `pro`, `flash`, `flash_lite`) — **not** hard-coded vendor model names. Pixel Agent Studio lets you switch all 8 roles with one command:

```bash
node studio/tools/model-config.mjs list
node studio/tools/model-config.mjs show
node studio/tools/model-config.mjs apply --preset gemini-only
node studio/tools/model-config.mjs apply --preset low-quota
node studio/tools/model-config.mjs apply --preset high-quality
node studio/tools/model-config.mjs apply --preset custom --set creative-writer=pro --set visual-director=flash
```

| Preset | Purpose | Max Parallel | Specialist Tiers |
|---|---|---:|---|
| `default` | Balanced quality & quota | 2 | FD/VS/CW/VE/QC: `pro`; VD/SD: `flash` |
| `gemini-only` | Stay aligned with Gemini-only main session | 2 | FD/VS/CW/VE/QC: `pro`; VD/SD: `flash` |
| `low-quota` | Lowest consumption, sequential | 1 | All 7 specialists: `flash` |
| `high-quality` | Maximum creative & QA reasoning | 2 | All 7 specialists: `pro` |
| `custom` | User overrides via `--set` | 2 | Customizable per agent |

> **Transparency:** Because platform APIs may not expose exact hardware model IDs inside shell subagents, Pixel Office displays `Unknown` / `Chưa rõ model` unless `--model` is explicitly verified from runtime.

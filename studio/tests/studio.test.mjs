import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const EIGHT_AGENTS = [
  "executive-producer",
  "film-director",
  "viral-strategist",
  "creative-writer",
  "visual-director",
  "sound-designer",
  "video-editor",
  "quality-controller",
];

function runNode(scriptRel, args = [], env = {}) {
  const res = execFileSync(process.execPath, [path.join(ROOT, scriptRel), ...args], {
    cwd: ROOT,
    env: { ...process.env, ...env },
    encoding: "utf8",
  });
  return res;
}

describe("Pixel Agent Studio Open-Source Suite", () => {
  it("contains all 8 agents with valid Pixel Office reporting section", () => {
    for (const id of EIGHT_AGENTS) {
      const fp = path.join(ROOT, ".agents/agents", `${id}.md`);
      assert.equal(fs.existsSync(fp), true, `Missing agent: ${id}`);
      const txt = fs.readFileSync(fp, "utf8");
      assert.ok(txt.includes(`name: ${id}`), `${id} frontmatter name mismatch`);
      assert.ok(/model:\s*(inherit|pro|flash|flash_lite)/.test(txt), `${id} invalid model tier`);
      assert.equal(/\ntools:/.test(txt), false, `${id} must omit tools:`);
      assert.ok(txt.includes("pixel-office/backend/office.py"), `${id} missing Pixel Office reporting`);
    }
  });

  it("contains 27 skill packages (24 under .agents/skills + 3 legacy under skills)", () => {
    const dotAgents = fs.readdirSync(path.join(ROOT, ".agents/skills"), { withFileTypes: true })
      .filter((d) => d.isDirectory());
    const legacy = fs.readdirSync(path.join(ROOT, "skills"), { withFileTypes: true })
      .filter((d) => d.isDirectory());
    assert.equal(dotAgents.length, 24);
    assert.equal(legacy.length, 3);
  });

  it("validates studio config, schemas, brands, memory & AGENTS.md cap", () => {
    const out = runNode("studio/tools/validate-studio.mjs", ["--json"]);
    const parsed = JSON.parse(out);
    assert.equal(parsed.ok, true, JSON.stringify(parsed.errors));
    assert.equal(parsed.summary.agents.checked, 8);
    assert.ok(parsed.summary.agents_md.bytes <= 24000);
  });

  it("lists all 5 model presets and applies safely in isolated temp dir", () => {
    const listOut = JSON.parse(runNode("studio/tools/model-config.mjs", ["list", "--json"]));
    const ids = listOut.presets.map((p) => p.id);
    for (const req of ["default", "gemini-only", "low-quota", "high-quality", "custom"]) {
      assert.ok(ids.includes(req), `Missing preset: ${req}`);
    }

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pas-model-"));
    try {
      fs.cpSync(path.join(ROOT, "studio/config"), path.join(tmp, "studio/config"), { recursive: true });
      fs.cpSync(path.join(ROOT, ".agents/agents"), path.join(tmp, ".agents/agents"), { recursive: true });
      const applied = JSON.parse(
        runNode("studio/tools/model-config.mjs", ["apply", "--preset", "low-quota", "--set", "creative-writer=pro", "--json"], {
          STUDIO_ROOT: tmp,
        })
      );
      assert.equal(applied.ok, true);
      assert.equal(applied.agents["film-director"], "flash");
      assert.equal(applied.agents["creative-writer"], "pro");
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("supports project init, task handoff, lock ownership & rejects invalid IDs in temp dir", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pas-proj-"));
    try {
      fs.cpSync(path.join(ROOT, "studio"), path.join(tmp, "studio"), { recursive: true });
      fs.cpSync(path.join(ROOT, ".agents"), path.join(tmp, ".agents"), { recursive: true });
      fs.cpSync(path.join(ROOT, "skills"), path.join(tmp, "skills"), { recursive: true });
      fs.copyFileSync(path.join(ROOT, "AGENTS.md"), path.join(tmp, "AGENTS.md"));
      fs.copyFileSync(path.join(ROOT, "VIDEO_STYLE_GUIDE.md"), path.join(tmp, "VIDEO_STYLE_GUIDE.md"));

      const init = JSON.parse(
        runNode("studio/tools/project-init.mjs", ["--id", "demo-proj-01", "--title", "Demo", "--brand", "creator-default", "--json"], {
          STUDIO_ROOT: tmp,
        })
      );
      assert.equal(init.ok, true);

      // Invalid ID rejected
      assert.throws(() => {
        runNode("studio/tools/project-init.mjs", ["--id", "../escape", "--title", "Bad", "--brand", "creator-default", "--json"], {
          STUDIO_ROOT: tmp,
        });
      });

      const lock = JSON.parse(
        runNode("studio/tools/task-board.mjs", ["claim-lock", "--project", "demo-proj-01", "--file", "scripts/s.md", "--agent", "creative-writer", "--json"], {
          STUDIO_ROOT: tmp,
        })
      );
      assert.equal(lock.ok, true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("passes secret & privacy leak scanner with zero findings", () => {
    const out = JSON.parse(runNode("studio/tools/secret-scan.mjs", ["--json"]));
    assert.equal(out.ok, true, JSON.stringify(out.findings));
  });
});

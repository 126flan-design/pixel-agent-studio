#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import {
  EIGHT_AGENT_IDS,
  MEMORY_JSON_FILES,
  REQUIRED_MEMORY_FILES,
  VALID_MODEL_TIERS,
  checkTaskGraphAcyclic,
  createStudioAjv,
  emitResult,
  parseCliArgs,
  readJsonFile,
  resolveStudioRoot,
  scanTextForSecrets,
  sha256File,
  validateSlugId,
  validateWithSchema,
  walkFiles,
} from "./lib/studio-common.mjs";

const STUDIO_ROOT = resolveStudioRoot(import.meta.url, "../..");
const BOOLEAN_FLAGS = new Set(["check-baselines", "skip-agents", "json", "help"]);

const KEBAB_CASE_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REQUIRED_BRAND_JSON_FILES = [
  "creator-default.json",
  "sample-brand.json",
  "brand-template.json",
];

const PROJECT_ARTIFACT_SCHEMA_MAP = [
  ["timeline/task-board.json", "task-board.schema.json"],
  ["timeline/production-plan.json", "production-plan.schema.json"],
  ["timeline/checkpoint.json", "checkpoint.schema.json"],
  ["timeline/timeline.json", "timeline.schema.json"],
  ["timeline/edit-decision-list.json", "edit-decision-list.schema.json"],
  ["timeline/timeline-plan.json", "timeline-plan.schema.json"],
  ["timeline/audio-timeline.json", "audio-timeline.schema.json"],
  ["reviews/quality-score.json", "quality-score.schema.json"],
  ["reviews/revision-requests.json", "revision-requests.schema.json"],
  ["reviews/technical-verification.json", "technical-verification.schema.json"],
  ["reviews/final-approval.json", "final-approval.schema.json"],
  ["analysis/asset-manifest.json", "asset-manifest.schema.json"],
  ["analysis/footage-analysis.json", "footage-analysis.schema.json"],
  ["analysis/selected-clips.json", "selected-clips.schema.json"],
  ["analysis/reference-analysis.json", "reference-analysis.schema.json"],
  ["analysis/style.json", "style.schema.json"],
  ["analysis/hook-candidates.json", "hook-candidates.schema.json"],
  ["analysis/retention-plan.json", "retention-plan.schema.json"],
  ["analysis/color-palette.json", "color-palette.schema.json"],
  ["analysis/typography.json", "typography.schema.json"],
  ["analysis/transcript.json", "transcript.schema.json"],
  ["analysis/word-timestamps.json", "word-timestamps.schema.json"],
  ["analysis/captions.json", "captions.schema.json"],
  ["analysis/audio-quality-report.json", "audio-quality-report.schema.json"],
  ["scripts/script-timeline.json", "script-timeline.schema.json"],
  ["scripts/on-screen-text.json", "on-screen-text.schema.json"],
  ["storyboard/storyboard.json", "storyboard.schema.json"],
  ["previews/render-report.json", "render-report.schema.json"],
  ["final/render-report.json", "render-report.schema.json"],
];

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { ok: false, error: "Missing or malformed YAML frontmatter delimiters (---)" };
  }
  const rawYaml = match[1];
  const body = match[2];
  try {
    const data = yaml.load(rawYaml);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { ok: false, error: "YAML frontmatter must parse to an object" };
    }
    return {
      ok: true,
      rawYaml,
      frontmatter: data,
      body,
      bodyBytes: Buffer.byteLength(body, "utf8"),
    };
  } catch (err) {
    return { ok: false, error: `Invalid YAML frontmatter: ${err.message}` };
  }
}

function validateRepoRootLink(rawLink, kind) {
  if (typeof rawLink !== "string" || !rawLink.startsWith("//")) {
    return { ok: false, error: `${kind} link must be repo-root anchored starting with '//': ${JSON.stringify(rawLink)}` };
  }
  const rel = rawLink.slice(2);
  if (rel.length === 0 || rel.includes("..") || path.isAbsolute(rel)) {
    return { ok: false, error: `${kind} link contains invalid path segments: ${rawLink}` };
  }
  const abs = path.resolve(STUDIO_ROOT, rel);
  const relCheck = path.relative(STUDIO_ROOT, abs);
  if (relCheck.startsWith("..") || path.isAbsolute(relCheck)) {
    return { ok: false, error: `${kind} link escapes STUDIO_ROOT: ${rawLink}` };
  }
  if (!fs.existsSync(abs)) {
    return { ok: false, error: `${kind} link target does not exist on disk: ${rawLink}` };
  }
  const st = fs.statSync(abs);
  if (kind === "skills" && st.isDirectory()) {
    const skillMd = path.join(abs, "SKILL.md");
    if (!fs.existsSync(skillMd)) {
      return { ok: false, error: `skills directory target missing SKILL.md: ${rawLink}` };
    }
  }
  return { ok: true, abs };
}

function checkAgentsAndSkills(studioConfig, errors, summary) {
  const skillCapBytes = studioConfig?.antigravityCaps?.skillMdHardCapBytes ?? 24000;
  const tokenCap = studioConfig?.antigravityCaps?.metadataTokenHardCap ?? 20000;

  let totalMetadataChars = 0;
  const metadataSources = [];

  // (a) Validate all 8 .agents/agents/*.md
  const agentsDir = path.join(STUDIO_ROOT, ".agents", "agents");
  let agentsChecked = 0;
  for (const agentId of EIGHT_AGENT_IDS) {
    const relPath = `.agents/agents/${agentId}.md`;
    const absPath = path.join(agentsDir, `${agentId}.md`);
    if (!fs.existsSync(absPath)) {
      errors.push({ check: "agents", file: relPath, message: `Missing required agent file: ${relPath}` });
      continue;
    }
    agentsChecked += 1;
    const parsed = parseFrontmatter(fs.readFileSync(absPath, "utf8"));
    if (!parsed.ok) {
      errors.push({ check: "agents", file: relPath, message: parsed.error });
      continue;
    }
    const { frontmatter, rawYaml } = parsed;

    if (typeof frontmatter.name !== "string" || frontmatter.name.trim() !== agentId) {
      errors.push({
        check: "agents",
        file: relPath,
        message: `Agent frontmatter 'name' must equal '${agentId}' (got ${JSON.stringify(frontmatter.name)})`,
      });
    }
    if (typeof frontmatter.description !== "string" || frontmatter.description.trim().length === 0) {
      errors.push({ check: "agents", file: relPath, message: "Agent frontmatter requires non-empty 'description'" });
    }
    if (typeof frontmatter.model !== "string" || !VALID_MODEL_TIERS.includes(frontmatter.model)) {
      errors.push({
        check: "agents",
        file: relPath,
        message: `Invalid model tier ${JSON.stringify(frontmatter.model)}; must be one of [${VALID_MODEL_TIERS.join(", ")}] (concrete model IDs are forbidden)`,
      });
    }
    if (Object.prototype.hasOwnProperty.call(frontmatter, "tools")) {
      errors.push({
        check: "agents",
        file: relPath,
        message: "Forbidden 'tools:' key present in agent frontmatter (omit 'tools:' to avoid Antigravity unmapped-tool hang)",
      });
    }
    if (/\bgrep_search\b/.test(rawYaml)) {
      errors.push({
        check: "agents",
        file: relPath,
        message: "Forbidden tool name 'grep_search' referenced in agent frontmatter",
      });
    }

    if (Array.isArray(frontmatter.skills)) {
      for (const link of frontmatter.skills) {
        const res = validateRepoRootLink(link, "skills");
        if (!res.ok) errors.push({ check: "agents", file: relPath, message: res.error });
      }
    }
    if (Array.isArray(frontmatter.agents)) {
      for (const link of frontmatter.agents) {
        const res = validateRepoRootLink(link, "agents");
        if (!res.ok) errors.push({ check: "agents", file: relPath, message: res.error });
      }
    }

    const metaChars =
      (frontmatter.name ? String(frontmatter.name).length : 0) +
      relPath.length +
      (frontmatter.description ? String(frontmatter.description).length : 0);
    totalMetadataChars += metaChars;
    metadataSources.push({ path: relPath, chars: metaChars });
  }

  // (b) Validate every .agents/skills/*/SKILL.md
  const dotSkillsDir = path.join(STUDIO_ROOT, ".agents", "skills");
  let dotSkillsChecked = 0;
  if (!fs.existsSync(dotSkillsDir)) {
    errors.push({ check: "skills", file: ".agents/skills", message: "Missing .agents/skills directory" });
  } else {
    const dirs = fs
      .readdirSync(dotSkillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    for (const folder of dirs) {
      const relPath = `.agents/skills/${folder}/SKILL.md`;
      const absPath = path.join(dotSkillsDir, folder, "SKILL.md");
      if (!fs.existsSync(absPath)) {
        errors.push({ check: "skills", file: relPath, message: `Skill directory missing SKILL.md: ${relPath}` });
        continue;
      }
      dotSkillsChecked += 1;
      const parsed = parseFrontmatter(fs.readFileSync(absPath, "utf8"));
      if (!parsed.ok) {
        errors.push({ check: "skills", file: relPath, message: parsed.error });
        continue;
      }
      const { frontmatter, bodyBytes } = parsed;
      if (typeof frontmatter.name !== "string" || frontmatter.name !== folder) {
        errors.push({
          check: "skills",
          file: relPath,
          message: `Skill frontmatter 'name' (${JSON.stringify(frontmatter.name)}) must equal folder name '${folder}'`,
        });
      }
      if (typeof frontmatter.name === "string" && !KEBAB_CASE_RE.test(frontmatter.name)) {
        errors.push({
          check: "skills",
          file: relPath,
          message: `Skill name '${frontmatter.name}' must be valid kebab-case`,
        });
      }
      if (typeof frontmatter.description !== "string" || frontmatter.description.trim().length === 0) {
        errors.push({ check: "skills", file: relPath, message: "Skill frontmatter requires non-empty 'description'" });
      }
      if (bodyBytes >= skillCapBytes) {
        errors.push({
          check: "skills",
          file: relPath,
          message: `Skill post-frontmatter body (${bodyBytes} bytes) must be strictly < ${skillCapBytes} bytes`,
        });
      }

      const metaChars =
        (frontmatter.name ? String(frontmatter.name).length : 0) +
        relPath.length +
        (frontmatter.description ? String(frontmatter.description).length : 0);
      totalMetadataChars += metaChars;
      metadataSources.push({ path: relPath, chars: metaChars });
    }
  }

  // (c) Validate .agents/skills.json
  const manifestRel = ".agents/skills.json";
  const manifestPath = path.join(STUDIO_ROOT, manifestRel);
  const legacySkillRoots = new Set(["skills"]);
  let manifestEntriesChecked = 0;
  if (!fs.existsSync(manifestPath)) {
    errors.push({ check: "skills_manifest", file: manifestRel, message: "Missing .agents/skills.json" });
  } else {
    try {
      const manifest = readJsonFile(manifestPath);
      if (!manifest || !Array.isArray(manifest.entries)) {
        errors.push({ check: "skills_manifest", file: manifestRel, message: ".agents/skills.json must contain an 'entries' array" });
      } else {
        for (const entry of manifest.entries) {
          const entryPath = typeof entry === "string" ? entry : entry?.path;
          if (typeof entryPath !== "string" || entryPath.trim().length === 0) {
            errors.push({ check: "skills_manifest", file: manifestRel, message: "Each skills.json entry must have a non-empty 'path'" });
            continue;
          }
          manifestEntriesChecked += 1;
          const absEntry = path.resolve(STUDIO_ROOT, entryPath);
          const relCheck = path.relative(STUDIO_ROOT, absEntry);
          if (relCheck.startsWith("..") || path.isAbsolute(relCheck) || !fs.existsSync(absEntry)) {
            errors.push({ check: "skills_manifest", file: manifestRel, message: `skills.json entry path does not exist: ${entryPath}` });
          } else {
            legacySkillRoots.add(entryPath);
          }
        }
      }
    } catch (err) {
      errors.push({ check: "skills_manifest", file: manifestRel, message: `Invalid JSON in .agents/skills.json: ${err.message}` });
    }
  }

  // (d) Include legacy skills/*/SKILL.md in aggregate metadata token estimate
  let legacySkillsChecked = 0;
  for (const rootRel of legacySkillRoots) {
    const absRoot = path.resolve(STUDIO_ROOT, rootRel);
    if (!fs.existsSync(absRoot) || !fs.statSync(absRoot).isDirectory()) continue;
    for (const d of fs.readdirSync(absRoot, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const skillFile = path.join(absRoot, d.name, "SKILL.md");
      if (!fs.existsSync(skillFile)) continue;
      legacySkillsChecked += 1;
      const relPath = path.relative(STUDIO_ROOT, skillFile).split(path.sep).join("/");
      const parsed = parseFrontmatter(fs.readFileSync(skillFile, "utf8"));
      if (parsed.ok) {
        const metaChars =
          (parsed.frontmatter.name ? String(parsed.frontmatter.name).length : 0) +
          relPath.length +
          (parsed.frontmatter.description ? String(parsed.frontmatter.description).length : 0);
        totalMetadataChars += metaChars;
        metadataSources.push({ path: relPath, chars: metaChars });
      }
    }
  }

  const estimatedTokens = Math.ceil(totalMetadataChars / 4);
  if (estimatedTokens > tokenCap) {
    errors.push({
      check: "metadata_token_budget",
      file: ".agents/",
      message: `Aggregate customization metadata token estimate (${estimatedTokens}) exceeds hard cap (${tokenCap})`,
    });
  }

  summary.agents = { checked: agentsChecked, expected: EIGHT_AGENT_IDS.length };
  summary.skills = { dot_agents_skills: dotSkillsChecked, legacy_skills: legacySkillsChecked, manifest_entries: manifestEntriesChecked };
  summary.metadata_budget = {
    total_chars: totalMetadataChars,
    estimated_tokens: estimatedTokens,
    hard_cap_tokens: tokenCap,
    items_counted: metadataSources.length,
  };
}

function checkAgentsMd(studioConfig, errors, summary) {
  const cap = studioConfig?.antigravityCaps?.agentsMdHardCapBytes ?? 24000;
  const agentsMdPath = path.join(STUDIO_ROOT, "AGENTS.md");
  if (!fs.existsSync(agentsMdPath)) {
    errors.push({ check: "agents_md", file: "AGENTS.md", message: "Missing AGENTS.md at STUDIO_ROOT" });
    summary.agents_md = { exists: false, bytes: 0, cap_bytes: cap };
    return;
  }
  const bytes = Buffer.byteLength(fs.readFileSync(agentsMdPath, "utf8"), "utf8");
  summary.agents_md = { exists: true, bytes, cap_bytes: cap };
  if (bytes > cap) {
    errors.push({
      check: "agents_md",
      file: "AGENTS.md",
      message: `AGENTS.md size (${bytes} bytes) exceeds hard cap (${cap} bytes)`,
    });
  }
}

function checkConfigMemoryBrandsAndSecrets(ajv, errors, securityErrors, summary) {
  // Config
  const configRel = "studio/config/studio.config.json";
  const configPath = path.join(STUDIO_ROOT, configRel);
  let studioConfig = null;
  if (!fs.existsSync(configPath)) {
    errors.push({ check: "config", file: configRel, message: `Missing ${configRel}` });
  } else {
    try {
      studioConfig = readJsonFile(configPath);
      const val = validateWithSchema(ajv, "studio-config.schema.json", studioConfig);
      if (!val.valid) {
        errors.push({ check: "config", file: configRel, message: `Schema error: ${val.errors.join("; ")}` });
      }
    } catch (err) {
      errors.push({ check: "config", file: configRel, message: `Invalid JSON: ${err.message}` });
    }
  }

  // Memory root 10 files + 8 agent memory files
  const memoryDir = path.join(STUDIO_ROOT, "studio", "memory");
  let memoryPresent = 0;
  for (const filename of REQUIRED_MEMORY_FILES) {
    const rel = `studio/memory/${filename}`;
    const abs = path.join(memoryDir, filename);
    if (!fs.existsSync(abs)) {
      errors.push({ check: "memory", file: rel, message: `Missing required memory file: ${rel}` });
    } else {
      memoryPresent += 1;
    }
  }

  let agentMemPresent = 0;
  for (const agentId of EIGHT_AGENT_IDS) {
    const rel = `studio/memory/agents/${agentId}.md`;
    const abs = path.join(memoryDir, "agents", `${agentId}.md`);
    if (!fs.existsSync(abs)) {
      errors.push({ check: "memory", file: rel, message: `Missing required agent memory file: ${rel}` });
    } else {
      agentMemPresent += 1;
    }
  }

  // Validate all 6 memory JSONs against memory-records.schema.json
  let memoryJsonValid = 0;
  for (const filename of MEMORY_JSON_FILES) {
    const rel = `studio/memory/${filename}`;
    const abs = path.join(memoryDir, filename);
    if (!fs.existsSync(abs)) continue;
    try {
      const data = readJsonFile(abs);
      const val = validateWithSchema(ajv, "memory-records.schema.json", data);
      if (!val.valid) {
        errors.push({ check: "memory_schema", file: rel, message: val.errors.join("; ") });
      } else {
        memoryJsonValid += 1;
      }
    } catch (err) {
      errors.push({ check: "memory_schema", file: rel, message: `Invalid JSON: ${err.message}` });
    }
  }

  // Validate brand JSONs against brand-profile.schema.json
  const brandsDir = path.join(STUDIO_ROOT, "studio", "brands");
  let brandsValid = 0;
  const checkedBrands = new Set();
  for (const reqBrand of REQUIRED_BRAND_JSON_FILES) {
    const rel = `studio/brands/${reqBrand}`;
    const abs = path.join(brandsDir, reqBrand);
    if (!fs.existsSync(abs)) {
      errors.push({ check: "brands", file: rel, message: `Missing required brand file: ${rel}` });
    }
  }
  if (fs.existsSync(brandsDir)) {
    for (const filename of fs.readdirSync(brandsDir).filter((f) => f.endsWith(".json")).sort()) {
      checkedBrands.add(filename);
      const rel = `studio/brands/${filename}`;
      try {
        const data = readJsonFile(path.join(brandsDir, filename));
        const val = validateWithSchema(ajv, "brand-profile.schema.json", data);
        if (!val.valid) {
          errors.push({ check: "brands", file: rel, message: val.errors.join("; ") });
        } else {
          brandsValid += 1;
        }
      } catch (err) {
        errors.push({ check: "brands", file: rel, message: `Invalid JSON: ${err.message}` });
      }
    }
  }

  // Secret scan across studio/memory/**
  const memFiles = walkFiles(memoryDir);
  let secretHits = 0;
  for (const absFile of memFiles) {
    const rel = path.relative(STUDIO_ROOT, absFile).split(path.sep).join("/");
    const matches = scanTextForSecrets(fs.readFileSync(absFile, "utf8"));
    for (const m of matches) {
      secretHits += 1;
      securityErrors.push({
        check: "memory_secrets",
        file: rel,
        line: m.line,
        message: `Secret pattern detected (${m.pattern}) at line ${m.line}`,
      });
    }
  }

  summary.memory = {
    root_files_present: memoryPresent,
    root_files_required: REQUIRED_MEMORY_FILES.length,
    agent_files_present: agentMemPresent,
    agent_files_required: EIGHT_AGENT_IDS.length,
    json_valid: memoryJsonValid,
    files_scanned_for_secrets: memFiles.length,
    secrets_found: secretHits,
  };
  summary.brands = { json_checked: checkedBrands.size, json_valid: brandsValid };

  return studioConfig;
}

function checkProject(ajv, projectId, errors, summary) {
  const idCheck = validateSlugId(projectId, "--project");
  if (!idCheck.valid) {
    errors.push({ check: "project", file: `projects/${projectId}`, message: idCheck.reason });
    return;
  }
  const projectDir = path.join(STUDIO_ROOT, "projects", projectId);
  if (!fs.existsSync(projectDir)) {
    errors.push({ check: "project", file: `projects/${projectId}`, message: `Project directory does not exist: projects/${projectId}` });
    return;
  }

  const validated = [];
  for (const [relArtifact, schemaId] of PROJECT_ARTIFACT_SCHEMA_MAP) {
    const abs = path.join(projectDir, relArtifact);
    if (!fs.existsSync(abs)) continue;
    const relFull = `projects/${projectId}/${relArtifact}`;
    try {
      const data = readJsonFile(abs);
      const val = validateWithSchema(ajv, schemaId, data);
      if (!val.valid) {
        errors.push({ check: "project_schema", file: relFull, schema: schemaId, message: val.errors.join("; ") });
      } else {
        validated.push(relFull);
      }

      if (relArtifact === "timeline/task-board.json" && Array.isArray(data.tasks)) {
        const seen = new Set();
        for (const t of data.tasks) {
          if (t?.task_id) {
            if (seen.has(t.task_id)) {
              errors.push({ check: "project_task_graph", file: relFull, message: `Duplicate task_id: ${t.task_id}` });
            }
            seen.add(t.task_id);
          }
        }
        const graph = checkTaskGraphAcyclic(data.tasks);
        if (!graph.valid) {
          for (const selfId of graph.selfDependencies) {
            errors.push({ check: "project_task_graph", file: relFull, message: `Self-dependency on task '${selfId}'` });
          }
          for (const cyc of graph.cycles) {
            errors.push({ check: "project_task_graph", file: relFull, message: `Dependency cycle: ${cyc.join(" -> ")}` });
          }
        }
      }
    } catch (err) {
      errors.push({ check: "project_schema", file: relFull, message: `Invalid JSON: ${err.message}` });
    }
  }

  summary.project = {
    project_id: projectId,
    artifacts_validated: validated.length,
    validated_files: validated,
  };
}

function checkBaselines(securityErrors, summary) {
  const baselinesRel = "studio/config/protected-baselines.json";
  const baselinesPath = path.join(STUDIO_ROOT, baselinesRel);
  if (!fs.existsSync(baselinesPath)) {
    securityErrors.push({ check: "baselines", file: baselinesRel, message: `Missing ${baselinesRel}` });
    return;
  }

  let manifest;
  try {
    manifest = readJsonFile(baselinesPath);
  } catch (err) {
    securityErrors.push({ check: "baselines", file: baselinesRel, message: `Invalid JSON: ${err.message}` });
    return;
  }

  const entries = Object.entries(manifest.files || {});
  let verified = 0;
  for (const [relFile, expected] of entries) {
    const abs = path.resolve(STUDIO_ROOT, relFile);
    if (!fs.existsSync(abs)) {
      securityErrors.push({
        check: "baselines",
        file: relFile,
        message: `Protected baseline file missing: ${relFile}`,
      });
      continue;
    }
    const stat = fs.statSync(abs);
    const actualSha = sha256File(abs);
    if (expected.bytes !== undefined && stat.size !== expected.bytes) {
      securityErrors.push({
        check: "baselines",
        file: relFile,
        message: `Byte size mismatch: expected ${expected.bytes}, got ${stat.size}`,
      });
      continue;
    }
    if (actualSha !== expected.sha256) {
      securityErrors.push({
        check: "baselines",
        file: relFile,
        message: `SHA256 mismatch: expected ${expected.sha256}, got ${actualSha}`,
      });
      continue;
    }
    verified += 1;
  }

  summary.baselines = {
    total: entries.length,
    verified,
    intact: verified === entries.length,
  };
}

function main() {
  const { flags } = parseCliArgs(process.argv.slice(2), BOOLEAN_FLAGS);
  const json = Boolean(flags.json);
  const skipAgents = Boolean(flags["skip-agents"]);
  const doCheckBaselines = Boolean(flags["check-baselines"]);
  const projectId = typeof flags.project === "string" && flags.project.trim().length > 0 ? flags.project.trim() : null;

  if (flags.help) {
    emitResult(
      {
        ok: true,
        usage:
          "node studio/tools/validate-studio.mjs [--project <id>] [--check-baselines] [--skip-agents] [--json]",
      },
      { json, exitCode: 0 }
    );
    return;
  }

  let ajv;
  try {
    ajv = createStudioAjv(STUDIO_ROOT);
  } catch (err) {
    emitResult({ ok: false, code: "SCHEMA_LOAD_ERROR", error: err.message }, { json, exitCode: 1 });
    return;
  }

  const errors = [];
  const securityErrors = [];
  const summary = {
    studio_root: STUDIO_ROOT,
    skip_agents: skipAgents,
    check_baselines: doCheckBaselines,
  };

  const studioConfig = checkConfigMemoryBrandsAndSecrets(ajv, errors, securityErrors, summary);
  checkAgentsMd(studioConfig, errors, summary);

  if (!skipAgents) {
    checkAgentsAndSkills(studioConfig, errors, summary);
  }
  if (projectId !== null) {
    checkProject(ajv, projectId, errors, summary);
  }
  if (doCheckBaselines) {
    checkBaselines(securityErrors, summary);
  }

  const allErrors = [...securityErrors, ...errors];
  const ok = allErrors.length === 0;
  const exitCode = ok ? 0 : securityErrors.length > 0 ? 2 : 1;

  emitResult(
    {
      ok,
      code: ok ? "STUDIO_VALID" : securityErrors.length > 0 ? "SECURITY_OR_BASELINE_FAILURE" : "VALIDATION_FAILED",
      error_count: allErrors.length,
      errors: allErrors,
      summary,
    },
    {
      json,
      exitCode,
      humanMessage: ok
        ? `Studio validation PASSED (root=${STUDIO_ROOT}, baselines=${doCheckBaselines ? summary.baselines?.verified + "/" + summary.baselines?.total : "skipped"}, agents=${skipAgents ? "skipped" : summary.agents?.checked + "/8"})`
        : `Studio validation FAILED with ${allErrors.length} error(s):\n${allErrors.map((e) => `  - [${e.check}] ${e.file}: ${e.message}`).join("\n")}`,
    }
  );
}

main();

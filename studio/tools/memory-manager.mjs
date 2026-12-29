#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {
  EIGHT_AGENT_IDS,
  atomicWriteJson,
  atomicWriteText,
  createStudioAjv,
  emitResult,
  nowIsoUtc,
  parseCliArgs,
  readJsonFile,
  resolveStudioRoot,
  scanTextForSecrets,
  validateSlugId,
  validateWithSchema,
  walkFiles,
} from "./lib/studio-common.mjs";

const STUDIO_ROOT = resolveStudioRoot(import.meta.url, "../..");
const BOOLEAN_FLAGS = new Set(["json", "confirmed", "simulated", "help"]);
const FEEDBACK_TYPES = new Set(["user", "brand", "lesson", "mistake"]);
const FEEDBACK_CATEGORIES = new Set(["creative", "editing", "visual", "audio", "brand", "workflow", "qa", "other"]);
const MISTAKE_SEVERITIES = new Set(["BLOCKING", "MAJOR", "MINOR"]);

function scanAllArgsForSecrets(argv) {
  const matches = [];
  for (const arg of argv) {
    const found = scanTextForSecrets(String(arg));
    if (found.length > 0) {
      matches.push(...found);
    }
  }
  return matches;
}

function loadBrandProfileStrict(ajv, brandId) {
  const slugCheck = validateSlugId(brandId, "--brand");
  if (!slugCheck.valid) {
    return {
      ok: false,
      exitCode: slugCheck.securityViolation ? 2 : 1,
      code: slugCheck.securityViolation ? "INVALID_BRAND_ID_SECURITY" : "INVALID_BRAND_ID",
      error: slugCheck.reason,
    };
  }
  const brandPath = path.join(STUDIO_ROOT, "studio", "brands", `${brandId}.json`);
  if (!fs.existsSync(brandPath)) {
    return {
      ok: false,
      exitCode: 1,
      code: "UNKNOWN_BRAND",
      error: `Unknown brand '${brandId}': studio/brands/${brandId}.json does not exist (refusing silent fallback)`,
    };
  }
  const brandData = readJsonFile(brandPath);
  const val = validateWithSchema(ajv, "brand-profile.schema.json", brandData);
  if (!val.valid) {
    return {
      ok: false,
      exitCode: 1,
      code: "INVALID_BRAND_PROFILE",
      error: `Brand profile studio/brands/${brandId}.json failed schema validation`,
      details: val.errors,
    };
  }
  return { ok: true, brand: brandData, brandPath };
}

function cmdLoadContext({ ajv, flags, json }) {
  const brandId = typeof flags.brand === "string" && flags.brand.trim().length > 0
    ? flags.brand.trim()
    : "creator-default";

  const brandResult = loadBrandProfileStrict(ajv, brandId);
  if (!brandResult.ok) {
    emitResult(
      { ok: false, code: brandResult.code, error: brandResult.error, details: brandResult.details },
      { json, exitCode: brandResult.exitCode }
    );
    return;
  }

  const memoryDir = path.join(STUDIO_ROOT, "studio", "memory");
  const requiredMd = [
    "user-preferences.md",
    "editing-preferences.md",
    "creative-preferences.md",
    "lessons-learned.md",
  ];
  const markdownDocs = {};
  for (const filename of requiredMd) {
    const filePath = path.join(memoryDir, filename);
    if (!fs.existsSync(filePath)) {
      emitResult(
        { ok: false, code: "MISSING_MEMORY_FILE", error: `Required memory file missing: studio/memory/${filename}` },
        { json, exitCode: 1 }
      );
      return;
    }
    markdownDocs[filename] = fs.readFileSync(filePath, "utf8");
  }

  const commonMistakes = readJsonFile(path.join(memoryDir, "common-mistakes.json"));
  const approvedStyles = readJsonFile(path.join(memoryDir, "approved-styles.json"));
  const feedbackHistory = readJsonFile(path.join(memoryDir, "feedback-history.json"));

  // STRICT BRAND ISOLATION:
  // Include ONLY user-global entries OR entries scoped specifically to the requested brandId.
  const scopedFeedback = (feedbackHistory.entries || []).filter((entry) => {
    if (entry.scope === "user-global") return true;
    return entry.brand_id === brandId;
  });

  const scopedMistakes = (commonMistakes.entries || []).filter((entry) => {
    return !entry.brand_scope || entry.brand_scope === "global" || entry.brand_scope === brandId;
  });

  const scopedApprovedStyles = (approvedStyles.entries || []).filter((entry) => {
    return entry.brand_scope === "global" || entry.brand_scope === brandId;
  });

  const excludedFeedbackCount = (feedbackHistory.entries || []).length - scopedFeedback.length;

  emitResult(
    {
      ok: true,
      brand_id: brandId,
      brand_profile: brandResult.brand,
      isolation: {
        brand_isolation_enforced: true,
        excluded_other_brand_feedback_count: excludedFeedbackCount,
      },
      preferences: {
        user_preferences: markdownDocs["user-preferences.md"],
        editing_preferences: markdownDocs["editing-preferences.md"],
        creative_preferences: markdownDocs["creative-preferences.md"],
        lessons_learned: markdownDocs["lessons-learned.md"],
      },
      common_mistakes: scopedMistakes,
      approved_styles: scopedApprovedStyles,
      feedback_history: scopedFeedback,
    },
    {
      json,
      exitCode: 0,
      humanMessage: `Loaded isolated memory context for brand '${brandId}' (feedback: ${scopedFeedback.length}, mistakes: ${scopedMistakes.length}, styles: ${scopedApprovedStyles.length}, excluded other-brand feedback: ${excludedFeedbackCount})`,
    }
  );
}

function cmdRecordFeedback({ ajv, rawArgv, flags, json }) {
  const type = typeof flags.type === "string" ? flags.type.trim() : "";
  const summary = typeof flags.summary === "string" ? flags.summary.trim() : "";
  const projectId = typeof flags.project === "string" && flags.project.trim().length > 0 ? flags.project.trim() : null;
  const brandId = typeof flags.brand === "string" && flags.brand.trim().length > 0 ? flags.brand.trim() : null;
  const confirmed = Boolean(flags.confirmed);
  const simulated = Boolean(flags.simulated);

  // GUARDRAIL 1: Never write simulated data into real memory stores.
  if (simulated) {
    emitResult(
      {
        ok: false,
        code: "SIMULATED_DATA_BLOCKED",
        error: "Refusing to record simulated data into studio/memory/ (zero writes performed).",
      },
      { json, exitCode: 2 }
    );
    return;
  }

  // GUARDRAIL 2: Never store secrets, tokens, API keys, passwords, or cookies.
  const secretFindings = scanAllArgsForSecrets(rawArgv);
  if (secretFindings.length > 0) {
    emitResult(
      {
        ok: false,
        code: "SECRET_DETECTED",
        error: "Blocked secret/token/credential pattern in input arguments (zero writes performed).",
        patterns: [...new Set(secretFindings.map((f) => f.pattern))],
      },
      { json, exitCode: 2 }
    );
    return;
  }

  if (!FEEDBACK_TYPES.has(type)) {
    emitResult(
      { ok: false, code: "INVALID_TYPE", error: "--type must be one of: user, brand, lesson, mistake" },
      { json, exitCode: 1 }
    );
    return;
  }
  if (summary.length === 0) {
    emitResult(
      { ok: false, code: "MISSING_SUMMARY", error: "--summary is required and must be non-empty" },
      { json, exitCode: 1 }
    );
    return;
  }

  // GUARDRAIL 3: Long-term user preference changes require explicit --confirmed.
  if (type === "user" && !confirmed) {
    emitResult(
      {
        ok: false,
        code: "CONFIRMATION_REQUIRED",
        error: "Updating long-term user preferences (--type user) requires explicit user confirmation (--confirmed). Zero writes performed.",
      },
      { json, exitCode: 2 }
    );
    return;
  }

  if (projectId !== null) {
    const pCheck = validateSlugId(projectId, "--project");
    if (!pCheck.valid) {
      emitResult(
        { ok: false, code: "INVALID_PROJECT_ID", error: pCheck.reason },
        { json, exitCode: pCheck.securityViolation ? 2 : 1 }
      );
      return;
    }
  }

  if (type === "brand" && !brandId) {
    emitResult(
      { ok: false, code: "MISSING_BRAND", error: "--brand <brand-id> is required for --type brand" },
      { json, exitCode: 1 }
    );
    return;
  }

  if (brandId !== null) {
    const brandResult = loadBrandProfileStrict(ajv, brandId);
    if (!brandResult.ok) {
      emitResult(
        { ok: false, code: brandResult.code, error: brandResult.error, details: brandResult.details },
        { json, exitCode: brandResult.exitCode }
      );
      return;
    }
  }

  const memoryDir = path.join(STUDIO_ROOT, "studio", "memory");
  const now = nowIsoUtc();

  if (type === "brand" || type === "user") {
    const feedbackPath = path.join(memoryDir, "feedback-history.json");
    const history = readJsonFile(feedbackPath);
    const category =
      typeof flags.category === "string" && FEEDBACK_CATEGORIES.has(flags.category.trim())
        ? flags.category.trim()
        : type === "brand"
          ? "brand"
          : "other";

    const entry = {
      feedback_id: `fb-${Date.now()}-${(history.entries?.length || 0) + 1}`,
      timestamp: now,
      project_id: projectId,
      brand_id: type === "brand" ? brandId : brandId,
      scope: type === "brand" ? "brand-only" : "user-global",
      category,
      summary,
      action_taken:
        type === "brand"
          ? `Recorded brand-isolated feedback for '${brandId}' without mutating global user preferences.`
          : "Recorded user-confirmed global preference update.",
      confirmed_by_user: confirmed,
      simulated: false,
    };

    const updated = {
      ...history,
      updated_at: now,
      entries: [...(history.entries || []), entry],
    };

    const val = validateWithSchema(ajv, "memory-records.schema.json", updated);
    if (!val.valid) {
      emitResult(
        { ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "feedback-history.json failed validation", details: val.errors },
        { json, exitCode: 1 }
      );
      return;
    }

    atomicWriteJson(feedbackPath, updated);

    const writtenFiles = ["studio/memory/feedback-history.json"];
    // Only --type user (with --confirmed) may update user-preferences.md; --type brand NEVER touches it!
    if (type === "user") {
      const userPrefsPath = path.join(memoryDir, "user-preferences.md");
      const existingText = fs.readFileSync(userPrefsPath, "utf8");
      const line = `- [${now}] (Confirmed${projectId ? `, project: ${projectId}` : ""}) ${summary}\n`;
      const header = "## Confirmed Preference Updates";
      const nextText = existingText.includes(header)
        ? `${existingText.trimEnd()}\n${line}`
        : `${existingText.trimEnd()}\n\n---\n\n${header}\n\n${line}`;
      atomicWriteText(userPrefsPath, nextText);
      writtenFiles.push("studio/memory/user-preferences.md");
    }

    emitResult(
      {
        ok: true,
        type,
        scope: entry.scope,
        entry,
        written_files: writtenFiles,
      },
      {
        json,
        exitCode: 0,
        humanMessage: `Recorded ${entry.scope} feedback '${entry.feedback_id}' (${writtenFiles.join(", ")})`,
      }
    );
    return;
  }

  if (type === "lesson") {
    const lessonsPath = path.join(memoryDir, "lessons-learned.md");
    const existingText = fs.readFileSync(lessonsPath, "utf8");
    const scopeTag = brandId ? `brand:${brandId}` : "global";
    const projTag = projectId ? `project:${projectId}` : "general";
    const line = `- [${now}] [${projTag}] [${scopeTag}] ${summary}\n`;
    const header = "## Recorded Production Lessons";
    const nextText = existingText.includes(header)
      ? `${existingText.trimEnd()}\n${line}`
      : `${existingText.trimEnd()}\n\n---\n\n${header}\n\n${line}`;
    atomicWriteText(lessonsPath, nextText);
    emitResult(
      {
        ok: true,
        type: "lesson",
        timestamp: now,
        project_id: projectId,
        brand_id: brandId,
        summary,
        written_files: ["studio/memory/lessons-learned.md"],
      },
      { json, exitCode: 0, humanMessage: "Recorded lesson to studio/memory/lessons-learned.md" }
    );
    return;
  }

  if (type === "mistake") {
    const mistakesPath = path.join(memoryDir, "common-mistakes.json");
    const mistakes = readJsonFile(mistakesPath);
    const severity =
      typeof flags.severity === "string" && MISTAKE_SEVERITIES.has(flags.severity.trim())
        ? flags.severity.trim()
        : "MAJOR";
    const agent =
      typeof flags.agent === "string" && EIGHT_AGENT_IDS.includes(flags.agent.trim())
        ? flags.agent.trim()
        : "executive-producer";
    const category =
      typeof flags.category === "string" && flags.category.trim().length > 0
        ? flags.category.trim()
        : "production";
    const prevention =
      typeof flags.prevention === "string" && flags.prevention.trim().length > 0
        ? flags.prevention.trim()
        : `Avoid repeating: ${summary}`;

    const nextNum = (mistakes.entries?.length || 0) + 1;
    const mistakeEntry = {
      mistake_id: `MIST-${String(nextNum).padStart(3, "0")}`,
      category,
      severity,
      description: summary,
      prevention_rule: prevention,
      responsible_agents: [agent],
      occurrences: 1,
      last_seen_at: now,
      brand_scope: brandId || "global",
    };

    const updated = {
      ...mistakes,
      updated_at: now,
      entries: [...(mistakes.entries || []), mistakeEntry],
    };

    const val = validateWithSchema(ajv, "memory-records.schema.json", updated);
    if (!val.valid) {
      emitResult(
        { ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "common-mistakes.json failed validation", details: val.errors },
        { json, exitCode: 1 }
      );
      return;
    }

    atomicWriteJson(mistakesPath, updated);
    emitResult(
      {
        ok: true,
        type: "mistake",
        entry: mistakeEntry,
        written_files: ["studio/memory/common-mistakes.json"],
      },
      { json, exitCode: 0, humanMessage: `Recorded mistake '${mistakeEntry.mistake_id}' to studio/memory/common-mistakes.json` }
    );
  }
}

function cmdUpdateAgentMemory({ rawArgv, flags, json }) {
  const agentId = typeof flags.agent === "string" ? flags.agent.trim() : "";
  const entry = typeof flags.entry === "string" ? flags.entry.trim() : "";
  const confirmed = Boolean(flags.confirmed);
  const simulated = Boolean(flags.simulated);

  if (simulated) {
    emitResult(
      { ok: false, code: "SIMULATED_DATA_BLOCKED", error: "Refusing to write simulated data into agent memory (zero writes performed)." },
      { json, exitCode: 2 }
    );
    return;
  }

  const secretFindings = scanAllArgsForSecrets(rawArgv);
  if (secretFindings.length > 0) {
    emitResult(
      {
        ok: false,
        code: "SECRET_DETECTED",
        error: "Blocked secret/token/credential pattern in agent memory entry (zero writes performed).",
        patterns: [...new Set(secretFindings.map((f) => f.pattern))],
      },
      { json, exitCode: 2 }
    );
    return;
  }

  if (!EIGHT_AGENT_IDS.includes(agentId)) {
    emitResult(
      { ok: false, code: "INVALID_AGENT", error: `--agent must be one of: ${EIGHT_AGENT_IDS.join(", ")}` },
      { json, exitCode: 1 }
    );
    return;
  }
  if (entry.length === 0) {
    emitResult(
      { ok: false, code: "MISSING_ENTRY", error: "--entry is required and must be non-empty" },
      { json, exitCode: 1 }
    );
    return;
  }
  if (!confirmed) {
    emitResult(
      {
        ok: false,
        code: "CONFIRMATION_REQUIRED",
        error: "Updating persistent agent memory requires explicit --confirmed flag (zero writes performed).",
      },
      { json, exitCode: 2 }
    );
    return;
  }

  const agentMemPath = path.join(STUDIO_ROOT, "studio", "memory", "agents", `${agentId}.md`);
  if (!fs.existsSync(agentMemPath)) {
    emitResult(
      { ok: false, code: "AGENT_MEMORY_NOT_FOUND", error: `Agent memory file not found: studio/memory/agents/${agentId}.md` },
      { json, exitCode: 1 }
    );
    return;
  }

  const now = nowIsoUtc();
  const existing = fs.readFileSync(agentMemPath, "utf8");
  const line = `- [${now}] (Confirmed) ${entry}\n`;
  const header = "## Confirmed Runtime Entries";
  const nextText = existing.includes(header)
    ? `${existing.trimEnd()}\n${line}`
    : `${existing.trimEnd()}\n\n---\n\n${header}\n\n${line}`;
  atomicWriteText(agentMemPath, nextText);

  emitResult(
    {
      ok: true,
      agent: agentId,
      timestamp: now,
      entry,
      written_file: `studio/memory/agents/${agentId}.md`,
    },
    { json, exitCode: 0, humanMessage: `Appended confirmed entry to studio/memory/agents/${agentId}.md` }
  );
}

function cmdScanSecrets({ json }) {
  const memoryDir = path.join(STUDIO_ROOT, "studio", "memory");
  if (!fs.existsSync(memoryDir)) {
    emitResult(
      { ok: false, code: "MEMORY_DIR_NOT_FOUND", error: `Memory directory not found: ${memoryDir}` },
      { json, exitCode: 1 }
    );
    return;
  }

  const files = walkFiles(memoryDir);
  const findings = [];
  for (const absFile of files) {
    const rel = path.relative(STUDIO_ROOT, absFile).split(path.sep).join("/");
    const content = fs.readFileSync(absFile, "utf8");
    const matches = scanTextForSecrets(content);
    for (const m of matches) {
      findings.push({ file: rel, line: m.line, pattern: m.pattern });
    }
  }

  if (findings.length > 0) {
    emitResult(
      {
        ok: false,
        code: "SECRET_DETECTED",
        error: `Secret patterns detected in ${new Set(findings.map((f) => f.file)).size} file(s) under studio/memory/`,
        files_scanned: files.length,
        findings,
      },
      { json, exitCode: 2 }
    );
    return;
  }

  emitResult(
    {
      ok: true,
      files_scanned: files.length,
      findings: [],
    },
    { json, exitCode: 0, humanMessage: `Secret scan clean (${files.length} files scanned under studio/memory/)` }
  );
}

function main() {
  const rawArgv = process.argv.slice(2);
  const { positionals, flags } = parseCliArgs(rawArgv, BOOLEAN_FLAGS);
  const subcommand = positionals[0] || "";
  const json = Boolean(flags.json);

  if (flags.help || !subcommand) {
    emitResult(
      {
        ok: Boolean(flags.help),
        code: flags.help ? undefined : "MISSING_SUBCOMMAND",
        error: flags.help ? undefined : "Subcommand required: load-context|record-feedback|update-agent-memory|scan-secrets",
        usage:
          "node studio/tools/memory-manager.mjs <load-context|record-feedback|update-agent-memory|scan-secrets> [...] [--json]",
      },
      { json, exitCode: flags.help ? 0 : 1 }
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

  try {
    switch (subcommand) {
      case "load-context":
        cmdLoadContext({ ajv, flags, json });
        break;
      case "record-feedback":
        cmdRecordFeedback({ ajv, rawArgv, flags, json });
        break;
      case "update-agent-memory":
        cmdUpdateAgentMemory({ rawArgv, flags, json });
        break;
      case "scan-secrets":
        cmdScanSecrets({ json });
        break;
      default:
        emitResult(
          { ok: false, code: "UNKNOWN_SUBCOMMAND", error: `Unknown subcommand: ${subcommand}` },
          { json, exitCode: 1 }
        );
    }
  } catch (err) {
    emitResult(
      { ok: false, code: err.code || "INTERNAL_ERROR", error: err.message },
      { json, exitCode: 1 }
    );
  }
}

main();

#!/usr/bin/env node
/**
 * qa-scorer.mjs — Deterministic 100-point rubric validator, zero-tolerance blocking-defect veto gate,
 * 9-key revision issue validator, and final-approval.json generator for Agent 08 (Quality Controller).
 */
import fs from "node:fs";
import path from "node:path";
import {
  EIGHT_AGENT_IDS,
  atomicWriteJson,
  createStudioAjv,
  emitResult,
  nowIsoUtc,
  parseCliArgs,
  readJsonFile,
  resolveStudioRoot,
  validateWithSchema,
} from "./lib/studio-common.mjs";

const STUDIO_ROOT = resolveStudioRoot(import.meta.url, "../..");
const BOOLEAN_FLAGS = new Set(["json", "help"]);

const EXPECTED_CRITERIA = Object.freeze([
  ["hook_first_3s", 15],
  ["storytelling_content", 15],
  ["retention_potential", 15],
  ["visual_quality", 10],
  ["audio_quality", 10],
  ["pacing_transitions", 10],
  ["motion_typography", 5],
  ["subtitles_spelling", 5],
  ["brand_brief_compliance", 10],
  ["cta", 5],
]);
const CRITERIA_MAP = new Map(EXPECTED_CRITERIA);
const VALID_METHODS = new Set(["technical", "subjective", "hybrid"]);
const VALID_BLOCKING_DEFECTS = new Set([
  "WRONG_BRAND_INFO",
  "WRONG_PROMO_OR_FACT",
  "PII_LEAK",
  "MISSING_MANDATORY_ASSET",
  "CORRUPTED_AUDIO",
  "UNPLAYABLE_VIDEO",
  "SEVERE_SUBTITLE_ERROR",
  "UNAUTHORIZED_ASSET",
  "WRONG_OUTPUT_FORMAT",
]);
const REQUIRED_ISSUE_KEYS = [
  "issue_id",
  "severity",
  "timestamp_start",
  "timestamp_end",
  "description",
  "evidence",
  "responsible_agent",
  "fix_instructions",
  "verification_condition",
];
const VALID_SEVERITIES = new Set(["BLOCKING", "MAJOR", "MINOR"]);

function expectedBandFor(score) {
  if (score <= 79) return "MAJOR_REVISION";
  if (score <= 89) return "REVISION_REQUIRED";
  if (score <= 94) return "NEARLY_READY";
  return "ELIGIBLE_FOR_USER_APPROVAL";
}

function expectedVerdictFor(score, blockingDefects) {
  if (blockingDefects.length > 0 || score < 90) return "FAIL";
  if (score >= 95) return "PASS";
  return "CONDITIONAL_OPTIMIZE";
}

function validateScoreObject(scoreObj) {
  const errors = [];
  if (!scoreObj || typeof scoreObj !== "object" || Array.isArray(scoreObj)) {
    return { errors: ["Score file must be a JSON object"], computedTotal: 0, blockingDefects: [] };
  }

  const criteria = scoreObj.criteria;
  if (!Array.isArray(criteria) || criteria.length !== 10) {
    errors.push(`criteria must contain exactly 10 entries (got ${Array.isArray(criteria) ? criteria.length : "non-array"})`);
  }

  const seenIds = new Set();
  let sum = 0;
  for (const c of Array.isArray(criteria) ? criteria : []) {
    if (!c || typeof c !== "object") {
      errors.push("Each criterion must be an object");
      continue;
    }
    const id = c.id;
    if (!CRITERIA_MAP.has(id)) {
      errors.push(`Unknown criterion id: ${String(id)}`);
      continue;
    }
    if (seenIds.has(id)) {
      errors.push(`Duplicate criterion id: ${id}`);
      continue;
    }
    seenIds.add(id);

    const expectedMax = CRITERIA_MAP.get(id);
    if (c.max_score !== expectedMax) {
      errors.push(`Criterion '${id}' max_score must be ${expectedMax} (got ${c.max_score})`);
    }
    if (!Number.isInteger(c.score) || c.score < 0 || c.score > expectedMax) {
      errors.push(`Criterion '${id}' score must be integer 0..${expectedMax} (got ${c.score})`);
    } else {
      sum += c.score;
    }
    if (!VALID_METHODS.has(c.method)) {
      errors.push(`Criterion '${id}' method must be one of technical|subjective|hybrid (got ${String(c.method)})`);
    }
    if (typeof c.rationale !== "string" || c.rationale.trim().length === 0) {
      errors.push(`Criterion '${id}' rationale must be a non-empty string`);
    }
  }

  if (seenIds.size !== 10 && Array.isArray(criteria) && criteria.length === 10) {
    errors.push("All 10 required criterion IDs must be present exactly once");
  }

  if (!Number.isInteger(scoreObj.total_score) || scoreObj.total_score !== sum) {
    errors.push(`total_score (${scoreObj.total_score}) does not equal sum of criteria scores (${sum})`);
  }

  const blockingDefects = Array.isArray(scoreObj.blocking_defects) ? scoreObj.blocking_defects : null;
  if (blockingDefects === null) {
    errors.push("blocking_defects must be an array");
  } else {
    for (const d of blockingDefects) {
      if (!VALID_BLOCKING_DEFECTS.has(d)) {
        errors.push(`Unknown blocking defect code: ${String(d)}`);
      }
    }
  }

  const safeBlocking = blockingDefects || [];
  const expectedBand = expectedBandFor(sum);
  if (scoreObj.threshold_band !== expectedBand) {
    errors.push(`threshold_band '${scoreObj.threshold_band}' does not match score ${sum} (expected '${expectedBand}')`);
  }

  const expectedVerdict = expectedVerdictFor(sum, safeBlocking);
  if (scoreObj.verdict !== expectedVerdict) {
    errors.push(
      `verdict '${scoreObj.verdict}' violates policy for score=${sum}, blocking_defects=[${safeBlocking.join(",")}] (expected '${expectedVerdict}')`
    );
  }

  return { errors, computedTotal: sum, expectedBand, expectedVerdict, blockingDefects: safeBlocking };
}

function validateRevisionsObject(revObj) {
  const errors = [];
  let openBlockingCount = 0;
  const unresolvedSummaries = [];

  if (!revObj || typeof revObj !== "object") {
    return { errors: ["Revisions file must be a JSON object"], openBlockingCount: 0, unresolvedSummaries: [] };
  }
  const issues = revObj.issues;
  if (!Array.isArray(issues)) {
    return { errors: ["revisions.issues must be an array"], openBlockingCount: 0, unresolvedSummaries: [] };
  }

  for (let i = 0; i < issues.length; i += 1) {
    const issue = issues[i];
    if (!issue || typeof issue !== "object") {
      errors.push(`issues[${i}] must be an object`);
      continue;
    }
    for (const key of REQUIRED_ISSUE_KEYS) {
      if (!(key in issue)) {
        errors.push(`issues[${i}] missing required key '${key}'`);
      }
    }
    if ("severity" in issue && !VALID_SEVERITIES.has(issue.severity)) {
      errors.push(`issues[${i}] invalid severity '${issue.severity}' (must be BLOCKING|MAJOR|MINOR)`);
    }
    if ("responsible_agent" in issue && !EIGHT_AGENT_IDS.includes(issue.responsible_agent)) {
      errors.push(`issues[${i}] invalid responsible_agent '${issue.responsible_agent}'`);
    }
    for (const strKey of ["issue_id", "description", "evidence", "fix_instructions", "verification_condition"]) {
      if (strKey in issue && (typeof issue[strKey] !== "string" || issue[strKey].trim().length === 0)) {
        errors.push(`issues[${i}].${strKey} must be a non-empty string`);
      }
    }
    const status = String(issue.status || "OPEN").toUpperCase();
    if (status !== "VERIFIED") {
      if (issue.severity === "BLOCKING") openBlockingCount += 1;
      unresolvedSummaries.push(`${issue.issue_id || `ISS-${i + 1}`} [${issue.severity || "UNKNOWN"}]: ${issue.description || ""}`.trim());
    }
  }

  return { errors, openBlockingCount, unresolvedSummaries };
}

function main() {
  const { flags } = parseCliArgs(process.argv.slice(2), BOOLEAN_FLAGS);
  const json = Boolean(flags.json);

  if (flags.help) {
    emitResult(
      { ok: true, usage: "node studio/tools/qa-scorer.mjs --score-file <quality-score.json> [--revisions <revision-requests.json>] [--out-approval <final-approval.json>] [--json]" },
      { json, exitCode: 0 }
    );
    return;
  }

  const scoreFile = typeof flags["score-file"] === "string" ? path.resolve(flags["score-file"].trim()) : "";
  if (!scoreFile || !fs.existsSync(scoreFile)) {
    emitResult({ ok: false, code: "SCORE_FILE_NOT_FOUND", error: `Score file not found: ${scoreFile || "(missing --score-file)"}` }, { json, exitCode: 1 });
    return;
  }

  let scoreObj;
  try {
    scoreObj = readJsonFile(scoreFile);
  } catch (err) {
    emitResult({ ok: false, code: "INVALID_SCORE_JSON", error: err.message }, { json, exitCode: 1 });
    return;
  }

  const scoreCheck = validateScoreObject(scoreObj);
  const revErrors = [];
  let openBlockingIssues = 0;
  let unresolvedIssues = [];
  let revFile = null;

  if (typeof flags.revisions === "string" && flags.revisions.trim().length > 0) {
    revFile = path.resolve(flags.revisions.trim());
    if (!fs.existsSync(revFile)) {
      emitResult({ ok: false, code: "REVISIONS_FILE_NOT_FOUND", error: `Revisions file not found: ${revFile}` }, { json, exitCode: 1 });
      return;
    }
    try {
      const revObj = readJsonFile(revFile);
      const revRes = validateRevisionsObject(revObj);
      revErrors.push(...revRes.errors);
      openBlockingIssues = revRes.openBlockingCount;
      unresolvedIssues = revRes.unresolvedSummaries;
    } catch (err) {
      emitResult({ ok: false, code: "INVALID_REVISIONS_JSON", error: err.message }, { json, exitCode: 1 });
      return;
    }
  }

  if (scoreCheck.errors.length > 0 || revErrors.length > 0) {
    const allErrs = [...scoreCheck.errors, ...revErrors];
    emitResult(
      { ok: false, code: "QA_VALIDATION_FAILED", error: allErrs.join("; "), errors: allErrs },
      { json, exitCode: 2 }
    );
    return;
  }

  // Zero-tolerance veto if revisions contain an open BLOCKING issue while score claims PASS/CONDITIONAL_OPTIMIZE
  if (openBlockingIssues > 0 && scoreObj.verdict !== "FAIL") {
    emitResult(
      {
        ok: false,
        code: "OPEN_BLOCKING_REVISION_VETO",
        error: `Cannot emit verdict '${scoreObj.verdict}' while ${openBlockingIssues} open BLOCKING revision issue(s) remain.`,
      },
      { json, exitCode: 2 }
    );
    return;
  }

  const verdict = scoreCheck.expectedVerdict;
  const approved = verdict === "PASS" && scoreCheck.blockingDefects.length === 0 && openBlockingIssues === 0;
  const projectId =
    typeof scoreObj.project_id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(scoreObj.project_id)
      ? scoreObj.project_id
      : "qa-review";

  const evidencePaths = [path.relative(STUDIO_ROOT, scoreFile).startsWith("..") ? scoreFile : path.relative(STUDIO_ROOT, scoreFile).split(path.sep).join("/")];
  if (revFile) {
    evidencePaths.push(path.relative(STUDIO_ROOT, revFile).startsWith("..") ? revFile : path.relative(STUDIO_ROOT, revFile).split(path.sep).join("/"));
  }

  const approval = {
    schema_version: "1.0.0",
    project_id: projectId,
    approval_id: `appr-${projectId}-${Date.now()}`,
    reviewer: "quality-controller",
    decided_at: nowIsoUtc(),
    target_artifact: String(scoreObj.target_artifact || "final-video"),
    revision_loops_completed: Number.isInteger(scoreObj.revision_loop) ? scoreObj.revision_loop : 0,
    total_score: scoreCheck.computedTotal,
    threshold_band: scoreCheck.expectedBand,
    blocking_defects: scoreCheck.blockingDefects,
    verdict,
    approved_for_user_review: approved,
    auto_post_to_tiktok: false,
    evidence_paths: evidencePaths,
    unresolved_issues: unresolvedIssues,
    summary: `Independent QC score ${scoreCheck.computedTotal}/100 (${scoreCheck.expectedBand}), verdict=${verdict}, blocking_defects=${scoreCheck.blockingDefects.length}, open_blocking_revisions=${openBlockingIssues}.`,
  };

  if (typeof flags["out-approval"] === "string" && flags["out-approval"].trim().length > 0) {
    const outAppAbs = path.resolve(flags["out-approval"].trim());
    const ajv = createStudioAjv(STUDIO_ROOT);
    const val = validateWithSchema(ajv, "final-approval.schema.json", approval);
    if (!val.valid) {
      emitResult(
        { ok: false, code: "APPROVAL_SCHEMA_INVALID", error: "final-approval.json failed schema", details: val.errors },
        { json, exitCode: 1 }
      );
      return;
    }
    atomicWriteJson(outAppAbs, approval);
  }

  emitResult(
    {
      ok: true,
      project_id: projectId,
      total_score: scoreCheck.computedTotal,
      threshold_band: scoreCheck.expectedBand,
      blocking_defects: scoreCheck.blockingDefects,
      open_blocking_revisions: openBlockingIssues,
      verdict,
      approved_for_user_review: approved,
      approval,
    },
    {
      json,
      exitCode: 0,
      humanMessage: `[qa-scorer] ${projectId}: ${scoreCheck.computedTotal}/100 (${scoreCheck.expectedBand}) -> ${verdict} (approved=${approved})`,
    }
  );
}

main();

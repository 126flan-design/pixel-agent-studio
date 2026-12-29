import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";

export const EIGHT_AGENT_IDS = Object.freeze([
  "executive-producer",
  "film-director",
  "viral-strategist",
  "creative-writer",
  "visual-director",
  "sound-designer",
  "video-editor",
  "quality-controller",
]);

export const TASK_STATUSES = Object.freeze([
  "PENDING",
  "READY",
  "RUNNING",
  "BLOCKED",
  "IN_REVIEW",
  "REVISION_REQUIRED",
  "APPROVED",
  "COMPLETED",
  "FAILED",
  "WAITING_FOR_USER",
]);

export const TASK_PRIORITIES = Object.freeze(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);

export const VALID_MODEL_TIERS = Object.freeze(["inherit", "pro", "flash", "flash_lite"]);

export const REQUIRED_MEMORY_FILES = Object.freeze([
  "user-preferences.md",
  "editing-preferences.md",
  "creative-preferences.md",
  "approved-styles.json",
  "rejected-styles.json",
  "feedback-history.json",
  "lessons-learned.md",
  "common-mistakes.json",
  "performance-history.json",
  "project-index.json",
]);

export const MEMORY_JSON_FILES = Object.freeze([
  "approved-styles.json",
  "rejected-styles.json",
  "feedback-history.json",
  "common-mistakes.json",
  "performance-history.json",
  "project-index.json",
]);

export const PROJECT_TOP_DIRS = Object.freeze([
  "brief",
  "input",
  "analysis",
  "scripts",
  "storyboard",
  "timeline",
  "reviews",
  "previews",
  "final",
]);

export const PROJECT_INPUT_SUBDIRS = Object.freeze([
  "references",
  "raw-videos",
  "voiceover",
  "images",
  "music",
  "sfx",
  "brand-assets",
]);

export const CACHE_NAMESPACES = Object.freeze(["footage", "transcript", "style"]);

export const SECRET_PATTERNS = Object.freeze([
  { name: "OpenAI-style key (sk-)", regex: /\bsk-[A-Za-z0-9_-]{8,}\b/ },
  { name: "GitHub PAT (ghp_/gho_/ghu_/ghs_/ghr_)", regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{10,}\b/ },
  { name: "GitHub fine-grained PAT", regex: /\bgithub_pat_[A-Za-z0-9_]{10,}\b/ },
  { name: "Google API key (AIza)", regex: /\bAIza[0-9A-Za-z\-_]{10,}\b/ },
  { name: "AWS access key ID (AKIA)", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "Private key block", regex: /BEGIN [A-Z0-9 ]*PRIVATE KEY/ },
  { name: "Bearer token", regex: /\bBearer\s+[A-Za-z0-9._\-+/=]{6,}/i },
  { name: "Inline API_KEY assignment", regex: /(?:\b|[A-Za-z0-9_]*_)API_KEY\s*=\s*["']?[^\s"']+/i },
  { name: "Inline password assignment", regex: /(?:\b|[A-Za-z0-9_]*_)password\s*=\s*["']?[^\s"']+/i },
  { name: "Inline cookie assignment", regex: /(?:\b|[A-Za-z0-9_]*_)cookie\s*=\s*["']?[^\s"']+/i },
  { name: "Inline secret/token assignment", regex: /(?:\b|[A-Za-z0-9_]*_)(?:SECRET_KEY|ACCESS_TOKEN|AUTH_TOKEN|PRIVATE_TOKEN)\s*=\s*["']?[^\s"']+/i },
]);

const PROJECT_ID_LENGTH_RE = /^[a-z0-9][a-z0-9-]{1,62}$/;
const PROJECT_ID_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UNSAFE_ID_CHARS_RE = /(\.\.|[/\\;|$`<>!#&*?"'\s])/;

/**
 * Resolve STUDIO_ROOT from process.env.STUDIO_ROOT if provided,
 * otherwise relative to callerMetaUrl (studio/tools/*.mjs -> ../..).
 */
export function resolveStudioRoot(callerMetaUrl, levelsUp = "../..") {
  if (process.env.STUDIO_ROOT && process.env.STUDIO_ROOT.trim().length > 0) {
    return path.resolve(process.env.STUDIO_ROOT);
  }
  const callerDir = path.dirname(fileURLToPath(callerMetaUrl));
  return path.resolve(callerDir, levelsUp);
}

/**
 * Strictly validate a project ID or brand slug.
 * Returns { valid: boolean, reason?: string, securityViolation?: boolean }.
 */
export function validateSlugId(id, label = "id") {
  if (typeof id !== "string" || id.length === 0) {
    return { valid: false, reason: `${label} is required and must be a non-empty string`, securityViolation: false };
  }
  if (UNSAFE_ID_CHARS_RE.test(id)) {
    return {
      valid: false,
      reason: `${label} contains forbidden or unsafe characters: ${JSON.stringify(id)}`,
      securityViolation: true,
    };
  }
  if (!PROJECT_ID_LENGTH_RE.test(id) || !PROJECT_ID_SLUG_RE.test(id)) {
    return {
      valid: false,
      reason: `${label} must match /^[a-z0-9][a-z0-9-]{1,62}$/ with no trailing or consecutive hyphens: ${JSON.stringify(id)}`,
      securityViolation: false,
    };
  }
  if (path.basename(id) !== id) {
    return { valid: false, reason: `${label} must be a bare path segment`, securityViolation: true };
  }
  return { valid: true };
}

/**
 * Safely resolve a relative path strictly inside baseDir.
 * Throws an Error with code="PATH_ESCAPE" if the target escapes baseDir.
 */
export function safeJoinUnder(baseDir, relPath) {
  if (typeof relPath !== "string" || relPath.trim().length === 0) {
    const err = new Error("Relative path must be a non-empty string");
    err.code = "INVALID_PATH";
    throw err;
  }
  if (path.isAbsolute(relPath) || relPath.includes("\0")) {
    const err = new Error(`Path must be relative and safe: ${relPath}`);
    err.code = "PATH_ESCAPE";
    throw err;
  }
  const absBase = path.resolve(baseDir);
  const absTarget = path.resolve(absBase, relPath);
  const rel = path.relative(absBase, absTarget);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    const err = new Error(`Path escapes allowed root: ${relPath}`);
    err.code = "PATH_ESCAPE";
    throw err;
  }
  return {
    absPath: absTarget,
    relPath: rel.split(path.sep).join("/"),
  };
}

/**
 * Deterministic CLI argument parser without shell expansion.
 * Accepts boolean flags via `booleanFlags` Set so they don't consume the next arg.
 */
export function parseCliArgs(argv, booleanFlags = new Set()) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--") {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    if (token.startsWith("--")) {
      const eqIdx = token.indexOf("=");
      if (eqIdx !== -1) {
        const key = token.slice(2, eqIdx);
        const val = token.slice(eqIdx + 1);
        flags[key] = booleanFlags.has(key) ? val !== "false" && val !== "0" : val;
      } else {
        const key = token.slice(2);
        if (booleanFlags.has(key)) {
          flags[key] = true;
        } else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
          flags[key] = argv[i + 1];
          i += 1;
        } else {
          // Handle case where value itself starts with "-" (like negative numbers) or missing value
          if (i + 1 < argv.length && /^-\d/.test(argv[i + 1])) {
            flags[key] = argv[i + 1];
            i += 1;
          } else {
            flags[key] = true;
          }
        }
      }
    } else {
      positionals.push(token);
    }
  }
  return { positionals, flags };
}

/**
 * Parse a list CLI flag that can be either a JSON array string or a comma-separated string.
 */
export function parseListArg(raw) {
  if (raw === undefined || raw === null || raw === false || raw === true) {
    return [];
  }
  const str = String(raw).trim();
  if (str.length === 0) {
    return [];
  }
  if (str.startsWith("[")) {
    const parsed = JSON.parse(str);
    if (!Array.isArray(parsed)) {
      throw new Error(`Expected JSON array, received: ${typeof parsed}`);
    }
    return parsed.map((item) => String(item).trim()).filter((item) => item.length > 0);
  }
  return str
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/**
 * Load all Draft-07 schemas under studio/schemas/ into a strict Ajv 6 instance.
 */
export function createStudioAjv(studioRoot) {
  const schemasDir = path.join(studioRoot, "studio", "schemas");
  const ajv = new Ajv({
    allErrors: true,
    jsonPointers: true,
    format: "full",
    unknownFormats: true,
  });
  if (!fs.existsSync(schemasDir)) {
    throw new Error(`Schemas directory not found: ${schemasDir}`);
  }
  const files = fs
    .readdirSync(schemasDir)
    .filter((f) => f.endsWith(".schema.json"))
    .sort();
  for (const filename of files) {
    const schema = JSON.parse(fs.readFileSync(path.join(schemasDir, filename), "utf8"));
    ajv.addSchema(schema);
  }
  return ajv;
}

/**
 * Validate data against a schema loaded in Ajv.
 */
export function validateWithSchema(ajv, schemaId, data) {
  const validate = ajv.getSchema(schemaId);
  if (!validate) {
    throw new Error(`Schema not registered in Ajv: ${schemaId}`);
  }
  const valid = Boolean(validate(data));
  return {
    valid,
    errors: valid
      ? []
      : (validate.errors || []).map((e) => `${e.dataPath || "/"} ${e.message}`),
  };
}

export function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

/**
 * Write text atomically via sibling temp file + rename.
 */
export function atomicWriteText(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpName = `.${path.basename(filePath)}.tmp-${process.pid}-${crypto.randomBytes(6).toString("hex")}`;
  const tmpPath = path.join(dir, tmpName);
  try {
    fs.writeFileSync(tmpPath, content, "utf8");
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore cleanup error
    }
    throw err;
  }
}

export function atomicWriteJson(filePath, data) {
  atomicWriteText(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

/**
 * Compute streaming SHA256 hex digest of a file (handles large files safely).
 */
export function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(filePath, "r");
  const buf = Buffer.allocUnsafe(1024 * 1024);
  try {
    let bytesRead = 0;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(bytesRead === buf.length ? buf : buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest("hex");
}

/**
 * Scan a text string for secret patterns.
 * Returns array of { pattern, line } matches (never exposes raw secret content).
 */
export function scanTextForSecrets(text) {
  if (typeof text !== "string" || text.length === 0) return [];
  const findings = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    for (const { name, regex } of SECRET_PATTERNS) {
      if (regex.test(line)) {
        findings.push({ pattern: name, line: i + 1 });
      }
    }
  }
  return findings;
}

/**
 * Recursively walk all regular files under a directory.
 */
export function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results.sort();
}

/**
 * Detect self-dependencies or cycles in a task array.
 * Returns { valid: boolean, selfDependencies: string[], cycles: string[][] }.
 */
export function checkTaskGraphAcyclic(tasks) {
  const selfDependencies = [];
  const adj = new Map();
  for (const task of tasks) {
    const deps = Array.isArray(task.dependencies) ? task.dependencies : [];
    adj.set(task.task_id, deps);
    if (deps.includes(task.task_id)) {
      selfDependencies.push(task.task_id);
    }
  }

  // 0 = unvisited, 1 = visiting, 2 = visited
  const state = new Map();
  const stack = [];
  const cycles = [];

  function dfs(node) {
    state.set(node, 1);
    stack.push(node);
    const deps = adj.get(node) || [];
    for (const dep of deps) {
      if (!adj.has(dep)) continue;
      const depState = state.get(dep) || 0;
      if (depState === 1) {
        const idx = stack.indexOf(dep);
        cycles.push([...stack.slice(idx), dep]);
      } else if (depState === 0) {
        dfs(dep);
      }
    }
    stack.pop();
    state.set(node, 2);
  }

  for (const task of tasks) {
    if ((state.get(task.task_id) || 0) === 0) {
      dfs(task.task_id);
    }
  }

  return {
    valid: selfDependencies.length === 0 && cycles.length === 0,
    selfDependencies,
    cycles,
  };
}

/**
 * Emit CLI result cleanly: machine-parseable JSON to stdout when --json is set,
 * or human-readable output otherwise. Sets process.exitCode.
 */
export function emitResult(payload, { json = false, exitCode = 0, humanMessage = null } = {}) {
  if (json) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    const text =
      humanMessage ||
      (payload.ok
        ? payload.message || JSON.stringify(payload, null, 2)
        : `Error [${payload.code || "ERROR"}]: ${payload.error || "Unknown error"}`);
    if (exitCode === 0) {
      process.stdout.write(`${text}\n`);
    } else {
      process.stderr.write(`${text}\n`);
    }
  }
  process.exitCode = exitCode;
}

export function nowIsoUtc() {
  return new Date().toISOString();
}

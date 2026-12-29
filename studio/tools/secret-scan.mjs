#!/usr/bin/env node
/**
 * secret-scan.mjs — Pre-release privacy, client-leak, and secret scanner for Pixel Agent Studio.
 * Usage:
 *   node studio/tools/secret-scan.mjs [--staged] [--json]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const STAGED = process.argv.includes("--staged");
const JSON_OUT = process.argv.includes("--json");

const IGNORE_DIRS = new Set([".git", "node_modules", "__pycache__"]);
const SELF_FILE = "studio/tools/secret-scan.mjs";
const TEXT_EXTS = new Set([
  ".md", ".json", ".mjs", ".js", ".ts", ".tsx", ".py", ".sh", ".ps1",
  ".yml", ".yaml", ".csv", ".txt", ".html", ".css", ".toml", ".cfg", ".example", ""
]);

const FORBIDDEN_PATHS = [
  { name: "SQLite database file", regex: /\.sqlite(?:3)?(?:-wal|-shm)?$/i },
  { name: "Real .env file", regex: /(?:^|\/)\.env(?:\.(?!example$).+)?$/i },
  { name: "Whisper model binary", regex: /ggml-.*\.bin$/i },
  { name: "Private key file", regex: /\.(?:pem|key|p12|pfx)$/i },
  { name: "node_modules directory", regex: /(?:^|\/)node_modules(?:\/|$)/ },
  { name: "Virtualenv directory", regex: /(?:^|\/)(?:\.venv|venv)(?:\/|$)/ },
];

const CONTENT_RULES = [
  { name: "OpenAI-style key", regex: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: "GitHub PAT", regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{16,}\b/ },
  { name: "GitHub fine-grained PAT", regex: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "Google API key", regex: /\bAIza[0-9A-Za-z\-_]{20,}\b/ },
  { name: "AWS Access Key", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "Private key block", regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/ },
  { name: "Bearer token literal", regex: /\bBearer\s+[A-Za-z0-9._\-+/=]{20,}/i },
  { name: "Inline secret assignment", regex: /(?:\b|[A-Za-z0-9_]*_)(?:API_KEY|SECRET_KEY|ACCESS_TOKEN|AUTH_TOKEN|PRIVATE_TOKEN|PASSWORD|COOKIE)\s*=\s*["']?(?!your_|replace_|example|change_me|\$\{|\<)[^\s"'`#]{8,}/i },
  { name: "Personal/private machine path", regex: /\/home\/antigravity|\/Users\/[A-Za-z0-9._-]+\/|[A-Za-z]:\\Users\\[A-Za-z0-9._-]+\\/ },
  { name: "Private client/brand leak", regex: /\b(?:momo|heo[- ]?dat|shopee)\b|heo\s*đất/i },
  { name: "Non-noreply email address", regex: /\b[A-Za-z0-9._%+-]+@(?!users\.noreply\.github\.com\b|example\.com\b|example\.org\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/i },
];

// Exclude legitimate placeholder words in docs/config/templates
const ALLOWLIST_SNIPPETS = [
  /your_email@example\.com/i,
  /\.env\.example/i,
  /users\.noreply\.github\.com/i,
];

function collectFiles() {
  if (STAGED) {
    const out = execFileSync("git", ["diff", "--cached", "--name-only", "--diff-filter=ACMR"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    return out.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  }
  const files = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (IGNORE_DIRS.has(ent.name)) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile()) files.push(path.relative(ROOT, full).replace(/\\/g, "/"));
    }
  }
  walk(ROOT);
  return files.sort();
}

function main() {
  const files = collectFiles();
  const findings = [];

  for (const rel of files) {
    for (const rule of FORBIDDEN_PATHS) {
      if (rule.regex.test(rel)) {
        findings.push({ file: rel, line: 0, rule: rule.name, kind: "forbidden_path" });
      }
    }
    if (rel === SELF_FILE) continue;
    const ext = path.extname(rel).toLowerCase();
    const base = path.basename(rel);
    if (!TEXT_EXTS.has(ext) && base !== "LICENSE" && base !== ".gitignore" && base !== ".env.example") continue;

    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs) || fs.statSync(abs).size > 2 * 1024 * 1024) continue;
    let text;
    try {
      text = fs.readFileSync(abs, "utf8");
    } catch {
      continue;
    }
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (ALLOWLIST_SNIPPETS.some((rx) => rx.test(line))) continue;
      for (const rule of CONTENT_RULES) {
        if (rule.regex.test(line)) {
          // Never print matched secret value!
          findings.push({ file: rel, line: i + 1, rule: rule.name, kind: "content_match" });
        }
      }
    }
  }

  const result = {
    ok: findings.length === 0,
    mode: STAGED ? "staged" : "workspace",
    files_scanned: files.length,
    finding_count: findings.length,
    findings,
  };

  if (JSON_OUT) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(`PASS: scanned ${result.files_scanned} files (${result.mode}), 0 findings.`);
  } else {
    console.error(`FAIL: ${result.finding_count} finding(s) across ${result.files_scanned} files:`);
    for (const f of findings.slice(0, 50)) {
      console.error(`  - ${f.file}:${f.line} [${f.rule}]`);
    }
  }
  process.exit(result.ok ? 0 : 1);
}

main();

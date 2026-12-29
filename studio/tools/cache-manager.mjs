#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {
  CACHE_NAMESPACES,
  atomicWriteJson,
  emitResult,
  nowIsoUtc,
  parseCliArgs,
  readJsonFile,
  resolveStudioRoot,
  sha256File,
  validateSlugId,
} from "./lib/studio-common.mjs";

const STUDIO_ROOT = resolveStudioRoot(import.meta.url, "../..");
const BOOLEAN_FLAGS = new Set(["json", "strict", "help"]);

function resolveCacheDir(flags) {
  if (typeof flags["cache-dir"] === "string" && flags["cache-dir"].trim().length > 0) {
    return { ok: true, cacheDir: path.resolve(flags["cache-dir"].trim()) };
  }
  if (typeof flags.project === "string" && flags.project.trim().length > 0) {
    const projectId = flags.project.trim();
    const check = validateSlugId(projectId, "--project");
    if (!check.valid) {
      return {
        ok: false,
        exitCode: check.securityViolation ? 2 : 1,
        code: check.securityViolation ? "INVALID_PROJECT_ID_SECURITY" : "INVALID_PROJECT_ID",
        error: check.reason,
      };
    }
    return { ok: true, cacheDir: path.join(STUDIO_ROOT, "projects", projectId, ".cache") };
  }
  return { ok: true, cacheDir: path.join(STUDIO_ROOT, "studio", "memory", ".cache") };
}

function canonicalKey(absFilePath) {
  const rel = path.relative(STUDIO_ROOT, absFilePath);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) {
    return rel.split(path.sep).join("/");
  }
  return absFilePath;
}

function resolveInputFile(rawFile) {
  if (typeof rawFile !== "string" || rawFile.trim().length === 0) {
    return { ok: false, code: "MISSING_FILE", error: "--file <path> is required" };
  }
  const absPath = path.resolve(rawFile.trim());
  if (!fs.existsSync(absPath)) {
    return { ok: false, code: "FILE_NOT_FOUND", error: `File not found: ${absPath}` };
  }
  const stat = fs.statSync(absPath);
  if (!stat.isFile()) {
    return { ok: false, code: "NOT_A_FILE", error: `Path is not a regular file: ${absPath}` };
  }
  return { ok: true, absPath, stat };
}

function validateNamespace(rawNs) {
  const ns = typeof rawNs === "string" ? rawNs.trim() : "";
  if (!CACHE_NAMESPACES.includes(ns)) {
    return {
      ok: false,
      code: "INVALID_NAMESPACE",
      error: `--namespace must be one of: ${CACHE_NAMESPACES.join(", ")}`,
    };
  }
  return { ok: true, namespace: ns };
}

function loadIndex(indexPath, namespace) {
  if (!fs.existsSync(indexPath)) {
    return {
      exists: false,
      data: {
        schema_version: "1.0.0",
        namespace,
        updated_at: nowIsoUtc(),
        entries: {},
      },
    };
  }
  const parsed = readJsonFile(indexPath);
  return {
    exists: true,
    data: {
      schema_version: parsed.schema_version || "1.0.0",
      namespace,
      updated_at: parsed.updated_at || nowIsoUtc(),
      entries: parsed.entries && typeof parsed.entries === "object" ? parsed.entries : {},
    },
  };
}

function cmdHash({ flags, json }) {
  const fileRes = resolveInputFile(flags.file);
  if (!fileRes.ok) {
    emitResult({ ok: false, code: fileRes.code, error: fileRes.error }, { json, exitCode: 1 });
    return;
  }
  const sha256 = sha256File(fileRes.absPath);
  emitResult(
    {
      ok: true,
      path: fileRes.absPath,
      sha256,
      size: fileRes.stat.size,
      mtimeMs: fileRes.stat.mtimeMs,
    },
    { json, exitCode: 0, humanMessage: `${sha256}  ${fileRes.absPath} (${fileRes.stat.size} bytes)` }
  );
}

function cmdSet({ flags, json }) {
  const nsRes = validateNamespace(flags.namespace);
  if (!nsRes.ok) {
    emitResult({ ok: false, code: nsRes.code, error: nsRes.error }, { json, exitCode: 1 });
    return;
  }
  const cacheDirRes = resolveCacheDir(flags);
  if (!cacheDirRes.ok) {
    emitResult({ ok: false, code: cacheDirRes.code, error: cacheDirRes.error }, { json, exitCode: cacheDirRes.exitCode });
    return;
  }
  const fileRes = resolveInputFile(flags.file);
  if (!fileRes.ok) {
    emitResult({ ok: false, code: fileRes.code, error: fileRes.error }, { json, exitCode: 1 });
    return;
  }

  const rawArtifact = typeof flags.artifact === "string" ? flags.artifact.trim() : "";
  if (!rawArtifact) {
    emitResult({ ok: false, code: "MISSING_ARTIFACT", error: "--artifact <artifact-path> is required" }, { json, exitCode: 1 });
    return;
  }
  const artifactAbs = path.resolve(rawArtifact);
  if (!fs.existsSync(artifactAbs) || !fs.statSync(artifactAbs).isFile()) {
    emitResult(
      { ok: false, code: "ARTIFACT_NOT_FOUND", error: `Artifact file not found: ${artifactAbs}` },
      { json, exitCode: 1 }
    );
    return;
  }

  const indexPath = path.join(cacheDirRes.cacheDir, `${nsRes.namespace}.json`);
  const { data } = loadIndex(indexPath, nsRes.namespace);
  const key = canonicalKey(fileRes.absPath);
  const now = nowIsoUtc();
  const sha256 = sha256File(fileRes.absPath);
  const artifactSha256 = sha256File(artifactAbs);

  const entry = {
    file_path: key,
    sha256,
    size: fileRes.stat.size,
    mtimeMs: fileRes.stat.mtimeMs,
    artifact_path: artifactAbs,
    artifact_sha256: artifactSha256,
    cached_at: now,
  };

  data.entries[key] = entry;
  data.updated_at = now;
  atomicWriteJson(indexPath, data);

  emitResult(
    {
      ok: true,
      namespace: nsRes.namespace,
      index_path: indexPath,
      entry,
    },
    { json, exitCode: 0, humanMessage: `Cached [${nsRes.namespace}] '${key}' -> '${artifactAbs}'` }
  );
}

function cmdCheckOrGet({ flags, json }) {
  const nsRes = validateNamespace(flags.namespace);
  if (!nsRes.ok) {
    emitResult({ ok: false, code: nsRes.code, error: nsRes.error }, { json, exitCode: 1 });
    return;
  }
  const cacheDirRes = resolveCacheDir(flags);
  if (!cacheDirRes.ok) {
    emitResult({ ok: false, code: cacheDirRes.code, error: cacheDirRes.error }, { json, exitCode: cacheDirRes.exitCode });
    return;
  }
  const fileRes = resolveInputFile(flags.file);
  if (!fileRes.ok) {
    emitResult({ ok: false, hit: false, code: fileRes.code, error: fileRes.error }, { json, exitCode: 1 });
    return;
  }

  const strict = Boolean(flags.strict);
  const indexPath = path.join(cacheDirRes.cacheDir, `${nsRes.namespace}.json`);
  const { exists, data } = loadIndex(indexPath, nsRes.namespace);
  const key = canonicalKey(fileRes.absPath);
  const currentSha256 = sha256File(fileRes.absPath);

  if (!exists || !data.entries[key]) {
    emitResult(
      {
        ok: true,
        hit: false,
        reason: exists ? "ENTRY_NOT_FOUND" : "CACHE_INDEX_MISSING",
        namespace: nsRes.namespace,
        file_path: key,
        current: { sha256: currentSha256, size: fileRes.stat.size, mtimeMs: fileRes.stat.mtimeMs },
      },
      { json, exitCode: strict ? 1 : 0, humanMessage: `CACHE MISS [${nsRes.namespace}] '${key}'` }
    );
    return;
  }

  const entry = data.entries[key];
  if (entry.size !== fileRes.stat.size || entry.sha256 !== currentSha256) {
    emitResult(
      {
        ok: true,
        hit: false,
        reason: "CONTENT_CHANGED",
        namespace: nsRes.namespace,
        file_path: key,
        cached: { sha256: entry.sha256, size: entry.size, mtimeMs: entry.mtimeMs },
        current: { sha256: currentSha256, size: fileRes.stat.size, mtimeMs: fileRes.stat.mtimeMs },
      },
      { json, exitCode: strict ? 1 : 0, humanMessage: `CACHE MISS (content changed) [${nsRes.namespace}] '${key}'` }
    );
    return;
  }

  if (!entry.artifact_path || !fs.existsSync(entry.artifact_path) || !fs.statSync(entry.artifact_path).isFile()) {
    emitResult(
      {
        ok: true,
        hit: false,
        reason: "ARTIFACT_MISSING",
        namespace: nsRes.namespace,
        file_path: key,
        artifact_path: entry.artifact_path || null,
      },
      { json, exitCode: strict ? 1 : 0, humanMessage: `CACHE MISS (artifact missing) [${nsRes.namespace}] '${key}'` }
    );
    return;
  }

  if (entry.artifact_sha256) {
    const currentArtifactSha = sha256File(entry.artifact_path);
    if (currentArtifactSha !== entry.artifact_sha256) {
      emitResult(
        {
          ok: true,
          hit: false,
          reason: "ARTIFACT_MODIFIED",
          namespace: nsRes.namespace,
          file_path: key,
          artifact_path: entry.artifact_path,
        },
        { json, exitCode: strict ? 1 : 0, humanMessage: `CACHE MISS (artifact modified) [${nsRes.namespace}] '${key}'` }
      );
      return;
    }
  }

  emitResult(
    {
      ok: true,
      hit: true,
      namespace: nsRes.namespace,
      file_path: key,
      artifact_path: entry.artifact_path,
      sha256: entry.sha256,
      size: entry.size,
      mtimeMs: entry.mtimeMs,
      mtime_changed: entry.mtimeMs !== fileRes.stat.mtimeMs,
      cached_at: entry.cached_at,
    },
    { json, exitCode: 0, humanMessage: `CACHE HIT [${nsRes.namespace}] '${key}' -> '${entry.artifact_path}'` }
  );
}

function main() {
  const { positionals, flags } = parseCliArgs(process.argv.slice(2), BOOLEAN_FLAGS);
  const subcommand = positionals[0] || "";
  const json = Boolean(flags.json);

  if (flags.help || !subcommand) {
    emitResult(
      {
        ok: Boolean(flags.help),
        code: flags.help ? undefined : "MISSING_SUBCOMMAND",
        error: flags.help ? undefined : "Subcommand required: hash|get|set|check",
        usage:
          "node studio/tools/cache-manager.mjs <hash|get|set|check> [--namespace <footage|transcript|style>] --file <path> [--artifact <path>] [--project <id>] [--cache-dir <dir>] [--strict] [--json]",
      },
      { json, exitCode: flags.help ? 0 : 1 }
    );
    return;
  }

  try {
    switch (subcommand) {
      case "hash":
        cmdHash({ flags, json });
        break;
      case "set":
        cmdSet({ flags, json });
        break;
      case "check":
      case "get":
        cmdCheckOrGet({ flags, json });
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

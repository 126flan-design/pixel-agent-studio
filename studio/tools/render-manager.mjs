#!/usr/bin/env node
/**
 * render-manager.mjs — Safe Remotion render wrapper with:
 * - Protected path guard (never overwrites demo.mp4 / style-driven-test.mp4 / test.mp4)
 * - Atomic single-render lockfile (maxHeavyRenders=1, stale PID recovery, clean SIGTERM release)
 * - Pre-render checkpoint hook & FFprobe verification -> render-report.json
 */
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  atomicWriteJson,
  createStudioAjv,
  emitResult,
  nowIsoUtc,
  parseCliArgs,
  readJsonFile,
  resolveStudioRoot,
  sha256File,
  validateSlugId,
  validateWithSchema,
} from "./lib/studio-common.mjs";

const STUDIO_ROOT = resolveStudioRoot(import.meta.url, "../..");
const BOOLEAN_FLAGS = new Set(["json", "help"]);
const VALID_MODES = new Set(["rough-cut", "preview", "final"]);

function resolveMediaBin(name, studioRoot) {
  const exe = process.platform === "win32" ? `${name}.exe` : name;
  const remDir = path.join(studioRoot, "node_modules", "@remotion");
  if (fs.existsSync(remDir)) {
    for (const ent of fs.readdirSync(remDir)) {
      if (ent.startsWith("compositor-")) {
        const cand = path.join(remDir, ent, exe);
        if (fs.existsSync(cand)) return cand;
      }
    }
  }
  return exe;
}

function loadProtectedAbsPaths() {
  const set = new Set();
  const defaults = [
    "out/previews/demo.mp4",
    "out/previews/style-driven-test.mp4",
    "out/test.mp4",
    "styles/sample-style",
    "skills/transcribe-vietnamese",
    "skills/reverse-engineer-style",
    "skills/style-driven-production",
    "whisper.cpp/ggml-small.bin",
    "whisper.cpp/samples/jfk.wav",
    "VIDEO_STYLE_GUIDE.md",
  ];
  for (const rel of defaults) set.add(path.resolve(STUDIO_ROOT, rel));

  const cfgPath = path.join(STUDIO_ROOT, "studio", "config", "studio.config.json");
  if (fs.existsSync(cfgPath)) {
    try {
      const cfg = readJsonFile(cfgPath);
      for (const rel of cfg.protectedPaths || []) {
        set.add(path.resolve(STUDIO_ROOT, rel));
      }
    } catch {
      // ignore
    }
  }
  const basePath = path.join(STUDIO_ROOT, "studio", "config", "protected-baselines.json");
  if (fs.existsSync(basePath)) {
    try {
      const bm = readJsonFile(basePath);
      for (const rel of Object.keys(bm.files || {})) {
        set.add(path.resolve(STUDIO_ROOT, rel));
      }
    } catch {
      // ignore
    }
  }
  return [...set];
}

function isProtectedOutput(outAbs, protectedAbsList) {
  const normOut = path.resolve(outAbs);
  for (const prot of protectedAbsList) {
    if (normOut === prot || normOut.startsWith(`${prot}${path.sep}`)) {
      return prot;
    }
  }
  return null;
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function acquireLock(lockPath, label) {
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const fd = fs.openSync(lockPath, "wx");
      fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, label, acquired_at: nowIsoUtc() }), "utf8");
      fs.closeSync(fd);
      return { ok: true };
    } catch (err) {
      if (err?.code === "EEXIST") {
        try {
          const info = JSON.parse(fs.readFileSync(lockPath, "utf8"));
          if (info?.pid && !isPidAlive(Number(info.pid))) {
            fs.unlinkSync(lockPath);
            continue;
          }
          return { ok: false, holder: info };
        } catch {
          return { ok: false, holder: null };
        }
      }
      throw err;
    }
  }
  return { ok: false, holder: null };
}

function releaseLock(lockPath) {
  try {
    if (fs.existsSync(lockPath)) {
      const info = JSON.parse(fs.readFileSync(lockPath, "utf8"));
      if (!info?.pid || Number(info.pid) === process.pid) {
        fs.unlinkSync(lockPath);
      }
    }
  } catch {
    // ignore
  }
}

function ffprobeVideo(videoAbs) {
  const probeBin = resolveMediaBin("ffprobe", STUDIO_ROOT);
  if (!fs.existsSync(videoAbs)) {
    return { width: null, height: null, fps: null, duration_sec: null, video_codec: null, pixel_format: null, has_audio: false, audio_codec: null, container: null };
  }
  try {
    const out = execFileSync(
      probeBin,
      ["-v", "error", "-show_format", "-show_streams", "-of", "json", videoAbs],
      { encoding: "utf8", timeout: 30_000, stdio: ["ignore", "pipe", "pipe"] }
    );
    const parsed = JSON.parse(out || "{}");
    const streams = parsed.streams || [];
    const v = streams.find((s) => s.codec_type === "video");
    const a = streams.find((s) => s.codec_type === "audio");
    const rate = v?.avg_frame_rate && v.avg_frame_rate !== "0/0" ? v.avg_frame_rate : v?.r_frame_rate || "30/1";
    const [num, den] = String(rate).split("/").map(Number);
    const fps = den > 0 ? Math.round((num / den) * 1000) / 1000 : null;
    const dur = parsed.format?.duration ? Math.round(Number(parsed.format.duration) * 1000) / 1000 : null;
    return {
      width: v?.width ? Number(v.width) : null,
      height: v?.height ? Number(v.height) : null,
      fps,
      duration_sec: dur,
      video_codec: v?.codec_name || null,
      pixel_format: v?.pix_fmt || null,
      has_audio: Boolean(a),
      audio_codec: a?.codec_name || null,
      container: parsed.format?.format_name || null,
    };
  } catch {
    return { width: null, height: null, fps: null, duration_sec: null, video_codec: null, pixel_format: null, has_audio: false, audio_codec: null, container: null };
  }
}

function runRenderAsync(args, cwd) {
  return new Promise((resolve) => {
    const child = spawn("npx", args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    const onSig = () => {
      try {
        child.kill("SIGTERM");
      } catch {
        // ignore
      }
    };
    process.once("SIGTERM", onSig);
    process.once("SIGINT", onSig);
    child.on("close", (code) => {
      process.removeListener("SIGTERM", onSig);
      process.removeListener("SIGINT", onSig);
      resolve({ status: code ?? 1, stdout, stderr });
    });
    child.on("error", (err) => {
      process.removeListener("SIGTERM", onSig);
      process.removeListener("SIGINT", onSig);
      resolve({ status: 1, stdout, stderr: err.message });
    });
  });
}

async function main() {
  const { flags } = parseCliArgs(process.argv.slice(2), BOOLEAN_FLAGS);
  const json = Boolean(flags.json);

  if (flags.help) {
    emitResult(
      { ok: true, usage: "node studio/tools/render-manager.mjs --project <id> --composition <CompId> --out <mp4> [--mode rough-cut|preview|final] [--props <file>] [--json]" },
      { json, exitCode: 0 }
    );
    return;
  }

  const projectId = typeof flags.project === "string" ? flags.project.trim() : "";
  const idCheck = validateSlugId(projectId, "--project");
  if (!idCheck.valid) {
    emitResult({ ok: false, code: "INVALID_PROJECT_ID", error: idCheck.reason }, { json, exitCode: idCheck.securityViolation ? 2 : 1 });
    return;
  }

  const projectDir = path.join(STUDIO_ROOT, "projects", projectId);
  if (!fs.existsSync(projectDir)) {
    emitResult({ ok: false, code: "PROJECT_NOT_FOUND", error: `Project not found: projects/${projectId}` }, { json, exitCode: 1 });
    return;
  }

  const compId = typeof flags.composition === "string" ? flags.composition.trim() : "";
  if (!compId || !/^[A-Za-z0-9_-]+$/.test(compId)) {
    emitResult({ ok: false, code: "INVALID_COMPOSITION", error: "--composition <CompId> is required (alphanumeric/_/-)" }, { json, exitCode: 1 });
    return;
  }

  const rawOut = typeof flags.out === "string" ? flags.out.trim() : "";
  if (!rawOut) {
    emitResult({ ok: false, code: "MISSING_OUT", error: "--out <mp4> is required" }, { json, exitCode: 1 });
    return;
  }
  const outAbs = path.isAbsolute(rawOut) ? path.resolve(rawOut) : path.resolve(STUDIO_ROOT, rawOut);

  // 1. Protected path guard BEFORE acquiring lock or touching disk
  const protectedList = loadProtectedAbsPaths();
  const hitProtected = isProtectedOutput(outAbs, protectedList);
  if (hitProtected) {
    emitResult(
      {
        ok: false,
        code: "PROTECTED_OUTPUT_REFUSED",
        error: `Refusing to overwrite protected baseline path: ${hitProtected}`,
      },
      { json, exitCode: 2 }
    );
    return;
  }

  const mode = typeof flags.mode === "string" && flags.mode.trim() ? flags.mode.trim() : "preview";
  if (!VALID_MODES.has(mode)) {
    emitResult({ ok: false, code: "INVALID_MODE", error: `--mode must be one of: ${[...VALID_MODES].join(", ")}` }, { json, exitCode: 1 });
    return;
  }

  // 2. Single-render lockfile
  const lockPath = path.join(STUDIO_ROOT, "studio", "memory", ".locks", "render.lock");
  const lock = acquireLock(lockPath, `render:${projectId}:${compId}`);
  if (!lock.ok) {
    emitResult(
      {
        ok: false,
        code: "RENDER_LOCK_HELD",
        error: `Another heavy Remotion render is already running (pid=${lock.holder?.pid ?? "unknown"}). CPU-only cap: maxHeavyRenders=1.`,
      },
      { json, exitCode: 2 }
    );
    return;
  }

  const cleanupAndExit = (sigCode) => {
    releaseLock(lockPath);
    process.exit(sigCode);
  };
  process.once("SIGTERM", () => cleanupAndExit(143));
  process.once("SIGINT", () => cleanupAndExit(130));

  try {
    // 3. Save pre-render checkpoint if task-board exists
    let checkpointPath = null;
    const tbPath = path.join(projectDir, "timeline", "task-board.json");
    const tbCli = path.join(STUDIO_ROOT, "studio", "tools", "task-board.mjs");
    if (fs.existsSync(tbPath) && fs.existsSync(tbCli)) {
      try {
        execFileSync(
          "node",
          [tbCli, "checkpoint", "--project", projectId, "--phase", "6", "--reason", "PRE_RENDER", "--note", `Pre-render ${compId} (${mode})`, "--json"],
          { cwd: STUDIO_ROOT, stdio: "ignore", timeout: 15_000 }
        );
        checkpointPath = `projects/${projectId}/timeline/checkpoint.json`;
      } catch {
        // non-fatal checkpoint warning
      }
    }

    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    const scale = mode === "final" ? 1.0 : 0.5;
    const remotionArgs = [
      "remotion",
      "render",
      compId,
      outAbs,
      "--codec=h264",
      "--pixel-format=yuv420p",
      "--crf=18",
      `--scale=${scale}`,
    ];
    if (typeof flags.props === "string" && flags.props.trim().length > 0) {
      const propsAbs = path.isAbsolute(flags.props.trim()) ? flags.props.trim() : path.resolve(STUDIO_ROOT, flags.props.trim());
      if (!fs.existsSync(propsAbs)) {
        emitResult({ ok: false, code: "PROPS_NOT_FOUND", error: `Props file not found: ${propsAbs}` }, { json, exitCode: 1 });
        return;
      }
      remotionArgs.push(`--props=${propsAbs}`);
    }

    const t0 = Date.now();
    const res = await runRenderAsync(remotionArgs, STUDIO_ROOT);
    const renderSec = Math.round(((Date.now() - t0) / 1000) * 100) / 100;

    const ok = res.status === 0 && fs.existsSync(outAbs) && fs.statSync(outAbs).size > 0;
    const probe = ok
      ? ffprobeVideo(outAbs)
      : { width: null, height: null, fps: null, duration_sec: null, video_codec: null, pixel_format: null, has_audio: false, audio_codec: null, container: null };

    const relOut = path.relative(STUDIO_ROOT, outAbs).startsWith("..")
      ? outAbs
      : path.relative(STUDIO_ROOT, outAbs).split(path.sep).join("/");

    const report = {
      schema_version: "1.0.0",
      project_id: projectId,
      composition_id: compId,
      mode,
      scale,
      status: ok ? "SUCCESS" : "FAILED",
      output_path: relOut,
      sha256: ok ? sha256File(outAbs) : null,
      file_size_bytes: ok ? fs.statSync(outAbs).size : null,
      rendered_at: nowIsoUtc(),
      render_duration_sec: renderSec,
      checkpoint_path: checkpointPath,
      protected_path_checked: true,
      command: `npx ${remotionArgs.join(" ")}`,
      ffprobe: probe,
      errors: ok ? [] : [String(res.stderr || res.stdout || "Remotion render failed").slice(-600)],
    };

    const reportPath = path.join(projectDir, "timeline", "render-report.json");
    const ajv = createStudioAjv(STUDIO_ROOT);
    const val = validateWithSchema(ajv, "render-report.schema.json", report);
    if (val.valid) {
      atomicWriteJson(reportPath, report);
    }

    emitResult(
      {
        ok,
        code: ok ? "RENDER_SUCCESS" : "RENDER_FAILED",
        report_path: `projects/${projectId}/timeline/render-report.json`,
        report,
      },
      {
        json,
        exitCode: ok ? 0 : 1,
        humanMessage: ok
          ? `Rendered ${compId} (${mode}) -> ${relOut} in ${renderSec}s`
          : `Render FAILED for ${compId}: ${report.errors[0]}`,
      }
    );
  } finally {
    releaseLock(lockPath);
  }
}

main();

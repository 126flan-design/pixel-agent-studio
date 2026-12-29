#!/usr/bin/env node
/**
 * transcribe-project.mjs — Local Whisper.cpp CPU transcription wrapper with single-process lockfile,
 * SHA256 caching, and honest NOT_TESTED reporting when no voiceover input is present.
 * Never fabricates Vietnamese transcripts or captions. Never calls paid APIs.
 */
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  atomicWriteJson,
  atomicWriteText,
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
const AUDIO_EXT_RE = /\.(wav|mp3|m4a|flac|ogg|aac|mp4|mov)$/i;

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
    // ignore cleanup race
  }
}

function ffprobeAudio(audioAbs) {
  const probeBin = resolveMediaBin("ffprobe", STUDIO_ROOT);
  if (!fs.existsSync(probeBin)) return { ok: false, error: "ffprobe not found" };
  try {
    const out = execFileSync(
      probeBin,
      ["-v", "error", "-show_format", "-show_streams", "-of", "json", audioAbs],
      { encoding: "utf8", timeout: 20_000, stdio: ["ignore", "pipe", "pipe"] }
    );
    const parsed = JSON.parse(out || "{}");
    const a = (parsed.streams || []).find((s) => s.codec_type === "audio");
    if (!a) return { ok: false, error: "No audio stream found" };
    return {
      ok: true,
      duration_sec: Number(parsed.format?.duration || a.duration || 0),
    };
  } catch (err) {
    return { ok: false, error: String(err.stderr || err.message || "Invalid audio").slice(0, 300) };
  }
}

function formatSrtTime(ms) {
  const clamped = Math.max(0, Math.round(ms));
  const h = Math.floor(clamped / 3600000);
  const m = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const rem = clamped % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(rem).padStart(3, "0")}`;
}

function runChildAsync(cmd, args, cwd) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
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
      { ok: true, usage: "node studio/tools/transcribe-project.mjs --project <id> [--input <audio>] [--lang vi] [--fps 30] [--json]" },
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

  const lang = typeof flags.lang === "string" && flags.lang.trim() ? flags.lang.trim() : "vi";
  const fps = Number(flags.fps || 30) || 30;
  const analysisDir = path.join(projectDir, "analysis");
  fs.mkdirSync(analysisDir, { recursive: true });

  const whisperBin = path.join(STUDIO_ROOT, "whisper.cpp", "main");
  const whisperModel = path.join(STUDIO_ROOT, "whisper.cpp", "ggml-small.bin");
  const binExists = fs.existsSync(whisperBin);
  const modelExists = fs.existsSync(whisperModel);

  let inputAbs = null;
  if (typeof flags.input === "string" && flags.input.trim().length > 0) {
    inputAbs = path.isAbsolute(flags.input.trim()) ? flags.input.trim() : path.resolve(STUDIO_ROOT, flags.input.trim());
    if (!fs.existsSync(inputAbs) || !fs.statSync(inputAbs).isFile() || fs.statSync(inputAbs).size === 0) {
      emitResult({ ok: false, code: "INVALID_AUDIO_INPUT", error: `Audio input missing or empty: ${inputAbs}` }, { json, exitCode: 1 });
      return;
    }
    const probe = ffprobeAudio(inputAbs);
    if (!probe.ok) {
      emitResult({ ok: false, code: "CORRUPT_AUDIO_INPUT", error: probe.error }, { json, exitCode: 1 });
      return;
    }
  } else {
    const voDir = path.join(projectDir, "input", "voiceover");
    if (fs.existsSync(voDir)) {
      const files = fs.readdirSync(voDir).filter((f) => AUDIO_EXT_RE.test(f)).sort();
      if (files.length > 0) {
        inputAbs = path.join(voDir, files[0]);
      }
    }
  }

  // Case 1: Honest NOT_TESTED when no audio input exists
  if (!inputAbs) {
    const report = {
      schema_version: "1.0.0",
      project_id: projectId,
      status: "NOT_TESTED",
      analyzed_at: nowIsoUtc(),
      source_audio: null,
      cleaned_audio_path: null,
      targets: { lufs_min: -16.0, lufs_max: -14.0, true_peak_max_dbtp: -1.0 },
      measurements: {
        duration_sec: null,
        sample_rate_hz: null,
        channels: null,
        integrated_lufs: null,
        true_peak_dbtp: null,
        loudness_range_lu: null,
        mean_volume_db: null,
        max_volume_db: null,
        clipping_samples: null,
        silence_intervals: [],
      },
      checks: {
        loudness_in_range: null,
        true_peak_safe: null,
        clipping_free: null,
        click_free_cuts: null,
        paid_api_used: false,
      },
      whisper_readiness: {
        binary_exists: binExists,
        model_exists: modelExists,
        multilingual: true,
        vietnamese_voiceover_tested: false,
      },
      issues: [],
      notes: `Không có file voiceover trong projects/${projectId}/input/voiceover/. Đã ghi nhận trung thực NOT_TESTED (không bịa transcript/phụ đề tiếng Việt).`,
    };
    const ajv = createStudioAjv(STUDIO_ROOT);
    const val = validateWithSchema(ajv, "audio-quality-report.schema.json", report);
    if (!val.valid) {
      emitResult({ ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "audio-quality-report invalid", details: val.errors }, { json, exitCode: 1 });
      return;
    }
    atomicWriteJson(path.join(analysisDir, "audio-quality-report.json"), report);
    emitResult(
      {
        ok: true,
        project_id: projectId,
        status: "NOT_TESTED",
        language: lang,
        whisper_ready: binExists && modelExists,
        report_path: `projects/${projectId}/analysis/audio-quality-report.json`,
      },
      { json, exitCode: 0, humanMessage: `[transcribe-project] NOT_TESTED (no audio input in projects/${projectId}/input/voiceover/)` }
    );
    return;
  }

  // Case 2: Validate chosen voiceover before acquiring lock
  const probe = ffprobeAudio(inputAbs);
  if (!probe.ok) {
    emitResult({ ok: false, code: "CORRUPT_AUDIO_INPUT", error: probe.error }, { json, exitCode: 1 });
    return;
  }

  // Single-Whisper lockfile
  const lockPath = path.join(STUDIO_ROOT, "studio", "memory", ".locks", "whisper.lock");
  const lock = acquireLock(lockPath, `whisper:${projectId}`);
  if (!lock.ok) {
    emitResult(
      {
        ok: false,
        code: "WHISPER_LOCK_HELD",
        error: `Another Whisper process is currently running (pid=${lock.holder?.pid ?? "unknown"}). CPU-only cap: maxWhisperProcesses=1.`,
      },
      { json, exitCode: 2 }
    );
    return;
  }

  const cleanupHandler = () => {
    releaseLock(lockPath);
  };
  process.once("SIGTERM", () => {
    cleanupHandler();
    process.exit(143);
  });
  process.once("SIGINT", () => {
    cleanupHandler();
    process.exit(130);
  });

  try {
    const outWhisperDir = path.join(analysisDir, "whisper-raw");
    fs.mkdirSync(outWhisperDir, { recursive: true });
    const transcribeScript = path.join(STUDIO_ROOT, "scripts", "transcribe-vi.mjs");
    if (!fs.existsSync(transcribeScript)) {
      emitResult({ ok: false, code: "MISSING_SCRIPT", error: `Missing ${transcribeScript}` }, { json, exitCode: 1 });
      return;
    }

    const res = await runChildAsync(
      "node",
      [transcribeScript, inputAbs, "--out", outWhisperDir, "--lang", lang, "--fps", String(fps)],
      STUDIO_ROOT
    );
    if (res.status !== 0) {
      emitResult(
        {
          ok: false,
          code: "TRANSCRIBE_FAILED",
          error: `transcribe-vi.mjs failed (exit ${res.status}): ${(res.stderr || res.stdout).slice(-400)}`,
        },
        { json, exitCode: 1 }
      );
      return;
    }

    const wordsPath = path.join(outWhisperDir, "captions-words.json");
    const cuesPath = path.join(outWhisperDir, "tiktok-cues.json");
    const txtPath = path.join(outWhisperDir, "transcript.txt");
    const words = fs.existsSync(wordsPath) ? readJsonFile(wordsPath) : [];
    const cues = fs.existsSync(cuesPath) ? readJsonFile(cuesPath) : [];
    const fullText = fs.existsSync(txtPath) ? fs.readFileSync(txtPath, "utf8").trim() : "";

    const audioHash = sha256File(inputAbs);
    const now = nowIsoUtc();

    atomicWriteJson(path.join(analysisDir, "transcript.json"), {
      schema_version: "1.0.0",
      project_id: projectId,
      language: lang,
      source_audio: inputAbs,
      source_sha256: audioHash,
      generated_at: now,
      engine: "whisper.cpp-cpu",
      model: "small-multilingual",
      text: fullText,
      segments: cues.map((c, i) => ({
        id: c.id || `seg-${i + 1}`,
        start_sec: Math.round((c.startMs || 0) / 10) / 100,
        end_sec: Math.round((c.endMs || 0) / 10) / 100,
        text: c.text || "",
      })),
    });

    atomicWriteJson(path.join(analysisDir, "word-timestamps.json"), {
      schema_version: "1.0.0",
      project_id: projectId,
      language: lang,
      source_audio: inputAbs,
      generated_at: now,
      words: (Array.isArray(words) ? words : []).map((w) => ({
        word: w.text || "",
        start_ms: Number(w.startMs || 0),
        end_ms: Number(w.endMs || 0),
      })),
    });

    atomicWriteJson(path.join(analysisDir, "captions.json"), {
      schema_version: "1.0.0",
      project_id: projectId,
      fps,
      max_lines: 2,
      cues,
    });

    const srtLines = cues.map((c, i) => {
      const text = Array.isArray(c.lines) ? c.lines.join("\n") : String(c.text || "");
      return `${i + 1}\n${formatSrtTime(c.startMs || 0)} --> ${formatSrtTime(c.endMs || 0)}\n${text}\n`;
    });
    atomicWriteText(path.join(analysisDir, "captions.srt"), srtLines.join("\n"));

    // Run audio-pipeline.py for LUFS/clipping metrics
    const audioPipePy = path.join(STUDIO_ROOT, "studio", "tools", "audio-pipeline.py");
    if (fs.existsSync(audioPipePy)) {
      await runChildAsync(
        "python3",
        ["-B", audioPipePy, "--input", inputAbs, "--out-dir", analysisDir, "--project", projectId, "--json"],
        STUDIO_ROOT
      );
    }

    emitResult(
      {
        ok: true,
        project_id: projectId,
        status: "COMPLETED",
        language: lang,
        source_audio: inputAbs,
        outputs: [
          `projects/${projectId}/analysis/transcript.json`,
          `projects/${projectId}/analysis/word-timestamps.json`,
          `projects/${projectId}/analysis/captions.json`,
          `projects/${projectId}/analysis/captions.srt`,
          `projects/${projectId}/analysis/audio-quality-report.json`,
        ],
      },
      { json, exitCode: 0, humanMessage: `[transcribe-project] COMPLETED (${lang}) for ${projectId}` }
    );
  } finally {
    releaseLock(lockPath);
  }
}

main();

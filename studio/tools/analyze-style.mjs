#!/usr/bin/env node
/**
 * analyze-style.mjs — Offline reference video style analyzer wrapper.
 * Wraps scripts/analyze-reference.py with SHA256 caching, strict protected-preset guards,
 * zero shell interpolation (execFileSync array args), and schema-valid reference-analysis.json.
 */
import { execFileSync } from "node:child_process";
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
const BOOLEAN_FLAGS = new Set(["save-preset", "json", "help"]);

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

function loadProtectedSlugs() {
  const set = new Set(["sample-style"]);
  const cfgPath = path.join(STUDIO_ROOT, "studio", "config", "studio.config.json");
  if (fs.existsSync(cfgPath)) {
    try {
      const cfg = readJsonFile(cfgPath);
      for (const p of cfg.protectedPaths || []) {
        const norm = String(p).replace(/\\/g, "/").replace(/\/+$/, "");
        if (norm.startsWith("styles/")) {
          const slug = norm.slice("styles/".length).split("/")[0];
          if (slug) set.add(slug);
        }
      }
    } catch {
      // keep default protected slug
    }
  }
  return set;
}

function ffprobeVideo(videoAbs) {
  const probeBin = resolveMediaBin("ffprobe", STUDIO_ROOT);
  if (!fs.existsSync(probeBin)) {
    return { ok: false, error: "Remotion ffprobe binary not found" };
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
    if (!v) return { ok: false, error: "No video stream in input file" };
    const rate = v.avg_frame_rate && v.avg_frame_rate !== "0/0" ? v.avg_frame_rate : v.r_frame_rate || "30/1";
    const [num, den] = String(rate).split("/").map(Number);
    const fps = den > 0 ? Math.round((num / den) * 1000) / 1000 : 30;
    const dur = Number(parsed.format?.duration || v.duration || 0);
    if (!Number.isFinite(dur) || dur <= 0) {
      return { ok: false, error: "Video duration is zero or invalid" };
    }
    return {
      ok: true,
      width: Number(v.width || 1080),
      height: Number(v.height || 1920),
      fps,
      duration_sec: Math.round(dur * 1000) / 1000,
      has_audio: Boolean(a),
    };
  } catch (err) {
    return { ok: false, error: String(err.stderr || err.message || "ffprobe failed").slice(0, 300) };
  }
}

function buildReferenceAnalysis(projectId, slug, videoPathStr, videoHash, probe, styleData, contactSheets) {
  const pacing = styleData.pacing || styleData.shotAnalysis || {};
  const shots = styleData.shots || [];
  const cam = styleData.cameraMovement || {};
  const trans = styleData.transitions || {};
  const typo = styleData.typographyAndCaptions || {};
  const color = styleData.colorGrading || {};
  const comp = styleData.compositionAndLayout || {};
  const audio = styleData.audioAndSfx || {};

  const shotCount = Array.isArray(shots) ? shots.length : (pacing.totalShots ?? 0);
  const avgShot = pacing.meanShotDurationSec ?? pacing.medianShotDurationSec ?? probe.duration_sec;

  const traits = {
    scene_durations: {
      method: "measured",
      summary: `Phát hiện ${shotCount} cảnh; thời lượng trung bình ~${avgShot}s (tổng ${probe.duration_sec}s).`,
      metrics: { shot_count: shotCount, mean_sec: Number(avgShot || 0), total_sec: probe.duration_sec },
    },
    cut_points: {
      method: "measured",
      summary: `Đã xác định các điểm cắt theo ngưỡng biến thiên khung hình trên video ${probe.duration_sec}s.`,
      metrics: { cut_count: Math.max(0, shotCount - 1), cuts_per_min: Number(pacing.cutsPerMin || 0) },
    },
    shot_types: {
      method: "manual_review_required",
      summary: "Cần đạo diễn xem contact sheet để phân loại cận cảnh / trung cảnh / toàn cảnh.",
    },
    camera_movements: {
      method: "estimated",
      summary: `Ước lượng chuyển động camera từ optical-shift/centroid (mức độ: ${cam.dominantMotion || "subtle-drift"}).`,
      metrics: { dominant_motion: String(cam.dominantMotion || "subtle-drift") },
    },
    zoom_patterns: {
      method: "estimated",
      summary: "Ước lượng nhịp zoom in/out qua biên độ thay đổi khung hình giữa các mẫu.",
      metrics: { drift_intensity: Number(styleData.remotionPreset?.cameraDriftIntensity ?? 0.8) },
    },
    transitions: {
      method: "estimated",
      summary: `Phong cách chuyển cảnh chủ đạo: ${styleData.remotionPreset?.defaultTransition || trans.dominant || "fade"}.`,
      metrics: { default_transition: String(styleData.remotionPreset?.defaultTransition || "fade") },
    },
    motion_intensity: {
      method: "measured",
      summary: "Đo cường độ chuyển động trung bình giữa các frame lấy mẫu cục bộ.",
      metrics: { motion_score: Number(pacing.motionScore ?? cam.meanMotion ?? 0) },
    },
    typography: {
      method: "manual_review_required",
      summary: "Cần kiểm tra thị giác font chữ, độ đậm và nhịp animation typography trên contact sheet.",
      notes: "Không tự dùng font macOS; mặc định ánh xạ về Be Vietnam Pro / Montserrat.",
    },
    color_palette: {
      method: "measured",
      summary: `Trích xuất bảng màu chủ đạo và độ sáng/tương phản/bão hòa (${styleData.remotionPreset?.primaryColor || "#7754EA"}).`,
      metrics: {
        primary_color: String(styleData.remotionPreset?.primaryColor || "#7754EA"),
        css_filter: String(color.remotionCssFilter || styleData.remotionPreset?.cssColorFilter || "none"),
      },
    },
    caption_placement: {
      method: "estimated",
      summary: "Ước lượng vùng hiển thị phụ đề; cần đối chiếu vùng an toàn TikTok (trên 150px, dưới 380px, phải 160px).",
      metrics: { max_lines: Number(typo.maxCaptionLines ?? 2) },
    },
    visual_hierarchy: {
      method: "manual_review_required",
      summary: "Cần đạo diễn duyệt phân cấp thị giác 3x3 trên hook.jpg và shots_00.jpg.",
      metrics: { has_layout_metrics: Boolean(Object.keys(comp).length > 0) },
    },
    audio_synchronization: {
      method: probe.has_audio ? "measured" : "manual_review_required",
      summary: probe.has_audio
        ? "Đã đo RMS/khoảng lặng/transient hit cơ bản và đối chiếu điểm cắt."
        : "Video mẫu không có track âm thanh để đo đồng bộ.",
      metrics: { has_audio: probe.has_audio, hit_sync_ratio: Number(audio.cutBeatSyncRatio ?? 0) },
    },
    pattern_interrupts: {
      method: "estimated",
      summary: "Ước lượng các điểm đổi nhịp/hiệu ứng hình ảnh dựa trên mật độ visual event.",
    },
    storytelling_rhythm: {
      method: "manual_review_required",
      summary: "Cần đạo diễn đánh giá cung bậc cảm xúc, Hook 0–3s và CTA trên contact sheet.",
    },
  };

  return {
    schema_version: "1.0.0",
    project_id: projectId,
    slug,
    analyzed_at: nowIsoUtc(),
    source_video: {
      path: videoPathStr,
      sha256: videoHash,
      duration_sec: probe.duration_sec,
      width: probe.width,
      height: probe.height,
      fps: probe.fps,
      has_audio: probe.has_audio,
    },
    style_json_path: `projects/${projectId}/analysis/style.json`,
    contact_sheets: contactSheets,
    traits,
    rights_compliance: {
      copied_raw_assets: false,
      style_abstraction_only: true,
      notes: "Chỉ trích xuất thông số nhịp dựng/màu/bố cục; không sao chép footage, nhạc hoặc logo gốc.",
    },
  };
}

function canonicalKey(absFilePath) {
  const rel = path.relative(STUDIO_ROOT, absFilePath);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) {
    return rel.split(path.sep).join("/");
  }
  return absFilePath;
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else if (entry.isFile()) fs.copyFileSync(s, d);
  }
}

function updateStyleCache(videoAbs, artifactAbs, sha256, stat) {
  const cacheIndex = path.join(STUDIO_ROOT, "studio", "memory", ".cache", "style.json");
  let data = { schema_version: "1.0.0", namespace: "style", updated_at: nowIsoUtc(), entries: {} };
  if (fs.existsSync(cacheIndex)) {
    try {
      const parsed = readJsonFile(cacheIndex);
      if (parsed && typeof parsed.entries === "object") data = parsed;
    } catch {
      // recreate clean cache index
    }
  }
  const key = canonicalKey(videoAbs);
  data.entries[key] = {
    file_path: key,
    sha256,
    size: stat.size,
    mtimeMs: stat.mtimeMs,
    artifact_path: artifactAbs,
    artifact_sha256: sha256File(artifactAbs),
    cached_at: nowIsoUtc(),
  };
  data.updated_at = nowIsoUtc();
  atomicWriteJson(cacheIndex, data);
}

function checkStyleCache(videoAbs, sha256, stat) {
  const cacheIndex = path.join(STUDIO_ROOT, "studio", "memory", ".cache", "style.json");
  if (!fs.existsSync(cacheIndex)) return null;
  try {
    const data = readJsonFile(cacheIndex);
    const key = canonicalKey(videoAbs);
    const entry = data?.entries?.[key];
    if (!entry) return null;
    if (entry.sha256 === sha256 && entry.size === stat.size && fs.existsSync(entry.artifact_path)) {
      return entry;
    }
  } catch {
    return null;
  }
  return null;
}

function main() {
  const { flags } = parseCliArgs(process.argv.slice(2), BOOLEAN_FLAGS);
  const json = Boolean(flags.json);
  const savePreset = Boolean(flags["save-preset"]);

  if (flags.help) {
    emitResult(
      { ok: true, usage: "node studio/tools/analyze-style.mjs --file <video> --project <id> [--slug <slug>] [--save-preset] [--json]" },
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

  const rawFile = typeof flags.file === "string" ? flags.file.trim() : "";
  if (!rawFile) {
    emitResult({ ok: false, code: "MISSING_FILE", error: "--file <video> is required" }, { json, exitCode: 1 });
    return;
  }
  const videoAbs = path.isAbsolute(rawFile) ? rawFile : path.resolve(STUDIO_ROOT, rawFile);
  if (!fs.existsSync(videoAbs) || !fs.statSync(videoAbs).isFile()) {
    emitResult({ ok: false, code: "FILE_NOT_FOUND", error: `Reference video not found: ${videoAbs}` }, { json, exitCode: 1 });
    return;
  }
  const stat = fs.statSync(videoAbs);
  if (stat.size === 0) {
    emitResult({ ok: false, code: "EMPTY_VIDEO_FILE", error: `Reference video is 0 bytes: ${videoAbs}` }, { json, exitCode: 1 });
    return;
  }

  const rawSlug = typeof flags.slug === "string" && flags.slug.trim().length > 0 ? flags.slug.trim() : `${projectId}-ref`;
  const slugCheck = validateSlugId(rawSlug, "--slug");
  if (!slugCheck.valid) {
    emitResult({ ok: false, code: "INVALID_SLUG", error: slugCheck.reason }, { json, exitCode: slugCheck.securityViolation ? 2 : 1 });
    return;
  }
  const slug = rawSlug;

  // Protected preset guard BEFORE any work
  if (savePreset) {
    const protectedSlugs = loadProtectedSlugs();
    if (protectedSlugs.has(slug)) {
      emitResult(
        {
          ok: false,
          code: "PROTECTED_PRESET_REFUSED",
          error: `Refusing to overwrite protected style preset: styles/${slug}/`,
        },
        { json, exitCode: 2 }
      );
      return;
    }
  }

  const probe = ffprobeVideo(videoAbs);
  if (!probe.ok) {
    emitResult({ ok: false, code: "INVALID_VIDEO", error: probe.error }, { json, exitCode: 1 });
    return;
  }

  const videoHash = sha256File(videoAbs);
  const videoRel = canonicalKey(videoAbs);
  const analysisDir = path.join(projectDir, "analysis");
  const refOutDir = path.join(analysisDir, `reference-${slug}`);
  const styleOutPath = path.join(analysisDir, "style.json");
  const refAnalysisOutPath = path.join(analysisDir, "reference-analysis.json");
  fs.mkdirSync(refOutDir, { recursive: true });

  const analyzePy = path.join(STUDIO_ROOT, "scripts", "analyze-reference.py");
  if (!fs.existsSync(analyzePy)) {
    emitResult({ ok: false, code: "MISSING_ANALYZER", error: `Missing script: ${analyzePy}` }, { json, exitCode: 1 });
    return;
  }

  let cacheHit = false;
  const cached = checkStyleCache(videoAbs, videoHash, stat);
  const refStylePath = path.join(refOutDir, "style.json");

  if (cached && fs.existsSync(styleOutPath) && fs.existsSync(refAnalysisOutPath)) {
    cacheHit = true;
  } else {
    try {
      execFileSync(
        "python3",
        ["-B", analyzePy, "--file", videoAbs, "--slug", slug, "--out", refOutDir],
        { cwd: STUDIO_ROOT, encoding: "utf8", timeout: 120_000, stdio: ["ignore", "pipe", "pipe"] }
      );
    } catch (err) {
      emitResult(
        {
          ok: false,
          code: "ANALYSIS_FAILED",
          error: `analyze-reference.py failed: ${String(err.stderr || err.stdout || err.message).slice(-500)}`,
        },
        { json, exitCode: 1 }
      );
      return;
    }

    if (!fs.existsSync(refStylePath)) {
      emitResult({ ok: false, code: "MISSING_STYLE_OUTPUT", error: "analyze-reference.py did not produce style.json" }, { json, exitCode: 1 });
      return;
    }

    const styleData = readJsonFile(refStylePath);
    atomicWriteJson(styleOutPath, styleData);

    const contactSheets = [];
    const framesDir = path.join(refOutDir, "frames");
    if (fs.existsSync(framesDir)) {
      for (const f of fs.readdirSync(framesDir).sort()) {
        if (/\.(jpg|jpeg|png)$/i.test(f)) {
          contactSheets.push(path.relative(STUDIO_ROOT, path.join(framesDir, f)).split(path.sep).join("/"));
        }
      }
    }

    const refAnalysis = buildReferenceAnalysis(projectId, slug, videoRel, videoHash, probe, styleData, contactSheets);
    const ajv = createStudioAjv(STUDIO_ROOT);
    const val = validateWithSchema(ajv, "reference-analysis.schema.json", refAnalysis);
    if (!val.valid) {
      emitResult(
        { ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "reference-analysis.json invalid", details: val.errors },
        { json, exitCode: 1 }
      );
      return;
    }

    atomicWriteJson(refAnalysisOutPath, refAnalysis);
    updateStyleCache(videoAbs, styleOutPath, videoHash, stat);
  }

  let savedPresetDir = null;
  if (savePreset) {
    const presetDir = path.join(STUDIO_ROOT, "styles", slug);
    copyDirRecursive(refOutDir, presetDir);
    savedPresetDir = `styles/${slug}`;
  }

  emitResult(
    {
      ok: true,
      project_id: projectId,
      slug,
      cache_hit: cacheHit,
      source_video: videoRel,
      source_sha256: videoHash,
      style_json: `projects/${projectId}/analysis/style.json`,
      reference_analysis_json: `projects/${projectId}/analysis/reference-analysis.json`,
      reference_dir: `projects/${projectId}/analysis/reference-${slug}`,
      saved_preset: savedPresetDir,
    },
    {
      json,
      exitCode: 0,
      humanMessage: `Analyzed '${videoRel}' -> projects/${projectId}/analysis/style.json (cache_hit=${cacheHit}${savedPresetDir ? `, preset=${savedPresetDir}` : ""})`,
    }
  );
}

main();

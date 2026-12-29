#!/usr/bin/env node
/**
 * studio-cli.mjs — Unified CLI dispatcher for all 16 Pixel Agent Studio commands.
 * Uses execFileSync (array args, zero shell execution) and strictly honors STUDIO_ROOT.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  emitResult,
  nowIsoUtc,
  parseCliArgs,
  readJsonFile,
  resolveStudioRoot,
  validateSlugId,
} from "./lib/studio-common.mjs";

const STUDIO_ROOT = resolveStudioRoot(import.meta.url, "../..");
const BOOLEAN_FLAGS = new Set(["json", "help", "confirmed", "force", "save-preset", "normalize", "extract-frames", "clear-quota", "check-baselines", "simulated", "user-override"]);

const COMMAND_DEFS = Object.freeze({
  "studio-start": { phase: 0, lead: "executive-producer", desc: "Khởi tạo dự án mới (project-init.mjs)" },
  "studio-idea": { phase: 1, lead: "creative-writer", desc: "Phát triển ý tưởng và ≥5 hướng concept" },
  "studio-viral": { phase: 1, lead: "viral-strategist", desc: "Phân tích insight, 10→3 hook, A/B testing & retention" },
  "studio-script": { phase: 2, lead: "creative-writer", desc: "Viết kịch bản tiếng Việt 9 cột & voiceover script" },
  "studio-director": { phase: 2, lead: "film-director", desc: "Xây dựng storyboard, shot-list & hướng dẫn quay (Branch A)" },
  "studio-analyze": { phase: 1, lead: "film-director", desc: "Phân tích video mẫu thành style.json & reference-analysis.json" },
  "studio-footage": { phase: 3, lead: "visual-director", desc: "Kiểm kê video thô, phát hiện lỗi/trùng & chọn take tốt nhất" },
  "studio-audio": { phase: 4, lead: "sound-designer", desc: "Xử lý voiceover cục bộ bằng Whisper.cpp CPU & chuẩn hóa LUFS" },
  "studio-edit": { phase: 4, lead: "video-editor", desc: "Xây dựng Remotion timeline, composition & rough cut" },
  "studio-review": { phase: 7, lead: "quality-controller", desc: "Kiểm duyệt độc lập (technical QA + rubric 100 điểm)" },
  "studio-revise": { phase: 7, lead: "video-editor", desc: "Xử lý revision-requests.json theo từng vòng sửa (tối đa 3)" },
  "studio-render": { phase: 8, lead: "video-editor", desc: "Render preview/final H.264 MP4 an toàn qua render-manager.mjs" },
  "studio-learn": { phase: 9, lead: "executive-producer", desc: "Ghi nhớ feedback đã xác nhận vào studio/memory/" },
  "studio-status": { phase: 0, lead: "executive-producer", desc: "Kiểm tra trạng thái task board, checkpoint & quota" },
  "studio-resume": { phase: 0, lead: "executive-producer", desc: "Tiếp tục dự án từ checkpoint đã lưu" },
  "studio-auto": { phase: 0, lead: "executive-producer", desc: "Lập kế hoạch điều phối toàn bộ 10 phase từ brief đến giao hàng" },
});

function runSubTool(cmd, args) {
  try {
    const stdout = execFileSync(cmd, args, {
      cwd: STUDIO_ROOT,
      env: { ...process.env, STUDIO_ROOT },
      encoding: "utf8",
      timeout: 180_000,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let parsed = null;
    try {
      parsed = JSON.parse(stdout.trim());
    } catch {
      parsed = null;
    }
    return { status: 0, stdout, stderr: "", json: parsed };
  } catch (err) {
    const stdout = String(err.stdout || "");
    const stderr = String(err.stderr || err.message || "");
    let parsed = null;
    try {
      parsed = JSON.parse(stdout.trim());
    } catch {
      parsed = null;
    }
    return { status: typeof err.status === "number" ? err.status : 1, stdout, stderr, json: parsed };
  }
}

function forwardFlags(flags, allowedKeys) {
  const out = [];
  for (const k of allowedKeys) {
    if (flags[k] === undefined || flags[k] === false) continue;
    if (flags[k] === true) out.push(`--${k}`);
    else out.push(`--${k}`, String(flags[k]));
  }
  return out;
}

function ensureValidProject(flags, json) {
  const projectId = typeof flags.project === "string" ? flags.project.trim() : typeof flags.id === "string" ? flags.id.trim() : "";
  const idCheck = validateSlugId(projectId, "--project");
  if (!idCheck.valid) {
    emitResult({ ok: false, code: "INVALID_PROJECT_ID", error: idCheck.reason }, { json, exitCode: idCheck.securityViolation ? 2 : 1 });
    return null;
  }
  const projectDir = path.join(STUDIO_ROOT, "projects", projectId);
  if (!fs.existsSync(projectDir)) {
    emitResult({ ok: false, code: "PROJECT_NOT_FOUND", error: `Project not found: projects/${projectId}` }, { json, exitCode: 1 });
    return null;
  }
  return { projectId, projectDir };
}

function buildWorkflowDispatch(command, projectId, projectDir) {
  const def = COMMAND_DEFS[command];
  const rawDir = path.join(projectDir, "input", "raw-videos");
  const rawCount = fs.existsSync(rawDir)
    ? fs.readdirSync(rawDir).filter((f) => /\.(mp4|mov|m4v|mkv|webm|avi)$/i.test(f)).length
    : 0;
  const voDir = path.join(projectDir, "input", "voiceover");
  const voCount = fs.existsSync(voDir)
    ? fs.readdirSync(voDir).filter((f) => /\.(wav|mp3|m4a|flac|ogg|aac)$/i.test(f)).length
    : 0;
  const refDir = path.join(projectDir, "input", "references");
  const refCount = fs.existsSync(refDir)
    ? fs.readdirSync(refDir).filter((f) => /\.(mp4|mov|m4v|mkv|webm)$/i.test(f)).length
    : 0;

  let boardSummary = null;
  const tbPath = path.join(projectDir, "timeline", "task-board.json");
  if (fs.existsSync(tbPath)) {
    try {
      const tb = readJsonFile(tbPath);
      boardSummary = {
        current_phase: tb.current_phase ?? 0,
        task_count: Array.isArray(tb.tasks) ? tb.tasks.length : 0,
        quota_paused: Boolean(tb.quota_state?.paused),
      };
    } catch {
      boardSummary = null;
    }
  }

  return {
    ok: true,
    command,
    project_id: projectId,
    phase: def.phase,
    lead_agent: def.lead,
    description: def.desc,
    mode: "GEMINI_ONLY_DISPATCH_PLAN",
    dispatched_at: nowIsoUtc(),
    branch: rawCount === 0 ? "A_FILMING_GUIDE" : "B_FOOTAGE_READY",
    inputs_detected: { raw_videos: rawCount, voiceover_files: voCount, reference_videos: refCount },
    task_board: boardSummary,
    workflow_spec: "studio/workflows/production-pipeline.json",
    agent_config: `.agents/agents/${def.lead}.md`,
    next_command:
      command === "studio-auto"
        ? (rawCount === 0
            ? `node studio/tools/studio-cli.mjs studio-director --project ${projectId} --json`
            : `node studio/tools/studio-cli.mjs studio-footage --project ${projectId} --json`)
        : `node studio/tools/studio-cli.mjs studio-status --project ${projectId} --json`,
    auto_post_to_tiktok: false,
  };
}

function main() {
  const argv = process.argv.slice(2);
  const first = argv[0];
  const { flags } = parseCliArgs(argv.slice(1), BOOLEAN_FLAGS);
  const json = Boolean(flags.json || argv.includes("--json"));

  if (!first || first === "--help" || first === "-h" || flags.help) {
    if (!first) {
      emitResult(
        {
          ok: false,
          code: "MISSING_COMMAND",
          error: `Command required. Valid commands: ${Object.keys(COMMAND_DEFS).join(", ")}`,
        },
        { json, exitCode: 1 }
      );
      return;
    }
    const lines = [
      "Pixel Agent Studio v1.0.0 — Unified CLI (16 Commands)",
      "",
      ...Object.entries(COMMAND_DEFS).map(([k, v]) => `  ${k.padEnd(18)} [Phase ${v.phase}] (${v.lead}) — ${v.desc}`),
      "",
      "Usage: node studio/tools/studio-cli.mjs <command> [flags] [--json]",
    ];
    emitResult(
      { ok: true, commands: Object.keys(COMMAND_DEFS), command_details: COMMAND_DEFS },
      { json, exitCode: 0, humanMessage: lines.join("\n") }
    );
    return;
  }

  // Reject shell metacharacters or unknown commands strictly
  if (!/^[a-z0-9-]+$/.test(first) || !Object.prototype.hasOwnProperty.call(COMMAND_DEFS, first)) {
    emitResult(
      {
        ok: false,
        code: "UNKNOWN_COMMAND",
        error: `Unknown or unsafe command '${first}'. Valid commands: ${Object.keys(COMMAND_DEFS).join(", ")}`,
      },
      { json, exitCode: 1 }
    );
    return;
  }

  const toolsDir = path.join(STUDIO_ROOT, "studio", "tools");
  const passThroughResult = (res) => {
    if (res.json !== null) {
      emitResult(res.json, { json: true, exitCode: res.status });
    } else if (json) {
      emitResult(
        { ok: res.status === 0, stdout: res.stdout.trim(), stderr: res.stderr.trim() },
        { json: true, exitCode: res.status }
      );
    } else {
      if (res.stdout) process.stdout.write(res.stdout);
      if (res.stderr) process.stderr.write(res.stderr);
      process.exitCode = res.status;
    }
  };

  if (first === "studio-start") {
    const args = forwardFlags(flags, ["id", "title", "brand", "brief", "brief-file", "force", "json"]);
    return passThroughResult(runSubTool("node", [path.join(toolsDir, "project-init.mjs"), ...args]));
  }

  if (first === "studio-learn") {
    const args = forwardFlags(flags, ["project", "brand", "type", "summary", "confirmed", "simulated", "json"]);
    return passThroughResult(runSubTool("node", [path.join(toolsDir, "memory-manager.mjs"), "record-feedback", ...args]));
  }

  if (first === "studio-status") {
    const proj = ensureValidProject(flags, json);
    if (!proj) return;
    const tbRes = runSubTool("node", [path.join(toolsDir, "task-board.mjs"), "status", "--project", proj.projectId, "--json"]);
    const valRes = runSubTool("node", [path.join(toolsDir, "validate-studio.mjs"), "--project", proj.projectId, "--json"]);
    const payload = {
      ok: tbRes.status === 0,
      command: "studio-status",
      project_id: proj.projectId,
      task_board: tbRes.json,
      validation: valRes.json ? { ok: valRes.json.ok, error_count: valRes.json.error_count } : null,
    };
    return emitResult(payload, {
      json,
      exitCode: tbRes.status,
      humanMessage: `Studio status for '${proj.projectId}': ok=${payload.ok}, phase=${tbRes.json?.current_phase ?? 0}, tasks=${tbRes.json?.task_count ?? 0}`,
    });
  }

  if (first === "studio-resume") {
    const args = forwardFlags(flags, ["project", "clear-quota", "json"]);
    return passThroughResult(runSubTool("node", [path.join(toolsDir, "task-board.mjs"), "resume", ...args]));
  }

  if (first === "studio-footage") {
    const proj = ensureValidProject(flags, json);
    if (!proj) return;
    const args = ["--project", proj.projectId, ...forwardFlags(flags, ["input-dir", "json"])];
    return passThroughResult(runSubTool("python3", ["-B", path.join(toolsDir, "ingest-footage.py"), ...args]));
  }

  if (first === "studio-analyze") {
    const proj = ensureValidProject(flags, json);
    if (!proj) return;
    if (!flags.file) {
      return emitResult(buildWorkflowDispatch(first, proj.projectId, proj.projectDir), { json, exitCode: 0 });
    }
    const args = ["--project", proj.projectId, ...forwardFlags(flags, ["file", "slug", "save-preset", "json"])];
    return passThroughResult(runSubTool("node", [path.join(toolsDir, "analyze-style.mjs"), ...args]));
  }

  if (first === "studio-audio") {
    const proj = ensureValidProject(flags, json);
    if (!proj) return;
    if (flags.normalize && flags.input) {
      const outDir = flags["out-dir"] || path.join(proj.projectDir, "analysis");
      const args = ["--input", String(flags.input), "--out-dir", String(outDir), "--project", proj.projectId, "--normalize", "--json"];
      return passThroughResult(runSubTool("python3", ["-B", path.join(toolsDir, "audio-pipeline.py"), ...args]));
    }
    const args = ["--project", proj.projectId, ...forwardFlags(flags, ["input", "lang", "fps", "json"])];
    return passThroughResult(runSubTool("node", [path.join(toolsDir, "transcribe-project.mjs"), ...args]));
  }

  if (first === "studio-render") {
    const args = forwardFlags(flags, ["project", "composition", "out", "mode", "props", "json"]);
    return passThroughResult(runSubTool("node", [path.join(toolsDir, "render-manager.mjs"), ...args]));
  }

  if (first === "studio-review") {
    const proj = ensureValidProject(flags, json);
    if (!proj) return;
    if (flags["score-file"]) {
      const args = forwardFlags(flags, ["score-file", "revisions", "out-approval", "json"]);
      return passThroughResult(runSubTool("node", [path.join(toolsDir, "qa-scorer.mjs"), ...args]));
    }
    if (flags.video) {
      const outDir = flags["out-dir"] || path.join(proj.projectDir, "reviews");
      const args = ["--video", String(flags.video), "--out-dir", String(outDir), "--project", proj.projectId, ...forwardFlags(flags, ["expected-min-sec", "expected-max-sec", "extract-frames", "json"])];
      return passThroughResult(runSubTool("python3", ["-B", path.join(toolsDir, "technical-video-qa.py"), ...args]));
    }
    return emitResult(buildWorkflowDispatch(first, proj.projectId, proj.projectDir), { json, exitCode: 0 });
  }

  // Creative / orchestration dispatch commands
  const proj = ensureValidProject(flags, json);
  if (!proj) return;
  const dispatch = buildWorkflowDispatch(first, proj.projectId, proj.projectDir);
  emitResult(dispatch, {
    json,
    exitCode: 0,
    humanMessage: `[${first}] Dispatched Phase ${dispatch.phase} (${dispatch.lead_agent}) for '${proj.projectId}' | branch=${dispatch.branch}`,
  });
}

main();

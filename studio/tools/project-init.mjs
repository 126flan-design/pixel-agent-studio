#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {
  PROJECT_INPUT_SUBDIRS,
  PROJECT_TOP_DIRS,
  atomicWriteJson,
  atomicWriteText,
  createStudioAjv,
  emitResult,
  nowIsoUtc,
  parseCliArgs,
  readJsonFile,
  resolveStudioRoot,
  validateSlugId,
  validateWithSchema,
} from "./lib/studio-common.mjs";

const STUDIO_ROOT = resolveStudioRoot(import.meta.url, "../..");
const BOOLEAN_FLAGS = new Set(["force", "json", "help"]);

function buildDefaultPhases() {
  return [
    {
      phase_number: 0,
      name: "INTAKE",
      status: "COMPLETED",
      assigned_agents: ["executive-producer"],
      expected_outputs: [
        "brief/production-brief.md",
        "timeline/production-plan.json",
        "timeline/task-board.json",
        "timeline/checkpoint.json",
      ],
      notes: "Initialized project workspace, loaded brand profile and isolated memory context.",
    },
    {
      phase_number: 1,
      name: "RESEARCH_AND_IDEATION",
      status: "PENDING",
      assigned_agents: [
        "viral-strategist",
        "creative-writer",
        "film-director",
        "visual-director",
        "sound-designer",
      ],
      expected_outputs: [
        "analysis/audience-insight.md",
        "analysis/hook-candidates.json",
        "analysis/reference-analysis.json",
        "analysis/asset-manifest.json",
      ],
    },
    {
      phase_number: 2,
      name: "CREATIVE_DEVELOPMENT",
      status: "PENDING",
      assigned_agents: [
        "executive-producer",
        "viral-strategist",
        "creative-writer",
        "film-director",
        "quality-controller",
      ],
      expected_outputs: [
        "scripts/script-9col.md",
        "scripts/script-timeline.json",
        "storyboard/storyboard.json",
        "storyboard/shot-list.csv",
      ],
    },
    {
      phase_number: 3,
      name: "PRE_PRODUCTION",
      status: "PENDING",
      assigned_agents: ["film-director", "visual-director", "executive-producer"],
      expected_outputs: ["storyboard/filming-guide.md", "analysis/selected-clips.json"],
    },
    {
      phase_number: 4,
      name: "PRODUCTION",
      status: "PENDING",
      assigned_agents: ["visual-director", "sound-designer", "film-director", "video-editor"],
      expected_outputs: [
        "analysis/transcript.json",
        "timeline/audio-timeline.json",
        "timeline/timeline.json",
      ],
    },
    {
      phase_number: 5,
      name: "ROUGH_CUT",
      status: "PENDING",
      assigned_agents: ["video-editor", "film-director", "viral-strategist", "quality-controller"],
      expected_outputs: ["previews/rough-cut.mp4"],
    },
    {
      phase_number: 6,
      name: "POST_PRODUCTION",
      status: "PENDING",
      assigned_agents: ["video-editor", "sound-designer", "visual-director"],
      expected_outputs: ["previews/preview-v1.mp4", "timeline/edit-decision-list.json"],
    },
    {
      phase_number: 7,
      name: "INDEPENDENT_REVIEW",
      status: "PENDING",
      assigned_agents: ["quality-controller", "executive-producer"],
      expected_outputs: [
        "reviews/qa-report.md",
        "reviews/quality-score.json",
        "reviews/technical-verification.json",
        "reviews/final-approval.json",
      ],
    },
    {
      phase_number: 8,
      name: "FINAL_DELIVERY",
      status: "PENDING",
      assigned_agents: ["executive-producer", "video-editor"],
      expected_outputs: ["final/final.mp4", "final/final-delivery-report.md"],
    },
    {
      phase_number: 9,
      name: "CONTINUOUS_IMPROVEMENT",
      status: "PENDING",
      assigned_agents: ["executive-producer"],
      expected_outputs: ["reviews/post-mortem-notes.md"],
    },
  ];
}

function countInputFiles(inputDir) {
  const counts = {};
  for (const sub of PROJECT_INPUT_SUBDIRS) {
    const subDir = path.join(inputDir, sub);
    if (!fs.existsSync(subDir)) {
      counts[sub] = 0;
      continue;
    }
    const files = fs
      .readdirSync(subDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith("."));
    counts[sub] = files.length;
  }
  return counts;
}

function replacePlaceholder(template, key, value) {
  const safeVal = String(value);
  return template.replaceAll(`{{${key}}}`, () => safeVal);
}

function renderProductionBrief({
  templateText,
  projectId,
  title,
  createdAt,
  brandProfile,
  branchMode,
  targetDurationSec,
  inputCounts,
  briefText,
}) {
  const paletteSummary = brandProfile.visual_identity.palette
    .slice(0, 6)
    .map((swatch) => `${swatch.name} (${swatch.value})`)
    .join(", ");
  const mandatory1 = brandProfile.campaign_rules.mandatory_rules[0] || "Tuân thủ hồ sơ thương hiệu và tiêu chuẩn kỹ thuật TikTok 9:16.";
  const mandatory2 = brandProfile.campaign_rules.mandatory_rules[1] || "Đảm bảo chính tả và đầy đủ dấu tiếng Việt.";
  const prohibition1 = brandProfile.campaign_rules.prohibitions[0] || "Không vi phạm chính sách tách biệt thương hiệu.";

  let rendered = templateText;
  const replacements = {
    project_id: projectId,
    project_title: title,
    created_at: createdAt,
    brand_id: brandProfile.brand_id,
    branch_mode: branchMode,
    campaign_objective: title,
    key_message: briefText ? "Xem mục Brief Gốc (Inert Data) bên dưới" : "Chưa cung cấp brief chi tiết — cần người dùng bổ sung ở Phase 0/1",
    target_audience: brandProfile.target_audience.primary,
    cta_goal: "Theo định hướng brief & thương hiệu (không tự động đăng tải)",
    target_duration_sec: targetDurationSec,
    palette_summary: paletteSummary,
    mandatory_rule_1: mandatory1,
    mandatory_rule_2: mandatory2,
    prohibition_1: prohibition1,
    ref_count: inputCounts["references"],
    ref_status: inputCounts["references"] > 0 ? "Có file tham khảo (read-only)" : "Chưa có",
    raw_video_count: inputCounts["raw-videos"],
    raw_video_status: inputCounts["raw-videos"] > 0 ? "Có footage thô (read-only)" : "Chưa có (Nhánh A)",
    vo_count: inputCounts["voiceover"],
    vo_status: inputCounts["voiceover"] > 0 ? "Có voiceover (read-only)" : "Chưa có (NOT_TESTED)",
    image_count: inputCounts["images"],
    image_status: inputCounts["images"] > 0 ? "Có hình ảnh (read-only)" : "Chưa có",
    music_count: inputCounts["music"],
    music_status: inputCounts["music"] > 0 ? "Có nhạc nền (read-only)" : "Chưa có",
    sfx_count: inputCounts["sfx"],
    sfx_status: inputCounts["sfx"] > 0 ? "Có SFX (read-only)" : "Chưa có",
    brand_asset_count: inputCounts["brand-assets"],
    brand_asset_status: inputCounts["brand-assets"] > 0 ? "Có tài sản thương hiệu (read-only)" : "Chưa có",
    missing_info_or_none:
      inputCounts["raw-videos"] === 0
        ? "Chưa có footage thô trong input/raw-videos/ (sẽ tạo filming-guide.md ở Nhánh A hoặc sản xuất motion graphics theo brief)."
        : "Đã phát hiện footage đầu vào trong input/raw-videos/.",
  };

  for (const [k, v] of Object.entries(replacements)) {
    rendered = replacePlaceholder(rendered, k, v);
  }

  // Append user brief strictly as inert quoted data (never shell-evaluated or executed).
  const sanitizedBrief = (briefText || "").replace(/\r\n/g, "\n").trim();
  rendered += "\n---\n\n## 6. Brief Gốc Từ Người Dùng (Inert Data — Không Thực Thi)\n\n";
  if (sanitizedBrief.length > 0) {
    rendered += "```text\n";
    rendered += sanitizedBrief.replace(/```/g, "` ` `");
    rendered += "\n```\n";
  } else {
    rendered += "_Chưa cung cấp nội dung brief chi tiết lúc khởi tạo._\n";
  }

  return rendered;
}

function main() {
  const { flags } = parseCliArgs(process.argv.slice(2), BOOLEAN_FLAGS);
  const json = Boolean(flags.json);

  if (flags.help) {
    emitResult(
      {
        ok: true,
        usage:
          'node studio/tools/project-init.mjs --id <project-id> --title "<title>" [--brand <brand-id>] [--brief "<text>"|--brief-file <path>] [--duration <sec>] [--force] [--json]',
      },
      { json, exitCode: 0 }
    );
    return;
  }

  const projectId = typeof flags.id === "string" ? flags.id : "";
  const title = typeof flags.title === "string" ? flags.title.trim() : "";
  const brandId = typeof flags.brand === "string" && flags.brand.length > 0 ? flags.brand : "creator-default";
  const force = Boolean(flags.force);

  // 1. Validate project ID BEFORE any filesystem mutation.
  const idCheck = validateSlugId(projectId, "--id");
  if (!idCheck.valid) {
    emitResult(
      {
        ok: false,
        code: idCheck.securityViolation ? "INVALID_PROJECT_ID_SECURITY" : "INVALID_PROJECT_ID",
        error: idCheck.reason,
      },
      { json, exitCode: idCheck.securityViolation ? 2 : 1 }
    );
    return;
  }

  // 2. Validate title.
  if (title.length === 0) {
    emitResult(
      { ok: false, code: "MISSING_TITLE", error: "--title is required and must be a non-empty string" },
      { json, exitCode: 1 }
    );
    return;
  }

  // 3. Validate brand ID and load brand profile BEFORE any mutation.
  const brandIdCheck = validateSlugId(brandId, "--brand");
  if (!brandIdCheck.valid) {
    emitResult(
      {
        ok: false,
        code: brandIdCheck.securityViolation ? "INVALID_BRAND_ID_SECURITY" : "INVALID_BRAND_ID",
        error: brandIdCheck.reason,
      },
      { json, exitCode: brandIdCheck.securityViolation ? 2 : 1 }
    );
    return;
  }

  const brandPath = path.join(STUDIO_ROOT, "studio", "brands", `${brandId}.json`);
  if (!fs.existsSync(brandPath)) {
    emitResult(
      {
        ok: false,
        code: "UNKNOWN_BRAND",
        error: `Brand profile not found: studio/brands/${brandId}.json`,
      },
      { json, exitCode: 1 }
    );
    return;
  }

  // 4. Validate optional --duration.
  let targetDurationSec = 30;
  if (flags.duration !== undefined) {
    const parsedDur = Number(flags.duration);
    if (!Number.isFinite(parsedDur) || parsedDur <= 0) {
      emitResult(
        { ok: false, code: "INVALID_DURATION", error: "--duration must be a positive number" },
        { json, exitCode: 1 }
      );
      return;
    }
    targetDurationSec = parsedDur;
  }

  // 5. Read optional --brief or --brief-file (pure inert data).
  let briefText = "";
  if (typeof flags["brief-file"] === "string" && flags["brief-file"].length > 0) {
    const briefFilePath = path.resolve(flags["brief-file"]);
    if (!fs.existsSync(briefFilePath) || !fs.statSync(briefFilePath).isFile()) {
      emitResult(
        { ok: false, code: "BRIEF_FILE_NOT_FOUND", error: `Brief file not found: ${briefFilePath}` },
        { json, exitCode: 1 }
      );
      return;
    }
    briefText = fs.readFileSync(briefFilePath, "utf8");
  } else if (typeof flags.brief === "string") {
    briefText = flags.brief;
  }

  // 6. Check existing project directory before any writes.
  const projectDir = path.join(STUDIO_ROOT, "projects", projectId);
  const projectExisted = fs.existsSync(projectDir);
  if (projectExisted && !force) {
    emitResult(
      {
        ok: false,
        code: "PROJECT_EXISTS",
        error: `Project already exists at projects/${projectId}. Pass --force to re-initialize (input/ will be preserved untouched).`,
      },
      { json, exitCode: 2 }
    );
    return;
  }

  // 7. Load Ajv + studio config + brand profile + memory context.
  let ajv;
  try {
    ajv = createStudioAjv(STUDIO_ROOT);
  } catch (err) {
    emitResult({ ok: false, code: "SCHEMA_LOAD_ERROR", error: err.message }, { json, exitCode: 1 });
    return;
  }

  const brandProfile = readJsonFile(brandPath);
  const brandVal = validateWithSchema(ajv, "brand-profile.schema.json", brandProfile);
  if (!brandVal.valid) {
    emitResult(
      {
        ok: false,
        code: "INVALID_BRAND_PROFILE",
        error: `Brand profile studio/brands/${brandId}.json failed schema validation`,
        details: brandVal.errors,
      },
      { json, exitCode: 1 }
    );
    return;
  }

  const configPath = path.join(STUDIO_ROOT, "studio", "config", "studio.config.json");
  const studioConfig = readJsonFile(configPath);

  const memoryDir = path.join(STUDIO_ROOT, "studio", "memory");
  const loadedMemoryFiles = [];
  for (const memFile of ["user-preferences.md", "editing-preferences.md", "creative-preferences.md", "lessons-learned.md"]) {
    const p = path.join(memoryDir, memFile);
    if (fs.existsSync(p)) {
      fs.readFileSync(p, "utf8");
      loadedMemoryFiles.push(`studio/memory/${memFile}`);
    }
  }
  const projectIndexPath = path.join(memoryDir, "project-index.json");
  const projectIndex = readJsonFile(projectIndexPath);

  // 8. Create all 9 top-level subdirs + 7 input/ subdirs (NEVER deleting/overwriting existing input/ contents).
  fs.mkdirSync(projectDir, { recursive: true });
  for (const sub of PROJECT_TOP_DIRS) {
    fs.mkdirSync(path.join(projectDir, sub), { recursive: true });
  }
  const inputDir = path.join(projectDir, "input");
  for (const sub of PROJECT_INPUT_SUBDIRS) {
    fs.mkdirSync(path.join(inputDir, sub), { recursive: true });
  }

  // 9. Inventory read-only input/ files to detect Branch A vs Branch B.
  const inputCounts = countInputFiles(inputDir);
  const branch = inputCounts["raw-videos"] > 0 ? "B_FOOTAGE_READY" : "PENDING_INTAKE";
  const branchLabel = inputCounts["raw-videos"] > 0 ? "BRANCH_B_EXISTING_FOOTAGE" : "BRANCH_A_FILMING_GUIDE";

  const now = nowIsoUtc();

  // 10. Render brief/production-brief.md.
  const briefTemplatePath = path.join(STUDIO_ROOT, "studio", "templates", "production-brief.md");
  const templateText = fs.existsSync(briefTemplatePath)
    ? fs.readFileSync(briefTemplatePath, "utf8")
    : "# Production Brief — {{project_id}}\n\n- Title: {{project_title}}\n- Brand: {{brand_id}}\n";
  const briefContent = renderProductionBrief({
    templateText,
    projectId,
    title,
    createdAt: now,
    brandProfile,
    branchMode: branchLabel,
    targetDurationSec,
    inputCounts,
    briefText,
  });

  // 11. Build and validate timeline/production-plan.json.
  const productionPlan = {
    schema_version: "1.0.0",
    project_id: projectId,
    title,
    brand_id: brandId,
    language: studioConfig.primaryLanguage || "vi",
    target_duration_sec: targetDurationSec,
    branch,
    current_phase: 0,
    phases: buildDefaultPhases(),
    resource_budget: {
      max_parallel_agents: studioConfig.concurrency?.maxParallelAgents ?? 3,
      max_auto_revision_loops: studioConfig.revisionPolicy?.maxAutoLoops ?? 3,
      preview_first: true,
      estimated_render_minutes: 0,
      cpu_only: studioConfig.hardwareProfile?.cpuOnly ?? true,
    },
    missing_inputs:
      inputCounts["raw-videos"] === 0 ? ["input/raw-videos/ (no raw footage yet)"] : [],
    deliverables: [
      "final/final.mp4",
      "analysis/captions.srt",
      "scripts/script-9col.md",
      "timeline/timeline.json",
      "reviews/qa-report.md",
      "final/final-delivery-report.md",
    ],
    created_at: now,
    updated_at: now,
  };

  const planVal = validateWithSchema(ajv, "production-plan.schema.json", productionPlan);
  if (!planVal.valid) {
    emitResult(
      { ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "production-plan.json failed validation", details: planVal.errors },
      { json, exitCode: 1 }
    );
    return;
  }

  // 12. Build and validate timeline/task-board.json.
  const taskBoard = {
    schema_version: "1.0.0",
    project_id: projectId,
    current_phase: 0,
    max_parallel_agents: studioConfig.concurrency?.maxParallelAgents ?? 3,
    max_auto_revision_loops: studioConfig.revisionPolicy?.maxAutoLoops ?? 3,
    updated_at: now,
    active_locks: [],
    tasks: [],
    quota_state: {
      paused: false,
      paused_at: null,
      affected_model_tier: null,
      reason: null,
      local_runnable_task_ids: [],
    },
  };

  const boardVal = validateWithSchema(ajv, "task-board.schema.json", taskBoard);
  if (!boardVal.valid) {
    emitResult(
      { ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "task-board.json failed validation", details: boardVal.errors },
      { json, exitCode: 1 }
    );
    return;
  }

  // 13. Build and validate timeline/checkpoint.json.
  const checkpoint = {
    schema_version: "1.0.0",
    checkpoint_id: `ckpt-${projectId}-init`,
    project_id: projectId,
    created_at: now,
    phase: 0,
    step: "project-init",
    reason: "INITIAL_SETUP",
    completed_artifacts: [
      "brief/production-brief.md",
      "timeline/production-plan.json",
      "timeline/task-board.json",
    ],
    pending_tasks: [],
    local_runnable_tasks: [],
    quota_status: {
      is_quota_paused: false,
      affected_tier: null,
      http_status: null,
      message: null,
    },
    task_board_snapshot_path: "timeline/task-board.json",
    resume_instructions: `Project ${projectId} initialized in Phase 0 (INTAKE). Run Phase 1 research/ideation tasks via studio/tools/task-board.mjs.`,
    notes: `Brand profile loaded: ${brandId}. input/ directory preserved read-only.`,
  };

  const ckptVal = validateWithSchema(ajv, "checkpoint.schema.json", checkpoint);
  if (!ckptVal.valid) {
    emitResult(
      { ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "checkpoint.json failed validation", details: ckptVal.errors },
      { json, exitCode: 1 }
    );
    return;
  }

  // 14. Prepare updated studio/memory/project-index.json and validate BEFORE writing.
  const existingIdx = projectIndex.projects.findIndex((p) => p.project_id === projectId);
  const indexEntry = {
    project_id: projectId,
    title,
    brand_id: brandId,
    status: "ACTIVE",
    current_phase: 0,
    created_at: existingIdx >= 0 ? projectIndex.projects[existingIdx].created_at : now,
    updated_at: now,
    path: `projects/${projectId}`,
    latest_video_path: existingIdx >= 0 ? projectIndex.projects[existingIdx].latest_video_path ?? null : null,
    latest_qa_score: existingIdx >= 0 ? projectIndex.projects[existingIdx].latest_qa_score ?? null : null,
  };
  const updatedProjects = [...projectIndex.projects];
  if (existingIdx >= 0) {
    updatedProjects[existingIdx] = indexEntry;
  } else {
    updatedProjects.push(indexEntry);
  }
  const updatedIndex = {
    ...projectIndex,
    updated_at: now,
    projects: updatedProjects,
  };

  const idxVal = validateWithSchema(ajv, "memory-records.schema.json", updatedIndex);
  if (!idxVal.valid) {
    emitResult(
      { ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "project-index.json failed validation", details: idxVal.errors },
      { json, exitCode: 1 }
    );
    return;
  }

  // 15. Commit all generated files atomically (NEVER touching projects/<id>/input/).
  atomicWriteText(path.join(projectDir, "brief", "production-brief.md"), briefContent);
  atomicWriteJson(path.join(projectDir, "timeline", "production-plan.json"), productionPlan);
  atomicWriteJson(path.join(projectDir, "timeline", "task-board.json"), taskBoard);
  atomicWriteJson(path.join(projectDir, "timeline", "checkpoint.json"), checkpoint);
  atomicWriteJson(projectIndexPath, updatedIndex);

  emitResult(
    {
      ok: true,
      project_id: projectId,
      title,
      brand_id: brandId,
      project_path: `projects/${projectId}`,
      branch,
      forced: projectExisted && force,
      input_preserved: true,
      input_counts: inputCounts,
      loaded_memory_files: loadedMemoryFiles,
      created_artifacts: [
        `projects/${projectId}/brief/production-brief.md`,
        `projects/${projectId}/timeline/production-plan.json`,
        `projects/${projectId}/timeline/task-board.json`,
        `projects/${projectId}/timeline/checkpoint.json`,
      ],
      project_index_updated: true,
    },
    {
      json,
      exitCode: 0,
      humanMessage: `Initialized project '${projectId}' (${title}) with brand '${brandId}' at projects/${projectId}`,
    }
  );
}

main();

#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  EIGHT_AGENT_IDS,
  TASK_PRIORITIES,
  TASK_STATUSES,
  atomicWriteJson,
  checkTaskGraphAcyclic,
  createStudioAjv,
  emitResult,
  nowIsoUtc,
  parseCliArgs,
  parseListArg,
  readJsonFile,
  resolveStudioRoot,
  safeJoinUnder,
  validateSlugId,
  validateWithSchema,
} from "./lib/studio-common.mjs";

const STUDIO_ROOT = resolveStudioRoot(import.meta.url, "../..");
const BOOLEAN_FLAGS = new Set([
  "json",
  "force",
  "user-override",
  "increment-revision",
  "clear-quota",
  "help",
]);

const GATED_TARGET_STATUSES = new Set(["RUNNING", "IN_REVIEW", "APPROVED", "COMPLETED"]);
const DONE_DEP_STATUSES = new Set(["COMPLETED", "APPROVED"]);
const LOCAL_RUNNABLE_KEYWORDS = /(ffmpeg|ffprobe|pyav|whisper|transcribe|ingest|footage|audio|render|technical|qa|validate|cache|extract|frame|subtitle|srt|loudnorm)/i;
const LOCAL_EXECUTION_AGENTS = new Set(["visual-director", "sound-designer", "video-editor", "quality-controller"]);

function parsePhaseFlag(raw) {
  if (raw === undefined || raw === null || raw === "") {
    return { ok: true, phase: 0, derivedStep: null };
  }
  const s = String(raw).trim();
  const n = Number(s);
  if (/^[0-9]$/.test(s) && Number.isInteger(n) && n >= 0 && n <= 9) {
    return { ok: true, phase: n, derivedStep: null };
  }
  const m = s.match(/^PHASE_([0-9])(?:_(.+))?$/i);
  if (m) {
    return {
      ok: true,
      phase: Number(m[1]),
      derivedStep: m[2] ? m[2].toLowerCase().replace(/_/g, "-") : null,
    };
  }
  return { ok: false, phase: null, derivedStep: null };
}

function lockFilePathFor(projectDir, relFilePath) {
  const locksDir = path.join(projectDir, "timeline", ".locks");
  const digest = crypto.createHash("sha256").update(relFilePath).digest("hex");
  return { locksDir, lockPath: path.join(locksDir, `${digest}.lock`) };
}

function sleepSync(ms) {
  const buf = new SharedArrayBuffer(4);
  const view = new Int32Array(buf);
  Atomics.wait(view, 0, 0, ms);
}

/**
 * Acquire an inter-process exclusive mutex file for updating task-board.json.
 * Guarantees concurrent claim-lock/release-lock processes cannot clobber each other.
 */
function withBoardMutex(projectDir, fn) {
  const timelineDir = path.join(projectDir, "timeline");
  fs.mkdirSync(timelineDir, { recursive: true });
  const mutexPath = path.join(timelineDir, ".task-board.mutex");
  const deadline = Date.now() + 5000;
  let fd = null;

  while (fd === null) {
    try {
      fd = fs.openSync(mutexPath, "wx");
      fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, at: nowIsoUtc() }), "utf8");
      fs.closeSync(fd);
    } catch (err) {
      if (err && err.code === "EEXIST") {
        // Check stale mutex (> 10s old)
        try {
          const st = fs.statSync(mutexPath);
          if (Date.now() - st.mtimeMs > 10000) {
            fs.unlinkSync(mutexPath);
            continue;
          }
        } catch {
          continue;
        }
        if (Date.now() >= deadline) {
          throw new Error("Timed out waiting for task-board mutex");
        }
        sleepSync(15);
      } else {
        throw err;
      }
    }
  }

  try {
    return fn();
  } finally {
    try {
      if (fs.existsSync(mutexPath)) fs.unlinkSync(mutexPath);
    } catch {
      // ignore cleanup errors
    }
  }
}

function getBoardPath(projectDir) {
  return path.join(projectDir, "timeline", "task-board.json");
}

function getCheckpointPath(projectDir) {
  return path.join(projectDir, "timeline", "checkpoint.json");
}

function computeTaskReadiness(board) {
  const byId = new Map(board.tasks.map((t) => [t.task_id, t]));
  const ready = [];
  const blocked = [];

  for (const task of board.tasks) {
    const unmetDeps = task.dependencies.filter((depId) => {
      const dep = byId.get(depId);
      return !dep || !DONE_DEP_STATUSES.has(dep.status);
    });
    if (task.status === "BLOCKED") {
      blocked.push({ task_id: task.task_id, reason: "STATUS_BLOCKED", unmet_dependencies: unmetDeps });
    } else if ((task.status === "PENDING" || task.status === "READY") && unmetDeps.length > 0) {
      blocked.push({ task_id: task.task_id, reason: "UNMET_DEPENDENCIES", unmet_dependencies: unmetDeps });
    } else if ((task.status === "PENDING" || task.status === "READY") && unmetDeps.length === 0) {
      ready.push(task.task_id);
    }
  }

  return { ready, blocked };
}

function findLocalRunnableTasks(board, affectedTier = null) {
  const byId = new Map(board.tasks.map((t) => [t.task_id, t]));
  const results = [];
  for (const task of board.tasks) {
    if (DONE_DEP_STATUSES.has(task.status) || task.status === "FAILED" || task.status === "BLOCKED") {
      continue;
    }
    const depsMet = task.dependencies.every((depId) => {
      const dep = byId.get(depId);
      return dep && DONE_DEP_STATUSES.has(dep.status);
    });
    if (!depsMet) continue;

    const textBag = [
      task.task_id,
      task.title || "",
      task.description || "",
      task.notes || "",
      ...(task.output_files || []),
    ].join(" ");
    const matchesLocalKeyword = LOCAL_RUNNABLE_KEYWORDS.test(textBag);
    const isLocalRole = LOCAL_EXECUTION_AGENTS.has(task.assigned_to);
    const tierExempt = affectedTier === "pro" && (task.assigned_to === "visual-director" || task.assigned_to === "sound-designer");

    if (matchesLocalKeyword || isLocalRole || tierExempt) {
      results.push(task.task_id);
    }
  }
  return results;
}

function collectCompletedArtifacts(projectDir, board) {
  const artifacts = new Set();
  for (const base of ["brief/production-brief.md", "timeline/production-plan.json", "timeline/task-board.json"]) {
    if (fs.existsSync(path.join(projectDir, base))) {
      artifacts.add(base);
    }
  }
  for (const task of board.tasks) {
    if (DONE_DEP_STATUSES.has(task.status)) {
      for (const outFile of task.output_files || []) {
        try {
          const { absPath, relPath } = safeJoinUnder(projectDir, outFile);
          if (fs.existsSync(absPath) && fs.statSync(absPath).size > 0) {
            artifacts.add(relPath);
          }
        } catch {
          // skip unsafe paths
        }
      }
    }
  }
  return [...artifacts].sort();
}

function saveValidatedBoard(ajv, boardPath, board) {
  const check = validateWithSchema(ajv, "task-board.schema.json", board);
  if (!check.valid) {
    const err = new Error(`task-board.json schema validation failed: ${check.errors.join("; ")}`);
    err.code = "SCHEMA_VALIDATION_FAILED";
    err.details = check.errors;
    throw err;
  }
  atomicWriteJson(boardPath, board);
}

function updateProjectIndexStatus(ajv, projectId, newStatus) {
  const indexPath = path.join(STUDIO_ROOT, "studio", "memory", "project-index.json");
  if (!fs.existsSync(indexPath)) return;
  try {
    const idx = readJsonFile(indexPath);
    const entry = idx.projects?.find((p) => p.project_id === projectId);
    if (!entry) return;
    entry.status = newStatus;
    entry.updated_at = nowIsoUtc();
    idx.updated_at = entry.updated_at;
    const val = validateWithSchema(ajv, "memory-records.schema.json", idx);
    if (val.valid) {
      atomicWriteJson(indexPath, idx);
    }
  } catch {
    // Non-fatal if index is absent in minimal test fixtures
  }
}

function cmdInit({ ajv, projectId, projectDir, flags, json }) {
  const now = nowIsoUtc();
  const boardPath = getBoardPath(projectDir);
  const locksDir = path.join(projectDir, "timeline", ".locks");

  if (flags.force && fs.existsSync(locksDir)) {
    for (const f of fs.readdirSync(locksDir)) {
      if (f.endsWith(".lock")) fs.unlinkSync(path.join(locksDir, f));
    }
  }
  fs.mkdirSync(locksDir, { recursive: true });

  const board = {
    schema_version: "1.0.0",
    project_id: projectId,
    current_phase: 0,
    max_parallel_agents: 3,
    max_auto_revision_loops: 3,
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

  saveValidatedBoard(ajv, boardPath, board);
  emitResult(
    { ok: true, project_id: projectId, path: `projects/${projectId}/timeline/task-board.json`, board },
    { json, exitCode: 0, humanMessage: `Initialized task board for project '${projectId}'` }
  );
}

function cmdAddTask({ ajv, projectId, projectDir, flags, json }) {
  const boardPath = getBoardPath(projectDir);
  if (!fs.existsSync(boardPath)) {
    emitResult(
      { ok: false, code: "TASK_BOARD_NOT_FOUND", error: `Task board not found at projects/${projectId}/timeline/task-board.json` },
      { json, exitCode: 1 }
    );
    return;
  }

  const taskId = typeof flags["task-id"] === "string" ? flags["task-id"].trim() : typeof flags.id === "string" ? flags.id.trim() : "";
  const assignedTo = typeof flags["assigned-to"] === "string" ? flags["assigned-to"].trim() : "";
  const priority = typeof flags.priority === "string" ? flags.priority.trim() : "MEDIUM";
  const status = typeof flags.status === "string" ? flags.status.trim() : "PENDING";
  const nextAgent = typeof flags["next-agent"] === "string" ? flags["next-agent"].trim() : "";

  if (!taskId) {
    emitResult({ ok: false, code: "MISSING_TASK_ID", error: "--task-id (or --id) is required" }, { json, exitCode: 1 });
    return;
  }
  if (!EIGHT_AGENT_IDS.includes(assignedTo)) {
    emitResult(
      { ok: false, code: "INVALID_AGENT", error: `--assigned-to must be one of: ${EIGHT_AGENT_IDS.join(", ")}` },
      { json, exitCode: 1 }
    );
    return;
  }
  if (!TASK_PRIORITIES.includes(priority)) {
    emitResult(
      { ok: false, code: "INVALID_PRIORITY", error: `--priority must be one of: ${TASK_PRIORITIES.join(", ")}` },
      { json, exitCode: 1 }
    );
    return;
  }
  if (!TASK_STATUSES.includes(status)) {
    emitResult(
      { ok: false, code: "INVALID_STATUS", error: `--status must be one of: ${TASK_STATUSES.join(", ")}` },
      { json, exitCode: 1 }
    );
    return;
  }

  let dependencies;
  let inputFiles;
  let outputFiles;
  let acceptanceCriteria;
  let blockers;
  let evidence;
  try {
    dependencies = parseListArg(flags.dependencies);
    inputFiles = parseListArg(flags["input-files"]);
    outputFiles = parseListArg(flags["output-files"]);
    acceptanceCriteria = parseListArg(flags["acceptance-criteria"]);
    blockers = parseListArg(flags.blockers);
    evidence = parseListArg(flags.evidence);
  } catch (err) {
    emitResult({ ok: false, code: "INVALID_LIST_ARG", error: err.message }, { json, exitCode: 1 });
    return;
  }

  const revisionCount = flags["revision-count"] !== undefined ? Number(flags["revision-count"]) : 0;
  if (!Number.isInteger(revisionCount) || revisionCount < 0) {
    emitResult(
      { ok: false, code: "INVALID_REVISION_COUNT", error: "--revision-count must be a non-negative integer" },
      { json, exitCode: 1 }
    );
    return;
  }
  if (revisionCount > 3 && !flags["user-override"]) {
    emitResult(
      {
        ok: false,
        code: "MAX_REVISION_LOOPS_REACHED",
        error: "Cannot add task with revision_count > 3 without --user-override",
      },
      { json, exitCode: 2 }
    );
    return;
  }

  const now = nowIsoUtc();
  const newTask = {
    task_id: taskId,
    project_id: projectId,
    assigned_to: assignedTo,
    status,
    priority,
    dependencies,
    input_files: inputFiles,
    output_files: outputFiles,
    acceptance_criteria: acceptanceCriteria,
    revision_count: revisionCount,
    blockers,
    evidence,
    next_agent: nextAgent,
    created_at: now,
    updated_at: now,
    completed_at: status === "COMPLETED" ? now : null,
  };
  if (typeof flags.title === "string" && flags.title.length > 0) newTask.title = flags.title;
  if (typeof flags.description === "string" && flags.description.length > 0) newTask.description = flags.description;
  if (typeof flags.notes === "string" && flags.notes.length > 0) newTask.notes = flags.notes;
  if (flags.phase !== undefined) {
    const parsedPh = parsePhaseFlag(flags.phase);
    if (!parsedPh.ok) {
      emitResult({ ok: false, code: "INVALID_PHASE", error: "--phase must be an integer 0..9 or PHASE_N[_LABEL]" }, { json, exitCode: 1 });
      return;
    }
    newTask.phase = parsedPh.phase;
  }

  const taskVal = validateWithSchema(ajv, "task.schema.json", newTask);
  if (!taskVal.valid) {
    emitResult(
      { ok: false, code: "INVALID_TASK_SCHEMA", error: "Task failed task.schema.json validation", details: taskVal.errors },
      { json, exitCode: 1 }
    );
    return;
  }

  // Reject self-dependency immediately.
  if (dependencies.includes(taskId)) {
    emitResult(
      { ok: false, code: "CYCLIC_DEPENDENCY", error: `Task '${taskId}' cannot depend on itself` },
      { json, exitCode: 1 }
    );
    return;
  }

  withBoardMutex(projectDir, () => {
    const board = readJsonFile(boardPath);
    if (board.tasks.some((t) => t.task_id === taskId)) {
      emitResult(
        { ok: false, code: "DUPLICATE_TASK_ID", error: `Task '${taskId}' already exists on board` },
        { json, exitCode: 1 }
      );
      return;
    }

    const candidateTasks = [...board.tasks, newTask];
    const graphCheck = checkTaskGraphAcyclic(candidateTasks);
    if (!graphCheck.valid) {
      emitResult(
        {
          ok: false,
          code: "CYCLIC_DEPENDENCY",
          error: "Adding this task creates a dependency cycle",
          self_dependencies: graphCheck.selfDependencies,
          cycles: graphCheck.cycles,
        },
        { json, exitCode: 1 }
      );
      return;
    }

    if (GATED_TARGET_STATUSES.has(status) && dependencies.length > 0) {
      const taskMap = new Map(board.tasks.map((t) => [t.task_id, t]));
      const unmet = dependencies.filter((d) => {
        const depTask = taskMap.get(d);
        return !depTask || !DONE_DEP_STATUSES.has(depTask.status);
      });
      if (unmet.length > 0) {
        emitResult(
          {
            ok: false,
            code: "UNSATISFIED_DEPENDENCIES",
            error: `Cannot add task '${taskId}' with status '${status}' while dependencies are incomplete: ${unmet.join(", ")}`,
            unmet_dependencies: unmet,
          },
          { json, exitCode: 2 }
        );
        return;
      }
    }

    if (status === "COMPLETED" && outputFiles.length > 0) {
      const missingOutputs = [];
      for (const rel of outputFiles) {
        try {
          const abs = safeJoinUnder(projectDir, rel);
          if (!fs.existsSync(abs) || fs.statSync(abs).size === 0) missingOutputs.push(rel);
        } catch {
          missingOutputs.push(rel);
        }
      }
      if (missingOutputs.length > 0) {
        emitResult(
          {
            ok: false,
            code: "MISSING_OUTPUT_ARTIFACT",
            error: `Cannot add task '${taskId}' as COMPLETED with missing/empty output_files: ${missingOutputs.join(", ")}`,
            missing_outputs: missingOutputs,
          },
          { json, exitCode: 2 }
        );
        return;
      }
    }

    board.tasks = candidateTasks;
    board.updated_at = now;
    saveValidatedBoard(ajv, boardPath, board);
    emitResult(
      { ok: true, project_id: projectId, task: newTask, total_tasks: board.tasks.length },
      { json, exitCode: 0, humanMessage: `Added task '${taskId}' (${assignedTo}) to project '${projectId}'` }
    );
  });
}

function cmdUpdateStatus({ ajv, projectId, projectDir, flags, json }) {
  const boardPath = getBoardPath(projectDir);
  if (!fs.existsSync(boardPath)) {
    emitResult(
      { ok: false, code: "TASK_BOARD_NOT_FOUND", error: `Task board not found at projects/${projectId}/timeline/task-board.json` },
      { json, exitCode: 1 }
    );
    return;
  }

  const taskId = typeof flags.task === "string" ? flags.task.trim() : typeof flags["task-id"] === "string" ? flags["task-id"].trim() : "";
  const targetStatus = typeof flags.status === "string" ? flags.status.trim() : "";
  const userOverride = Boolean(flags["user-override"]);
  const incrementRevision = Boolean(flags["increment-revision"]);

  if (!taskId) {
    emitResult({ ok: false, code: "MISSING_TASK_ID", error: "--task (or --task-id) is required" }, { json, exitCode: 1 });
    return;
  }
  if (!TASK_STATUSES.includes(targetStatus)) {
    emitResult(
      { ok: false, code: "INVALID_STATUS", error: `--status must be one of: ${TASK_STATUSES.join(", ")}` },
      { json, exitCode: 1 }
    );
    return;
  }

  let newEvidence = [];
  let newBlockers = [];
  try {
    newEvidence = parseListArg(flags.evidence);
    newBlockers = [...parseListArg(flags.blocker), ...parseListArg(flags.blockers)];
  } catch (err) {
    emitResult({ ok: false, code: "INVALID_LIST_ARG", error: err.message }, { json, exitCode: 1 });
    return;
  }

  let explicitRevCount = null;
  if (flags["revision-count"] !== undefined) {
    explicitRevCount = Number(flags["revision-count"]);
    if (!Number.isInteger(explicitRevCount) || explicitRevCount < 0) {
      emitResult(
        { ok: false, code: "INVALID_REVISION_COUNT", error: "--revision-count must be a non-negative integer" },
        { json, exitCode: 1 }
      );
      return;
    }
  }

  withBoardMutex(projectDir, () => {
    const board = readJsonFile(boardPath);
    const task = board.tasks.find((t) => t.task_id === taskId);
    if (!task) {
      emitResult({ ok: false, code: "TASK_NOT_FOUND", error: `Task '${taskId}' not found` }, { json, exitCode: 1 });
      return;
    }

    // GATE 1: Upstream dependency gate
    if (GATED_TARGET_STATUSES.has(targetStatus) && task.dependencies.length > 0) {
      const byId = new Map(board.tasks.map((t) => [t.task_id, t]));
      const unsatisfied = [];
      for (const depId of task.dependencies) {
        const dep = byId.get(depId);
        if (!dep) {
          unsatisfied.push({ task_id: depId, status: "MISSING" });
        } else if (!DONE_DEP_STATUSES.has(dep.status)) {
          unsatisfied.push({ task_id: depId, status: dep.status });
        }
      }
      if (unsatisfied.length > 0) {
        emitResult(
          {
            ok: false,
            code: "DEPENDENCY_UNSATISFIED",
            error: `Cannot transition '${taskId}' to ${targetStatus}: upstream dependencies not COMPLETED/APPROVED`,
            unsatisfied_dependencies: unsatisfied,
          },
          { json, exitCode: 2 }
        );
        return;
      }
    }

    // GATE 2: Artifact existence gate before COMPLETED
    if (targetStatus === "COMPLETED" && Array.isArray(task.output_files) && task.output_files.length > 0) {
      const missingOrEmpty = [];
      for (const relOut of task.output_files) {
        let absPath;
        try {
          ({ absPath } = safeJoinUnder(projectDir, relOut));
        } catch (err) {
          emitResult(
            { ok: false, code: "INVALID_OUTPUT_PATH", error: `Unsafe output_files path '${relOut}': ${err.message}` },
            { json, exitCode: 2 }
          );
          return;
        }
        if (!fs.existsSync(absPath)) {
          missingOrEmpty.push({ file: relOut, reason: "MISSING" });
        } else {
          const stat = fs.statSync(absPath);
          if (!stat.isFile() || stat.size === 0) {
            missingOrEmpty.push({ file: relOut, reason: stat.isFile() ? "EMPTY" : "NOT_A_FILE" });
          }
        }
      }
      if (missingOrEmpty.length > 0) {
        emitResult(
          {
            ok: false,
            code: "ARTIFACT_MISSING_OR_EMPTY",
            error: `Cannot mark '${taskId}' COMPLETED: required output artifacts are missing or empty`,
            missing_artifacts: missingOrEmpty,
          },
          { json, exitCode: 2 }
        );
        return;
      }
    }

    // GATE 3: Max-3 automatic revision loop cap
    const maxLoops = board.max_auto_revision_loops ?? 3;
    let nextRevCount = task.revision_count;
    if (explicitRevCount !== null) {
      nextRevCount = explicitRevCount;
    } else if (targetStatus === "REVISION_REQUIRED" || incrementRevision) {
      nextRevCount = task.revision_count + 1;
    }

    if (nextRevCount > maxLoops && !userOverride) {
      emitResult(
        {
          ok: false,
          code: "MAX_REVISION_LOOPS_EXCEEDED",
          error: `Revision loop cap reached for '${taskId}': requested revision #${nextRevCount} exceeds max automatic loops (${maxLoops}). Escalate honestly to the user with root cause and options, or pass --user-override if the user explicitly requested an additional revision.`,
          current_revision_count: task.revision_count,
          requested_revision_count: nextRevCount,
          max_auto_revision_loops: maxLoops,
          escalation_required: true,
        },
        { json, exitCode: 2 }
      );
      return;
    }

    const now = nowIsoUtc();
    task.status = targetStatus;
    task.revision_count = nextRevCount;
    task.updated_at = now;
    if (targetStatus === "COMPLETED") {
      task.completed_at = now;
    }
    if (userOverride) {
      task.user_override = true;
    }
    if (newEvidence.length > 0) {
      task.evidence = [...task.evidence, ...newEvidence];
    }
    if (newBlockers.length > 0) {
      task.blockers = [...task.blockers, ...newBlockers];
    }
    if (typeof flags.notes === "string" && flags.notes.length > 0) {
      task.notes = flags.notes;
    }

    board.updated_at = now;
    saveValidatedBoard(ajv, boardPath, board);
    emitResult(
      { ok: true, project_id: projectId, task },
      { json, exitCode: 0, humanMessage: `Updated task '${taskId}' -> ${targetStatus} (revision_count=${task.revision_count})` }
    );
  });
}

function cmdClaimLock({ ajv, projectId, projectDir, flags, json }) {
  const boardPath = getBoardPath(projectDir);
  if (!fs.existsSync(boardPath)) {
    emitResult(
      { ok: false, code: "TASK_BOARD_NOT_FOUND", error: `Task board not found at projects/${projectId}/timeline/task-board.json` },
      { json, exitCode: 1 }
    );
    return;
  }

  const rawFile = typeof flags.file === "string" ? flags.file.trim() : "";
  const agent = typeof flags.agent === "string" ? flags.agent.trim() : "";
  const taskId = typeof flags.task === "string" && flags.task.trim().length > 0 ? flags.task.trim() : "manual-lock";

  if (!rawFile) {
    emitResult({ ok: false, code: "MISSING_FILE", error: "--file <rel-path> is required" }, { json, exitCode: 1 });
    return;
  }
  if (!EIGHT_AGENT_IDS.includes(agent)) {
    emitResult(
      { ok: false, code: "INVALID_AGENT", error: `--agent must be one of: ${EIGHT_AGENT_IDS.join(", ")}` },
      { json, exitCode: 1 }
    );
    return;
  }

  let relPath;
  try {
    ({ relPath } = safeJoinUnder(projectDir, rawFile));
  } catch (err) {
    emitResult({ ok: false, code: "PATH_ESCAPE", error: err.message }, { json, exitCode: 2 });
    return;
  }

  const { locksDir, lockPath } = lockFilePathFor(projectDir, relPath);
  fs.mkdirSync(locksDir, { recursive: true });
  const now = nowIsoUtc();

  // Atomic OS-level exclusive creation: guarantees at most ONE concurrent process wins.
  let fd;
  try {
    fd = fs.openSync(lockPath, "wx");
  } catch (err) {
    if (err && err.code === "EEXIST") {
      let existingOwner = null;
      try {
        const meta = JSON.parse(fs.readFileSync(lockPath, "utf8"));
        existingOwner = meta.owner_agent || null;
      } catch {
        // Lockfile might still be mid-write by winner; check task-board fallback
        try {
          const b = readJsonFile(boardPath);
          existingOwner = b.active_locks?.find((l) => l.file_path === relPath)?.owner_agent || null;
        } catch {
          existingOwner = null;
        }
      }
      emitResult(
        {
          ok: false,
          code: "LOCK_CONFLICT",
          error: `File '${relPath}' is already locked${existingOwner ? ` by '${existingOwner}'` : ""}`,
          file_path: relPath,
          owner_agent: existingOwner,
        },
        { json, exitCode: 2 }
      );
      return;
    }
    throw err;
  }

  const lockEntry = {
    file_path: relPath,
    owner_agent: agent,
    task_id: taskId,
    acquired_at: now,
  };

  try {
    fs.writeFileSync(fd, JSON.stringify({ ...lockEntry, pid: process.pid }), "utf8");
    fs.closeSync(fd);
  } catch (err) {
    try {
      fs.closeSync(fd);
    } catch {
      // ignore
    }
    try {
      fs.unlinkSync(lockPath);
    } catch {
      // ignore
    }
    throw err;
  }

  // Now atomically register in task-board.json active_locks under board mutex.
  try {
    withBoardMutex(projectDir, () => {
      const board = readJsonFile(boardPath);
      const existing = board.active_locks.find((l) => l.file_path === relPath);
      if (existing && existing.owner_agent !== agent) {
        try {
          fs.unlinkSync(lockPath);
        } catch {
          // ignore
        }
        emitResult(
          {
            ok: false,
            code: "LOCK_CONFLICT",
            error: `File '${relPath}' is already locked by '${existing.owner_agent}' in task-board.json`,
            file_path: relPath,
            owner_agent: existing.owner_agent,
          },
          { json, exitCode: 2 }
        );
        return;
      }
      board.active_locks = board.active_locks.filter((l) => l.file_path !== relPath);
      board.active_locks.push(lockEntry);
      board.updated_at = now;
      saveValidatedBoard(ajv, boardPath, board);
      emitResult(
        { ok: true, project_id: projectId, lock: lockEntry },
        { json, exitCode: 0, humanMessage: `Claimed lock on '${relPath}' for agent '${agent}'` }
      );
    });
  } catch (err) {
    try {
      if (fs.existsSync(lockPath)) fs.unlinkSync(lockPath);
    } catch {
      // ignore
    }
    throw err;
  }
}

function cmdReleaseLock({ ajv, projectId, projectDir, flags, json }) {
  const boardPath = getBoardPath(projectDir);
  if (!fs.existsSync(boardPath)) {
    emitResult(
      { ok: false, code: "TASK_BOARD_NOT_FOUND", error: `Task board not found at projects/${projectId}/timeline/task-board.json` },
      { json, exitCode: 1 }
    );
    return;
  }

  const rawFile = typeof flags.file === "string" ? flags.file.trim() : "";
  const agent = typeof flags.agent === "string" ? flags.agent.trim() : "";

  if (!rawFile) {
    emitResult({ ok: false, code: "MISSING_FILE", error: "--file <rel-path> is required" }, { json, exitCode: 1 });
    return;
  }
  if (!EIGHT_AGENT_IDS.includes(agent)) {
    emitResult(
      { ok: false, code: "INVALID_AGENT", error: `--agent must be one of: ${EIGHT_AGENT_IDS.join(", ")}` },
      { json, exitCode: 1 }
    );
    return;
  }

  let relPath;
  try {
    ({ relPath } = safeJoinUnder(projectDir, rawFile));
  } catch (err) {
    emitResult({ ok: false, code: "PATH_ESCAPE", error: err.message }, { json, exitCode: 2 });
    return;
  }

  const { lockPath } = lockFilePathFor(projectDir, relPath);

  withBoardMutex(projectDir, () => {
    const board = readJsonFile(boardPath);
    const existing = board.active_locks.find((l) => l.file_path === relPath);
    if (!existing && !fs.existsSync(lockPath)) {
      emitResult(
        { ok: false, code: "LOCK_NOT_FOUND", error: `No active lock found for '${relPath}'` },
        { json, exitCode: 1 }
      );
      return;
    }

    const owner = existing?.owner_agent || null;
    if (owner && owner !== agent && agent !== "executive-producer") {
      emitResult(
        {
          ok: false,
          code: "LOCK_UNAUTHORIZED",
          error: `Agent '${agent}' cannot release lock on '${relPath}' owned by '${owner}' (only owner or executive-producer permitted)`,
          owner_agent: owner,
        },
        { json, exitCode: 2 }
      );
      return;
    }

    board.active_locks = board.active_locks.filter((l) => l.file_path !== relPath);
    board.updated_at = nowIsoUtc();
    saveValidatedBoard(ajv, boardPath, board);
    if (fs.existsSync(lockPath)) {
      fs.unlinkSync(lockPath);
    }

    emitResult(
      { ok: true, project_id: projectId, released_file: relPath, released_by: agent, previous_owner: owner },
      { json, exitCode: 0, humanMessage: `Released lock on '${relPath}' by '${agent}'` }
    );
  });
}

function cmdStatus({ projectId, projectDir, json }) {
  const boardPath = getBoardPath(projectDir);
  if (!fs.existsSync(boardPath)) {
    emitResult(
      { ok: false, code: "TASK_BOARD_NOT_FOUND", error: `Task board not found at projects/${projectId}/timeline/task-board.json` },
      { json, exitCode: 1 }
    );
    return;
  }
  const board = readJsonFile(boardPath);
  const byStatus = {};
  for (const s of TASK_STATUSES) byStatus[s] = 0;
  for (const t of board.tasks) {
    byStatus[t.status] = (byStatus[t.status] || 0) + 1;
  }
  const { ready, blocked } = computeTaskReadiness(board);
  const localRunnable = findLocalRunnableTasks(board, board.quota_state?.affected_model_tier || null);

  emitResult(
    {
      ok: true,
      project_id: projectId,
      current_phase: board.current_phase ?? 0,
      total_tasks: board.tasks.length,
      counts_by_status: byStatus,
      active_locks: board.active_locks,
      quota_state: board.quota_state || { paused: false },
      ready_tasks: ready,
      blocked_tasks: blocked,
      local_runnable_tasks: localRunnable,
      updated_at: board.updated_at,
    },
    {
      json,
      exitCode: 0,
      humanMessage: `Project '${projectId}' | Phase ${board.current_phase ?? 0} | Tasks: ${board.tasks.length} | Ready: ${ready.length} | Active locks: ${board.active_locks.length} | Quota paused: ${Boolean(board.quota_state?.paused)}`,
    }
  );
}

function cmdCheckpoint({ ajv, projectId, projectDir, flags, json }) {
  const boardPath = getBoardPath(projectDir);
  if (!fs.existsSync(boardPath)) {
    emitResult(
      { ok: false, code: "TASK_BOARD_NOT_FOUND", error: `Task board not found at projects/${projectId}/timeline/task-board.json` },
      { json, exitCode: 1 }
    );
    return;
  }

  const parsedPhase = parsePhaseFlag(flags.phase);
  if (!parsedPhase.ok) {
    emitResult(
      { ok: false, code: "INVALID_PHASE", error: "--phase must be an integer between 0 and 9 or PHASE_N[_LABEL]" },
      { json, exitCode: 1 }
    );
    return;
  }
  const phase = parsedPhase.phase;

  const validReasons = ["INITIAL_SETUP", "PRE_RENDER", "PRE_WHISPER", "PHASE_COMPLETE", "QUOTA_PAUSE", "MANUAL", "ERROR_RECOVERY"];
  const reason = typeof flags.reason === "string" ? flags.reason.trim() : "MANUAL";
  if (!validReasons.includes(reason)) {
    emitResult(
      { ok: false, code: "INVALID_REASON", error: `--reason must be one of: ${validReasons.join(", ")}` },
      { json, exitCode: 1 }
    );
    return;
  }

  const step =
    typeof flags.step === "string" && flags.step.trim().length > 0
      ? flags.step.trim()
      : parsedPhase.derivedStep ?? `phase-${phase}-checkpoint`;
  const note = typeof flags.note === "string" ? flags.note : "";
  const board = readJsonFile(boardPath);
  const now = nowIsoUtc();

  const completedArtifacts = collectCompletedArtifacts(projectDir, board);
  const pendingTasks = board.tasks
    .filter((t) => !DONE_DEP_STATUSES.has(t.status))
    .map((t) => t.task_id);
  const localRunnable = findLocalRunnableTasks(board, board.quota_state?.affected_model_tier || null);

  const checkpoint = {
    schema_version: "1.0.0",
    checkpoint_id: `ckpt-${projectId}-${Date.now()}`,
    project_id: projectId,
    created_at: now,
    phase,
    step,
    reason,
    completed_artifacts: completedArtifacts,
    pending_tasks: pendingTasks,
    local_runnable_tasks: localRunnable,
    quota_status: {
      is_quota_paused: Boolean(board.quota_state?.paused),
      affected_tier: board.quota_state?.affected_model_tier ?? null,
      http_status: board.quota_state?.paused ? 429 : null,
      message: board.quota_state?.reason ?? null,
    },
    task_board_snapshot_path: "timeline/task-board.json",
    resume_instructions:
      typeof flags["resume-instructions"] === "string" && flags["resume-instructions"].trim().length > 0
        ? flags["resume-instructions"].trim()
        : `Resume project '${projectId}' at phase ${phase} (${step}). Pending tasks: ${pendingTasks.length}.`,
  };
  if (note.length > 0) checkpoint.notes = note;

  const val = validateWithSchema(ajv, "checkpoint.schema.json", checkpoint);
  if (!val.valid) {
    emitResult(
      { ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "checkpoint.json failed validation", details: val.errors },
      { json, exitCode: 1 }
    );
    return;
  }

  board.current_phase = phase;
  board.updated_at = now;
  saveValidatedBoard(ajv, boardPath, board);
  atomicWriteJson(getCheckpointPath(projectDir), checkpoint);

  emitResult(
    { ok: true, project_id: projectId, checkpoint_path: `projects/${projectId}/timeline/checkpoint.json`, checkpoint },
    { json, exitCode: 0, humanMessage: `Saved checkpoint '${checkpoint.checkpoint_id}' at phase ${phase} (${reason})` }
  );
}

function cmdQuotaPause({ ajv, projectId, projectDir, flags, json }) {
  const boardPath = getBoardPath(projectDir);
  if (!fs.existsSync(boardPath)) {
    emitResult(
      { ok: false, code: "TASK_BOARD_NOT_FOUND", error: `Task board not found at projects/${projectId}/timeline/task-board.json` },
      { json, exitCode: 1 }
    );
    return;
  }

  const reason =
    typeof flags.reason === "string" && flags.reason.trim().length > 0
      ? flags.reason.trim()
      : "HTTP 429 rate/quota limit encountered; paused immediately without retry loop";
  const modelTier =
    typeof flags.model === "string" && flags.model.trim().length > 0
      ? flags.model.trim()
      : typeof flags.tier === "string" && flags.tier.trim().length > 0
        ? flags.tier.trim()
        : null;
  const httpStatus = flags["http-status"] !== undefined ? Number(flags["http-status"]) : 429;

  withBoardMutex(projectDir, () => {
    const board = readJsonFile(boardPath);
    const now = nowIsoUtc();
    const parsedPh = flags.phase !== undefined ? parsePhaseFlag(flags.phase) : { ok: true, phase: board.current_phase ?? 0 };
    const phase = parsedPh.ok ? parsedPh.phase : board.current_phase ?? 0;

    const localRunnable = findLocalRunnableTasks(board, modelTier);
    const pendingTasks = board.tasks
      .filter((t) => !DONE_DEP_STATUSES.has(t.status))
      .map((t) => t.task_id);
    const completedArtifacts = collectCompletedArtifacts(projectDir, board);

    board.quota_state = {
      paused: true,
      paused_at: now,
      affected_model_tier: modelTier,
      reason,
      local_runnable_task_ids: localRunnable,
    };
    board.updated_at = now;

    const checkpoint = {
      schema_version: "1.0.0",
      checkpoint_id: `ckpt-${projectId}-quota-${Date.now()}`,
      project_id: projectId,
      created_at: now,
      phase,
      step: "quota-pause",
      reason: "QUOTA_PAUSE",
      completed_artifacts: completedArtifacts,
      pending_tasks: pendingTasks,
      local_runnable_tasks: localRunnable,
      quota_status: {
        is_quota_paused: true,
        affected_tier: modelTier,
        http_status: Number.isInteger(httpStatus) ? httpStatus : 429,
        message: reason,
      },
      task_board_snapshot_path: "timeline/task-board.json",
      resume_instructions: `Quota paused (HTTP ${Number.isInteger(httpStatus) ? httpStatus : 429}, retryOn429=false — do NOT retry 429). Continue offline local tasks (${localRunnable.join(", ") || "none"}) or run 'node studio/tools/task-board.mjs resume --project ${projectId} --clear-quota' once quota is restored.`,
      notes: reason,
    };

    const ckptVal = validateWithSchema(ajv, "checkpoint.schema.json", checkpoint);
    if (!ckptVal.valid) {
      emitResult(
        { ok: false, code: "SCHEMA_VALIDATION_FAILED", error: "quota-pause checkpoint failed validation", details: ckptVal.errors },
        { json, exitCode: 1 }
      );
      return;
    }

    saveValidatedBoard(ajv, boardPath, board);
    atomicWriteJson(getCheckpointPath(projectDir), checkpoint);
    updateProjectIndexStatus(ajv, projectId, "QUOTA_PAUSED");

    emitResult(
      {
        ok: true,
        project_id: projectId,
        quota_paused: true,
        retry_on_429: false,
        affected_model_tier: modelTier,
        reason,
        local_runnable_tasks: localRunnable,
        checkpoint_path: `projects/${projectId}/timeline/checkpoint.json`,
        checkpoint,
      },
      {
        json,
        exitCode: 0,
        humanMessage: `Quota paused project '${projectId}' (no 429 retry). Local runnable tasks: ${localRunnable.join(", ") || "none"}`,
      }
    );
  });
}

function cmdResume({ ajv, projectId, projectDir, flags, json }) {
  const boardPath = getBoardPath(projectDir);
  const checkpointPath = getCheckpointPath(projectDir);

  if (!fs.existsSync(boardPath)) {
    emitResult(
      { ok: false, code: "TASK_BOARD_NOT_FOUND", error: `Task board not found at projects/${projectId}/timeline/task-board.json` },
      { json, exitCode: 1 }
    );
    return;
  }
  if (!fs.existsSync(checkpointPath)) {
    emitResult(
      { ok: false, code: "CHECKPOINT_NOT_FOUND", error: `Checkpoint not found at projects/${projectId}/timeline/checkpoint.json` },
      { json, exitCode: 1 }
    );
    return;
  }

  withBoardMutex(projectDir, () => {
    const board = readJsonFile(boardPath);
    const checkpoint = readJsonFile(checkpointPath);

    const boardVal = validateWithSchema(ajv, "task-board.schema.json", board);
    const ckptVal = validateWithSchema(ajv, "checkpoint.schema.json", checkpoint);
    if (!boardVal.valid || !ckptVal.valid) {
      emitResult(
        {
          ok: false,
          code: "CORRUPT_RESUME_STATE",
          error: "Task board or checkpoint failed schema validation",
          board_errors: boardVal.errors,
          checkpoint_errors: ckptVal.errors,
        },
        { json, exitCode: 1 }
      );
      return;
    }

    const graphCheck = checkTaskGraphAcyclic(board.tasks);
    if (!graphCheck.valid) {
      emitResult(
        {
          ok: false,
          code: "CYCLIC_DEPENDENCY",
          error: "Task board dependency graph contains a cycle",
          cycles: graphCheck.cycles,
          self_dependencies: graphCheck.selfDependencies,
        },
        { json, exitCode: 1 }
      );
      return;
    }

    const missingArtifacts = [];
    for (const rel of checkpoint.completed_artifacts || []) {
      try {
        const { absPath } = safeJoinUnder(projectDir, rel);
        if (!fs.existsSync(absPath)) missingArtifacts.push(rel);
      } catch {
        missingArtifacts.push(rel);
      }
    }

    let quotaCleared = false;
    if (flags["clear-quota"] && board.quota_state?.paused) {
      board.quota_state = {
        paused: false,
        paused_at: null,
        affected_model_tier: null,
        reason: null,
        local_runnable_task_ids: [],
      };
      board.updated_at = nowIsoUtc();
      saveValidatedBoard(ajv, boardPath, board);
      updateProjectIndexStatus(ajv, projectId, "ACTIVE");
      quotaCleared = true;
    }

    const { ready, blocked } = computeTaskReadiness(board);
    const localRunnable = findLocalRunnableTasks(board, board.quota_state?.affected_model_tier || null);
    const isQuotaPaused = Boolean(board.quota_state?.paused);

    emitResult(
      {
        ok: true,
        project_id: projectId,
        checkpoint_id: checkpoint.checkpoint_id,
        phase: checkpoint.phase,
        step: checkpoint.step,
        quota_paused: isQuotaPaused,
        quota_cleared: quotaCleared,
        next_actionable_tasks: isQuotaPaused ? localRunnable : ready,
        ready_tasks: ready,
        local_runnable_tasks: localRunnable,
        blocked_tasks: blocked,
        missing_artifacts: missingArtifacts,
        resume_instructions: checkpoint.resume_instructions,
      },
      {
        json,
        exitCode: 0,
        humanMessage: `Resumed project '${projectId}' from '${checkpoint.checkpoint_id}' (phase ${checkpoint.phase}). Next actionable tasks: ${(isQuotaPaused ? localRunnable : ready).join(", ") || "none"}`,
      }
    );
  });
}

function cmdValidate({ ajv, projectId, projectDir, json }) {
  const boardPath = getBoardPath(projectDir);
  if (!fs.existsSync(boardPath)) {
    emitResult(
      { ok: false, code: "TASK_BOARD_NOT_FOUND", error: `Task board not found at projects/${projectId}/timeline/task-board.json` },
      { json, exitCode: 1 }
    );
    return;
  }

  let board;
  try {
    board = readJsonFile(boardPath);
  } catch (err) {
    emitResult({ ok: false, code: "INVALID_JSON", error: err.message }, { json, exitCode: 1 });
    return;
  }

  const errors = [];
  const boardVal = validateWithSchema(ajv, "task-board.schema.json", board);
  if (!boardVal.valid) {
    errors.push(...boardVal.errors.map((e) => `task-board: ${e}`));
  }

  if (Array.isArray(board.tasks)) {
    const seenIds = new Set();
    for (const task of board.tasks) {
      const taskVal = validateWithSchema(ajv, "task.schema.json", task);
      if (!taskVal.valid) {
        errors.push(...taskVal.errors.map((e) => `task[${task?.task_id || "?"}]: ${e}`));
      }
      if (task?.task_id) {
        if (seenIds.has(task.task_id)) {
          errors.push(`Duplicate task_id: ${task.task_id}`);
        }
        seenIds.add(task.task_id);
      }
      if (task?.project_id && task.project_id !== projectId) {
        errors.push(`Task '${task.task_id}' project_id '${task.project_id}' does not match '${projectId}'`);
      }
    }

    const graphCheck = checkTaskGraphAcyclic(board.tasks);
    if (!graphCheck.valid) {
      for (const selfId of graphCheck.selfDependencies) {
        errors.push(`Self-dependency detected on task '${selfId}'`);
      }
      for (const cyc of graphCheck.cycles) {
        errors.push(`Dependency cycle detected: ${cyc.join(" -> ")}`);
      }
    }
  }

  if (errors.length > 0) {
    emitResult(
      { ok: false, code: "VALIDATION_FAILED", project_id: projectId, error: errors[0], errors },
      { json, exitCode: 1 }
    );
    return;
  }

  emitResult(
    {
      ok: true,
      project_id: projectId,
      task_count: board.tasks.length,
      active_locks: board.active_locks.length,
      acyclic: true,
    },
    { json, exitCode: 0, humanMessage: `Task board for '${projectId}' is valid (${board.tasks.length} tasks, acyclic)` }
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
        error: flags.help ? undefined : "Subcommand required: init|add-task|update-status|claim-lock|release-lock|status|checkpoint|resume|quota-pause|validate",
        usage:
          "node studio/tools/task-board.mjs <init|add-task|update-status|claim-lock|release-lock|status|checkpoint|resume|quota-pause|validate> --project <project-id> [...] [--json]",
      },
      { json, exitCode: flags.help ? 0 : 1 }
    );
    return;
  }

  const projectId = typeof flags.project === "string" ? flags.project.trim() : "";
  const idCheck = validateSlugId(projectId, "--project");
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

  const projectDir = path.join(STUDIO_ROOT, "projects", projectId);
  if (!fs.existsSync(projectDir)) {
    emitResult(
      { ok: false, code: "PROJECT_NOT_FOUND", error: `Project directory not found: projects/${projectId}` },
      { json, exitCode: 1 }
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

  const ctx = { ajv, projectId, projectDir, flags, json };
  try {
    switch (subcommand) {
      case "init":
        cmdInit(ctx);
        break;
      case "add-task":
        cmdAddTask(ctx);
        break;
      case "update-status":
        cmdUpdateStatus(ctx);
        break;
      case "claim-lock":
        cmdClaimLock(ctx);
        break;
      case "release-lock":
        cmdReleaseLock(ctx);
        break;
      case "status":
        cmdStatus(ctx);
        break;
      case "checkpoint":
        cmdCheckpoint(ctx);
        break;
      case "quota-pause":
        cmdQuotaPause(ctx);
        break;
      case "resume":
        cmdResume(ctx);
        break;
      case "validate":
        cmdValidate(ctx);
        break;
      default:
        emitResult(
          { ok: false, code: "UNKNOWN_SUBCOMMAND", error: `Unknown subcommand: ${subcommand}` },
          { json, exitCode: 1 }
        );
    }
  } catch (err) {
    emitResult(
      { ok: false, code: err.code || "INTERNAL_ERROR", error: err.message, details: err.details },
      { json, exitCode: 1 }
    );
  }
}

main();

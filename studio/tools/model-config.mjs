#!/usr/bin/env node
/**
 * model-config.mjs — Inspect and apply Antigravity model tier presets across all 8 agents.
 * Only uses official generic tiers (inherit | pro | flash | flash_lite). Never stores API keys.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.env.STUDIO_ROOT
  ? path.resolve(process.env.STUDIO_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const PRESETS_PATH = path.join(ROOT, "studio", "config", "model-presets.json");
const AGENTS_DIR = path.join(ROOT, ".agents", "agents");
const VALID_TIERS = new Set(["inherit", "pro", "flash", "flash_lite"]);

function loadPresets() {
  return JSON.parse(fs.readFileSync(PRESETS_PATH, "utf8"));
}

function readAgentModel(agentId) {
  const file = path.join(AGENTS_DIR, `${agentId}.md`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const line = m[1].match(/^model:\s*([a-zA-Z0-9_-]+)\s*$/m);
  return line ? line[1] : null;
}

function writeAgentModel(agentId, tier) {
  const file = path.join(AGENTS_DIR, `${agentId}.md`);
  if (!fs.existsSync(file)) throw new Error(`Agent file not found: ${file}`);
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^(---\r?\n)([\s\S]*?)(\r?\n---)/);
  if (!m) throw new Error(`Malformed YAML frontmatter in ${agentId}.md`);
  const fm = m[2];
  if (!/^model:\s*[a-zA-Z0-9_-]+\s*$/m.test(fm)) {
    throw new Error(`No model: field found in ${agentId}.md frontmatter`);
  }
  const updatedFm = fm.replace(/^model:\s*[a-zA-Z0-9_-]+\s*$/m, `model: ${tier}`);
  const updated = raw.replace(m[0], `${m[1]}${updatedFm}${m[3]}`);
  fs.writeFileSync(file, updated, "utf8");
}

function parseArgs(argv) {
  const cmd = argv[0] || "show";
  const opts = { preset: null, sets: [], json: false, dryRun: false };
  for (let i = 1; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--preset") opts.preset = argv[++i];
    else if (a === "--set") opts.sets.push(argv[++i]);
    else if (a === "--json") opts.json = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--help" || a === "-h") return { cmd: "help", opts };
    else throw new Error(`Unknown flag: ${a}`);
  }
  return { cmd, opts };
}

function main() {
  const { cmd, opts } = parseArgs(process.argv.slice(2));
  const data = loadPresets();
  const agentIds = Object.keys(data.presets.default.agents);

  if (cmd === "help") {
    console.log("Usage: node studio/tools/model-config.mjs <list|show|apply> [--preset <name>] [--set agent=tier] [--dry-run] [--json]");
    return;
  }

  if (cmd === "list") {
    const out = {
      ok: true,
      note: data.note,
      validTiers: data.validTiers,
      presets: Object.entries(data.presets).map(([id, p]) => ({
        id,
        label: p.label,
        description: p.description,
        providerPolicy: p.providerPolicy,
        allowThirdPartyModels: p.allowThirdPartyModels,
        maxParallelAgents: p.maxParallelAgents,
        agents: p.agents,
      })),
    };
    if (opts.json) console.log(JSON.stringify(out, null, 2));
    else {
      for (const p of out.presets) {
        console.log(`- ${p.id}: ${p.label} (maxParallel=${p.maxParallelAgents}) — ${p.description}`);
      }
    }
    return;
  }

  if (cmd === "show") {
    const current = {};
    for (const id of agentIds) current[id] = readAgentModel(id);
    if (opts.json) console.log(JSON.stringify({ ok: true, current, validTiers: data.validTiers }, null, 2));
    else {
      for (const [id, tier] of Object.entries(current)) console.log(`${id.padEnd(22)} ${tier}`);
    }
    return;
  }

  if (cmd === "apply") {
    if (!opts.preset || !data.presets[opts.preset]) {
      throw new Error(`Invalid or missing --preset. Available: ${Object.keys(data.presets).join(", ")}`);
    }
    const target = { ...data.presets[opts.preset].agents };
    for (const kv of opts.sets) {
      const [k, v] = String(kv || "").split("=");
      if (!k || !v || !(k in target)) throw new Error(`Invalid --set agent=tier override: ${kv}`);
      if (!VALID_TIERS.has(v)) throw new Error(`Invalid tier '${v}' for ${k}. Valid: ${[...VALID_TIERS].join(", ")}`);
      target[k] = v;
    }
    if (!opts.dryRun) {
      for (const [id, tier] of Object.entries(target)) writeAgentModel(id, tier);
    }
    const res = { ok: true, preset: opts.preset, dryRun: opts.dryRun, agents: target };
    if (opts.json) console.log(JSON.stringify(res, null, 2));
    else console.log(`${opts.dryRun ? "[DRY-RUN] " : ""}Applied preset '${opts.preset}' across ${Object.keys(target).length} agents.`);
    return;
  }

  throw new Error(`Unknown command '${cmd}'. Use list, show, or apply.`);
}

try {
  main();
} catch (err) {
  console.error(JSON.stringify({ ok: false, error: err.message }));
  process.exit(1);
}

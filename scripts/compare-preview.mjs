#!/usr/bin/env node
/**
 * compare-preview.mjs — Compares a rendered Remotion preview video against a
 * reference style.json, flags metric deviations (>25% / color drift / spec errors),
 * and creates a side-by-side hook comparison contact sheet for visual QA.
 *
 * Usage:
 *   node scripts/compare-preview.mjs --style styles/<slug>/style.json --preview out/previews/<video>.mp4 [--out out/previews/qa-<slug>]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = { style: null, preview: null, outDir: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--style" && argv[i + 1]) args.style = argv[++i];
    else if (a === "--preview" && argv[i + 1]) args.preview = argv[++i];
    else if (a === "--out" && argv[i + 1]) args.outDir = argv[++i];
  }
  return args;
}

function pctDiff(refVal, prevVal) {
  if (refVal === null || refVal === undefined || prevVal === null || prevVal === undefined) {
    return null;
  }
  if (Math.abs(refVal) < 1e-6) {
    return Math.abs(prevVal) < 1e-6 ? 0 : 100;
  }
  return Number((((prevVal - refVal) / Math.abs(refVal)) * 100).toFixed(1));
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.style || !args.preview) {
    console.error("Usage: node scripts/compare-preview.mjs --style <style.json> --preview <preview.mp4> [--out <dir>]");
    process.exit(1);
  }

  const stylePath = path.resolve(args.style);
  const previewPath = path.resolve(args.preview);
  if (!fs.existsSync(stylePath)) {
    console.error(`[compare-preview] style.json not found: ${stylePath}`);
    process.exit(1);
  }
  if (!fs.existsSync(previewPath)) {
    console.error(`[compare-preview] preview video not found: ${previewPath}`);
    process.exit(1);
  }

  const refStyle = JSON.parse(fs.readFileSync(stylePath, "utf-8"));
  const previewSlug = `${refStyle.slug || "style"}-preview-qa`;
  const qaDir = path.resolve(args.outDir ?? path.join(PROJECT_ROOT, "out", "previews", previewSlug));
  fs.mkdirSync(qaDir, { recursive: true });

  console.log(`[compare-preview] Measuring preview video: ${previewPath}`);
  execFileSync(
    "python3",
    [
      path.join(PROJECT_ROOT, "scripts", "analyze-reference.py"),
      "--file",
      previewPath,
      "--slug",
      previewSlug,
      "--out",
      qaDir,
    ],
    { cwd: PROJECT_ROOT, stdio: "inherit" },
  );

  const prevStyle = JSON.parse(fs.readFileSync(path.join(qaDir, "style.json"), "utf-8"));

  const checks = [
    {
      metric: "Resolution (1080x1920)",
      reference: `${refStyle.source.width}x${refStyle.source.height}`,
      preview: `${prevStyle.source.width}x${prevStyle.source.height}`,
      pass: prevStyle.source.width === 1080 && prevStyle.source.height === 1920,
      advice: "Chuẩn xuất TikTok phải là 1080x1920 (9:16).",
    },
    {
      metric: "Frame Rate (30 FPS)",
      reference: refStyle.source.fps,
      preview: prevStyle.source.fps,
      pass: Math.abs((prevStyle.source.fps || 0) - 30) <= 0.5,
      advice: "Đảm bảo Composition cấu hình 30 FPS.",
    },
    {
      metric: "Shot Length Median (s)",
      reference: refStyle.shots.shotLenMedianSec,
      preview: prevStyle.shots.shotLenMedianSec,
      deltaPct: pctDiff(refStyle.shots.shotLenMedianSec, prevStyle.shots.shotLenMedianSec),
      pass: Math.abs(pctDiff(refStyle.shots.shotLenMedianSec, prevStyle.shots.shotLenMedianSec) ?? 0) <= 25,
      advice: "Điều chỉnh độ dài phân cảnh hoặc nhịp cắt để bám sát median shot length (sai lệch <= 25%).",
    },
    {
      metric: "Visual Events / min",
      reference: refStyle.rhythm.visualEventsPerMin,
      preview: prevStyle.rhythm.visualEventsPerMin,
      deltaPct: pctDiff(refStyle.rhythm.visualEventsPerMin, prevStyle.rhythm.visualEventsPerMin),
      pass: Math.abs(pctDiff(refStyle.rhythm.visualEventsPerMin, prevStyle.rhythm.visualEventsPerMin) ?? 0) <= 30,
      advice: "Bổ sung hoặc tiết chế nhịp xuất hiện text/motion graphics bên trong cảnh.",
    },
    {
      metric: "Brightness Mean (0-255)",
      reference: refStyle.colorGrading?.brightnessMean,
      preview: prevStyle.colorGrading?.brightnessMean,
      deltaPct: pctDiff(refStyle.colorGrading?.brightnessMean, prevStyle.colorGrading?.brightnessMean),
      pass: Math.abs((prevStyle.colorGrading?.brightnessMean ?? 0) - (refStyle.colorGrading?.brightnessMean ?? 0)) <= 32,
      advice: "Tinh chỉnh độ sáng/exposure hoặc remotionCssFilter cho khớp độ sáng video mẫu.",
    },
    {
      metric: "Saturation Mean (%)",
      reference: refStyle.colorGrading?.saturationMeanPct,
      preview: prevStyle.colorGrading?.saturationMeanPct,
      deltaPct: pctDiff(refStyle.colorGrading?.saturationMeanPct, prevStyle.colorGrading?.saturationMeanPct),
      pass: Math.abs((prevStyle.colorGrading?.saturationMeanPct ?? 0) - (refStyle.colorGrading?.saturationMeanPct ?? 0)) <= 18,
      advice: "Điều chỉnh độ bão hòa màu (saturate) hoặc bảng màu nền cho tiệm cận video mẫu.",
    },
    {
      metric: "Motion Mean Diff",
      reference: refStyle.cameraMovement?.motionMeanDiff,
      preview: prevStyle.cameraMovement?.motionMeanDiff,
      deltaPct: pctDiff(refStyle.cameraMovement?.motionMeanDiff, prevStyle.cameraMovement?.motionMeanDiff),
      pass: Math.abs(pctDiff(refStyle.cameraMovement?.motionMeanDiff, prevStyle.cameraMovement?.motionMeanDiff) ?? 0) <= 35,
      advice: "Tinh chỉnh cường độ camera drift, zoom/pan hoặc tốc độ animation.",
    },
  ];

  if (refStyle.audioAndSfx?.hasAudio && prevStyle.audioAndSfx?.hasAudio) {
    const dbDelta = Math.abs((prevStyle.audioAndSfx.rmsDbfs ?? 0) - (refStyle.audioAndSfx.rmsDbfs ?? 0));
    checks.push({
      metric: "Audio RMS (dBFS)",
      reference: refStyle.audioAndSfx.rmsDbfs,
      preview: prevStyle.audioAndSfx.rmsDbfs,
      deltaPct: Number(dbDelta.toFixed(1)),
      pass: dbDelta <= 5.0,
      advice: "Cân bằng âm lượng voiceover và nhạc nền (audio ducking) để chênh lệch RMS <= 5 dB.",
    });
  }

  // Generate side-by-side hook comparison image if both hook.jpg exist
  const refHook = path.join(path.dirname(stylePath), "frames", "hook.jpg");
  const prevHook = path.join(qaDir, "frames", "hook.jpg");
  const sideBySidePath = path.join(qaDir, "comparison_hook.jpg");
  let hasSideBySide = false;

  if (fs.existsSync(refHook) && fs.existsSync(prevHook)) {
    const pyJoin = `
from PIL import Image, ImageDraw
a = Image.open(${JSON.stringify(refHook)}).convert("RGB")
b = Image.open(${JSON.stringify(prevHook)}).convert("RGB")
w = max(a.width, b.width)
pad = 36
out = Image.new("RGB", (w, a.height + b.height + pad * 2), (18, 18, 22))
draw = ImageDraw.Draw(out)
draw.text((12, 10), "REFERENCE HOOK (top)", fill=(255, 232, 102))
out.paste(a, (0, pad))
draw.text((12, pad + a.height + 10), "PREVIEW HOOK (bottom)", fill=(120, 255, 180))
out.paste(b, (0, pad * 2 + a.height))
out.save(${JSON.stringify(sideBySidePath)}, quality=90)
`;
    execFileSync("python3", ["-c", pyJoin], { cwd: PROJECT_ROOT });
    hasSideBySide = true;
  }

  const failed = checks.filter((c) => !c.pass);
  const report = {
    comparedAt: new Date().toISOString(),
    referenceStyle: stylePath,
    previewVideo: previewPath,
    overallPass: failed.length === 0,
    passedCount: checks.length - failed.length,
    totalChecks: checks.length,
    sideBySideHookSheet: hasSideBySide ? sideBySidePath : null,
    checks,
    actionItems: failed.map((f) => `[${f.metric}] ${f.advice}`),
  };

  const reportJsonPath = path.join(qaDir, "comparison-report.json");
  fs.writeFileSync(reportJsonPath, JSON.stringify(report, null, 2) + "\n", "utf-8");

  const mdLines = [
    `# Preview QA Comparison Report: \`${refStyle.slug}\``,
    "",
    `- **Reference style:** \`${stylePath}\``,
    `- **Preview video:** \`${previewPath}\``,
    `- **Result:** **${report.overallPass ? "PASS" : "NEEDS REFINEMENT"}** (${report.passedCount}/${report.totalChecks} checks passed)`,
    hasSideBySide ? `- **Side-by-side Hook Sheet:** \`${sideBySidePath}\`` : "",
    "",
    "| Metric | Reference | Preview | Delta | Status |",
    "| --- | --- | --- | --- | --- |",
    ...checks.map(
      (c) =>
        `| ${c.metric} | ${c.reference} | ${c.preview} | ${c.deltaPct !== undefined && c.deltaPct !== null ? `${c.deltaPct}%` : "-"} | ${c.pass ? "PASS" : "FIX"} |`,
    ),
    "",
    "## Action Items Before Final Render",
    ...(failed.length
      ? failed.map((f) => `- **${f.metric}:** ${f.advice}`)
      : ["- All measured metrics align within threshold. Visually inspect `comparison_hook.jpg` and scene stills before rendering `out/final/`."]),
    "",
  ];
  const reportMdPath = path.join(qaDir, "comparison-report.md");
  fs.writeFileSync(reportMdPath, mdLines.join("\n"), "utf-8");

  console.log(`[compare-preview] Result: ${report.overallPass ? "PASS" : "NEEDS REFINEMENT"} (${report.passedCount}/${report.totalChecks})`);
  console.log(`  - Report JSON : ${reportJsonPath}`);
  console.log(`  - Report MD   : ${reportMdPath}`);
  if (hasSideBySide) console.log(`  - Hook compare: ${sideBySidePath}`);
}

main();

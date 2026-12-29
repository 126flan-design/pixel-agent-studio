#!/usr/bin/env node
/**
 * Local offline Vietnamese / multilingual speech-to-text with word-level timestamps.
 * Uses Remotion's bundled FFmpeg + @remotion/install-whisper-cpp (CPU, small model).
 * Never overwrites original media files and never uploads audio externally.
 *
 * Usage:
 *   node scripts/transcribe-vi.mjs <input-audio-or-video> [--out <output-dir>] [--lang vi] [--fps 30]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createTikTokStyleCaptions } from "@remotion/captions";
import { toCaptions, transcribe } from "@remotion/install-whisper-cpp";
import {
  PROJECT_ROOT,
  WHISPER_LANGUAGE,
  WHISPER_MODEL,
  WHISPER_PATH,
  WHISPER_VERSION,
} from "./whisper-config.mjs";

function parseArgs(argv) {
  const args = { input: null, outDir: null, lang: WHISPER_LANGUAGE, fps: 30, combineMs: 1100 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out" && argv[i + 1]) {
      args.outDir = argv[++i];
    } else if (a === "--lang" && argv[i + 1]) {
      args.lang = argv[++i];
    } else if (a === "--fps" && argv[i + 1]) {
      args.fps = Number(argv[++i]) || 30;
    } else if (a === "--combine-ms" && argv[i + 1]) {
      args.combineMs = Number(argv[++i]) || 1100;
    } else if (!a.startsWith("-") && !args.input) {
      args.input = a;
    }
  }
  return args;
}

function convertTo16kMonoWav(inputPath, wavOutPath) {
  execFileSync(
    "npx",
    [
      "remotion",
      "ffmpeg",
      "-y",
      "-v",
      "error",
      "-i",
      inputPath,
      "-vn",
      "-ac",
      "1",
      "-ar",
      "16000",
      "-c:a",
      "pcm_s16le",
      wavOutPath,
    ],
    { cwd: PROJECT_ROOT, stdio: "inherit" },
  );
}

/**
 * Splits a short TikTok page text into strictly <= 2 balanced Vietnamese lines
 * so stacked diacritics never collide or overflow TikTok safe zones.
 */
function splitBalancedTwoLines(text, maxCharsPerLine = 26) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [""];
  if (clean.length <= maxCharsPerLine) return [clean];

  const words = clean.split(" ");
  if (words.length <= 1) return [clean];

  let bestIdx = Math.floor(words.length / 2);
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const left = words.slice(0, i).join(" ");
    const right = words.slice(i).join(" ");
    const diff = Math.abs(left.length - right.length);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return [words.slice(0, bestIdx).join(" "), words.slice(bestIdx).join(" ")];
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    console.error("Usage: node scripts/transcribe-vi.mjs <media-file> [--out <dir>] [--lang vi] [--fps 30]");
    process.exit(1);
  }

  const inputAbs = path.resolve(args.input);
  if (!fs.existsSync(inputAbs)) {
    console.error(`[transcribe-vi] Input not found: ${inputAbs}`);
    process.exit(1);
  }

  const baseName = path.parse(inputAbs).name;
  const outDir = path.resolve(args.outDir ?? path.join(PROJECT_ROOT, "out", "captions", baseName));
  fs.mkdirSync(outDir, { recursive: true });

  const tmpWav = path.join(os.tmpdir(), `sample-brand_whisper_${Date.now()}_${baseName}.wav`);
  try {
    console.log(`[transcribe-vi] Converting to 16kHz mono WAV via Remotion FFmpeg...`);
    convertTo16kMonoWav(inputAbs, tmpWav);

    console.log(`[transcribe-vi] Running whisper.cpp (model=${WHISPER_MODEL}, lang=${args.lang}, CPU)...`);
    const whisperCppOutput = await transcribe({
      inputPath: tmpWav,
      whisperPath: WHISPER_PATH,
      whisperCppVersion: WHISPER_VERSION,
      model: WHISPER_MODEL,
      tokenLevelTimestamps: true,
      language: args.lang,
      splitOnWord: true,
      printOutput: false,
    });

    const { captions } = toCaptions({ whisperCppOutput });
    const { pages } = createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: args.combineMs,
    });

    const cues = pages.map((page, idx) => {
      const startFrame = Math.round((page.startMs / 1000) * args.fps);
      const endMs =
        page.tokens.length > 0
          ? page.tokens[page.tokens.length - 1].toMs
          : page.startMs + page.durationMs;
      const endFrame = Math.max(startFrame + 2, Math.round((endMs / 1000) * args.fps));
      return {
        id: `cap-${String(idx + 1).padStart(3, "0")}`,
        startMs: page.startMs,
        endMs,
        startFrame,
        endFrame,
        text: page.text.trim(),
        lines: splitBalancedTwoLines(page.text),
        tokens: page.tokens.map((t) => ({
          text: t.text,
          fromMs: t.fromMs,
          toMs: t.toMs,
          startFrame: Math.round((t.fromMs / 1000) * args.fps),
          endFrame: Math.round((t.toMs / 1000) * args.fps),
        })),
      };
    });

    const fullTranscript = captions
      .map((c) => c.text)
      .join("")
      .replace(/\s+/g, " ")
      .trim();

    const rawPath = path.join(outDir, "whisper-raw.json");
    const wordsPath = path.join(outDir, "captions-words.json");
    const cuesPath = path.join(outDir, "tiktok-cues.json");
    const txtPath = path.join(outDir, "transcript.txt");

    fs.writeFileSync(rawPath, JSON.stringify(whisperCppOutput, null, 2));
    fs.writeFileSync(wordsPath, JSON.stringify(captions, null, 2));
    fs.writeFileSync(cuesPath, JSON.stringify(cues, null, 2));
    fs.writeFileSync(txtPath, fullTranscript + "\n");

    console.log(`[transcribe-vi] Done! Tokens: ${captions.length}, TikTok 2-line cues: ${cues.length}`);
    console.log(`[transcribe-vi] Outputs:`);
    console.log(`  - ${wordsPath}`);
    console.log(`  - ${cuesPath}`);
    console.log(`  - ${txtPath}`);
  } finally {
    if (fs.existsSync(tmpWav)) {
      fs.rmSync(tmpWav, { force: true });
    }
  }
}

main().catch((err) => {
  console.error("[transcribe-vi] Failed:", err);
  process.exit(1);
});

#!/usr/bin/env node
import {
  downloadWhisperModel,
  installWhisperCpp,
} from "@remotion/install-whisper-cpp";
import {
  WHISPER_MODEL,
  WHISPER_PATH,
  WHISPER_VERSION,
} from "./whisper-config.mjs";

async function main() {
  console.log(`[whisper-setup] Installing whisper.cpp v${WHISPER_VERSION} (CPU) -> ${WHISPER_PATH}`);
  const { alreadyExisted: binExisted } = await installWhisperCpp({
    to: WHISPER_PATH,
    version: WHISPER_VERSION,
    printOutput: true,
  });
  console.log(
    binExisted
      ? "[whisper-setup] whisper.cpp binary already installed."
      : "[whisper-setup] whisper.cpp compiled successfully on CPU.",
  );

  console.log(`[whisper-setup] Downloading multilingual "${WHISPER_MODEL}" model...`);
  const { alreadyExisted: modelExisted } = await downloadWhisperModel({
    model: WHISPER_MODEL,
    folder: WHISPER_PATH,
    printOutput: true,
  });
  console.log(
    modelExisted
      ? `[whisper-setup] Model "${WHISPER_MODEL}" already present.`
      : `[whisper-setup] Model "${WHISPER_MODEL}" downloaded successfully.`,
  );
}

main().catch((err) => {
  console.error("[whisper-setup] Failed:", err);
  process.exit(1);
});

import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, "..");

/**
 * Local CPU Whisper.cpp configuration (zero paid APIs, zero GPU/WebGPU required).
 * Uses multilingual "small" model (ggml-small.bin) for accurate Vietnamese transcription.
 */
export const WHISPER_PATH = path.join(PROJECT_ROOT, "whisper.cpp");
export const WHISPER_VERSION = "1.5.5";
export const WHISPER_MODEL = "small";
export const WHISPER_LANGUAGE = "vi";

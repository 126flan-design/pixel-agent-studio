import { VIDEO_CONFIG } from "../templates/videoConfig";

export interface ScriptBeat {
  id: string;
  /** Exact spoken line (Vietnamese with full diacritics) */
  text: string;
  /** Start time in seconds from voiceover/Whisper transcript */
  startSec: number;
  /** End time in seconds from voiceover/Whisper transcript */
  endSec: number;
  /** Optional asset category planned for this beat */
  assetType?: "footage" | "screen-recording" | "motion-graphics" | "image";
  /** Optional relative path inside public/ */
  assetPath?: string;
}

export interface TimelineSceneSegment extends ScriptBeat {
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
}

/**
 * Computes exact composition duration in frames from real voiceover duration.
 * Use inside Remotion's `calculateMetadata` with `getAudioDurationInSeconds`
 * from `@remotion/media-utils` or probed via `npx remotion ffprobe`.
 */
export function calculateVoiceoverDurationInFrames(
  audioDurationSeconds: number,
  fps = VIDEO_CONFIG.fps,
  tailPaddingSeconds = 0.5,
): number {
  const safeSeconds = Math.max(0.5, audioDurationSeconds + tailPaddingSeconds);
  return Math.ceil(safeSeconds * fps);
}

/**
 * Converts voiceover-aligned script beats into frame-accurate scene segments
 * so scene transitions sync tightly with each spoken line.
 */
export function buildVoiceSyncedTimeline(
  beats: ScriptBeat[],
  fps = VIDEO_CONFIG.fps,
): TimelineSceneSegment[] {
  return beats.map((beat) => {
    const startFrame = Math.round(beat.startSec * fps);
    const endFrame = Math.max(startFrame + 1, Math.round(beat.endSec * fps));
    return {
      ...beat,
      startFrame,
      endFrame,
      durationInFrames: endFrame - startFrame,
    };
  });
}

/**
 * Identifies beats in a storyboard that are still missing local media assets
 * so the producer can review gaps before final assembly.
 */
export function findMissingSceneAssets(
  beats: ScriptBeat[],
  availablePublicPaths: Set<string>,
): ScriptBeat[] {
  return beats.filter((beat) => {
    if (beat.assetType === "motion-graphics") {
      return false;
    }
    if (!beat.assetPath) {
      return true;
    }
    return !availablePublicPaths.has(beat.assetPath);
  });
}

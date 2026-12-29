import { interpolate } from "remotion";
import { linearTiming, springTiming } from "@remotion/transitions";

export interface SpeechInterval {
  /** Frame when speech starts */
  startFrame: number;
  /** Frame when speech ends */
  endFrame: number;
}

export interface AudioDuckingOptions {
  /** Base music volume when nobody is speaking (e.g. 0.35) */
  baseVolume?: number;
  /** Ducked music volume under dialogue (e.g. 0.12) */
  duckedVolume?: number;
  /** Attack/release ramp length in frames (e.g. 8 frames ~= 0.27s at 30fps) */
  rampFrames?: number;
}

/**
 * Smooth automatic audio ducking under voiceover dialogue intervals.
 */
export function calculateAudioDuckingVolume(
  frame: number,
  speechIntervals: SpeechInterval[],
  options: AudioDuckingOptions = {},
): number {
  const baseVolume = options.baseVolume ?? 0.35;
  const duckedVolume = options.duckedVolume ?? 0.12;
  const ramp = Math.max(1, options.rampFrames ?? 8);

  let minVolume = baseVolume;

  for (const { startFrame, endFrame } of speechIntervals) {
    if (frame >= startFrame && frame <= endFrame) {
      return duckedVolume;
    }

    if (frame >= startFrame - ramp && frame < startFrame) {
      const vol = interpolate(
        frame,
        [startFrame - ramp, startFrame],
        [baseVolume, duckedVolume],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      minVolume = Math.min(minVolume, vol);
    } else if (frame > endFrame && frame <= endFrame + ramp) {
      const vol = interpolate(
        frame,
        [endFrame, endFrame + ramp],
        [duckedVolume, baseVolume],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      minVolume = Math.min(minVolume, vol);
    }
  }

  return minVolume;
}

/**
 * Natural spring-driven transition timing for @remotion/transitions.
 */
export function createSpringTransition(durationInFrames = 16) {
  return springTiming({
    config: { damping: 20, stiffness: 140, mass: 0.9 },
    durationInFrames,
  });
}

/**
 * Clean linear timing for subtle crossfades or match cuts.
 */
export function createLinearTransition(durationInFrames = 12) {
  return linearTiming({ durationInFrames });
}

/**
 * Helper for J-cut (audio leads next visual) and L-cut (audio trails previous visual).
 */
export function computeCutOverlapFrames(
  type: "j-cut" | "l-cut",
  sceneBoundaryFrame: number,
  overlapFrames = 9,
): { audioStartFrame: number; visualStartFrame: number } {
  if (type === "j-cut") {
    return {
      audioStartFrame: Math.max(0, sceneBoundaryFrame - overlapFrames),
      visualStartFrame: sceneBoundaryFrame,
    };
  }
  return {
    audioStartFrame: sceneBoundaryFrame,
    visualStartFrame: sceneBoundaryFrame + overlapFrames,
  };
}

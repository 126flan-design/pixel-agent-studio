import { Easing, interpolate, spring } from "remotion";

export const SPRING_PRESETS = {
  /** Smooth editorial settle with zero jitter */
  cinematic: { damping: 18, stiffness: 110, mass: 0.9 },
  /** Crisp motion graphics entrance with subtle organic overshoot */
  snappy: { damping: 14, stiffness: 170, mass: 0.8 },
  /** Gentle floaty entrance for ambient cards and badges */
  gentle: { damping: 22, stiffness: 80, mass: 1.1 },
  /** Playful tactile bounce for coins or mascot reactions */
  tactile: { damping: 11, stiffness: 190, mass: 0.75 },
} as const;

export type SpringPresetName = keyof typeof SPRING_PRESETS;

/**
 * Natural organic camera drift (gentle gimbal breathing) so scenes never feel
 * like static PowerPoint slides.
 */
export function getCameraDrift(
  frame: number,
  fps: number,
  intensity = 1,
): { x: number; y: number; scale: number; rotate: number } {
  const t = frame / fps;
  return {
    x: Math.sin(t * 0.85) * 6 * intensity,
    y: Math.cos(t * 0.65) * 5 * intensity,
    scale: 1 + Math.sin(t * 0.45) * 0.012 * intensity,
    rotate: Math.sin(t * 0.55) * 0.35 * intensity,
  };
}

/**
 * Kinetic typography reveal with smooth spring settle and vertical slide.
 */
export function getKineticReveal(
  frame: number,
  fps: number,
  delayFrames = 0,
  preset: SpringPresetName = "cinematic",
  distancePx = 42,
): { opacity: number; translateY: number; scale: number; progress: number } {
  const progress = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: SPRING_PRESETS[preset],
  });

  const opacity = interpolate(frame - delayFrames, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return {
    opacity,
    translateY: interpolate(progress, [0, 1], [distancePx, 0]),
    scale: interpolate(progress, [0, 1], [0.95, 1]),
    progress,
  };
}

/**
 * Purposeful speed-ramp interpolation (fast acceleration through mid-motion,
 * buttery deceleration into the focal beat).
 */
export function getSpeedRampProgress(
  frame: number,
  startFrame: number,
  endFrame: number,
): number {
  return interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
}

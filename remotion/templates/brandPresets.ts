import { CREATOR_BRAND_PALETTE, SAMPLE_BRAND_PALETTE } from "./videoConfig";
import type { RemotionStylePreset } from "./styleSchema";

export type BrandPresetId = "creator-default" | "sample-brand";

export interface BrandVisualTokens {
  id: BrandPresetId;
  displayName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  surfaceLight: string;
  surfaceMid: string;
  glowRgba: string;
  secondaryGlowRgba: string;
  titleFont: string;
  bodyFont: string;
}

export const BRAND_VISUAL_TOKENS: Record<BrandPresetId, BrandVisualTokens> = {
  "creator-default": {
    id: "creator-default",
    displayName: "Creator Default Channel",
    primaryColor: CREATOR_BRAND_PALETTE.primary,
    secondaryColor: CREATOR_BRAND_PALETTE.secondary,
    accentColor: CREATOR_BRAND_PALETTE.accent,
    surfaceLight: CREATOR_BRAND_PALETTE.warmWhite,
    surfaceMid: CREATOR_BRAND_PALETTE.surface,
    glowRgba: "rgba(119, 84, 234, 0.22)",
    secondaryGlowRgba: "rgba(50, 157, 135, 0.20)",
    titleFont: "Be Vietnam Pro",
    bodyFont: "Montserrat",
  },
  "sample-brand": {
    id: "sample-brand",
    displayName: "Sample Campaign Brand",
    primaryColor: SAMPLE_BRAND_PALETTE.brandPrimary,
    secondaryColor: SAMPLE_BRAND_PALETTE.brandSecondary,
    accentColor: SAMPLE_BRAND_PALETTE.pureWhite,
    surfaceLight: SAMPLE_BRAND_PALETTE.blushWhite,
    surfaceMid: SAMPLE_BRAND_PALETTE.softSurface,
    glowRgba: "rgba(231, 100, 129, 0.20)",
    secondaryGlowRgba: "rgba(134, 100, 237, 0.22)",
    titleFont: "Be Vietnam Pro",
    bodyFont: "Montserrat",
  },
};

export function createBrandStylePreset(
  brandId: BrandPresetId,
  overrides: Partial<RemotionStylePreset> = {}
): RemotionStylePreset {
  const tokens = BRAND_VISUAL_TOKENS[brandId];
  return {
    width: 1080,
    height: 1920,
    fps: 30,
    targetShotDurationSec: 2.5,
    defaultTransition: "fade",
    transitionDurationFrames: 14,
    cameraDriftIntensity: 0.8,
    enableMotionBlur: false,
    primaryColor: tokens.primaryColor,
    accentColor: tokens.accentColor,
    cssColorFilter: "none",
    titleFont: tokens.titleFont,
    captionFont: tokens.bodyFont,
    maxCaptionLines: 2,
    audioDucking: {
      baseVolume: 0.35,
      duckedVolume: 0.12,
      rampFrames: 8,
    },
    ...overrides,
  };
}

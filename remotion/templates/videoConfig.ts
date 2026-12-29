import { loadFont as loadBeVietnamPro } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

export const VIDEO_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
  aspectRatio: "9:16" as const,
  codec: "h264" as const,
  pixelFormat: "yuv420p" as const,
};

/**
 * Vertical short-form UI safe zones (1080x1920).
 */
export const TIKTOK_SAFE_ZONE = {
  top: 150,
  bottom: 380,
  left: 60,
  right: 160,
  contentWidth: 1080 - 60 - 160,
  centerSafeWidth: 1080 - 120,
};

/**
 * Neutral creator starter palette (Studio 08 violet & mint).
 */
export const CREATOR_BRAND_PALETTE = {
  primary: "#7754EA",
  secondary: "#329D87",
  accent: "#FFBF49",
  surface: "#F2EFFF",
  ink: "#28253D",
  warmWhite: "#FFFDF9",
};

/**
 * Example campaign palette (coral & lavender).
 */
export const SAMPLE_BRAND_PALETTE = {
  brandPrimary: "#E76481",
  brandSecondary: "#8664ED",
  brandAccent: "#FFFFFF",
  softSurface: "#F6EEFF",
  blushWhite: "#FFF8FB",
  pureWhite: "#FFFFFF",
  gold: "#FFBF49",
  textDark: "#28253D",
  textMuted: "#6B5E80",
};

export const VIETNAMESE_TYPOGRAPHY = {
  titleLineHeight: 1.4,
  subtitleLineHeight: 1.38,
  captionLineHeight: 1.35,
  maxCaptionLines: 2,
  safeVerticalPadding: 10,
};

const beVietnamPro = loadBeVietnamPro("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["vietnamese", "latin"],
});

const montserrat = loadMontserrat("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["vietnamese", "latin"],
});

export const FONT_FAMILIES = {
  title: beVietnamPro.fontFamily,
  body: montserrat.fontFamily,
};

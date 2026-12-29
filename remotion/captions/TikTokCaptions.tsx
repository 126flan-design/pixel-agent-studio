import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FONT_FAMILIES,
  SAMPLE_BRAND_PALETTE,
  TIKTOK_SAFE_ZONE,
  VIETNAMESE_TYPOGRAPHY,
} from "../templates/videoConfig";
import { SPRING_PRESETS } from "../animations/springs";

export interface CaptionCue {
  id: string;
  startFrame: number;
  endFrame: number;
  /** Strictly 1 or 2 short lines for TikTok readability */
  lines: [string] | [string, string];
  /** Optional keyword to emphasize in brand accent color */
  highlight?: string;
}

interface TikTokCaptionsProps {
  cues: CaptionCue[];
  accentColor?: string;
  backgroundColor?: string;
  textColor?: string;
  /** Extra offset above TikTok's bottom safe zone (default 28px) */
  bottomOffsetPx?: number;
}

const renderLineWithHighlight = (
  line: string,
  highlight: string | undefined,
  accentColor: string,
) => {
  if (!highlight) {
    return line;
  }
  const idx = line.toLowerCase().indexOf(highlight.toLowerCase());
  if (idx === -1) {
    return line;
  }
  const before = line.slice(0, idx);
  const match = line.slice(idx, idx + highlight.length);
  const after = line.slice(idx + highlight.length);

  return (
    <>
      {before}
      <span style={{ color: accentColor, fontWeight: 800 }}>{match}</span>
      {after}
    </>
  );
};

/**
 * Vietnamese-safe TikTok caption overlay:
 * - Strictly capped at 2 lines
 * - Positioned inside TikTok safe zones (clear of bottom & right UI)
 * - Generous lineHeight & visible overflow so Vietnamese diacritics never clip
 */
export const TikTokCaptions: React.FC<TikTokCaptionsProps> = ({
  cues,
  accentColor = SAMPLE_BRAND_PALETTE.brandPrimary,
  backgroundColor = "rgba(255, 255, 255, 0.94)",
  textColor = SAMPLE_BRAND_PALETTE.textDark,
  bottomOffsetPx = 28,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCue = cues.find(
    (cue) => frame >= cue.startFrame && frame <= cue.endFrame,
  );

  if (!activeCue) {
    return null;
  }

  const localFrame = frame - activeCue.startFrame;
  const remainingFrames = activeCue.endFrame - frame;

  const enterProgress = spring({
    frame: localFrame,
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const fadeOut = interpolate(remainingFrames, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = Math.min(
    interpolate(localFrame, [0, 5], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    fadeOut,
  );

  const translateY = interpolate(enterProgress, [0, 1], [18, 0]);
  const safeLines = activeCue.lines.slice(
    0,
    VIETNAMESE_TYPOGRAPHY.maxCaptionLines,
  );

  return (
    <div
      style={{
        position: "absolute",
        left: TIKTOK_SAFE_ZONE.left,
        right: TIKTOK_SAFE_ZONE.right,
        bottom: TIKTOK_SAFE_ZONE.bottom + bottomOffsetPx,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      <div
        style={{
          backgroundColor,
          color: textColor,
          fontFamily: FONT_FAMILIES.body,
          fontSize: 34,
          fontWeight: 700,
          lineHeight: VIETNAMESE_TYPOGRAPHY.captionLineHeight,
          letterSpacing: "-0.01em",
          textAlign: "center",
          padding: "18px 30px",
          borderRadius: 24,
          boxShadow:
            "0 14px 36px rgba(165, 0, 100, 0.16), 0 2px 8px rgba(0, 0, 0, 0.06)",
          border: "1.5px solid rgba(216, 45, 139, 0.16)",
          backdropFilter: "blur(10px)",
          overflow: "visible",
          maxWidth: "100%",
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        {safeLines.map((line, i) => (
          <div
            key={`${activeCue.id}-${i}`}
            style={{
              paddingTop: 2,
              paddingBottom: 2,
              overflow: "visible",
              whiteSpace: "pre-wrap",
            }}
          >
            {renderLineWithHighlight(line, activeCue.highlight, accentColor)}
          </div>
        ))}
      </div>
    </div>
  );
};

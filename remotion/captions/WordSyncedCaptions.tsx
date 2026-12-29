import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FONT_FAMILIES,
  SAMPLE_BRAND_PALETTE,
  TIKTOK_SAFE_ZONE,
  VIETNAMESE_TYPOGRAPHY,
} from "../templates/videoConfig";
import { SPRING_PRESETS } from "../animations/springs";
import type { WordSyncedCue, WordToken } from "../templates/styleSchema";

interface WordSyncedCaptionsProps {
  cues: WordSyncedCue[];
  accentColor?: string;
  backgroundColor?: string;
  textColor?: string;
  bottomOffsetPx?: number;
}

/**
 * Splits cue tokens across at most 2 balanced Vietnamese lines while keeping
 * exact per-word startFrame/endFrame timing for active-word highlighting.
 */
function groupTokensIntoTwoLines(tokens: WordToken[]): WordToken[][] {
  const clean = tokens.filter((t) => t.text.trim().length > 0);
  if (clean.length === 0) return [];
  const fullLen = clean.reduce((acc, t) => acc + t.text.trim().length + 1, 0);
  if (fullLen <= 26 || clean.length <= 2) {
    return [clean];
  }

  let bestSplit = Math.ceil(clean.length / 2);
  let bestDiff = Infinity;
  for (let i = 1; i < clean.length; i++) {
    const l1 = clean
      .slice(0, i)
      .map((t) => t.text.trim())
      .join(" ").length;
    const l2 = clean
      .slice(i)
      .map((t) => t.text.trim())
      .join(" ").length;
    const diff = Math.abs(l1 - l2);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }
  return [clean.slice(0, bestSplit), clean.slice(bestSplit)];
}

/**
 * Word-level synchronized Vietnamese TikTok caption component driven directly
 * by `scripts/transcribe-vi.mjs` (`tiktok-cues.json`).
 * - Strictly capped at 2 lines
 * - Active word highlighted smoothly in sync with spoken timestamps
 * - Zero Vietnamese diacritic clipping (`overflow: visible`, generous lineHeight)
 */
export const WordSyncedCaptions: React.FC<WordSyncedCaptionsProps> = ({
  cues,
  accentColor = SAMPLE_BRAND_PALETTE.brandPrimary,
  backgroundColor = "rgba(255, 255, 255, 0.94)",
  textColor = SAMPLE_BRAND_PALETTE.textDark,
  bottomOffsetPx = 28,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCue = cues.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame,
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

  const opacity = Math.min(
    interpolate(localFrame, [0, 4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    interpolate(remainingFrames, [0, 4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const translateY = interpolate(enterProgress, [0, 1], [16, 0]);

  const tokenLines =
    activeCue.tokens && activeCue.tokens.length > 0
      ? groupTokensIntoTwoLines(activeCue.tokens)
      : null;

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
        zIndex: 60,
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
          textAlign: "center",
          padding: "18px 28px",
          borderRadius: 24,
          boxShadow:
            "0 14px 36px rgba(20, 10, 18, 0.18), 0 2px 8px rgba(0, 0, 0, 0.06)",
          border: "1.5px solid rgba(255, 255, 255, 0.65)",
          overflow: "visible",
          maxWidth: "100%",
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        {tokenLines
          ? tokenLines.slice(0, 2).map((lineTokens, lineIdx) => (
              <div
                key={`${activeCue.id}-tl-${lineIdx}`}
                style={{
                  paddingTop: 2,
                  paddingBottom: 2,
                  overflow: "visible",
                }}
              >
                {lineTokens.map((tok, tIdx) => {
                  const isActive =
                    frame >= tok.startFrame && frame <= tok.endFrame + 2;
                  return (
                    <span
                      key={`${activeCue.id}-${lineIdx}-${tIdx}`}
                      style={{
                        color: isActive ? accentColor : textColor,
                        fontWeight: isActive ? 800 : 700,
                      }}
                    >
                      {tIdx > 0 ? " " : ""}
                      {tok.text.trim()}
                    </span>
                  );
                })}
              </div>
            ))
          : activeCue.lines.slice(0, 2).map((line, i) => (
              <div
                key={`${activeCue.id}-l-${i}`}
                style={{ paddingTop: 2, paddingBottom: 2, overflow: "visible" }}
              >
                {line}
              </div>
            ))}
      </div>
    </div>
  );
};

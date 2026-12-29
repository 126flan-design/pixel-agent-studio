import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
  FONT_FAMILIES,
  SAMPLE_BRAND_PALETTE,
  TIKTOK_SAFE_ZONE,
  VIETNAMESE_TYPOGRAPHY,
} from "./videoConfig";
import { getCameraDrift, getKineticReveal } from "../animations/springs";
import {
  calculateAudioDuckingVolume,
  createLinearTransition,
  createSpringTransition,
} from "../transitions/presets";
import { StudioLighting } from "../effects/StudioLighting";
import { WordSyncedCaptions } from "../captions/WordSyncedCaptions";
import type {
  RemotionStylePreset,
  StyleDrivenVideoProps,
  StyleSceneItem,
} from "./styleSchema";

const StyleSceneView: React.FC<{
  scene: StyleSceneItem;
  preset: RemotionStylePreset;
}> = ({ scene, preset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drift = getCameraDrift(frame, fps, preset.cameraDriftIntensity);
  const progress = Math.min(1, frame / Math.max(1, scene.durationInFrames));

  let camScale = drift.scale;
  let camX = drift.x;
  if (scene.cameraMotion === "zoom-in") {
    camScale = interpolate(progress, [0, 1], [1.0, 1.09]);
  } else if (scene.cameraMotion === "zoom-out") {
    camScale = interpolate(progress, [0, 1], [1.09, 1.0]);
  } else if (scene.cameraMotion === "pan-left") {
    camX = interpolate(progress, [0, 1], [18, -18]);
  } else if (scene.cameraMotion === "pan-right") {
    camX = interpolate(progress, [0, 1], [-18, 18]);
  }

  const headReveal = getKineticReveal(frame, fps, 4, "cinematic", 36);
  const subReveal = getKineticReveal(frame, fps, 11, "gentle", 24);

  const isDefaultPink = preset.primaryColor.toUpperCase() === SAMPLE_BRAND_PALETTE.brandPrimary.toUpperCase();
  const bgMid = isDefaultPink ? SAMPLE_BRAND_PALETTE.blushWhite : `${preset.accentColor}`;
  const bgEnd = isDefaultPink ? SAMPLE_BRAND_PALETTE.softSurface : `${preset.primaryColor}22`;
  const primaryGlow = isDefaultPink ? "rgba(216, 45, 139, 0.18)" : `${preset.primaryColor}2E`;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(165deg, ${preset.accentColor} 0%, ${bgMid} 55%, ${bgEnd} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Media layer with reference color grading filter + camera movement */}
      {scene.mediaPath && scene.mediaType === "video" && (
        <AbsoluteFill
          style={{
            transform: `translate3d(${camX}px, ${drift.y}px, 0) scale(${camScale})`,
            filter: preset.cssColorFilter,
          }}
        >
          <Video
            src={staticFile(scene.mediaPath)}
            objectFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        </AbsoluteFill>
      )}

      {scene.mediaPath && scene.mediaType === "image" && (
        <AbsoluteFill
          style={{
            transform: `translate3d(${camX}px, ${drift.y}px, 0) scale(${camScale})`,
            filter: preset.cssColorFilter,
          }}
        >
          <Img
            src={staticFile(scene.mediaPath)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      )}

      <StudioLighting
        primaryGlow={primaryGlow}
        secondaryGlow="rgba(255, 255, 255, 0.55)"
        vignetteOpacity={0.12}
      />

      {/* Safe-zone headline overlay */}
      {(scene.headline || scene.subheadline) && (
        <div
          style={{
            position: "absolute",
            top: TIKTOK_SAFE_ZONE.top + 36,
            left: TIKTOK_SAFE_ZONE.left,
            right: TIKTOK_SAFE_ZONE.right,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            overflow: "visible",
          }}
        >
          {scene.headline && (
            <div
              style={{
                fontFamily: FONT_FAMILIES.title,
                fontSize: 68,
                fontWeight: 900,
                lineHeight: VIETNAMESE_TYPOGRAPHY.titleLineHeight,
                color:
                  scene.mediaType === "motion-card"
                    ? SAMPLE_BRAND_PALETTE.textDark
                    : "#FFFFFF",
                textShadow:
                  scene.mediaType === "motion-card"
                    ? "none"
                    : "0 8px 24px rgba(0, 0, 0, 0.35)",
                opacity: headReveal.opacity,
                transform: `translateY(${headReveal.translateY}px)`,
                paddingTop: 6,
                paddingBottom: 6,
                overflow: "visible",
              }}
            >
              {scene.headline}
            </div>
          )}

          {scene.subheadline && (
            <div
              style={{
                fontFamily: FONT_FAMILIES.body,
                fontSize: 32,
                fontWeight: 600,
                lineHeight: VIETNAMESE_TYPOGRAPHY.subtitleLineHeight,
                color:
                  scene.mediaType === "motion-card"
                    ? SAMPLE_BRAND_PALETTE.textMuted
                    : "rgba(255,255,255,0.92)",
                opacity: subReveal.opacity,
                transform: `translateY(${subReveal.translateY}px)`,
                paddingTop: 4,
                overflow: "visible",
              }}
            >
              {scene.subheadline}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * Reusable Remotion template that builds a commercial 9:16 TikTok video directly
 * from an analyzed `style.json` preset, raw assets, and word-level Whisper.cpp captions.
 */
export const StyleDrivenVideo: React.FC<StyleDrivenVideoProps> = ({
  preset,
  scenes,
  cues,
  voiceoverPath,
  musicPath,
}) => {
  const speechIntervals = cues.map((c) => ({
    startFrame: c.startFrame,
    endFrame: c.endFrame,
  }));

  const transFrames = Math.max(0, preset.transitionDurationFrames);
  const useSlide = preset.defaultTransition.includes("slide");

  return (
    <AbsoluteFill>
      <TransitionSeries>
        {scenes.map((scene, idx) => (
          <React.Fragment key={scene.id}>
            <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
              <StyleSceneView scene={scene} preset={preset} />
            </TransitionSeries.Sequence>
            {idx < scenes.length - 1 && transFrames > 0 && (
              <TransitionSeries.Transition
                presentation={
                  useSlide ? slide({ direction: "from-bottom" }) : fade()
                }
                timing={
                  useSlide
                    ? createSpringTransition(transFrames)
                    : createLinearTransition(transFrames)
                }
              />
            )}
          </React.Fragment>
        ))}
      </TransitionSeries>

      {voiceoverPath && <Audio src={staticFile(voiceoverPath)} volume={1} />}

      {musicPath && (
        <Audio
          src={staticFile(musicPath)}
          volume={(f) =>
            calculateAudioDuckingVolume(f, speechIntervals, preset.audioDucking)
          }
        />
      )}

      <WordSyncedCaptions
        cues={cues}
        accentColor={
          preset.primaryColor.toUpperCase() === "#FFFFFF"
            ? SAMPLE_BRAND_PALETTE.brandPrimary
            : preset.primaryColor
        }
      />
    </AbsoluteFill>
  );
};

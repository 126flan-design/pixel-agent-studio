import { Composition } from "remotion";
import { VIDEO_CONFIG } from "./templates/videoConfig";
import {
  STUDIO_SHOWCASE_DURATION_FRAMES,
  StudioShowcaseDemo,
} from "./compositions/StudioShowcaseDemo";
import { StyleDrivenVideo } from "./templates/StyleDrivenVideo";
import {
  StyleDrivenVideoProps,
  StyleDrivenVideoPropsSchema,
} from "./templates/styleSchema";

const DEFAULT_STYLE_DRIVEN_PROPS: StyleDrivenVideoProps = {
  preset: {
    width: VIDEO_CONFIG.width,
    height: VIDEO_CONFIG.height,
    fps: VIDEO_CONFIG.fps,
    targetShotDurationSec: 3.0,
    defaultTransition: "fade",
    transitionDurationFrames: 12,
    cameraDriftIntensity: 0.85,
    enableMotionBlur: false,
    primaryColor: "#7754EA",
    accentColor: "#FFFFFF",
    cssColorFilter: "brightness(1.02) contrast(1.04) saturate(1.05)",
    titleFont: "Be Vietnam Pro",
    captionFont: "Montserrat",
    maxCaptionLines: 2,
    audioDucking: {
      baseVolume: 0.35,
      duckedVolume: 0.12,
      rampFrames: 8,
    },
  },
  scenes: [
    {
      id: "s1",
      durationInFrames: 96,
      headline: "Pixel Agent Studio",
      subheadline: "Style-driven Remotion pipeline",
      mediaType: "motion-card",
      cameraMotion: "zoom-in",
    },
    {
      id: "s2",
      durationInFrames: 96,
      headline: "Bilingual Captions",
      subheadline: "Hỗ trợ tiếng Việt đầy đủ dấu",
      mediaType: "motion-card",
      cameraMotion: "subtle-drift",
    },
  ],
  cues: [
    {
      id: "demo-c1",
      startMs: 200,
      endMs: 2900,
      startFrame: 6,
      endFrame: 87,
      text: "Reusable style-driven video template",
      lines: ["Reusable style-driven", "video template"],
    },
    {
      id: "demo-c2",
      startMs: 3100,
      endMs: 5800,
      startFrame: 93,
      endFrame: 174,
      text: "Hỗ trợ phụ đề tiếng Việt đầy đủ dấu",
      lines: ["Hỗ trợ phụ đề tiếng Việt", "đầy đủ dấu"],
    },
  ],
};

function computeStyleDrivenDuration(props: StyleDrivenVideoProps): number {
  const sum = props.scenes.reduce((acc, s) => acc + s.durationInFrames, 0);
  const overlap =
    Math.max(0, props.scenes.length - 1) *
    Math.max(0, props.preset.transitionDurationFrames);
  return Math.max(30, sum - overlap);
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StudioShowcaseDemo"
        component={StudioShowcaseDemo}
        durationInFrames={STUDIO_SHOWCASE_DURATION_FRAMES}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />

      <Composition
        id="StyleDrivenVideo"
        component={StyleDrivenVideo}
        schema={StyleDrivenVideoPropsSchema}
        durationInFrames={computeStyleDrivenDuration(DEFAULT_STYLE_DRIVEN_PROPS)}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        defaultProps={DEFAULT_STYLE_DRIVEN_PROPS}
        calculateMetadata={({ props }) => ({
          durationInFrames: computeStyleDrivenDuration(props),
          fps: props.preset.fps || VIDEO_CONFIG.fps,
          width: props.preset.width || VIDEO_CONFIG.width,
          height: props.preset.height || VIDEO_CONFIG.height,
        })}
      />
    </>
  );
};

import { z } from "zod";

export const WordTokenSchema = z.object({
  text: z.string(),
  fromMs: z.number(),
  toMs: z.number(),
  startFrame: z.number(),
  endFrame: z.number(),
});

export const WordSyncedCueSchema = z.object({
  id: z.string(),
  startMs: z.number(),
  endMs: z.number(),
  startFrame: z.number(),
  endFrame: z.number(),
  text: z.string(),
  lines: z.array(z.string()).min(1).max(2),
  tokens: z.array(WordTokenSchema).optional(),
});

export const RemotionStylePresetSchema = z.object({
  width: z.number().default(1080),
  height: z.number().default(1920),
  fps: z.number().default(30),
  targetShotDurationSec: z.number().default(2.5),
  defaultTransition: z.string().default("fade"),
  transitionDurationFrames: z.number().default(14),
  cameraDriftIntensity: z.number().default(0.8),
  enableMotionBlur: z.boolean().default(false),
  primaryColor: z.string().default("#7754EA"),
  accentColor: z.string().default("#FFFFFF"),
  cssColorFilter: z.string().default("none"),
  titleFont: z.string().default("Be Vietnam Pro"),
  captionFont: z.string().default("Montserrat"),
  maxCaptionLines: z.number().default(2),
  audioDucking: z
    .object({
      baseVolume: z.number().default(0.35),
      duckedVolume: z.number().default(0.12),
      rampFrames: z.number().default(8),
    })
    .default({ baseVolume: 0.35, duckedVolume: 0.12, rampFrames: 8 }),
});

export const StyleSceneItemSchema = z.object({
  id: z.string(),
  durationInFrames: z.number().int().positive(),
  headline: z.string().optional(),
  subheadline: z.string().optional(),
  /** Optional relative path inside public/ (e.g. footage/clip1.mp4 or images/card1.png) */
  mediaPath: z.string().optional(),
  mediaType: z.enum(["video", "image", "motion-card"]).default("motion-card"),
  cameraMotion: z
    .enum(["static", "subtle-drift", "zoom-in", "zoom-out", "pan-left", "pan-right"])
    .default("subtle-drift"),
});

export const StyleDrivenVideoPropsSchema = z.object({
  preset: RemotionStylePresetSchema,
  scenes: z.array(StyleSceneItemSchema).min(1),
  cues: z.array(WordSyncedCueSchema).default([]),
  /** Optional voiceover relative path in public/ (e.g. audio/voiceover.mp3) */
  voiceoverPath: z.string().optional(),
  /** Optional background music relative path in public/ (e.g. music/bgm.mp3) */
  musicPath: z.string().optional(),
});

export type WordToken = z.infer<typeof WordTokenSchema>;
export type WordSyncedCue = z.infer<typeof WordSyncedCueSchema>;
export type RemotionStylePreset = z.infer<typeof RemotionStylePresetSchema>;
export type StyleSceneItem = z.infer<typeof StyleSceneItemSchema>;
export type StyleDrivenVideoProps = z.infer<typeof StyleDrivenVideoPropsSchema>;

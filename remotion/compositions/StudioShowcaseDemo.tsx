import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { PixelMascot } from "../components/PixelMascot";
import { FONT_FAMILIES } from "../templates/videoConfig";

export const STUDIO_SHOWCASE_DURATION_FRAMES = 300; // 10.0s @ 30fps

const SAFE_PAD = {
  paddingTop: 180,
  paddingBottom: 410,
  paddingLeft: 80,
  paddingRight: 180,
};

const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const fade = interpolate(frame, [0, 12, 85, 100], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #D9C8EE 0%, #F2EFFF 50%, #F1C99F 100%)",
        fontFamily: FONT_FAMILIES.title,
        opacity: fade,
      }}
    >
      <AbsoluteFill
        style={{
          ...SAFE_PAD,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 36,
        }}
      >
        <div
          style={{
            background: "#7754EA",
            color: "#FFFFFF",
            border: "5px solid #37304D",
            borderRadius: 24,
            padding: "14px 32px",
            fontSize: 30,
            fontWeight: 800,
            boxShadow: "0 6px 0 #37304D",
            transform: `scale(${0.85 + 0.15 * pop})`,
          }}
        >
          STUDIO 08 · OPEN SOURCE
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 66,
            lineHeight: 1.4,
            fontWeight: 900,
            color: "#28253D",
            textAlign: "center",
            overflow: "visible",
            padding: "10px 0",
          }}
        >
          Pixel Agent Studio
        </h1>

        <p
          style={{
            margin: 0,
            fontFamily: FONT_FAMILIES.body,
            fontSize: 34,
            lineHeight: 1.4,
            fontWeight: 700,
            color: "#4F3F75",
            textAlign: "center",
            overflow: "visible",
          }}
        >
          8 AI Agents · Văn phòng Pixel trực tiếp
        </p>

        <div style={{ display: "flex", gap: 28, marginTop: 12 }}>
          <PixelMascot shirtColor="#8664ED" hairColor="#473453" size={180} label="Producer" />
          <PixelMascot shirtColor="#329D87" hairColor="#4D3343" size={180} carryFolder label="Writer" />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneHandoff: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slide = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const fade = interpolate(frame, [0, 12, 85, 100], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const walkX = interpolate(frame, [10, 70], [-90, 90], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(155deg, #FFFDF9 0%, #E6D9F7 65%, #D9C8EE 100%)",
        fontFamily: FONT_FAMILIES.title,
        opacity: fade,
      }}
    >
      <AbsoluteFill
        style={{
          ...SAFE_PAD,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 40,
        }}
      >
        <div
          style={{
            background: "#FFBF49",
            color: "#37304D",
            border: "5px solid #37304D",
            borderRadius: 20,
            padding: "12px 28px",
            fontSize: 28,
            fontWeight: 800,
            boxShadow: "0 5px 0 #37304D",
          }}
        >
          Bàn giao thực tế · SQLite Events
        </div>

        <h2
          style={{
            margin: 0,
            fontSize: 56,
            lineHeight: 1.4,
            fontWeight: 900,
            color: "#28253D",
            textAlign: "center",
            overflow: "visible",
            padding: "10px 0",
            transform: `translateY(${(1 - slide) * 28}px)`,
          }}
        >
          Phụ đề tiếng Việt đầy đủ dấu
        </h2>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            background: "#FFFFFF",
            border: "5px solid #37304D",
            borderRadius: 28,
            padding: "36px 28px",
            width: "100%",
            boxShadow: "0 8px 0 #37304D",
          }}
        >
          <div style={{ transform: `translateX(${walkX * 0.25}px)` }}>
            <PixelMascot shirtColor="#E78844" hairColor="#343146" size={160} carryFolder label="Director" />
          </div>
          <div style={{ fontSize: 56, fontWeight: 900, color: "#7754EA" }}>→</div>
          <PixelMascot shirtColor="#4173BA" hairColor="#2C384B" size={160} label="Editor" />
        </div>

        <p
          style={{
            margin: 0,
            fontFamily: FONT_FAMILIES.body,
            fontSize: 32,
            lineHeight: 1.42,
            fontWeight: 700,
            color: "#37304D",
            textAlign: "center",
            overflow: "visible",
          }}
        >
          Tự động dựng video 9:16 chuẩn vùng an toàn
        </p>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneQaAndCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bounce = spring({ frame, fps, config: { damping: 12, stiffness: 130 } });
  const fade = interpolate(frame, [0, 12, 92, 100], [0, 1, 1, 0.95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #E1F8EB 0%, #F2EFFF 55%, #D9C8EE 100%)",
        fontFamily: FONT_FAMILIES.title,
        opacity: fade,
      }}
    >
      <AbsoluteFill
        style={{
          ...SAFE_PAD,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 36,
        }}
      >
        <div
          style={{
            background: "#79AE42",
            color: "#FFFFFF",
            border: "5px solid #37304D",
            borderRadius: 24,
            padding: "14px 32px",
            fontSize: 30,
            fontWeight: 800,
            boxShadow: "0 6px 0 #37304D",
            transform: `scale(${0.9 + 0.1 * bounce})`,
          }}
        >
          Kiểm duyệt độc lập · 100 Điểm
        </div>

        <h2
          style={{
            margin: 0,
            fontSize: 58,
            lineHeight: 1.4,
            fontWeight: 900,
            color: "#28253D",
            textAlign: "center",
            overflow: "visible",
            padding: "10px 0",
          }}
        >
          Sẵn sàng dựng video đầu tiên?
        </h2>

        <PixelMascot shirtColor="#79AE42" hairColor="#943E4B" size={200} label="QA Approved" />

        <div
          style={{
            background: "#28253D",
            color: "#FFFAF0",
            borderRadius: 20,
            padding: "18px 28px",
            fontFamily: FONT_FAMILIES.body,
            fontSize: 28,
            fontWeight: 700,
            textAlign: "center",
            lineHeight: 1.4,
            overflow: "visible",
          }}
        >
          github.com/126flan-design/pixel-agent-studio
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const StudioShowcaseDemo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={100}>
        <SceneIntro />
      </Sequence>
      <Sequence from={100} durationInFrames={100}>
        <SceneHandoff />
      </Sequence>
      <Sequence from={200} durationInFrames={100}>
        <SceneQaAndCta />
      </Sequence>
    </AbsoluteFill>
  );
};

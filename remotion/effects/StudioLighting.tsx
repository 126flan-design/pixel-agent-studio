import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

interface StudioLightingProps {
  primaryGlow?: string;
  secondaryGlow?: string;
  vignetteOpacity?: number;
}

/**
 * Cinematic studio lighting layer: drifting soft key light, subtle rim glow,
 * and delicate ambient vignette to give motion graphics physical depth.
 */
export const StudioLighting: React.FC<StudioLightingProps> = ({
  primaryGlow = "rgba(216, 45, 139, 0.22)",
  secondaryGlow = "rgba(255, 255, 255, 0.85)",
  vignetteOpacity = 0.08,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const keyX = 24 + Math.sin(t * 0.7) * 8;
  const keyY = 18 + Math.cos(t * 0.55) * 6;
  const rimX = 78 + Math.cos(t * 0.6) * 7;
  const rimY = 72 + Math.sin(t * 0.8) * 6;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Soft drifting top-left key light */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at ${keyX}% ${keyY}%, ${secondaryGlow} 0%, rgba(255,255,255,0) 52%)`,
        }}
      />
      {/* Warm pink studio rim bounce */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at ${rimX}% ${rimY}%, ${primaryGlow} 0%, rgba(216,45,139,0) 55%)`,
        }}
      />
      {/* Subtle studio vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(84, 8, 52, ${vignetteOpacity}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

interface DepthCard3DProps {
  children: React.ReactNode;
  rotateX?: number;
  rotateY?: number;
  translateZ?: number;
  style?: React.CSSProperties;
}

/**
 * 3D perspective wrapper with soft multi-layer studio shadow.
 */
export const DepthCard3D: React.FC<DepthCard3DProps> = ({
  children,
  rotateX = 0,
  rotateY = 0,
  translateZ = 0,
  style,
}) => {
  return (
    <div style={{ perspective: 1400, transformStyle: "preserve-3d" }}>
      <div
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(${translateZ}px)`,
          transformStyle: "preserve-3d",
          willChange: "transform",
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

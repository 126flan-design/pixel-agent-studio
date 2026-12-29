import React from "react";
import { useCurrentFrame } from "remotion";

interface PixelMascotProps {
  shirtColor: string;
  hairColor: string;
  size?: number;
  carryFolder?: boolean;
  label?: string;
}

/**
 * Original Studio 08 pixel-art character component rendered with crisp SVG blocks.
 * Pure deterministic animation driven strictly by Remotion's current frame.
 */
export const PixelMascot: React.FC<PixelMascotProps> = ({
  shirtColor,
  hairColor,
  size = 180,
  carryFolder = false,
  label,
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 7) * 4;
  const blink = frame % 75 > 70;
  const ink = "#37304D";
  const skin = "#FFD5A7";
  const gold = "#FFBF49";
  const snow = "#FFFAF0";

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <svg
        width={size}
        height={size}
        viewBox="-24 -50 48 56"
        style={{ imageRendering: "pixelated", overflow: "visible" }}
      >
        <ellipse cx="0" cy="1" rx="13" ry="3" fill="rgba(55,48,77,0.22)" />
        <g transform={`translate(0, ${bob.toFixed(2)})`}>
          {/* Legs */}
          <rect x="-8" y="-9" width="7" height="10" fill={ink} />
          <rect x="-7" y="-8" width="5" height="8" fill="#43466C" />
          <rect x="-7" y="-2" width="5" height="2" fill={snow} />
          <rect x="2" y="-9" width="7" height="10" fill={ink} />
          <rect x="3" y="-8" width="5" height="8" fill="#43466C" />
          <rect x="3" y="-2" width="5" height="2" fill={snow} />

          {/* Torso */}
          <rect x="-9" y="-22" width="19" height="15" fill={ink} />
          <rect x="-8" y="-21" width="17" height="13" fill={shirtColor} />
          <rect x="-1" y="-19" width="2" height="7" fill={snow} />

          {/* Arms */}
          <rect x="-13" y="-19" width="6" height="11" fill={ink} />
          <rect x="-12" y="-18" width="4" height="9" fill={shirtColor} />
          <rect x="-12" y="-12" width="4" height="3" fill={skin} />

          <rect x="8" y="-19" width="6" height="11" fill={ink} />
          <rect x="9" y="-18" width="4" height="9" fill={shirtColor} />
          <rect x="9" y="-12" width="4" height="3" fill={skin} />

          {/* Head & Hair */}
          <rect x="-13" y="-39" width="27" height="19" fill={ink} />
          <rect x="-12" y="-38" width="25" height="17" fill={hairColor} />
          <rect x="-10" y="-42" width="21" height="5" fill={ink} />
          <rect x="-9" y="-41" width="19" height="4" fill={hairColor} />
          <rect x="-9" y="-34" width="20" height="15" fill={ink} />
          <rect x="-8" y="-33" width="18" height="13" fill={skin} />
          <rect x="-10" y="-36" width="21" height="5" fill={hairColor} />

          {/* Eyes & Blush */}
          <rect x="-5" y="-29" width="2" height={blink ? 1 : 4} fill={ink} />
          <rect x="4" y="-29" width="2" height={blink ? 1 : 4} fill={ink} />
          <rect x="-7" y="-24" width="3" height="2" fill="#EE9079" />
          <rect x="5" y="-24" width="3" height="2" fill="#EE9079" />
          <rect x="-1" y="-22" width="3" height="1" fill={ink} />

          {/* Optional handoff folder */}
          {carryFolder ? (
            <g transform="translate(5, -15)">
              <rect x="0" y="0" width="15" height="11" fill={ink} />
              <rect x="1" y="1" width="13" height="9" fill={gold} />
              <rect x="2" y="-1" width="6" height="2" fill={gold} />
              <rect x="3" y="4" width="9" height="2" fill={snow} />
            </g>
          ) : null}
        </g>
      </svg>
      {label ? (
        <div
          style={{
            background: "#FFFAF0",
            border: "3px solid #37304D",
            borderRadius: 12,
            padding: "6px 14px",
            fontSize: 22,
            fontWeight: 800,
            color: "#37304D",
            boxShadow: "0 4px 0 #37304D",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

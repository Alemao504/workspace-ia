import { useEffect, useRef } from "react";

export interface NeonLionProps {
  state: "idle" | "roaring" | "working" | "inactive";
  width?: number;
  height?: number;
  onRoarComplete?: () => void;
  /** If true, renders as a full image using the generated PNG asset */
  useImage?: boolean;
}

const LION_IMAGE_SRC = "/assets/generated/lion-avatar-neon.dim_400x400.png";

const KEYFRAMES = `
  @keyframes nlLedPulse {
    0%, 100% { opacity: 0.6; }
    50%       { opacity: 1.0; }
  }
  @keyframes nlLedPulseFast {
    0%, 100% { opacity: 0.7; }
    50%       { opacity: 1.0; }
  }
  @keyframes nlFlicker {
    0%   { opacity: 1.0; filter: brightness(2.2); }
    15%  { opacity: 0.3; filter: brightness(0.4); }
    30%  { opacity: 1.0; filter: brightness(2.4); }
    45%  { opacity: 0.5; filter: brightness(0.7); }
    60%  { opacity: 1.0; filter: brightness(1.8); }
    100% { opacity: 1.0; filter: brightness(1.0); }
  }
  @keyframes nlJawOpen {
    0%   { transform: translateY(0px); }
    100% { transform: translateY(16px); }
  }
  @keyframes nlJawClose {
    0%   { transform: translateY(16px); }
    100% { transform: translateY(0px); }
  }
  @keyframes nlWorkShift {
    0%   { filter: hue-rotate(0deg) brightness(1.1); }
    50%  { filter: hue-rotate(20deg) brightness(1.35); }
    100% { filter: hue-rotate(0deg) brightness(1.1); }
  }
  @keyframes nlRoarBurst {
    0%   { transform: scale(1.0); opacity: 0; }
    20%  { transform: scale(1.12); opacity: 0.7; }
    100% { transform: scale(1.5);  opacity: 0; }
  }
  @keyframes nlBreathe {
    0%, 100% { transform: scale(1.0); }
    50%       { transform: scale(1.022); }
  }
  @keyframes nlEyeScan {
    0%, 100% { transform: translateX(0px); }
    30%  { transform: translateX(-2.5px); }
    70%  { transform: translateX(2.5px); }
  }
  @keyframes nlEyePulse {
    0%, 100% { opacity: 0.85; filter: brightness(1.0); }
    50% { opacity: 1.0; filter: brightness(1.6); }
  }
  @keyframes nlManePulse {
    0%, 100% { opacity: 0.8; }
    50% { opacity: 1.0; }
  }
  @keyframes nlImageRoar {
    0%   { transform: scale(1.0); filter: brightness(1) saturate(1); }
    20%  { transform: scale(1.08); filter: brightness(1.5) saturate(1.4); }
    60%  { transform: scale(1.04); filter: brightness(1.2) saturate(1.2); }
    100% { transform: scale(1.0); filter: brightness(1) saturate(1); }
  }
  @keyframes nlImageWork {
    0%, 100% { filter: brightness(1) saturate(1) hue-rotate(0deg); }
    50%       { filter: brightness(1.12) saturate(1.2) hue-rotate(12deg); }
  }
  @keyframes nlImageIdle {
    0%, 100% { transform: scale(1.0); filter: brightness(1) drop-shadow(0 0 8px rgba(255,107,53,0.3)); }
    50%       { transform: scale(1.012); filter: brightness(1.05) drop-shadow(0 0 16px rgba(255,107,53,0.5)); }
  }
`;

// ─── Color map: distance from center determines neon color ───────────────────
function ledColor(x: number, y: number, inactive: boolean): string {
  if (inactive) return "#2a2a2a";
  const cx = 200;
  const cy = 200;
  const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
  if (dist > 160) return "#FF4500";
  if (dist > 140) return "#FF6B00";
  if (dist > 120) return "#FF8C00";
  if (dist > 100) return "#FFAA00";
  if (dist > 80) return "#FFD700";
  if (dist > 60) return "#00EEFF";
  if (dist > 40) return "#00CCFF";
  if (dist > 20) return "#0099FF";
  return "#0066FF";
}

interface Pixel {
  col: number;
  row: number;
  layer: "mane" | "face" | "jaw" | "eye_l" | "eye_r" | "brow";
}

function buildPixels(): Pixel[] {
  const pixels: Pixel[] = [];
  const add = (cols: number[], row: number, layer: Pixel["layer"]) => {
    for (const col of cols) pixels.push({ col, row, layer });
  };

  // ── OUTER MANE ── (large, lush, lion mane)
  // Top crown
  add([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], -18, "mane");
  add([-9, -8, -7, 7, 8, 9], -17, "mane");
  add([-12, -11, -10, 10, 11, 12], -16, "mane");
  add([-14, -13, -12, 12, 13, 14], -15, "mane");
  add([-15, -14, -13, 13, 14, 15], -14, "mane");
  add([-16, -15, -14, 14, 15, 16], -13, "mane");
  // Ear tufts
  add([-12, -11, -10, -9], -16, "mane");
  add([-11, -10, -9], -17, "mane");
  add([-10, -9], -18, "mane");
  add([9, 10, 11, 12], -16, "mane");
  add([9, 10, 11], -17, "mane");
  add([9, 10], -18, "mane");
  // Side mane (wide and full)
  for (let r = -12; r <= 12; r++) {
    add([-17, -16], r, "mane");
    add([16, 17], r, "mane");
  }
  for (let r = -10; r <= 10; r++) {
    add([-18], r, "mane");
    add([18], r, "mane");
  }
  // Maze cross-connectors in mane (horizontal runs)
  add([-16, -15, -14, -13], -10, "mane");
  add([13, 14, 15, 16], -10, "mane");
  add([-16, -15, -14, -13], -5, "mane");
  add([13, 14, 15, 16], -5, "mane");
  add([-16, -15, -14, -13], 0, "mane");
  add([13, 14, 15, 16], 0, "mane");
  add([-16, -15, -14, -13], 5, "mane");
  add([13, 14, 15, 16], 5, "mane");
  add([-16, -15, -14, -13], 10, "mane");
  add([13, 14, 15, 16], 10, "mane");
  // Mane bottom arc
  add([-15, -14, -13, 13, 14, 15], 13, "mane");
  add([-14, -13, -12, 12, 13, 14], 14, "mane");
  add([-12, -11, -10, 10, 11, 12], 15, "mane");
  add([-9, -8, -7, -6, -5, 5, 6, 7, 8, 9], 16, "mane");
  add([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], 17, "mane");
  // Inner mane maze lines (texture)
  add([-14, -13, -12, -11], -8, "mane");
  add([11, 12, 13, 14], -8, "mane");
  add([-14, -13, -12, -11], -2, "mane");
  add([11, 12, 13, 14], -2, "mane");
  add([-14, -13, -12, -11], 4, "mane");
  add([11, 12, 13, 14], 4, "mane");
  add([-14, -13, -12, -11], 9, "mane");
  add([11, 12, 13, 14], 9, "mane");

  // ── FACE BORDER (inner circle) ──
  add([-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], -13, "face");
  add([-10, -9, -8, 8, 9, 10], -12, "face");
  add([-11, -10, 10, 11], -11, "face");
  add([-12, -11, 11, 12], -10, "face");
  for (let r = -9; r <= 9; r++) {
    add([-12, 12], r, "face");
  }
  add([-12, -11, 11, 12], 10, "face");
  add([-11, -10, 10, 11], 11, "face");
  add([-10, -9, -8, 8, 9, 10], 12, "face");
  add([-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], 13, "face");

  // Forehead / brow ridge
  add(
    [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    -10,
    "face",
  );
  add([-10, -9, -8, 8, 9, 10], -9, "face");
  add([-10, 10], -8, "face");

  // Cheeks (wide horizontal runs)
  add([-11, -10, -9, -8, -7, -6], -3, "face");
  add([6, 7, 8, 9, 10, 11], -3, "face");
  add([-11, -10, -9, -8, -7, -6], -1, "face");
  add([6, 7, 8, 9, 10, 11], -1, "face");
  add([-11, -10, -9, -8, -7, -6], 1, "face");
  add([6, 7, 8, 9, 10, 11], 1, "face");
  add([-11, -10, -9, -8, -7, -6], 3, "face");
  add([6, 7, 8, 9, 10, 11], 3, "face");

  // Nose bridge
  add([-1, 0, 1], -6, "face");
  add([-1, 0, 1], -5, "face");
  add([-1, 0, 1], -4, "face");
  add([-1, 0, 1], -3, "face");
  add([-1, 0, 1], -2, "face");
  // Nose pad
  add([-3, -2, -1, 0, 1, 2, 3], -1, "face");
  add([-2, -1, 0, 1, 2], 0, "face");
  add([-1, 0, 1], 1, "face");
  // Muzzle horizontal lines
  add([-8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8], 4, "face");
  add([-8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8], 5, "face");
  add([-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], 6, "face");
  add([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], 7, "face");
  // Muzzle verticals
  for (let r = 4; r <= 8; r++) {
    add([-7, 7], r, "face");
    add([-4, 4], r, "face");
    add([-1, 1], r, "face");
  }
  // Whiskers
  add([-12, -11, -10, -9, -8], 3, "face");
  add([8, 9, 10, 11, 12], 3, "face");
  add([-12, -11, -10, -9, -8], 4, "face");
  add([8, 9, 10, 11, 12], 4, "face");
  add([-12, -11, -10, -9, -8], 5, "face");
  add([8, 9, 10, 11, 12], 5, "face");

  // ── BROWS ──
  add([-10, -9, -8, -7, -6, -5], -8, "brow");
  add([5, 6, 7, 8, 9, 10], -8, "brow");
  add([-10, -9, -8, -7], -7, "brow");
  add([7, 8, 9, 10], -7, "brow");

  // ── EYES ──
  // Left eye: wider almond shape, rows -7 to -4
  add([-10, -9, -8, -7, -6, -5, -4], -7, "eye_l");
  add([-11, -4], -6, "eye_l");
  add([-11, -10, -4, -3], -5, "eye_l");
  add([-10, -9, -8, -7, -6, -5, -4], -4, "eye_l");
  // Iris / pupil
  add([-10, -9, -8, -7, -6, -5], -6, "eye_l");
  add([-10, -9, -8, -7, -6, -5], -5, "eye_l");

  // Right eye: symmetric
  add([4, 5, 6, 7, 8, 9, 10], -7, "eye_r");
  add([4, 11], -6, "eye_r");
  add([3, 4, 10, 11], -5, "eye_r");
  add([4, 5, 6, 7, 8, 9, 10], -4, "eye_r");
  // Iris / pupil
  add([5, 6, 7, 8, 9, 10], -6, "eye_r");
  add([5, 6, 7, 8, 9, 10], -5, "eye_r");

  // ── JAW ──
  add(
    [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    9,
    "jaw",
  );
  add([-8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8], 10, "jaw");
  add([-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], 11, "jaw");
  add([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], 12, "jaw");
  add([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], 13, "jaw");
  add([-4, -3, -2, -1, 0, 1, 2, 3, 4], 14, "jaw");
  // Teeth (white)
  add([-6, -4, -2, 0, 2, 4, 6], 9, "jaw");
  add([-5, -3, -1, 1, 3, 5], 10, "jaw");

  return pixels;
}

const ALL_PIXELS = buildPixels();
const GRID_STEP = 10;
const SQ = 5;
const CX = 200;
const CY = 200;

export default function NeonLionSVG({
  state,
  width = 400,
  height = 400,
  onRoarComplete,
  useImage = false,
}: NeonLionProps) {
  const jawRef = useRef<SVGGElement | null>(null);
  const eyeGroupRef = useRef<SVGGElement | null>(null);
  const roarTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const jawTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Handle roar jaw animation
  useEffect(() => {
    if (state === "roaring") {
      jawTimer.current = setTimeout(() => {
        if (jawRef.current) {
          jawRef.current.style.animation = "nlJawOpen 0.3s ease-out forwards";
        }
        setTimeout(() => {
          if (jawRef.current) {
            jawRef.current.style.animation = "nlJawClose 0.5s ease-in forwards";
          }
        }, 700);
      }, 100);

      roarTimer.current = setTimeout(() => {
        onRoarComplete?.();
      }, 1600);
    }
    return () => {
      if (roarTimer.current) clearTimeout(roarTimer.current);
      if (jawTimer.current) clearTimeout(jawTimer.current);
    };
  }, [state, onRoarComplete]);

  useEffect(() => {
    if (state !== "roaring" && jawRef.current) {
      jawRef.current.style.animation = "";
      jawRef.current.style.transform = "translateY(0px)";
    }
  }, [state]);

  const inactive = state === "inactive";
  const isWorking = state === "working";
  const isRoaring = state === "roaring";

  // ── Image mode: use generated PNG with CSS animations ──────────────────────
  if (useImage) {
    const imgStyle: React.CSSProperties = inactive
      ? { filter: "grayscale(1) opacity(0.4)", transition: "filter 0.5s" }
      : isRoaring
        ? { animation: "nlImageRoar 1.6s ease-out forwards" }
        : isWorking
          ? { animation: "nlImageWork 3s ease-in-out infinite" }
          : { animation: "nlImageIdle 4s ease-in-out infinite" };

    return (
      <>
        <style>{KEYFRAMES}</style>
        <img
          src={LION_IMAGE_SRC}
          alt="WORKSPACE IA Lion"
          draggable={false}
          style={{
            width,
            height,
            objectFit: "contain",
            display: "block",
            ...imgStyle,
          }}
        />
      </>
    );
  }

  // ── SVG procedural mode ────────────────────────────────────────────────────
  const outerGroupStyle: React.CSSProperties = !inactive
    ? isRoaring
      ? {
          animation: "nlFlicker 0.5s ease-out 0.1s forwards",
          transformOrigin: `${CX}px ${CY}px`,
        }
      : isWorking
        ? {
            animation: "nlWorkShift 3.5s ease-in-out infinite",
            transformOrigin: `${CX}px ${CY}px`,
          }
        : {
            animation: "nlBreathe 3.5s ease-in-out infinite",
            transformOrigin: `${CX}px ${CY}px`,
          }
    : {};

  const ledBaseAnim: React.CSSProperties = !inactive
    ? {
        animation: `${isWorking ? "nlLedPulseFast" : "nlLedPulse"} ${isWorking ? "1.2s" : "2.8s"} ease-in-out infinite`,
      }
    : {};

  const eyeAnim: React.CSSProperties = !inactive
    ? isWorking
      ? { animation: "nlEyeScan 2s ease-in-out infinite" }
      : {
          animation: `nlEyePulse ${isRoaring ? "0.4s" : "2s"} ease-in-out infinite`,
        }
    : {};

  const maneAnim: React.CSSProperties = !inactive
    ? {
        animation: `nlManePulse ${isWorking ? "1.0s" : "2.5s"} ease-in-out infinite`,
      }
    : {};

  const manePx = ALL_PIXELS.filter((p) => p.layer === "mane");
  const facePx = ALL_PIXELS.filter((p) => p.layer === "face");
  const browPx = ALL_PIXELS.filter((p) => p.layer === "brow");
  const jawPx = ALL_PIXELS.filter((p) => p.layer === "jaw");
  const eyeLPx = ALL_PIXELS.filter((p) => p.layer === "eye_l");
  const eyeRPx = ALL_PIXELS.filter((p) => p.layer === "eye_r");

  const renderSquare = (
    p: Pixel,
    idx: number,
    isEye = false,
    isJawTooth = false,
  ) => {
    const sx = CX + p.col * GRID_STEP - SQ / 2;
    const sy = CY + p.row * GRID_STEP - SQ / 2;
    const color = ledColor(sx + SQ / 2, sy + SQ / 2, inactive);
    const finalColor = isJawTooth && !inactive ? "#FFFFFF" : color;
    const eyeOverride = isEye && !inactive ? "#FFD700" : undefined;

    return (
      <rect
        key={`${p.layer}-${idx}`}
        x={sx}
        y={sy}
        width={SQ}
        height={SQ}
        fill={eyeOverride ?? finalColor}
        rx={0.6}
        ry={0.6}
        filter={
          inactive ? undefined : isEye ? "url(#nlGlowBright)" : "url(#nlGlow)"
        }
      />
    );
  };

  const isToothPixel = (p: Pixel) =>
    p.layer === "jaw" &&
    (p.row === 9 || p.row === 10) &&
    [-6, -4, -2, 0, 2, 4, 6, -5, -3, -1, 1, 3, 5].includes(p.col);

  return (
    <>
      <style>{KEYFRAMES}</style>
      <svg
        viewBox="0 0 400 400"
        width={width}
        height={height}
        style={{
          background: "transparent",
          display: "block",
          overflow: "visible",
        }}
        role="img"
        aria-label="WORKSPACE IA Lion"
      >
        <title>WORKSPACE IA</title>
        <defs>
          <filter id="nlGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter
            id="nlGlowBright"
            x="-100%"
            y="-100%"
            width="300%"
            height="300%"
          >
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="nlAmbient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF8C00" stopOpacity="0.10" />
            <stop offset="55%" stopColor="#0055FF" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nlEyeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD700" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FF8C00" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient glow */}
        {!inactive && (
          <ellipse cx="200" cy="200" rx="195" ry="195" fill="url(#nlAmbient)" />
        )}

        {/* Eye glow halos */}
        {!inactive && (
          <>
            <ellipse
              cx="158"
              cy="158"
              rx="35"
              ry="25"
              fill="url(#nlEyeGlow)"
              opacity="0.4"
            />
            <ellipse
              cx="242"
              cy="158"
              rx="35"
              ry="25"
              fill="url(#nlEyeGlow)"
              opacity="0.4"
            />
          </>
        )}

        {/* Roar burst ring */}
        {isRoaring && (
          <circle
            cx="200"
            cy="200"
            r="190"
            fill="none"
            stroke="#FF8C00"
            strokeWidth="2"
            strokeOpacity="0.7"
            style={{ animation: "nlRoarBurst 1.2s ease-out forwards" }}
          />
        )}

        <g style={outerGroupStyle}>
          {/* Mane */}
          <g style={maneAnim}>{manePx.map((p, i) => renderSquare(p, i))}</g>

          {/* Face outline + features */}
          <g style={ledBaseAnim}>{facePx.map((p, i) => renderSquare(p, i))}</g>

          {/* Brows */}
          <g style={ledBaseAnim}>{browPx.map((p, i) => renderSquare(p, i))}</g>

          {/* Eyes */}
          <g ref={eyeGroupRef} style={eyeAnim}>
            {eyeLPx.map((p, i) => renderSquare(p, i, true))}
          </g>
          <g style={eyeAnim}>
            {eyeRPx.map((p, i) => renderSquare(p, i, true))}
          </g>

          {/* Jaw */}
          <g
            ref={jawRef}
            style={{ transformOrigin: `${CX}px ${CY + 9 * GRID_STEP}px` }}
          >
            <g style={ledBaseAnim}>
              {jawPx.map((p, i) => renderSquare(p, i, false, isToothPixel(p)))}
            </g>
          </g>
        </g>
      </svg>
    </>
  );
}

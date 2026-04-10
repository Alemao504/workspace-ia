export interface NeonLionLogoProps {
  size?: number;
  animated?: boolean;
  roar?: boolean;
  className?: string;
}

// Deterministic data for mane and face LED elements
const OUTER_MANE = Array.from({ length: 32 }, (_, i) => i);
const MID_MANE = Array.from({ length: 48 }, (_, i) => i);
const OUTER_DOTS = Array.from({ length: 60 }, (_, i) => i);
const FACE_BORDER = Array.from({ length: 80 }, (_, i) => i);
const SCAN_H = Array.from({ length: 24 }, (_, i) => i);
const SCAN_V = Array.from({ length: 16 }, (_, i) => i);

const FUR_LINES = [
  { x1: 170, y1: 142, x2: 185, y2: 132 },
  { x1: 185, y1: 138, x2: 196, y2: 126 },
  { x1: 200, y1: 136, x2: 200, y2: 122 },
  { x1: 215, y1: 138, x2: 204, y2: 126 },
  { x1: 230, y1: 142, x2: 215, y2: 132 },
];

const EYE_LEFT_DOTS = [
  [149, 186],
  [154, 181],
  [160, 178],
  [166, 177],
  [172, 178],
  [176, 181],
  [178, 186],
  [176, 191],
  [170, 195],
  [163, 196],
  [156, 195],
  [151, 191],
];

const EYE_RIGHT_DOTS = [
  [222, 186],
  [227, 181],
  [233, 178],
  [239, 177],
  [245, 178],
  [249, 181],
  [251, 186],
  [249, 191],
  [243, 195],
  [236, 196],
  [229, 195],
  [224, 191],
];

const IRIS_ANGLES = [0, 45, 90, 135];
const EYELID_LEFT = [149, 155, 161, 167, 173, 178];
const EYELID_RIGHT = [222, 228, 234, 240, 246, 251];

const NOSE_DOTS = [
  [194, 216],
  [197, 218],
  [200, 219],
  [203, 218],
  [206, 216],
  [197, 222],
  [200, 223],
  [203, 222],
];

const UPPER_LIP = [189, 193, 197, 200, 203, 207, 211];
const LOWER_LIP = [191, 195, 200, 205, 209];
const TEETH_X = [193, 197, 200, 203, 207];

const WHISKER_LEFT_DOTS = [
  [130, 228],
  [138, 225],
  [146, 223],
  [132, 233],
  [140, 232],
  [147, 231],
  [133, 238],
  [141, 238],
  [148, 238],
];
const WHISKER_LEFT_LINES = [
  { x1: 148, y1: 226, x2: 125, y2: 222 },
  { x1: 148, y1: 232, x2: 123, y2: 232 },
  { x1: 148, y1: 238, x2: 125, y2: 241 },
];

const WHISKER_RIGHT_DOTS = [
  [270, 228],
  [262, 225],
  [254, 223],
  [268, 233],
  [260, 232],
  [253, 231],
  [267, 238],
  [259, 238],
  [252, 238],
];
const WHISKER_RIGHT_LINES = [
  { x1: 252, y1: 226, x2: 275, y2: 222 },
  { x1: 252, y1: 232, x2: 277, y2: 232 },
  { x1: 252, y1: 238, x2: 275, y2: 241 },
];

const BROW_LEFT_X = [148, 155, 162, 168, 174];
const BROW_RIGHT_X = [226, 232, 238, 244, 251];
const CHIN_X = [185, 192, 200, 208, 215];

export default function NeonLionLogo({
  size = 400,
  animated = true,
  roar = false,
  className = "",
}: NeonLionLogoProps) {
  const jawY = roar ? 310 : 295;
  const jawOpenness = roar ? 22 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="WORKSPACE IA neon lion logo"
      role="img"
    >
      <defs>
        <radialGradient id="bgGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF6B35" stopOpacity="0.08" />
          <stop offset="60%" stopColor="#1A6BC8" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#0A0E27" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="maneGradTop" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF6B35" />
          <stop offset="50%" stopColor="#FF8C42" />
          <stop offset="100%" stopColor="#00D9FF" />
        </linearGradient>
        <linearGradient id="faceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF8C42" />
          <stop offset="50%" stopColor="#FFA060" />
          <stop offset="100%" stopColor="#4AC8FF" />
        </linearGradient>
        <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="strongGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <circle cx="200" cy="200" r="190" fill="url(#bgGlow)" />

      {/* Outer mane ring */}
      {OUTER_MANE.map((i) => {
        const angle = (i / 32) * 360;
        const rad = (angle * Math.PI) / 180;
        const isRight = angle > 90 && angle < 270;
        const innerR = 130;
        const outerR = 185 + (i % 3 === 0 ? 12 : 0);
        const x1 = 200 + innerR * Math.cos(rad);
        const y1 = 200 + innerR * Math.sin(rad);
        const x2 = 200 + outerR * Math.cos(rad);
        const y2 = 200 + outerR * Math.sin(rad);
        const color = isRight ? "#00D9FF" : "#FF6B35";
        const opacity = 0.55 + (i % 4) * 0.1;
        return (
          <line
            key={`mo-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth={i % 4 === 0 ? 1.8 : 1}
            strokeOpacity={opacity}
            filter="url(#softGlow)"
          />
        );
      })}

      {/* Mid mane ring */}
      {MID_MANE.map((i) => {
        const angle = (i / 48) * 360;
        const rad = (angle * Math.PI) / 180;
        const isRight = angle > 90 && angle < 270;
        const x1 = 200 + 118 * Math.cos(rad);
        const y1 = 200 + 118 * Math.sin(rad);
        const x2 = 200 + 135 * Math.cos(rad);
        const y2 = 200 + 135 * Math.sin(rad);
        return (
          <line
            key={`mm-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={isRight ? "#1A6BC8" : "#FF8C42"}
            strokeWidth={0.8}
            strokeOpacity={0.7}
          />
        );
      })}

      {/* Outer mane LED dots */}
      {OUTER_DOTS.map((i) => {
        const angle = (i / 60) * 360;
        const rad = (angle * Math.PI) / 180;
        const isRight = angle > 90 && angle < 270;
        const r = 170 + (i % 5 === 0 ? 8 : i % 3 === 0 ? 4 : 0);
        const cx = 200 + r * Math.cos(rad);
        const cy = 200 + r * Math.sin(rad);
        const color = isRight ? "#00D9FF" : "#FF6B35";
        const dotSize = i % 5 === 0 ? 3 : i % 2 === 0 ? 2 : 1.5;
        return (
          <rect
            key={`od-${i}`}
            x={cx - dotSize / 2}
            y={cy - dotSize / 2}
            width={dotSize}
            height={dotSize}
            fill={color}
            fillOpacity={0.8}
            filter="url(#softGlow)"
          />
        );
      })}

      {/* Face outline LED border */}
      {FACE_BORDER.map((i) => {
        const angle = (i / 80) * 360;
        const rad = (angle * Math.PI) / 180;
        const isRight = angle > 90 && angle < 270;
        const cx = 200 + 100 * Math.cos(rad);
        const cy = 210 + 108 * Math.sin(rad);
        const color = isRight ? "#4AC8FF" : "#FFA060";
        const dotSize = i % 8 === 0 ? 3.5 : i % 4 === 0 ? 2.5 : 1.5;
        return (
          <rect
            key={`fb-${i}`}
            x={cx - dotSize / 2}
            y={cy - dotSize / 2}
            width={dotSize}
            height={dotSize}
            fill={color}
            fillOpacity={0.9}
            filter="url(#softGlow)"
          />
        );
      })}

      {/* Horizontal scanlines */}
      {SCAN_H.map((i) => {
        const y = 130 + i * 7;
        const progress = (y - 130) / 180;
        const halfW =
          Math.sqrt(Math.max(0, 1 - ((progress - 0.5) * 2) ** 2)) * 95;
        const x1 = 200 - halfW + (i % 3) * 4;
        const x2 = 200 + halfW - (i % 3) * 4;
        return (
          <line
            key={`sh-${i}`}
            x1={x1}
            y1={y}
            x2={x2}
            y2={y}
            stroke="url(#faceGrad)"
            strokeWidth={0.6}
            strokeOpacity={0.12 + (i % 4) * 0.03}
          />
        );
      })}

      {/* Vertical maze segments */}
      {SCAN_V.map((i) => {
        const x = 115 + i * 11;
        const yTop = 155 + (i % 4) * 5;
        const yBot = 290 - (i % 3) * 8;
        return (
          <line
            key={`sv-${i}`}
            x1={x}
            y1={yTop}
            x2={x}
            y2={yBot}
            stroke={x < 200 ? "#FF8C42" : "#4AC8FF"}
            strokeWidth={0.5}
            strokeOpacity={0.15}
          />
        );
      })}

      {/* Forehead fur lines */}
      {FUR_LINES.map((line, i) => (
        <line
          key={`fur-${i}-${line.x1}`}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke={i < 2 ? "#FF8C42" : i > 2 ? "#4AC8FF" : "#FFD700"}
          strokeWidth={1.5}
          strokeOpacity={0.7}
          filter="url(#softGlow)"
        />
      ))}

      {/* LEFT EYE */}
      <g filter="url(#strongGlow)">
        {EYE_LEFT_DOTS.map(([x, y]) => (
          <rect
            key={`el-${x}-${y}`}
            x={x - 2}
            y={y - 2}
            width={3}
            height={3}
            fill="#FF6B35"
            fillOpacity={0.9}
          />
        ))}
        <rect
          x={159}
          y={183}
          width={8}
          height={8}
          fill="#FFD700"
          fillOpacity={0.95}
        />
        <rect x={161} y={185} width={4} height={4} fill="#FF6B35" />
        {IRIS_ANGLES.map((a) => {
          const r = (a * Math.PI) / 180;
          return (
            <line
              key={`il-${a}`}
              x1={163 + 3 * Math.cos(r)}
              y1={187 + 3 * Math.sin(r)}
              x2={163 + 8 * Math.cos(r)}
              y2={187 + 8 * Math.sin(r)}
              stroke="#FF8C42"
              strokeWidth={1}
              strokeOpacity={0.8}
            />
          );
        })}
        {EYELID_LEFT.map((x) => (
          <rect
            key={`ll-${x}`}
            x={x - 1}
            y={175}
            width={2.5}
            height={2.5}
            fill="#FF6B35"
            fillOpacity={0.6}
          />
        ))}
      </g>

      {/* RIGHT EYE */}
      <g filter="url(#strongGlow)">
        {EYE_RIGHT_DOTS.map(([x, y]) => (
          <rect
            key={`er-${x}-${y}`}
            x={x - 2}
            y={y - 2}
            width={3}
            height={3}
            fill="#00D9FF"
            fillOpacity={0.9}
          />
        ))}
        <rect
          x={232}
          y={183}
          width={8}
          height={8}
          fill="#B0F0FF"
          fillOpacity={0.95}
        />
        <rect x={234} y={185} width={4} height={4} fill="#00D9FF" />
        {IRIS_ANGLES.map((a) => {
          const r = (a * Math.PI) / 180;
          return (
            <line
              key={`ir-${a}`}
              x1={236 + 3 * Math.cos(r)}
              y1={187 + 3 * Math.sin(r)}
              x2={236 + 8 * Math.cos(r)}
              y2={187 + 8 * Math.sin(r)}
              stroke="#4AC8FF"
              strokeWidth={1}
              strokeOpacity={0.8}
            />
          );
        })}
        {EYELID_RIGHT.map((x) => (
          <rect
            key={`rl-${x}`}
            x={x - 1}
            y={175}
            width={2.5}
            height={2.5}
            fill="#00D9FF"
            fillOpacity={0.6}
          />
        ))}
      </g>

      {/* Nose */}
      <g filter="url(#softGlow)">
        <line
          x1={196}
          y1={200}
          x2={194}
          y2={212}
          stroke="#FFA060"
          strokeWidth={1.5}
          strokeOpacity={0.7}
        />
        <line
          x1={204}
          y1={200}
          x2={206}
          y2={212}
          stroke="#4AC8FF"
          strokeWidth={1.5}
          strokeOpacity={0.7}
        />
        {NOSE_DOTS.map(([x, y], i) => (
          <rect
            key={`nd-${x}-${y}`}
            x={x - 1.5}
            y={y - 1.5}
            width={3}
            height={3}
            fill={i < 5 ? "#FF8C42" : "#FFA060"}
            fillOpacity={0.85}
          />
        ))}
      </g>

      {/* Mouth */}
      <g filter="url(#softGlow)">
        {UPPER_LIP.map((x) => (
          <rect
            key={`ul-${x}`}
            x={x - 2}
            y={233}
            width={3.5}
            height={3.5}
            fill={x < 200 ? "#FF8C42" : "#4AC8FF"}
            fillOpacity={0.8}
          />
        ))}
        {LOWER_LIP.map((x) => (
          <rect
            key={`ll-${x}`}
            x={x - 2}
            y={jawY + jawOpenness - 3}
            width={3.5}
            height={3.5}
            fill={x < 200 ? "#FF6B35" : "#00D9FF"}
            fillOpacity={0.75}
          />
        ))}
        {roar && (
          <>
            <line
              x1={191}
              y1={238}
              x2={191}
              y2={jawY + jawOpenness}
              stroke="#FF8C42"
              strokeWidth={1}
              strokeOpacity={0.5}
            />
            <line
              x1={209}
              y1={238}
              x2={209}
              y2={jawY + jawOpenness}
              stroke="#4AC8FF"
              strokeWidth={1}
              strokeOpacity={0.5}
            />
            {TEETH_X.map((x) => (
              <rect
                key={`th-${x}`}
                x={x - 2}
                y={242}
                width={3}
                height={5}
                fill="white"
                fillOpacity={0.7}
              />
            ))}
          </>
        )}
      </g>

      {/* Whiskers LEFT */}
      <g filter="url(#softGlow)">
        {WHISKER_LEFT_DOTS.map(([x, y]) => (
          <rect
            key={`wld-${x}-${y}`}
            x={x - 1.5}
            y={y - 1.5}
            width={2.5}
            height={2.5}
            fill="#FF8C42"
            fillOpacity={0.55}
          />
        ))}
        {WHISKER_LEFT_LINES.map((l) => (
          <line
            key={`wll-${l.x1}-${l.y1}`}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke="#FF8C42"
            strokeWidth={1}
            strokeOpacity={0.35}
          />
        ))}
      </g>

      {/* Whiskers RIGHT */}
      <g filter="url(#softGlow)">
        {WHISKER_RIGHT_DOTS.map(([x, y]) => (
          <rect
            key={`wrd-${x}-${y}`}
            x={x - 1.5}
            y={y - 1.5}
            width={2.5}
            height={2.5}
            fill="#00D9FF"
            fillOpacity={0.55}
          />
        ))}
        {WHISKER_RIGHT_LINES.map((l) => (
          <line
            key={`wrl-${l.x1}-${l.y1}`}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke="#00D9FF"
            strokeWidth={1}
            strokeOpacity={0.35}
          />
        ))}
      </g>

      {/* Eyebrows */}
      <g filter="url(#softGlow)">
        {BROW_LEFT_X.map((x, i) => (
          <rect
            key={`bl-${x}`}
            x={x - 1.5}
            y={168 - i * 0.8}
            width={3}
            height={3}
            fill="#FF6B35"
            fillOpacity={0.7}
          />
        ))}
        {BROW_RIGHT_X.map((x, i) => (
          <rect
            key={`br-${x}`}
            x={x - 1.5}
            y={168 - (4 - i) * 0.8}
            width={3}
            height={3}
            fill="#00D9FF"
            fillOpacity={0.7}
          />
        ))}
      </g>

      {/* Chin */}
      {CHIN_X.map((x) => (
        <rect
          key={`ch-${x}`}
          x={x - 2}
          y={268}
          width={3}
          height={3}
          fill={x < 200 ? "#FF8C42" : "#4AC8FF"}
          fillOpacity={0.55}
        />
      ))}

      {/* Animated pulse ring */}
      {animated && (
        <circle
          cx="200"
          cy="200"
          r="180"
          fill="none"
          stroke="url(#maneGradTop)"
          strokeWidth="1"
          strokeOpacity="0.3"
        >
          <animate
            attributeName="stroke-opacity"
            values="0.15;0.45;0.15"
            dur="3s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="r"
            values="178;182;178"
            dur="3s"
            repeatCount="indefinite"
          />
        </circle>
      )}

      <line
        x1={200}
        y1={122}
        x2={200}
        y2={315}
        stroke="#FFFFFF"
        strokeWidth={0.4}
        strokeOpacity={0.12}
      />
    </svg>
  );
}

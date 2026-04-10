import { useEffect, useRef, useState } from "react";

export interface NinaSVGAvatarProps {
  width?: number;
  height?: number;
  className?: string;
  style?: React.CSSProperties;
  isWaving?: boolean;
  isDancing?: boolean;
  isJumping?: boolean;
  isSad?: boolean;
  isSurprised?: boolean;
  isBreathing?: boolean;
  isTailWagging?: boolean;
  animationState?: "idle" | "dance" | "jump" | "sad" | "surprise" | "wave";
}

export function NinaSVGAvatar({
  width = 200,
  height = 280,
  className = "",
  style,
  isWaving: isWavingProp,
  isDancing: isDancingProp,
  isJumping: isJumpingProp,
  isSad: isSadProp,
  isSurprised: isSurprisedProp,
  isBreathing: isBreathingProp = true,
  isTailWagging: isTailWaggingProp,
  animationState = "idle",
}: NinaSVGAvatarProps) {
  const [autoTailWag, setAutoTailWag] = useState(false);
  const [entrance, setEntrance] = useState(true);
  const tailTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Entrance animation
  useEffect(() => {
    const t = setTimeout(() => setEntrance(false), 1000);
    return () => clearTimeout(t);
  }, []);

  // Auto tail wag
  useEffect(() => {
    const scheduleTail = () => {
      tailTimerRef.current = setTimeout(() => {
        setAutoTailWag(true);
        setTimeout(() => setAutoTailWag(false), 1200);
        scheduleTail();
      }, 4000);
    };
    scheduleTail();
    return () => {
      if (tailTimerRef.current) clearTimeout(tailTimerRef.current);
    };
  }, []);

  // Resolve animation booleans
  const isWaving = isWavingProp || animationState === "wave";
  const isDancing = isDancingProp || animationState === "dance";
  const isJumping = isJumpingProp || animationState === "jump";
  const isSad = isSadProp || animationState === "sad";
  const isSurprised = isSurprisedProp || animationState === "surprise";
  const isTailWagging = isTailWaggingProp || autoTailWag;
  const isBreathing = isBreathingProp !== false;

  // Body class
  let bodyClass = "";
  if (entrance) bodyClass = "nina-svg-entrance";
  else if (isDancing) bodyClass = "nina-svg-dance";
  else if (isJumping) bodyClass = "nina-svg-jump";
  else if (isSad) bodyClass = "nina-svg-sad";
  else if (isSurprised) bodyClass = "nina-svg-surprise";
  else if (isBreathing) bodyClass = "nina-svg-breathe";

  return (
    <svg
      viewBox="0 0 200 280"
      width={width}
      height={height}
      className={`nina-svg-root ${className}`}
      style={style}
      aria-label="Nina - Assistente Contábil"
      role="img"
    >
      <defs>
        {/* Galaxy eye gradient */}
        <radialGradient id="ninaEyeGalaxy" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="25%" stopColor="#e879f9" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#818cf8" stopOpacity="0.95" />
          <stop offset="80%" stopColor="#312e81" stopOpacity="1" />
          <stop offset="100%" stopColor="#1e1b4b" stopOpacity="1" />
        </radialGradient>
        {/* Pink blush */}
        <radialGradient id="ninaBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fda4af" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
        </radialGradient>
        {/* Body sweater gradient */}
        <linearGradient id="ninaSweater" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f9a8d4" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        {/* Skin gradient */}
        <radialGradient id="ninaSkin" cx="50%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fde8d8" />
          <stop offset="100%" stopColor="#fcd5b8" />
        </radialGradient>
        {/* Hair gradient */}
        <linearGradient id="ninaHairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        {/* Tail gradient */}
        <linearGradient id="ninaTailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
        {/* Boot gradient */}
        <linearGradient id="ninaBootGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fafafa" />
          <stop offset="100%" stopColor="#e5e7eb" />
        </linearGradient>
        {/* Teddy gradient */}
        <radialGradient id="ninaTeddyGrad" cx="40%" cy="30%" r="60%">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </radialGradient>
      </defs>

      <style>{`
        .nina-svg-root { overflow: visible; }

        @keyframes nina-svg-breathe {
          0%, 100% { transform: scaleY(1) translateY(0px); }
          50% { transform: scaleY(1.015) translateY(-1.5px); }
        }
        @keyframes nina-svg-dance {
          0%, 100% { transform: rotate(-4deg) translateX(0); }
          25% { transform: rotate(4deg) translateX(5px); }
          50% { transform: rotate(-4deg) translateX(-5px); }
          75% { transform: rotate(4deg) translateX(5px); }
        }
        @keyframes nina-svg-jump {
          0%, 100% { transform: translateY(0) scaleX(1); }
          35% { transform: translateY(-26px) scaleX(0.95); }
          65% { transform: translateY(-10px) scaleX(1.03); }
        }
        @keyframes nina-svg-sad {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(5px) rotate(-2deg); }
        }
        @keyframes nina-svg-surprise {
          0% { transform: scale(1); }
          30% { transform: scale(1.15); }
          60% { transform: scale(0.96); }
          100% { transform: scale(1); }
        }
        @keyframes nina-svg-entrance {
          0% { transform: translateX(-55px) scale(0.82); opacity: 0; }
          55% { transform: translateX(8px) scale(1.05); opacity: 1; }
          80% { transform: translateX(-3px) scale(0.99); }
          100% { transform: translateX(0) scale(1); opacity: 1; }
        }
        @keyframes nina-svg-wave {
          0%, 100% { transform: rotate(0deg); transform-origin: 65% 20%; }
          20% { transform: rotate(-28deg); transform-origin: 65% 20%; }
          40% { transform: rotate(22deg); transform-origin: 65% 20%; }
          60% { transform: rotate(-18deg); transform-origin: 65% 20%; }
          80% { transform: rotate(14deg); transform-origin: 65% 20%; }
        }
        @keyframes nina-svg-tail-wag {
          0%, 100% { transform: rotate(0deg); transform-origin: 10% 10%; }
          50% { transform: rotate(28deg); transform-origin: 10% 10%; }
        }
        @keyframes nina-svg-sparkle {
          0%, 100% { opacity: 0.4; transform: scale(0.9) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.3) rotate(18deg); }
        }
        @keyframes nina-svg-heart-float {
          0% { transform: translateY(0) scale(1); opacity: 0.8; }
          100% { transform: translateY(-28px) scale(0.6); opacity: 0; }
        }

        .nina-svg-breathe {
          animation: nina-svg-breathe 3.5s ease-in-out infinite;
          transform-origin: center 200px;
        }
        .nina-svg-dance {
          animation: nina-svg-dance 0.85s ease-in-out infinite;
          transform-origin: 100px 220px;
        }
        .nina-svg-jump {
          animation: nina-svg-jump 0.65s ease-in-out;
          transform-origin: 100px 260px;
        }
        .nina-svg-sad {
          animation: nina-svg-sad 1.3s ease-in-out infinite;
          transform-origin: 100px 140px;
        }
        .nina-svg-surprise {
          animation: nina-svg-surprise 0.5s ease-in-out;
          transform-origin: 100px 140px;
        }
        .nina-svg-entrance {
          animation: nina-svg-entrance 0.95s cubic-bezier(0.34,1.56,0.64,1) forwards;
        }
        .nina-svg-arm-wave {
          animation: nina-svg-wave 1.1s ease-in-out infinite;
        }
        .nina-svg-tail-active {
          animation: nina-svg-tail-wag 0.6s ease-in-out infinite;
        }
        .nina-svg-sparkle {
          animation: nina-svg-sparkle 2s ease-in-out infinite;
        }
        .nina-svg-sparkle-2 {
          animation: nina-svg-sparkle 2.5s ease-in-out infinite 0.4s;
        }
        .nina-svg-sparkle-3 {
          animation: nina-svg-sparkle 1.8s ease-in-out infinite 0.9s;
        }
        .nina-svg-heart {
          animation: nina-svg-heart-float 2.2s ease-out infinite;
        }
        .nina-svg-heart-2 {
          animation: nina-svg-heart-float 2.8s ease-out infinite 0.7s;
        }
      `}</style>

      {/* ══ WHOLE CHARACTER GROUP — receives body animation ══ */}
      <g id="nina-body" className={bodyClass}>
        {/* ── TAIL ── */}
        <g
          id="nina-tail"
          className={isTailWagging ? "nina-svg-tail-active" : ""}
        >
          <path
            d="M 130 230 Q 165 220 175 240 Q 185 258 162 255 Q 145 252 140 242 Q 135 233 130 230 Z"
            fill="url(#ninaTailGrad)"
            stroke="#78350f"
            strokeWidth="0.8"
          />
          {/* Fluffy tip */}
          <ellipse
            cx="168"
            cy="251"
            rx="12"
            ry="7"
            fill="#d97706"
            opacity="0.6"
          />
          <ellipse
            cx="170"
            cy="249"
            rx="7"
            ry="5"
            fill="#fef3c7"
            opacity="0.4"
          />
        </g>

        {/* ── LEGS / LEGGINGS ── */}
        {/* Left leg */}
        <rect x="78" y="218" width="18" height="34" rx="8" fill="#1f2937" />
        {/* Right leg */}
        <rect x="104" y="218" width="18" height="34" rx="8" fill="#1f2937" />

        {/* ── BOOTS ── */}
        {/* Left boot */}
        <rect
          x="74"
          y="242"
          width="22"
          height="16"
          rx="7"
          fill="url(#ninaBootGrad)"
          stroke="#d1d5db"
          strokeWidth="0.5"
        />
        {/* Boot cat ears decoration - left */}
        <ellipse
          cx="79"
          cy="242"
          rx="3"
          ry="3"
          fill="#f3f4f6"
          stroke="#d1d5db"
          strokeWidth="0.5"
        />
        <ellipse
          cx="91"
          cy="242"
          rx="3"
          ry="3"
          fill="#f3f4f6"
          stroke="#d1d5db"
          strokeWidth="0.5"
        />
        {/* Right boot */}
        <rect
          x="104"
          y="242"
          width="22"
          height="16"
          rx="7"
          fill="url(#ninaBootGrad)"
          stroke="#d1d5db"
          strokeWidth="0.5"
        />
        {/* Boot cat ears decoration - right */}
        <ellipse
          cx="109"
          cy="242"
          rx="3"
          ry="3"
          fill="#f3f4f6"
          stroke="#d1d5db"
          strokeWidth="0.5"
        />
        <ellipse
          cx="121"
          cy="242"
          rx="3"
          ry="3"
          fill="#f3f4f6"
          stroke="#d1d5db"
          strokeWidth="0.5"
        />

        {/* ── SWEATER BODY ── */}
        {/* Main body */}
        <rect
          x="68"
          y="168"
          width="64"
          height="58"
          rx="18"
          fill="url(#ninaSweater)"
        />
        {/* Sweater collar - turtleneck */}
        <rect x="82" y="158" width="36" height="20" rx="8" fill="#f9a8d4" />
        <rect
          x="84"
          y="158"
          width="32"
          height="12"
          rx="6"
          fill="#fce7f3"
          opacity="0.6"
        />
        {/* Diamond knit pattern overlay */}
        <g opacity="0.35" stroke="#be185d" strokeWidth="0.8" fill="none">
          <path d="M 80 180 L 88 175 L 96 180 L 88 185 Z" />
          <path d="M 96 180 L 104 175 L 112 180 L 104 185 Z" />
          <path d="M 112 180 L 120 175 L 128 180 L 120 185 Z" />
          <path d="M 88 190 L 96 185 L 104 190 L 96 195 Z" />
          <path d="M 104 190 L 112 185 L 120 190 L 112 195 Z" />
          <path d="M 80 200 L 88 195 L 96 200 L 88 205 Z" />
          <path d="M 96 200 L 104 195 L 112 200 L 104 205 Z" />
          <path d="M 112 200 L 120 195 L 128 200 L 120 205 Z" />
        </g>

        {/* ── LEFT ARM (passive) ── */}
        <g id="nina-arm-left">
          <path
            d="M 68 178 Q 48 182 46 202 Q 44 214 56 216 Q 64 217 68 210 Q 72 200 70 188 Z"
            fill="#f9a8d4"
            stroke="#ec4899"
            strokeWidth="0.5"
          />
          {/* Left hand / sleeve */}
          <ellipse
            cx="53"
            cy="216"
            rx="8"
            ry="6"
            fill="#fde8d8"
            stroke="#fcd5b8"
            strokeWidth="0.5"
          />
        </g>

        {/* ── RIGHT ARM (can wave) ── */}
        <g id="nina-arm-right" className={isWaving ? "nina-svg-arm-wave" : ""}>
          <path
            d="M 132 178 Q 152 182 154 202 Q 156 214 144 216 Q 136 217 132 210 Q 128 200 130 188 Z"
            fill="#f9a8d4"
            stroke="#ec4899"
            strokeWidth="0.5"
          />
          {/* Right hand / sleeve */}
          <ellipse
            cx="147"
            cy="216"
            rx="8"
            ry="6"
            fill="#fde8d8"
            stroke="#fcd5b8"
            strokeWidth="0.5"
          />
        </g>

        {/* ── TEDDY BEAR ── */}
        <g id="nina-teddy" transform="translate(45, 195)">
          {/* Body */}
          <ellipse
            cx="12"
            cy="18"
            rx="10"
            ry="11"
            fill="url(#ninaTeddyGrad)"
            stroke="#92400e"
            strokeWidth="0.6"
          />
          {/* Head */}
          <circle
            cx="12"
            cy="7"
            r="7.5"
            fill="#d97706"
            stroke="#92400e"
            strokeWidth="0.6"
          />
          {/* Ears */}
          <circle
            cx="6"
            cy="1.5"
            r="3"
            fill="#b45309"
            stroke="#92400e"
            strokeWidth="0.5"
          />
          <circle
            cx="18"
            cy="1.5"
            r="3"
            fill="#b45309"
            stroke="#92400e"
            strokeWidth="0.5"
          />
          <circle cx="6" cy="1.5" r="1.5" fill="#fde68a" opacity="0.6" />
          <circle cx="18" cy="1.5" r="1.5" fill="#fde68a" opacity="0.6" />
          {/* Tummy patch */}
          <ellipse cx="12" cy="20" rx="6" ry="7" fill="#fde68a" opacity="0.5" />
          {/* Eyes */}
          <circle cx="9" cy="6" r="1.5" fill="#1c1917" />
          <circle cx="15" cy="6" r="1.5" fill="#1c1917" />
          <circle cx="9.5" cy="5.5" r="0.6" fill="white" />
          <circle cx="15.5" cy="5.5" r="0.6" fill="white" />
          {/* Nose */}
          <ellipse cx="12" cy="9" rx="1.5" ry="1" fill="#92400e" />
          {/* Smile */}
          <path
            d="M 9.5 11 Q 12 13 14.5 11"
            stroke="#92400e"
            strokeWidth="0.8"
            fill="none"
            strokeLinecap="round"
          />
          {/* Bow */}
          <path
            d="M 10 3 Q 12 5 14 3 Q 12 1 10 3 Z"
            fill="#f9a8d4"
            stroke="#ec4899"
            strokeWidth="0.4"
          />
          <circle cx="12" cy="3" r="1" fill="#ec4899" />
        </g>

        {/* ── HEAD ── */}
        <g id="nina-head">
          {/* Head shape */}
          <ellipse cx="100" cy="115" rx="42" ry="44" fill="url(#ninaSkin)" />

          {/* ── HAIR (back layer) ── */}
          <g id="nina-hair">
            {/* Back hair mass */}
            <ellipse
              cx="100"
              cy="108"
              rx="44"
              ry="46"
              fill="url(#ninaHairGrad)"
            />
            {/* Left hair strand */}
            <path
              d="M 60 115 Q 52 130 56 148 Q 60 158 66 152 Q 70 142 68 128 Z"
              fill="#92400e"
            />
            {/* Right hair strand */}
            <path
              d="M 140 115 Q 148 130 144 148 Q 140 158 134 152 Q 130 142 132 128 Z"
              fill="#92400e"
            />
            {/* Front hair / bangs overlay */}
            <path
              d="M 62 100 Q 68 70 100 68 Q 132 70 138 100 Q 120 90 100 92 Q 80 90 62 100 Z"
              fill="#78350f"
            />
            {/* Bangs detail */}
            <path
              d="M 65 98 Q 72 82 84 86 Q 78 95 75 103 Z"
              fill="#92400e"
              opacity="0.7"
            />
            <path
              d="M 135 98 Q 128 82 116 86 Q 122 95 125 103 Z"
              fill="#92400e"
              opacity="0.7"
            />
          </g>

          {/* ── CAT EARS ── */}
          <g id="nina-ears">
            {/* Left ear */}
            <path
              d="M 66 88 L 58 62 L 84 78 Z"
              fill="#92400e"
              stroke="#78350f"
              strokeWidth="0.8"
            />
            <path d="M 68 84 L 63 68 L 80 78 Z" fill="#fda4af" opacity="0.7" />
            {/* Right ear */}
            <path
              d="M 134 88 L 142 62 L 116 78 Z"
              fill="#92400e"
              stroke="#78350f"
              strokeWidth="0.8"
            />
            <path
              d="M 132 84 L 137 68 L 120 78 Z"
              fill="#fda4af"
              opacity="0.7"
            />
          </g>

          {/* ── FACE ── */}
          {/* Head (front, covers hair sides) */}
          <ellipse cx="100" cy="118" rx="38" ry="40" fill="url(#ninaSkin)" />

          {/* ── CHEEKS ── */}
          <g id="nina-cheeks">
            <ellipse cx="72" cy="126" rx="11" ry="7" fill="url(#ninaBlush)" />
            <ellipse cx="128" cy="126" rx="11" ry="7" fill="url(#ninaBlush)" />
          </g>

          {/* ── EYES — always galaxy eyes, always visible ── */}
          <g id="nina-eyes-normal">
            {/* Left eye */}
            <g id="nina-eye-left">
              {/* Eye white */}
              <ellipse cx="84" cy="116" rx="11" ry="12" fill="white" />
              {/* Galaxy iris */}
              <ellipse
                cx="84"
                cy="117"
                rx="9"
                ry="10"
                fill="url(#ninaEyeGalaxy)"
              />
              {/* Pupil */}
              <circle cx="85" cy="118" r="5" fill="#312e81" opacity="0.8" />
              {/* Shine highlights */}
              <circle cx="81" cy="113" r="2.5" fill="white" opacity="0.95" />
              <circle cx="87" cy="115" r="1.3" fill="white" opacity="0.7" />
              {/* Top eyelash line */}
              <path
                d="M 74 112 Q 84 108 94 112"
                stroke="#3f1f0a"
                strokeWidth="1.2"
                fill="none"
                strokeLinecap="round"
              />
            </g>

            {/* Right eye */}
            <g id="nina-eye-right">
              <ellipse cx="116" cy="116" rx="11" ry="12" fill="white" />
              <ellipse
                cx="116"
                cy="117"
                rx="9"
                ry="10"
                fill="url(#ninaEyeGalaxy)"
              />
              <circle cx="117" cy="118" r="5" fill="#312e81" opacity="0.8" />
              <circle cx="113" cy="113" r="2.5" fill="white" opacity="0.95" />
              <circle cx="119" cy="115" r="1.3" fill="white" opacity="0.7" />
              <path
                d="M 106 112 Q 116 108 126 112"
                stroke="#3f1f0a"
                strokeWidth="1.2"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* ── MOUTH ── */}
          <g id="nina-mouth">
            {isSad ? (
              /* Sad mouth */
              <path
                d="M 90 136 Q 100 131 110 136"
                stroke="#9a3412"
                strokeWidth="1.8"
                fill="none"
                strokeLinecap="round"
              />
            ) : isSurprised ? (
              /* Surprised O */
              <ellipse
                cx="100"
                cy="135"
                rx="6"
                ry="5"
                fill="#be185d"
                opacity="0.8"
              />
            ) : (
              /* Default smile */
              <path
                d="M 90 133 Q 100 140 110 133"
                stroke="#be185d"
                strokeWidth="1.8"
                fill="none"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* ── NOSE ── */}
          <ellipse
            cx="100"
            cy="127"
            rx="2.5"
            ry="1.5"
            fill="#e8a89a"
            opacity="0.7"
          />

          {/* ── BOW ── */}
          <g id="nina-bow" transform="translate(100, 76)">
            {/* Left wing */}
            <path
              d="M -18 0 Q -22 -10 -12 -8 Q -6 -2 0 0 Q -6 2 -12 8 Q -22 10 -18 0 Z"
              fill="#f472b6"
              stroke="#ec4899"
              strokeWidth="0.6"
            />
            {/* Right wing */}
            <path
              d="M 18 0 Q 22 -10 12 -8 Q 6 -2 0 0 Q 6 2 12 8 Q 22 10 18 0 Z"
              fill="#f472b6"
              stroke="#ec4899"
              strokeWidth="0.6"
            />
            {/* Knot */}
            <circle
              cx="0"
              cy="0"
              r="4.5"
              fill="#ec4899"
              stroke="#be185d"
              strokeWidth="0.5"
            />
            {/* Shine */}
            <circle cx="-1" cy="-1" r="1.5" fill="#fce7f3" opacity="0.7" />
          </g>
        </g>

        {/* ── SPARKLES / floating hearts ── */}
        <g id="nina-sparkles">
          <text
            x="152"
            y="95"
            fontSize="10"
            className="nina-svg-sparkle"
            style={{ userSelect: "none" }}
          >
            ✨
          </text>
          <text
            x="38"
            y="105"
            fontSize="8"
            className="nina-svg-sparkle-2"
            style={{ userSelect: "none" }}
          >
            💕
          </text>
          <text
            x="155"
            y="145"
            fontSize="7"
            className="nina-svg-sparkle-3"
            style={{ userSelect: "none" }}
          >
            ⭐
          </text>
          <text
            x="148"
            y="175"
            fontSize="9"
            className="nina-svg-heart"
            style={{ userSelect: "none" }}
          >
            💖
          </text>
          <text
            x="35"
            y="155"
            fontSize="8"
            className="nina-svg-heart-2"
            style={{ userSelect: "none" }}
          >
            ✨
          </text>
        </g>
      </g>
      {/* end #nina-body */}
    </svg>
  );
}

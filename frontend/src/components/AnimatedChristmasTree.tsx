import { motion, useReducedMotion } from 'framer-motion';

const FAIRY_LIGHTS = [
  { cx: 160, cy: 108, color: '#4285F4', delay: 0 },
  { cx: 138, cy: 132, color: '#FBBC05', delay: 0.35 },
  { cx: 178, cy: 136, color: '#EA4335', delay: 0.7 },
  { cx: 122, cy: 168, color: '#34A853', delay: 0.2 },
  { cx: 156, cy: 176, color: '#FFFFFF', delay: 0.55 },
  { cx: 194, cy: 170, color: '#4285F4', delay: 0.9 },
  { cx: 106, cy: 212, color: '#EA4335', delay: 0.4 },
  { cx: 142, cy: 222, color: '#FBBC05', delay: 0.8 },
  { cx: 176, cy: 218, color: '#34A853', delay: 0.15 },
  { cx: 212, cy: 212, color: '#FFFFFF', delay: 0.65 },
  { cx: 92, cy: 256, color: '#4285F4', delay: 0.5 },
  { cx: 128, cy: 266, color: '#EA4335', delay: 0.1 },
  { cx: 164, cy: 262, color: '#FBBC05', delay: 0.75 },
  { cx: 200, cy: 264, color: '#34A853', delay: 0.3 },
  { cx: 228, cy: 254, color: '#38BDF8', delay: 0.95 },
];

export function AnimatedChristmasTree({
  size = 'hero',
}: {
  size?: 'hero' | 'compact';
}) {
  const isCompact = size === 'compact';
  const prefersReduced = useReducedMotion();

  return (
    <div
      className={`relative select-none flex items-center justify-center ${
        isCompact
          ? 'w-20 h-24'
          : 'w-52 h-60 sm:w-64 sm:h-72 lg:w-72 lg:h-80 xl:w-80 xl:h-96 mx-auto lg:mx-0'
      }`}
      aria-hidden="true"
    >
      {/* Static Soft Radial Aura (avoids expensive blur repaint on every frame) */}
      {!isCompact && (
        <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-[#FFD427]/20 via-[#57CAFF]/20 to-white/20 blur-2xl pointer-events-none opacity-65" />
      )}

      <svg
        viewBox="0 0 320 360"
        className="w-full h-full drop-shadow-[0_14px_22px_rgba(15,23,42,0.24)]"
      >
        <defs>
          <linearGradient id="treeTierTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
          <linearGradient id="treeTierMid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>
          <linearGradient id="treeTierBot" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#16A34A" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
          <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="1" />
            <stop offset="55%" stopColor="#FBBC05" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FBBC05" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Snow Mound Base */}
        <ellipse cx="160" cy="330" rx="115" ry="18" fill="#E0F2FE" opacity="0.95" />
        <ellipse cx="160" cy="328" rx="96" ry="12" fill="#FFFFFF" />

        {/* Tree Trunk */}
        <rect x="142" y="278" width="36" height="46" rx="6" fill="#78350F" />
        <rect x="146" y="278" width="10" height="46" rx="4" fill="#92400E" opacity="0.6" />

        {/* Bottom Tier */}
        <g>
          <path d="M160 175 L56 284 Q160 302 264 284 Z" fill="url(#treeTierBot)" />
          <path
            d="M74 268 Q112 284 160 278 Q208 284 246 268 L260 282 Q160 298 60 282 Z"
            fill="#FFFFFF"
            opacity="0.82"
          />
        </g>

        {/* Middle Tier */}
        <g>
          <path d="M160 116 L76 226 Q160 242 244 226 Z" fill="url(#treeTierMid)" />
          <path
            d="M94 212 Q125 224 160 218 Q195 224 226 212 L240 224 Q160 238 80 224 Z"
            fill="#FFFFFF"
            opacity="0.85"
          />
        </g>

        {/* Top Tier */}
        <g>
          <path d="M160 66 L102 164 Q160 178 218 164 Z" fill="url(#treeTierTop)" />
          <path
            d="M116 150 Q138 160 160 154 Q182 160 204 150 L214 162 Q160 174 106 162 Z"
            fill="#FFFFFF"
            opacity="0.88"
          />
        </g>

        {/* Garland Curves */}
        <path
          d="M126 132 Q160 148 194 132"
          fill="none"
          stroke="#BAE6FD"
          strokeWidth="2.5"
          strokeDasharray="4 4"
          opacity="0.85"
        />
        <path
          d="M104 188 Q160 210 216 188"
          fill="none"
          stroke="#BAE6FD"
          strokeWidth="2.5"
          strokeDasharray="4 4"
          opacity="0.85"
        />
        <path
          d="M84 246 Q160 272 236 246"
          fill="none"
          stroke="#BAE6FD"
          strokeWidth="2.5"
          strokeDasharray="4 4"
          opacity="0.85"
        />

        {/* Twinkling Multi-Color Fairy Lights (opacity-only for smooth GPU compositing) */}
        {FAIRY_LIGHTS.map((light, i) => (
          <g key={i}>
            <motion.circle
              cx={light.cx}
              cy={light.cy}
              r={8.5}
              fill={light.color}
              animate={prefersReduced ? { opacity: 0.28 } : { opacity: [0.12, 0.44, 0.12] }}
              transition={
                prefersReduced
                  ? undefined
                  : { duration: 2.1, repeat: Infinity, delay: light.delay, ease: 'easeInOut' }
              }
            />
            <circle
              cx={light.cx}
              cy={light.cy}
              r={4.2}
              fill={light.color}
              stroke="#FFFFFF"
              strokeWidth="1"
            />
          </g>
        ))}

        {/* Glowing Star Topper */}
        <motion.circle
          cx="160"
          cy="52"
          r="28"
          fill="url(#starGlow)"
          animate={prefersReduced ? { opacity: 0.8 } : { opacity: [0.6, 1, 0.6] }}
          transition={
            prefersReduced ? undefined : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
          }
        />
        <polygon
          points="160,26 167,43 185,44 171,56 175,74 160,64 145,74 149,56 135,44 153,43"
          fill="#FBBC05"
          stroke="#FEF08A"
          strokeWidth="2"
        />

        {/* Gift Boxes Around Base */}
        {!isCompact && (
          <>
            <g>
              <rect x="74" y="294" width="36" height="30" rx="5" fill="#4285F4" stroke="#FFFFFF" strokeWidth="1.5" />
              <rect x="89" y="294" width="6" height="30" fill="#FBBC05" />
              <rect x="74" y="306" width="36" height="6" fill="#FBBC05" />
            </g>

            <g>
              <rect x="208" y="290" width="40" height="34" rx="5" fill="#EA4335" stroke="#FFFFFF" strokeWidth="1.5" />
              <rect x="225" y="290" width="6" height="34" fill="#FFFFFF" />
              <rect x="208" y="304" width="40" height="6" fill="#FFFFFF" />
            </g>

            <g>
              <rect x="116" y="304" width="24" height="22" rx="4" fill="#34A853" stroke="#FFFFFF" strokeWidth="1.5" />
              <rect x="126" y="304" width="4" height="22" fill="#FBBC05" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
}

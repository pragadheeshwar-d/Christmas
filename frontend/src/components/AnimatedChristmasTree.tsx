import { motion } from 'framer-motion';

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

  return (
    <div
      className={`relative select-none flex items-center justify-center ${
        isCompact ? 'w-20 h-24' : 'w-52 h-60 sm:w-64 sm:h-72 lg:w-72 lg:h-80 xl:w-80 xl:h-96 mx-auto lg:mx-0'
      }`}
      aria-hidden="true"
    >
      {/* Soft Radial Aura */}
      {!isCompact && (
        <motion.div
          animate={{ scale: [0.95, 1.06, 0.95], opacity: [0.45, 0.72, 0.45] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-6 rounded-full bg-gradient-to-tr from-[#FBBC05]/25 via-sky-300/25 to-white/25 blur-2xl pointer-events-none"
        />
      )}

      <motion.svg
        viewBox="0 0 320 360"
        className="w-full h-full drop-shadow-[0_18px_28px_rgba(15,23,42,0.28)]"
        animate={{ rotate: [-1.1, 1.1, -1.1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '160px 330px' }}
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
        <motion.g
          animate={{ skewX: [-0.8, 0.8, -0.8] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '160px 280px' }}
        >
          <path
            d="M160 175 L56 284 Q160 302 264 284 Z"
            fill="url(#treeTierBot)"
          />
          {/* Snow cap on bottom tier */}
          <path
            d="M74 268 Q112 284 160 278 Q208 284 246 268 L260 282 Q160 298 60 282 Z"
            fill="#FFFFFF"
            opacity="0.82"
          />
        </motion.g>

        {/* Middle Tier */}
        <motion.g
          animate={{ skewX: [0.9, -0.9, 0.9] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '160px 225px' }}
        >
          <path
            d="M160 116 L76 226 Q160 242 244 226 Z"
            fill="url(#treeTierMid)"
          />
          <path
            d="M94 212 Q125 224 160 218 Q195 224 226 212 L240 224 Q160 238 80 224 Z"
            fill="#FFFFFF"
            opacity="0.85"
          />
        </motion.g>

        {/* Top Tier */}
        <motion.g
          animate={{ skewX: [-1, 1, -1] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '160px 168px' }}
        >
          <path
            d="M160 66 L102 164 Q160 178 218 164 Z"
            fill="url(#treeTierTop)"
          />
          <path
            d="M116 150 Q138 160 160 154 Q182 160 204 150 L214 162 Q160 174 106 162 Z"
            fill="#FFFFFF"
            opacity="0.88"
          />
        </motion.g>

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

        {/* Twinkling Multi-Color Fairy Lights (Christmas + Google Colors) */}
        {FAIRY_LIGHTS.map((light, i) => (
          <motion.g key={i}>
            <motion.circle
              cx={light.cx}
              cy={light.cy}
              r={9}
              fill={light.color}
              animate={{ opacity: [0.1, 0.45, 0.1], scale: [0.8, 1.3, 0.8] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                delay: light.delay,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: `${light.cx}px ${light.cy}px` }}
            />
            <motion.circle
              cx={light.cx}
              cy={light.cy}
              r={4.2}
              fill={light.color}
              stroke="#FFFFFF"
              strokeWidth="1"
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                delay: light.delay,
                ease: 'easeInOut',
              }}
            />
          </motion.g>
        ))}

        {/* Pulsing Glowing Star Topper */}
        <motion.circle
          cx="160"
          cy="52"
          r="28"
          fill="url(#starGlow)"
          animate={{ scale: [0.9, 1.22, 0.9], opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '160px 52px' }}
        />
        <motion.polygon
          points="160,26 167,43 185,44 171,56 175,74 160,64 145,74 149,56 135,44 153,43"
          fill="#FBBC05"
          stroke="#FEF08A"
          strokeWidth="2"
          animate={{ scale: [1, 1.08, 1], rotate: [-4, 4, -4] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '160px 52px' }}
        />

        {/* Floating Gift Boxes Around Base */}
        {!isCompact && (
          <>
            {/* Left Blue/White Gift */}
            <motion.g
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect x="74" y="294" width="36" height="30" rx="5" fill="#4285F4" stroke="#FFFFFF" strokeWidth="1.5" />
              <rect x="89" y="294" width="6" height="30" fill="#FBBC05" />
              <rect x="74" y="306" width="36" height="6" fill="#FBBC05" />
            </motion.g>

            {/* Right Red/Gold Gift */}
            <motion.g
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            >
              <rect x="208" y="290" width="40" height="34" rx="5" fill="#EA4335" stroke="#FFFFFF" strokeWidth="1.5" />
              <rect x="225" y="290" width="6" height="34" fill="#FFFFFF" />
              <rect x="208" y="304" width="40" height="6" fill="#FFFFFF" />
            </motion.g>

            {/* Small Green Gift */}
            <motion.g
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
            >
              <rect x="116" y="304" width="24" height="22" rx="4" fill="#34A853" stroke="#FFFFFF" strokeWidth="1.5" />
              <rect x="126" y="304" width="4" height="22" fill="#FBBC05" />
            </motion.g>
          </>
        )}
      </motion.svg>
    </div>
  );
}

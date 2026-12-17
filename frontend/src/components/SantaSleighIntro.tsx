import { motion } from 'framer-motion';

export function SantaSleighIntro() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden py-2 mb-2 select-none pointer-events-none"
    >
      <motion.div
        initial={{ x: '-35%' }}
        animate={{ x: '115%' }}
        transition={{
          duration: 13,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="inline-flex items-center gap-3 whitespace-nowrap"
      >
        {/* Sparkle Trail */}
        <span className="text-xs font-extrabold tracking-wide text-[#FEF08A] bg-white/15 border border-white/25 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
          ✨ Ho! Ho! Ho! Santa Claus is coming to GDGoC KCE!
        </span>

        {/* Custom Santa Sleigh + Reindeer SVG */}
        <motion.svg
          viewBox="0 0 220 68"
          className="w-40 sm:w-48 h-12 sm:h-14 drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)]"
          animate={{ y: [0, -4, 0, 3, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Reins */}
          <path
            d="M84 40 Q112 34 138 36"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />

          {/* Sleigh Runners */}
          <path
            d="M12 56 Q22 62 76 58 Q88 57 92 48"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <line x1="28" y1="48" x2="28" y2="58" stroke="#F59E0B" strokeWidth="2.5" />
          <line x1="68" y1="48" x2="68" y2="57" stroke="#F59E0B" strokeWidth="2.5" />

          {/* Sleigh Body */}
          <path
            d="M16 32 Q18 50 40 50 L74 50 Q86 50 86 36 L74 36 Q68 42 56 40 L28 32 Z"
            fill="#991B1B"
            stroke="#FEF08A"
            strokeWidth="1.5"
          />

          {/* Gift Sack in Sleigh */}
          <circle cx="34" cy="30" r="10" fill="#15803D" stroke="#FEF08A" strokeWidth="1.2" />
          <rect x="26" y="20" width="7" height="7" rx="1.5" fill="#4285F4" />
          <rect x="35" y="18" width="7" height="7" rx="1.5" fill="#FBBC05" />

          {/* Santa Claus */}
          <circle cx="56" cy="28" r="8" fill="#DC2626" />
          {/* Santa Head & Beard */}
          <circle cx="56" cy="18" r="6" fill="#FDE68A" />
          <path d="M50 19 Q56 27 62 19 Z" fill="#FFFFFF" />
          {/* Santa Hat */}
          <path d="M49 16 L56 6 L64 16 Z" fill="#DC2626" />
          <rect x="49" y="14.5" width="15" height="3" rx="1.5" fill="#FFFFFF" />
          <circle cx="56" cy="5.5" r="2.2" fill="#FFFFFF" />

          {/* Reindeer 1 */}
          <g transform="translate(132, 18)">
            {/* Body */}
            <ellipse cx="22" cy="22" rx="13" ry="7" fill="#92400E" />
            {/* Legs */}
            <line x1="13" y1="27" x2="8" y2="38" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="30" y1="27" x2="36" y2="36" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
            {/* Neck & Head */}
            <path d="M31 20 L38 11 L46 13 L44 18 L34 22 Z" fill="#92400E" />
            {/* Rudolph Glowing Nose */}
            <circle cx="46.5" cy="14" r="2.5" fill="#EF4444" />
            {/* Antlers */}
            <path d="M37 11 L35 4 M35 7 L32 6 M39 11 L41 4" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* Reindeer 2 (Lead) */}
          <g transform="translate(174, 14)">
            <ellipse cx="18" cy="20" rx="11" ry="6" fill="#B45309" />
            <line x1="10" y1="24" x2="6" y2="34" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="25" y1="24" x2="31" y2="32" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M26 18 L33 10 L40 12 L38 16 L29 20 Z" fill="#B45309" />
            <circle cx="40.5" cy="13" r="2.8" fill="#EF4444" />
            <path d="M32 10 L30 4 M34 10 L36 4" stroke="#FDE68A" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        </motion.svg>
      </motion.div>
    </div>
  );
}

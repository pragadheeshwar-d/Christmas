import { motion } from 'framer-motion';

export function DancingSanta({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative select-none flex flex-col items-center justify-center ${className}`}
      aria-hidden="true"
    >
      {/* Animated Dancing Santa SVG */}
      <motion.svg
        viewBox="0 0 180 210"
        className="w-32 h-36 sm:w-44 sm:h-52 drop-shadow-[0_12px_20px_rgba(30,30,36,0.16)]"
        animate={{
          y: [0, -10, 0, -8, 0],
          rotate: [-4, 4, -4],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ transformOrigin: '90px 185px' }}
      >
        {/* Left Boot */}
        <motion.g
          animate={{ rotate: [0, -14, 0, 8, 0], y: [0, -4, 0, 0, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '72px 168px' }}
        >
          <rect x="60" y="156" width="18" height="22" rx="5" fill="#1E1E1E" />
          <path d="M50 174 Q50 184 62 184 L80 184 L80 172 L56 172 Z" fill="#1E1E1E" />
        </motion.g>

        {/* Right Boot */}
        <motion.g
          animate={{ rotate: [0, 8, 0, -14, 0], y: [0, 0, 0, -4, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '108px 168px' }}
        >
          <rect x="102" y="156" width="18" height="22" rx="5" fill="#1E1E1E" />
          <path d="M100 172 L100 184 L118 184 Q130 184 130 174 L124 172 Z" fill="#1E1E1E" />
        </motion.g>

        {/* Left Waving Arm */}
        <motion.g
          animate={{ rotate: [-18, 28, -18] }}
          transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '56px 104px' }}
        >
          <path
            d="M58 104 Q32 90 26 70"
            fill="none"
            stroke="#DC2626"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <circle cx="24" cy="68" r="9" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="1.5" />
          <circle cx="22" cy="63" r="6" fill="#34A853" stroke="#1E1E1E" strokeWidth="1.5" />
        </motion.g>

        {/* Right Waving Arm */}
        <motion.g
          animate={{ rotate: [20, -26, 20] }}
          transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
          style={{ transformOrigin: '124px 104px' }}
        >
          <path
            d="M122 104 Q148 90 154 70"
            fill="none"
            stroke="#DC2626"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <circle cx="156" cy="68" r="9" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="1.5" />
          <circle cx="158" cy="63" r="6" fill="#4285F4" stroke="#1E1E1E" strokeWidth="1.5" />
        </motion.g>

        {/* Santa Red Suit Belly */}
        <ellipse cx="90" cy="128" rx="40" ry="38" fill="#DC2626" stroke="#1E1E1E" strokeWidth="2.5" />
        {/* White Fur Trim */}
        <rect x="50" y="152" width="80" height="12" rx="6" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="2" />
        <rect x="84" y="88" width="12" height="66" rx="4" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="1.5" />

        {/* Belt & Gold Buckle */}
        <rect x="50" y="124" width="80" height="12" rx="4" fill="#1E1E1E" />
        <rect x="80" y="121" width="20" height="18" rx="4" fill="#FBBC05" stroke="#1E1E1E" strokeWidth="2" />
        <rect x="85" y="126" width="10" height="8" rx="2" fill="#1E1E1E" />

        {/* Head */}
        <circle cx="90" cy="66" r="24" fill="#FDE68A" stroke="#1E1E1E" strokeWidth="2.2" />
        {/* Rosy Cheeks & Eyes */}
        <circle cx="77" cy="68" r="4" fill="#FCA5A5" />
        <circle cx="103" cy="68" r="4" fill="#FCA5A5" />
        <circle cx="82" cy="61" r="2.6" fill="#1E1E1E" />
        <circle cx="98" cy="61" r="2.6" fill="#1E1E1E" />
        {/* Happy Smile */}
        <path d="M84 71 Q90 77 96 71" fill="none" stroke="#1E1E1E" strokeWidth="2" strokeLinecap="round" />

        {/* Fluffy White Beard */}
        <path
          d="M66 68 Q66 102 90 104 Q114 102 114 68 Q102 74 90 74 Q78 74 66 68 Z"
          fill="#FFFFFF"
          stroke="#1E1E1E"
          strokeWidth="2"
        />
        {/* Mustache */}
        <path
          d="M74 71 Q82 65 90 71 Q98 65 106 71"
          fill="#FFFFFF"
          stroke="#1E1E1E"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Santa Hat */}
        <motion.g
          animate={{ rotate: [-4, 5, -4] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '90px 46px' }}
        >
          <path
            d="M65 48 L92 14 L118 48 Z"
            fill="#DC2626"
            stroke="#1E1E1E"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="62" y="43" width="56" height="11" rx="5.5" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="2" />
          <circle cx="92" cy="14" r="6.5" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="2" />
        </motion.g>
      </motion.svg>

      {/* Floor Shadow Pulse */}
      <motion.div
        animate={{ scaleX: [0.85, 1.05, 0.85], opacity: [0.22, 0.38, 0.22] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        className="w-24 sm:w-28 h-3 rounded-full bg-slate-900/20 blur-[2px] -mt-2"
      />
    </div>
  );
}

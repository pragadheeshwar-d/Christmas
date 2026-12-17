import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const STARS = [
  { top: '10%', left: '12%', size: 3, delay: 0 },
  { top: '18%', left: '28%', size: 2, delay: 0.3 },
  { top: '12%', left: '48%', size: 3.5, delay: 0.6 },
  { top: '22%', left: '68%', size: 2.5, delay: 0.2 },
  { top: '14%', left: '84%', size: 3, delay: 0.5 },
  { top: '34%', left: '18%', size: 2, delay: 0.4 },
  { top: '30%', left: '76%', size: 2.5, delay: 0.7 },
  { top: '68%', left: '14%', size: 2, delay: 0.2 },
  { top: '74%', left: '86%', size: 3, delay: 0.5 },
];

const STARDUST_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  yOffset: (i % 5) * 7 - 14,
  delay: (i % 6) * 0.12,
  size: (i % 3) * 2 + 4,
  color: i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#38BDF8' : '#FFFFFF',
}));

export function SantaLoader({ onComplete }: { onComplete?: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 3000);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.body.style.overflow = '';
        onComplete?.();
      }}
    >
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading GDGoC KCE Christmas Tech Quest 2026"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ x: '100%', opacity: 0.9 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#7F1D1D] via-[#B91C1C] to-[#0C4A6E] text-white select-none"
        >
          {/* Ambient Winter Sky Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(254, 240, 138, 0.22) 0%, rgba(56, 189, 248, 0.14) 38%, transparent 72%)',
            }}
          />

          {/* Twinkling Stars */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {STARS.map((s, idx) => (
              <motion.span
                key={idx}
                animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1.3, 0.85] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: s.delay }}
                style={{
                  top: s.top,
                  left: s.left,
                  width: s.size,
                  height: s.size,
                }}
                className="absolute rounded-full bg-[#FEF08A] shadow-[0_0_8px_#FEF08A]"
              />
            ))}
          </div>

          {/* Glowing Warm-Gold Moon / Halo */}
          <motion.div
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{ scale: [0.96, 1.04, 0.96], opacity: 1 }}
            transition={{
              opacity: { duration: 0.5 },
              scale: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
            }}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 sm:w-80 sm:h-80 rounded-full bg-gradient-to-br from-[#FEF08A]/35 via-[#F59E0B]/20 to-transparent blur-xl"
          />
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.9 }}
            transition={{ duration: 0.5 }}
            aria-hidden="true"
            className="pointer-events-none absolute top-[24%] sm:top-[22%] left-1/2 -translate-x-1/2 w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-[#FEF9C3] via-[#FDE047] to-[#F59E0B] opacity-25 blur-[2px] shadow-[0_0_60px_rgba(253,224,71,0.45)]"
          />

          {/* Center GDGoC KCE x CHRISTMAS Emblem (0.0s - 0.5s) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 mb-6 sm:mb-8 text-center px-4"
          >
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/15 border border-white/30 backdrop-blur-md shadow-lg">
              <span className="inline-flex gap-1">
                <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
                <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
                <span className="w-2 h-2 rounded-full bg-[#34A853]" />
              </span>
              <span className="font-display font-extrabold text-xs sm:text-sm tracking-wider">
                GDGoC KCE <span className="text-[#FEF08A]">×</span>{' '}
                <span className="font-festive text-[#FEF08A]">CHRISTMAS</span>
              </span>
            </div>
          </motion.div>

          {/* Horizontal Flight Track (0.3s - 2.5s) */}
          <div className="relative z-20 w-full h-32 sm:h-44 flex items-center overflow-visible">
            <motion.div
              initial={{ x: '-35vw', y: 18 }}
              animate={{
                x: '115vw',
                y: [18, -14, 10, -10, 14],
              }}
              transition={{
                x: { duration: 2.35, delay: 0.25, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 2.35, delay: 0.25, ease: 'easeInOut' },
              }}
              className="relative flex items-center"
            >
              {/* Shimmering Golden & Ice-Blue Stardust Trail */}
              <div
                aria-hidden="true"
                className="absolute right-[78%] top-1/2 -translate-y-1/2 flex items-center"
              >
                <div className="w-40 sm:w-64 h-6 rounded-full bg-gradient-to-l from-[#FEF08A]/70 via-[#38BDF8]/40 to-transparent blur-md" />
                {STARDUST_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    animate={{
                      opacity: [0, 1, 0],
                      scale: [0.4, 1.2, 0.2],
                      x: [-10, -70 - p.id * 6],
                    }}
                    transition={{
                      duration: 0.9,
                      repeat: Infinity,
                      delay: p.delay,
                      ease: 'easeOut',
                    }}
                    style={{
                      width: p.size,
                      height: p.size,
                      backgroundColor: p.color,
                      marginTop: p.yOffset,
                      boxShadow: `0 0 10px ${p.color}`,
                    }}
                    className="absolute right-0 rounded-full"
                  />
                ))}
              </div>

              {/* Richly Shaded 3D-Style Santa Claus + Ornate Sleigh + Reindeer SVG */}
              <svg
                viewBox="0 0 380 125"
                className="w-64 sm:w-96 h-auto drop-shadow-[0_18px_28px_rgba(15,23,42,0.55)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="sleighBodyGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#EF4444" />
                    <stop offset="50%" stopColor="#B91C1C" />
                    <stop offset="100%" stopColor="#7F1D1D" />
                  </linearGradient>
                  <linearGradient id="goldTrimGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FEF08A" />
                    <stop offset="50%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                  <linearGradient id="reindeerGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#B45309" />
                    <stop offset="60%" stopColor="#78350F" />
                    <stop offset="100%" stopColor="#451A03" />
                  </linearGradient>
                  <radialGradient id="rudolphNose" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FECACA" />
                    <stop offset="50%" stopColor="#EF4444" />
                    <stop offset="100%" stopColor="#991B1B" />
                  </radialGradient>
                </defs>

                {/* Golden Reins */}
                <path
                  d="M148 72 Q192 58 242 64"
                  fill="none"
                  stroke="url(#goldTrimGrad)"
                  strokeWidth="2"
                  strokeDasharray="4 2"
                />
                <path
                  d="M148 76 Q220 68 302 58"
                  fill="none"
                  stroke="url(#goldTrimGrad)"
                  strokeWidth="1.8"
                  opacity="0.85"
                />

                {/* Ornate Gold Sleigh Runners */}
                <path
                  d="M22 104 Q44 114 134 108 Q154 106 162 90"
                  fill="none"
                  stroke="url(#goldTrimGrad)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <line x1="52" y1="88" x2="52" y2="108" stroke="url(#goldTrimGrad)" strokeWidth="4" />
                <line x1="118" y1="88" x2="118" y2="107" stroke="url(#goldTrimGrad)" strokeWidth="4" />

                {/* Sleigh Body (3D Shaded Velvet Crimson) */}
                <path
                  d="M24 56 Q28 94 64 94 L128 94 Q150 94 150 66 L132 66 Q120 76 96 72 L46 56 Z"
                  fill="url(#sleighBodyGrad)"
                  stroke="url(#goldTrimGrad)"
                  strokeWidth="2.5"
                />
                {/* Sleigh Inner Gold Scroll */}
                <path
                  d="M44 74 Q84 88 134 76"
                  fill="none"
                  stroke="url(#goldTrimGrad)"
                  strokeWidth="2"
                  opacity="0.9"
                />

                {/* Toy Sack & Wrapped Gifts */}
                <ellipse cx="60" cy="54" rx="18" ry="16" fill="#15803D" stroke="#FEF08A" strokeWidth="1.5" />
                <rect x="44" y="34" width="12" height="12" rx="2" fill="#4285F4" stroke="#FFFFFF" strokeWidth="1" />
                <rect x="59" y="31" width="13" height="13" rx="2" fill="#FBBC05" stroke="#FFFFFF" strokeWidth="1" />

                {/* Santa Claus */}
                {/* Coat & Torso */}
                <path d="M84 68 Q92 42 108 42 Q122 42 126 68 Z" fill="url(#sleighBodyGrad)" />
                <rect x="88" y="60" width="34" height="5" rx="2" fill="#1E293B" />
                <rect x="102" y="59" width="7" height="7" rx="1" fill="#F59E0B" />
                {/* Face & Fluffy White Beard */}
                <circle cx="106" cy="34" r="10" fill="#FDBA74" />
                <path d="M95 36 Q106 54 117 36 Q112 32 106 34 Q100 32 95 36 Z" fill="#FFFFFF" />
                {/* Santa Hat */}
                <path d="M94 29 L106 11 L119 29 Z" fill="#DC2626" />
                <rect x="93" y="27" width="27" height="5" rx="2.5" fill="#FFFFFF" />
                <circle cx="106" cy="10" r="3.5" fill="#FFFFFF" />

                {/* Rear Reindeer */}
                <g transform="translate(214, 34)">
                  <ellipse cx="34" cy="38" rx="22" ry="11" fill="url(#reindeerGrad)" />
                  <line x1="20" y1="45" x2="10" y2="62" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
                  <line x1="48" y1="45" x2="60" y2="58" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
                  <path d="M48 34 L60 18 L74 22 L70 30 L54 38 Z" fill="url(#reindeerGrad)" />
                  <path d="M58 18 L54 6 M54 11 L49 9 M62 18 L66 6" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" />
                  {/* Harness */}
                  <ellipse cx="44" cy="36" rx="3" ry="10" fill="none" stroke="url(#goldTrimGrad)" strokeWidth="2" />
                </g>

                {/* Lead Reindeer (Rudolph with Glowing Nose) */}
                <g transform="translate(286, 22)">
                  <ellipse cx="32" cy="34" rx="20" ry="10" fill="url(#reindeerGrad)" />
                  <line x1="18" y1="41" x2="8" y2="58" stroke="#451A03" strokeWidth="3.8" strokeLinecap="round" />
                  <line x1="44" y1="41" x2="56" y2="54" stroke="#451A03" strokeWidth="3.8" strokeLinecap="round" />
                  <path d="M44 30 L56 14 L70 18 L66 26 L50 34 Z" fill="url(#reindeerGrad)" />
                  <path d="M54 14 L50 2 M50 7 L45 5 M58 14 L62 2" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
                  {/* Rudolph Nose Glow */}
                  <circle cx="71" cy="20" r="8" fill="#EF4444" opacity="0.45" />
                  <circle cx="71" cy="20" r="4" fill="url(#rudolphNose)" />
                </g>
              </svg>
            </motion.div>
          </div>

          {/* Caption & 3-Second Google 4-Color + Gold Progress Bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="relative z-10 mt-8 sm:mt-10 w-full max-w-md px-6 text-center space-y-3"
          >
            <p className="text-xs sm:text-sm font-semibold text-rose-100 flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FEF08A] shrink-0" />
              <span>GDGoC KCE × CHRISTMAS — Preparing your festive experience...</span>
            </p>

            <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden shadow-inner">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 2.85, ease: 'linear' }}
                className="h-full rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, #4285F4 0%, #EA4335 28%, #FBBC05 56%, #34A853 80%, #FEF08A 100%)',
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

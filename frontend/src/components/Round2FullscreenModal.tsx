import { motion } from 'framer-motion';
import { Clock, Sparkles, X } from 'lucide-react';
import { AnimatedChristmasTree } from './AnimatedChristmasTree';
import { FairyLightGarland, GoogleColorBar } from './FestiveDecorations';

interface Round2FullscreenModalProps {
  open: boolean;
  onClose: () => void;
  r2: { days: number; hrs: number; mins: number; secs: number };
  previewLive: boolean;
  onTogglePreviewLive: () => void;
}

function DancingSanta() {
  return (
    <motion.div
      animate={{
        y: [0, -12, 0, -8, 0],
        rotate: [-4, 4, -4, 5, -4],
      }}
      transition={{
        duration: 1.4,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className="select-none pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 140 160"
        className="w-28 h-32 sm:w-36 sm:h-40 drop-shadow-[0_8px_16px_rgba(0,0,0,0.25)]"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Hat */}
        <path d="M40 46 C45 16, 95 16, 102 46 Z" fill="#EA4335" stroke="#1E1E1E" strokeWidth="3" />
        <circle cx="105" cy="36" r="8" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="2.5" />
        <rect x="36" y="42" width="68" height="12" rx="6" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="2.5" />

        {/* Face */}
        <circle cx="70" cy="68" r="20" fill="#FFD6B0" stroke="#1E1E1E" strokeWidth="2.5" />
        <circle cx="62" cy="64" r="2.6" fill="#1E1E1E" />
        <circle cx="78" cy="64" r="2.6" fill="#1E1E1E" />
        <circle cx="70" cy="70" r="3.5" fill="#EA4335" />

        {/* Beard */}
        <path
          d="M48 72 C48 98, 92 98, 92 72 C85 80, 55 80, 48 72 Z"
          fill="#FFFFFF"
          stroke="#1E1E1E"
          strokeWidth="2.5"
        />

        {/* Body */}
        <rect x="42" y="88" width="56" height="44" rx="18" fill="#EA4335" stroke="#1E1E1E" strokeWidth="3" />
        {/* Belt */}
        <rect x="42" y="108" width="56" height="8" fill="#1E1E1E" />
        <rect x="63" y="106" width="14" height="12" rx="2" fill="#FBBC05" stroke="#1E1E1E" strokeWidth="2" />

        {/* Dancing Arms */}
        <motion.path
          d="M42 96 L20 76"
          stroke="#EA4335"
          strokeWidth="11"
          strokeLinecap="round"
          animate={{ d: ['M42 96 L20 76', 'M42 96 L18 106', 'M42 96 L20 76'] }}
          transition={{ duration: 0.7, repeat: Infinity }}
        />
        <motion.path
          d="M98 96 L120 76"
          stroke="#EA4335"
          strokeWidth="11"
          strokeLinecap="round"
          animate={{ d: ['M98 96 L120 106', 'M98 96 L120 74', 'M98 96 L120 106'] }}
          transition={{ duration: 0.7, repeat: Infinity }}
        />

        {/* Boots */}
        <ellipse cx="56" cy="140" rx="10" ry="6" fill="#1E1E1E" />
        <ellipse cx="84" cy="140" rx="10" ry="6" fill="#1E1E1E" />
      </svg>
    </motion.div>
  );
}

export function Round2FullscreenModal({
  open,
  onClose,
  r2,
  previewLive,
  onTogglePreviewLive,
}: Round2FullscreenModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#D93829] text-white flex flex-col justify-between overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Round 2 Finale Countdown"
    >
      <div className="sticky top-0 z-20 bg-white border-b-[1.5px] border-[#1E1E1E]">
        <GoogleColorBar />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#202124]">
            <Clock className="w-4 h-4 text-[#EA4335]" />
            <span>ROUND 2 FINALE COUNTDOWN</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Round 2 fullscreen countdown"
            className="w-9 h-9 rounded-full bg-[#F8F9FA] hover:bg-slate-200 border-[1.5px] border-[#1E1E1E] flex items-center justify-center text-[#1E1E1E] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <FairyLightGarland />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 max-w-7xl mx-auto w-full gap-6">
        {/* Mobile: Tree + Santa compactly flanking above the centered timer */}
        <div className="flex lg:hidden items-end justify-center gap-6">
          <AnimatedChristmasTree size="hero" />
          <DancingSanta />
        </div>

        {/* Desktop: 3-Column Horizontal Framing (Left Tree | Center Large Timer | Right Santa) */}
        <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10">
          <div className="hidden lg:flex items-center justify-center shrink-0">
            <AnimatedChristmasTree size="hero" />
          </div>

          {/* Center Large Countdown Card */}
          <div className="w-full max-w-2xl bg-white text-[#202124] border-[1.5px] border-[#1E1E1E] shadow-[0_6px_0_#1E1E1E] rounded-3xl overflow-hidden">
            <GoogleColorBar />
            <div className="p-6 sm:p-8 text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8F0FE] text-[#1A73E8] text-xs sm:text-sm font-extrabold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>WED, DEC 23, 2026 &bull; 4:30 PM &ndash; 6:30 PM IST</span>
              </div>

              {previewLive ? (
                <div className="p-8 rounded-2xl bg-[#E6F4EA] border border-emerald-300 space-y-2">
                  <span className="inline-flex items-center gap-2 text-xl sm:text-2xl font-extrabold text-[#137333]">
                    <span className="w-3 h-3 rounded-full bg-[#34A853] animate-ping" />
                    4:30 PM &ndash; 6:30 PM LIVE NOW
                  </span>
                  <p className="text-sm text-[#5F6368]">On-Campus Finale in Progress at KCE</p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { label: 'DAYS', val: r2.days, accent: 'border-t-[#4285F4]' },
                    { label: 'HRS', val: r2.hrs, accent: 'border-t-[#EA4335]' },
                    { label: 'MIN', val: r2.mins, accent: 'border-t-[#FBBC05]' },
                    { label: 'SEC', val: r2.secs, accent: 'border-t-[#34A853]' },
                  ].map((u) => (
                    <div
                      key={u.label}
                      className={`p-3 sm:p-5 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 ${u.accent}`}
                    >
                      <div className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-mono text-[#202124] tabular-nums leading-none">
                        {String(u.val).padStart(2, '0')}
                      </div>
                      <div className="text-[11px] sm:text-xs font-bold text-[#5F6368] mt-2">
                        {u.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={onTogglePreviewLive}
                className="px-5 py-2.5 rounded-xl bg-[#F8F9FA] hover:bg-slate-100 border border-[#DADCE0] text-xs sm:text-sm font-semibold text-[#1A73E8] cursor-pointer"
              >
                {previewLive ? 'Show Countdown Timer' : 'Preview "4:30 PM – 6:30 PM LIVE NOW"'}
              </button>
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-center shrink-0">
            <DancingSanta />
          </div>
        </div>
      </div>
    </div>
  );
}

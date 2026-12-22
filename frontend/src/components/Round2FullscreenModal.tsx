import { motion } from 'framer-motion';
import { Clock, Sparkles, X } from 'lucide-react';
import { FairyLightGarland, GoogleColorBar } from './FestiveDecorations';

interface Round2FullscreenModalProps {
  open: boolean;
  onClose: () => void;
  r2: { days: number; hrs: number; mins: number; secs: number };
  previewLive: boolean;
  onTogglePreviewLive: () => void;
}

const SPARKLES = [
  { x: '8%', y: '18%', color: '#4285F4', delay: 0 },
  { x: '18%', y: '72%', color: '#EA4335', delay: 0.4 },
  { x: '26%', y: '28%', color: '#FBBC05', delay: 0.8 },
  { x: '74%', y: '22%', color: '#34A853', delay: 0.2 },
  { x: '84%', y: '68%', color: '#4285F4', delay: 0.6 },
  { x: '91%', y: '34%', color: '#EA4335', delay: 1.0 },
  { x: '50%', y: '14%', color: '#FBBC05', delay: 0.5 },
  { x: '42%', y: '86%', color: '#34A853', delay: 0.9 },
];

export function LushGreenTree({ compact = false }: { compact?: boolean }) {
  return (
    <motion.div
      animate={{ rotate: [-1.2, 1.2, -1.2] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      className="select-none pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 220 280"
        className={compact ? 'w-32 h-40' : 'w-56 h-72 xl:w-64 xl:h-80 drop-shadow-md'}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FBBC05" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FBBC05" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft Snow Base */}
        <ellipse cx="110" cy="252" rx="86" ry="16" fill="#E8F0FE" />

        {/* Trunk */}
        <rect x="96" y="216" width="28" height="34" rx="4" fill="#6D4C41" />

        {/* Layered Pine Foliage */}
        <path d="M110 74 L30 222 L190 222 Z" fill="#1E7E34" />
        <path d="M110 54 L44 176 L176 176 Z" fill="#2E9E44" />
        <path d="M110 34 L62 128 L158 128 Z" fill="#34A853" />

        {/* Snow-Dusted Branch Tips */}
        <path d="M110 34 L94 64 Q110 70 126 64 Z" fill="#FFFFFF" opacity="0.9" />
        <path d="M62 128 Q82 135 100 126 L120 126 Q138 135 158 128 L152 119 Q110 128 68 119 Z" fill="#FFFFFF" opacity="0.82" />
        <path d="M44 176 Q72 184 102 174 L118 174 Q148 184 176 176 L170 166 Q110 176 50 166 Z" fill="#FFFFFF" opacity="0.82" />

        {/* Glowing Top Star */}
        <motion.circle
          cx="110"
          cy="26"
          r="24"
          fill="url(#starGlow)"
          animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <polygon
          points="110,8 115,20 128,20 118,28 122,40 110,32 98,40 102,28 92,20 105,20"
          fill="#FBBC05"
          stroke="#F59E0B"
          strokeWidth="1.5"
        />

        {/* Twinkling Google Ornaments */}
        {[
          { cx: 110, cy: 92, c: '#EA4335', d: 0 },
          { cx: 88, cy: 110, c: '#4285F4', d: 0.4 },
          { cx: 132, cy: 110, c: '#FBBC05', d: 0.8 },
          { cx: 74, cy: 152, c: '#FBBC05', d: 0.2 },
          { cx: 110, cy: 146, c: '#4285F4', d: 0.6 },
          { cx: 146, cy: 154, c: '#EA4335', d: 1.0 },
          { cx: 58, cy: 198, c: '#34A853', d: 0.3 },
          { cx: 92, cy: 196, c: '#EA4335', d: 0.7 },
          { cx: 128, cy: 196, c: '#4285F4', d: 0.1 },
          { cx: 162, cy: 200, c: '#FBBC05', d: 0.5 },
        ].map((orn, idx) => (
          <motion.circle
            key={idx}
            cx={orn.cx}
            cy={orn.cy}
            r="6"
            fill={orn.c}
            stroke="#FFFFFF"
            strokeWidth="1.5"
            animate={{ opacity: [0.65, 1, 0.65], scale: [0.95, 1.15, 0.95] }}
            transition={{ duration: 1.6, delay: orn.d, repeat: Infinity }}
          />
        ))}

        {/* Wrapped Google Gift Boxes at Base */}
        <rect x="44" y="226" width="28" height="24" rx="4" fill="#4285F4" />
        <rect x="55" y="226" width="6" height="24" fill="#FBBC05" />
        <rect x="148" y="224" width="30" height="26" rx="4" fill="#EA4335" />
        <rect x="160" y="224" width="6" height="26" fill="#FFFFFF" />
      </svg>
    </motion.div>
  );
}

export function RealisticWavingSanta({ compact = false }: { compact?: boolean }) {
  return (
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      className="select-none pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 220 280"
        className={compact ? 'w-32 h-40' : 'w-56 h-72 xl:w-64 xl:h-80 drop-shadow-md'}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ground Shadow */}
        <ellipse cx="110" cy="258" rx="68" ry="11" fill="#E8EAED" />

        {/* Red Pants */}
        <rect x="74" y="210" width="26" height="28" rx="6" fill="#D93025" />
        <rect x="120" y="210" width="26" height="28" rx="6" fill="#D93025" />

        {/* Black Boots */}
        <rect x="70" y="234" width="32" height="20" rx="8" fill="#202124" />
        <rect x="118" y="234" width="32" height="20" rx="8" fill="#202124" />

        {/* Left Relaxed Arm */}
        <path
          d="M62 142 C44 156, 40 178, 48 194"
          stroke="#D93025"
          strokeWidth="20"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="48" cy="196" r="10" fill="#FFFFFF" stroke="#DADCE0" strokeWidth="1.5" />
        <circle cx="48" cy="204" r="8" fill="#FAD2B8" />

        {/* Right Waving Arm */}
        <motion.g
          animate={{ rotate: [-10, 14, -10] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '158px 142px' }}
        >
          <path
            d="M158 142 C178 124, 188 98, 182 78"
            stroke="#D93025"
            strokeWidth="20"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="182" cy="76" r="10" fill="#FFFFFF" stroke="#DADCE0" strokeWidth="1.5" />
          <circle cx="182" cy="66" r="9" fill="#FAD2B8" />
        </motion.g>

        {/* Full Red Coat & Suit */}
        <path
          d="M56 138 C56 112, 164 112, 164 138 L170 222 C170 232, 50 232, 50 222 Z"
          fill="#D93025"
        />
        {/* Plush White Fur Hem & Center Trim */}
        <rect x="48" y="214" width="124" height="16" rx="8" fill="#FFFFFF" stroke="#E8EAED" strokeWidth="1.5" />
        <rect x="103" y="132" width="14" height="84" rx="6" fill="#FFFFFF" stroke="#E8EAED" strokeWidth="1.2" />

        {/* Black Leather Belt & Gold Buckle */}
        <rect x="53" y="174" width="114" height="14" fill="#202124" />
        <rect x="97" y="171" width="26" height="20" rx="4" fill="#FBBC05" stroke="#B45309" strokeWidth="2" />
        <rect x="103" y="176" width="14" height="10" rx="2" fill="#202124" />

        {/* Warm Peach Face with Rosy Cheeks */}
        <circle cx="110" cy="96" r="32" fill="#FAD2B8" />
        <ellipse cx="90" cy="102" rx="7" ry="4.5" fill="#F28B82" opacity="0.7" />
        <ellipse cx="130" cy="102" rx="7" ry="4.5" fill="#F28B82" opacity="0.7" />

        {/* Dark Eyes & Red Nose */}
        <circle cx="97" cy="90" r="3.5" fill="#202124" />
        <circle cx="98" cy="89" r="1.2" fill="#FFFFFF" />
        <circle cx="123" cy="90" r="3.5" fill="#202124" />
        <circle cx="124" cy="89" r="1.2" fill="#FFFFFF" />
        <ellipse cx="110" cy="98" rx="6" ry="4.5" fill="#EA4335" />

        {/* Fluffy Layered White Beard & Mustache */}
        <path
          d="M76 102 C74 148, 146 148, 144 102 C132 114, 88 114, 76 102 Z"
          fill="#FFFFFF"
          stroke="#E8EAED"
          strokeWidth="2"
        />
        <path
          d="M84 104 Q98 116 110 104 Q122 116 136 104 Q124 120 110 112 Q96 120 84 104 Z"
          fill="#FFFFFF"
          stroke="#E8EAED"
          strokeWidth="1.5"
        />

        {/* Conical Red Santa Hat, White Fur Brim & Pom-Pom */}
        <path d="M74 74 C82 26, 146 28, 156 72 Z" fill="#D93025" />
        <path d="M84 72 C92 38, 134 38, 144 72 Z" fill="#EA4335" opacity="0.55" />
        <rect x="70" y="68" width="80" height="16" rx="8" fill="#FFFFFF" stroke="#DADCE0" strokeWidth="1.5" />
        <circle cx="158" cy="54" r="11" fill="#FFFFFF" stroke="#DADCE0" strokeWidth="1.5" />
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
      className="fixed inset-0 z-50 bg-[radial-gradient(circle_at_top,_#FFFFFF_0%,_#F8F9FA_100%)] text-[#202124] flex flex-col justify-between overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Round 2 Finale Countdown"
    >
      {/* Subtle Google-Colored Sparkles */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {SPARKLES.map((sp, i) => (
          <motion.span
            key={i}
            style={{ left: sp.x, top: sp.y, backgroundColor: sp.color }}
            className="absolute w-2.5 h-2.5 rounded-full opacity-40"
            animate={{ y: [0, -14, 0], opacity: [0.25, 0.7, 0.25] }}
            transition={{ duration: 3.4, delay: sp.delay, repeat: Infinity }}
          />
        ))}
      </div>

      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E8EAED]">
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
            className="w-9 h-9 rounded-full bg-[#F8F9FA] hover:bg-slate-200 border border-[#DADCE0] flex items-center justify-center text-[#202124] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <FairyLightGarland />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 max-w-7xl mx-auto w-full gap-6">
        {/* Mobile: Tree + Santa compactly flanking above the centered timer */}
        <div className="flex lg:hidden items-end justify-center gap-6">
          <LushGreenTree compact />
          <RealisticWavingSanta compact />
        </div>

        {/* Desktop: 3-Column Horizontal Framing (Left Tree | Center Large Timer | Right Santa) */}
        <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10">
          <div className="hidden lg:flex items-center justify-center shrink-0">
            <LushGreenTree />
          </div>

          {/* Center Large Countdown Card */}
          <div className="w-full max-w-2xl bg-white text-[#202124] border border-[#DADCE0] shadow-xl rounded-3xl overflow-hidden">
            <GoogleColorBar />
            <div className="p-6 sm:p-8 text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8F0FE] text-[#1A73E8] text-xs sm:text-sm font-extrabold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>FRI, DEC 25, 2026 &bull; 12:00 AM &ndash; 11:59 PM IST</span>
              </div>

              {previewLive ? (
                <div className="p-8 rounded-2xl bg-[#E6F4EA] border border-emerald-300 space-y-2">
                  <span className="inline-flex items-center gap-2 text-xl sm:text-2xl font-extrabold text-[#137333]">
                    <span className="w-3 h-3 rounded-full bg-[#34A853] animate-ping" />
                    12:00 AM &ndash; 11:59 PM LIVE NOW
                  </span>
                  <p className="text-sm text-[#5F6368]">24-Hour Online Finale in Progress</p>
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
                {previewLive ? 'Show Countdown Timer' : 'Preview "12:00 AM – 11:59 PM LIVE NOW"'}
              </button>
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-center shrink-0">
            <RealisticWavingSanta />
          </div>
        </div>
      </div>
    </div>
  );
}

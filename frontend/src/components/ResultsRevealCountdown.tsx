import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  GeminiSparkleIcon,
  GoogleArrowForwardIcon,
  GoogleGroupsIcon,
  GooglePaletteSparkleIcon,
  GoogleVerifiedCheckIcon,
} from './GdgMaterialIcons';
import { WHATSAPP_GROUP_URL } from '../utils/round2PortalState';

// Target: Today at 3:55:00 PM IST
export const RESULTS_REVEAL_AT_MS = new Date('2026-12-28T15:55:00+05:30').getTime();

function getRemaining() {
  const diff = Math.max(0, RESULTS_REVEAL_AT_MS - Date.now());
  return {
    diff,
    hours: Math.floor(diff / (1000 * 60 * 60)),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const SLIDE_EASE = [0.22, 1, 0.36, 1] as const;

interface ResultsRevealCountdownProps {
  onReveal: () => void;
}

export function ResultsRevealCountdown({ onReveal }: ResultsRevealCountdownProps) {
  const [remaining, setRemaining] = useState(getRemaining);

  useEffect(() => {
    const tick = () => {
      const next = getRemaining();
      setRemaining(next);
      if (next.diff <= 0) {
        onReveal();
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [onReveal]);

  const tiles = [
    ...(remaining.hours > 0
      ? [{ label: 'HOURS', value: remaining.hours, border: 'border-t-[#4285F4]', text: 'text-[#1A73E8]' }]
      : []),
    { label: 'MINUTES', value: remaining.minutes, border: 'border-t-[#FBBC05]', text: 'text-[#B06000]' },
    { label: 'SECONDS', value: remaining.seconds, border: 'border-t-[#EA4335]', text: 'text-[#C5221F]' },
  ];

  return (
    <section
      aria-live="polite"
      className="relative min-h-[calc(100vh-8.5rem)] flex items-center justify-center px-4 py-12 sm:py-16 bg-[#FFFFFF] overflow-hidden"
    >
      {/* Ambient 4-Color Google Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 22%, rgba(66, 133, 244, 0.1), transparent 44%), radial-gradient(circle at 50% 10%, rgba(251, 188, 5, 0.12), transparent 42%), radial-gradient(circle at 82% 76%, rgba(52, 168, 83, 0.1), transparent 44%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: SLIDE_EASE }}
        className="relative z-10 w-full max-w-2xl bg-white border border-[#DADCE0] rounded-3xl shadow-xl overflow-hidden"
      >
        {/* Animated 4-Color Google Shimmer Bar */}
        <motion.div
          aria-hidden="true"
          animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
          className="h-1.5 w-full"
          style={{
            backgroundImage:
              'linear-gradient(90deg, #4285F4, #EA4335, #FBBC05, #34A853, #4285F4)',
            backgroundSize: '200% 100%',
          }}
        />

        <div className="p-6 sm:p-10 text-center space-y-7">
          {/* Top Badge */}
          <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F0FE] border border-[#4285F4]/30 text-[#1A73E8] text-[11px] font-semibold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#EA4335] animate-pulse shrink-0" />
            <GooglePaletteSparkleIcon className="w-4 h-4 shrink-0" />
            <span>TECHXMAS 2026 &bull; LIVE REVEAL AT 3:55 PM IST</span>
          </div>

          {/* Headline */}
          <div className="space-y-2.5">
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-[#202124] leading-tight">
              <span className="text-[#1A73E8]">Results</span> Publish In
            </h1>
            <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed max-w-lg mx-auto">
              The <strong>Nano Banana Art Gallery</strong>, all 19 finalist team rankings,
              individual scores, and judging reviews will automatically appear here at{' '}
              <strong className="text-[#202124]">3:55 PM IST</strong>&mdash;no refresh needed.
            </p>
          </div>

          {/* Giant Odometer Countdown Digits */}
          <div
            className={`grid ${
              tiles.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
            } gap-3 sm:gap-5 max-w-md mx-auto`}
          >
            {tiles.map((tile) => {
              const formatted = String(tile.value).padStart(2, '0');
              const isSec = tile.label === 'SECONDS';
              return (
                <div
                  key={tile.label}
                  className={`relative rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 ${tile.border} py-5 sm:py-6 px-3 shadow-xs`}
                >
                  {isSec && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-px rounded-2xl border border-[#EA4335]/40 animate-pulse"
                    />
                  )}
                  <div className="h-14 sm:h-20 overflow-hidden relative flex items-center justify-center tabular-nums">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={formatted}
                        initial={{ y: 32, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -32, opacity: 0 }}
                        transition={{ duration: 0.35, ease: SLIDE_EASE }}
                        className={`absolute inset-0 flex items-center justify-center font-mono text-5xl sm:text-7xl font-black tabular-nums leading-none ${tile.text}`}
                      >
                        {formatted}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <div className="text-[11px] sm:text-xs font-extrabold tracking-widest text-[#5F6368] mt-2">
                    {tile.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Auto-Publish Status Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E6F4EA] border border-[#34A853]/30 text-[#137333] text-xs font-semibold">
            <GoogleVerifiedCheckIcon className="w-4 h-4 shrink-0" />
            <span>Auto-publishing live at 3:55:00 PM IST</span>
            <GeminiSparkleIcon className="w-3.5 h-3.5 shrink-0" color="#FBBC05" />
          </div>

          {/* Community CTA */}
          <div className="pt-2 border-t border-[#E8EAED] flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#34A853] hover:bg-[#2D9147] text-white font-semibold text-sm rounded-full px-5 py-2.5 min-h-[44px] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <GoogleGroupsIcon className="w-4 h-4 shrink-0" color="#FFFFFF" />
              <span>Join Future Events Group</span>
              <GoogleArrowForwardIcon className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

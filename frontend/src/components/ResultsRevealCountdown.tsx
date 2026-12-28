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

// Target: Today at 4:30:00 PM IST
export const RESULTS_REVEAL_AT_MS = new Date('2026-12-28T16:30:00+05:30').getTime();
const COUNTDOWN_WINDOW_START_MS = new Date('2026-12-28T15:55:00+05:30').getTime();

function getRemaining() {
  const now = Date.now();
  const diff = Math.max(0, RESULTS_REVEAL_AT_MS - now);
  const totalWindow = Math.max(1, RESULTS_REVEAL_AT_MS - COUNTDOWN_WINDOW_START_MS);
  const elapsed = Math.min(totalWindow, Math.max(0, now - COUNTDOWN_WINDOW_START_MS));
  return {
    diff,
    progressPct: Math.max(2, Math.min(100, (elapsed / totalWindow) * 100)),
    hours: Math.floor(diff / (1000 * 60 * 60)),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const SLIDE_EASE = [0.22, 1, 0.36, 1] as const;

const FLOATING_SPARKLES = [
  { top: '12%', left: '8%', size: 'w-7 h-7', color: '#4285F4', dur: 4.8, dy: -14, rot: 25 },
  { top: '20%', right: '9%', size: 'w-8 h-8', color: '#FBBC05', dur: 5.4, dy: 16, rot: -20 },
  { bottom: '18%', left: '11%', size: 'w-6 h-6', color: '#34A853', dur: 4.2, dy: -12, rot: -30 },
  { bottom: '14%', right: '10%', size: 'w-7 h-7', color: '#EA4335', dur: 5.0, dy: 14, rot: 22 },
  { top: '48%', left: '4%', size: 'w-5 h-5', color: '#FBBC05', dur: 3.9, dy: -10, rot: 18 },
  { top: '52%', right: '5%', size: 'w-5 h-5', color: '#4285F4', dur: 4.5, dy: 12, rot: -24 },
];

const FLOATING_DOTS = [
  { top: '16%', left: '22%', size: 'w-3 h-3', bg: 'bg-[#EA4335]/70', dur: 3.8, dy: -10 },
  { top: '28%', right: '20%', size: 'w-2.5 h-2.5', bg: 'bg-[#34A853]/70', dur: 4.4, dy: 12 },
  { bottom: '26%', left: '24%', size: 'w-2.5 h-2.5', bg: 'bg-[#4285F4]/70', dur: 4.1, dy: -8 },
  { bottom: '20%', right: '23%', size: 'w-3 h-3', bg: 'bg-[#FBBC05]/80', dur: 3.6, dy: 10 },
];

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
      ? [
          {
            label: 'HOURS',
            value: remaining.hours,
            border: 'border-t-[#4285F4]',
            text: 'text-[#1A73E8]',
            glow: 'shadow-[0_8px_24px_rgba(66,133,244,0.14)]',
          },
        ]
      : []),
    {
      label: 'MINUTES',
      value: remaining.minutes,
      border: 'border-t-[#FBBC05]',
      text: 'text-[#B06000]',
      glow: 'shadow-[0_8px_24px_rgba(251,188,5,0.16)]',
    },
    {
      label: 'SECONDS',
      value: remaining.seconds,
      border: 'border-t-[#EA4335]',
      text: 'text-[#C5221F]',
      glow: 'shadow-[0_8px_24px_rgba(234,67,53,0.18)]',
    },
  ];

  return (
    <section
      aria-live="polite"
      className="relative min-h-[calc(100vh-8.5rem)] flex items-center justify-center px-3.5 sm:px-6 py-10 sm:py-16 bg-[#FFFFFF] overflow-hidden"
    >
      {/* Drifting Animated 4-Color Ambient Orbs */}
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 32, -18, 0], y: [0, -24, 18, 0], scale: [1, 1.1, 0.96, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full bg-[#4285F4]/12 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -28, 22, 0], y: [0, 26, -16, 0], scale: [1, 0.94, 1.08, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-16 -right-24 w-72 h-72 sm:w-[400px] sm:h-[400px] rounded-full bg-[#FBBC05]/16 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 24, -22, 0], y: [0, -18, -28, 0], scale: [1, 1.12, 0.95, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-24 left-1/4 w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full bg-[#34A853]/12 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -20, 18, 0], y: [0, -22, 16, 0], scale: [1, 1.06, 0.94, 1] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-20 -right-20 w-64 h-64 sm:w-[360px] sm:h-[360px] rounded-full bg-[#EA4335]/10 blur-3xl"
      />

      {/* Subtle Floating 4-Point Gemini Sparkles */}
      {FLOATING_SPARKLES.map((s, idx) => (
        <motion.div
          key={`sparkle-${idx}`}
          aria-hidden="true"
          style={{ top: s.top, left: s.left, right: s.right, bottom: s.bottom }}
          animate={{ y: [0, s.dy, 0], rotate: [0, s.rot, 0], opacity: [0.45, 0.9, 0.45], scale: [0.92, 1.12, 0.92] }}
          transition={{ duration: s.dur, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.3 }}
          className="hidden sm:block pointer-events-none absolute"
        >
          <GeminiSparkleIcon className={s.size} color={s.color} />
        </motion.div>
      ))}

      {/* Subtle Floating Google Confetti Dots */}
      {FLOATING_DOTS.map((d, idx) => (
        <motion.span
          key={`dot-${idx}`}
          aria-hidden="true"
          style={{ top: d.top, left: d.left, right: d.right, bottom: d.bottom }}
          animate={{ y: [0, d.dy, 0], opacity: [0.35, 0.85, 0.35], scale: [0.9, 1.25, 0.9] }}
          transition={{ duration: d.dur, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.4 }}
          className={`hidden md:block pointer-events-none absolute rounded-full ${d.size} ${d.bg}`}
        />
      ))}

      {/* Animated Glowing Wrapper Around Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: SLIDE_EASE }}
        className="relative z-10 w-full max-w-2xl"
      >
        {/* Pulsing 4-Color Google Aura Border */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: [0.35, 0.72, 0.35],
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -inset-[3px] rounded-[27px] sm:rounded-[31px] blur-[8px]"
          style={{
            backgroundImage:
              'linear-gradient(120deg, #4285F4, #EA4335, #FBBC05, #34A853, #4285F4)',
            backgroundSize: '260% 260%',
          }}
        />

        <div className="relative bg-white/95 backdrop-blur-md border border-[#DADCE0] rounded-3xl shadow-2xl overflow-hidden">
          {/* Flowing 4-Color Google Top Shimmer Bar */}
          <motion.div
            aria-hidden="true"
            animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
            className="h-2 w-full"
            style={{
              backgroundImage:
                'linear-gradient(90deg, #4285F4, #EA4335, #FBBC05, #34A853, #4285F4)',
              backgroundSize: '200% 100%',
            }}
          />

          <div className="p-5 sm:p-10 text-center space-y-6 sm:space-y-7">
            {/* Animated Pulsing Gemini Centerpiece Emblem */}
            <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.55], opacity: [0.55, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#4285F4]/50"
              />
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut', delay: 0.7 }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#FBBC05]/60"
              />
              <motion.div
                animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.07, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-14 h-14 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] shadow-sm flex items-center justify-center"
              >
                <GooglePaletteSparkleIcon className="w-8 h-8" />
              </motion.div>
            </div>

            {/* Live Badge */}
            <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F0FE] border border-[#4285F4]/30 text-[#1A73E8] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider leading-snug">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EA4335] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#EA4335]" />
              </span>
              <span>TECHXMAS 2026 &bull; LIVE REVEAL AT 4:30 PM IST</span>
            </div>

            {/* Headline */}
            <div className="space-y-2.5">
              <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-[#202124] leading-tight">
                <span className="text-[#1A73E8]">Results</span> Publish In
              </h1>
              <p className="text-[13px] sm:text-base text-[#5F6368] leading-relaxed max-w-lg mx-auto">
                The <strong>Nano Banana Art Gallery</strong>, all 19 finalist team rankings,
                individual scores, and judging reviews will automatically appear here at{' '}
                <strong className="text-[#202124]">4:30 PM IST</strong>&mdash;no refresh needed.
              </p>
            </div>

            {/* Giant Animated Odometer Countdown Digits */}
            <div className="flex items-center justify-center gap-2 sm:gap-4 max-w-xl mx-auto">
              {tiles.map((tile, index) => {
                const formatted = String(tile.value).padStart(2, '0');
                const isSec = tile.label === 'SECONDS';
                return (
                  <div key={tile.label} className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                    <motion.div
                      animate={isSec ? { y: [0, -2, 0] } : undefined}
                      transition={
                        isSec ? { duration: 1, repeat: Infinity, ease: 'easeInOut' } : undefined
                      }
                      className={`relative flex-1 min-w-0 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 ${tile.border} py-4 sm:py-6 px-2 sm:px-3 ${tile.glow}`}
                    >
                      {isSec && (
                        <motion.span
                          aria-hidden="true"
                          animate={{ opacity: [0.25, 0.8, 0.25], scale: [1, 1.015, 1] }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
                          className="pointer-events-none absolute -inset-px rounded-2xl border-2 border-[#EA4335]/50"
                        />
                      )}

                      <div className="h-14 sm:h-20 overflow-hidden relative flex items-center justify-center tabular-nums">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span
                            key={formatted}
                            initial={{ y: 38, opacity: 0, scale: 0.85 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: -38, opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.36, ease: SLIDE_EASE }}
                            className={`absolute inset-0 flex items-center justify-center font-mono text-4xl sm:text-7xl font-black tabular-nums leading-none ${tile.text}`}
                          >
                            {formatted}
                          </motion.span>
                        </AnimatePresence>
                      </div>
                      <div className="text-[10px] sm:text-xs font-extrabold tracking-widest text-[#5F6368] mt-1.5 sm:mt-2">
                        {tile.label}
                      </div>
                    </motion.div>

                    {index < tiles.length - 1 && (
                      <motion.span
                        aria-hidden="true"
                        animate={{ opacity: [1, 0.25, 1], scale: [1, 0.9, 1] }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
                        className="font-mono text-2xl sm:text-5xl font-black text-[#DADCE0] select-none shrink-0"
                      >
                        :
                      </motion.span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Live Google 4-Color Progress Bar */}
            <div className="max-w-md mx-auto space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#5F6368]">
                <span>Preparing Official Showcase</span>
                <span className="font-mono tabular-nums text-[#1A73E8]">
                  {Math.round(remaining.progressPct)}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#E8EAED] overflow-hidden p-0.5">
                <motion.div
                  animate={{
                    width: `${remaining.progressPct}%`,
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                  }}
                  transition={{
                    width: { duration: 0.5, ease: 'easeOut' },
                    backgroundPosition: { duration: 3, repeat: Infinity, ease: 'linear' },
                  }}
                  className="h-full rounded-full relative overflow-hidden"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, #4285F4, #EA4335, #FBBC05, #34A853, #4285F4)',
                    backgroundSize: '200% 100%',
                  }}
                >
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  />
                </motion.div>
              </div>
            </div>

            {/* Auto-Publish Status Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E6F4EA] border border-[#34A853]/30 text-[#137333] text-xs font-semibold">
              <GoogleVerifiedCheckIcon className="w-4 h-4 shrink-0" />
              <span>Auto-publishing live at 4:30:00 PM IST</span>
              <motion.span
                animate={{ rotate: [0, 180, 360], scale: [1, 1.2, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                className="inline-flex"
              >
                <GeminiSparkleIcon className="w-3.5 h-3.5 shrink-0" color="#FBBC05" />
              </motion.span>
            </div>

            {/* Shimmering Community CTA */}
            <div className="pt-3 border-t border-[#E8EAED] flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#34A853] hover:bg-[#2D9147] text-white font-semibold text-sm rounded-full px-6 py-2.5 min-h-[44px] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
                <GoogleGroupsIcon className="w-4 h-4 shrink-0 relative z-10" color="#FFFFFF" />
                <span className="relative z-10">Join Future Events Group</span>
                <GoogleArrowForwardIcon className="w-4 h-4 shrink-0 relative z-10" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

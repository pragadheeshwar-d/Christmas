import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock } from 'lucide-react';

// Configurable Round 1 online quiz end time (Dec 20, 2026 IST) — adjust hour/minute here as needed
export const QUIZ_END_DEADLINE = new Date('2026-12-20T23:59:59+05:30').getTime();

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isClosed: boolean;
  mounted: boolean;
}

function computeRemaining(now: number): Omit<CountdownState, 'mounted'> {
  const diff = Math.max(0, QUIZ_END_DEADLINE - now);
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isClosed: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isClosed: false };
}

export function useRegistrationCountdown(): CountdownState {
  const [state, setState] = useState<CountdownState>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isClosed: false,
    mounted: false,
  });

  useEffect(() => {
    const update = () => {
      setState({ ...computeRemaining(Date.now()), mounted: true });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return state;
}

const COMPACT_UNITS = [
  { key: 'days', suffix: 'd', color: '#4285F4' },
  { key: 'hours', suffix: 'h', color: '#EA4335' },
  { key: 'minutes', suffix: 'm', color: '#FBBC05' },
  { key: 'seconds', suffix: 's', color: '#34A853' },
] as const;

export function RegistrationCountdown({ countdown }: { countdown: CountdownState }) {
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl sm:rounded-full bg-white/95 backdrop-blur-md border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] px-3 sm:px-3.5 py-2 flex flex-wrap items-center justify-between gap-2"
    >
      {/* Subtle Animated Glass Shimmer Sweep */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '-120%' }}
        animate={{ x: '220%' }}
        transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-sky-200/45 to-transparent -skew-x-12"
      />

      {/* Left Compact Label */}
      {countdown.isClosed ? (
        <span className="relative z-10 inline-flex items-center gap-1.5 text-[11px] font-mono-code font-extrabold uppercase tracking-wider text-[#C81E1E]">
          <Lock className="w-3 h-3 shrink-0" />
          <span>QUIZ ENDED</span>
        </span>
      ) : (
        <div className="relative z-10 inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold text-[#1E1E1E]">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EA4335] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#EA4335]" />
          </span>
          <span className="whitespace-nowrap">Quiz ends in</span>
        </div>
      )}

      {/* Right Inline Tabular-Nums Badges */}
      <div className="relative z-10 flex items-center gap-1 ml-auto">
        {COMPACT_UNITS.map((unit, idx) => {
          const val = countdown.mounted ? countdown[unit.key] : 0;
          const formatted = pad(val);
          return (
            <div key={unit.key} className="inline-flex items-center gap-1">
              <div
                className="px-1.5 py-0.5 rounded-md bg-[#F8FAFC] border border-slate-200 font-mono-code text-[10px] sm:text-[11px] font-extrabold text-[#1E1E1E] tabular-nums inline-flex items-center justify-center overflow-hidden min-w-[30px] sm:min-w-[34px]"
                style={{ borderBottomWidth: '2px', borderBottomColor: unit.color }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={formatted}
                    initial={{ y: -8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 8, opacity: 0 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                  >
                    {formatted}
                    <span className="text-[9px] font-bold text-slate-500 ml-[1px]">
                      {unit.suffix}
                    </span>
                  </motion.span>
                </AnimatePresence>
              </div>
              {idx < COMPACT_UNITS.length - 1 && (
                <span className="text-[10px] font-extrabold text-slate-400">:</span>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

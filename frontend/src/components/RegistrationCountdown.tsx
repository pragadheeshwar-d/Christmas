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

const TIMER_UNITS = [
  { key: 'days', label: 'DAYS', color: '#4285F4', labelColor: '#1967D2' },
  { key: 'hours', label: 'HRS', color: '#EA4335', labelColor: '#C5221F' },
  { key: 'minutes', label: 'MIN', color: '#FBBC05', labelColor: '#B06000' },
  { key: 'seconds', label: 'SEC', color: '#34A853', labelColor: '#137333' },
] as const;

export function RegistrationCountdown({ countdown }: { countdown: CountdownState }) {
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl bg-[#F0F0F0]/85 border-[1.5px] border-[#1E1E1E] p-3.5 sm:p-4 space-y-2.5"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {countdown.isClosed ? (
          <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono-code font-extrabold uppercase tracking-wider text-[#C5221F]">
            <Lock className="w-4 h-4 shrink-0" />
            <span>QUIZ ENDED</span>
          </span>
        ) : (
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono-code font-extrabold uppercase tracking-wider text-[#1E1E1E]">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EA4335] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#EA4335]" />
            </span>
            <span>Quiz ends in</span>
          </div>
        )}

        <span className="font-mono-code text-[11px] font-bold text-[#434343]">
          Round 1 &bull; Live
        </span>
      </div>

      {/* Prominent 4-Column Digit Tiles */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {TIMER_UNITS.map((unit) => {
          const val = countdown.mounted ? countdown[unit.key] : 0;
          const formatted = pad(val);
          return (
            <div
              key={unit.key}
              className="rounded-xl bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] py-2 sm:py-2.5 px-1.5 text-center overflow-hidden"
              style={{ borderBottomWidth: '4px', borderBottomColor: unit.color }}
            >
              <div className="h-8 sm:h-9 flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={formatted}
                    initial={{ y: -12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 12, opacity: 0 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="font-mono-code text-2xl sm:text-3xl font-black text-[#1E1E1E] tabular-nums leading-none"
                  >
                    {formatted}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div
                className="mt-1 font-mono-code text-[10px] sm:text-xs font-extrabold tracking-widest"
                style={{ color: unit.labelColor }}
              >
                {unit.label}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

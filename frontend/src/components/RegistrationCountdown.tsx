import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock } from 'lucide-react';

export const REGISTRATION_DEADLINE = new Date('2026-12-19T23:59:59+05:30').getTime();

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isClosed: boolean;
  mounted: boolean;
}

function computeRemaining(now: number): Omit<CountdownState, 'mounted'> {
  const diff = Math.max(0, REGISTRATION_DEADLINE - now);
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

const UNITS = [
  { key: 'days', label: 'DAYS', color: '#4285F4' },
  { key: 'hours', label: 'HRS', color: '#EA4335' },
  { key: 'minutes', label: 'MINS', color: '#FBBC05' },
  { key: 'seconds', label: 'SECS', color: '#34A853' },
] as const;

export function RegistrationCountdown({ countdown }: { countdown: CountdownState }) {
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl bg-white/95 backdrop-blur-md border-[1.5px] border-[#1E1E1E] shadow-[0_3px_0_#1E1E1E] p-3.5 sm:p-4"
    >
      {/* Header Label */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        {countdown.isClosed ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 border border-[#EA4335] text-[#C81E1E] font-mono-code text-[11px] font-extrabold tracking-wider uppercase">
            <Clock className="w-3.5 h-3.5" />
            REGISTRATION CLOSED
          </span>
        ) : (
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono-code font-bold tracking-wider uppercase text-[#1E1E1E]">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EA4335] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#EA4335]" />
            </span>
            <span>REGISTRATION CLOSES IN &bull; SAT, DEC 19 &bull; 11:59 PM</span>
          </div>
        )}
      </div>

      {/* 4 Uniform Google-Accented Digit Boxes */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {UNITS.map((unit) => {
          const rawVal = countdown.mounted ? countdown[unit.key] : 0;
          const formatted = pad(rawVal);

          return (
            <div
              key={unit.key}
              className="rounded-xl bg-[#F0F9FF] border border-sky-200/90 overflow-hidden text-center shadow-xs"
              style={{ borderTopWidth: '3px', borderTopColor: unit.color }}
            >
              <div className="pt-2 pb-1.5 px-1">
                <div className="relative h-7 sm:h-8 flex items-center justify-center overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={formatted}
                      initial={{ y: -10, opacity: 0, scale: 0.92 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      exit={{ y: 10, opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="font-mono-code text-xl sm:text-2xl font-extrabold text-[#1E1E1E] tabular-nums leading-none"
                    >
                      {formatted}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="mt-0.5 text-[10px] font-bold tracking-[0.14em] text-[#434343]">
                  {unit.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

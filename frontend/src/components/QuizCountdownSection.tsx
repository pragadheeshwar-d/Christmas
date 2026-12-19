import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, CheckCircle2, Clock, MapPin, Snowflake } from 'lucide-react';
import { GoogleColorBar } from './FestiveDecorations';
import { DancingSanta } from './DancingSanta';
import { AnimatedChristmasTree } from './AnimatedChristmasTree';

export const QUIZ_START = new Date('2026-12-20T00:00:00+05:30').getTime();
export const QUIZ_END = new Date('2026-12-20T23:59:59+05:30').getTime();

type QuizPhase = 'upcoming' | 'live' | 'completed';

interface QuizTimerState {
  phase: QuizPhase;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  mounted: boolean;
}

function computeQuizState(now: number): Omit<QuizTimerState, 'mounted'> {
  if (now >= QUIZ_END) {
    return { phase: 'completed', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const phase: QuizPhase = now >= QUIZ_START ? 'live' : 'upcoming';
  const target = phase === 'upcoming' ? QUIZ_START : QUIZ_END;
  const diff = Math.max(0, target - now);
  const totalSeconds = Math.floor(diff / 1000);
  return {
    phase,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

const QUIZ_UNITS = [
  {
    key: 'days',
    label: 'DAYS',
    color: '#4285F4',
    tint: 'bg-[#4285F4]/[0.04]',
  },
  {
    key: 'hours',
    label: 'HOURS',
    color: '#EA4335',
    tint: 'bg-[#EA4335]/[0.04]',
  },
  {
    key: 'minutes',
    label: 'MINUTES',
    color: '#FBBC05',
    tint: 'bg-[#FBBC05]/[0.05]',
  },
  {
    key: 'seconds',
    label: 'SECONDS',
    color: '#34A853',
    tint: 'bg-[#34A853]/[0.04]',
  },
] as const;

export function QuizCountdownSection() {
  const [state, setState] = useState<QuizTimerState>({
    phase: 'upcoming',
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    mounted: false,
  });

  useEffect(() => {
    const tick = () => {
      setState({ ...computeQuizState(Date.now()), mounted: true });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      id="quiz"
      className="relative min-h-screen w-full flex flex-col justify-between bg-[#FFFFFF] border-t border-b border-slate-200 overflow-hidden scroll-mt-16"
    >
      {/* Bold Flat Google 4-Color Top Accent Bar */}
      <GoogleColorBar className="h-2 shrink-0" />

      {/* Subtle Flat Google-Colored Geometric Snowflake / Dot Accents in Corners */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="hidden sm:flex items-center gap-2 absolute top-10 left-8 opacity-65">
          <span className="w-3 h-3 rounded-full bg-[#4285F4]" />
          <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
          <Snowflake className="w-5 h-5 text-[#4285F4]" />
        </div>
        <div className="hidden sm:flex items-center gap-2 absolute top-10 right-8 opacity-65">
          <Snowflake className="w-5 h-5 text-[#34A853]" />
          <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
          <span className="w-3 h-3 rounded-full bg-[#34A853]" />
        </div>
        <div className="hidden sm:flex items-center gap-2 absolute bottom-10 left-8 opacity-55">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FBBC05]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#34A853]" />
        </div>
        <div className="hidden sm:flex items-center gap-2 absolute bottom-10 right-8 opacity-55">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EA4335]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#4285F4]" />
        </div>
      </div>

      {/* Main Centered Full-Screen Stage */}
      <div className="relative z-10 flex-1 flex items-center justify-center w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Desktop Flanking Character: Dancing Santa */}
          <div className="hidden lg:flex lg:col-span-2 justify-center">
            <DancingSanta />
          </div>

          {/* Center Quiz Countdown Content */}
          <div className="lg:col-span-8 flex flex-col items-center space-y-6 sm:space-y-8">
        {/* Header Lockup */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.35 }}
          className="text-center space-y-4 w-full"
        >
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#F8F9FA] border border-slate-200 shadow-xs max-w-full">
              <img
                src="/gdg-logo.svg"
                alt="GDGoC KCE Logo"
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-contain shrink-0"
              />
              <span className="font-display font-bold text-xs sm:text-sm text-[#202124] truncate">
                GDGoC × Christmas &bull; TechXmas 2026
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#4285F4] text-white font-mono-code text-[11px] sm:text-xs font-bold tracking-wider uppercase shadow-xs shrink-0">
              ROUND 1 &bull; ONLINE QUIZ
            </span>
          </div>

          {/* Live Phase Heading + Status Pill */}
          {state.phase === 'upcoming' && (
            <div className="space-y-3">
              <h2 className="font-display text-3xl sm:text-6xl font-black tracking-tight text-[#202124]">
                Quiz Starts In
              </h2>
              <div className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#F8F9FA] border border-slate-200 text-xs sm:text-sm font-semibold text-[#5F6368] max-w-full">
                <Clock className="w-4 h-4 text-[#4285F4] shrink-0" />
                <span>Portal unlocks automatically on Dec 20 at 12:00 AM</span>
              </div>
            </div>
          )}

          {state.phase === 'live' && (
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E6F4EA] border border-[#34A853] text-[#137333] font-mono-code text-xs sm:text-sm font-extrabold tracking-wider uppercase">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34A853] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#34A853]" />
                </span>
                <span>QUIZ IS LIVE NOW</span>
              </div>
              <h2 className="font-display text-3xl sm:text-6xl font-black tracking-tight text-[#202124]">
                Round 1 Closes In
              </h2>
            </div>
          )}

          {state.phase === 'completed' && (
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F8F9FA] border border-slate-300 text-[#202124] font-mono-code text-xs sm:text-sm font-extrabold tracking-wider uppercase">
                <CheckCircle2 className="w-4 h-4 text-[#34A853] shrink-0" />
                <span>ROUND 1 COMPLETED</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-[#202124]">
                Thank You for Participating!
              </h2>
              <p className="text-sm sm:text-base text-[#5F6368] max-w-xl mx-auto">
                Shortlisted teams from Round 1 advance to the{' '}
                <strong className="text-[#202124]">Wednesday, Dec 23 On-Campus Finale</strong> at KCE.
              </p>
            </div>
          )}
        </motion.div>

        {/* Giant Centerpiece Timer (Shown for Upcoming & Live) */}
        {state.phase !== 'completed' && (
          <div className="w-full grid grid-cols-4 gap-2 sm:gap-5">
            {QUIZ_UNITS.map((unit) => {
              const rawVal = state.mounted ? state[unit.key] : 0;
              const formatted = pad(rawVal);

              return (
                <div
                  key={unit.key}
                  className={`rounded-2xl sm:rounded-3xl border border-slate-200 shadow-[0_12px_32px_-12px_rgba(32,33,36,0.12)] overflow-hidden text-center ${unit.tint}`}
                  style={{ borderTopWidth: '5px', borderTopColor: unit.color }}
                >
                  <div className="py-4 sm:py-8 px-1.5 sm:px-3">
                    <div className="relative h-9 sm:h-16 lg:h-20 flex items-center justify-center overflow-hidden">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={formatted}
                          initial={{ y: -20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: 20, opacity: 0 }}
                          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                          className="font-mono-code text-2xl sm:text-5xl lg:text-7xl font-black text-[#202124] tabular-nums leading-none"
                        >
                          {formatted}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                    <div
                      className="mt-2 sm:mt-3 text-[10px] sm:text-sm font-extrabold tracking-[0.12em] sm:tracking-[0.2em]"
                      style={{ color: unit.color === '#FBBC05' ? '#B06000' : unit.color }}
                    >
                      {unit.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Prominent "Starts At" Pill + Optional Live CTA */}
        <div className="flex flex-col items-center gap-4 w-full">
          <div className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-[#E8F0FE] border border-[#4285F4]/30 text-[#1967D2] font-mono-code text-[11px] sm:text-sm font-bold text-center max-w-full">
            <Calendar className="w-4 h-4 shrink-0" />
            <span>Starts At: Sunday, Dec 20, 2026 &bull; 12:00 AM IST</span>
          </div>

          {state.phase === 'live' && (
            <Link
              to="/instructions"
              className="inline-flex items-center justify-center gap-2 px-8 min-h-[48px] rounded-full bg-[#34A853] hover:bg-[#1E8E3E] text-white font-display font-extrabold text-sm sm:text-base shadow-lg transition"
            >
              <span>Start Round 1 Quiz</span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </Link>
          )}
        </div>

        {/* Clean 2-Card Horizontal Key Dates Strip */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <div className="rounded-2xl bg-[#F8F9FA] border border-slate-200 p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#E8F0FE] border border-[#4285F4]/30 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-[#4285F4]" />
            </div>
            <div>
              <div className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#1967D2]">
                Round 1 &mdash; Online Quiz
              </div>
              <div className="font-display font-extrabold text-base sm:text-lg text-[#202124] mt-0.5">
                Sunday, Dec 20, 2026
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#5F6368] mt-0.5">
                12:00 AM &ndash; 11:59 PM IST{' '}
                <span className="text-[#137333] font-bold">(Open 24 Hours &mdash; Attend Anytime)</span>
              </div>
            </div>
          </div>

            <div className="rounded-2xl bg-[#F8F9FA] border border-slate-200 p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#FCE8E6] border border-[#EA4335]/30 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-[#EA4335]" />
              </div>
              <div>
                <div className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#C5221F]">
                  Round 2 &mdash; On-Campus Finale
                </div>
                <div className="font-display font-extrabold text-base sm:text-lg text-[#202124] mt-0.5">
                  Wednesday, Dec 23, 2026
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#5F6368] mt-0.5">
                  Shortlisted Teams at KCE
                </div>
              </div>
            </div>
          </div>

          {/* Mobile & Tablet Festive Stage (Dancing Santa + Christmas Tree) */}
          <div className="flex lg:hidden items-end justify-center gap-4 pt-2">
            <DancingSanta />
            <div className="pb-2">
              <AnimatedChristmasTree size="compact" />
            </div>
          </div>
          </div>

          {/* Right Desktop Flanking Character: Animated Christmas Tree */}
          <div className="hidden lg:flex lg:col-span-2 justify-center">
            <AnimatedChristmasTree size="hero" />
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { GoogleColorBar } from './FestiveDecorations';
import { ROUND2_END_MS, ROUND2_START_MS } from '../utils/round2PortalState';

const ODOMETER_EASE = [0.22, 1, 0.36, 1] as const;

function getRound2State() {
  const now = Date.now();
  const isLive = now >= ROUND2_START_MS && now <= ROUND2_END_MS;
  const target = isLive ? ROUND2_END_MS : ROUND2_START_MS;
  const diff = Math.max(0, target - now);
  return {
    isLive,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hrs: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

export function Round1StandingsCard() {
  const navigate = useNavigate();
  const [r2, setR2] = useState(getRound2State);

  useEffect(() => {
    const id = window.setInterval(() => setR2(getRound2State()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {/* Card 1: Compact Live Round 2 Countdown Card */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: ODOMETER_EASE }}
        className="bg-[#FFFFFF] border border-[#DADCE0] rounded-2xl shadow-lg overflow-hidden"
      >
        <GoogleColorBar />
        <div className="p-3 sm:p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5 text-[#EA4335]">
              <span className="w-2 h-2 rounded-full bg-[#EA4335] animate-pulse shrink-0" />
              <span>{r2.isLive ? 'ROUND 2 LIVE NOW • ENDS 11:59 PM IST' : 'ROUND 2 FINALE STARTS IN'}</span>
            </span>
            <span className="text-[#5F6368] font-semibold">FRI, 25 DEC &bull; 12:00 AM IST</span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'DAYS', val: r2.days, accent: 'border-t-[#4285F4]' },
              { label: 'HRS', val: r2.hrs, accent: 'border-t-[#EA4335]' },
              { label: 'MIN', val: r2.mins, accent: 'border-t-[#FBBC05]' },
              { label: 'SEC', val: r2.secs, accent: 'border-t-[#34A853]' },
            ].map((u) => {
              const formatted = String(u.val).padStart(2, '0');
              const isSec = u.label === 'SEC';
              return (
                <div
                  key={u.label}
                  className={`relative py-1.5 px-1 rounded-xl bg-[#F8F9FA] border border-t-3 ${u.accent} transition-colors ${
                    isSec
                      ? 'border-x-[#EA4335]/40 border-b-[#EA4335]/40 shadow-[0_0_0_1px_rgba(234,67,53,0.12)]'
                      : 'border-x-[#DADCE0] border-b-[#DADCE0]'
                  }`}
                >
                  <div className="h-8 sm:h-9 overflow-hidden relative flex items-center justify-center tabular-nums">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={formatted}
                        initial={{ y: 18, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -18, opacity: 0 }}
                        transition={{ duration: 0.3, ease: ODOMETER_EASE }}
                        className="absolute inset-0 flex items-center justify-center text-2xl sm:text-3xl font-black font-mono text-[#202124] tabular-nums leading-none"
                      >
                        {formatted}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <div className="text-[9px] font-extrabold tracking-wider text-[#5F6368] mt-0.5">
                    {u.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Card 2: Round 2 Online Finale Portal & Briefing Card */}
      <div className="bg-[#FFFFFF] border border-[#DADCE0] rounded-2xl shadow-xl overflow-hidden">
        <GoogleColorBar />
        <div className="p-6 sm:p-7 space-y-4">
          {/* Card Header */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-[11px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>SHORTLISTED TOP 20 SQUADS</span>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#E8F0FE] border border-[#4285F4]/25 text-[#1967D2] text-[11px] font-extrabold uppercase tracking-wider">
              ROUND 2 &bull; 100% ONLINE
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#202124] tracking-tight">
              Round 2 Submission Portal
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6368] leading-snug">
              Shortlisted squads for <strong className="text-[#202124]">TechXmas 2026 &middot; by GDGoC KCE</strong> should review the Round 2 rules first before submitting their Gemini Nano Banana image and prompt.
            </p>
          </div>

          {/* 3-Column Metrics Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#4285F4] p-3 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                MODE
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1">
                100% Online
              </div>
            </div>

            <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#EA4335] p-3 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                FINALE DATE
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1">
                Fri, 25 Dec 2026
              </div>
            </div>

            <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#34A853] p-3 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                WINDOW
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1">
                12:00 AM &ndash; 11:59 PM
              </div>
            </div>
          </div>

          {/* Single Primary Flow Button: Read Rules & Instructions First */}
          <button
            type="button"
            onClick={() => {
              navigate('/round2');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full h-11 px-5 rounded-xl bg-[#4285F4] hover:bg-[#1A73E8] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <span>Read Rules &amp; Enter Portal</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}

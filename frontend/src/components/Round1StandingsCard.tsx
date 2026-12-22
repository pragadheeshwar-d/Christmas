import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Info, Sparkles } from 'lucide-react';
import { GoogleColorBar } from './FestiveDecorations';
import { ROUND2_END_MS, ROUND2_START_MS } from '../utils/round2PortalState';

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
    <div className="space-y-4">
      {/* Card 1: Standalone Live Round 2 Countdown Card */}
      <div className="bg-[#FFFFFF] border border-[#DADCE0] rounded-2xl shadow-lg overflow-hidden">
        <GoogleColorBar />
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5 text-[#EA4335]">
              <span className="w-2 h-2 rounded-full bg-[#EA4335] animate-pulse shrink-0" />
              <span>{r2.isLive ? 'ROUND 2 LIVE NOW • ENDS 11:59 PM IST' : 'ROUND 2 FINALE STARTS IN'}</span>
            </span>
            <span className="text-[#5F6368] font-semibold">FRI, 25 DEC &bull; 12:00 AM IST</span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'DAYS', val: r2.days },
              { label: 'HRS', val: r2.hrs },
              { label: 'MIN', val: r2.mins },
              { label: 'SEC', val: r2.secs },
            ].map((u) => (
              <div
                key={u.label}
                className="py-2 px-2 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]"
              >
                <div className="text-lg sm:text-xl font-extrabold font-mono text-[#202124] tabular-nums leading-tight">
                  {String(u.val).padStart(2, '0')}
                </div>
                <div className="text-[10px] font-bold text-[#5F6368] mt-0.5">{u.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Card 2: Round 2 Online Finale Briefing & WhatsApp Card */}
      <div className="bg-[#FFFFFF] border border-[#DADCE0] rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 sm:p-7 space-y-5">
          {/* Card Header */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-[11px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>SHORTLISTED TOP 20 SQUADS</span>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[#5F6368] text-[11px] font-bold uppercase tracking-wider">
              100% ONLINE
            </span>
          </div>

          <h2 className="font-display text-2xl font-bold text-[#202124] tracking-tight">
            Round 2 Online Finale
          </h2>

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

          {/* Info Callout */}
          <div className="rounded-xl bg-[#E8F0FE] border border-[#4285F4]/25 p-3.5 flex items-start gap-2.5 text-xs text-[#1967D2] leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1A73E8]" />
            <span>
              Round 2 winners will be officially published on this TechXmas 2026 portal.
            </span>
          </div>

          {/* Primary Button to Separate Round 2 View */}
          <button
            type="button"
            onClick={() => {
              navigate('/round2');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full h-11 px-5 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Open Round 2 Rules &amp; Details</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}

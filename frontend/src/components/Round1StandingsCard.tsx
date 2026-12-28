import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Trophy } from 'lucide-react';
import { GoogleColorBar } from './FestiveDecorations';

export function Round1StandingsCard() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-4">
      {/* Card: Round 2 Final Results Announcement */}
      <div className="bg-[#FFFFFF] border border-[#DADCE0] rounded-2xl shadow-xl overflow-hidden">
        <GoogleColorBar />
        <div className="p-6 sm:p-7 space-y-4">
          {/* Card Header */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-[11px] font-extrabold uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>ROUND 2 FINALE COMPLETED</span>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#FEF7E0] border border-[#FBBC05]/40 text-[#B06000] text-[11px] font-extrabold uppercase tracking-wider">
              RESULTS PORTAL
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#202124] tracking-tight flex items-center gap-2">
              <Trophy className="w-6 h-6 text-[#FBBC05] shrink-0" />
              <span>TechXmas 2026 Results</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6368] leading-snug">
              Check the official <strong className="text-[#202124]">Round 2 Grand Finale</strong> standings and winners, along with the Round 1 Top 20 qualifying leaderboard.
            </p>
          </div>

          {/* 3-Column Metrics Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#4285F4] p-3 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                FINALISTS
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1">
                Top 20 Squads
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
                FORMAT
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1">
                AI Prompting
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                navigate('/leaderboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full h-11 px-5 rounded-xl bg-[#4285F4] hover:bg-[#1A73E8] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <span>View Round 2 Results &amp; Leaderboard</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('/round2');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full h-10 px-4 rounded-xl bg-[#F8F9FA] hover:bg-[#F1F3F4] border border-[#DADCE0] text-[#202124] font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Review Round 2 Rules</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

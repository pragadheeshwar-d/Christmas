import { ArrowRight, CheckCircle2, Clock, Info, Mail } from 'lucide-react';
import { GoogleColorBar } from './FestiveDecorations';

const LEADERBOARD_URL = 'https://gdg-christmas-quiz-gold.vercel.app/leaderboard';

export function Round1StandingsCard() {
  return (
    <div className="bg-[#FFFFFF] border border-[#DADCE0] rounded-2xl shadow-xl overflow-hidden">
      <GoogleColorBar />

      <div className="p-6 sm:p-7 space-y-5">
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-[11px] font-extrabold uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>ROUND 1 RESULTS PUBLISHED</span>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[#5F6368] text-[11px] font-bold uppercase tracking-wider">
            OFFICIAL
          </span>
        </div>

        {/* Title & Description */}
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-bold text-[#202124] tracking-tight">
            Official Round 1 Standings
          </h2>
          <p className="text-sm text-[#5F6368] leading-relaxed">
            Evaluations are complete. Check your squad&rsquo;s rank and verify Round 2 qualification status.
          </p>
        </div>

        {/* 3-Column Metrics Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#4285F4] p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
              QUALIFIED
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1">
              Top 20 Teams
            </div>
          </div>

          <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#EA4335] p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
              ROUND 2 DATE
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1">
              Wed, 23 Dec
            </div>
          </div>

          <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#34A853] p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
              TIME WINDOW
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1">
              4:30 &ndash; 6:30 PM
            </div>
          </div>
        </div>

        {/* Info Callout */}
        <div className="rounded-xl bg-[#E8F0FE] border border-[#4285F4]/25 p-3.5 flex items-start gap-2.5 text-xs text-[#1967D2] leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1A73E8]" />
          <span>
            Shortlisted teams advance to the on-campus Round 2 finale. Check your registered email inbox for reporting instructions.
          </span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <a
            href={LEADERBOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 px-5 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
          >
            <span>View Official Leaderboard</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </a>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-round2-countdown'))}
            className="w-full h-11 px-4 rounded-xl bg-white hover:bg-[#F8F9FA] border border-[#DADCE0] text-[#202124] font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Clock className="w-4 h-4 text-[#EA4335] shrink-0" />
            <span>Track Round 2 Countdown (23 Dec, 4:30 PM)</span>
          </button>
        </div>

        {/* Card Footer */}
        <div className="pt-2 border-t border-[#E8EAED] flex items-center justify-center gap-1.5 text-xs text-[#5F6368]">
          <Mail className="w-3.5 h-3.5 shrink-0" />
          <span>
            Support:{' '}
            <a href="mailto:gdgoc@kce.ac.in" className="font-semibold text-[#1A73E8] hover:underline">
              gdgoc@kce.ac.in
            </a>
          </span>
        </div>
      </div>
    </div>
  );
}

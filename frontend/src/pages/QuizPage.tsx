import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { GdgBracketMark, GoogleColorBar } from '../components/FestiveDecorations';
import { QuizCountdownSection } from '../components/QuizCountdownSection';

export function QuizPage() {
  return (
    <div className="relative bg-[radial-gradient(ellipse_at_top,_#EA4335_0%,_#D93025_55%,_#B31412_100%)]">
      <GoogleColorBar />
      <div className="px-4 sm:px-6 lg:px-8 pt-4 pb-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#202124] border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_rgba(30,30,30,0.2)] text-xs sm:text-sm font-semibold hover:bg-[#F8F9FA] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to Home</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_rgba(30,30,30,0.2)] text-xs font-semibold">
            <GdgBracketMark className="w-6 h-3" outlined />
            <span className="text-[#202124]">
              TechXmas 2026 <span className="text-[#1A73E8]">&middot; by GDGoC KCE</span>
            </span>
          </div>
        </div>
      </div>

      <QuizCountdownSection />
    </div>
  );
}

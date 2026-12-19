import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { QuizCountdownSection } from '../components/QuizCountdownSection';

export function QuizPage() {
  return (
    <div className="relative">
      <div className="bg-white border-b border-slate-100 px-3 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-xs sm:text-sm font-bold text-[#1967D2] hover:underline"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to Registration</span>
          </Link>
          <span className="font-mono-code text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500">
            TechXmas 2026 &bull; Round 1 Portal
          </span>
        </div>
      </div>

      <QuizCountdownSection />
    </div>
  );
}

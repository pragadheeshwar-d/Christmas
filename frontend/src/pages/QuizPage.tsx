import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { QuizCountdownSection } from '../components/QuizCountdownSection';

export function QuizPage() {
  return (
    <div className="relative">
      <div className="bg-white border-b border-slate-100 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1967D2] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Registration</span>
          </Link>
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-slate-500">
            TechXmas 2026 &bull; Round 1 Portal
          </span>
        </div>
      </div>

      <QuizCountdownSection />
    </div>
  );
}

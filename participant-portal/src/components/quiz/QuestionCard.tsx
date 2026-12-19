import { Lock } from 'lucide-react';
import { DemoQuestion } from '../../types/portal';
import { ProtectedQuestionCanvas } from './ProtectedQuestionCanvas';

interface QuestionCardProps {
  question: DemoQuestion;
  totalQuestions: number;
  selectedOptionId: string | null;
  isMarkedForReview: boolean;
  onSelectOption: (optionId: string) => void;
}

export function QuestionCard({
  question,
  totalQuestions,
  selectedOptionId,
  isMarkedForReview,
  onSelectOption,
}: QuestionCardProps) {
  return (
    <div className="frost-card border border-sky-100 rounded-3xl p-5 sm:p-7 shadow-md space-y-5 animate-slide-x">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#4285F4] text-white text-xs font-extrabold">
            Question {question.number} of {totalQuestions}
          </span>
          <span className="text-xs font-semibold text-slate-500">{question.section}</span>
        </div>
        <div className="flex items-center gap-2">
          {isMarkedForReview && (
            <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800">
              Marked for Review
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-sky-900 text-xs font-bold">
            {question.marks} pts
          </span>
        </div>
      </div>

      {/* Protected Canvas Question Box */}
      <div className="rounded-2xl bg-[#E0F2FE]/60 border border-sky-200 p-3 sm:p-4 space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-800 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Protected Question Canvas
          </span>
          <span className="text-[11px] font-medium text-slate-500">{question.marks} pts</span>
        </div>
        <ProtectedQuestionCanvas text={question.prompt} />
      </div>

      {question.codeSnippet && (
        <pre className="p-4 rounded-2xl bg-[#202124] text-slate-100 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
          <code>{question.codeSnippet}</code>
        </pre>
      )}

      {question.imageUrl && (
        <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 p-2">
          <img
            src={question.imageUrl}
            alt={`Illustration for question ${question.number}`}
            className="max-h-64 w-auto mx-auto rounded-xl"
          />
        </div>
      )}

      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        role="radiogroup"
        aria-label={`Options for question ${question.number}`}
      >
        {question.options.map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectOption(opt.id)}
              className={`btn-spring flex items-center gap-3 p-4 rounded-2xl border-2 text-left cursor-pointer ${
                isSelected
                  ? 'border-[#4285F4] bg-[#E0F2FE]/60 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-[#4285F4] hover:bg-[#E0F2FE]/35'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-xl font-mono text-sm font-bold flex items-center justify-center shrink-0 transition ${
                  isSelected ? 'bg-[#4285F4] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {opt.label}
              </span>
              <span className="text-sm font-semibold text-[#202124]">{opt.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

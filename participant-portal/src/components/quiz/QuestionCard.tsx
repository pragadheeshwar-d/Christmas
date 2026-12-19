import { DemoQuestion } from '../../types/portal';
import { ProtectedQuestionCanvas } from './ProtectedQuestionCanvas';

interface QuestionCardProps {
  question: DemoQuestion;
  totalQuestions: number;
  selectedOptionId: string | null;
  onSelectOption: (optionId: string) => void;
  onUntrustedAction?: (action: string) => void;
}

export function QuestionCard({
  question,
  totalQuestions,
  selectedOptionId,
  onSelectOption,
  onUntrustedAction,
}: QuestionCardProps) {
  return (
    <div className="bg-white/95 backdrop-blur-[1px] border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] rounded-2xl p-5 sm:p-6 space-y-4 animate-slide-x">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DADCE0]/70">
        <div className="flex items-center gap-2.5">
          <span className="px-3 py-1 rounded-full bg-[#4285F4] border-[1.5px] border-[#202124] shadow-[0_2px_0_#202124] text-white text-xs md:text-sm font-bold">
            Question {question.number} of {totalQuestions}
          </span>
          <span className="text-xs md:text-sm font-semibold text-[#5F6368]">{question.section}</span>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#F8F9FA] border-[1.5px] border-[#202124] shadow-[0_2px_0_#202124] text-[#202124] text-xs md:text-sm font-semibold">
          {question.marks} pt{question.marks === 1 ? '' : 's'}
        </span>
      </div>

      {/* Crisp Question Prompt */}
      <div className="py-1">
        <ProtectedQuestionCanvas text={question.prompt} />
      </div>

      {question.codeSnippet && (
        <pre className="p-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] text-[#202124] font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
          <code>{question.codeSnippet}</code>
        </pre>
      )}

      {question.imageUrl && (
        <div className="rounded-xl border border-[#DADCE0] overflow-hidden bg-[#F8F9FA] p-2">
          <img
            src={question.imageUrl}
            alt={`Illustration for question ${question.number}`}
            className="max-h-64 w-auto mx-auto rounded-lg"
          />
        </div>
      )}

      <div
        className="grid grid-cols-1 gap-3"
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
              onClick={(e) => {
                if (!e.isTrusted) {
                  onUntrustedAction?.('UNTRUSTED_OPTION_CLICK');
                  return;
                }
                onSelectOption(opt.id);
              }}
              className={`btn-spring min-h-[52px] flex items-center gap-3.5 px-4 py-3.5 rounded-xl border-[1.5px] text-left cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 ${
                isSelected
                  ? 'border-[#1A73E8] bg-blue-50/80 shadow-[0_3px_0_#1A73E8]'
                  : 'border-[#202124]/30 bg-white hover:border-[#202124] hover:shadow-[0_2px_0_#202124]'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg font-mono text-xs md:text-sm font-bold flex items-center justify-center shrink-0 transition ${
                  isSelected
                    ? 'bg-[#1A73E8] text-white'
                    : 'bg-[#F8F9FA] border border-[#202124]/25 text-[#202124]'
                }`}
              >
                {opt.label}
              </span>
              <span className="text-sm md:text-base font-medium text-[#202124] leading-snug">
                {opt.text}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

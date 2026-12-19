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
    <div className="bg-white/95 backdrop-blur-[1px] border border-[#DADCE0] rounded-2xl p-5 sm:p-7 shadow-xs space-y-5 animate-slide-x">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DADCE0]/70">
        <div className="flex items-center gap-2.5">
          <span className="px-3.5 py-1 rounded-full bg-[#4285F4] text-white text-sm font-bold">
            Question {question.number} of {totalQuestions}
          </span>
          <span className="text-sm font-medium text-[#5F6368]">{question.section}</span>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[#5F6368] text-sm font-semibold">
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
              className={`btn-spring min-h-[56px] flex items-center gap-4 px-5 py-4 rounded-xl border-2 text-left cursor-pointer ${
                isSelected
                  ? 'border-[#1A73E8] bg-blue-50/75 shadow-xs'
                  : 'border-[#DADCE0] bg-white hover:border-[#4285F4] hover:bg-[#F8F9FA]'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-lg font-mono text-sm font-bold flex items-center justify-center shrink-0 transition ${
                  isSelected
                    ? 'bg-[#1A73E8] text-white'
                    : 'bg-[#F8F9FA] border border-[#DADCE0] text-[#5F6368]'
                }`}
              >
                {opt.label}
              </span>
              <span className="text-base md:text-[17px] font-medium text-[#202124] leading-snug">
                {opt.text}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { DemoQuestion, QuestionPaletteState } from '../../types/portal';

interface QuestionPaletteProps {
  questions: DemoQuestion[];
  currentIndex: number;
  getState: (questionId: string) => QuestionPaletteState;
  onSelect: (index: number) => void;
}

const STATE_BTN_STYLE: Record<QuestionPaletteState, string> = {
  NOT_VISITED: 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100',
  NOT_ANSWERED: 'bg-red-50 text-red-700 border-red-300 hover:bg-red-100',
  ANSWERED: 'bg-[#166534] text-white border-[#166534] hover:bg-[#14532d]',
  MARKED_FOR_REVIEW: 'bg-amber-500 text-white border-amber-500 hover:bg-amber-600',
  ANSWERED_AND_MARKED:
    'bg-[#166534] text-white border-amber-400 ring-2 ring-amber-400 hover:bg-[#14532d]',
};

export function QuestionPalette({
  questions,
  currentIndex,
  getState,
  onSelect,
}: QuestionPaletteProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">Question Palette</h2>
        <span className="text-xs text-slate-500">{questions.length} Questions</span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, idx) => {
          const st = getState(q.id);
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelect(idx)}
              aria-label={`Go to question ${q.number} (${st.replace(/_/g, ' ').toLowerCase()})`}
              aria-current={isCurrent ? 'step' : undefined}
              className={`h-10 rounded-lg border text-xs font-bold transition cursor-pointer relative ${
                STATE_BTN_STYLE[st]
              } ${isCurrent ? 'outline-2 outline-offset-2 outline-slate-900' : ''}`}
            >
              {q.number}
            </button>
          );
        })}
      </div>

      <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-slate-100 border border-slate-300 shrink-0" />
          Not visited
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-50 border border-red-300 shrink-0" />
          Not answered
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[#166534] shrink-0" />
          Answered
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-amber-500 shrink-0" />
          Marked for review
        </div>
        <div className="flex items-center gap-1.5 col-span-2">
          <span className="w-3 h-3 rounded bg-[#166534] ring-2 ring-amber-400 shrink-0" />
          Answered &amp; marked for review
        </div>
      </div>
    </div>
  );
}

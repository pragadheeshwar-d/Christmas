import { MemberQuizStatus, QuizLifecycleState } from '../../types/portal';

const MEMBER_STYLE: Record<MemberQuizStatus, { label: string; cls: string }> = {
  NOT_STARTED: { label: 'NOT STARTED', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  IN_PROGRESS: { label: 'IN PROGRESS', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  SUBMITTED: { label: 'SUBMITTED', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
};

const QUIZ_STYLE: Record<QuizLifecycleState, { label: string; cls: string }> = {
  NOT_STARTED: { label: 'Not Started', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  WAITING: { label: 'Waiting Room', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  STARTING_SOON: { label: 'Starting Soon', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  ACTIVE: { label: 'Active', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  ENDED: { label: 'Ended', cls: 'bg-red-50 text-red-700 border-red-200' },
  COMPLETED: { label: 'Completed', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
};

export function MemberStatusBadge({ status }: { status: MemberQuizStatus }) {
  const { label, cls } = MEMBER_STYLE[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {label}
    </span>
  );
}

export function QuizStatusBadge({ status }: { status: QuizLifecycleState }) {
  const { label, cls } = QUIZ_STYLE[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {label}
    </span>
  );
}

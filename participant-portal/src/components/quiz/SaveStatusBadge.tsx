import { AlertCircle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { AnswerSaveState } from '../../types/portal';

export function SaveStatusBadge({
  state,
  onRetry,
}: {
  state: AnswerSaveState;
  onRetry?: () => void;
}) {
  if (state === 'SAVING') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5F6368]">
        <Loader2 className="w-4 h-4 animate-spin text-[#5F6368]" />
        Saving...
      </span>
    );
  }
  if (state === 'PENDING') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
        <Clock className="w-4 h-4" />
        Pending sync
      </span>
    );
  }
  if (state === 'FAILED') {
    return (
      <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#EA4335]">
        <AlertCircle className="w-4 h-4" />
        Save failed
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="underline hover:text-red-900 cursor-pointer"
          >
            Retry
          </button>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
      <CheckCircle2 className="w-4 h-4" />
      Saved
    </span>
  );
}

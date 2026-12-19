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
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" />
        Saving locally (Demo)...
      </span>
    );
  }
  if (state === 'PENDING') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
        <Clock className="w-3.5 h-3.5" />
        Pending sync (Demo)
      </span>
    );
  }
  if (state === 'FAILED') {
    return (
      <span className="inline-flex items-center gap-2 text-xs font-semibold text-red-700">
        <AlertCircle className="w-3.5 h-3.5" />
        Save failed (Demo)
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
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
      <CheckCircle2 className="w-3.5 h-3.5" />
      Saved locally (Demo)
    </span>
  );
}

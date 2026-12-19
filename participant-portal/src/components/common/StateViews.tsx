import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileQuestion,
  Loader2,
  Lock,
  RefreshCw,
  WifiOff,
} from 'lucide-react';

export function LoadingState({ message = 'Loading portal view...' }: { message?: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
      <Loader2 className="w-8 h-8 text-[#c81e1e] animate-spin mx-auto mb-3" />
      <p className="text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
        <FileQuestion className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-bold text-slate-900 mb-1">{title}</h2>
      <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div className="bg-white border border-red-200 rounded-2xl p-8 text-center shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-bold text-slate-900 mb-1">{title}</h2>
      <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#c81e1e] hover:bg-[#991b1b] text-white text-sm font-semibold transition cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      )}
    </div>
  );
}

export function NetworkDisconnectedBanner({ onRetry }: { onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 text-sm text-red-800">
        <WifiOff className="w-4 h-4 shrink-0 text-red-600" />
        <span>
          <strong>Network disconnected (Demo):</strong> Local answers are preserved in memory. Reconnect to sync.
        </span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-100 transition cursor-pointer"
        >
          Reconnect
        </button>
      )}
    </div>
  );
}

export function SessionExpiredState({ onRelogin }: { onRelogin: () => void }) {
  return (
    <div className="bg-white border border-amber-200 rounded-2xl p-8 text-center shadow-sm max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-4">
        <Clock className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-bold text-slate-900 mb-1">Session Expired</h2>
      <p className="text-sm text-slate-600 mb-5">
        Your participant session has expired for security. Please sign in again to continue.
      </p>
      <button
        type="button"
        onClick={onRelogin}
        className="px-5 py-2.5 rounded-xl bg-[#c81e1e] hover:bg-[#991b1b] text-white text-sm font-semibold transition cursor-pointer"
      >
        Return to Login
      </button>
    </div>
  );
}

export function QuizUnavailableState({
  title = 'Quiz Currently Unavailable',
  description = 'The quiz window is not open yet or has already closed. Check your schedule or return to the dashboard.',
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-4">
        <Lock className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-bold text-slate-900 mb-1">{title}</h2>
      <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">{description}</p>
      {action}
    </div>
  );
}

export function QuizCompletedState({ action }: { action?: React.ReactNode }) {
  return (
    <div className="bg-white border border-emerald-200 rounded-2xl p-8 text-center shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#166534] flex items-center justify-center mx-auto mb-4">
        <CheckCircle2 className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-bold text-slate-900 mb-1">Quiz Already Completed</h2>
      <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">
        Your individual attempt has been submitted and locked. You may review your submission status or wait for published results.
      </p>
      {action}
    </div>
  );
}

export function ResultsUnpublishedState({
  title = 'Results Not Yet Published',
  description = 'The organizers (GDG On Campus KCE) have not published official results yet. Please check back after evaluation is finalized.',
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto mb-4">
        <Lock className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-bold text-slate-900 mb-1">{title}</h2>
      <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">{description}</p>
      {action}
    </div>
  );
}

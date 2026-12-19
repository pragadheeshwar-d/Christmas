import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useDemoSession } from '../../services/demoSession';

export function ToastContainer() {
  const { toasts, dismissToast } = useDemoSession();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm"
    >
      {toasts.map((t) => {
        const toneCls =
          t.tone === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
            : t.tone === 'warning'
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : t.tone === 'error'
                ? 'border-red-200 bg-red-50 text-red-900'
                : 'border-slate-200 bg-white text-slate-900';

        const Icon =
          t.tone === 'success' ? CheckCircle2 : t.tone === 'error' || t.tone === 'warning' ? AlertCircle : Info;

        return (
          <div
            key={t.id}
            className={`rounded-xl border p-3.5 shadow-lg flex items-start gap-2.5 ${toneCls}`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold">{t.title}</p>
              {t.description && <p className="text-xs opacity-90 mt-0.5">{t.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="p-0.5 rounded hover:bg-black/5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

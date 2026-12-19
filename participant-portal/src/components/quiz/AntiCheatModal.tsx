import { AlertTriangle, Maximize2, ShieldAlert } from 'lucide-react';
import { AntiCheatLogEntry } from '../../types/portal';

interface AntiCheatModalProps {
  open: boolean;
  latestEvent: AntiCheatLogEntry | null;
  fullscreenExits: number;
  otherViolations: number;
  isFullscreen: boolean;
  onReturnFullscreen: () => void;
  onContinueExam: () => void;
}

export function AntiCheatModal({
  open,
  latestEvent,
  fullscreenExits,
  otherViolations,
  isFullscreen,
  onReturnFullscreen,
  onContinueExam,
}: AntiCheatModalProps) {
  if (!open || !latestEvent) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="anticheat-modal-title"
    >
      <div className="bg-white border border-red-200 rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 bg-red-50 border-b border-red-100 flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-[#EA4335]" />
          <h2 id="anticheat-modal-title" className="text-base font-bold text-red-950">
            Examination Policy Warning
          </h2>
        </div>

        <div className="p-5 space-y-3 text-sm text-slate-700">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
            <p className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              Event Recorded: <span className="font-mono">{latestEvent.eventType}</span>
            </p>
            <p>{latestEvent.detail}</p>
            <div className="pt-1 flex flex-wrap gap-3 text-[11px] font-semibold text-amber-900">
              <span>Fullscreen Exits: {fullscreenExits} / 3</span>
              <span>&bull;</span>
              <span>Other Violations: {otherViolations} / 2</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Your answers and timer remain intact. Reaching <strong>3 fullscreen exits</strong> or{' '}
            <strong>2 other policy violations</strong> will automatically submit your quiz.
          </p>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
          {!isFullscreen && (
            <button
              type="button"
              onClick={onReturnFullscreen}
              className="px-4 py-2 rounded-xl bg-[#EA4335] hover:bg-[#D92626] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Return to Fullscreen
            </button>
          )}
          <button
            type="button"
            onClick={onContinueExam}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Continue Examination
          </button>
        </div>
      </div>
    </div>
  );
}

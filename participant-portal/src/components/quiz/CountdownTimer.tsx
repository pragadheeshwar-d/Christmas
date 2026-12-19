import { Clock } from 'lucide-react';
import { formatCountdown } from '../../utils/ranking';

interface CountdownTimerProps {
  remainingSeconds: number;
  totalSeconds: number;
}

export function CountdownTimer({ remainingSeconds, totalSeconds }: CountdownTimerProps) {
  const safeTotal = Math.max(1, totalSeconds);
  const isPerQuestion = safeTotal <= 60;
  const isCritical = isPerQuestion ? remainingSeconds <= 5 : remainingSeconds <= 60;
  const isWarning = isPerQuestion
    ? remainingSeconds > 5 && remainingSeconds <= 10
    : remainingSeconds > 60 && remainingSeconds <= 300;

  const containerCls = isCritical
    ? 'bg-red-50 border-[#EA4335] text-[#EA4335] pulse-urgent'
    : isWarning
      ? 'bg-amber-50 border-[#FBBC05] text-amber-800'
      : 'bg-[#F8F9FA] border-[#DADCE0] text-[#202124]';

  return (
    <div
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono text-sm sm:text-base font-extrabold tabular-nums transition-colors ${containerCls}`}
      aria-live="off"
    >
      <Clock className="w-4 h-4 shrink-0" />
      <span>{formatCountdown(remainingSeconds)}</span>
    </div>
  );
}

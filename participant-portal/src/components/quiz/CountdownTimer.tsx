import { formatCountdown } from '../../utils/ranking';

interface CountdownTimerProps {
  remainingSeconds: number;
  totalSeconds: number;
}

export function CountdownTimer({ remainingSeconds, totalSeconds }: CountdownTimerProps) {
  const safeTotal = Math.max(1, totalSeconds);
  const ratio = Math.max(0, Math.min(1, remainingSeconds / safeTotal));
  const circumference = 113.1;
  const offset = circumference * (1 - ratio);

  const isPerQuestion = safeTotal <= 60;
  const isCritical = isPerQuestion ? remainingSeconds <= 5 : remainingSeconds <= 60;
  const isWarning = isPerQuestion
    ? remainingSeconds > 5 && remainingSeconds <= 10
    : remainingSeconds > 60 && remainingSeconds <= 300;

  const strokeColor = isCritical ? '#EA4335' : isWarning ? '#FBBC05' : '#4285F4';
  const textColor = isCritical ? 'text-[#EA4335]' : isWarning ? 'text-amber-600' : 'text-[#202124]';

  return (
    <div className="flex items-center gap-2.5" aria-live="off">
      <div
        className={`relative w-11 h-11 flex items-center justify-center rounded-full bg-white border ${
          isCritical ? 'pulse-urgent border-[#EA4335]' : 'border-[#DADCE0]'
        }`}
      >
        <svg className="w-11 h-11 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
          <circle cx="22" cy="22" r="18" fill="none" stroke="#E8EAED" strokeWidth="4" />
          <circle
            cx="22"
            cy="22"
            r="18"
            fill="none"
            stroke={strokeColor}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.8s linear, stroke 0.25s ease' }}
          />
        </svg>
        <span className={`font-mono text-[11px] font-extrabold tabular-nums ${textColor} absolute`}>
          {isPerQuestion ? `${remainingSeconds}s` : `${Math.ceil(remainingSeconds / 60)}m`}
        </span>
      </div>

      <div className="px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] font-mono text-sm font-extrabold tabular-nums">
        <span className={textColor}>{formatCountdown(remainingSeconds)}</span>
      </div>
    </div>
  );
}

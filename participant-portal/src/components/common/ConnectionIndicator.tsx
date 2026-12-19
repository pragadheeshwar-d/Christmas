import { Wifi, WifiOff } from 'lucide-react';

export function ConnectionIndicator({ isOffline }: { isOffline: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
        isOffline
          ? 'bg-red-50 text-red-700 border-red-200'
          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
      }`}
    >
      {isOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
      <span>{isOffline ? 'Disconnected' : 'Connected'}</span>
    </div>
  );
}

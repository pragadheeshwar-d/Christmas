import { Info } from 'lucide-react';

export function DemoModeNotice({ message }: { message: string }) {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-900">
      <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
      <span>
        <strong>Frontend Demonstration Mode:</strong> {message}
      </span>
    </div>
  );
}

import { useMemo } from 'react';

export function ForensicWatermark({
  email,
  teamId,
}: {
  email: string;
  teamId: string;
}) {
  const stamp = useMemo(() => {
    const d = new Date();
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }, []);

  const label = `${email} • ${teamId} • ${stamp}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 z-10 overflow-hidden opacity-[0.055]"
    >
      <div className="w-[160%] h-[160%] -translate-x-[20%] -translate-y-[20%] -rotate-24 grid grid-cols-3 gap-12 content-around justify-items-center">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="font-mono text-xs sm:text-sm font-bold tracking-widest text-[#202124] whitespace-nowrap"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ForensicWatermark({
  userName,
  teamName,
}: {
  userName: string;
  teamName: string;
}) {
  const label = `${userName}  •  ${teamName}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden opacity-[0.045]"
    >
      <div className="w-[160%] h-[160%] -translate-x-[20%] -translate-y-[20%] -rotate-24 grid grid-cols-3 gap-14 content-around justify-items-center">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="font-sans text-xs sm:text-sm font-semibold tracking-wider text-[#202124] whitespace-nowrap"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

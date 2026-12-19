export function ForensicWatermark({
  userName,
  teamName,
  email,
}: {
  userName: string;
  teamName: string;
  email: string;
}) {
  const label = `${userName}  •  ${teamName}  •  ${email}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden opacity-[0.045]"
    >
      <div className="w-[170%] h-[170%] -translate-x-[25%] -translate-y-[25%] -rotate-24 grid grid-cols-2 sm:grid-cols-3 gap-12 content-around justify-items-center">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="font-sans text-xs sm:text-sm font-semibold tracking-wide text-[#202124] whitespace-nowrap"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

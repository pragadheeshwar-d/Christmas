import { useId } from 'react';

export function ForensicWatermark({
  userName,
  teamName,
  email,
}: {
  userName: string;
  teamName: string;
  email: string;
}) {
  const patternId = useId().replace(/:/g, '');
  const label = `${userName}  •  ${teamName}  •  ${email}`;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden opacity-[0.11]"
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={patternId}
            width="420"
            height="170"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-26)"
          >
            <text
              x="20"
              y="75"
              fill="#3C4043"
              fontFamily="Inter, system-ui, -apple-system, sans-serif"
              fontSize="14"
              fontWeight="600"
              letterSpacing="0.4"
            >
              {label}
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

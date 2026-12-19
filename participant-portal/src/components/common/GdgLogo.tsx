export function GdgLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="GDG On Campus KCE"
    >
      <defs>
        <clipPath id="gdgCircleClip">
          <circle cx="64" cy="64" r="60" />
        </clipPath>
      </defs>
      <g clipPath="url(#gdgCircleClip)">
        <circle cx="64" cy="64" r="59" stroke="#E2E8F0" strokeWidth="2" fill="none" />
        <path
          d="M53.5 41.5L27.5 56.5C23.5 58.8 23.5 64.5 27.5 66.8L53.5 81.8"
          stroke="#EA4335"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M27.5 64L53.5 81.8" stroke="#4285F4" strokeWidth="11" strokeLinecap="round" />
        <path
          d="M74.5 41.5L100.5 56.5C104.5 58.8 104.5 64.5 100.5 66.8L74.5 81.8"
          stroke="#34A853"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M100.5 64L74.5 81.8" stroke="#FBBC05" strokeWidth="11" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function GoogleColorBar({ fixed = true, className = '' }: { fixed?: boolean; className?: string }) {
  return (
    <div
      className={`${fixed ? 'fixed top-0 left-0 right-0 z-50' : ''} h-1 flex w-full shrink-0 ${className}`}
      aria-hidden="true"
    >
      <div className="flex-1 bg-[#4285F4]" />
      <div className="flex-1 bg-[#EA4335]" />
      <div className="flex-1 bg-[#FBBC05]" />
      <div className="flex-1 bg-[#34A853]" />
    </div>
  );
}

export function FairyLightGarland({ className = '' }: { className?: string }) {
  const bulbs = [
    { x: 60, y: 18, color: '#4285F4' },
    { x: 160, y: 24, color: '#EA4335' },
    { x: 260, y: 18, color: '#FBBC05' },
    { x: 360, y: 24, color: '#34A853' },
    { x: 460, y: 18, color: '#4285F4' },
    { x: 560, y: 24, color: '#EA4335' },
    { x: 660, y: 18, color: '#FBBC05' },
    { x: 760, y: 24, color: '#34A853' },
    { x: 860, y: 18, color: '#4285F4' },
    { x: 960, y: 24, color: '#EA4335' },
    { x: 1060, y: 18, color: '#FBBC05' },
    { x: 1140, y: 22, color: '#34A853' },
  ];

  return (
    <div aria-hidden="true" className={`w-full overflow-hidden pointer-events-none select-none ${className}`}>
      <svg viewBox="0 0 1200 34" preserveAspectRatio="none" className="w-full h-7 block">
        <path
          d="M0,6 Q150,30 300,12 Q450,30 600,12 Q750,30 900,12 Q1050,30 1200,8"
          fill="none"
          stroke="#15803D"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {bulbs.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r="7" fill={b.color} opacity="0.24" />
            <circle cx={b.x} cy={b.y} r="4" fill={b.color} stroke="#202124" strokeWidth="1" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function GoogleChristmasTreeSvg({ className = 'w-28 h-32' }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 180" className={className} aria-hidden="true">
      {/* Trunk */}
      <rect x="70" y="138" width="20" height="26" rx="3" fill="#78350F" stroke="#202124" strokeWidth="2" />
      {/* Tree Tiers */}
      <path d="M80 86 L24 142 L136 142 Z" fill="#15803D" stroke="#202124" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M80 56 L36 106 L124 106 Z" fill="#16A34A" stroke="#202124" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M80 28 L50 72 L110 72 Z" fill="#22C55E" stroke="#202124" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Google-colored ornaments */}
      <circle cx="80" cy="56" r="4.5" fill="#4285F4" stroke="#202124" strokeWidth="1.2" />
      <circle cx="64" cy="88" r="4.5" fill="#EA4335" stroke="#202124" strokeWidth="1.2" />
      <circle cx="96" cy="92" r="4.5" fill="#FBBC05" stroke="#202124" strokeWidth="1.2" />
      <circle cx="54" cy="124" r="5" fill="#FBBC05" stroke="#202124" strokeWidth="1.2" />
      <circle cx="82" cy="120" r="5" fill="#4285F4" stroke="#202124" strokeWidth="1.2" />
      <circle cx="108" cy="126" r="5" fill="#EA4335" stroke="#202124" strokeWidth="1.2" />
      {/* Yellow Star Topper */}
      <polygon
        points="80,8 84,18 95,19 87,26 89,36 80,31 71,36 73,26 65,19 76,18"
        fill="#FBBC05"
        stroke="#202124"
        strokeWidth="1.5"
      />
      {/* Gifts */}
      <rect x="34" y="146" width="22" height="18" rx="3" fill="#4285F4" stroke="#202124" strokeWidth="1.8" />
      <rect x="43" y="146" width="4" height="18" fill="#FBBC05" />
      <rect x="104" y="144" width="24" height="20" rx="3" fill="#EA4335" stroke="#202124" strokeWidth="1.8" />
      <rect x="114" y="144" width="4" height="20" fill="#FFFFFF" />
    </svg>
  );
}

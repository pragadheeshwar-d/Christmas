export function GoogleColorBar() {
  return (
    <div className="fixed top-0 left-0 right-0 h-1.5 z-50 flex" aria-hidden="true">
      <div className="flex-1 bg-[#4285F4]" />
      <div className="flex-1 bg-[#EA4335]" />
      <div className="flex-1 bg-[#FBBC05]" />
      <div className="flex-1 bg-[#34A853]" />
    </div>
  );
}

export function GdgLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 128 128"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="GDG Logo"
    >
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
    </svg>
  );
}

import { FairyLightGarland, GoogleColorBar } from '../components/common/GdgLogo';
import { FireworksCanvas } from '../components/common/FireworksCanvas';
import { SnowfallCanvas } from '../components/common/SnowfallCanvas';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-x-hidden bg-[#D93829]">
      <FireworksCanvas />
      <SnowfallCanvas />

      <header className="sticky top-0 z-30 bg-white border-b-[1.5px] border-[#202124]">
        <GoogleColorBar fixed={false} />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 40"
              className="w-10 h-6 shrink-0"
              aria-hidden="true"
            >
              <path
                d="M25 8L9 17.5C7 18.7 7 21.3 9 22.5L25 32"
                fill="none"
                stroke="#202124"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M25 8L9 17.5"
                fill="none"
                stroke="#EA4335"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M9 22.5L25 32"
                fill="none"
                stroke="#4285F4"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M39 8L55 17.5C57 18.7 57 21.3 55 22.5L39 32"
                fill="none"
                stroke="#202124"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M39 8L55 17.5"
                fill="none"
                stroke="#34A853"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M55 22.5L39 32"
                fill="none"
                stroke="#FBBC05"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
            <div className="min-w-0 flex flex-col text-left">
              <span className="text-[#202124] font-medium text-base md:text-[18px] leading-tight tracking-tight truncate">
                Google Developer Group
              </span>
              <span className="text-[#4285F4] font-medium text-xs md:text-sm leading-tight truncate">
                on Campus &bull; KCE
              </span>
            </div>
          </div>
          <span className="px-5 py-2.5 text-sm md:text-base font-bold bg-[#E6F4EA] text-[#137333] border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] rounded-full shrink-0">
            Round 1 Portal
          </span>
        </div>
      </header>

      <FairyLightGarland className="relative z-10" />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 pt-3 sm:pt-5 pb-6 sm:pb-8">
        <div className="w-full max-w-6xl animate-slide-x">{children}</div>
      </main>

      <footer className="relative z-10 py-3 px-4 text-center text-xs font-medium text-[#5F6368] border-t-[1.5px] border-[#202124] bg-white">
        GDGoC KCE &times; Christmas &bull; TechXmas 2026 &nbsp;|&nbsp; Support:{' '}
        <a href="mailto:gdgoc@kce.ac.in" className="font-semibold text-[#1A73E8] hover:underline">
          gdgoc@kce.ac.in
        </a>
      </footer>
    </div>
  );
}

import { FairyLightGarland, GdgLogo, GoogleColorBar } from '../components/common/GdgLogo';
import { FireworksCanvas } from '../components/common/FireworksCanvas';
import { SnowfallCanvas } from '../components/common/SnowfallCanvas';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-x-hidden bg-[#D93829]">
      <FireworksCanvas />
      <SnowfallCanvas />
      <GoogleColorBar />

      <header className="sticky top-1 z-30 bg-white border-b-[1.5px] border-[#202124]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full border-[1.5px] border-[#202124] flex items-center justify-center shrink-0">
              <GdgLogo className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#202124] truncate">
                  GDGoC <span className="text-[#4285F4]">KCE</span> &times;{' '}
                  <span className="text-[#EA4335]">Christmas</span>
                </span>
                <span className="hidden sm:inline-block text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FAF8F5] text-[#202124] border-[1.5px] border-[#202124] shadow-[0_2px_0_#202124]">
                  TechXmas 2026
                </span>
              </div>
            </div>
          </div>
          <span className="px-5 py-2.5 text-sm md:text-base font-bold bg-[#E6F4EA] text-[#137333] border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] rounded-full shrink-0">
            Round 1 Portal
          </span>
        </div>
        <FairyLightGarland />
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-6 sm:py-8">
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

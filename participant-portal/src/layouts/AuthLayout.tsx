import { FairyLightGarland, GdgLogo, GoogleColorBar } from '../components/common/GdgLogo';
import { SnowfallCanvas } from '../components/common/SnowfallCanvas';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-x-hidden bg-[#FAF8F5]">
      <SnowfallCanvas />
      <GoogleColorBar />

      <header className="sticky top-1 z-30 bg-white border-b-[1.5px] border-[#202124]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full border border-[#202124]/25 flex items-center justify-center shrink-0">
              <GdgLogo className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-extrabold tracking-tight text-[#202124] truncate">
                  Google Developer Group <span className="text-[#4285F4]">on Campus &bull; KCE</span>
                </span>
                <span className="hidden sm:inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#D6EEF8] text-[#202124] border border-[#202124]/25">
                  TechXmas 2026
                </span>
              </div>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#34A853] bg-emerald-50 border border-[#202124]/20 px-2.5 py-1 rounded-full shrink-0">
            Round 1 Portal
          </span>
        </div>
        <FairyLightGarland />
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-lg animate-slide-x">{children}</div>
      </main>

      <footer className="relative z-10 py-5 px-4 text-center text-xs text-slate-500 border-t border-[#202124]/15 bg-white/80">
        GDGoC KCE &times; Christmas &bull; TechXmas 2026 Round 1 Portal
      </footer>
    </div>
  );
}

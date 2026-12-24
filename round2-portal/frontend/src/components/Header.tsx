import { Sparkles, TreePine } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      {/* Google 4-color top accent bar */}
      <div className="h-1.5 w-full flex" aria-hidden="true">
        <div className="flex-1 bg-[#4285F4]" />
        <div className="flex-1 bg-[#EA4335]" />
        <div className="flex-1 bg-[#FBBC05]" />
        <div className="flex-1 bg-[#34A853]" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/gdg-logo.svg"
            alt="GDG on Campus KCE Logo"
            className="h-9 w-9 shrink-0"
          />
          <div>
            <p className="text-xs font-semibold tracking-wide uppercase text-[#165B33] flex items-center gap-1.5">
              <TreePine className="w-3.5 h-3.5 text-[#165B33]" aria-hidden="true" />
              GDG on Campus – Karpagam College of Engineering
            </p>
            <p className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
              TechXmas – 2026
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#165B33]/10 text-[#165B33] border border-[#165B33]/20">
            <Sparkles className="w-3.5 h-3.5 text-[#C62828]" aria-hidden="true" />
            Round 2 · AI Image Generation
          </span>
        </div>
      </div>
    </header>
  );
}

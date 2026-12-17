import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Snowflake, Sparkles, Star } from 'lucide-react';

export function GoogleColorBar({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`google-bar h-1.5 w-full ${className}`} />;
}

export function GdgocLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Google-styled angled bracket mark */}
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-white shadow-sm border border-sky-200/80 shrink-0">
        <svg viewBox="0 0 36 24" className="w-6 h-4" aria-hidden="true">
          <path d="M11 4L3 12L11 20" stroke="#EA4335" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M11 4L3 12" stroke="#4285F4" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M25 4L33 12L25 20" stroke="#34A853" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M25 4L33 12" stroke="#FBBC05" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      </div>
      <div className="leading-none">
        <div className="flex items-center gap-1.5">
          <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-slate-900">
            GDGoC KCE
          </span>
          <span className="text-xs font-extrabold text-[#D92626]">×</span>
          <span className="font-festive font-extrabold text-xs sm:text-sm text-[#D92626] tracking-wide">
            CHRISTMAS
          </span>
        </div>
        {!compact && (
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 mt-0.5 block">
            Tech Quest 2026
          </span>
        )}
      </div>
    </div>
  );
}

export function SnowWaveDivider({
  fill = '#F8FAFC',
  className = '',
  flip = false,
}: {
  fill?: string;
  className?: string;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none pointer-events-none select-none ${flip ? 'rotate-180' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        className="w-full h-12 sm:h-16 md:h-20 block"
      >
        <path
          d="M0,48 C180,104 340,8 540,48 C740,88 920,12 1140,48 C1280,72 1370,64 1440,42 L1440,110 L0,110 Z"
          fill={fill}
          fillOpacity="0.45"
        />
        <path
          d="M0,68 C220,16 420,102 680,62 C920,24 1140,96 1440,54 L1440,110 L0,110 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

export function FloatingChristmasElements({ variant = 'hero' }: { variant?: 'hero' | 'light' }) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setMouse({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const isHero = variant === 'hero';

  return (
    <div aria-hidden="true" className="no-print pointer-events-none absolute inset-0 overflow-hidden">
      {/* Floating Snowflake Top-Left */}
      <motion.div
        animate={{
          y: [0, -14, 0],
          rotate: [0, 12, 0],
          x: mouse.x * -10,
        }}
        transition={{
          y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
          x: { type: 'spring', stiffness: 60, damping: 20 },
        }}
        className={`absolute top-12 left-[6%] p-3 rounded-2xl backdrop-blur-md border shadow-lg ${
          isHero
            ? 'bg-white/15 border-white/30 text-white'
            : 'bg-sky-50/90 border-sky-200 text-sky-500'
        }`}
      >
        <Snowflake className="w-6 h-6 sm:w-7 sm:h-7" />
      </motion.div>

      {/* Floating Gift Box Top-Right */}
      <motion.div
        animate={{
          y: [0, 12, 0],
          rotate: [0, -8, 0],
          x: mouse.x * 14,
        }}
        transition={{
          y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 },
          rotate: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
          x: { type: 'spring', stiffness: 60, damping: 20 },
        }}
        className={`hidden sm:flex absolute top-16 right-[8%] p-3.5 rounded-2xl backdrop-blur-md border shadow-lg ${
          isHero
            ? 'bg-white/15 border-white/30 text-[#FBBC05]'
            : 'bg-rose-50/90 border-rose-200 text-[#EA4335]'
        }`}
      >
        <Gift className="w-7 h-7" />
      </motion.div>

      {/* Floating Star Bottom-Left */}
      <motion.div
        animate={{
          y: [0, -10, 0],
          scale: [1, 1.08, 1],
          x: mouse.x * 10,
        }}
        transition={{
          y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
          scale: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' },
          x: { type: 'spring', stiffness: 60, damping: 20 },
        }}
        className={`hidden md:flex absolute bottom-24 left-[10%] p-2.5 rounded-full backdrop-blur-md border shadow-md ${
          isHero
            ? 'bg-white/15 border-white/30 text-[#FBBC05]'
            : 'bg-amber-50/90 border-amber-200 text-[#FBBC05]'
        }`}
      >
        <Star className="w-5 h-5 fill-current" />
      </motion.div>

      {/* Google-color Geometric Sparks */}
      <motion.div
        animate={{ y: [0, 10, 0], x: mouse.x * -12 }}
        transition={{ y: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }}
        className="hidden lg:flex absolute bottom-28 right-[11%] items-center gap-2 px-3 py-2 rounded-full bg-white/90 border border-sky-200 shadow-lg"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-[#4285F4]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#EA4335]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#FBBC05]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#34A853]" />
        <Sparkles className="w-3.5 h-3.5 text-sky-500 ml-0.5" />
      </motion.div>
    </div>
  );
}

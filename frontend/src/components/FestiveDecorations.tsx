import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Snowflake, Sparkles, Star } from 'lucide-react';

export function GoogleColorBar({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`google-bar h-1.5 w-full ${className}`} />;
}

export function GdgocLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Google-styled angled bracket mark with holly star accent */}
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-white shadow-sm border border-sky-200/80 shrink-0">
        <svg viewBox="0 0 36 24" className="w-6 h-4" aria-hidden="true">
          <path d="M11 4L3 12L11 20" stroke="#EA4335" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M11 4L3 12" stroke="#4285F4" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M25 4L33 12L25 20" stroke="#34A853" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M25 4L33 12" stroke="#FBBC05" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
        <motion.span
          animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#15803D] border border-white flex items-center justify-center shadow-xs"
        >
          <Star className="w-2.5 h-2.5 text-[#F59E0B] fill-[#F59E0B]" />
        </motion.span>
      </div>
      <div className="leading-none">
        <div className="flex items-center gap-1.5">
          <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-slate-900">
            GDGoC KCE
          </span>
          <span className="text-xs font-extrabold text-[#C81E1E]">×</span>
          <span className="font-festive font-extrabold text-xs sm:text-sm text-[#C81E1E] tracking-wide">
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

export function HollyCornerAccent({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`w-12 h-12 pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Pine / Holly Leaves */}
      <path
        d="M12 22 C18 8, 34 10, 32 24 C24 26, 16 26, 12 22 Z"
        fill="#15803D"
      />
      <path
        d="M28 12 C44 6, 52 18, 40 28 C32 26, 28 20, 28 12 Z"
        fill="#16A34A"
      />
      {/* Holly Berries */}
      <circle cx="31" cy="24" r="4.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1" />
      <circle cx="38" cy="27" r="4" fill="#C81E1E" stroke="#FFFFFF" strokeWidth="1" />
      <circle cx="34" cy="32" r="3.8" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1" />
    </svg>
  );
}

export function FairyLightGarland({ className = '' }: { className?: string }) {
  const bulbs = [
    { x: 60, y: 20, color: '#F59E0B', delay: 0 },
    { x: 150, y: 28, color: '#DC2626', delay: 0.3 },
    { x: 240, y: 22, color: '#4285F4', delay: 0.6 },
    { x: 330, y: 28, color: '#15803D', delay: 0.9 },
    { x: 420, y: 20, color: '#F59E0B', delay: 0.2 },
    { x: 510, y: 28, color: '#EA4335', delay: 0.5 },
    { x: 600, y: 22, color: '#38BDF8', delay: 0.8 },
    { x: 690, y: 28, color: '#FBBC05', delay: 0.4 },
    { x: 780, y: 20, color: '#34A853', delay: 0.7 },
    { x: 870, y: 28, color: '#DC2626', delay: 0.1 },
    { x: 960, y: 22, color: '#F59E0B', delay: 0.6 },
    { x: 1050, y: 28, color: '#4285F4', delay: 0.3 },
    { x: 1140, y: 20, color: '#34A853', delay: 0.8 },
  ];

  return (
    <div aria-hidden="true" className={`w-full overflow-hidden pointer-events-none select-none ${className}`}>
      <svg viewBox="0 0 1200 44" preserveAspectRatio="none" className="w-full h-9 sm:h-11 block">
        <path
          d="M0,8 Q150,38 300,14 Q450,38 600,14 Q750,38 900,14 Q1050,38 1200,10"
          fill="none"
          stroke="#15803D"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {bulbs.map((b, i) => (
          <g key={i}>
            <motion.circle
              cx={b.x}
              cy={b.y}
              r={10}
              fill={b.color}
              animate={{ opacity: [0.15, 0.5, 0.15], scale: [0.85, 1.25, 0.85] }}
              transition={{ duration: 2, repeat: Infinity, delay: b.delay, ease: 'easeInOut' }}
              style={{ transformOrigin: `${b.x}px ${b.y}px` }}
            />
            <circle cx={b.x} cy={b.y} r={4.5} fill={b.color} stroke="#FFFFFF" strokeWidth="1" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function SnowWaveDivider({
  fill = '#FFFDF9',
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
      <motion.div
        animate={{ y: [0, -14, 0], rotate: [0, 12, 0], x: mouse.x * -10 }}
        transition={{
          y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
          x: { type: 'spring', stiffness: 60, damping: 20 },
        }}
        className={`hidden md:flex absolute top-14 left-[4%] p-3 rounded-2xl backdrop-blur-md border shadow-lg ${
          isHero
            ? 'bg-white/15 border-white/30 text-white'
            : 'bg-sky-50/90 border-sky-200 text-sky-500'
        }`}
      >
        <Snowflake className="w-6 h-6" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 12, 0], rotate: [0, -8, 0], x: mouse.x * 14 }}
        transition={{
          y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 },
          rotate: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
          x: { type: 'spring', stiffness: 60, damping: 20 },
        }}
        className={`hidden lg:flex absolute bottom-28 left-[8%] p-3 rounded-2xl backdrop-blur-md border shadow-lg ${
          isHero
            ? 'bg-white/15 border-white/30 text-[#F59E0B]'
            : 'bg-rose-50/90 border-rose-200 text-[#DC2626]'
        }`}
      >
        <Gift className="w-6 h-6" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -10, 0], scale: [1, 1.08, 1], x: mouse.x * 10 }}
        transition={{
          y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
          scale: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' },
          x: { type: 'spring', stiffness: 60, damping: 20 },
        }}
        className="hidden lg:flex absolute top-20 right-[6%] items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-sky-200 shadow-md"
      >
        <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
        <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
        <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
        <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
        <span className="w-2 h-2 rounded-full bg-[#34A853]" />
      </motion.div>
    </div>
  );
}

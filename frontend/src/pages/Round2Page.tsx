import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { FairyLightGarland, GdgBracketMark, GoogleColorBar } from '../components/FestiveDecorations';
import { LushGreenTree } from '../components/Round2FullscreenModal';
import { Round2RulesCard } from '../components/Round2RulesCard';
import { ROUND2_END_MS, ROUND2_START_MS } from '../utils/round2PortalState';

function getRound2State() {
  const now = Date.now();
  const isLive = now >= ROUND2_START_MS && now <= ROUND2_END_MS;
  const target = isLive ? ROUND2_END_MS : ROUND2_START_MS;
  const diff = Math.max(0, target - now);
  return {
    isLive,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hrs: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

function DancingSantaOnRed({ compact = false }: { compact?: boolean }) {
  return (
    <motion.div
      animate={{
        y: [0, -10, 0, -7, 0],
        rotate: [-3.5, 3.5, -3.5, 4, -3.5],
      }}
      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      className="select-none pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 220 280"
        className={
          compact
            ? 'w-32 h-40 drop-shadow-[0_0_12px_rgba(255,255,255,0.45)]'
            : 'w-52 h-64 xl:w-60 xl:h-72 drop-shadow-[0_0_16px_rgba(255,255,255,0.5)]'
        }
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ground Snow Shadow */}
        <ellipse cx="110" cy="258" rx="68" ry="11" fill="#FFFFFF" opacity="0.28" />

        {/* Red Pants with white highlight outline */}
        <rect x="74" y="210" width="26" height="28" rx="6" fill="#C5221F" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="120" y="210" width="26" height="28" rx="6" fill="#C5221F" stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Black Boots */}
        <rect x="70" y="234" width="32" height="20" rx="8" fill="#202124" stroke="#FFFFFF" strokeWidth="1.8" />
        <rect x="118" y="234" width="32" height="20" rx="8" fill="#202124" stroke="#FFFFFF" strokeWidth="1.8" />

        {/* Left Cheerful Waving Arm */}
        <motion.g
          animate={{ rotate: [10, -14, 10] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '60px 142px' }}
        >
          <path
            d="M60 142 C40 124, 30 98, 36 78"
            stroke="#FFFFFF"
            strokeWidth="25"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M60 142 C40 124, 30 98, 36 78"
            stroke="#D93025"
            strokeWidth="19"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="36" cy="76" r="10" fill="#FFFFFF" />
          <circle cx="36" cy="66" r="9" fill="#FAD2B8" />
        </motion.g>

        {/* Right Cheerful Waving Arm */}
        <motion.g
          animate={{ rotate: [-12, 16, -12] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '160px 142px' }}
        >
          <path
            d="M160 142 C180 124, 190 98, 184 78"
            stroke="#FFFFFF"
            strokeWidth="25"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M160 142 C180 124, 190 98, 184 78"
            stroke="#D93025"
            strokeWidth="19"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="184" cy="76" r="10" fill="#FFFFFF" />
          <circle cx="184" cy="66" r="9" fill="#FAD2B8" />
        </motion.g>

        {/* Full Red Coat with crisp white trim outline */}
        <path
          d="M56 138 C56 112, 164 112, 164 138 L170 222 C170 232, 50 232, 50 222 Z"
          fill="#D93025"
          stroke="#FFFFFF"
          strokeWidth="3"
        />
        {/* Plush White Fur Hem & Center Trim */}
        <rect x="48" y="214" width="124" height="16" rx="8" fill="#FFFFFF" />
        <rect x="103" y="132" width="14" height="84" rx="6" fill="#FFFFFF" />

        {/* Black Leather Belt & Gold Buckle */}
        <rect x="53" y="174" width="114" height="14" fill="#202124" />
        <rect x="97" y="171" width="26" height="20" rx="4" fill="#FBBC05" stroke="#FFFFFF" strokeWidth="1.5" />
        <rect x="103" y="176" width="14" height="10" rx="2" fill="#202124" />

        {/* Warm Peach Face with Rosy Cheeks */}
        <circle cx="110" cy="96" r="32" fill="#FAD2B8" stroke="#FFFFFF" strokeWidth="2" />
        <ellipse cx="90" cy="102" rx="7" ry="4.5" fill="#F28B82" opacity="0.7" />
        <ellipse cx="130" cy="102" rx="7" ry="4.5" fill="#F28B82" opacity="0.7" />

        {/* Dark Eyes & Red Nose */}
        <circle cx="97" cy="90" r="3.5" fill="#202124" />
        <circle cx="98" cy="89" r="1.2" fill="#FFFFFF" />
        <circle cx="123" cy="90" r="3.5" fill="#202124" />
        <circle cx="124" cy="89" r="1.2" fill="#FFFFFF" />
        <ellipse cx="110" cy="98" rx="6" ry="4.5" fill="#EA4335" />

        {/* Fluffy Layered White Beard & Mustache */}
        <path
          d="M76 102 C74 148, 146 148, 144 102 C132 114, 88 114, 76 102 Z"
          fill="#FFFFFF"
          stroke="#E8EAED"
          strokeWidth="1.5"
        />
        <path
          d="M84 104 Q98 116 110 104 Q122 116 136 104 Q124 120 110 112 Q96 120 84 104 Z"
          fill="#FFFFFF"
          stroke="#E8EAED"
          strokeWidth="1"
        />

        {/* Conical Red Santa Hat with white outline, brim & pom-pom */}
        <path d="M74 74 C82 26, 146 28, 156 72 Z" fill="#D93025" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="70" y="68" width="80" height="16" rx="8" fill="#FFFFFF" />
        <circle cx="158" cy="54" r="11" fill="#FFFFFF" />
      </svg>
    </motion.div>
  );
}

export function Round2Page() {
  const [r2, setR2] = useState(getRound2State);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const id = window.setInterval(() => setR2(getRound2State()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative min-h-screen bg-[radial-gradient(ellipse_at_top,_#EA4335_0%,_#D93025_55%,_#B31412_100%)] text-[#202124] overflow-hidden">
      <GoogleColorBar />
      <FairyLightGarland />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 space-y-10">
        {/* Top Row: Back to Home + Brand Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#202124] border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_rgba(30,30,30,0.2)] text-xs sm:text-sm font-semibold hover:bg-[#F8F9FA] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_rgba(30,30,30,0.2)] text-xs font-semibold">
            <GdgBracketMark className="w-6 h-3" outlined />
            <span className="text-[#202124]">
              TechXmas 2026 <span className="text-[#1A73E8]">&middot; by GDGoC KCE</span>
            </span>
          </div>
        </div>

        {/* 3-Column Balanced Showcase: Tree | Compact Top Timer | Dancing Santa */}
        <div className="flex flex-col items-center gap-6">
          <div className="flex lg:hidden items-end justify-center gap-6">
            <LushGreenTree compact />
            <DancingSantaOnRed compact />
          </div>

          <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10">
            <div className="hidden lg:flex items-center justify-center shrink-0">
              <LushGreenTree />
            </div>

            <div className="w-full max-w-xl bg-white border border-[#DADCE0] shadow-xl rounded-2xl overflow-hidden">
              <GoogleColorBar />
              <div className="p-4 sm:p-5 text-center space-y-2.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F0FE] text-[#1A73E8] text-[11px] font-extrabold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {r2.isLive
                      ? 'ROUND 2 LIVE NOW • ENDS 11:59 PM IST'
                      : 'FRI, DEC 25, 2026 • 12:00 AM – 11:59 PM IST'}
                  </span>
                </div>

                <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#202124]">
                  Round 2 Online Finale Countdown
                </h1>

                <div className="grid grid-cols-4 gap-2.5">
                  {[
                    { label: 'DAYS', val: r2.days, accent: 'border-t-[#4285F4]' },
                    { label: 'HRS', val: r2.hrs, accent: 'border-t-[#EA4335]' },
                    { label: 'MIN', val: r2.mins, accent: 'border-t-[#FBBC05]' },
                    { label: 'SEC', val: r2.secs, accent: 'border-t-[#34A853]' },
                  ].map((u) => (
                    <div
                      key={u.label}
                      className={`py-2 px-1.5 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 ${u.accent}`}
                    >
                      <div className="text-3xl sm:text-4xl font-black font-mono text-[#202124] tabular-nums leading-none">
                        {String(u.val).padStart(2, '0')}
                      </div>
                      <div className="text-[10px] font-extrabold tracking-wider text-[#5F6368] mt-1">{u.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="hidden lg:flex items-center justify-center shrink-0">
              <DancingSantaOnRed />
            </div>
          </div>
        </div>

        {/* Below Timer Row: Exact Same Neat Line-by-Line Rules Card */}
        <Round2RulesCard />
      </div>
    </div>
  );
}

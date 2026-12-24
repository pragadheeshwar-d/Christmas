import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Gift,
  MessageCircle,
  Sparkles,
  Star,
  Trees,
  Zap,
} from 'lucide-react';
import {
  FairyLightGarland,
  GdgBracketMark,
  GoogleColorBar,
  HollyCornerAccent,
  SnowWaveDivider,
} from '../components/FestiveDecorations';
import { LushGreenTree } from '../components/Round2FullscreenModal';
import { Round1StandingsCard } from '../components/Round1StandingsCard';
import { Round2RulesCard } from '../components/Round2RulesCard';
import { WHATSAPP_GROUP_URL } from '../utils/round2PortalState';

const FEATURES = [
  {
    icon: Zap,
    iconColor: '#1A73E8',
    bg: 'bg-[#E8F0FE] border-[#1A73E8]/30',
    title: 'AI Image Generation Challenge',
    desc: 'Craft creative prompts with Gemini Nano Banana to generate festive visuals and submit your final image and prompt.',
  },
  {
    icon: Trees,
    iconColor: '#137333',
    bg: 'bg-[#E6F4EA] border-[#34A853]/30',
    title: '25 Dec Online Finale',
    desc: 'Shortlisted Top 20 squads compete in a 24-hour 100% Online Grand Finale on Friday, Dec 25 (12:00 AM – 11:59 PM IST) using Gemini Nano Banana.',
  },
  {
    icon: Gift,
    iconColor: '#B06000',
    bg: 'bg-[#FEF7E0] border-[#FBBC05]/40',
    title: 'Exciting Goodies & Swag',
    desc: 'Earn exclusive GDGoC KCE goodies, official winner spotlight on this website, and festive surprises for your squad.',
  },
  {
    icon: Award,
    iconColor: '#C5221F',
    bg: 'bg-[#FCE8E6] border-[#EA4335]/30',
    title: 'GDGoC KCE Certificates',
    desc: 'Every shortlisted Round 2 squad receives official TechXmas 2026 recognition by GDG on Campus KCE.',
  },
];

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div id="top" className="relative overflow-x-clip">
      {/* ============================================================
          ABOVE-THE-FOLD: CLASSIC FESTIVE RED HERO + FULL VISIBLE TREE
         ============================================================ */}
      <section className="relative bg-[radial-gradient(ellipse_at_top,_#EA4335_0%,_#D93025_55%,_#B31412_100%)] text-white pb-16 sm:pb-20 overflow-visible">
        <FairyLightGarland />

        {/* Subtle Warm Gold & Frost Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 25%, rgba(255, 212, 39, 0.14), transparent 44%), radial-gradient(circle at 80% 78%, rgba(255, 255, 255, 0.1), transparent 44%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 overflow-visible">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start overflow-visible">
            {/* LEFT COLUMN: Clean Vertical Layout with Full Visible Tree */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-center lg:text-left space-y-4 overflow-visible"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] text-xs sm:text-sm font-semibold max-w-full">
                <GdgBracketMark className="w-6 h-3" outlined />
                <span className="text-[#202124] truncate">
                  Google Developer Group <span className="text-[#1A73E8]">on Campus &bull; KCE</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.05] text-white">
                  TechXmas <span className="text-[#FFE7A5]">2026</span>
                </h1>
                <span className="px-3 py-1 rounded-full bg-[#FFE7A5]/20 border border-[#FFE7A5]/60 text-[#FFE7A5] text-xs font-extrabold uppercase tracking-wider">
                  GRAND FINALE
                </span>
              </div>

              <p className="text-2xl sm:text-3xl font-script text-[#FFE7A5] tracking-wide">
                Help Santa and Save Christmas
              </p>

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#137333] border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] text-xs font-extrabold uppercase tracking-wider">
                ROUND 2 ONLINE FINALE &bull; FRI, DEC 25 (12:00 AM &ndash; 11:59 PM IST)
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/round2');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#F8F9FA] text-[#202124] border-[1.5px] border-[#1E1E1E] shadow-[0_3px_0_#1E1E1E] font-bold text-sm hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <span>Explore Round 2 Rules</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34A853] hover:bg-[#2B8E44] text-white border-[1.5px] border-white/80 font-bold text-sm shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Join Official WhatsApp Group</span>
                </a>
              </div>

              {/* Full Visible Animated Christmas Tree Below CTAs */}
              <div className="pt-2 flex justify-center lg:justify-start overflow-visible">
                <LushGreenTree />
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Compact Top-Aligned White Cards */}
            <div className="lg:col-span-6 w-full max-w-xl mx-auto lg:max-w-none mt-6 md:mt-10">
              <Round1StandingsCard />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <SnowWaveDivider fill="#FFFFFF" />
        </div>
      </section>

      {/* ============================================================
          SECTION 1: ROUND 2 ONLINE GRAND FINALE — RULES CARD
         ============================================================ */}
      <section className="py-14 sm:py-18 bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Round2RulesCard />
        </div>
      </section>

      {/* ============================================================
          SECTION 2: ABOUT THE EVENT (#about) — White Card on #F8F9FA
         ============================================================ */}
      <section id="about" className="py-16 sm:py-20 bg-[#F8F9FA] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.35 }}
            className="gdg-card rounded-3xl overflow-hidden relative"
          >
            <GoogleColorBar />
            <HollyCornerAccent className="absolute top-3 right-3" />

            <div className="p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-8 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FCE8E6] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-xs font-bold uppercase tracking-wider">
                  <Star className="w-3.5 h-3.5 fill-[#FBBC05] text-[#1E1E1E]" />
                  <span>About The Event</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1E1E]">
                  Where Holiday Cheer Meets Campus Tech Talent
                </h2>

                <p className="text-[#434343] text-base sm:text-lg leading-relaxed">
                  <strong className="text-[#1E1E1E]">TechXmas 2026</strong> by{' '}
                  <strong className="text-[#1E1E1E]">GDGoC KCE</strong> —{' '}
                  <em>Help Santa and Save Christmas</em> — is a festive, two-stage team competition
                  crafted to bring college innovators together through creative AI prompt engineering,
                  image generation, and holiday camaraderie.
                </p>

                <p className="text-[#434343] text-sm sm:text-base leading-relaxed">
                  Top 20 shortlisted squads—one Captain and two Teammates—submit their Gemini Nano
                  Banana generated artwork and prompt in the{' '}
                  <strong className="text-[#1E1E1E]">Round 2 Online Grand Finale</strong> on{' '}
                  <strong className="text-[#1E1E1E]">Friday, 25 Dec 2026 (12:00 AM &ndash; 11:59 PM IST)</strong>.
                </p>
              </div>

              <div className="lg:col-span-4">
                <div className="rounded-2xl bg-[#FFE7A5] border-[1.5px] border-[#1E1E1E] p-7 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#EA4335] border-[1.5px] border-[#1E1E1E] text-white flex items-center justify-center mx-auto">
                    <Gift className="w-7 h-7" />
                  </div>
                  <div className="font-display font-extrabold text-xl text-[#1E1E1E]">
                    3-Member Squads
                  </div>
                  <p className="text-xs sm:text-sm text-[#1E1E1E]/85 font-medium">
                    25 DEC &bull; ONLINE &mdash; Friday, 25 Dec 2026 (12:00 AM &ndash; 11:59 PM IST).
                  </p>
                  <div className="pt-2 flex justify-center">
                    <GdgBracketMark className="w-10 h-5" outlined />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: EVENT HIGHLIGHTS (#features) — Clean White Band
         ============================================================ */}
      <section
        id="features"
        className="py-14 sm:py-18 bg-[#FFFFFF] border-t border-[#E8EAED] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F0FE] text-[#1967D2] border border-[#4285F4]/25 font-mono-code text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#4285F4]" />
              <span>Event Highlights</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#202124]">
              Why Your Squad Should Join
            </h2>
            <p className="text-[#5F6368] text-sm sm:text-base font-medium">
              Designed for creative Gemini Nano Banana prompt craft, fair competition, and festive memories.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  whileHover={{ y: -3 }}
                  className="bg-[#FFFFFF] border border-[#DADCE0] shadow-xs hover:shadow-md rounded-2xl p-6 flex flex-col gap-3.5 transition-shadow"
                >
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center ${feat.bg}`}
                  >
                    <Icon className="w-5 h-5" style={{ color: feat.iconColor }} />
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-[#202124]">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-[#5F6368] leading-relaxed">{feat.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

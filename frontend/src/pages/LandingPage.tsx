import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Calendar,
  Gift,
  Globe,
  MapPin,
  MessageCircle,
  Sparkles,
  Star,
  Trees,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import {
  FairyLightGarland,
  GdgBracketMark,
  GoogleColorBar,
  HollyCornerAccent,
  SnowWaveDivider,
} from '../components/FestiveDecorations';
import { AnimatedChristmasTree } from '../components/AnimatedChristmasTree';
import { Round1StandingsCard } from '../components/Round1StandingsCard';
import { Round2PortalSection } from '../components/Round2PortalSection';
import { WHATSAPP_GROUP_URL, useRound2PortalEnabled } from '../utils/round2PortalState';

const FEATURES = [
  {
    icon: Zap,
    color: '#1E1E1E',
    bg: 'bg-[#C3ECF6] border-[#1E1E1E]',
    title: 'Team Tech Quiz',
    desc: 'Fast-paced coding, CS fundamentals, Google tech, and festive trivia engineered for 3-member squads.',
  },
  {
    icon: Trees,
    color: '#1E1E1E',
    bg: 'bg-[#CCF6C5] border-[#1E1E1E]',
    title: 'Festive Campus Finale',
    desc: 'Top teams from Round 1 advance to an electrifying on-campus finale at KCE on Wednesday, Dec 23.',
  },
  {
    icon: Trophy,
    color: '#1E1E1E',
    bg: 'bg-[#FFE7A5] border-[#1E1E1E]',
    title: 'Exciting Prizes & Swag',
    desc: 'Win exclusive GDGoC KCE goodies, winner trophies, and holiday tech surprises for your entire squad.',
  },
  {
    icon: Award,
    color: '#1E1E1E',
    bg: 'bg-[#F8D8D8] border-[#1E1E1E]',
    title: 'GDGoC KCE Certificates',
    desc: 'Every participating and shortlisted team receives official TechXmas 2026 recognition by GDG on Campus KCE.',
  },
];

const TIMELINE_MILESTONES = [
  {
    id: 'round-1',
    stage: 'Round 1',
    title: 'Online Qualifying Quest',
    date: 'DEC 20, 2026 · SUNDAY',
    mode: 'Online Round',
    details:
      'All registered 3-member college teams compete online in the TechXmas 2026 qualifier. Top-scoring squads earn their ticket to the Campus Finale.',
    theme: 'blue' as const,
    icon: Globe,
  },
  {
    id: 'finale',
    stage: 'Round 2',
    title: 'Shortlisted Students — Campus Finale',
    date: 'DEC 23, 2026 · WEDNESDAY',
    mode: 'On-Campus Finale · GDG on Campus KCE',
    details:
      'Shortlisted students from Round 1 gather on campus on Wednesday, Dec 23 for the live TechXmas 2026 showdown, awards, and celebration.',
    theme: 'green' as const,
    icon: Trophy,
  },
];

export function LandingPage() {
  const [portalEnabled] = useRound2PortalEnabled();
  return (
    <div id="top" className="relative overflow-hidden">
      {/* ============================================================
          ABOVE-THE-FOLD: FESTIVE RED HERO + GDG FRAMED REGISTRATION CARD
         ============================================================ */}
      <section className="relative bg-[#FFFFFF] text-[#202124] pb-16 sm:pb-20 overflow-hidden border-b border-[#E8EAED]">
        <FairyLightGarland />

        {/* Subtle Warm Gold Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 25%, rgba(255, 212, 39, 0.16), transparent 44%), radial-gradient(circle at 80% 78%, rgba(195, 236, 246, 0.14), transparent 44%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 xl:gap-12 items-center">
            {/* LEFT COLUMN: TechXmas 2026 Hero Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-center lg:text-left space-y-5"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-xs sm:text-sm font-semibold max-w-full">
                <GdgBracketMark className="w-6 h-3" outlined />
                <span className="text-[#202124] truncate">
                  Google Developer Group <span className="text-[#1A73E8]">on Campus &bull; KCE</span>
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.05]">
                <span className="block text-[#202124]">
                  TechXmas <span className="text-[#1A73E8]">2026</span>
                </span>
              </h1>

              <p className="text-2xl sm:text-3xl font-script text-[#5F6368] tracking-wide">
                Help Santa and Save Christmas
              </p>

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6F4EA] text-[#137333] text-xs font-extrabold uppercase tracking-wider">
                ROUND 2 ONLINE FINALE &bull; FRI, DEC 25 (12:00 AM &ndash; 11:59 PM IST)
              </div>

              <p className="text-sm sm:text-base text-[#5F6368] font-medium max-w-lg mx-auto lg:mx-0 leading-relaxed">
                Top 20 shortlisted squads advance to the 24-hour 100% Online Finale: AI Image Generation using Nano Banana. Collaborate with your squad and stay tuned in the official WhatsApp Group for submission portal activation.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34A853] hover:bg-[#2B8E44] text-white font-bold text-sm shadow-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Join Official WhatsApp Group</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-round2-countdown'))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFFFFF] text-[#202124] border border-[#DADCE0] font-bold text-sm hover:bg-[#F8F9FA] transition-colors cursor-pointer"
                >
                  <span>Open Fullscreen Countdown</span>
                </button>
                {portalEnabled && (
                  <a
                    href="#round2-submission"
                    onClick={(e) => {
                      e.preventDefault();
                      document
                        .getElementById('round2-submission')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-bold text-sm shadow-xs transition-colors"
                  >
                    <span>Submit Round 2 Entry &darr;</span>
                  </a>
                )}
              </div>

              {/* Clean Festive Tree */}
              <div className="pt-2 flex justify-center lg:justify-start">
                <AnimatedChristmasTree size="hero" />
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Executive Official Round 1 Standings Card */}
            <div className="lg:col-span-6 w-full max-w-xl mx-auto lg:max-w-none">
              <Round1StandingsCard />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <SnowWaveDivider fill="#F0F0F0" />
        </div>
      </section>

      {/* ============================================================
          SECTION 1: ABOUT THE EVENT (#about) — White Card on #F0F0F0
         ============================================================ */}
      <section id="about" className="py-16 sm:py-24 bg-[var(--gdg-off-white)] scroll-mt-20">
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
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8D8D8] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-xs font-bold uppercase tracking-wider">
                  <Star className="w-3.5 h-3.5 fill-[#F9AB00] text-[#1E1E1E]" />
                  <span>About The Event</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1E1E]">
                  Where Holiday Cheer Meets Campus Tech Talent
                </h2>

                <p className="text-[#434343] text-base sm:text-lg leading-relaxed">
                  <strong className="text-[#1E1E1E]">TechXmas 2026</strong> by{' '}
                  <strong className="text-[#1E1E1E]">GDGoC KCE</strong> —{' '}
                  <em>Help Santa and Save Christmas</em> — is a festive, two-stage team competition
                  crafted to bring college innovators together through problem solving, rapid-fire
                  tech trivia, and holiday camaraderie.
                </p>

                <p className="text-[#434343] text-sm sm:text-base leading-relaxed">
                  Assemble a squad of three from your college—one Captain and two Teammates—compete
                  in the Online Qualifier on <strong className="text-[#1E1E1E]">Sunday, Dec 20</strong>,
                  and earn your spot in the Round 2 On-Campus Grand Finale on{' '}
                  <strong className="text-[#1E1E1E]">Wednesday, Dec 23</strong>.
                </p>
              </div>

              {/* Pastel Yellow (#FFE7A5) Squad Callout Card */}
              <div className="lg:col-span-4">
                <div className="rounded-2xl bg-[#FFE7A5] border-[1.5px] border-[#1E1E1E] p-7 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#EA4335] border-[1.5px] border-[#1E1E1E] text-white flex items-center justify-center mx-auto">
                    <Gift className="w-7 h-7" />
                  </div>
                  <div className="font-display font-extrabold text-xl text-[#1E1E1E]">
                    3-Member Squads
                  </div>
                  <p className="text-xs sm:text-sm text-[#1E1E1E]/85 font-medium">
                    100% Free Campus Pass &bull; Round 2 Online Finale &bull; Friday, December 25, 2026 (12:00 AM &ndash; 11:59 PM IST).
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
          SECTION 2: ROUND 2 ONLINE FINALE & SUBMISSION PORTAL
         ============================================================ */}
      <Round2PortalSection />

      {/* ============================================================
          SECTION 3: EVENT HIGHLIGHTS (#features) — Pastel Blue (#C3ECF6) Band
         ============================================================ */}
      <section
        id="features"
        className="py-16 sm:py-24 bg-[#C3ECF6] border-y-[1.5px] border-[#1E1E1E] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border-[1.5px] border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#4285F4]" />
              <span>Event Highlights</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1E1E]">
              Why Your Squad Should Join
            </h2>
            <p className="text-[#1E1E1E]/80 text-sm sm:text-base font-medium">
              Designed for high energy, fair competition, and unforgettable festive memories.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
                  className="gdg-card rounded-2xl p-6 sm:p-7 flex flex-col gap-4"
                >
                  <div
                    className={`w-12 h-12 rounded-xl border-[1.5px] flex items-center justify-center ${feat.bg}`}
                  >
                    <Icon className="w-6 h-6" style={{ color: feat.color }} />
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-[#1E1E1E]">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-[#434343] leading-relaxed">{feat.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

    </div>
  );
}

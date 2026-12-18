import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Calendar,
  Gift,
  Globe,
  MapPin,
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
import {
  RegisteredTeamData,
  SideRegistrationCard,
} from '../components/SideRegistrationCard';
import { ReceiptModal } from '../components/ReceiptModal';
import {
  RegistrationCountdown,
  useRegistrationCountdown,
} from '../components/RegistrationCountdown';
import { QuizCountdownSection } from '../components/QuizCountdownSection';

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
    desc: 'Top teams from Round 1 advance to an electrifying on-campus finale at KCE (date will be announced soon).',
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
    date: 'DATE WILL BE ANNOUNCED SOON',
    mode: 'On-Campus Finale · GDG on Campus KCE',
    details:
      'Shortlisted students from Round 1 advance to the Round 2 On-Campus Finale at GDGoC KCE. The exact date will be announced soon—stay tuned!',
    theme: 'green' as const,
    icon: Trophy,
  },
];

export function LandingPage() {
  const [lastRegisteredTeam, setLastRegisteredTeam] = useState<RegisteredTeamData | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const countdown = useRegistrationCountdown();

  return (
    <div id="top" className="relative overflow-hidden">
      {/* ============================================================
          ABOVE-THE-FOLD: FESTIVE RED HERO + GDG FRAMED REGISTRATION CARD
         ============================================================ */}
      <section className="relative bg-gradient-to-br from-[#C81E1E] via-[#DC2626] to-[#991B1B] text-white pb-20 sm:pb-24 overflow-hidden">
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

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 xl:gap-12 items-center">
            {/* LEFT COLUMN: TechXmas 2026 Hero Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-center lg:text-left space-y-5"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] text-xs sm:text-sm font-semibold max-w-full">
                <GdgBracketMark className="w-6 h-3" outlined />
                <span className="text-[#1E1E1E] truncate">
                  Google Developer Group <span className="text-[#4285F4]">on Campus · KCE</span>
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.05]">
                <span className="block text-white">
                  TechXmas <span className="text-[#FFE7A5]">2026</span>
                </span>
              </h1>

              <p className="text-2xl sm:text-3xl font-script text-[#FFE7A5] tracking-wide">
                Help Santa and Save Christmas
              </p>

              <p className="text-sm sm:text-base text-rose-50 font-medium max-w-lg mx-auto lg:mx-0 leading-relaxed">
                by <strong className="text-white">GDGoC KCE</strong> &bull; Assemble your 3-member
                squad for the online qualifying quest and on-campus finale.
              </p>

              {/* Mono Event Date Pill (Round 1 Alone) */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C3ECF6] border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] font-mono-code text-xs font-bold text-[#1E1E1E]">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  ROUND 1: DEC 20 · ONLINE
                </span>
              </div>

              {/* Clean Festive Tree */}
              <div className="pt-2 flex justify-center lg:justify-start">
                <AnimatedChristmasTree size="hero" />
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Live Countdown + Framed Registration Card */}
            <div className="lg:col-span-6 w-full max-w-xl mx-auto lg:max-w-none space-y-4">
              <RegistrationCountdown countdown={countdown} />
              <SideRegistrationCard
                isClosed={countdown.isClosed}
                completedTeam={lastRegisteredTeam}
                onSuccess={(team) => {
                  setLastRegisteredTeam(team);
                  setReceiptOpen(true);
                }}
                onViewReceipt={() => setReceiptOpen(true)}
                onResetRegistration={() => {
                  setLastRegisteredTeam(null);
                  setReceiptOpen(false);
                }}
              />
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
                  and earn your spot in the Round 2 On-Campus Grand Finale (
                  <strong className="text-[#1E1E1E]">date will be announced soon</strong>).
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
                    100% Free Campus Pass &bull; Instant Official Receipt &amp; Team ID upon
                    registration.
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
          SECTION 2: EVENT HIGHLIGHTS (#features) — Pastel Blue (#C3ECF6) Band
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

      {/* ============================================================
          SECTION 3: EVENT SCHEDULE (#schedule) — #F0F0F0 Off White Canvas
         ============================================================ */}
      <section id="schedule" className="py-16 sm:py-24 bg-[var(--gdg-off-white)] scroll-mt-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFE7A5] border-[1.5px] border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-xs font-bold uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" />
              <span>Event Timeline</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1E1E]">
              Mark Your Holiday Calendar
            </h2>
            <p className="text-[#434343] text-sm sm:text-base">
              Two exciting stages from the Online Qualifier to the On-Campus Grand Finale.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CCF6C5] border-[1.5px] border-[#1E1E1E] text-[#1E1E1E] text-xs sm:text-sm font-bold">
              <Award className="w-4 h-4 shrink-0" />
              <span>Participation Certificates will be generated for all participating teams!</span>
            </div>
          </div>

          {/* Alternating Timeline */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute left-5 md:left-1/2 top-4 bottom-4 w-0.5 -translate-x-1/2 bg-[#1E1E1E]"
            />

            <div className="space-y-10 md:space-y-12">
              {TIMELINE_MILESTONES.map((item, idx) => {
                const Icon = item.icon;
                const isBlue = item.theme === 'blue';
                const isEven = idx % 2 === 0;

                return (
                  <div
                    key={item.id}
                    className={`relative flex flex-col md:flex-row items-start md:items-center ${
                      isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                    }`}
                  >
                    {/* Node Marker */}
                    <div className="absolute left-5 md:left-1/2 -translate-x-1/2 z-10">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-white border-[1.5px] border-[#1E1E1E] ${
                          isBlue ? 'bg-[#4285F4]' : 'bg-[#34A853]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    {/* Milestone Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.3, delay: idx * 0.08 }}
                      className={`w-full pl-14 md:pl-0 md:w-[calc(50%-2.25rem)] ${
                        isEven ? 'md:pr-4' : 'md:pl-4'
                      }`}
                    >
                      <div className="gdg-card rounded-2xl p-6 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono-code text-xs font-bold uppercase tracking-wider border border-[#1E1E1E] text-[#1E1E1E] ${
                              isBlue ? 'bg-[#C3ECF6]' : 'bg-[#CCF6C5]'
                            }`}
                          >
                            {item.stage}
                          </span>
                        </div>

                        <div
                          className={`inline-flex items-center gap-2 font-mono-code text-xs sm:text-sm font-bold mb-1.5 ${
                            isBlue ? 'text-[#4285F4]' : 'text-[#34A853]'
                          }`}
                        >
                          <Calendar className="w-4 h-4" />
                          <span>{item.date}</span>
                        </div>

                        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E1E1E]">
                          {item.title}
                        </h3>

                        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E1E1E] bg-[#F0F0F0] border border-[#1E1E1E]/30 px-3 py-1 rounded-lg">
                          {isBlue ? (
                            <Users className="w-3.5 h-3.5 text-[#4285F4]" />
                          ) : (
                            <MapPin className="w-3.5 h-3.5 text-[#34A853]" />
                          )}
                          <span>{item.mode}</span>
                        </div>

                        <p className="mt-3 text-sm text-[#434343] leading-relaxed">
                          {item.details}
                        </p>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: FULL-SCREEN GOOGLE-THEMED QUIZ COUNTDOWN (#quiz)
         ============================================================ */}
      <QuizCountdownSection />

      {/* Post-Registration Official Receipt Modal */}
      <ReceiptModal
        team={receiptOpen ? lastRegisteredTeam : null}
        onClose={() => setReceiptOpen(false)}
      />
    </div>
  );
}

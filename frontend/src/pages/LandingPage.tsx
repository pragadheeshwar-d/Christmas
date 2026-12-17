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
  FloatingChristmasElements,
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

const FEATURES = [
  {
    icon: Zap,
    color: '#4285F4',
    bg: 'bg-[#4285F4]/10 border-[#4285F4]/25',
    title: 'Team Tech Quiz',
    desc: 'Fast-paced coding, CS fundamentals, Google tech, and festive trivia engineered for 3-member squads.',
  },
  {
    icon: Trees,
    color: '#15803D',
    bg: 'bg-[#15803D]/10 border-[#15803D]/25',
    title: 'Festive Campus Finale',
    desc: 'Top teams from Round 1 advance to an electrifying on-campus finale at KCE on Tuesday, Dec 22.',
  },
  {
    icon: Trophy,
    color: '#F59E0B',
    bg: 'bg-[#F59E0B]/12 border-[#F59E0B]/30',
    title: 'Exciting Prizes & Swag',
    desc: 'Win exclusive GDGoC KCE goodies, winner trophies, and holiday tech surprises for your entire squad.',
  },
  {
    icon: Award,
    color: '#DC2626',
    bg: 'bg-[#DC2626]/10 border-[#DC2626]/25',
    title: 'GDGoC KCE Certificates',
    desc: 'Every participating and shortlisted team receives official TechXmas 2026 recognition by GDGoC KCE.',
  },
];

const TIMELINE_MILESTONES = [
  {
    id: 'round-1',
    stage: 'Round 1',
    title: 'Online Qualifying Quest',
    date: 'Sunday, December 20, 2026',
    mode: 'Online Round',
    details:
      'All registered 3-member college teams compete online in the TechXmas 2026 qualifier. Top-scoring squads earn their ticket to the Campus Finale.',
    theme: 'blue' as const,
    icon: Globe,
  },
  {
    id: 'finale',
    stage: 'Main Event',
    title: 'Shortlisted Teams — Campus Finale',
    date: 'Tuesday, December 22, 2026',
    mode: 'On-Campus Finale • GDGoC KCE',
    details:
      'Shortlisted students from Round 1 gather on campus on Tuesday, Dec 22 for the live TechXmas 2026 showdown, awards, and celebration.',
    theme: 'festive' as const,
    icon: Trophy,
  },
];

export function LandingPage() {
  const [lastRegisteredTeam, setLastRegisteredTeam] = useState<RegisteredTeamData | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  return (
    <div id="top" className="relative overflow-hidden">
      {/* ============================================================
          ABOVE-THE-FOLD: SPLIT-SCREEN HERO (LEFT) + REGISTRATION (RIGHT)
         ============================================================ */}
      <section className="relative bg-gradient-to-br from-[#C81E1E] via-[#DC2626] to-[#991B1B] text-white pb-24 sm:pb-28 overflow-hidden">
        {/* Traditional Twinkling Fairy-Light Garland */}
        <FairyLightGarland />

        {/* Subtle Warm Gold & Ice Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 25%, rgba(251, 191, 36, 0.18), transparent 44%), radial-gradient(circle at 82% 28%, rgba(125, 211, 252, 0.22), transparent 42%)',
          }}
        />

        <FloatingChristmasElements variant="hero" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 lg:pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-10 xl:gap-12 items-center">
            {/* LEFT COLUMN: Traditional Christmas Showcase (6 cols) */}
            <motion.div
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 90, damping: 18 }}
              className="lg:col-span-6 text-center lg:text-left space-y-4 sm:space-y-5"
            >
              <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-white/95 text-slate-900 shadow-lg border border-sky-200 text-[11px] sm:text-sm font-bold max-w-full">
                <span className="inline-flex gap-1 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                  <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
                  <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
                  <span className="w-2 h-2 rounded-full bg-[#34A853]" />
                </span>
                <span className="truncate">TechXmas 2026 &middot; by GDGoC KCE</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-5xl xl:text-6xl font-black tracking-tight leading-[1.05]">
                <span className="block text-white">
                  TechXmas <span className="text-[#FEF08A]">2026</span>
                </span>
              </h1>

              <p className="text-xl sm:text-2xl lg:text-3xl font-script text-[#FEF08A] tracking-wide">
                Help Santa and Save Christmas
              </p>

              <p className="text-sm sm:text-base text-rose-100/95 font-medium">
                by GDGoC KCE &bull; Three minds. One team. One unforgettable festive tech quest.
              </p>

              {/* Quick-Glance Date Pills */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/15 border border-white/30 backdrop-blur-md text-xs sm:text-sm font-bold text-white">
                  <Calendar className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  Round 1: Dec 20 (Online)
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#15803D]/85 border border-emerald-300/40 backdrop-blur-md text-xs sm:text-sm font-bold text-white">
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                  Finale: Dec 22 (On-Campus)
                </span>
              </div>

              {/* Animated Traditional Christmas Tree */}
              <div className="pt-1 flex justify-center lg:justify-start">
                <AnimatedChristmasTree size="hero" />
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Horizontal Sliding Multi-Step Side Registration Card (6 cols) */}
            <div className="lg:col-span-6 w-full max-w-xl mx-auto lg:max-w-none">
              <SideRegistrationCard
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

        {/* Smooth Wavy Snow-Drift Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <SnowWaveDivider fill="#FFFDF9" />
        </div>
      </section>

      {/* ============================================================
          SECTION 1: ABOUT THE EVENT (#about)
         ============================================================ */}
      <section id="about" className="py-20 sm:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -55 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            className="frost-card rounded-3xl overflow-hidden relative"
          >
            <GoogleColorBar />
            <HollyCornerAccent className="absolute top-3 right-3" />

            <div className="p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-8 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 border border-red-200 text-[#C81E1E] text-xs font-extrabold uppercase tracking-wider">
                  <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  <span>About The Event</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
                  Where Holiday Cheer Meets Campus Tech Talent
                </h2>

                <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                  <strong>TechXmas 2026</strong> by{' '}
                  <strong className="text-slate-900">GDGoC KCE</strong> —{' '}
                  <em>Help Santa and Save Christmas</em> — is a festive, two-stage team competition
                  crafted to bring college innovators together through problem solving, rapid-fire
                  tech trivia, and holiday camaraderie.
                </p>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Assemble a squad of three from your college—one Captain and two Teammates—battle
                  through the Online Qualifier on <strong>Sunday, Dec 20</strong>, and earn your
                  spot in the On-Campus Grand Finale on <strong>Tuesday, Dec 22</strong>.
                </p>
              </div>

              {/* Cozy Gift & Pine Illustration Card */}
              <div className="lg:col-span-4">
                <div className="rounded-3xl bg-gradient-to-br from-[#E0F2FE] via-white to-amber-50 border border-sky-200 p-7 text-center space-y-3 shadow-sm">
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-16 h-16 rounded-2xl bg-[#DC2626] text-white flex items-center justify-center mx-auto shadow-lg"
                  >
                    <Gift className="w-8 h-8" />
                  </motion.div>
                  <div className="font-display font-extrabold text-xl text-slate-900">
                    3-Member Squads
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600">
                    100% Free Campus Pass &bull; Instant Official Receipt &amp; Team ID upon
                    registration.
                  </p>
                  <div className="pt-1 flex justify-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4285F4]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EA4335]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FBBC05]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#34A853]" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: EVENT FEATURES & HIGHLIGHTS (#features)
         ============================================================ */}
      <section id="features" className="py-20 sm:py-24 bg-gradient-to-b from-transparent via-sky-50/60 to-transparent scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <motion.div
            initial={{ opacity: 0, x: 45 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            className="text-center max-w-2xl mx-auto space-y-3"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-sky-200 text-sky-800 text-xs font-extrabold uppercase tracking-wider shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Event Highlights</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Why Your Squad Should Join
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Designed for high energy, fair competition, and unforgettable festive memories.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, x: idx % 2 === 0 ? -45 : 45 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    type: 'spring',
                    stiffness: 90,
                    damping: 18,
                    delay: idx * 0.07,
                  }}
                  whileHover={{ y: -5 }}
                  className="frost-card rounded-3xl p-6 sm:p-7 flex flex-col gap-4"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${feat.bg}`}
                  >
                    <Icon className="w-6 h-6" style={{ color: feat.color }} />
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: EVENT SCHEDULE TIMELINE (#schedule)
         ============================================================ */}
      <section id="schedule" className="py-20 sm:py-24 scroll-mt-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <motion.div
            initial={{ opacity: 0, x: -45 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            className="text-center max-w-2xl mx-auto space-y-3"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 border border-red-200 text-[#C81E1E] text-xs font-extrabold uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" />
              <span>Event Timeline</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Mark Your Holiday Calendar
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Two exciting stages from the Online Qualifier to the On-Campus Grand Finale.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803D] text-xs sm:text-sm font-bold shadow-xs">
              <Award className="w-4 h-4 shrink-0" />
              <span>Participation Certificates will be generated for all participating teams!</span>
            </div>
          </motion.div>

          {/* Interactive Alternating Timeline */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute left-5 md:left-1/2 top-4 bottom-4 w-1 -translate-x-1/2 bg-sky-100 rounded-full overflow-hidden"
            >
              <motion.div
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'top' }}
                className="w-full h-full bg-gradient-to-b from-[#4285F4] via-[#38BDF8] to-[#DC2626]"
              />
            </div>

            <div className="space-y-10 md:space-y-14">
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
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: idx * 0.12 }}
                      className="absolute left-5 md:left-1/2 -translate-x-1/2 z-10"
                    >
                      <div
                        className={`relative w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg border-2 border-white ${
                          isBlue
                            ? 'bg-gradient-to-br from-[#4285F4] to-[#38BDF8]'
                            : 'bg-gradient-to-br from-[#C81E1E] to-[#DC2626]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span
                          className={`absolute inset-0 rounded-2xl animate-ping opacity-25 ${
                            isBlue ? 'bg-[#38BDF8]' : 'bg-[#DC2626]'
                          }`}
                        />
                      </div>
                    </motion.div>

                    {/* Horizontal Sliding Milestone Card */}
                    <motion.div
                      initial={{ opacity: 0, x: isEven ? -65 : 65 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{
                        type: 'spring',
                        stiffness: 90,
                        damping: 18,
                        delay: idx * 0.1,
                      }}
                      whileHover={{ y: -4 }}
                      className={`w-full pl-14 md:pl-0 md:w-[calc(50%-2.5rem)] ${
                        isEven ? 'md:pr-4' : 'md:pl-4'
                      }`}
                    >
                      <div
                        className={`frost-card rounded-3xl p-6 sm:p-7 border ${
                          isBlue
                            ? 'border-sky-200 hover:border-[#4285F4]'
                            : 'border-red-200 hover:border-[#DC2626]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider border ${
                              isBlue
                                ? 'bg-[#E0F2FE] text-[#1967D2] border-[#7DD3FC]'
                                : 'bg-red-50 text-[#C81E1E] border-red-200'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full animate-pulse ${
                                isBlue ? 'bg-[#4285F4]' : 'bg-[#15803D]'
                              }`}
                            />
                            {item.stage} &bull; {item.mode}
                          </span>
                        </div>

                        <div
                          className={`inline-flex items-center gap-2 text-sm font-extrabold mb-1.5 ${
                            isBlue ? 'text-[#1967D2]' : 'text-[#C81E1E]'
                          }`}
                        >
                          <Calendar className="w-4 h-4" />
                          <span>{item.date}</span>
                        </div>

                        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                          {item.title}
                        </h3>

                        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">
                          {isBlue ? (
                            <Users className="w-3.5 h-3.5 text-[#4285F4]" />
                          ) : (
                            <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                          )}
                          <span>{item.mode}</span>
                        </div>

                        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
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

      {/* Post-Registration Official Receipt Modal */}
      <ReceiptModal
        team={receiptOpen ? lastRegisteredTeam : null}
        onClose={() => setReceiptOpen(false)}
      />
    </div>
  );
}

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Clock,
  Gift,
  MapPin,
  Snowflake,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { useCmsPublic } from '../hooks/useCmsPublic';
import { useFrostNavigation } from '../contexts/TransitionContext';
import {
  FloatingChristmasElements,
  SnowWaveDivider,
} from '../components/FestiveDecorations';

export function LandingPage() {
  const { data } = useCmsPublic();
  const { navigateWithFrost } = useFrostNavigation();
  const hero = data?.sections?.hero;
  const details = (data?.sections as any)?.event_details;

  return (
    <div className="relative overflow-hidden">
      {/* Bright Crimson Red Hero Section */}
      <section className="relative bg-gradient-to-br from-[#D92626] via-[#EA4335] to-[#B91C1C] text-white pt-14 pb-24 sm:pt-20 sm:pb-28 overflow-hidden">
        {/* Soft Frost & Warm Sparkle Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 22%, rgba(255, 255, 255, 0.22), transparent 42%), radial-gradient(circle at 82% 28%, rgba(125, 211, 252, 0.25), transparent 40%)',
          }}
        />

        <FloatingChristmasElements variant="hero" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-3xl">
            {/* GDGoC KCE x CHRISTMAS Pill */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/95 text-slate-900 shadow-lg border border-sky-200 text-xs sm:text-sm font-bold mb-6"
            >
              <span className="inline-flex gap-1">
                <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
                <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
                <span className="w-2 h-2 rounded-full bg-[#34A853]" />
              </span>
              <span>GDGoC KCE × {hero?.badge || 'Christmas Tech Quest 2026'}</span>
              <Snowflake className="w-3.5 h-3.5 text-[#38BDF8]" />
            </motion.div>

            {/* Hero Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="font-display text-4xl sm:text-6xl xl:text-7xl font-black tracking-tight leading-[1.02] drop-shadow-sm"
            >
              <span className="block text-white">
                {hero?.titleTop || 'Christmas'}
              </span>
              <span className="block text-[#E0F2FE] mt-1">
                {hero?.titleBottom || 'Tech Quest 2026'}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-4 text-lg sm:text-2xl font-script text-[#FEF08A] tracking-wide"
            >
              {hero?.subtitle || 'Test Your Knowledge. Celebrate the Spirit!'}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="mt-4 text-sm sm:text-base text-rose-50/95 leading-relaxed max-w-2xl"
            >
              {hero?.description ||
                'Celebrate the magic of Christmas with GDGoC KCE in an exciting online team quiz competition. Bring your teammates together, challenge your tech & festive knowledge, and win big!'}
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <motion.button
                type="button"
                onClick={() => navigateWithFrost('/register')}
                whileHover={{ y: -2.5, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#D92626] font-extrabold text-sm sm:text-base shadow-[0_14px_30px_-8px_rgba(0,0,0,0.3)] hover:bg-[#E0F2FE] hover:text-slate-900 transition cursor-pointer"
              >
                <Gift className="w-4 h-4" />
                <span>Register Your Team</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/schedule"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/40 text-white font-bold text-sm sm:text-base backdrop-blur-md transition"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Event Schedule</span>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Wavy Snow-Drift SVG Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <SnowWaveDivider fill="#F8FAFC" />
        </div>
      </section>

      {/* Crisp Snow-White & Ice-Blue Content Area */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 -mt-6 sm:-mt-8 pb-16 z-20 space-y-12">
        {/* Event Details Frosted Card */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="frost-card rounded-3xl p-5 sm:p-7 grid grid-cols-1 sm:grid-cols-3 gap-5 divide-y sm:divide-y-0 sm:divide-x divide-sky-200/80"
        >
          <div className="flex items-center gap-4 pt-1 sm:pt-0">
            <div className="w-12 h-12 rounded-2xl bg-[#4285F4]/12 border border-[#4285F4]/30 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-[#4285F4]" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Event Date
              </div>
              <div className="font-bold text-slate-900 text-sm sm:text-base">
                {details?.eventDate ?? hero?.dateLabel ?? 'December 25, 2026'}
              </div>
              <div className="text-xs text-slate-500">
                {details?.day ?? hero?.dayLabel ?? 'Friday'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 sm:pt-0 sm:pl-5">
            <div className="w-12 h-12 rounded-2xl bg-[#EA4335]/12 border border-[#EA4335]/30 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-[#EA4335]" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Quest Window
              </div>
              <div className="font-bold text-slate-900 text-sm sm:text-base">
                {details?.startTime && details?.endTime
                  ? `${details.startTime} – ${details.endTime}`
                  : (hero?.timeLabel ?? '4:00 PM – 6:00 PM')}
              </div>
              <div className="text-xs text-slate-500">
                {details?.timeZone ?? hero?.timeZone ?? 'IST'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 sm:pt-0 sm:pl-5">
            <div className="w-12 h-12 rounded-2xl bg-[#34A853]/12 border border-[#34A853]/30 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-[#34A853]" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Venue &amp; Mode
              </div>
              <div className="font-bold text-slate-900 text-sm sm:text-base">
                {details?.mode ?? hero?.modeLabel ?? 'Online Event'}
              </div>
              <div className="text-xs text-slate-500">
                {details?.platform ?? hero?.platformLabel ?? 'Live Portal'}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Three-Column Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Users,
              accent: '#4285F4',
              bg: 'bg-[#4285F4]/10 border-[#4285F4]/25',
              title: '3-Member Campus Squad',
              desc: 'Team up with two classmates from your college—one Captain and two Teammates—and register with a unique squad name.',
            },
            {
              icon: Sparkles,
              accent: '#FBBC05',
              bg: 'bg-[#FBBC05]/15 border-[#FBBC05]/35',
              title: 'Tech × Christmas Challenges',
              desc: 'Tackle fast-paced rounds blending computer science, Google developer tech, and festive brain-teasers.',
            },
            {
              icon: Trophy,
              accent: '#34A853',
              bg: 'bg-[#34A853]/12 border-[#34A853]/30',
              title: 'Instant Official Pass',
              desc: 'Receive your GDGoC KCE × Christmas Registration Receipt and unique Team ID immediately upon submitting.',
            },
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="frost-card rounded-3xl p-6 flex flex-col gap-3"
              >
                <div
                  className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${card.bg}`}
                >
                  <Icon className="w-5 h-5" style={{ color: card.accent }} />
                </div>
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  {card.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

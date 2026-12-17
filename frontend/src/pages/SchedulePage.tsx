import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Globe,
  MapPin,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { useFrostNavigation } from '../contexts/TransitionContext';
import {
  FloatingChristmasElements,
  GoogleColorBar,
  SnowWaveDivider,
} from '../components/FestiveDecorations';

const TIMELINE_MILESTONES = [
  {
    id: 'round-1',
    stage: 'Milestone 1',
    title: 'Round 1 — Online Qualifier',
    date: 'Sunday, December 20, 2026',
    mode: 'Online Round',
    details:
      'Online quiz & technical quest for all registered 3-member teams. Compete from anywhere to earn your spot in the Campus Finale!',
    badge: 'Online Round',
    theme: 'blue' as const,
    icon: Globe,
  },
  {
    id: 'finale',
    stage: 'Milestone 2',
    title: 'Shortlisted Students — Main Event (On-Campus)',
    date: 'Tuesday, December 22, 2026',
    mode: 'Shortlisted Teams — Campus Finale (GDGoC KCE)',
    details:
      'Shortlisted students from Round 1 advance to the final Christmas Tech Quest event on Tuesday, Dec 22 at GDGoC KCE. Celebrate, compete live, and claim prizes!',
    badge: 'Campus Finale',
    theme: 'festive' as const,
    icon: Trophy,
  },
];

export function SchedulePage() {
  const { navigateWithFrost } = useFrostNavigation();

  return (
    <div className="relative overflow-hidden pb-16">
      {/* Bright Crimson Hero Header */}
      <section className="relative bg-gradient-to-br from-[#D92626] via-[#EA4335] to-[#B91C1C] text-white pt-10 pb-20 sm:pt-14 sm:pb-24 overflow-hidden">
        <FloatingChristmasElements variant="hero" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-2.5">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 95, damping: 18 }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-extrabold shadow-md"
          >
            <Calendar className="w-3.5 h-3.5 text-[#4285F4]" />
            <span>GDGoC KCE × CHRISTMAS TECH QUEST 2026</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 95, damping: 18, delay: 0.06 }}
            className="font-display text-3xl sm:text-5xl font-black tracking-tight text-white"
          >
            Event Schedule Timeline
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 95, damping: 18, delay: 0.12 }}
            className="text-sm sm:text-base text-rose-50 max-w-xl mx-auto"
          >
            Follow the two-stage journey from the Online Qualifier on Sunday, Dec 20 to the
            On-Campus Finale on Tuesday, Dec 22.
          </motion.p>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <SnowWaveDivider fill="#F8FAFC" />
        </div>
      </section>

      {/* Interactive Timeline Container */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 -mt-6 sm:-mt-8">
        <div className="frost-card rounded-3xl overflow-hidden">
          <GoogleColorBar />

          <div className="p-6 sm:p-10 md:p-12">
            {/* Timeline Track + Milestones */}
            <div className="relative">
              {/* Animated Connecting Track (Desktop center, Mobile left) */}
              <div
                aria-hidden="true"
                className="absolute left-5 md:left-1/2 top-4 bottom-4 w-1 -translate-x-1/2 bg-sky-100 rounded-full overflow-hidden"
              >
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'top' }}
                  className="w-full h-full bg-gradient-to-b from-[#4285F4] via-[#38BDF8] to-[#EA4335]"
                />
              </div>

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
                      {/* Center / Left Node Marker */}
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: idx * 0.12 }}
                        className="absolute left-5 md:left-1/2 -translate-x-1/2 z-10 flex items-center justify-center"
                      >
                        <div
                          className={`relative w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg border-2 border-white ${
                            isBlue
                              ? 'bg-gradient-to-br from-[#4285F4] to-[#38BDF8]'
                              : 'bg-gradient-to-br from-[#D92626] to-[#EA4335]'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          {/* Animated Pulse Ring */}
                          <span
                            className={`absolute inset-0 rounded-2xl animate-ping opacity-25 ${
                              isBlue ? 'bg-[#38BDF8]' : 'bg-[#EA4335]'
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
                          className={`rounded-3xl bg-white p-6 sm:p-7 border shadow-md transition ${
                            isBlue
                              ? 'border-sky-200 hover:border-[#4285F4] shadow-sky-100/80'
                              : 'border-red-200 hover:border-[#EA4335] shadow-red-100/60'
                          }`}
                        >
                          {/* Top Badges */}
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider border ${
                                isBlue
                                  ? 'bg-[#E0F2FE] text-[#1967D2] border-[#7DD3FC]'
                                  : 'bg-red-50 text-[#D92626] border-red-200'
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full animate-pulse ${
                                  isBlue ? 'bg-[#4285F4]' : 'bg-[#34A853]'
                                }`}
                              />
                              {item.stage} &bull; {item.badge}
                            </span>

                            {!isBlue && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FBBC05]/20 text-[#B06000] border border-[#FBBC05]/45 text-[11px] font-extrabold">
                                <Sparkles className="w-3 h-3" />
                                Shortlisted Finale
                              </span>
                            )}
                          </div>

                          {/* Date Highlight */}
                          <div
                            className={`inline-flex items-center gap-2 text-sm font-extrabold mb-2 ${
                              isBlue ? 'text-[#1967D2]' : 'text-[#D92626]'
                            }`}
                          >
                            <Calendar className="w-4 h-4" />
                            <span>{item.date}</span>
                          </div>

                          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                            {item.title}
                          </h2>

                          <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">
                            {isBlue ? (
                              <Users className="w-3.5 h-3.5 text-[#4285F4]" />
                            ) : (
                              <MapPin className="w-3.5 h-3.5 text-[#34A853]" />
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

            {/* Bottom CTA */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 95, damping: 18 }}
              className="mt-12 pt-8 border-t border-sky-100 flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div className="text-center sm:text-left">
                <div className="font-display font-extrabold text-slate-900 text-lg">
                  Ready to lock in your 3-member squad?
                </div>
                <div className="text-xs sm:text-sm text-slate-500">
                  Register now to receive your official GDGoC KCE × Christmas pass for Round 1.
                </div>
              </div>

              <motion.button
                type="button"
                onClick={() => navigateWithFrost('/register')}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className="crimson-btn inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-extrabold text-sm cursor-pointer shrink-0"
              >
                <span>Register Your Team</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

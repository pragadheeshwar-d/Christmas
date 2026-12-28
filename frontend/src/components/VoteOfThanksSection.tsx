import { motion } from 'framer-motion';
import { triggerReplayConfetti } from './FullScreenConfetti';
import {
  GeminiSparkleIcon,
  GoogleArrowForwardIcon,
  GoogleGroupsIcon,
  GoogleHeartSparkleIcon,
  GoogleRocketLaunchIcon,
  GoogleWorkspacePremiumIcon,
} from './GdgMaterialIcons';
import { WHATSAPP_GROUP_URL } from '../utils/round2PortalState';

const PILLARS = [
  {
    title: 'To Every Participant & Finalist',
    copy: 'Whether you stood on the podium or shipped your very first AI prompt, your dedication, teamwork, and originality made every moment of TechXmas 2026 inspiring.',
    bg: 'bg-[#E8F0FE] border-[#4285F4]/25',
    Icon: GoogleGroupsIcon,
  },
  {
    title: 'To Faculty & Organizing Crew',
    copy: 'A huge thank you to our faculty coordinators, judges, and student leads at Karpagam College of Engineering for their tireless support behind the scenes.',
    bg: 'bg-[#FEF7E0] border-[#FBBC05]/35',
    Icon: GoogleWorkspacePremiumIcon,
  },
  {
    title: 'Keep Building in Future Events!',
    copy: 'This is just the beginning—stay curious, keep experimenting, and join us for upcoming GDGoC KCE hackathons, hands-on workshops, study jams, and tech challenges!',
    bg: 'bg-[#E6F4EA] border-[#34A853]/25',
    Icon: GoogleRocketLaunchIcon,
  },
];

export function VoteOfThanksSection() {
  return (
    <section
      id="vote-of-thanks"
      className="relative z-10 py-12 sm:py-20 bg-[#FFFFFF] border-t border-[#E8EAED] scroll-mt-16"
    >
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="rounded-2xl sm:rounded-3xl bg-white border border-[#DADCE0] shadow-lg p-5 sm:p-7 md:p-10 relative overflow-hidden"
        >
          {/* Animated 4-Color Google Gradient Shimmer Bar */}
          <motion.div
            aria-hidden="true"
            animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
            className="absolute top-0 inset-x-0 h-1.5"
            style={{
              backgroundImage:
                'linear-gradient(90deg, #4285F4, #EA4335, #FBBC05, #34A853, #4285F4)',
              backgroundSize: '200% 100%',
            }}
          />

          {/* Subtle Floating 4-Color GDG Sparkles in Corners (Hidden on narrow mobile to avoid overlap) */}
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, -6, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:block pointer-events-none absolute top-7 right-7 opacity-35"
          >
            <GeminiSparkleIcon className="w-7 h-7" color="#4285F4" />
          </motion.div>
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, 5, 0], rotate: [0, -12, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:block pointer-events-none absolute top-16 left-6 opacity-30"
          >
            <GeminiSparkleIcon className="w-5 h-5" color="#FBBC05" />
          </motion.div>
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:block pointer-events-none absolute bottom-24 right-6 opacity-25"
          >
            <GeminiSparkleIcon className="w-5 h-5" color="#34A853" />
          </motion.div>

          <div className="relative z-10 space-y-8">
            {/* Header & Gratitude Copy */}
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FCE8E6] border border-[#EA4335]/25 text-[#C5221F] text-[11px] font-semibold uppercase tracking-wider">
                <motion.span
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex items-center"
                >
                  <GoogleHeartSparkleIcon className="w-4 h-4 shrink-0" />
                </motion.span>
                <span>VOTE OF THANKS &bull; GDGoC KCE</span>
              </div>

              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#202124]">
                Thank You for Making TechXmas 2026 Unforgettable!
              </h2>

              <p className="text-sm sm:text-base text-[#3C4043] leading-relaxed">
                On behalf of Google Developer Groups on Campus (GDGoC KCE) at Karpagam College of
                Engineering, we extend our heartfelt gratitude to every participant, finalist squad,
                faculty mentor, and organizer who brought boundless creativity and festive spirit to
                TechXmas 2026. From intense Round 1 problem-solving to imaginative Round 2 AI
                creations powered by Gemini Nano Banana, your enthusiasm turned this event into a
                true celebration of student innovation.
              </p>
            </div>

            {/* 3 Staggered Gratitude & Encouragement Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PILLARS.map((pillar, idx) => {
                const Icon = pillar.Icon;
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: idx * 0.08, ease: 'easeOut' }}
                    whileHover={{ y: -4 }}
                    className="rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] hover:border-[#DADCE0] hover:shadow-sm transition-all p-5 space-y-3"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center ${pillar.bg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#202124]">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                      {pillar.copy}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* Interactive Future Events Call-to-Action Banner */}
            <div className="bg-[#F8F9FA] border border-[#E8EAED] rounded-2xl p-5 flex flex-col lg:flex-row items-center justify-between gap-4">
              <div className="text-center lg:text-left space-y-1 max-w-xl">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#202124]">
                  Ready for our next developer adventure?
                </h3>
                <p className="text-xs sm:text-sm text-[#5F6368]">
                  Join the GDGoC KCE community to get first access to upcoming workshops,
                  hackathons, and campus tech events.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full lg:w-auto shrink-0">
                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white rounded-full px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold shadow-sm hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] focus-visible:ring-offset-2 text-center"
                >
                  <GoogleGroupsIcon className="w-4 h-4 shrink-0" color="#FFFFFF" />
                  <span>Join Future Events Community</span>
                  <GoogleArrowForwardIcon className="w-4 h-4 shrink-0" />
                </a>

                <button
                  type="button"
                  onClick={triggerReplayConfetti}
                  className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#F1F3F4] text-[#202124] border border-[#DADCE0] hover:border-[#4285F4] rounded-full px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                >
                  <GeminiSparkleIcon className="w-4 h-4 shrink-0" color="#FBBC05" />
                  <span>Celebrate Finale</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

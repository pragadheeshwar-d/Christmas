import { motion } from 'framer-motion';
import { Calendar, ArrowRight } from 'lucide-react';
import { useCmsPublic } from '../hooks/useCmsPublic';
import { useFrostNavigation } from '../contexts/TransitionContext';
import { GoogleColorBar } from '../components/FestiveDecorations';

const STAGE_COLORS = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];

export function SchedulePage() {
  const { data } = useCmsPublic();
  const { navigateWithFrost } = useFrostNavigation();
  const cmsSchedule = data?.schedule;
  const items = (cmsSchedule ?? []).map((s) => ({
    title: s.title,
    subtitle: `${s.dateLabel}${s.timeLabel ? ` • ${s.timeLabel}` : ''}`,
  }));

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="frost-card w-full rounded-3xl overflow-hidden"
      >
        <GoogleColorBar />
        <div className="p-8 sm:p-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-[#4285F4]" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Event Schedule
            </h1>
          </div>
          <p className="text-slate-600 text-sm sm:text-base mb-8">
            Stay updated with the important milestones of GDGoC KCE × Christmas Tech Quest 2026.
          </p>

          <div className="space-y-3.5">
            {items.map((item, idx) => {
              const color = STAGE_COLORS[idx % STAGE_COLORS.length];
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  whileHover={{ x: 4 }}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4 rounded-2xl bg-white border border-sky-200/80 shadow-xs"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white font-extrabold text-sm shadow-xs"
                    style={{ backgroundColor: color }}
                  >
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color }}
                    >
                      Stage {idx + 1}
                    </div>
                    <div className="text-base sm:text-lg font-bold text-slate-900">{item.title}</div>
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-600 bg-sky-50 px-3 py-1.5 rounded-full border border-sky-100 self-start sm:self-center">
                    {item.subtitle}
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8">
            <motion.button
              type="button"
              onClick={() => navigateWithFrost('/register')}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className="crimson-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm cursor-pointer"
            >
              <span>Register Your Team</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

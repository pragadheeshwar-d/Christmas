import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import { useCmsPublic } from '../hooks/useCmsPublic';
import { useFrostNavigation } from '../contexts/TransitionContext';
import { GoogleColorBar } from '../components/FestiveDecorations';

export function RulesPage() {
  const { data } = useCmsPublic();
  const { navigateWithFrost } = useFrostNavigation();
  const rules = (data?.rules ?? []).map((r) => r.content);

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 py-12">
      <motion.div
        initial={{ opacity: 0, x: -48 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 18 }}
        className="frost-card w-full rounded-3xl overflow-hidden"
      >
        <GoogleColorBar />
        <div className="p-8 sm:p-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#D92626]" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Rules &amp; Regulations
            </h1>
          </div>
          <p className="text-slate-600 text-sm sm:text-base mb-8">
            Please read all rules carefully before registering your team for the Christmas Tech Quest 2026.
          </p>

          <ul className="space-y-3">
            {rules.map((rule, idx) => (
              <motion.li
                key={rule}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -24 : 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 110, damping: 18, delay: idx * 0.04 }}
                className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-sky-200/80 text-slate-700 text-sm sm:text-base shadow-xs"
              >
                <CheckCircle2 className="w-5 h-5 text-[#34A853] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 mr-1.5">{idx + 1}.</strong>
                  {rule}
                </span>
              </motion.li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3.5">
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
            <Link
              to="/instructions"
              className="ice-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition"
            >
              <span>How to Participate</span>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

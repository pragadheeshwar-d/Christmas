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
        className="gdg-card w-full rounded-3xl overflow-hidden"
      >
        <GoogleColorBar />
        <div className="p-8 sm:p-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-[#F8D8D8] border border-[#1E1E1E] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#EA4335]" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1E1E]">
              Rules &amp; Regulations
            </h1>
          </div>
          <p className="text-[#434343] text-sm sm:text-base mb-8">
            Please read all rules carefully before registering your team for TechXmas 2026 by GDGoC KCE.
          </p>

          <ul className="space-y-3">
            {rules.map((rule, idx) => (
              <motion.li
                key={rule}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                className="flex items-start gap-3 p-4 rounded-2xl bg-[#F0F0F0]/60 border border-[#1E1E1E]/30 text-[#1E1E1E] text-sm sm:text-base"
              >
                <CheckCircle2 className="w-5 h-5 text-[#34A853] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#1E1E1E] mr-1.5">{idx + 1}.</strong>
                  {rule}
                </span>
              </motion.li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <motion.button
              type="button"
              onClick={() => navigateWithFrost('/register')}
              whileTap={{ scale: 0.97 }}
              className="gdg-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm cursor-pointer"
            >
              <span>Register Your Team</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <Link
              to="/instructions"
              className="gdg-btn-secondary inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition"
            >
              <span>How to Participate</span>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

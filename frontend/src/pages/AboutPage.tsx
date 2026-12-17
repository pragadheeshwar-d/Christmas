import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Trees, Users, ArrowRight, Sparkles } from 'lucide-react';
import { useCmsPublic } from '../hooks/useCmsPublic';
import { useFrostNavigation } from '../contexts/TransitionContext';
import { GoogleColorBar } from '../components/FestiveDecorations';

export function AboutPage() {
  const { data } = useCmsPublic();
  const { navigateWithFrost } = useFrostNavigation();
  const about = data?.sections?.about;

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 py-12">
      <motion.div
        initial={{ opacity: 0, x: -48 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 18 }}
        className="frost-card w-full rounded-3xl overflow-hidden relative"
      >
        <GoogleColorBar />
        <div className="p-8 sm:p-12 relative">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#4285F4]" />
            <span>TechXmas 2026 · by GDGoC KCE</span>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center">
              <Star className="w-5 h-5 text-[#EA4335] fill-[#EA4335]" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              {about?.heading ?? 'About the Event'}
            </h1>
          </div>

          <div className="space-y-4 text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
            <p>
              {about?.intro ??
                'TechXmas 2026 by GDGoC KCE — Help Santa and Save Christmas — is an exciting team-based competition designed to bring students together through knowledge, teamwork, and creativity.'}
            </p>
            <p>
              {about?.description ??
                'Form a team of three, participate in interesting quiz challenges, and showcase your knowledge while enjoying the Christmas spirit.'}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <motion.button
              type="button"
              onClick={() => navigateWithFrost('/register')}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className="crimson-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>Register Your Team</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <Link
              to="/rules"
              className="ice-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition"
            >
              <span>View Rules &amp; Regulations</span>
            </Link>
          </div>

          <Trees
            aria-hidden="true"
            className="w-28 h-28 text-[#34A853]/12 absolute bottom-4 right-6 pointer-events-none"
          />
        </div>
      </motion.div>
    </div>
  );
}

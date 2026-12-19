import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Lock, Mail, Sparkles } from 'lucide-react';
import { GoogleColorBar, HollyCornerAccent } from './FestiveDecorations';

export function QuizPortalCard() {
  return (
    <motion.div
      id="quiz-portal"
      initial={{ opacity: 0, x: 45 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="gdg-card rounded-3xl overflow-hidden relative scroll-mt-24"
    >
      <GoogleColorBar />
      <HollyCornerAccent className="absolute top-3 right-3 z-10" />

      <div className="p-6 sm:p-8 lg:p-10 space-y-6">
        {/* Registration Closed Status Pill */}
        <div className="pr-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8D8D8] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-[11px] font-bold uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5 text-[#EA4335] shrink-0" />
            <span>Registration Closed &bull; Sat, Dec 19 &bull; 11:59 PM</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1E1E] leading-tight">
            Round 1 Quiz Portal
          </h2>

          <p className="text-sm text-[#434343] leading-relaxed">
            Team registration for <strong className="text-[#1E1E1E]">TechXmas 2026</strong> has
            closed. Registered 3-member squads can now proceed directly to the Round 1 Online
            Qualifier portal.
          </p>
        </div>

        {/* Key Round Info Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#C3ECF6]/60 border-[1.5px] border-[#1E1E1E] p-3.5">
            <div className="inline-flex items-center gap-1.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#1E1E1E]/80">
              <Calendar className="w-3.5 h-3.5 text-[#4285F4]" />
              <span>Round 1 · Online</span>
            </div>
            <div className="font-display font-extrabold text-sm text-[#1E1E1E] mt-1">
              Sun, Dec 20, 2026
            </div>
          </div>

          <div className="rounded-2xl bg-[#CCF6C5]/70 border-[1.5px] border-[#1E1E1E] p-3.5">
            <div className="inline-flex items-center gap-1.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#1E1E1E]/80">
              <Sparkles className="w-3.5 h-3.5 text-[#34A853]" />
              <span>Round 2 · Finale</span>
            </div>
            <div className="font-display font-extrabold text-sm text-[#1E1E1E] mt-1">
              Wed, Dec 23, 2026
            </div>
          </div>
        </div>

        {/* Prominent Primary CTA to Quiz Portal */}
        <Link
          to="/quiz"
          className="gdg-btn-primary w-full py-4 px-6 rounded-full font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <span>Enter the Quiz Portal</span>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </Link>

        <div className="pt-3 border-t border-[#1E1E1E]/15 flex items-center justify-center gap-1.5 text-xs text-[#434343]">
          <Mail className="w-3.5 h-3.5 text-[#4285F4] shrink-0" />
          <span>Support:</span>
          <a
            href="mailto:gdgoc@kce.ac.in"
            className="font-bold text-[#4285F4] hover:underline"
          >
            gdgoc@kce.ac.in
          </a>
        </div>
      </div>
    </motion.div>
  );
}

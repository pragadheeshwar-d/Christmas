import { motion } from 'framer-motion';
import { ArrowRight, Mail, Sparkles } from 'lucide-react';
import { GoogleColorBar, HollyCornerAccent } from './FestiveDecorations';
import { CountdownState, RegistrationCountdown } from './RegistrationCountdown';
import { ROUND2_PORTAL_URL } from '../utils/round2PortalState';

export const QUIZ_PORTAL_URL = ROUND2_PORTAL_URL;

export function QuizPortalCard({ countdown }: { countdown: CountdownState }) {
  return (
    <motion.div
      id="round2-portal-card"
      initial={{ opacity: 0, x: 45 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="gdg-card rounded-3xl overflow-hidden relative scroll-mt-24"
    >
      <GoogleColorBar />
      <HollyCornerAccent className="absolute top-3 right-3 z-10" />

      <div className="p-5 sm:p-6 lg:p-7 space-y-4 sm:space-y-5">
        {/* Round 2 Online Finale Status Pill & Title */}
        <div className="pr-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F0FE] border border-[#1E1E1E] text-[#1967D2] font-mono-code text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#4285F4] shrink-0" />
            <span>Round 2 Online Finale &bull; Fri, Dec 25</span>
          </div>

          <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#1E1E1E] leading-tight">
            Round 2 Submission Portal
          </h2>

          <p className="text-sm text-[#434343] leading-snug">
            Shortlisted Top 20 squads for <strong className="text-[#1E1E1E]">TechXmas 2026 &middot; by GDGoC KCE</strong> can submit their Gemini Nano Banana generated image and exact prompt via the Submission Portal.
          </p>
        </div>

        {/* Prominent Round 2 Countdown Timer */}
        <RegistrationCountdown countdown={countdown} />

        {/* Large Centered Primary CTA to Live Round 2 Portal */}
        <a
          href={ROUND2_PORTAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="gdg-btn-primary w-full py-3.5 px-6 rounded-full font-extrabold text-base sm:text-lg inline-flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <span>Submit Image &amp; Prompt</span>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </a>

        <div className="pt-2.5 border-t border-[#1E1E1E]/15 flex items-center justify-center gap-1.5 text-xs text-[#434343]">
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

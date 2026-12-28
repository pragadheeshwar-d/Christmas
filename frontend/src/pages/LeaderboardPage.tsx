import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, MessageCircle } from 'lucide-react';
import { GoogleColorBar } from '../components/FestiveDecorations';
import { WHATSAPP_GROUP_URL } from '../utils/round2PortalState';

export function LeaderboardPage() {
  const navigate = useNavigate();

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F8F9FA] min-h-[75vh] flex items-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-2xl mx-auto w-full bg-white border border-[#DADCE0] rounded-3xl shadow-lg overflow-hidden"
      >
        <GoogleColorBar />
        <div className="p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#FEF7E0] border border-[#FBBC05]/60 flex items-center justify-center mx-auto text-[#B06000]">
            <Clock className="w-8 h-8" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FEF7E0] border border-[#FBBC05]/60 text-[#B06000] text-xs font-extrabold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#FBBC05] animate-pulse shrink-0" />
            <span>TECHXMAS 2026 &bull; RESULTS PENDING</span>
          </div>

          <div className="space-y-2.5">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#202124]">
              Results Will Be Available Soon
            </h1>
            <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed max-w-md mx-auto">
              Thank you to all participating squads! The official TechXmas 2026 leaderboard and
              winning showcase will be published here shortly.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                navigate('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Back to Home</span>
            </button>
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E6F4EA] hover:bg-emerald-100 text-[#137333] font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp Updates</span>
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

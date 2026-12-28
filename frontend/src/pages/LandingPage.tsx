import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Clock, MessageCircle, Sparkles, Trophy } from 'lucide-react';
import {
  FairyLightGarland,
  GdgBracketMark,
  GoogleColorBar,
  SnowWaveDivider,
} from '../components/FestiveDecorations';
import { WHATSAPP_GROUP_URL } from '../utils/round2PortalState';

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div id="top" className="relative overflow-x-clip">
      {/* ============================================================
          EVENT CONCLUDED HERO — RESULTS WILL BE AVAILABLE SOON
         ============================================================ */}
      <section className="relative bg-[radial-gradient(ellipse_at_top,_#EA4335_0%,_#D93025_55%,_#B31412_100%)] text-white pb-20 sm:pb-24 overflow-visible">
        <FairyLightGarland />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 25%, rgba(255, 212, 39, 0.16), transparent 44%), radial-gradient(circle at 80% 78%, rgba(255, 255, 255, 0.12), transparent 44%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT COLUMN */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-center lg:text-left space-y-5"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-[#DADCE0] shadow-sm text-xs sm:text-sm font-semibold max-w-full">
                <GdgBracketMark className="w-6 h-3" outlined />
                <span className="text-[#202124] truncate">
                  Google Developer Group <span className="text-[#1A73E8]">on Campus &bull; KCE</span>
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.05] text-white">
                    TechXmas <span className="text-[#FFE7A5]">2026</span>
                  </h1>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE7A5] text-[#202124] text-[11px] font-extrabold uppercase tracking-wider shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 text-[#B06000]" />
                    <span>EVENT CONCLUDED</span>
                  </span>
                </div>

                <p className="text-2xl sm:text-3xl font-script text-[#FFE7A5] tracking-wide">
                  Help Santa and Save Christmas
                </p>
              </div>

              <p className="text-white/95 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
                Thank you to every squad that participated in TechXmas 2026! Final evaluations are
                being finalized. <strong>Official results will be available soon.</strong>
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#F8F9FA] text-[#202124] shadow-md font-bold text-sm hover:-translate-y-0.5 transition-all"
                >
                  <MessageCircle className="w-4 h-4 text-[#34A853] shrink-0" />
                  <span>Join WhatsApp for Updates</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/verify');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/60 backdrop-blur-xs font-bold text-sm hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <Award className="w-4 h-4 shrink-0" />
                  <span>Verify Certificates</span>
                </button>
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Results Will Be Available Soon Card */}
            <motion.div
              id="results-status"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 w-full max-w-xl mx-auto lg:max-w-none scroll-mt-24"
            >
              <div className="bg-white border border-[#DADCE0] rounded-2xl shadow-2xl overflow-hidden text-[#202124]">
                <GoogleColorBar />

                <div className="p-6 sm:p-8 text-center space-y-5">
                  <div className="w-16 h-16 rounded-2xl bg-[#FEF7E0] border border-[#FBBC05]/60 flex items-center justify-center mx-auto text-[#B06000]">
                    <Clock className="w-8 h-8" />
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF7E0] border border-[#FBBC05]/60 text-[#B06000] text-[11px] font-extrabold uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-[#FBBC05] animate-pulse shrink-0" />
                    <span>ANNOUNCEMENT PENDING</span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124]">
                      Results Will Be Available Soon
                    </h2>
                    <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed max-w-md mx-auto">
                      The TechXmas 2026 final results, team rankings, and winning artwork gallery
                      will be published here shortly. Please check back soon!
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#4285F4] p-3 text-center">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                        EVENT
                      </div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1">
                        Concluded
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#FBBC05] p-3 text-center">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                        RESULTS
                      </div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#B06000] mt-1">
                        Coming Soon
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#34A853] p-3 text-center">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                        SUPPORT
                      </div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#202124] mt-1 truncate">
                        gdgoc@kce.ac.in
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <SnowWaveDivider fill="#FFFFFF" />
        </div>
      </section>

      {/* ============================================================
          RESULTS & CERTIFICATES NOTICE
         ============================================================ */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden">
            <GoogleColorBar />
            <div className="p-6 sm:p-10 text-center space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-[#E8F0FE] border border-[#4285F4]/30 flex items-center justify-center mx-auto text-[#1A73E8]">
                <Trophy className="w-6 h-6" />
              </div>
              <div className="space-y-2 max-w-xl mx-auto">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124]">
                  Stay Tuned for the Official Standings
                </h2>
                <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
                  Rankings, team scores, and the full gallery of winning Gemini Nano Banana
                  creations will be revealed here soon. For any queries, reach out to{' '}
                  <a
                    href="mailto:gdgoc@kce.ac.in"
                    className="font-semibold text-[#1A73E8] hover:underline"
                  >
                    gdgoc@kce.ac.in
                  </a>
                  .
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34A853] hover:bg-[#2B8E44] text-white font-semibold text-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Join Official WhatsApp Group</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/verify');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <span>Verify Certificate</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

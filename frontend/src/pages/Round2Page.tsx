import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  MessageCircle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { FairyLightGarland, GoogleColorBar } from '../components/FestiveDecorations';
import { LushGreenTree, RealisticWavingSanta } from '../components/Round2FullscreenModal';
import {
  ROUND2_END_MS,
  ROUND2_START_MS,
  WHATSAPP_GROUP_URL,
} from '../utils/round2PortalState';

function getRound2State() {
  const now = Date.now();
  const isLive = now >= ROUND2_START_MS && now <= ROUND2_END_MS;
  const target = isLive ? ROUND2_END_MS : ROUND2_START_MS;
  const diff = Math.max(0, target - now);
  return {
    isLive,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hrs: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

const RULES = [
  {
    num: '01',
    accent: 'border-t-[#4285F4]',
    badge: 'bg-[#E8F0FE] text-[#1A73E8]',
    icon: Sparkles,
    title: 'Gemini Nano Banana Only (Mandatory Platform)',
    desc: 'All entries MUST be generated exclusively using Nano Banana inside Google Gemini. Images created with any other external AI generator or manual photo-editing software are strictly disqualified.',
  },
  {
    num: '02',
    accent: 'border-t-[#EA4335]',
    badge: 'bg-red-50 text-[#EA4335]',
    icon: CheckCircle2,
    title: 'Christmas × TechXmas Theme & Creativity',
    desc: "Unleash your creativity! Your artwork must capture the Christmas festive spirit blended with TechXmas / Google Developer creativity (e.g., Santa's tech workshop, festive developer world, holiday innovation).",
  },
  {
    num: '03',
    accent: 'border-t-[#FBBC05]',
    badge: 'bg-amber-50 text-amber-800',
    icon: FileText,
    title: 'Mandatory Prompt Paste & All-Member Submission',
    desc: 'Participants must paste and submit the exact prompt used in Gemini (Nano Banana) alongside their final image for authenticity verification. Once a squad finalizes its best image, all members of the shortlisted team must submit the finalized image and exact prompt within the Dec 25, 12:00 AM – 11:59 PM IST window.',
  },
  {
    num: '04',
    accent: 'border-t-[#34A853]',
    badge: 'bg-[#E6F4EA] text-[#137333]',
    icon: Trophy,
    title: 'Official Winners Announcement',
    desc: 'Winning squads and standout creations will be officially announced and showcased directly on this TechXmas 2026 (gdg-christmas.vercel.app) website.',
  },
];

export function Round2Page() {
  const [r2, setR2] = useState(getRound2State);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const id = window.setInterval(() => setR2(getRound2State()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_top,_#FFFFFF_0%,_#F4F8FF_55%,_#F8F9FA_100%)] text-[#202124] overflow-hidden">
      <FairyLightGarland />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 space-y-12">
        {/* Back to Home */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#DADCE0] text-xs sm:text-sm font-semibold text-[#202124] hover:bg-[#F8F9FA] shadow-2xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Top Section: Live Running Finale Timer Framed by Green Tree & Red Santa */}
        <div className="flex flex-col items-center gap-6">
          {/* Mobile flanking */}
          <div className="flex lg:hidden items-end justify-center gap-6">
            <LushGreenTree compact />
            <RealisticWavingSanta compact />
          </div>

          <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10">
            <div className="hidden lg:flex items-center justify-center shrink-0">
              <LushGreenTree />
            </div>

            <div className="w-full max-w-2xl bg-white border border-[#DADCE0] shadow-xl rounded-3xl overflow-hidden">
              <GoogleColorBar />
              <div className="p-6 sm:p-8 text-center space-y-5">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8F0FE] text-[#1A73E8] text-xs sm:text-sm font-extrabold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" />
                  <span>FRI, DEC 25, 2026 &bull; 12:00 AM &ndash; 11:59 PM IST</span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124]">
                  {r2.isLive ? 'Round 2 Online Finale is Live' : 'Round 2 Online Finale Countdown'}
                </h1>

                <div className="grid grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { label: 'DAYS', val: r2.days, accent: 'border-t-[#4285F4]' },
                    { label: 'HRS', val: r2.hrs, accent: 'border-t-[#EA4335]' },
                    { label: 'MIN', val: r2.mins, accent: 'border-t-[#FBBC05]' },
                    { label: 'SEC', val: r2.secs, accent: 'border-t-[#34A853]' },
                  ].map((u) => (
                    <div
                      key={u.label}
                      className={`p-3 sm:p-5 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 ${u.accent}`}
                    >
                      <div className="text-3xl sm:text-5xl font-extrabold font-mono text-[#202124] tabular-nums leading-none">
                        {String(u.val).padStart(2, '0')}
                      </div>
                      <div className="text-[11px] sm:text-xs font-bold text-[#5F6368] mt-2">
                        {u.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="hidden lg:flex items-center justify-center shrink-0">
              <RealisticWavingSanta />
            </div>
          </div>
        </div>

        {/* Below Timer: Round 2 Online Grand Finale — Rules & Creative Guidelines */}
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-xs font-extrabold uppercase tracking-wider">
              Official Guidelines
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124]">
              Round 2 Online Grand Finale &mdash; Rules &amp; Creative Guidelines
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {RULES.map((rule, idx) => {
              const Icon = rule.icon;
              return (
                <motion.div
                  key={rule.num}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                  className={`bg-white border border-[#DADCE0] border-t-4 ${rule.accent} rounded-2xl p-6 shadow-xs hover:-translate-y-1 transition-transform duration-200 space-y-3`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${rule.badge}`}>
                      Rule {rule.num}
                    </span>
                    <Icon className="w-5 h-5 text-[#5F6368]" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#202124]">{rule.title}</h3>
                  <p className="text-sm text-[#5F6368] leading-relaxed">{rule.desc}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Official WhatsApp Group Action Banner */}
          <div className="bg-white border border-[#DADCE0] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E6F4EA] text-[#137333] flex items-center justify-center shrink-0">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#202124]">
                  Official Round 2 WhatsApp Group
                </h3>
                <p className="text-sm text-[#5F6368] mt-0.5">
                  Join the Official Round 2 WhatsApp Group for live prompt drops, portal link activation, and winner announcements.
                </p>
              </div>
            </div>
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-6 rounded-xl bg-[#34A853] hover:bg-[#2B8E44] text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Join WhatsApp Group</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

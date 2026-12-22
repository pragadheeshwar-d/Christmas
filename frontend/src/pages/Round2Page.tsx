import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Sparkles } from 'lucide-react';
import { GoogleColorBar } from '../components/FestiveDecorations';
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
    badgeCls: 'bg-[#4285F4] text-white',
    title: 'Gemini Nano Banana Only (Mandatory Platform)',
    desc: 'All entries must be generated exclusively using Nano Banana inside Google Gemini; external AI tools or manual edits are disqualified.',
  },
  {
    num: '02',
    badgeCls: 'bg-[#EA4335] text-white',
    title: 'Christmas × TechXmas Creative Theme',
    desc: 'Blend festive Christmas cheer with Google Developer and TechXmas creativity in your artwork.',
  },
  {
    num: '03',
    badgeCls: 'bg-[#FBBC05] text-[#202124]',
    title: 'Mandatory Prompt Paste & All-Member Upload',
    desc: "Paste the exact Gemini prompt used and ensure every squad member uploads the team's best image on Dec 25 (12:00 AM – 11:59 PM IST).",
  },
  {
    num: '04',
    badgeCls: 'bg-[#34A853] text-white',
    title: 'Official Winners Showcase',
    desc: 'Winning squads and top creations will be officially announced and featured right here on this TechXmas 2026 website.',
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
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_top,_#EA4335_0%,_#C5221F_100%)] text-[#202124] overflow-hidden">
      <GoogleColorBar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 space-y-6">
        {/* Top Row: Back to Home */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#202124] text-xs sm:text-sm font-semibold hover:bg-[#F8F9FA] shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Compact Top Countdown Card */}
        <div className="max-w-xl mx-auto bg-white border border-[#DADCE0] shadow-xl rounded-2xl overflow-hidden">
          <GoogleColorBar />
          <div className="p-4 sm:p-5 text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F0FE] text-[#1A73E8] text-[11px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {r2.isLive
                  ? 'ROUND 2 LIVE NOW • ENDS 11:59 PM IST'
                  : 'FRI, DEC 25, 2026 • 12:00 AM – 11:59 PM IST'}
              </span>
            </div>

            <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#202124]">
              Round 2 Online Finale Countdown
            </h1>

            <div className="grid grid-cols-4 gap-2.5">
              {[
                { label: 'DAYS', val: r2.days, accent: 'border-t-[#4285F4]' },
                { label: 'HRS', val: r2.hrs, accent: 'border-t-[#EA4335]' },
                { label: 'MIN', val: r2.mins, accent: 'border-t-[#FBBC05]' },
                { label: 'SEC', val: r2.secs, accent: 'border-t-[#34A853]' },
              ].map((u) => (
                <div
                  key={u.label}
                  className={`py-2 px-2 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 ${u.accent}`}
                >
                  <div className="text-xl sm:text-2xl font-extrabold font-mono text-[#202124] tabular-nums leading-tight">
                    {String(u.val).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] font-bold text-[#5F6368] mt-0.5">{u.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Neat Line-by-Line Rules Card */}
        <div className="max-w-3xl mx-auto rounded-2xl bg-white shadow-xl border border-[#DADCE0] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E8EAED]">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#202124]">
              Round 2 Online Grand Finale &mdash; Rules &amp; Creative Guidelines
            </h2>
          </div>

          <div className="divide-y divide-[#E8EAED]">
            {RULES.map((rule) => (
              <div key={rule.num} className="px-6 py-4 flex items-start gap-4">
                <span
                  className={`w-8 h-8 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${rule.badgeCls}`}
                >
                  {rule.num}
                </span>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm sm:text-[15px] font-bold text-[#202124] leading-snug">
                    {rule.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[#5F6368] leading-snug">{rule.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Official Round 2 WhatsApp Group Bar */}
          <div className="px-6 py-4 bg-[#F8F9FA] border-t border-[#E8EAED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-bold text-[#202124]">
              Official Round 2 WhatsApp Group
            </span>
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-5 rounded-xl bg-[#34A853] hover:bg-[#2B8E44] text-white font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 shrink-0"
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

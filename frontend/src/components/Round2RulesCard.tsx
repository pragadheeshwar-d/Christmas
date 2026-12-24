import { ArrowRight, MessageCircle } from 'lucide-react';
import { GoogleColorBar } from './FestiveDecorations';
import { ROUND2_PORTAL_URL, WHATSAPP_GROUP_URL } from '../utils/round2PortalState';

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

export function Round2RulesCard({ className = 'max-w-4xl mx-auto' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-2xl bg-white border border-[#DADCE0] shadow-lg overflow-hidden`}
    >
      <GoogleColorBar />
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

      <div className="px-6 py-4 bg-[#F8F9FA] border-t border-[#E8EAED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs sm:text-sm font-bold text-[#202124]">
          Official Round 2 Submission Portal &amp; WhatsApp Group
        </span>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={ROUND2_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="h-10 px-5 rounded-xl bg-[#4285F4] hover:bg-[#1A73E8] text-white font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 shrink-0"
          >
            <span>Submit Image &amp; Prompt</span>
            <ArrowRight className="w-4 h-4" />
          </a>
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
  );
}

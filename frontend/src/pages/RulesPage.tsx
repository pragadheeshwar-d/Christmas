import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

const RULES = [
  'Each team must consist of exactly three members.',
  'Every team must have a unique team name.',
  'All three members must belong to the same college.',
  'Participants must provide accurate registration details.',
  'Duplicate team names are not permitted.',
  'Teams must follow the announced quiz schedule.',
  'Unfair practices may result in disqualification.',
  "Organizers' decisions will be final.",
];

export function RulesPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12">
      <div className="festive-card w-full rounded-3xl p-8 sm:p-12">
        <div className="flex items-center gap-3 mb-2">
          <ShieldCheck className="w-7 h-7 text-amber-400" />
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-amber-100">
            Rules &amp; Regulations
          </h1>
        </div>
        <p className="text-slate-300 text-sm sm:text-base mb-8">
          Please read all rules carefully before registering your team for the Christmas Quiz 2026.
        </p>

        <ul className="space-y-3.5">
          {RULES.map((rule, idx) => (
            <li
              key={rule}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-amber-500/15 text-slate-200 text-sm sm:text-base"
            >
              <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-amber-200 mr-1.5">{idx + 1}.</strong>
                {rule}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/register"
            className="gold-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition"
          >
            <span>Register Your Team</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/instructions"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-amber-400/35 text-amber-200 hover:bg-white/10 font-semibold text-sm transition"
          >
            <span>How to Participate</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

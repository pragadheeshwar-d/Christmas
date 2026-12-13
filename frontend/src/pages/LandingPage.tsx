import { Link } from 'react-router-dom';
import { Shield, Clock, Users, Award, ArrowRight, Terminal } from 'lucide-react';

export function LandingPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-700/50 text-emerald-300 text-xs font-medium mb-6">
          <Terminal className="w-3.5 h-3.5" />
          <span>Online Qualifier &bull; 30 Questions &bull; 40 Marks &bull; 40 Minutes</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-5">
          Christmas Tech Quest:{' '}
          <span className="bg-gradient-to-r from-emerald-400 to-amber-400 bg-clip-text text-transparent">
            Operation Save Christmas
          </span>
        </h1>
        <p className="text-slate-300 text-lg leading-relaxed mb-8">
          Assemble your 2–3 member squad, crack programming, logic, debugging, and technology challenges,
          and race for a spot in the Top 10 shortlisted teams.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-950/50 transition"
          >
            <span>Register Your Team</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-100 font-semibold transition"
          >
            <span>Captain / Admin Login</span>
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-16">
        {[
          {
            icon: Users,
            title: 'Teams of 2–3',
            desc: 'One authorized captain login per team with unique team registration ID.',
          },
          {
            icon: Clock,
            title: '40-Min Timed Exam',
            desc: 'Server-authoritative timer with automatic answer saving and auto-submit.',
          },
          {
            icon: Shield,
            title: 'Fair & Transparent',
            desc: 'Randomized questions & options, plus transparent browser activity logging.',
          },
          {
            icon: Award,
            title: 'Top 10 Shortlist',
            desc: 'Deterministic server-side ranking with debugging tie-breaker support.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="p-5 rounded-2xl bg-[#0b1326] border border-slate-800/90 hover:border-emerald-800/60 transition"
          >
            <item.icon className="w-6 h-6 text-amber-400 mb-3" />
            <h3 className="font-semibold text-white mb-1">{item.title}</h3>
            <p className="text-sm text-slate-400">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

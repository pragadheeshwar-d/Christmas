import { Link } from 'react-router-dom';
import { Star, Trees, Users, ArrowRight, Sparkles } from 'lucide-react';
import { useCmsPublic } from '../hooks/useCmsPublic';

export function AboutPage() {
  const { data } = useCmsPublic();
  const about = data?.sections?.about;
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12">
      <div className="festive-card w-full rounded-3xl p-8 sm:p-12 relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-400/15 border border-sky-300/45 text-sky-100 text-xs font-medium mb-4">
          <Sparkles className="w-3.5 h-3.5 text-sky-300" />
          <span>Christmas Quiz 2026</span>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <Star className="w-7 h-7 text-red-400 fill-red-400" />
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            {about?.heading ?? 'About the Event'}
          </h1>
        </div>

        <div className="space-y-4 text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
          <p>
            {about?.intro ??
              'The Christmas Quiz is an exciting team-based competition designed to bring students together through knowledge, teamwork, and creativity.'}
          </p>
          <p>
            {about?.description ??
              'Form a team of three, participate in interesting quiz challenges, and showcase your knowledge while enjoying the Christmas spirit.'}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/register"
            className="gold-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition"
          >
            <Users className="w-4 h-4" />
            <span>Register Your Team</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/rules"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-sky-300/45 text-sky-100 hover:bg-white/10 font-semibold text-sm transition"
          >
            <span>View Rules &amp; Regulations</span>
          </Link>
        </div>

        <Trees
          aria-hidden="true"
          className="w-28 h-28 text-emerald-400/15 absolute bottom-4 right-6 pointer-events-none"
        />
      </div>
    </div>
  );
}

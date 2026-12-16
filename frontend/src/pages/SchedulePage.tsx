import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Play, Clock, HelpCircle, CheckCircle2, Trophy } from 'lucide-react';
import { useCmsPublic } from '../hooks/useCmsPublic';

const SCHEDULE_ITEMS = [
  { title: 'Team Registration', subtitle: 'Open Now', icon: Play },
  { title: 'Registration Closing', subtitle: 'Before Quiz Day', icon: Clock },
  { title: 'Quiz Commencement', subtitle: 'Dec 25, 2026 • 4:00 PM (IST)', icon: HelpCircle },
  { title: 'Quiz Completion', subtitle: 'Dec 25, 2026 • 6:00 PM (IST)', icon: CheckCircle2 },
  { title: 'Results Announcement', subtitle: 'Shortly After', icon: Trophy },
];

export function SchedulePage() {
  const { data } = useCmsPublic();
  const cmsSchedule = data?.schedule;
  const items = (cmsSchedule ?? []).map((s) => ({
    title: s.title,
    subtitle: `${s.dateLabel}${s.timeLabel ? ` • ${s.timeLabel}` : ''}`,
    icon: Calendar,
  }));

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12">
      <div className="festive-card w-full rounded-3xl p-8 sm:p-12">
        <div className="flex items-center gap-3 mb-2">
          <Calendar className="w-7 h-7 text-red-400" />
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Event Schedule
          </h1>
        </div>
        <p className="text-slate-300 text-sm sm:text-base mb-8">
          Stay updated with the important activities of the Christmas Quiz.
        </p>

        <div className="space-y-4">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-sky-300/25"
              >
                <div className="w-11 h-11 rounded-full bg-sky-300/25 border border-red-400/50 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-sky-300" />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-semibold uppercase tracking-wider text-sky-300/80">
                    Stage {idx + 1}
                  </div>
                  <div className="text-base sm:text-lg font-semibold text-white">{item.title}</div>
                </div>
                <div className="text-xs sm:text-sm text-slate-300 text-right">{item.subtitle}</div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/register"
            className="gold-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition"
          >
            <span>Register Your Team</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

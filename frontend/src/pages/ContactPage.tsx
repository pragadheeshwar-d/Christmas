import { Mail, Phone, Sparkles } from 'lucide-react';
import { useCmsPublic } from '../hooks/useCmsPublic';

export function ContactPage() {
  const { data } = useCmsPublic();
  const contact = data?.sections?.contact;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12">
      <div className="festive-card w-full rounded-3xl p-8 sm:p-12 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-400/15 border border-sky-300/45 text-sky-100 text-xs font-medium mb-4">
          <Sparkles className="w-3.5 h-3.5 text-sky-300" />
          <span>Organizing Team</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
          We&apos;re Here to Help!
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto mb-8">
          Have questions or need assistance regarding registration or the event? Feel free to contact
          the organizing team.
        </p>

        <div className="grid sm:grid-cols-2 gap-4 text-left">
          <a
            href="mailto:christmasquiz@event.com"
            className="flex items-center gap-4 p-5 rounded-2xl bg-white/5 border border-sky-300/30 hover:border-sky-300/70 transition"
          >
            <div className="w-11 h-11 rounded-xl bg-sky-400/20 border border-sky-300/40 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wider">Email</div>
              <div className="text-sm sm:text-base font-semibold text-sky-100">
                christmasquiz@event.com
              </div>
            </div>
          </a>

          <div className="flex items-center gap-4 p-5 rounded-2xl bg-white/5 border border-sky-300/30">
            <div className="w-11 h-11 rounded-xl bg-sky-400/20 border border-sky-300/40 flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wider">Phone</div>
              <div className="text-sm sm:text-base font-semibold text-sky-100">
                +91 98765 43210
              </div>
            </div>
          </div>
        </div>

        <p className="font-script text-2xl text-sky-300 mt-8">
          Let the Christmas spirit bring out the quiz champion in you!
        </p>
      </div>
    </div>
  );
}

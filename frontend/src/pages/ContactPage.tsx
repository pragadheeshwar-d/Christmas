import { Mail, Phone, Sparkles } from 'lucide-react';

export function ContactPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12">
      <div className="festive-card w-full rounded-3xl p-8 sm:p-12 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/35 text-amber-200 text-xs font-medium mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Organizing Team</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-amber-100 mb-3">
          We&apos;re Here to Help!
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto mb-8">
          Have questions or need assistance regarding registration or the event? Feel free to contact
          the organizing team.
        </p>

        <div className="grid sm:grid-cols-2 gap-4 text-left">
          <a
            href="mailto:christmasquiz@event.com"
            className="flex items-center gap-4 p-5 rounded-2xl bg-white/5 border border-amber-500/25 hover:border-amber-400/60 transition"
          >
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wider">Email</div>
              <div className="text-sm sm:text-base font-semibold text-amber-200">
                christmasquiz@event.com
              </div>
            </div>
          </a>

          <div className="flex items-center gap-4 p-5 rounded-2xl bg-white/5 border border-amber-500/25">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wider">Phone</div>
              <div className="text-sm sm:text-base font-semibold text-amber-200">
                +91 98765 43210
              </div>
            </div>
          </div>
        </div>

        <p className="font-script text-2xl text-amber-300 mt-8">
          Let the Christmas spirit bring out the quiz champion in you!
        </p>
      </div>
    </div>
  );
}

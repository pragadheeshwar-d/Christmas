import { Calendar, Clock, MapPin, Sparkles } from 'lucide-react';

const SNOWFLAKES = [
  { left: '6%', delay: '0s', duration: '11s', size: 'w-1.5 h-1.5' },
  { left: '14%', delay: '2s', duration: '14s', size: 'w-1 h-1' },
  { left: '23%', delay: '4s', duration: '12s', size: 'w-2 h-2' },
  { left: '35%', delay: '1s', duration: '15s', size: 'w-1 h-1' },
  { left: '47%', delay: '3s', duration: '13s', size: 'w-1.5 h-1.5' },
  { left: '58%', delay: '0.5s', duration: '16s', size: 'w-1 h-1' },
  { left: '69%', delay: '2.5s', duration: '11.5s', size: 'w-2 h-2' },
  { left: '79%', delay: '5s', duration: '14s', size: 'w-1.5 h-1.5' },
  { left: '88%', delay: '1.5s', duration: '12.5s', size: 'w-1 h-1' },
  { left: '94%', delay: '3.5s', duration: '13.5s', size: 'w-1.5 h-1.5' },
];

export function LandingPage() {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden bg-transparent">
      {/* Festive Night Sky & Warm Bokeh Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 28%, rgba(245, 158, 11, 0.16), transparent 42%), radial-gradient(circle at 75% 20%, rgba(251, 191, 36, 0.14), transparent 38%), radial-gradient(circle at 50% 85%, rgba(30, 58, 138, 0.32), transparent 55%), linear-gradient(180deg, #060b18 0%, #0b1630 55%, #070d1d 100%)',
        }}
      />

      {/* Subtle Animated Snowfall */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className={`snowflake absolute -top-4 rounded-full bg-white/70 blur-[0.3px] ${flake.size}`}
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          />
        ))}
      </div>

      {/* Main Hero Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12">
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -top-16 -left-16 w-72 h-72 rounded-full bg-amber-500/15 blur-3xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-amber-400/10 blur-3xl pointer-events-none"
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/35 text-amber-200 text-xs font-medium mb-5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Christmas Quiz 2026</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl xl:text-7xl font-black tracking-tight leading-[0.95]">
              <span className="block bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent drop-shadow-[0_4px_18px_rgba(245,158,11,0.35)]">
                Christmas
              </span>
              <span className="block text-slate-100 drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)] mt-1">
                Quiz
              </span>
            </h1>

            <p className="mt-4 text-lg sm:text-xl italic text-amber-100/95 font-medium tracking-wide">
              Test Your Knowledge. Celebrate the Spirit!
            </p>
            <div className="mt-3 h-px w-56 bg-gradient-to-r from-amber-400/70 via-amber-200/40 to-transparent" />

            <p className="mt-5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Celebrate the magic of Christmas with an exciting online quiz competition. Bring your
              teammates together, challenge your knowledge, and enjoy a festive experience filled
              with fun, learning, and friendly competition.
            </p>
          </div>

          {/* Date / Time / Online Event Pill Bar */}
          <div className="relative z-10 mt-10">
            <div className="festive-card rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-amber-500/20">
              <div className="flex items-center gap-3 pt-1 sm:pt-0">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <div className="font-semibold text-white text-sm">Dec 25, 2026</div>
                  <div className="text-xs text-slate-400">Friday</div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 sm:pt-0 sm:pl-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <div className="font-semibold text-white text-sm">4:00 PM – 6:00 PM</div>
                  <div className="text-xs text-slate-400">(IST)</div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 sm:pt-0 sm:pl-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <div className="font-semibold text-white text-sm">Online Event</div>
                  <div className="text-xs text-slate-400">Live Portal</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

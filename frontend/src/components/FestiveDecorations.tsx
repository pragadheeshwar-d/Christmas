import { motion, useReducedMotion } from 'framer-motion';

export function GdgQuizChristmasIcon({ className = '' }: { className?: string }) {
  return (
    <motion.span
      animate={{ rotate: [-5, 5, -5] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      className={`relative inline-flex items-center justify-center w-6 h-6 shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* GDG 4-Color Circular Badge */}
      <svg viewBox="0 0 32 32" className="w-full h-full block">
        <circle cx="16" cy="18" r="11" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="1.8" />
        <path d="M13 14.5L9.5 18L13 21.5" stroke="#EA4335" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M9.5 18L13 21.5" stroke="#4285F4" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M19 14.5L22.5 18L19 21.5" stroke="#34A853" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M22.5 18L19 21.5" stroke="#FBBC05" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        {/* Santa / Christmas Cap on top */}
        <path d="M8 10.5 L16 1.5 L24 10.5 Z" fill="#D92626" stroke="#1E1E1E" strokeWidth="1.3" strokeLinejoin="round" />
        <rect x="7" y="9" width="18" height="3.5" rx="1.75" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="1.2" />
        <circle cx="16" cy="2" r="2.2" fill="#FFFFFF" stroke="#1E1E1E" strokeWidth="1" />
      </svg>
    </motion.span>
  );
}

export function GoogleColorBar({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`google-bar h-1 w-full ${className}`} />;
}

/**
 * Official Google Developer Group bracket icon from the GDG On Campus Brand Guide.
 * - Light backgrounds: outlined in #1E1E1E (Slide 15 top)
 * - Dark (#1E1E1E) backgrounds: borderless full-color (Slide 15 bottom)
 */
export function GdgBracketMark({
  className = 'w-9 h-5',
  outlined = true,
}: {
  className?: string;
  outlined?: boolean;
}) {
  const strokeProps = outlined
    ? { stroke: '#1E1E1E', strokeWidth: 6, strokeLinejoin: 'round' as const }
    : {};

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-8 -8 272 141"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Yellow 600 / #F9AB00 */}
      <path
        fill="#F9AB00"
        {...strokeProps}
        d="M184.315 67.704c13.469-7.736 26.902-15.535 40.417-23.19c12.828-7.269 27.92-.566 30.829 13.578c1.683 8.182-1.97 17.021-9.357 21.326c-24.218 14.113-48.471 28.17-72.845 42.012c-7.544 4.284-15.315 3.496-22.19-1.754c-6.984-5.33-9.185-12.682-7.547-21.239c1.87-6.514 6.15-10.869 11.987-14.127c9.65-5.386 19.145-11.056 28.706-16.606Z"
      />
      {/* Green 500 / #34A853 */}
      <path
        fill="#34A853"
        {...strokeProps}
        d="M194.203 62.079c-13.435-7.796-26.904-15.531-40.292-23.406c-12.709-7.476-14.449-23.898-3.655-33.49c6.244-5.547 15.725-6.804 23.147-2.559c24.332 13.917 48.632 27.893 72.806 42.08c7.482 4.391 10.684 11.516 9.577 20.095c-1.125 8.712-6.39 14.294-14.62 17.155c-6.577 1.638-12.488.108-18.228-3.318c-9.49-5.665-19.148-11.053-28.735-16.557Z"
      />
      {/* Red 500 / #EA4335 */}
      <path
        fill="#EA4335"
        {...strokeProps}
        d="M71.752 56.563c-8.621 4.898-17.247 9.787-25.86 14.7c-5.037 2.874-10.02 5.846-15.083 8.672c-10.203 5.695-22.325 2.357-28.11-7.674c-5.521-9.572-2.348-21.982 7.478-27.718C34.202 30.52 58.289 16.599 82.463 2.833c7.414-4.221 15.106-3.69 21.962 1.357c7.236 5.327 9.605 12.823 7.98 21.61c-1.008 2.127-1.61 4.62-3.12 6.295c-2.454 2.725-5.244 5.334-8.35 7.25c-9.612 5.927-19.44 11.505-29.183 17.218Z"
      />
      {/* Blue 500 / #4285F4 */}
      <path
        fill="#4285F4"
        {...strokeProps}
        d="M61.867 62.057c8.553 5.016 17.1 10.043 25.661 15.045c5.007 2.926 10.072 5.755 15.051 8.726c10.034 5.99 13.205 18.156 7.41 28.181c-5.53 9.568-17.863 13.026-27.744 7.383c-24.157-13.795-48.256-27.693-72.264-41.746C2.618 75.336-.768 68.409.175 59.948c.995-8.931 6.302-14.73 14.725-17.717c2.345-.189 4.805-.915 7.011-.445c3.587.764 7.242 1.875 10.454 3.607c9.939 5.36 19.683 11.082 29.502 16.664Z"
      />
    </svg>
  );
}

/**
 * Official GDG On Campus Horizontal Lockup (Slide 15).
 */
export function GdgocLogo({
  compact = false,
  variant = 'light',
}: {
  compact?: boolean;
  variant?: 'light' | 'dark';
}) {
  const isDark = variant === 'dark';

  return (
    <div className="inline-flex items-center gap-2 sm:gap-3 select-none min-w-0">
      <GdgBracketMark className="w-7 h-3.5 sm:w-10 sm:h-5 shrink-0" outlined={!isDark} />
      <div className="leading-tight min-w-0">
        <div
          className={`hidden min-[460px]:block font-display font-medium text-sm sm:text-[15px] tracking-tight whitespace-nowrap ${
            isDark ? 'text-white' : 'text-[#1E1E1E]'
          }`}
        >
          Google Developer Group
        </div>
        <div
          className={`min-[460px]:hidden font-display font-semibold text-sm tracking-tight whitespace-nowrap ${
            isDark ? 'text-white' : 'text-[#1E1E1E]'
          }`}
        >
          GDGoC{' '}
          <span className={isDark ? 'text-[#57CAFF]' : 'text-[#4285F4]'}>&middot; KCE</span>
        </div>
        {!compact && (
          <div
            className={`hidden min-[460px]:block text-[11px] font-semibold tracking-tight whitespace-nowrap ${
              isDark ? 'text-[#57CAFF]' : 'text-[#4285F4]'
            }`}
          >
            on Campus &middot; KCE
          </div>
        )}
      </div>
    </div>
  );
}

export function HollyCornerAccent({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`w-11 h-11 pointer-events-none select-none opacity-90 ${className}`}
      aria-hidden="true"
    >
      <path d="M12 22 C18 8, 34 10, 32 24 C24 26, 16 26, 12 22 Z" fill="#34A853" stroke="#1E1E1E" strokeWidth="1.5" />
      <path d="M28 12 C44 6, 52 18, 40 28 C32 26, 28 20, 28 12 Z" fill="#5CDB6D" stroke="#1E1E1E" strokeWidth="1.5" />
      <circle cx="31" cy="24" r="4.2" fill="#EA4335" stroke="#1E1E1E" strokeWidth="1.3" />
      <circle cx="38" cy="27" r="3.8" fill="#EA4335" stroke="#1E1E1E" strokeWidth="1.3" />
      <circle cx="34" cy="32" r="3.6" fill="#FF7DAF" stroke="#1E1E1E" strokeWidth="1.3" />
    </svg>
  );
}

export function FairyLightGarland({ className = '' }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  const bulbs = [
    { x: 80, y: 20, color: '#FFD427', delay: 0 },
    { x: 200, y: 27, color: '#EA4335', delay: 0.35 },
    { x: 320, y: 21, color: '#57CAFF', delay: 0.7 },
    { x: 440, y: 27, color: '#5CDB6D', delay: 0.2 },
    { x: 560, y: 21, color: '#F9AB00', delay: 0.55 },
    { x: 680, y: 27, color: '#EA4335', delay: 0.9 },
    { x: 800, y: 21, color: '#4285F4', delay: 0.4 },
    { x: 920, y: 27, color: '#34A853', delay: 0.75 },
    { x: 1040, y: 21, color: '#FFD427', delay: 0.25 },
    { x: 1140, y: 26, color: '#FF7DAF', delay: 0.6 },
  ];

  return (
    <div aria-hidden="true" className={`w-full overflow-hidden pointer-events-none select-none ${className}`}>
      <svg viewBox="0 0 1200 42" preserveAspectRatio="none" className="w-full h-8 sm:h-10 block">
        <path
          d="M0,8 Q150,36 300,14 Q450,36 600,14 Q750,36 900,14 Q1050,36 1200,10"
          fill="none"
          stroke="#34A853"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {bulbs.map((b, i) => (
          <g key={i}>
            <motion.circle
              cx={b.x}
              cy={b.y}
              r={9}
              fill={b.color}
              animate={prefersReduced ? { opacity: 0.25 } : { opacity: [0.15, 0.42, 0.15] }}
              transition={
                prefersReduced
                  ? undefined
                  : { duration: 2.4, repeat: Infinity, delay: b.delay, ease: 'easeInOut' }
              }
            />
            <circle cx={b.x} cy={b.y} r={4.2} fill={b.color} stroke="#1E1E1E" strokeWidth="1" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function SnowWaveDivider({
  fill = '#F0F0F0',
  className = '',
  flip = false,
}: {
  fill?: string;
  className?: string;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none pointer-events-none select-none ${flip ? 'rotate-180' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-14 md:h-16 block"
      >
        <path
          d="M0,42 C240,88 480,10 720,46 C960,82 1200,18 1440,46 L1440,96 L0,96 Z"
          fill={fill}
          fillOpacity="0.4"
        />
        <path
          d="M0,62 C260,20 520,88 800,54 C1040,24 1260,78 1440,48 L1440,96 L0,96 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

export function FloatingChristmasElements({ variant = 'hero' }: { variant?: 'hero' | 'light' }) {
  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none absolute inset-0 overflow-hidden ${
        variant === 'hero' ? 'opacity-25' : 'opacity-20'
      }`}
    >
      <div className="hidden md:block absolute top-16 left-[5%] w-2.5 h-2.5 rounded-full bg-[#57CAFF]" />
      <div className="hidden md:block absolute bottom-28 left-[8%] w-2 h-2 rounded-full bg-[#FFD427]" />
      <div className="hidden lg:block absolute top-20 right-[6%] w-2.5 h-2.5 rounded-full bg-[#5CDB6D]" />
    </div>
  );
}

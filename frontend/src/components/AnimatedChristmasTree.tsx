import { motion } from 'framer-motion';

const TWINKLE_BOKEHS = [
  { top: '10%', left: '50%', size: 38, color: '#FEF08A', delay: 0 },
  { top: '24%', left: '44%', size: 22, color: '#FDE047', delay: 0.4 },
  { top: '28%', left: '57%', size: 20, color: '#FFFFFF', delay: 0.9 },
  { top: '40%', left: '38%', size: 24, color: '#FEF08A', delay: 0.2 },
  { top: '44%', left: '52%', size: 22, color: '#38BDF8', delay: 0.7 },
  { top: '46%', left: '63%', size: 24, color: '#F59E0B', delay: 1.1 },
  { top: '58%', left: '34%', size: 26, color: '#FEF08A', delay: 0.5 },
  { top: '61%', left: '48%', size: 22, color: '#FFFFFF', delay: 0.15 },
  { top: '63%', left: '62%', size: 26, color: '#FDE047', delay: 0.85 },
  { top: '74%', left: '40%', size: 24, color: '#F59E0B', delay: 0.35 },
  { top: '76%', left: '58%', size: 24, color: '#FEF08A', delay: 0.95 },
];

export function AnimatedChristmasTree({
  size = 'hero',
}: {
  size?: 'hero' | 'compact';
}) {
  if (size === 'compact') {
    return (
      <div className="relative w-12 h-12 rounded-2xl overflow-hidden border-2 border-[#FEF08A]/70 shadow-md shrink-0">
        <img
          src="/images/christmas-tree-realistic.jpg"
          alt="Christmas tree"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="relative w-64 sm:w-80 mx-auto lg:mx-0 select-none">
      {/* Warm Golden Ambient Halo */}
      <motion.div
        animate={{ opacity: [0.45, 0.75, 0.45], scale: [0.97, 1.04, 0.97] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#F59E0B]/35 via-[#FEF08A]/20 to-sky-300/25 blur-2xl"
      />

      {/* Photorealistic Tree Container */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-white/30 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.55)] bg-[#7F1D1D]">
        <img
          src="/images/christmas-tree-realistic.jpg"
          alt="Photorealistic traditional Christmas tree with golden lights and presents"
          className="w-full aspect-[3/4] object-cover block"
        />

        {/* Soft Edge Blend */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 36px rgba(127, 29, 29, 0.45)',
          }}
        />

        {/* Staggered Twinkling Fairy-Light Bokeh Overlays */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {TWINKLE_BOKEHS.map((b, idx) => (
            <motion.span
              key={idx}
              animate={{
                opacity: [0.15, 0.9, 0.15],
                scale: [0.75, 1.25, 0.75],
              }}
              transition={{
                duration: 2.1,
                repeat: Infinity,
                delay: b.delay,
                ease: 'easeInOut',
              }}
              style={{
                top: b.top,
                left: b.left,
                width: b.size,
                height: b.size,
                transform: 'translate(-50%, -50%)',
                background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
                mixBlendMode: 'screen',
              }}
              className="absolute rounded-full"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

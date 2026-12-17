import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SnowfallCanvas } from './SnowfallCanvas';

export function SantaLoader({ onComplete }: { onComplete?: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 3000);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.body.style.overflow = '';
        onComplete?.();
      }}
    >
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading GDGoC KCE Christmas Tech Quest 2026"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.55, ease: [0.25, 0.1, 0.25, 1] }}
          className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#1a0505] select-none"
        >
          {/* Full-Screen Photorealistic Santa Scene in Slow Motion */}
          <motion.img
            src="/images/santa-realistic.jpg"
            alt="Santa Claus in snowy forest with sleigh and reindeer"
            initial={{ scale: 1.0, x: '-2%' }}
            animate={{ scale: 1.12, x: '2%' }}
            transition={{ duration: 3.0, ease: [0.25, 0.1, 0.25, 1] }}
            className="w-screen h-screen object-cover object-center will-change-transform"
          />

          {/* Subtle Atmospheric Vignette for Depth & Readability */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(0, 0, 0, 0.05) 35%, rgba(10, 15, 28, 0.58) 100%), linear-gradient(180deg, rgba(0,0,0,0.15) 0%, transparent 35%, rgba(10, 15, 28, 0.72) 100%)',
            }}
          />

          {/* Heavy, Multi-Depth Falling Snow Directly Over Santa */}
          <SnowfallCanvas enabled={true} density={210} zIndexClass="z-10" />

          {/* Bottom-Center Frosted Glass Branding + 3s Google 4-Color + Gold Progress */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-2rem)] max-w-md"
          >
            <div className="rounded-2xl bg-slate-950/55 backdrop-blur-xl border border-white/25 px-5 py-4 shadow-2xl text-center space-y-2.5">
              <div className="inline-flex items-center justify-center gap-2.5">
                <span className="inline-flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                  <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
                  <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
                  <span className="w-2 h-2 rounded-full bg-[#34A853]" />
                </span>
                <span className="font-display font-extrabold text-sm sm:text-base tracking-wider text-white">
                  GDGoC KCE <span className="text-[#FEF08A]">×</span>{' '}
                  <span className="font-festive text-[#FEF08A]">CHRISTMAS</span>
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2.9, ease: 'linear' }}
                  className="h-full rounded-full"
                  style={{
                    background:
                      'linear-gradient(90deg, #4285F4 0%, #EA4335 28%, #FBBC05 56%, #34A853 80%, #FEF08A 100%)',
                  }}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

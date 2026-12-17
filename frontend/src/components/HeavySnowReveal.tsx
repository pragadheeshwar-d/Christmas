import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SnowfallCanvas } from './SnowfallCanvas';

export function HeavySnowReveal() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1500);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.body.style.overflow = '';
      }}
    >
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 overflow-hidden pointer-events-none select-none"
        >
          {/* Frosted Ice-Blue & Snow-White Backdrop */}
          <motion.div
            initial={{ opacity: 1, backdropFilter: 'blur(16px)' }}
            animate={{ opacity: 0.92, backdropFilter: 'blur(10px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 bg-gradient-to-b from-[#E0F2FE]/95 via-white/95 to-[#BAE6FD]/90"
          />

          {/* Left Parting Snow-Drift Curtain */}
          <motion.div
            initial={{ x: '0%', opacity: 0.95 }}
            exit={{ x: '-105%', opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 left-0 w-3/5 bg-gradient-to-r from-white via-[#F0F9FF]/95 to-transparent blur-xl"
          />

          {/* Right Parting Snow-Drift Curtain */}
          <motion.div
            initial={{ x: '0%', opacity: 0.95 }}
            exit={{ x: '105%', opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 w-3/5 bg-gradient-to-l from-white via-[#F0F9FF]/95 to-transparent blur-xl"
          />

          {/* Lifting Top Snow Cloud */}
          <motion.div
            initial={{ y: '0%', opacity: 0.9 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-0 h-2/3 bg-gradient-to-b from-white via-[#E0F2FE]/80 to-transparent blur-2xl"
          />

          {/* Dense Swirling Heavy Snowfall */}
          <SnowfallCanvas enabled={true} density={220} zIndexClass="z-10" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Snowflake } from 'lucide-react';

interface FestiveButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'crimson' | 'ice' | 'ghost';
  children: React.ReactNode;
}

export function FestiveButton({
  variant = 'crimson',
  className = '',
  children,
  disabled,
  ...props
}: FestiveButtonProps) {
  const variantClasses =
    variant === 'crimson'
      ? 'crimson-btn'
      : variant === 'ice'
        ? 'ice-btn'
        : 'bg-white/80 hover:bg-sky-50 text-slate-800 border border-slate-200';

  return (
    <motion.button
      whileHover={disabled ? undefined : { y: -2, scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${variantClasses} ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
}

export function FrostTransitionOverlay({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-gradient-to-br from-[#D92626]/90 via-sky-500/85 to-[#4285F4]/90 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.7, rotate: -25, opacity: 0 }}
            animate={{ scale: 1.15, rotate: 90, opacity: 1 }}
            exit={{ scale: 1.4, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex flex-col items-center gap-3 text-white"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/20 border border-white/40 flex items-center justify-center shadow-2xl">
              <Snowflake className="w-9 h-9 text-white" />
            </div>
            <span className="font-display font-bold text-sm tracking-widest uppercase">
              Opening Registration...
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function StaggerSection({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

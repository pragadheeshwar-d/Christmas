import React, { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FrostTransitionOverlay } from '../components/MotionPrimitives';

interface TransitionContextValue {
  navigateWithFrost: (to: string) => void;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateWithFrost: () => {},
});

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [showFrost, setShowFrost] = useState(false);

  const navigateWithFrost = (to: string) => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      navigate(to);
      return;
    }

    setShowFrost(true);
    window.setTimeout(() => {
      navigate(to);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      window.setTimeout(() => setShowFrost(false), 240);
    }, 280);
  };

  return (
    <TransitionContext.Provider value={{ navigateWithFrost }}>
      {children}
      <FrostTransitionOverlay visible={showFrost} />
    </TransitionContext.Provider>
  );
}

export function useFrostNavigation() {
  return useContext(TransitionContext);
}

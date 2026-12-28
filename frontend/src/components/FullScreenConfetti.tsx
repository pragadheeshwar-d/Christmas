import { useCallback, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { RESULTS_REVEAL_AT_MS } from './ResultsRevealCountdown';

const GOOGLE_COLORS = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];
export const REPLAY_CONFETTI_EVENT = 'techxmas:replay-confetti';

export function triggerReplayConfetti() {
  window.dispatchEvent(new Event(REPLAY_CONFETTI_EVENT));
}

export function FullScreenConfetti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const instanceRef = useRef<ReturnType<typeof confetti.create> | null>(null);
  const firedOnLoadRef = useRef(false);

  const fireCelebration = useCallback(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !instanceRef.current) return;

    const fire = instanceRef.current;

    // Center hero burst
    fire({
      particleCount: 55,
      spread: 80,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.35 },
      colors: GOOGLE_COLORS,
      ticks: 220,
      gravity: 0.9,
      scalar: 1.0,
    });

    // Left viewport cannon
    window.setTimeout(() => {
      fire({
        particleCount: 45,
        angle: 60,
        spread: 62,
        startVelocity: 50,
        origin: { x: 0.04, y: 0.65 },
        colors: GOOGLE_COLORS,
        ticks: 230,
        gravity: 0.92,
      });
    }, 180);

    // Right viewport cannon
    window.setTimeout(() => {
      fire({
        particleCount: 45,
        angle: 120,
        spread: 62,
        startVelocity: 50,
        origin: { x: 0.96, y: 0.65 },
        colors: GOOGLE_COLORS,
        ticks: 230,
        gravity: 0.92,
      });
    }, 320);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    instanceRef.current = confetti.create(canvas, {
      resize: true,
      useWorker: false,
    });

    if (!firedOnLoadRef.current) {
      firedOnLoadRef.current = true;
      if (Date.now() < RESULTS_REVEAL_AT_MS) return;
      const timer = window.setTimeout(fireCelebration, 150);
      return () => {
        window.clearTimeout(timer);
      };
    }
  }, [fireCelebration]);

  useEffect(() => {
    const onReplay = () => fireCelebration();
    window.addEventListener(REPLAY_CONFETTI_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_CONFETTI_EVENT, onReplay);
  }, [fireCelebration]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen pointer-events-none"
      style={{ zIndex: 9999 }}
    />
  );
}

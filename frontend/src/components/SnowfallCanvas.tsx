import { useEffect, useRef } from 'react';

interface SnowfallCanvasProps {
  enabled?: boolean;
  density?: number;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  opacity: number;
  wobble: number;
  wobbleSpeed: number;
  layer: 0 | 1 | 2;
}

export function SnowfallCanvas({ enabled = true, density = 120 }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const flakes: Flake[] = Array.from({ length: density }, (_, idx) => {
      const layer = (idx % 3) as 0 | 1 | 2;
      const baseRadius = layer === 0 ? 1.1 : layer === 1 ? 1.9 : 2.8;
      const baseSpeed = layer === 0 ? 0.18 : layer === 1 ? 0.32 : 0.48;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 0.9 + baseRadius,
        speedY: Math.random() * 0.22 + baseSpeed,
        speedX: Math.random() * 0.16 - 0.04,
        opacity: layer === 0 ? 0.3 : layer === 1 ? 0.5 : 0.72,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.008 + 0.004,
        layer,
      };
    });

    let lastTime = performance.now();

    const render = (now: number) => {
      // Delta-time normalized to 60fps so 120Hz/144Hz screens stay equally slow & smooth
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const frameScale = dt * 60;

      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.wobble += f.wobbleSpeed * frameScale;
        f.y += f.speedY * frameScale;
        f.x += (f.speedX + Math.sin(f.wobble) * 0.2) * frameScale;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        // Outer ice-blue halo
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(125, 211, 252, ${f.opacity * 0.72})`;
        ctx.fill();

        // Crisp snow-white core
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 0.62, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, f.opacity + 0.18)})`;
        ctx.fill();
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled, density]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}

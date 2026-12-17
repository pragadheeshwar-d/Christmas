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
  layer: 0 | 1 | 2; // 0: distant soft, 1: mid, 2: foreground crisp
}

export function SnowfallCanvas({ enabled = true, density = 72 }: SnowfallCanvasProps) {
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
      const baseRadius = layer === 0 ? 1.2 : layer === 1 ? 2.1 : 3.1;
      const baseSpeed = layer === 0 ? 0.42 : layer === 1 ? 0.78 : 1.15;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.1 + baseRadius,
        speedY: Math.random() * 0.45 + baseSpeed,
        speedX: Math.random() * 0.45 + 0.08, // gentle wind drift
        opacity: layer === 0 ? 0.32 : layer === 1 ? 0.55 : 0.78,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.02 + 0.008,
        layer,
      };
    });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.wobble += f.wobbleSpeed;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.wobble) * 0.38;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        // Outer ice-blue halo
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(125, 211, 252, ${f.opacity * 0.75})`;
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

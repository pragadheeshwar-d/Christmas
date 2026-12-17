import { useEffect, useRef } from 'react';

interface SnowfallCanvasProps {
  enabled?: boolean;
  density?: number;
  zIndexClass?: string;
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
  layer: 0 | 1 | 2; // 0: background flurries, 1: midground crisp, 2: foreground soft/blurred
}

export function SnowfallCanvas({
  enabled = true,
  density = 190,
  zIndexClass = 'z-20',
}: SnowfallCanvasProps) {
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
      // Distribution: 50% background flurries, 35% midground crisp, 15% foreground large glowing
      const mod = idx % 20;
      const layer: 0 | 1 | 2 = mod < 10 ? 0 : mod < 17 ? 1 : 2;

      const r =
        layer === 0
          ? Math.random() * 1.1 + 0.8
          : layer === 1
            ? Math.random() * 1.4 + 1.8
            : Math.random() * 2.4 + 3.6;

      const speedY =
        layer === 0
          ? Math.random() * 0.55 + 0.55
          : layer === 1
            ? Math.random() * 0.75 + 0.95
            : Math.random() * 0.6 + 1.15;

      const opacity =
        layer === 0
          ? Math.random() * 0.28 + 0.25
          : layer === 1
            ? Math.random() * 0.3 + 0.5
            : Math.random() * 0.25 + 0.45;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        speedY,
        speedX: Math.random() * 0.55 + 0.1,
        opacity,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.025 + 0.01,
        layer,
      };
    });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.wobble += f.wobbleSpeed;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.wobble) * (f.layer === 2 ? 0.65 : 0.38);

        if (f.y > height + 14) {
          f.y = -14;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -14;
        if (f.x < -14) f.x = width + 14;

        if (f.layer === 2) {
          // Softly glowing foreground bokeh snowflake
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.9);
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.opacity})`);
          grad.addColorStop(0.5, `rgba(186, 230, 253, ${f.opacity * 0.55})`);
          grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.9, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        } else if (f.layer === 1) {
          // Midground crisp white & ice-blue snowflake
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(125, 211, 252, ${f.opacity * 0.7})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 0.65, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, f.opacity + 0.2)})`;
          ctx.fill();
        } else {
          // Background fine snow flurry
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.fill();
        }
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
      className={`no-print pointer-events-none fixed inset-0 h-full w-full ${zIndexClass}`}
    />
  );
}

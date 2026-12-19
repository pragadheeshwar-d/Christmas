import { useEffect, useRef } from 'react';

interface ProtectedQuestionCanvasProps {
  text: string;
}

/**
 * Renders the question prompt onto a clean high-DPI HTML5 canvas
 * so text cannot be selected or copied while keeping the UI minimal.
 */
export function ProtectedQuestionCanvas({ text }: ProtectedQuestionCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const wrapWords = (
      ctx: CanvasRenderingContext2D,
      input: string,
      maxWidth: number
    ): string[] => {
      const words = input.split(/\s+/);
      const out: string[] = [];
      let current = '';
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && current) {
          out.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      if (current) out.push(current);
      return out;
    };

    const draw = () => {
      const containerW = wrap.clientWidth || 600;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const padX = containerW < 420 ? 8 : 12;
      const padY = 8;
      const maxW = Math.max(containerW - padX * 2, 160);
      const fontSize = containerW < 420 ? 17 : 19;
      const lineH = Math.round(fontSize * 1.48);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.font = `600 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
      const questionLines = wrapWords(ctx, text, maxW);
      const totalH = padY + Math.max(questionLines.length, 1) * lineH + padY;

      canvas.width = Math.floor(containerW * dpr);
      canvas.height = Math.floor(totalH * dpr);
      canvas.style.width = `${containerW}px`;
      canvas.style.height = `${totalH}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, containerW, totalH);

      ctx.font = `600 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = '#202124';
      ctx.textBaseline = 'top';
      let y = padY;
      for (const line of questionLines) {
        ctx.fillText(line, padX, y);
        y += lineH;
      }
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [text]);

  return (
    <div
      ref={wrapRef}
      onContextMenu={(e) => e.preventDefault()}
      className="w-full overflow-hidden select-none pointer-events-none"
      style={{ WebkitTouchCallout: 'none' }}
      aria-label={text}
    >
      <canvas ref={canvasRef} className="block w-full pointer-events-none select-none" />
    </div>
  );
}

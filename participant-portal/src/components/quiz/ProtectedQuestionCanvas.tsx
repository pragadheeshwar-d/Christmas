import { useEffect, useRef } from 'react';

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function ProtectedQuestionCanvas({ text }: { text: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const draw = () => {
      const wrap = wrapRef.current;
      const canvas = canvasRef.current;
      if (!wrap || !canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const containerW = wrap.clientWidth || 600;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const padX = containerW < 480 ? 16 : 24;
      const padY = 20;
      const maxW = Math.max(120, containerW - padX * 2);

      const fontSize = containerW < 480 ? 15 : 18;
      const lineH = Math.round(fontSize * 1.5);
      ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
      const lines = wrapCanvasText(ctx, text, maxW);
      const totalH = padY * 2 + lines.length * lineH;

      canvas.width = Math.floor(containerW * dpr);
      canvas.height = Math.floor(totalH * dpr);
      canvas.style.width = `${containerW}px`;
      canvas.style.height = `${totalH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, containerW, totalH);

      // Subtle anti-OCR dot grid
      ctx.fillStyle = 'rgba(66, 133, 244, 0.05)';
      for (let x = 14; x < containerW; x += 26) {
        for (let y = 14; y < totalH; y += 26) {
          ctx.beginPath();
          ctx.arc(x, y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = '#202124';
      ctx.textBaseline = 'top';
      let y = padY;
      for (const l of lines) {
        ctx.fillText(l, padX, y);
        y += lineH;
      }
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [text]);

  return (
    <div ref={wrapRef} className="w-full">
      <canvas ref={canvasRef} aria-label={text} role="img" className="w-full block rounded-xl" />
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { MousePointer2 } from 'lucide-react';
import { prefersReducedMotion } from '../lib/utils';

/**
 * Canvas dot field that bends away from the pointer.
 * Pauses to a static grid when the visitor prefers reduced motion.
 */
export function CursorField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = prefersReducedMotion();
    const pointer = { x: -9999, y: -9999, active: false };
    let width = 0;
    let height = 0;
    let frame = 0;

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const gap = 27;
      const radius = 168;

      for (let y = gap / 2; y < height; y += gap) {
        for (let x = gap / 2; x < width; x += gap) {
          let drawX = x;
          let drawY = y;
          let size = 1.15;
          let alpha = 0.2;
          let color = '255,255,255';

          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < radius && distance > 0.01) {
              const force = 1 - distance / radius;
              const push = force * force * 19;
              drawX = x + (dx / distance) * push;
              drawY = y + (dy / distance) * push;
              size = 1.25 + force * 2.15;
              alpha = 0.22 + force * 0.78;
              color = '150,147,255';
            }
          }

          ctx.beginPath();
          ctx.arc(drawX, drawY, size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${color},${alpha})`;
          ctx.fill();
        }
      }

      if (pointer.active) {
        const ringRadius = 25 + Math.sin(time * 0.004) * 3;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(168,165,255,0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(168,165,255,0.9)';
        ctx.fill();
      }

      if (!reduce) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cancelAnimationFrame(frame);
      if (reduce) draw(0);
      else frame = requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const onMove = (event: PointerEvent) => {
      if (reduce) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerdown', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointercancel', onLeave);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointercancel', onLeave);
    };
  }, []);

  return (
    <div className="panel flex h-full flex-col overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-4 pb-2 pt-4 sm:px-5 sm:pt-5">
        <div>
          <p className="kicker text-[9px] text-accent">Experiment 03</p>
          <h2 className="mt-1.5 font-display text-[clamp(1.3rem,2vw,1.65rem)] font-medium tracking-[-0.03em] text-mist-50">
            A field that feels you.
          </h2>
        </div>
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-mist-400">
          <MousePointer2 size={14} aria-hidden="true" />
        </span>
      </div>
      <p className="px-4 text-[12px] leading-relaxed text-mist-500 sm:px-5">
        A live canvas grid. Dots bend away from the pointer and relax when it leaves.
      </p>

      <div className="relative mt-3 min-h-[245px] flex-1">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Interactive dot grid that bends away from the pointer. Decorative motion."
          className="absolute inset-0 h-full w-full touch-pan-y"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#0c0c11] to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0c0c11]/80 to-transparent"
          aria-hidden="true"
        />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-4 py-3 font-mono text-[8.5px] uppercase tracking-[0.13em] text-mist-600 sm:px-5">
        <span>Move or drag through the grid</span>
        <span className="hidden sm:inline">2D canvas / rAF</span>
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { prefersReducedMotion } from '../../lib/utils';

const GLYPHS = '01RAJESH<>{}[]/\\|=+-*&^%$#@!?;:';

export function MatrixOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    let frame = 0;
    let last = 0;
    let columns = 0;
    let drops: number[] = [];
    const fontSize = 15;
    const reduce = prefersReducedMotion();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.ceil(canvas.width / fontSize);
      drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -40));
      ctx.fillStyle = '#07070a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 45) return;
      last = now;
      ctx.fillStyle = 'rgba(7,7,10,0.16)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `500 ${fontSize}px "JetBrains Mono Variable", monospace`;
      for (let i = 0; i < columns; i += 1) {
        const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        ctx.fillStyle = Math.random() > 0.975 ? '#e8e6ff' : 'rgba(143,140,255,0.72)';
        ctx.fillText(glyph, x, y);
        if (y > canvas.height && Math.random() > 0.972) drops[i] = 0;
        drops[i] += 1;
      }
    };

    if (!reduce) frame = requestAnimationFrame(draw);
    const timer = window.setTimeout(onClose, reduce ? 2600 : 4600);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', resize);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="System override easter egg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[240] overflow-hidden bg-[#07070a]"
          onClick={onClose}
        >
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6">
            <div className="border border-accent/25 bg-[#09090be6] px-6 py-5 text-center shadow-[0_0_80px_rgba(143,140,255,0.18)] backdrop-blur-sm sm:px-10 sm:py-7">
              <p className="font-mono text-[10px] tracking-[0.24em] text-accent">EASTER EGG / 03</p>
              <p className="mt-3 font-display text-[clamp(1.7rem,5vw,3rem)] font-medium leading-none tracking-[-0.04em] text-mist-50">
                ROOT ACCESS GRANTED
              </p>
              <p className="mt-3 font-mono text-[11px] text-mist-400">
                Just kidding. You found the hidden layer.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-10 flex h-10 items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 font-mono text-[10px] tracking-[0.14em] text-mist-200 backdrop-blur-md hover:text-white"
            aria-label="Exit easter egg"
          >
            <X size={14} aria-hidden="true" />
            EXIT [ESC]
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

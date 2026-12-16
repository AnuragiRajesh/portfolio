import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { BrandMark } from './BrandMark';

const BOOT_LINES = [
  '[00.01] initialising workspace',
  '[00.02] mounting interface',
  '[00.03] indexing selected work',
  '[00.04] ready',
];

const DURATION = 1500;

export function BootScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [lineCount, setLineCount] = useState(1);
  const doneRef = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      onDone();
    };

    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const ratio = Math.min(1, (now - started) / DURATION);
      setProgress(Math.round(ratio * 100));
      if (ratio >= 1) {
        finish();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const lineTimers = BOOT_LINES.map((_, index) =>
      window.setTimeout(() => setLineCount(index + 1), 220 + index * 280),
    );
    const safety = window.setTimeout(finish, DURATION + 400);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') finish();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      lineTimers.forEach(window.clearTimeout);
      window.clearTimeout(safety);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[300] flex flex-col overflow-hidden bg-ink-950"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(6px)' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      role="status"
      aria-live="polite"
      aria-label="Loading Rajesh Anuragi's developer workspace"
    >
      <div className="os-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(143,140,255,0.16),transparent_65%)] blur-2xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-1 flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center"
        >
          <div className="relative">
            <span
              className="absolute -inset-4 rounded-full border border-white/[0.07]"
              aria-hidden="true"
            />
            <BrandMark size="lg" />
          </div>
          <p className="mt-7 font-display text-[clamp(2.8rem,8vw,5.6rem)] font-medium leading-none tracking-[-0.055em] text-mist-50">
            RAJESH<span className="text-accent">.</span>OS
          </p>
          <p className="kicker mt-4 text-mist-500">Developer workspace · v1.0</p>
        </motion.div>

        <div className="mt-10 h-[92px] w-full max-w-[330px] font-mono text-[11px] leading-[1.9] text-mist-400">
          {BOOT_LINES.slice(0, lineCount).map((line, index) => (
            <motion.p
              key={line}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2"
            >
              <span className={index === BOOT_LINES.length - 1 ? 'text-mint' : 'text-accent'}>
                {index === lineCount - 1 && index < BOOT_LINES.length - 1 ? '▸' : '✓'}
              </span>
              {line}
            </motion.p>
          ))}
        </div>
      </div>

      <div className="relative px-5 pb-7 sm:px-10 sm:pb-9">
        <div className="mx-auto flex w-full max-w-[1280px] items-center gap-4">
          <span className="font-mono text-[10px] tabular-nums text-mist-500">
            {String(progress).padStart(3, '0')}%
          </span>
          <div className="h-px flex-1 overflow-hidden bg-white/10">
            <div
              className="h-full bg-[linear-gradient(90deg,var(--color-accent-deep),var(--color-accent-strong))] transition-[width] duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
          <button
            type="button"
            onClick={onDone}
            className="rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mist-400 transition-colors hover:border-white/25 hover:text-mist-50"
          >
            Skip intro
          </button>
        </div>
      </div>
    </motion.div>
  );
}

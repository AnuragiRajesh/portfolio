import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Play } from 'lucide-react';
import { useSound } from '../context/SoundContext';
import { cn } from '../lib/utils';

const CURVES = [
  { id: 'snap', label: 'Snap', value: [0.2, 0.9, 0.25, 1] as const },
  { id: 'flow', label: 'Flow', value: [0.65, 0, 0.35, 1] as const },
  { id: 'pop', label: 'Pop', value: [0.34, 1.56, 0.64, 1] as const },
];

type CurveId = (typeof CURVES)[number]['id'];

export function EasingDemo() {
  const reduce = useReducedMotion() ?? false;
  const { play } = useSound();
  const [curveId, setCurveId] = useState<CurveId>('flow');
  const [running, setRunning] = useState(false);
  const [distance, setDistance] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const curve = CURVES.find((item) => item.id === curveId) ?? CURVES[1];
  const cubic = `cubic-bezier(${curve.value.join(', ')})`;

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const update = () => setDistance(Math.max(0, el.clientWidth - 30));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);

  const run = () => {
    timers.current.forEach(window.clearTimeout);
    if (reduce) {
      setRunning(true);
      return;
    }
    setRunning(false);
    timers.current.push(window.setTimeout(() => setRunning(true), 45));
  };

  const choose = (id: CurveId) => {
    if (id === curveId) {
      play('tick');
      run();
      return;
    }
    setCurveId(id);
    play('tick');
    run();
  };

  return (
    <div className="panel flex h-full flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="kicker text-[9px] text-accent">Experiment 05</p>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-mist-600">
          CSS
        </span>
      </div>
      <h2 className="mt-2.5 font-display text-[clamp(1.3rem,2vw,1.65rem)] font-medium leading-tight tracking-[-0.03em] text-mist-50">
        Easing lab.
      </h2>
      <p className="mt-1.5 text-[12px] leading-relaxed text-mist-500">
        Same distance. Different feel. Pick a curve and watch the timing.
      </p>

      <div className="mt-4 flex gap-1.5" role="group" aria-label="Easing curve">
        {CURVES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => choose(item.id)}
            aria-pressed={item.id === curveId}
            className={cn(
              'min-h-8 flex-1 rounded-lg border px-2 font-mono text-[10px] transition-colors',
              item.id === curveId
                ? 'border-accent/45 bg-accent/12 text-white'
                : 'border-white/[0.08] bg-white/[0.025] text-mist-400 hover:border-white/20 hover:text-mist-100',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-xl border border-white/[0.07] bg-black/25 px-3.5 py-5">
        <div ref={trackRef} className="relative h-[30px] w-full">
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/10" aria-hidden="true" />
          {[25, 50, 75].map((position) => (
            <span
              key={position}
              className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-white/10"
              style={{ left: `${position}%` }}
              aria-hidden="true"
            />
          ))}
          <span
            className="absolute left-0 top-0 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-accent/60 bg-accent font-display text-[9px] font-semibold text-[#0c0c18] shadow-[0_0_24px_rgba(143,140,255,0.42)]"
            style={{
              transform: `translate3d(${running ? distance : 0}px, 0, 0)`,
              transition: running ? `transform 900ms ${cubic}` : 'none',
            }}
            aria-hidden="true"
          >
            RA
          </span>
        </div>
        <p className="mt-2 text-center font-mono text-[9px] leading-relaxed text-mist-500">
          {cubic}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            play('open');
            run();
          }}
          className="inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.035] px-3 text-[11.5px] font-medium text-mist-100 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
        >
          <Play size={12} fill="currentColor" aria-hidden="true" />
          Play motion
        </button>
      </div>

      <p className="mt-auto pt-3 text-center font-mono text-[8.5px] uppercase tracking-[0.12em] text-mist-600">
        900ms · {reduce ? 'reduced motion' : 'one property'}
      </p>
    </div>
  );
}

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { Braces } from 'lucide-react';
import { isFinePointer } from '../lib/utils';

const TYPE_LINES = [
  'Turning ideas into functional products.',
  'Frontend + backend. Real problems. Clear UX.',
];

function useTypewriter(lines: string[], disabled: boolean) {
  const [typed, setTyped] = useState<string[]>(() => (disabled ? lines : lines.map(() => '')));
  const [done, setDone] = useState(disabled);

  useEffect(() => {
    if (disabled) {
      setTyped(lines);
      setDone(true);
      return;
    }
    let cancelled = false;
    const timers: number[] = [];
    let lineIndex = 0;
    let charIndex = 0;
    const next = lines.map(() => '');

    const step = () => {
      if (cancelled) return;
      if (lineIndex >= lines.length) {
        setDone(true);
        return;
      }
      const line = lines[lineIndex];
      charIndex += 1;
      next[lineIndex] = line.slice(0, charIndex);
      setTyped([...next]);
      if (charIndex < line.length) {
        timers.push(window.setTimeout(step, 22 + Math.random() * 26));
      } else {
        lineIndex += 1;
        charIndex = 0;
        if (lineIndex < lines.length) timers.push(window.setTimeout(step, 420));
        else setDone(true);
      }
    };

    timers.push(window.setTimeout(step, 1100));
    return () => {
      cancelled = true;
      timers.forEach(window.clearTimeout);
    };
  }, [disabled, lines]);

  return { typed, done };
}

export function WorkstationVisual() {
  const reduce = useReducedMotion() ?? false;
  const { typed, done } = useTypewriter(TYPE_LINES, reduce);
  const cardRef = useRef<HTMLDivElement>(null);
  const redClicks = useRef<number[]>([]);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 170, damping: 22, mass: 0.6 });
  const springY = useSpring(rotateY, { stiffness: 170, damping: 22, mass: 0.6 });

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduce || !isFinePointer() || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(px * 7);
    rotateX.set(-py * 6);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const handleRedDot = () => {
    const now = Date.now();
    redClicks.current = [...redClicks.current.filter((time) => now - time < 1300), now];
    if (redClicks.current.length >= 3) {
      redClicks.current = [];
      window.dispatchEvent(new CustomEvent('ra:matrix'));
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[540px] pb-6 sm:pb-10">
      <div
        className="pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(circle_at_55%_45%,rgba(143,140,255,0.2),transparent_64%)] blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -inset-x-6 -inset-y-8 rounded-[38px] border border-white/[0.045]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -right-4 -top-9 select-none font-mono text-[64px] font-medium tracking-tighter text-white/[0.045] sm:-right-7"
        aria-hidden="true"
      >
        {'{ }'}
      </span>

      <motion.div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX: springX, rotateY: springY, transformPerspective: 1200 }}
        className="relative"
      >
        <div className="overflow-hidden rounded-[22px] border border-white/12 bg-[#0b0b10]/[0.96] shadow-[0_36px_110px_-28px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.06)]">
          {/* Window chrome */}
          <div className="flex h-11 items-center gap-2 border-b border-white/[0.07] bg-white/[0.025] px-4">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <button
                type="button"
                tabIndex={-1}
                onClick={handleRedDot}
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#ff6f6f]/90 transition-transform hover:scale-125"
              />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </div>
            <p className="ml-2 flex-1 truncate text-center font-mono text-[10px] tracking-[0.04em] text-mist-500">
              rajesh@workspace <span className="text-mist-600">—</span> zsh
            </p>
            <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-500">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />
              live
            </span>
          </div>

          {/* Terminal body */}
          <div className="relative px-4 pb-5 pt-4 font-mono text-[11px] leading-[1.75] text-mist-300 sm:px-5 sm:text-[11.5px]">
            <div className="flex gap-2">
              <span className="select-none text-accent">$</span>
              <span className="text-mist-500">whoami</span>
            </div>
            <p className="pl-[18px]">
              <span className="font-medium text-mist-50">Rajesh Anuragi</span>
              <span className="text-mist-500"> / full-stack developer</span>
            </p>

            <div className="mt-2 flex gap-2">
              <span className="select-none text-accent">$</span>
              <span className="text-mist-500">cat stack.json</span>
            </div>
            <div className="mt-0.5 pl-[18px] text-[10.5px] leading-[1.8] sm:text-[11px]">
              <p className="text-mist-600">{'{'}</p>
              <p className="pl-3">
                <span className="text-blue">&quot;frontend&quot;</span>
                <span className="text-mist-600">: </span>
                <span className="text-mist-300">[</span>
                <span className="text-mint">&quot;React.js&quot;</span>
                <span className="text-mist-600">, </span>
                <span className="text-mint">&quot;TypeScript&quot;</span>
                <span className="text-mist-300">]</span>
                <span className="text-mist-600">,</span>
              </p>
              <p className="pl-3">
                <span className="text-blue">&quot;backend&quot;</span>
                <span className="text-mist-600">:&nbsp; </span>
                <span className="text-mist-300">[</span>
                <span className="text-mint">&quot;Node.js&quot;</span>
                <span className="text-mist-600">, </span>
                <span className="text-mint">&quot;Express.js&quot;</span>
                <span className="text-mist-300">]</span>
                <span className="text-mist-600">,</span>
              </p>
              <p className="pl-3">
                <span className="text-blue">&quot;data&quot;</span>
                <span className="text-mist-600">:&nbsp;&nbsp;&nbsp;&nbsp; </span>
                <span className="text-mist-300">[</span>
                <span className="text-mint">&quot;MongoDB&quot;</span>
                <span className="text-mist-300">]</span>
              </p>
              <p className="text-mist-600">{'}'}</p>
            </div>

            <div className="my-3.5 flex items-center gap-2 text-[9px] tracking-[0.14em] text-mist-600">
              <span className="h-px flex-1 bg-white/[0.07]" aria-hidden="true" />
              INTRO.SH
              <span className="h-px flex-1 bg-white/[0.07]" aria-hidden="true" />
            </div>

            <div className="min-h-[60px] space-y-1.5 sm:min-h-[56px]">
              {typed.map((line, index) => (
                <p key={TYPE_LINES[index]} className="flex gap-2 text-mist-100">
                  <span className="select-none text-accent-strong" aria-hidden="true">
                    ›
                  </span>
                  <span>
                    {line}
                    {index === TYPE_LINES.length - 1 && !done ? (
                      <span className="caret" aria-hidden="true" />
                    ) : null}
                    {index === TYPE_LINES.length - 1 && done ? (
                      <span className="caret" aria-hidden="true" />
                    ) : null}
                  </span>
                </p>
              ))}
            </div>
          </div>

          {/* Signal strip */}
          <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] bg-white/[0.018] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-4 items-end gap-[3px]" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className="signal-bar w-[2.5px] rounded-full bg-accent/80"
                    style={{ height: `${7 + bar * 2.2}px`, animationDelay: `${bar * 0.13}s` }}
                  />
                ))}
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-500">
                signal / stable
              </span>
            </div>
            <span className="font-mono text-[9px] tracking-[0.08em] text-mist-600">
              END-TO-END
            </span>
          </div>
        </div>

        <div className="slow-float absolute -bottom-9 -left-2 hidden items-center gap-2 rounded-full border border-white/12 bg-[#121218]/95 px-3.5 py-2 font-mono text-[9.5px] tracking-[0.04em] text-mist-300 shadow-xl backdrop-blur-xl sm:flex">
          <Braces size={12} className="text-accent" aria-hidden="true" />
          idea <span className="text-mist-600">→</span> interface{' '}
          <span className="text-mist-600">→</span> API <span className="text-mist-600">→</span> data
        </div>
      </motion.div>
    </div>
  );
}

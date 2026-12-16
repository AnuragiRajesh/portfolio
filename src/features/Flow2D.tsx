import { useEffect, useRef } from 'react';

/** Light 2D progress line for phones and reduced-motion visitors. */
export default function Flow2D({ progress }: { progress: { current: number } }) {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let visible = true;
    const onVisibility = () => {
      visible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const loop = () => {
      if (visible && dot.current) {
        const value = Math.min(1, Math.max(0, progress.current));
        dot.current.style.top = `${value * 100}%`;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [progress]);

  return (
    <div className="fixed inset-y-0 left-[7px] z-0 w-px" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/25 to-transparent" />
      <div ref={dot} className="absolute left-0 top-0 -translate-x-1/2">
        <div className="h-2 w-2 -translate-x-[3px] rounded-full bg-accent shadow-[0_0_16px_4px_rgba(143,140,255,0.45)]" />
      </div>
    </div>
  );
}

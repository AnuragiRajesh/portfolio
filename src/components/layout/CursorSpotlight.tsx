import { useEffect, useRef } from 'react';
import { isFinePointer, prefersReducedMotion } from '../../lib/utils';

/** A soft accent glow that trails the cursor. Native cursor stays visible. */
export function CursorSpotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFinePointer() || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;
    let x = targetX;
    let y = targetY;
    let frame = 0;
    let visible = false;

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        x = targetX;
        y = targetY;
        el.style.opacity = '1';
      }
    };
    const onLeave = () => {
      visible = false;
      el.style.opacity = '0';
    };

    const render = () => {
      x += (targetX - x) * 0.085;
      y += (targetY - y) * 0.085;
      el.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`;
      frame = requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[2] h-[520px] w-[520px] opacity-0 transition-opacity duration-500"
      style={{
        background:
          'radial-gradient(circle, rgba(143,140,255,0.075) 0%, rgba(120,183,255,0.028) 38%, transparent 67%)',
      }}
    />
  );
}

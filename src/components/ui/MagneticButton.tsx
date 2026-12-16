import { useRef, type MouseEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useSound } from '../../context/SoundContext';
import { cn, isFinePointer } from '../../lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost';

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  to?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  variant?: Variant;
  className?: string;
  download?: string | boolean;
  ariaLabel?: string;
  title?: string;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-mist-50 text-ink-950 shadow-[0_10px_34px_-14px_rgba(245,245,247,0.45)] hover:bg-white',
  secondary:
    'border border-white/14 bg-white/[0.035] text-mist-50 hover:border-white/28 hover:bg-white/[0.065]',
  ghost: 'border border-transparent text-mist-300 hover:bg-white/[0.05] hover:text-white',
};

export function MagneticButton({
  children,
  href,
  to,
  onClick,
  variant = 'primary',
  className,
  download,
  ariaLabel,
  title,
}: MagneticButtonProps) {
  const reduce = useReducedMotion();
  const { play } = useSound();
  const ref = useRef<HTMLAnchorElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.5 });

  const handleMove = (event: MouseEvent<HTMLAnchorElement>) => {
    if (reduce || !isFinePointer() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-7, Math.min(7, dx * 0.18)));
    rawY.set(Math.max(-5, Math.min(5, dy * 0.22)));
  };

  const reset = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const isExternal = Boolean(href && /^https?:\/\//.test(href));
  const resolvedHref = to ? `#${to}` : href;

  return (
    <motion.a
      ref={ref}
      href={resolvedHref}
      onClick={(event) => {
        play('open');
        onClick?.(event);
      }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ x, y }}
      target={isExternal && !download ? '_blank' : undefined}
      rel={isExternal && !download ? 'noreferrer noopener' : undefined}
      download={download}
      aria-label={ariaLabel}
      title={title}
      className={cn(
        'group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full px-5 py-3 text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-200 active:scale-[0.985]',
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </motion.a>
  );
}

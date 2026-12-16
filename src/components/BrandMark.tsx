import { cn } from '../lib/utils';

export function BrandMark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-[11px] border border-white/15 bg-[linear-gradient(140deg,rgba(143,140,255,0.34),rgba(143,140,255,0.04)_58%)] font-display font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]',
        size === 'lg' ? 'h-11 w-11 text-[19px]' : 'h-8 w-8 text-[14px]',
      )}
      aria-hidden="true"
    >
      <span className="translate-y-[-0.02em] tracking-[-0.09em]">RA</span>
      <span className="absolute right-[4px] top-[3px] h-1 w-1 rounded-full bg-accent-strong" />
    </span>
  );
}

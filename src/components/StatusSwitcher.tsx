import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Pencil } from 'lucide-react';
import { profile } from '../data/portfolio';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';

type Tone = 'open' | 'limited' | 'closed';

const STORAGE_KEY = 'ra-os-availability';
const PRESETS = profile.availability.presets;

function toneFor(label: string): Tone {
  const match = PRESETS.find((preset) => preset.label.toLowerCase() === label.toLowerCase());
  if (match) return match.tone;
  const lower = label.toLowerCase();
  if (lower.includes('not') || lower.includes('unavailable')) return 'closed';
  if (lower.includes('selective') || lower.includes('limited') || lower.includes('later')) {
    return 'limited';
  }
  return 'open';
}

const DOT: Record<Tone, string> = {
  open: 'bg-mint',
  limited: 'bg-amber',
  closed: 'bg-mist-500',
};

export function StatusSwitcher({
  className,
  align = 'right',
}: {
  className?: string;
  align?: 'left' | 'right';
}) {
  const { notify } = useToast();
  const [label, setLabel] = useState<string>(profile.availability.defaultLabel);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(label);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setLabel(saved);
        setDraft(saved);
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const tone = useMemo(() => toneFor(label), [label]);

  const save = (next: string) => {
    const clean = next.trim().slice(0, 42) || profile.availability.defaultLabel;
    setLabel(clean);
    setDraft(clean);
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, clean);
    } catch {
      // Ignore storage errors.
    }
    notify('Availability updated');
  };

  return (
    <div ref={wrapRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => {
          setDraft(label);
          setOpen((value) => !value);
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Availability: ${label}. Click to edit.`}
        className="group flex min-h-9 w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-left text-[11.5px] font-medium text-mist-300 transition-colors hover:border-white/20 hover:text-mist-50"
      >
        <span
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', DOT[tone], tone === 'open' && 'status-dot-live')}
          aria-hidden="true"
        />
        <span className="max-w-[132px] truncate">{label}</span>
        <Pencil
          size={11}
          strokeWidth={1.8}
          className="ml-auto shrink-0 text-mist-500 transition-colors group-hover:text-mist-300"
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Edit availability status"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'absolute top-full z-[80] mt-2 w-[286px] rounded-2xl border border-white/12 bg-[#111117]/98 p-2.5 shadow-[0_24px_70px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl',
              align === 'right' ? 'right-0' : 'left-0',
            )}
          >
            <p className="kicker px-2 pb-2 pt-1 text-[9.5px] text-mist-500">Edit availability</p>
            <div className="space-y-0.5">
              {PRESETS.map((preset) => {
                const active = preset.label === label;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => save(preset.label)}
                    className={cn(
                      'flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] transition-colors',
                      active
                        ? 'bg-white/[0.08] text-mist-50'
                        : 'text-mist-300 hover:bg-white/[0.05] hover:text-mist-50',
                    )}
                  >
                    <span className={cn('h-1.5 w-1.5 rounded-full', DOT[preset.tone])} aria-hidden="true" />
                    <span className="flex-1">{preset.label}</span>
                    {active && <Check size={13} className="text-accent" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <form
              className="mt-2 border-t border-white/8 pt-2.5"
              onSubmit={(event) => {
                event.preventDefault();
                save(draft);
              }}
            >
              <label htmlFor="custom-status" className="px-2 text-[10px] font-medium text-mist-500">
                Or write your own
              </label>
              <div className="mt-1.5 flex items-center gap-1.5">
                <input
                  id="custom-status"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={42}
                  placeholder="e.g. Available from March"
                  className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[12px] text-mist-50 placeholder:text-mist-600 focus:border-accent/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-9 shrink-0 rounded-lg bg-mist-50 px-3 text-[11.5px] font-semibold text-ink-950 transition-colors hover:bg-white"
                >
                  Set
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Command, FileDown, Volume2, VolumeX, X } from 'lucide-react';
import { apps, profile, type AppId } from '../../data/portfolio';
import { scrollToApp } from '../../lib/sections';
import { useSound } from '../../context/SoundContext';
import { useToast } from '../../context/ToastContext';
import { BrandMark } from '../BrandMark';
import { StatusSwitcher } from '../StatusSwitcher';
import { AppIcon } from '../ui/AppIcon';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { cn } from '../../lib/utils';

export function MobileMenu({
  open,
  activeId,
  onClose,
  onOpenPalette,
}: {
  open: boolean;
  activeId: AppId;
  onClose: () => void;
  onOpenPalette: () => void;
}) {
  const { enabled: soundOn, toggle: toggleSound, play } = useSound();
  const { notify } = useToast();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => closeRef.current?.focus(), 60);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="App launcher"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[90] overflow-y-auto bg-[#09090c]/[0.985] backdrop-blur-2xl lg:hidden"
        >
          <div className="mx-auto flex min-h-full w-full max-w-xl flex-col px-5 pb-8 pt-4 sm:px-7">
            <div className="flex h-10 items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandMark />
                <span className="font-mono text-[11px] font-semibold tracking-[0.15em] text-mist-50">
                  APP SWITCHER
                </span>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close app launcher"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-mist-300 transition-colors hover:text-white"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-7">
              <p className="kicker text-mist-500">Choose a workspace</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {apps.map((app, index) => {
                  const active = app.id === activeId;
                  return (
                    <motion.a
                      key={app.id}
                      href={`#${app.path}`}
                      onClick={() => {
                        play('open');
                        scrollToApp(app.id, false);
                        onClose();
                      }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 + index * 0.035, duration: 0.28 }}
                      className={cn(
                        'group flex min-h-[82px] items-center gap-3.5 rounded-2xl border p-3.5 transition-colors',
                        active
                          ? 'border-accent/35 bg-accent/[0.08]'
                          : 'border-white/[0.08] bg-white/[0.025] hover:border-white/18 hover:bg-white/[0.045]',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
                          active
                            ? 'border-accent/30 bg-accent/12 text-accent-strong'
                            : 'border-white/10 bg-white/[0.035] text-mist-300',
                        )}
                      >
                        <AppIcon icon={app.icon} size={19} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-[9px] text-mist-500">{app.index}</span>
                          <span className="font-display text-[16px] font-medium tracking-[-0.02em] text-mist-50">
                            {app.label}
                          </span>
                        </span>
                        <span className="mt-1 block truncate text-[12px] text-mist-500">
                          {app.description}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-mist-600 transition-colors group-hover:text-mist-300"
                        aria-hidden="true"
                      />
                    </motion.a>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 space-y-2.5 border-t border-white/8 pt-5">
              <p className="kicker text-mist-500">System</p>
              <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-2.5">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-[12.5px] text-mist-300">Availability status</span>
                  <span className="text-[10.5px] text-mist-600">Tap to edit</span>
                </div>
                <StatusSwitcher />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    toggleSound();
                    notify(!soundOn ? 'Interface sound on' : 'Interface sound off');
                  }}
                  aria-pressed={soundOn}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/8 bg-white/[0.025] text-[12.5px] font-medium text-mist-300 transition-colors hover:border-white/18 hover:text-white"
                >
                  {soundOn ? (
                    <Volume2 size={15} className="text-accent" aria-hidden="true" />
                  ) : (
                    <VolumeX size={15} aria-hidden="true" />
                  )}
                  Sound {soundOn ? 'on' : 'off'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPalette();
                  }}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/8 bg-white/[0.025] text-[12.5px] font-medium text-mist-300 transition-colors hover:border-white/18 hover:text-white"
                >
                  <Command size={15} aria-hidden="true" />
                  Commands
                </button>
              </div>

              <a
                href={profile.resume}
                download={profile.resumeFileName}
                className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-mist-50 text-[13px] font-semibold text-ink-950 transition-colors hover:bg-white"
              >
                <FileDown size={16} aria-hidden="true" />
                Download résumé
              </a>
            </div>

            <p className="mt-auto pt-7 text-center font-mono text-[9.5px] tracking-[0.12em] text-mist-600">
              RAJESH.OS v1.0 · BENGALURU, IN
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

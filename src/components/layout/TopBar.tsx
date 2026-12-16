import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Menu, Search, Volume2, VolumeX } from 'lucide-react';
import { apps, type AppId } from '../../data/portfolio';
import { scrollToApp } from '../../lib/sections';
import { useSound } from '../../context/SoundContext';
import { useToast } from '../../context/ToastContext';
import { BrandMark } from '../BrandMark';
import { StatusSwitcher } from '../StatusSwitcher';
import { AppIcon } from '../ui/AppIcon';
import { cn } from '../../lib/utils';

export function TopBar({
  activeId,
  onOpenPalette,
  onOpenMenu,
}: {
  activeId: AppId;
  onOpenPalette: () => void;
  onOpenMenu: () => void;
}) {
  const { enabled: soundOn, toggle: toggleSound, play } = useSound();
  const { notify } = useToast();
  const clicks = useRef<number[]>([]);
  const isMac =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform);

  const handleBrandClick = () => {
    play('tick');
    scrollToApp('workspace', false);
    const now = Date.now();
    clicks.current = [...clicks.current.filter((time) => now - time < 1300), now];
    if (clicks.current.length >= 3) {
      clicks.current = [];
      window.dispatchEvent(new CustomEvent('ra:matrix'));
    }
  };

  return (
    <header className="glass fixed inset-x-0 top-0 z-50 h-16 border-b border-white/[0.07]">
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-2 px-4 sm:gap-3 sm:px-6 xl:px-8">
        <a
          href="#/"
          onClick={handleBrandClick}
          className="group flex min-h-10 shrink-0 items-center gap-2.5 rounded-xl pr-1"
          aria-label="RAJESH.OS — go to workspace"
          title="RAJESH.OS — home"
        >
          <BrandMark />
          <span className="inline font-mono text-[11.5px] font-semibold tracking-[0.15em] text-mist-50 xl:hidden">
            RAJESH<span className="text-accent">.</span>OS
          </span>
          <span className="hidden flex-col leading-none xl:flex">
            <span className="font-mono text-[11.5px] font-semibold tracking-[0.15em] text-mist-50">
              RAJESH<span className="text-accent">.</span>OS
            </span>
            <span className="mt-1 font-mono text-[8.5px] tracking-[0.16em] text-mist-600">
              DEVELOPER WORKSPACE
            </span>
          </span>
        </a>

        <nav
          aria-label="Primary apps"
          className="mx-auto hidden shrink-0 items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 lg:flex"
        >
          {apps.map((app) => {
            const isActive = app.id === activeId;
            return (
              <Link
                key={app.id}
                to={app.path}
                onClick={() => {
                  play('tick');
                  scrollToApp(app.id, false);
                }}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'relative flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 font-mono text-[9.5px] font-medium tracking-[0.08em] transition-colors duration-200 xl:px-3 xl:text-[10px] xl:tracking-[0.1em]',
                  isActive ? 'text-white' : 'text-mist-400 hover:text-mist-100',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.075] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <AppIcon
                  icon={app.icon}
                  size={13}
                  className={cn('relative z-10 hidden xl:block', isActive ? 'text-accent' : 'text-mist-500')}
                />
                <span className="relative z-10">{app.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-0">
          <StatusSwitcher className="hidden sm:block" />

          <button
            type="button"
            onClick={() => {
              toggleSound();
              notify(!soundOn ? 'Interface sound on' : 'Interface sound off');
            }}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Turn interface sound off' : 'Turn interface sound on'}
            title={soundOn ? 'Sound on' : 'Sound off'}
            className={cn(
              'hidden h-9 w-9 items-center justify-center rounded-full border transition-colors md:flex',
              soundOn
                ? 'border-accent/35 bg-accent/10 text-accent-strong'
                : 'border-white/10 bg-white/[0.03] text-mist-400 hover:border-white/20 hover:text-mist-50',
            )}
          >
            {soundOn ? (
              <Volume2 size={15} strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <VolumeX size={15} strokeWidth={1.7} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette"
            title={`Command palette (${isMac ? '⌘' : 'Ctrl'} K)`}
            className="flex h-9 min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.03] px-2.5 text-mist-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-mist-50 sm:px-3"
          >
            <Search size={14} strokeWidth={1.8} aria-hidden="true" />
            <span className="hidden text-[12px] font-medium xl:inline">Jump to…</span>
            <kbd className="hidden items-center gap-0.5 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9.5px] text-mist-500 sm:flex">
              {isMac ? '⌘' : 'Ctrl'} K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open app launcher"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-mist-300 transition-colors hover:border-white/20 hover:text-white lg:hidden"
          >
            <Menu size={17} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

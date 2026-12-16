import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  CornerDownLeft,
  FileDown,
  Mail,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { apps, profile } from '../data/portfolio';
import { projects } from '../data/projects';
import { useSound } from '../context/SoundContext';
import { useToast } from '../context/ToastContext';
import { copyText } from '../lib/utils';
import { AppIcon } from './ui/AppIcon';

interface Action {
  id: string;
  group: string;
  label: string;
  hint: string;
  keywords: string;
  icon: ReactNode;
  run: () => void | Promise<void>;
}

const GROUPS = ['Apps', 'Projects', 'Quick actions'];

export function CommandPalette({
  open,
  onClose,
  onOpenRecruiter,
}: {
  open: boolean;
  onClose: () => void;
  onOpenRecruiter: () => void;
}) {
  const navigate = useNavigate();
  const { play } = useSound();
  const { enabled: soundOn, toggle: toggleSound } = useSound();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const finish = useCallback(
    (run: () => void | Promise<void>) => {
      onClose();
      void Promise.resolve(run()).catch(() => notify('That action did not complete'));
    },
    [notify, onClose],
  );

  const actions = useMemo<Action[]>(() => {
    const appActions: Action[] = apps.map((app) => ({
      id: `app-${app.id}`,
      group: 'Apps',
      label: app.label,
      hint: app.description,
      keywords: `${app.label} ${app.description} ${app.shortLabel}`,
      icon: (
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/8 bg-white/[0.04] text-mist-300">
          <AppIcon icon={app.icon} size={15} />
        </span>
      ),
      run: () => navigate(app.path),
    }));

    const projectActions: Action[] = projects.map((project) => ({
      id: `project-${project.slug}`,
      group: 'Projects',
      label: project.name,
      hint: `${project.category} · ${project.year}`,
      keywords: `${project.name} ${project.shortName} ${project.tech.join(' ')} ${project.category}`,
      icon: (
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/8 bg-white/[0.04] font-mono text-[10px] text-accent">
          {project.index}
        </span>
      ),
      run: () => navigate(`/projects/${project.slug}`),
    }));

    const quickActions: Action[] = [
      {
        id: 'action-email',
        group: 'Quick actions',
        label: 'Copy email address',
        hint: profile.email,
        keywords: 'copy email contact mail',
        icon: (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/8 bg-white/[0.04] text-mist-300">
            <Mail size={15} aria-hidden="true" />
          </span>
        ),
        run: async () => {
          const ok = await copyText(profile.email);
          notify(ok ? 'Email copied to clipboard' : `Email: ${profile.email}`);
        },
      },
      {
        id: 'action-resume',
        group: 'Quick actions',
        label: 'Download résumé',
        hint: 'PDF · one page',
        keywords: 'resume cv download pdf',
        icon: (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/8 bg-white/[0.04] text-mist-300">
            <FileDown size={15} aria-hidden="true" />
          </span>
        ),
        run: () => {
          const link = document.createElement('a');
          link.href = profile.resume;
          link.download = profile.resumeFileName;
          document.body.appendChild(link);
          link.click();
          link.remove();
          notify('Résumé download started');
        },
      },
      {
        id: 'action-sound',
        group: 'Quick actions',
        label: soundOn ? 'Turn interface sound off' : 'Turn interface sound on',
        hint: 'Optional · off by default',
        keywords: 'sound audio toggle mute volume',
        icon: (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/8 bg-white/[0.04] text-mist-300">
            {soundOn ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
          </span>
        ),
        run: () => {
          toggleSound();
          notify(soundOn ? 'Interface sound off' : 'Interface sound on');
        },
      },
      {
        id: 'action-recruiter',
        group: 'Quick actions',
        label: 'Open recruiter mode',
        hint: 'The 30-second overview',
        keywords: 'recruiter hire easter egg secret overview',
        icon: (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
            <Sparkles size={15} aria-hidden="true" />
          </span>
        ),
        run: onOpenRecruiter,
      },
    ];

    return [...appActions, ...projectActions, ...quickActions];
  }, [navigate, notify, onOpenRecruiter, soundOn, toggleSound]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    const tokens = q.split(/\s+/);
    return actions.filter((action) => {
      const haystack = `${action.label} ${action.keywords} ${action.hint}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [actions, query]);

  const grouped = useMemo(
    () =>
      GROUPS.map((group) => ({
        group,
        items: filtered.filter((action) => action.group === group),
      })).filter((entry) => entry.items.length > 0),
    [filtered],
  );

  useLayoutEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    inputRef.current?.focus();
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const el = document.getElementById(`palette-option-${active}`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (filtered.length > 0) {
        setActive((index) => (index + 1) % filtered.length);
        play('tick');
      }
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (filtered.length > 0) {
        setActive((index) => (index - 1 + filtered.length) % filtered.length);
        play('tick');
      }
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const action = filtered[active];
      if (action) {
        play('open');
        finish(action.run);
      }
      return;
    }
    if (event.key === 'Tab' && panelRef.current) {
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'input, button:not([disabled])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[220] flex items-start justify-center overflow-y-auto bg-black/65 px-3 pb-8 pt-[10vh] backdrop-blur-md sm:px-6 sm:pt-[13vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          onKeyDown={handleKeyDown}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[610px] overflow-hidden rounded-2xl border border-white/14 bg-[#101016]/98 shadow-[0_36px_120px_-20px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-center gap-3 border-b border-white/8 px-4 py-3.5 sm:px-5">
              <Search size={17} className="shrink-0 text-mist-500" aria-hidden="true" />
              <input
                ref={inputRef}
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-results"
                aria-autocomplete="list"
                aria-activedescendant={
                  filtered.length > 0 ? `palette-option-${active}` : undefined
                }
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search apps, projects, actions…"
                className="min-w-0 flex-1 bg-transparent text-[15px] text-mist-50 placeholder:text-mist-500 focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="hidden shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-mist-500 sm:block">
                ESC
              </kbd>
            </div>

            <div
              id="palette-results"
              role="listbox"
              aria-label="Results"
              className="thin-scroll max-h-[52vh] overflow-y-auto p-2"
            >
              {grouped.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm text-mist-300">No results for “{query}”.</p>
                  <p className="mt-1.5 text-xs text-mist-500">
                    Try “projects”, “resume”, or “contact”.
                  </p>
                </div>
              ) : (
                grouped.map(({ group, items }) => (
                  <div key={group} role="group" aria-label={group} className="mb-1.5 last:mb-0">
                    <p className="kicker px-3 pb-1.5 pt-2 text-[9.5px] text-mist-600">{group}</p>
                    {items.map((action) => {
                      flatIndex = filtered.indexOf(action);
                      const isActive = flatIndex === active;
                      return (
                        <button
                          key={action.id}
                          id={`palette-option-${flatIndex}`}
                          role="option"
                          aria-selected={isActive}
                          type="button"
                          onMouseMove={() => {
                            if (active !== flatIndex) setActive(flatIndex);
                          }}
                          onClick={() => {
                            play('open');
                            finish(action.run);
                          }}
                          className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                            isActive ? 'bg-white/[0.075]' : 'hover:bg-white/[0.04]'
                          }`}
                        >
                          {action.icon}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13.5px] font-medium text-mist-50">
                              {action.label}
                            </span>
                            <span className="mt-0.5 block truncate text-[11.5px] text-mist-500">
                              {action.hint}
                            </span>
                          </span>
                          {isActive && (
                            <CornerDownLeft
                              size={14}
                              className="shrink-0 text-accent"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/8 px-4 py-2.5 font-mono text-[10px] text-mist-500 sm:px-5">
              <span className="flex items-center gap-3">
                <span>↑↓ move</span>
                <span>↵ open</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-mist-600">RAJESH.OS</span>
                <span className="text-accent">/</span>
                <span>command</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, FileDown, Mail, Sparkles, X } from 'lucide-react';
import { profile } from '../data/portfolio';
import { projects } from '../data/projects';
import { useFocusTrap } from '../hooks/useFocusTrap';

export function RecruiterMode({ open, onClose }: { open: boolean; onClose: () => void }) {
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
          className="fixed inset-0 z-[230] flex items-start justify-center overflow-y-auto bg-black/70 px-3 py-6 backdrop-blur-md sm:items-center sm:px-6 sm:py-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="recruiter-title"
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[760px] overflow-hidden rounded-3xl border border-white/12 bg-[#0e0e14] shadow-[0_40px_140px_-24px_rgba(0,0,0,0.95)]"
          >
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(143,140,255,0.22),transparent_65%)] blur-2xl"
              aria-hidden="true"
            />
            <div className="relative p-5 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="kicker flex items-center gap-2 text-accent">
                    <Sparkles size={12} aria-hidden="true" />
                    Hidden app · unlocked
                  </p>
                  <h2
                    id="recruiter-title"
                    className="display-tight mt-3 text-[clamp(2rem,5vw,3.2rem)] text-mist-50"
                  >
                    Recruiter mode<span className="text-accent">.</span>
                  </h2>
                  <p className="mt-2 text-[14px] text-mist-400">The 30-second overview.</p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close recruiter mode"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-mist-300 hover:text-white"
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <p className="text-[15px] leading-relaxed text-mist-200">
                    I'm <strong className="font-semibold text-white">Rajesh Anuragi</strong>, a
                    full-stack developer in {profile.location}. I turn ideas into working products
                    across React interfaces, typed APIs, and data models.
                  </p>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-mist-400">
                    Four roles across product teams: responsive UI and PostgreSQL APIs at Amaranth,
                    an AngularJS-to-React migration at One Paper Lane, Angular and .NET at Seshaasai,
                    and full-stack foundations at Devsnest.
                  </p>

                  <div className="mt-5 grid gap-2.5">
                    {[
                      ['End-to-end ownership', 'From schema and auth to the last interaction state.'],
                      ['Product-minded UI', 'Interfaces built around real workflows, not demo data.'],
                      ['Systems curiosity', 'Comfortable below the browser too: C, Linux, and processes.'],
                    ].map(([title, text]) => (
                      <div key={title} className="flex gap-3">
                        <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        <p className="text-[13px] leading-snug text-mist-300">
                          <span className="font-medium text-mist-50">{title}.</span> {text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <p className="kicker text-[9.5px] text-mist-500">Open a case study</p>
                  <div className="mt-2.5 space-y-2">
                    {projects.map((project) => (
                      <a
                        key={project.slug}
                        href={`#/projects/${project.slug}`}
                        onClick={onClose}
                        className="group flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-3 transition-colors hover:border-accent/30 hover:bg-accent/[0.06]"
                      >
                        <span className="font-mono text-[10px] text-accent">{project.index}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-mist-50">
                            {project.shortName}
                          </span>
                          <span className="mt-0.5 block truncate text-[10.5px] text-mist-500">
                            {project.category}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={14}
                          className="text-mist-600 transition-colors group-hover:text-accent"
                          aria-hidden="true"
                        />
                      </a>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-2">
                    <a
                      href={profile.resume}
                      download={profile.resumeFileName}
                      className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-mist-50 px-4 py-2.5 text-[12.5px] font-semibold text-ink-950 transition-colors hover:bg-white"
                    >
                      <FileDown size={14} aria-hidden="true" />
                      Download résumé
                    </a>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`mailto:${profile.email}`}
                        className="flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-white/12 px-3 text-[11.5px] font-medium text-mist-200 hover:border-white/25 hover:text-white"
                      >
                        <Mail size={13} aria-hidden="true" />
                        Email
                      </a>
                      <a
                        href={profile.github}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-white/12 px-3 text-[11.5px] font-medium text-mist-200 hover:border-white/25 hover:text-white"
                      >
                        GitHub
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-6 border-t border-white/8 pt-4 font-mono text-[9.5px] tracking-[0.08em] text-mist-600">
                ESC TO CLOSE · FOUND VIA THE KONAMI CODE, COMMAND PALETTE, OR TERMINAL
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

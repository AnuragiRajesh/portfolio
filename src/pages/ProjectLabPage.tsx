import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Ban,
  Check,
  GitBranch,
  Github,
  Info,
  LockKeyhole,
} from 'lucide-react';
import { profile } from '../data/portfolio';
import { getProject, projects, type Project } from '../data/projects';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Reveal, EASE } from '../components/ui/Reveal';
import { MagneticButton } from '../components/ui/MagneticButton';
import { ArchitectureFlow } from '../features/ArchitectureFlow';
import { WeatherPlaceholder } from '../features/WeatherPlaceholder';
import { useSound } from '../context/SoundContext';
import { cn, prefersReducedMotion } from '../lib/utils';

function projectUrlLabel(project: Project): string {
  if (project.liveUrl) {
    try {
      return new URL(project.liveUrl).host;
    } catch {
      return project.liveUrl;
    }
  }
  if (project.slug === 'jobflow-printflow') return 'localhost:5173 / local build';
  return 'tty0 — native Linux binary';
}

export default function ProjectLabPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { play } = useSound();
  const [shotIndex, setShotIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  const inProjectLab = pathname === '/projects' || pathname.startsWith('/projects/');
  const projectId = inProjectLab ? pathname.split('/')[2] : undefined;
  const active = getProject(projectId) ?? projects[0];
  const activeIndex = projects.findIndex((project) => project.slug === active.slug);

  useEffect(() => {
    if (inProjectLab && projectId !== active.slug) {
      navigate(`/projects/${active.slug}`, { replace: true });
    }
  }, [active.slug, inProjectLab, navigate, projectId]);

  useEffect(() => {
    setShotIndex(0);
  }, [active.slug]);

  const selectProject = (slug: string, scroll = true) => {
    if (slug === active.slug) return;
    play('open');
    setShotIndex(0);
    navigate(`/projects/${slug}`, { replace: true });
    if (scroll) {
      window.setTimeout(() => {
        stageRef.current?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }, 30);
    }
  };

  const previous = projects[(activeIndex - 1 + projects.length) % projects.length];
  const next = projects[(activeIndex + 1) % projects.length];
  const shot = active.screenshots[Math.min(shotIndex, active.screenshots.length - 1)];

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 xl:px-12">
      <SectionHeader
        index="02"
        label="PROJECT LAB"
        meta="3 FEATURED BUILDS"
        title={
          <>
            Selected work, <span className="outline-text">under the hood.</span>
          </>
        }
        description="Open a build to see the problem, the engineering decisions, and how the system fits together. Real screenshots and source where available."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Project index */}
        <aside className="min-w-0 lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <p className="kicker mb-3 text-[9.5px] text-mist-500">Project index</p>
            <div
              className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-2 lg:overflow-visible lg:px-0"
              role="group"
              aria-label="Choose a project"
            >
              {projects.map((project) => {
                const isActive = project.slug === active.slug;
                return (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => selectProject(project.slug)}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'group relative min-h-[96px] w-[220px] shrink-0 rounded-2xl border p-4 text-left transition-all duration-300 sm:w-[250px] lg:w-full',
                      isActive
                        ? 'border-accent/35 bg-accent/[0.075] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                        : 'border-white/[0.075] bg-white/[0.018] hover:border-white/16 hover:bg-white/[0.035]',
                    )}
                  >
                    <span
                      className={cn(
                        'absolute bottom-3 left-0 top-3 w-[2px] rounded-full transition-colors',
                        isActive ? 'bg-accent' : 'bg-transparent',
                      )}
                      aria-hidden="true"
                    />
                    <span className="flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          'font-mono text-[10px] tracking-[0.1em]',
                          isActive ? 'text-accent' : 'text-mist-500',
                        )}
                      >
                        {project.index}
                      </span>
                      <span className="font-mono text-[9px] text-mist-600">{project.year}</span>
                    </span>
                    <span
                      className={cn(
                        'mt-2 block font-display text-[17px] font-medium leading-tight tracking-[-0.025em] transition-colors',
                        isActive ? 'text-white' : 'text-mist-200 group-hover:text-white',
                      )}
                    >
                      {project.shortName}
                    </span>
                    <span className="mt-1 block truncate text-[10.5px] text-mist-500">
                      {project.category}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 hidden rounded-2xl border border-white/[0.075] bg-white/[0.018] p-4 lg:block">
              <p className="kicker text-[9px] text-mist-500">More source</p>
              <p className="mt-2 text-[12px] leading-relaxed text-mist-500">
                Other builds and exercises live on GitHub.
              </p>
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-mist-200 transition-colors hover:text-accent-strong"
              >
                Visit GitHub
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            </div>

            <p className="mt-5 hidden font-mono text-[9px] leading-[1.8] text-mist-600 lg:block">
              DATA-DRIVEN EXPLORER
              <br />
              Add a build in{' '}
              <span className="text-mist-500">src/data/projects.ts</span>
            </p>
          </div>
        </aside>

        {/* Project stage */}
        <div ref={stageRef} className="min-w-0 scroll-mt-24 lg:col-span-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={active.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EASE }}
            >
              {/* Preview */}
              <figure>
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b10] shadow-[0_32px_90px_-40px_rgba(0,0,0,0.95)]">
                  <div className="flex h-10 items-center gap-3 border-b border-white/[0.075] bg-white/[0.025] px-3.5 sm:px-4">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-white/15" />
                      <span className="h-2 w-2 rounded-full bg-white/15" />
                      <span className="h-2 w-2 rounded-full bg-white/15" />
                    </div>
                    <div className="mx-auto flex h-6 min-w-0 max-w-[400px] flex-1 items-center justify-center gap-1.5 truncate rounded-md border border-white/[0.06] bg-black/25 px-3 font-mono text-[9.5px] text-mist-500">
                      <LockKeyhole size={9} className="shrink-0 text-mist-600" aria-hidden="true" />
                      <span className="truncate">{projectUrlLabel(active)}</span>
                    </div>
                    <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-mist-600 sm:block">
                      {active.year}
                    </span>
                  </div>

                  <div className="relative aspect-[16/11] overflow-hidden bg-[#07070a] sm:aspect-[16/9]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={shot.id}
                        initial={{ opacity: 0, scale: 1.012 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.26, ease: 'easeOut' }}
                        className="absolute inset-0"
                      >
                        {shot.src ? (
                          <img
                            src={shot.src}
                            alt={shot.alt}
                            width={1845}
                            height={1054}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <WeatherPlaceholder />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <figcaption className="flex items-center justify-between gap-4 border-t border-white/[0.075] bg-white/[0.015] px-4 py-2.5">
                    <span className="min-w-0 truncate text-[11px] text-mist-500">
                      <span className="mr-2 font-mono text-[9px] text-accent">
                        FIG. {String(shotIndex + 1).padStart(2, '0')}
                      </span>
                      {shot.caption}
                    </span>
                    <span className="shrink-0 font-mono text-[9.5px] tabular-nums text-mist-600">
                      {String(shotIndex + 1).padStart(2, '0')} /{' '}
                      {String(active.screenshots.length).padStart(2, '0')}
                    </span>
                  </figcaption>
                </div>

                {active.screenshots.length > 1 && (
                  <div
                    className="mt-3 grid grid-cols-4 gap-2 sm:gap-3"
                    role="group"
                    aria-label={`${active.shortName} screenshots`}
                  >
                    {active.screenshots.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          play('tick');
                          setShotIndex(index);
                        }}
                        aria-pressed={index === shotIndex}
                        aria-label={`View ${item.label}`}
                        className={cn(
                          'group relative overflow-hidden rounded-lg border text-left transition-all duration-200 sm:rounded-xl',
                          index === shotIndex
                            ? 'border-accent/60 ring-1 ring-accent/25'
                            : 'border-white/[0.08] opacity-55 hover:border-white/20 hover:opacity-100',
                        )}
                      >
                        {item.src ? (
                          <img
                            src={item.src}
                            alt=""
                            width={480}
                            height={274}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[16/10] w-full object-cover object-top"
                          />
                        ) : (
                          <span
                            className="flex aspect-[16/10] w-full items-center justify-center bg-[#07120f] font-mono text-[9px] text-mint/60"
                            aria-hidden="true"
                          >
                            tty preview
                          </span>
                        )}
                        <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/85 to-transparent px-2 pb-1.5 pt-5 text-[9px] font-medium text-mist-100 sm:text-[10px]">
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </figure>

              {/* Title + links */}
              <div className="mt-8 border-b border-white/[0.08] pb-7">
                <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mist-500">
                      <span className="text-accent">PROJECT {active.index}</span>
                      <span className="h-px w-6 bg-white/15" aria-hidden="true" />
                      <span>{active.category}</span>
                      <span className="text-mist-700" aria-hidden="true">
                        ·
                      </span>
                      <span>{active.year}</span>
                    </div>
                    <h2 className="display-tight mt-3 text-[clamp(1.9rem,3.5vw,3.15rem)] text-mist-50">
                      {active.name}
                    </h2>
                    <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-mist-300">
                      {active.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 xl:max-w-[300px] xl:justify-end">
                    {active.liveUrl ? (
                      <MagneticButton
                        href={active.liveUrl}
                        variant="primary"
                        className="min-h-10 px-4 py-2.5 text-[12.5px]"
                      >
                        {active.liveLabel}
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </MagneticButton>
                    ) : (
                      <span
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-dashed border-white/12 px-4 py-2.5 text-[12px] font-medium text-mist-500"
                        title={active.demoNote}
                      >
                        <Ban size={13} aria-hidden="true" />
                        {active.liveLabel}
                      </span>
                    )}
                    {active.repos.map((repo) => (
                      <MagneticButton
                        key={repo.href}
                        href={repo.href}
                        variant="secondary"
                        className="min-h-10 px-4 py-2.5 text-[12.5px]"
                      >
                        <Github size={14} aria-hidden="true" />
                        {repo.label}
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </MagneticButton>
                    ))}
                    {active.repos.length === 0 && (
                      <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-dashed border-white/12 px-4 py-2.5 text-[12px] font-medium text-mist-500">
                        <GitBranch size={13} aria-hidden="true" />
                        {active.repoNote}
                      </span>
                    )}
                  </div>
                </div>

                {active.demoNote && (
                  <p className="mt-4 flex items-start gap-2 text-[12px] leading-relaxed text-mist-500">
                    <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                    {active.demoNote}
                  </p>
                )}
              </div>

              {/* Problem + role */}
              <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
                <Reveal className="panel p-5 sm:p-6 lg:col-span-7" y={14}>
                  <p className="kicker text-[9.5px]">The problem</p>
                  <p className="mt-3 font-display text-[clamp(1.2rem,2vw,1.65rem)] font-medium leading-[1.35] tracking-[-0.025em] text-mist-100">
                    {active.problem}
                  </p>
                </Reveal>
                <Reveal className="panel p-5 sm:p-6 lg:col-span-5" y={14} delay={0.05}>
                  <p className="kicker text-[9.5px]">My role</p>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-mist-300">{active.role}</p>
                  <p className="kicker mt-5 text-[9.5px]">Stack</p>
                  <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Technologies used">
                    {active.tech.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] text-mist-300"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>

              {/* Decisions + features */}
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                <Reveal className="panel p-5 sm:p-6 lg:col-span-7" y={14}>
                  <div className="flex items-center justify-between gap-4">
                    <p className="kicker text-[9.5px]">Technical decisions</p>
                    <span className="font-mono text-[9px] tracking-[0.1em] text-mist-600">
                      {String(active.decisions.length).padStart(2, '0')} CHOICES
                    </span>
                  </div>
                  <ol className="mt-4 divide-y divide-white/[0.06]">
                    {active.decisions.map((decision, index) => (
                      <li
                        key={decision.title}
                        className="grid grid-cols-[28px_1fr] gap-3 py-3.5 first:pt-0 last:pb-0"
                      >
                        <span className="pt-0.5 font-mono text-[10px] text-accent">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h3 className="text-[13.5px] font-semibold tracking-[-0.01em] text-mist-50">
                            {decision.title}
                          </h3>
                          <p className="mt-1 text-[12.5px] leading-relaxed text-mist-400">
                            {decision.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </Reveal>

                <Reveal className="panel p-5 sm:p-6 lg:col-span-5" y={14} delay={0.05}>
                  <p className="kicker text-[9.5px]">Key features</p>
                  <ul className="mt-4 space-y-3">
                    {active.features.map((feature) => (
                      <li key={feature} className="flex gap-2.5 text-[13px] leading-snug text-mist-300">
                        <span
                          className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-mint/10 text-mint"
                          aria-hidden="true"
                        >
                          <Check size={10} strokeWidth={2.6} />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>

              {/* Architecture */}
              <Reveal className="panel mt-4 p-5 sm:p-6" y={14}>
                <div className="flex items-center justify-between gap-4">
                  <p className="kicker text-[9.5px]">Architecture overview</p>
                  <span className="font-mono text-[9px] tracking-[0.1em] text-mist-600">
                    REQUEST PATH
                  </span>
                </div>
                <div className="mt-4">
                  <ArchitectureFlow architecture={active.architecture} accent={active.accent} />
                </div>
              </Reveal>

              {/* Prev / next */}
              <nav
                aria-label="Project navigation"
                className="mt-6 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-5"
              >
                <button
                  type="button"
                  onClick={() => selectProject(previous.slug)}
                  className="group flex min-h-14 items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-mist-400 transition-colors group-hover:border-accent/40 group-hover:text-accent">
                    <ArrowLeft size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[8.5px] uppercase tracking-[0.15em] text-mist-600">
                      Previous
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] font-medium text-mist-200 group-hover:text-white">
                      {previous.shortName}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => selectProject(next.slug)}
                  className="group flex min-h-14 items-center justify-end gap-3 rounded-xl p-2 text-right transition-colors hover:bg-white/[0.03]"
                >
                  <span className="min-w-0">
                    <span className="block font-mono text-[8.5px] uppercase tracking-[0.15em] text-mist-600">
                      Next project
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] font-medium text-mist-200 group-hover:text-white">
                      {next.shortName}
                    </span>
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-mist-400 transition-colors group-hover:border-accent/40 group-hover:text-accent">
                    <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </button>
              </nav>

              <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-[13px] leading-snug text-mist-300">
                  Want to talk through the engineering?{' '}
                  <span className="text-mist-500">I am happy to go deeper.</span>
                </p>
                <MagneticButton
                  to="/connect"
                  variant="secondary"
                  className="min-h-10 shrink-0 px-4 py-2.5 text-[12.5px]"
                >
                  Start a conversation
                  <ArrowRight size={13} aria-hidden="true" />
                </MagneticButton>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

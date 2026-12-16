import { ArrowRight, ArrowUpRight, FileDown, MousePointer2 } from 'lucide-react';
import { profile } from '../data/portfolio';
import { projects } from '../data/projects';
import { WorkstationVisual } from '../features/WorkstationVisual';
import { MagneticButton } from '../components/ui/MagneticButton';
import { Reveal } from '../components/ui/Reveal';
import { useSound } from '../context/SoundContext';

export default function WorkspacePage() {
  const { play } = useSound();
  const isMac =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform);

  const openPalette = () => {
    play('open');
    window.dispatchEvent(new CustomEvent('ra:palette'));
  };

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-[1440px] px-5 sm:px-8 xl:px-12">
        <div className="flex min-h-[calc(100svh-4rem)] flex-col justify-between">
          <div className="grid flex-1 grid-cols-1 items-center gap-12 pb-10 pt-9 sm:pt-11 lg:grid-cols-12 lg:gap-8 lg:pb-8 lg:pt-8">
            <div className="lg:col-span-7">
              <Reveal y={12}>
                <p className="kicker flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="inline-flex items-center gap-2 text-mist-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    PORTFOLIO WORKSPACE
                  </span>
                  <span className="text-mist-600" aria-hidden="true">
                    /
                  </span>
                  <span>2026</span>
                </p>
              </Reveal>

              <Reveal delay={0.06} y={20}>
                <h1 className="display-tight mt-5 text-[clamp(1.95rem,4.8vw,4.65rem)] text-mist-50">
                  <span className="block">
                    Building <span className="text-accent-strong">software.</span>
                  </span>
                  <span className="block">Solving problems.</span>
                  <span className="block">
                    Creating <span className="outline-text">experiences.</span>
                  </span>
                </h1>
              </Reveal>

              <Reveal delay={0.13}>
                <div className="mt-6 flex flex-wrap items-center gap-x-3.5 gap-y-2 border-l-2 border-accent/55 pl-3.5 sm:mt-7">
                  <img
                    src="/portrait.webp"
                    alt=""
                    width={44}
                    height={44}
                    className="h-11 w-11 shrink-0 rounded-full border border-white/15 object-cover object-[50%_22%] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.8)]"
                  />
                  <span className="font-display text-[clamp(1.05rem,1.6vw,1.35rem)] font-medium tracking-[-0.025em] text-white">
                    RAJESH ANURAGI
                  </span>
                  <span className="hidden h-4 w-px bg-white/15 sm:block" aria-hidden="true" />
                  <span className="text-[12.5px] font-medium text-mist-300">
                    Full-Stack Software Developer
                  </span>
                </div>

                <ul
                  className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-mist-400"
                  aria-label="Core stack"
                >
                  {profile.stack.map((item, index) => (
                    <li key={item} className="flex items-center gap-2.5">
                      {index > 0 && (
                        <span className="text-accent/50" aria-hidden="true">
                          |
                        </span>
                      )}
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal delay={0.19}>
                <p className="mt-5 max-w-[56ch] text-[14.5px] leading-[1.75] text-mist-300 sm:text-[15.5px]">
                  {profile.intro}
                </p>
              </Reveal>

              <Reveal delay={0.25}>
                <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <MagneticButton to="/projects" variant="primary" className="px-5">
                    Explore projects
                    <ArrowRight
                      size={15}
                      strokeWidth={2}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </MagneticButton>
                  <MagneticButton
                    href={profile.resume}
                    download={profile.resumeFileName}
                    variant="secondary"
                  >
                    <FileDown size={15} strokeWidth={1.8} aria-hidden="true" />
                    View résumé
                  </MagneticButton>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.18} y={22} className="lg:col-span-5">
              <WorkstationVisual />
            </Reveal>
          </div>

          {/* Hero footer strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] py-4">
            <div className="hidden items-center gap-5 md:flex">
              {projects.map((project) => (
                <a
                  key={project.slug}
                  href={`#/projects/${project.slug}`}
                  onClick={() => play('tick')}
                  className="group flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.08em] text-mist-500 transition-colors hover:text-mist-100"
                >
                  <span className="text-accent/80">{project.index}</span>
                  {project.shortName}
                  <ArrowUpRight
                    size={11}
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={openPalette}
              className="group hidden min-h-9 items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mist-500 transition-colors hover:text-mist-100 sm:flex"
            >
              <MousePointer2 size={12} aria-hidden="true" />
              Press
              <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[9px] text-mist-300">
                {isMac ? '⌘' : 'Ctrl'} K
              </kbd>
              to navigate
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, FileDown, Plus } from 'lucide-react';
import { experiences } from '../data/experience';
import { profile } from '../data/portfolio';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Reveal, EASE } from '../components/ui/Reveal';
import { MagneticButton } from '../components/ui/MagneticButton';
import { useSound } from '../context/SoundContext';
import { cn } from '../lib/utils';

const PHASES = [
  { index: '01', label: 'Foundations', note: 'Full-stack basics' },
  { index: '02', label: 'Product craft', note: 'React, APIs, data' },
  { index: '03', label: 'End-to-end', note: 'UI + API + data' },
];

export default function CareerPage() {
  const { play } = useSound();
  const [openId, setOpenId] = useState<string | null>(experiences[0].id);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 xl:px-12">
      <SectionHeader
        index="03"
        label="CAREER PATH"
        meta="2022 — 2026"
        title={
          <>
            Experience, <span className="outline-text">in context.</span>
          </>
        }
        description="Four roles across product teams and automation work. Open each chapter to see what I owned, what changed, and the tools I used."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Sticky throughline */}
        <aside className="min-w-0 lg:col-span-4">
          <Reveal>
            <div className="lg:sticky lg:top-24">
              <div className="panel relative overflow-hidden p-5 sm:p-6">
                <div
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(143,140,255,0.18),transparent_66%)] blur-xl"
                  aria-hidden="true"
                />
                <p className="kicker relative text-[9.5px]">The throughline</p>
                <p className="relative mt-3 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] font-medium leading-[1.28] tracking-[-0.03em] text-mist-100">
                  From learning the stack to owning the handoff between interface, API, and data.
                </p>
                <p className="relative mt-4 text-[13px] leading-relaxed text-mist-400">
                  Every role added a layer: interface craft, backend ownership, and the product
                  context to connect them.
                </p>

                <div className="relative mt-6 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-4">
                  {PHASES.map((phase) => (
                    <div key={phase.index}>
                      <p className="font-mono text-[9px] text-accent">{phase.index}</p>
                      <p className="mt-1.5 text-[11.5px] font-medium leading-tight text-mist-200">
                        {phase.label}
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-mist-600">{phase.note}</p>
                    </div>
                  ))}
                </div>

                <MagneticButton
                  href={profile.resume}
                  download={profile.resumeFileName}
                  variant="secondary"
                  className="relative mt-6 w-full"
                >
                  <FileDown size={15} strokeWidth={1.8} aria-hidden="true" />
                  Download résumé
                </MagneticButton>
              </div>

              <div className="mt-4 hidden items-center justify-between px-1 lg:flex">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-600">
                  04 roles · 2022 — 2026
                </span>
                <a
                  href="#/arsenal"
                  onClick={() => play('tick')}
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-mist-400 transition-colors hover:text-accent-strong"
                >
                  Tech arsenal
                  <ArrowRight size={12} aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </aside>

        {/* Timeline */}
        <div className="lg:col-span-8">
          <ol className="relative ml-1.5 border-l border-white/10 sm:ml-2">
            {experiences.map((exp, index) => {
              const open = openId === exp.id;
              return (
                <li key={exp.id} className="relative pb-3 pl-6 last:pb-0 sm:pl-9">
                  <span
                    className={cn(
                      'absolute -left-[5px] top-[27px] h-[9px] w-[9px] rounded-full border-2 border-ink-950 transition-all duration-300',
                      open
                        ? 'scale-110 bg-accent shadow-[0_0_0_4px_rgba(143,140,255,0.16)]'
                        : 'bg-ink-700 ring-1 ring-white/15',
                    )}
                    aria-hidden="true"
                  />

                  <div
                    className={cn(
                      'relative overflow-hidden rounded-2xl border transition-colors duration-300',
                      open
                        ? 'border-white/12 bg-white/[0.035]'
                        : 'border-white/[0.045] bg-white/[0.012] hover:border-white/[0.1] hover:bg-white/[0.025]',
                    )}
                  >
                    <span
                      className="absolute inset-y-0 left-0 w-[2px] transition-opacity duration-300"
                      style={{ background: exp.accent, opacity: open ? 0.85 : 0 }}
                      aria-hidden="true"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        play('tick');
                        setOpenId(open ? null : exp.id);
                      }}
                      aria-expanded={open}
                      aria-controls={`experience-panel-${exp.id}`}
                      className="group flex w-full items-start justify-between gap-4 p-4 text-left sm:p-5"
                    >
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.12em]">
                          <span className="text-mist-400">{exp.period}</span>
                          <span className="text-mist-600" aria-hidden="true">
                            /
                          </span>
                          <span className="text-mist-600">{exp.duration}</span>
                        </span>
                        <span className="mt-2 block font-display text-[clamp(1.3rem,2.3vw,1.8rem)] font-medium leading-tight tracking-[-0.035em] text-mist-50">
                          {exp.company}
                        </span>
                        <span
                          className="mt-1 block text-[13px] font-medium"
                          style={{ color: exp.accent }}
                        >
                          {exp.role}
                        </span>
                        {!open && (
                          <span className="mt-2.5 block max-w-[62ch] text-[12.5px] leading-relaxed text-mist-500">
                            {exp.summary}
                          </span>
                        )}
                      </span>
                      <span
                        className={cn(
                          'mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                          open
                            ? 'border-accent/40 bg-accent/10 text-accent'
                            : 'border-white/10 text-mist-400 group-hover:border-white/20 group-hover:text-white',
                        )}
                        aria-hidden="true"
                      >
                        <Plus
                          size={15}
                          className={cn('transition-transform duration-300', open && 'rotate-[135deg]')}
                        />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          id={`experience-panel-${exp.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.34, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-white/[0.07] px-4 pb-5 pt-4 sm:px-5 sm:pb-6 sm:pt-5">
                            <p className="max-w-[68ch] text-[14px] leading-relaxed text-mist-300">
                              {exp.summary}
                            </p>

                            <div className="mt-5 grid gap-5 md:grid-cols-2">
                              <div>
                                <p className="kicker text-[9px]">Responsibilities</p>
                                <ul className="mt-3 space-y-2.5">
                                  {exp.responsibilities.map((item) => (
                                    <li
                                      key={item}
                                      className="flex gap-2.5 text-[12.5px] leading-relaxed text-mist-300"
                                    >
                                      <span
                                        className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mist-500"
                                        aria-hidden="true"
                                      />
                                      {item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <p className="kicker text-[9px]">Contributions</p>
                                <ul className="mt-3 space-y-2.5">
                                  {exp.contributions.map((item) => (
                                    <li
                                      key={item}
                                      className="flex gap-2.5 text-[12.5px] leading-relaxed text-mist-200"
                                    >
                                      <span
                                        className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent"
                                        aria-hidden="true"
                                      />
                                      {item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
                              <span className="kicker mr-1 text-[9px] text-mist-500">Toolkit</span>
                              {exp.tech.map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] text-mist-300"
                                >
                                  {tech}
                                </span>
                              ))}
                              <span className="ml-auto hidden font-mono text-[9px] text-mist-600 sm:block">
                                {String(index + 1).padStart(2, '0')} /{' '}
                                {String(experiences.length).padStart(2, '0')}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="mt-5 pl-6 font-mono text-[9px] leading-relaxed tracking-[0.05em] text-mist-600 sm:pl-9">
            Click a role to expand or collapse it.
          </p>
        </div>
      </div>
    </div>
  );
}

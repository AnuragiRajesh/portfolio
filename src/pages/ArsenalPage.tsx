import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { profile } from '../data/portfolio';
import { getProject } from '../data/projects';
import {
  countByCategory,
  extraTools,
  getCategory,
  techCategories,
  techItems,
  type TechCategoryId,
} from '../data/tech';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Reveal } from '../components/ui/Reveal';
import { TechConstellation } from '../features/TechConstellation';
import { useSound } from '../context/SoundContext';
import { cn } from '../lib/utils';

type MobileFilter = TechCategoryId | 'all';

export default function ArsenalPage() {
  const { play } = useSound();
  const [selectedId, setSelectedId] = useState('react');
  const [mobileFilter, setMobileFilter] = useState<MobileFilter>('all');

  const selectedIndex = Math.max(
    0,
    techItems.findIndex((item) => item.id === selectedId),
  );
  const selected = techItems[selectedIndex];
  const category = getCategory(selected.category);
  const related = selected.projects
    .map((slug) => getProject(slug))
    .filter((project): project is NonNullable<typeof project> => Boolean(project));

  const select = (id: string) => {
    if (id === selectedId) return;
    play('tick');
    setSelectedId(id);
  };

  const step = (direction: 1 | -1) => {
    const nextIndex = (selectedIndex + direction + techItems.length) % techItems.length;
    select(techItems[nextIndex].id);
  };

  const visibleMobile =
    mobileFilter === 'all'
      ? techItems
      : techItems.filter((item) => item.category === mobileFilter);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 xl:px-12">
      <SectionHeader
        index="04"
        label="TECH ARSENAL"
        meta={`${techItems.length} NODES / ${techCategories.length} LAYERS`}
        title={
          <>
            The stack, <span className="outline-text">as a system.</span>
          </>
        }
        description="Click any node to see what it is for, how I have used it, and where it shows up in the work. No progress bars, no invented percentages."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Map / selector */}
        <div className="min-w-0 lg:col-span-8">
          <Reveal className="panel relative overflow-hidden p-3 sm:p-5" y={14}>
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.28]" aria-hidden="true" />
            <div className="relative hidden items-center justify-between px-2 pb-2 pt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-mist-600 lg:flex">
              <span>TOPOLOGY / LIVE MAP</span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />
                Interactive
              </span>
            </div>

            {/* Desktop constellation */}
            <div className="relative hidden lg:block">
              <TechConstellation selectedId={selectedId} onSelect={select} />
            </div>

            {/* Mobile / tablet list */}
            <div className="relative p-1.5 lg:hidden">
              <div
                className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-3"
                role="group"
                aria-label="Filter technologies by category"
              >
                <button
                  type="button"
                  onClick={() => setMobileFilter('all')}
                  aria-pressed={mobileFilter === 'all'}
                  className={cn(
                    'min-h-9 shrink-0 rounded-full border px-3.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors',
                    mobileFilter === 'all'
                      ? 'border-accent/45 bg-accent/12 text-white'
                      : 'border-white/10 bg-white/[0.025] text-mist-400',
                  )}
                >
                  All · {techItems.length}
                </button>
                {techCategories.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      play('tick');
                      setMobileFilter(item.id);
                      const first = techItems.find((tech) => tech.category === item.id);
                      if (first) setSelectedId(first.id);
                    }}
                    aria-pressed={mobileFilter === item.id}
                    className={cn(
                      'flex min-h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors',
                      mobileFilter === item.id
                        ? 'bg-white/[0.08] text-white'
                        : 'border-white/10 bg-white/[0.025] text-mist-400',
                    )}
                    style={
                      mobileFilter === item.id
                        ? { borderColor: `${item.color}70` }
                        : undefined
                    }
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: item.color }}
                      aria-hidden="true"
                    />
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-white/[0.07] pt-3.5">
                {visibleMobile.map((item) => {
                  const active = item.id === selectedId;
                  const itemCategory = getCategory(item.category);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => select(item.id)}
                      aria-pressed={active}
                      className={cn(
                        'flex min-h-10 items-center gap-2 rounded-full border px-3.5 font-mono text-[11px] transition-colors',
                        active
                          ? 'bg-white/[0.09] text-white'
                          : 'border-white/[0.09] bg-white/[0.025] text-mist-300 hover:border-white/20 hover:text-white',
                      )}
                      style={active ? { borderColor: `${itemCategory.color}80` } : undefined}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: active ? itemCategory.color : 'rgba(255,255,255,0.2)' }}
                        aria-hidden="true"
                      />
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <div className="mt-4 flex flex-col gap-2 px-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] leading-relaxed text-mist-500">
              Also used in production:{' '}
              <span className="text-mist-300">{extraTools.join(' · ')}</span>
            </p>
            <p className="hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] text-mist-600 sm:block">
              Click a node → inspect
            </p>
          </div>
        </div>

        {/* Inspector */}
        <div className="min-w-0 lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <motion.article
              key={selected.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="panel overflow-hidden"
              aria-live="polite"
            >
              <div
                className="h-[2px] w-full"
                style={{ background: `linear-gradient(90deg, ${category.color}, transparent)` }}
                aria-hidden="true"
              />
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="font-mono text-[9.5px] font-medium uppercase tracking-[0.15em]"
                    style={{ color: category.color }}
                  >
                    {category.index} / {category.label}
                  </span>
                  <span className="font-mono text-[9.5px] tabular-nums text-mist-600">
                    {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                    {String(techItems.length).padStart(2, '0')}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-[clamp(2rem,3.2vw,2.75rem)] font-medium leading-none tracking-[-0.05em] text-mist-50">
                  {selected.name}
                </h2>

                <div className="mt-6">
                  <p className="kicker text-[9px]">Used for</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-mist-200">{selected.usedFor}</p>
                </div>

                <div className="mt-5 border-t border-white/[0.08] pt-5">
                  <p className="kicker text-[9px]">How I&apos;ve worked with it</p>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-mist-400">
                    {selected.experience}
                  </p>
                </div>

                <div className="mt-5 border-t border-white/[0.08] pt-5">
                  <p className="kicker text-[9px]">Related projects</p>
                  {related.length > 0 ? (
                    <div className="mt-2.5 space-y-2">
                      {related.map((project) => (
                        <a
                          key={project.slug}
                          href={`#/projects/${project.slug}`}
                          onClick={() => play('open')}
                          className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-3 transition-colors hover:border-white/20 hover:bg-white/[0.05]"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="font-mono text-[10px] text-accent">{project.index}</span>
                            <span className="truncate text-[13px] font-medium text-mist-100 group-hover:text-white">
                              {project.shortName}
                            </span>
                          </span>
                          <ArrowUpRight
                            size={14}
                            className="shrink-0 text-mist-600 transition-colors group-hover:text-accent"
                            aria-hidden="true"
                          />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[12.5px] leading-relaxed text-mist-500">
                      No featured case study yet. This tool appears in separate practice work.{' '}
                      <a
                        href={profile.github}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="font-medium text-mist-200 underline decoration-white/20 underline-offset-4 hover:text-white"
                      >
                        Check GitHub
                      </a>
                      .
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous technology"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-mist-400 transition-colors hover:border-white/25 hover:text-white"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                  </button>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-600">
                    {category.label} layer
                  </span>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next technology"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-mist-400 transition-colors hover:border-white/25 hover:text-white"
                  >
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.article>

            <div className="mt-4 hidden grid-cols-2 gap-2 lg:grid">
              {techCategories.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.018] px-3 py-2.5"
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: item.color }}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] text-mist-400">{item.label}</span>
                  <span className="ml-auto font-mono text-[9.5px] text-mist-600">
                    {countByCategory(item.id)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

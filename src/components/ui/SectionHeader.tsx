import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

export function SectionHeader({
  index,
  label,
  title,
  description,
  meta,
}: {
  index: string;
  label: string;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <header className="mb-10 md:mb-14">
      <Reveal>
        <div className="kicker flex items-center gap-3">
          <span className="text-accent">APP {index}</span>
          <span className="h-px w-8 bg-white/15" aria-hidden="true" />
          <span>{label}</span>
          {meta ? (
            <>
              <span className="h-px w-8 bg-white/10" aria-hidden="true" />
              <span className="hidden text-mist-500 sm:inline">{meta}</span>
            </>
          ) : null}
        </div>
      </Reveal>
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
        <Reveal delay={0.05} className="lg:col-span-8">
          <h1 className="display-tight text-[clamp(2.15rem,5vw,4.7rem)] text-mist-50">{title}</h1>
        </Reveal>
        {description ? (
          <Reveal delay={0.12} className="lg:col-span-4 lg:pb-1">
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-mist-400 lg:text-[15.5px]">
              {description}
            </p>
          </Reveal>
        ) : null}
      </div>
    </header>
  );
}

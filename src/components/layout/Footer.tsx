import { ArrowUp } from 'lucide-react';
import { profile } from '../../data/portfolio';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <div className="pb-24 lg:pb-0">
      <footer className="relative z-10 border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-7 text-[11px] text-mist-500 sm:px-8 md:flex-row md:items-center md:justify-between xl:px-12">
          <p>
            © {year} {profile.name}. All rights reserved.
          </p>
          <p className="font-mono text-[10px] tracking-[0.04em] text-mist-600">
            Built with React, TypeScript, Tailwind CSS &amp; Motion.
          </p>
          <div className="flex items-center gap-4">
            <a href={profile.github} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-mist-100">
              GitHub
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-mist-100">
              LinkedIn
            </a>
            <a href={`mailto:${profile.email}`} className="transition-colors hover:text-mist-100">
              Email
            </a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-1 transition-colors hover:text-mist-100"
            >
              Top
              <ArrowUp size={12} aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

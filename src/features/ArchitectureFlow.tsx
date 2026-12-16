import { ArrowDown, ArrowRight } from 'lucide-react';
import type { Project } from '../data/projects';

export function ArchitectureFlow({
  architecture,
  accent,
}: {
  architecture: Project['architecture'];
  accent: string;
}) {
  const nodes = architecture.nodes;
  return (
    <div>
      <p className="max-w-[82ch] text-[13px] leading-relaxed text-mist-400">
        {architecture.summary}
      </p>
      <ol className="mt-5 flex flex-col md:flex-row md:items-stretch">
        {nodes.map((node, index) => (
          <li key={node.label} className="flex flex-col md:flex-1 md:flex-row md:items-center">
            <div className="relative min-w-0 flex-1 overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.028] p-3 sm:p-3.5">
              <span
                className="absolute inset-x-0 top-0 h-[2px] opacity-70"
                style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }}
                aria-hidden="true"
              />
              <p className="font-mono text-[9px] tracking-[0.12em] text-mist-600">
                {String(index + 1).padStart(2, '0')}
              </p>
              <p className="mt-1.5 truncate text-[12.5px] font-semibold text-mist-50">{node.label}</p>
              <p className="mt-0.5 text-[10.5px] leading-snug text-mist-500">{node.detail}</p>
            </div>
            {index < nodes.length - 1 && (
              <span
                className="flex shrink-0 items-center justify-center py-1.5 text-mist-600 md:px-1.5 md:py-0"
                aria-hidden="true"
              >
                <ArrowDown size={13} className="md:hidden" />
                <ArrowRight size={13} className="hidden md:block" />
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

import { techCategories, techItems, type TechCategoryId } from '../data/tech';
import { cn } from '../lib/utils';

interface TechConstellationProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

const GROUPS: Record<
  TechCategoryId,
  { position: string; start: [number, number]; end: [number, number]; path: string }
> = {
  frontend: {
    position: 'left-[2%] top-[2.5%] w-[42%]',
    start: [400, 400],
    end: [250, 178],
    path: 'M 400 400 C 344 350 296 270 250 178',
  },
  backend: {
    position: 'right-[2%] top-[2.5%] w-[37%]',
    start: [400, 400],
    end: [562, 170],
    path: 'M 400 400 C 452 344 508 264 562 170',
  },
  database: {
    position: 'right-[2.5%] bottom-[2.5%] w-[35%]',
    start: [400, 400],
    end: [590, 612],
    path: 'M 400 400 C 452 446 520 532 590 612',
  },
  tools: {
    position: 'left-[2%] bottom-[2.5%] w-[42%]',
    start: [400, 400],
    end: [248, 622],
    path: 'M 400 400 C 346 448 296 534 248 622',
  },
};

export function TechConstellation({ selectedId, onSelect }: TechConstellationProps) {
  const selected = techItems.find((item) => item.id === selectedId) ?? techItems[0];
  const selectedCategory = selected.category;

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[710px] select-none"
      role="group"
      aria-label="Interactive technology map"
    >
      {/* Connectors */}
      <svg
        viewBox="0 0 800 800"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="tech-hub-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(143,140,255,0.22)" />
            <stop offset="65%" stopColor="rgba(143,140,255,0.04)" />
            <stop offset="100%" stopColor="rgba(143,140,255,0)" />
          </radialGradient>
        </defs>
        <circle cx="400" cy="400" r="330" fill="url(#tech-hub-glow)" />
        <circle
          cx="400"
          cy="400"
          r="238"
          fill="none"
          stroke="rgba(255,255,255,0.065)"
          strokeWidth="1"
          strokeDasharray="2 9"
        />
        <circle
          cx="400"
          cy="400"
          r="322"
          fill="none"
          stroke="rgba(255,255,255,0.045)"
          strokeWidth="1"
        />
        {techCategories.map((category) => {
          const group = GROUPS[category.id];
          const active = selectedCategory === category.id;
          return (
            <g key={category.id}>
              <path
                d={group.path}
                fill="none"
                stroke={active ? category.color : 'rgba(255,255,255,0.12)'}
                strokeOpacity={active ? 0.85 : 0.55}
                strokeWidth={active ? 1.6 : 1.1}
                strokeDasharray="3 8"
                strokeLinecap="round"
                className="dash-flow"
              />
              <circle
                cx={group.end[0]}
                cy={group.end[1]}
                r={active ? 5.5 : 3.5}
                fill={active ? category.color : 'rgba(255,255,255,0.24)'}
              />
              <circle
                cx={group.end[0]}
                cy={group.end[1]}
                r={active ? 11 : 7}
                fill="none"
                stroke={active ? category.color : 'rgba(255,255,255,0.12)'}
                strokeOpacity={active ? 0.35 : 0.5}
              />
            </g>
          );
        })}
        <circle cx="400" cy="400" r="62" fill="#0c0c12" stroke="rgba(255,255,255,0.1)" />
        <circle
          cx="400"
          cy="400"
          r="72"
          fill="none"
          stroke="rgba(255,255,255,0.045)"
          strokeDasharray="2 6"
        />
      </svg>

      {/* Category clusters */}
      {techCategories.map((category) => {
        const group = GROUPS[category.id];
        const items = techItems.filter((item) => item.category === category.id);
        const active = selectedCategory === category.id;
        return (
          <div key={category.id} className={cn('absolute z-10', group.position)}>
            <div className="mb-2.5 flex items-center gap-2 px-1">
              <span
                className="font-mono text-[9.5px] font-medium uppercase tracking-[0.15em] transition-opacity"
                style={{ color: active ? category.color : undefined, opacity: active ? 1 : 0.6 }}
              >
                {category.index} / {category.label}
              </span>
              <span className="h-px flex-1" style={{ background: active ? `${category.color}55` : 'rgba(255,255,255,0.08)' }} />
              <span className="font-mono text-[8.5px] text-mist-600">{items.length}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {items.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      'group flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[10.5px] transition-all duration-200 hover:-translate-y-0.5',
                      isSelected
                        ? 'bg-white/[0.09] text-white shadow-[0_6px_20px_-8px_rgba(0,0,0,0.9)]'
                        : 'border-white/[0.09] bg-[#0d0d12]/85 text-mist-300 hover:border-white/25 hover:bg-[#15151c] hover:text-white',
                    )}
                    style={
                      isSelected
                        ? {
                            borderColor: `${category.color}80`,
                            boxShadow: `0 0 0 1px ${category.color}33, 0 8px 24px -12px ${category.color}66`,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full transition-colors"
                      style={{
                        background: isSelected ? category.color : 'rgba(255,255,255,0.2)',
                      }}
                      aria-hidden="true"
                    />
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Hub */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex h-[104px] w-[104px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center"
        aria-hidden="true"
      >
        <span className="font-mono text-[7.5px] tracking-[0.18em] text-mist-500">SYSTEM CORE</span>
        <span className="mt-1 font-display text-[22px] font-medium leading-none tracking-[-0.045em] text-mist-50">
          RA<span className="text-accent">.</span>OS
        </span>
        <span className="mt-1.5 font-mono text-[7.5px] tracking-[0.12em] text-mist-500">
          {techItems.length} NODES
        </span>
      </div>
    </div>
  );
}

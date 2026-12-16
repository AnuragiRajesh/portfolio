import { Link } from 'react-router-dom';
import { apps, type AppId } from '../../data/portfolio';
import { useSound } from '../../context/SoundContext';
import { AppIcon } from '../ui/AppIcon';
import { cn } from '../../lib/utils';
import { scrollToApp } from '../../lib/sections';

export function MobileDock({ activeId }: { activeId: AppId }) {
  const { play } = useSound();

  return (
    <nav
      aria-label="Apps"
      className="glass fixed inset-x-0 bottom-0 z-50 border-t border-white/10 lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto grid h-[62px] max-w-lg grid-cols-6">
        {apps.map((app) => {
          const isActive = app.id === activeId;
          return (
            <Link
              key={app.id}
              to={app.path}
              onClick={() => {
                play('tick');
                scrollToApp(app.id, false);
              }}
              aria-label={app.label}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 font-mono text-[8.5px] font-medium tracking-[0.1em] transition-colors',
                isActive ? 'text-mist-50' : 'text-mist-500 hover:text-mist-300',
              )}
            >
              {isActive && (
                <span
                  className="absolute top-0 h-[2px] w-6 rounded-full bg-accent shadow-[0_0_12px_rgba(143,140,255,0.8)]"
                  aria-hidden="true"
                />
              )}
              <AppIcon
                icon={app.icon}
                size={17}
                strokeWidth={isActive ? 2 : 1.6}
                className={isActive ? 'text-accent-strong' : undefined}
              />
              <span>{app.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

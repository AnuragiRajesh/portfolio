/**
 * Illustrative placeholder used until a real capture of the terminal app exists.
 * To replace it: add a screenshot entry with a `src` in src/data/projects.ts.
 */
export function WeatherPlaceholder() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#06100e] p-2.5 sm:p-6">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(rgba(126,214,197,0.18) 1px, transparent 1px), radial-gradient(70% 60% at 75% 20%, rgba(126,214,197,0.14), transparent 70%)',
          backgroundSize: '18px 18px, 100% 100%',
        }}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-[690px] overflow-hidden rounded-lg border border-mint/25 bg-[#07120f]/95 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9)]">
        <div className="flex h-7 items-center justify-between gap-2 border-b border-mint/15 bg-mint/[0.045] px-3 font-mono text-[8px] uppercase tracking-[0.13em] text-mint/65 sm:h-8 sm:text-[9.5px]">
          <span className="truncate">weather — tty0</span>
          <span className="shrink-0 rounded-sm border border-amber/30 bg-amber/10 px-1.5 py-0.5 text-[7px] tracking-[0.12em] text-amber sm:text-[8px]">
            Illustrative preview
          </span>
        </div>

        <div className="px-3 py-2.5 font-mono text-mint sm:px-5 sm:py-4">
          <div className="flex items-center justify-between gap-2 border-b border-mint/12 pb-1.5 text-[7.5px] uppercase tracking-[0.13em] text-mint/55 sm:pb-2 sm:text-[9px]">
            <span>● fetch / child process</span>
            <span className="hidden sm:inline">C · Linux · ncursesw</span>
          </div>

          <div className="mt-2 grid grid-cols-[1fr_auto] items-center gap-3 sm:mt-3 sm:gap-6">
            <div>
              <p className="text-[9px] uppercase tracking-[0.2em] text-mint/65 sm:text-[11px]">
                Bengaluru, IN
              </p>
              <p className="mt-0.5 flex items-start font-display text-[46px] font-medium leading-[0.9] tracking-[-0.06em] text-mint sm:mt-1 sm:text-[74px]">
                26
                <span className="mt-1.5 ml-0.5 text-[15px] tracking-normal text-mint/65 sm:mt-2.5 sm:text-[22px]">
                  °C
                </span>
              </p>
              <p className="mt-1 text-[8px] uppercase tracking-[0.17em] text-mint/65 sm:mt-2 sm:text-[10px]">
                Partly cloudy
              </p>
            </div>

            <div className="min-w-[108px] space-y-1 border-l border-mint/15 pl-3 text-[8px] text-mint/70 sm:min-w-[150px] sm:space-y-1.5 sm:pl-5 sm:text-[10.5px]">
              {[
                ['feels like', '27°'],
                ['humidity', '62%'],
                ['wind', '11 km/h'],
              ].map(([key, value]) => (
                <p key={key} className="flex items-baseline justify-between gap-4">
                  <span className="uppercase tracking-[0.08em] text-mint/45">{key}</span>
                  <span className="text-mint">{value}</span>
                </p>
              ))}
              <p className="flex items-baseline justify-between gap-4 pt-0.5">
                <span className="uppercase tracking-[0.08em] text-mint/45">next</span>
                <span className="flex items-center gap-1.5 text-mint/80">
                  <span aria-hidden="true">☁</span> 22° / 28°
                </span>
              </p>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-mint/12 pt-1.5 text-[7px] tracking-[0.08em] text-mint/45 sm:mt-3.5 sm:pt-2 sm:text-[9px]">
            <span>[r] refresh</span>
            <span>[c] city</span>
            <span>[q] quit</span>
          </div>
        </div>
      </div>
    </div>
  );
}

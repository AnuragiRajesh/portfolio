import { EyeOff, Sparkles } from 'lucide-react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Reveal } from '../components/ui/Reveal';
import { PlaygroundTerminal } from '../features/PlaygroundTerminal';
import { CodeLab } from '../features/CodeLab';
import { CursorField } from '../features/CursorField';
import { StateMachineDemo } from '../features/StateMachineDemo';
import { EasingDemo } from '../features/EasingDemo';
import { useSound } from '../context/SoundContext';

export default function ExperimentsPage() {
  const { play } = useSound();

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 xl:px-12">
      <SectionHeader
        index="05"
        label="EXPERIMENTS"
        meta="RUNS IN BROWSER"
        title={
          <>
            Curiosity, <span className="outline-text">compiled.</span>
          </>
        }
        description="Small builds that explore how interfaces feel and how systems behave. Type, click, and move the cursor — everything here is live."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Reveal className="min-w-0 lg:col-span-7" y={14}>
          <PlaygroundTerminal />
        </Reveal>

        <Reveal className="min-w-0 lg:col-span-5" y={14} delay={0.05}>
          <CodeLab />
        </Reveal>

        <Reveal className="min-w-0 lg:col-span-5" y={14}>
          <CursorField />
        </Reveal>

        <Reveal className="min-w-0 lg:col-span-4" y={14} delay={0.05}>
          <StateMachineDemo />
        </Reveal>

        <Reveal className="min-w-0 lg:col-span-3" y={14} delay={0.1}>
          <EasingDemo />
        </Reveal>

        <Reveal className="min-w-0 lg:col-span-12" y={12}>
          <div className="panel relative overflow-hidden p-5 sm:p-6">
            <div
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(143,140,255,0.18),transparent_65%)] blur-2xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                  <EyeOff size={17} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <div>
                  <p className="kicker text-[9px] text-mist-500">Hidden layer</p>
                  <h2 className="mt-1.5 font-display text-[clamp(1.2rem,2vw,1.5rem)] font-medium tracking-[-0.03em] text-mist-50">
                    This workspace keeps a few secrets.
                  </h2>
                  <p className="mt-1.5 max-w-[76ch] text-[13px] leading-relaxed text-mist-400">
                    The Konami code unlocks recruiter mode. Three quick clicks on the logo or the
                    red terminal light reveal something else. The shell has its own secrets too —
                    start with{' '}
                    <code className="rounded border border-white/[0.08] bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10.5px] text-mist-200">
                      help
                    </code>
                    .
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  play('success');
                  window.dispatchEvent(new CustomEvent('ra:recruiter'));
                }}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-white/14 bg-white/[0.035] px-4 py-2.5 text-[12.5px] font-medium text-mist-100 transition-colors hover:border-accent/40 hover:bg-accent/[0.08] lg:self-auto"
              >
                <Sparkles size={14} className="text-accent" aria-hidden="true" />
                Unlock recruiter mode
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
